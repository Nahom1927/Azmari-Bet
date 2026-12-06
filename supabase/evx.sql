-- =====================================================================
-- EVX: Event chat + booking system for Azmari Bet
-- Run this ONCE in Supabase -> SQL Editor -> New query -> Run.
--
-- Safe by design:
--   * every table and function starts with "evx_"  (nothing else is touched)
--   * it only READS from public.app_posts (to find the event)
--   * tables are locked (RLS on, no policies); the app talks to them
--     only through the evx_* functions below
--   * running it twice is fine (idempotent)
--
-- To remove everything later: run evx-uninstall.sql
-- =====================================================================

-- ---------- helpers ----------
create or replace function public.evx_d9(p text)
returns text language sql immutable as $$
  select right(regexp_replace(coalesce(p,''), '\D', '', 'g'), 9)
$$;

-- ---------- tables ----------
create table if not exists public.evx_profiles (
  uid uuid primary key,
  d9 text not null,
  name text not null default '',
  phone text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.evx_events (
  event_key uuid primary key,            -- = app_posts.id
  owner_d9 text not null,
  title text not null default '',
  capacity int check (capacity is null or capacity between 1 and 100000),
  bookings_open boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.evx_threads (
  id uuid primary key default gen_random_uuid(),
  event_key uuid not null references public.evx_events(event_key) on delete cascade,
  event_title text not null default '',
  owner_d9 text not null,
  visitor_d9 text not null,
  visitor_name text not null default '',
  visitor_phone text not null default '',
  last_body text not null default '',
  last_at timestamptz not null default now(),
  owner_unread int not null default 0,
  visitor_unread int not null default 0,
  created_at timestamptz not null default now(),
  unique (event_key, visitor_d9)
);
create index if not exists evx_threads_owner on public.evx_threads(owner_d9, last_at desc);
create index if not exists evx_threads_visitor on public.evx_threads(visitor_d9, last_at desc);

create table if not exists public.evx_messages (
  id bigint generated always as identity primary key,
  thread_id uuid not null references public.evx_threads(id) on delete cascade,
  sender text not null check (sender in ('visitor','owner','system')),
  kind text not null default 'text' check (kind in ('text','booking','system')),
  body text not null default '' check (char_length(body) <= 1000),
  reaction text,
  created_at timestamptz not null default now(),
  delivered_at timestamptz,
  seen_at timestamptz
);
create index if not exists evx_messages_thread on public.evx_messages(thread_id, id);

create table if not exists public.evx_bookings (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.evx_threads(id) on delete cascade,
  message_id bigint references public.evx_messages(id) on delete set null,
  event_key uuid not null references public.evx_events(event_key) on delete cascade,
  visitor_d9 text not null,
  name text not null default '',
  phone text not null default '',
  seats int not null check (seats between 1 and 20),
  note text not null default '' check (char_length(note) <= 300),
  status text not null default 'pending' check (status in ('pending','accepted','declined','cancelled')),
  code text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index if not exists evx_bookings_event on public.evx_bookings(event_key, status);

create table if not exists public.evx_group (
  id bigint generated always as identity primary key,
  event_key uuid not null references public.evx_events(event_key) on delete cascade,
  author_d9 text not null,
  name text not null default '',
  body text not null check (char_length(body) between 1 and 600),
  is_owner boolean not null default false,
  deleted boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists evx_group_event on public.evx_group(event_key, id);

-- lock the tables: no direct access from the browser at all
alter table public.evx_profiles enable row level security;
alter table public.evx_events   enable row level security;
alter table public.evx_threads  enable row level security;
alter table public.evx_messages enable row level security;
alter table public.evx_bookings enable row level security;
alter table public.evx_group    enable row level security;

-- ---------- identity ----------
-- The app's account = name + phone (stored on the device). The browser
-- tells us once per session who it is; we remember it against the
-- anonymous Supabase session.
create or replace function public.evx_hello(p_name text, p_phone text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_d9 text := public.evx_d9(p_phone);
begin
  if v_uid is null then raise exception 'Not connected'; end if;
  if length(v_d9) < 9 then raise exception 'Enter a valid phone number in your account'; end if;
  insert into public.evx_profiles(uid, d9, name, phone)
  values (v_uid, v_d9, left(coalesce(p_name,''), 60), left(coalesce(p_phone,''), 30))
  on conflict (uid) do update
    set d9 = excluded.d9, name = excluded.name, phone = excluded.phone, updated_at = now();
  return jsonb_build_object('d9', v_d9);
end $$;

create or replace function public.evx_me()
returns text language sql stable security definer set search_path = public as $$
  select d9 from public.evx_profiles where uid = auth.uid()
$$;

create or replace function public.evx_need_me()
returns text language plpgsql stable security definer set search_path = public as $$
declare v text := public.evx_me();
begin
  if v is null then raise exception 'Please log in to your account first'; end if;
  return v;
end $$;

-- tiny flood guard: max 12 actions per 20 seconds per person
create or replace function public.evx_flood(p_d9 text)
returns void language plpgsql security definer set search_path = public as $$
declare n int;
begin
  select
    (select count(*) from public.evx_messages m join public.evx_threads t on t.id = m.thread_id
       where m.created_at > now() - interval '20 seconds'
         and ((m.sender = 'visitor' and t.visitor_d9 = p_d9) or (m.sender = 'owner' and t.owner_d9 = p_d9)))
    +
    (select count(*) from public.evx_group g
       where g.created_at > now() - interval '20 seconds' and g.author_d9 = p_d9)
  into n;
  if n >= 12 then raise exception 'Slow down a little'; end if;
end $$;

-- ---------- event lookup ----------
-- Finds the approved event post by organizer phone and/or exact title
-- (same matching idea as azn_find_post, but self-contained).
create or replace function public.evx_event(p_title text, p_phone text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me text := public.evx_me();
  v_id uuid; v_owner text; ev public.evx_events; taken int;
begin
  with c as (
    select p.id, public.evx_d9(p.author_phone) as own, p.created_at,
           (length(public.evx_d9(p_phone)) = 9 and public.evx_d9(p.author_phone) = public.evx_d9(p_phone)) as pm,
           (btrim(coalesce(p_title,'')) <> '' and exists (
              select 1 from jsonb_each_text(
                case when jsonb_typeof(to_jsonb(p.data)) = 'object' then to_jsonb(p.data) else '{}'::jsonb end) v
              where lower(btrim(v.value)) = lower(btrim(p_title)))) as tm
    from public.app_posts p
    where p.kind = 'event' and p.status = 'approved'
      and (p.visible_from is null or p.visible_from <= now())
      and (p.expires_at is null or p.expires_at > now())
      and length(public.evx_d9(p.author_phone)) = 9
  )
  select c.id, c.own into v_id, v_owner from c
  where (c.pm and c.tm)
     or (c.tm and (select count(distinct x.own) from c x where x.tm) = 1)
  order by (c.pm and c.tm) desc, c.created_at desc
  limit 1;

  if v_id is null then raise exception 'This event was not found (it may have ended)'; end if;

  insert into public.evx_events(event_key, owner_d9, title)
  values (v_id, v_owner, left(coalesce(p_title,''), 120))
  on conflict (event_key) do nothing;

  select * into ev from public.evx_events where event_key = v_id;
  select coalesce(sum(seats), 0) into taken from public.evx_bookings
    where event_key = v_id and status = 'accepted';

  return jsonb_build_object(
    'event_key', ev.event_key, 'title', ev.title, 'capacity', ev.capacity,
    'open', ev.bookings_open, 'taken', taken,
    'is_owner', (me is not null and me = ev.owner_d9));
end $$;

create or replace function public.evx_event_settings(p_event uuid, p_capacity int, p_open boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me text := public.evx_need_me(); ev public.evx_events;
begin
  select * into ev from public.evx_events where event_key = p_event;
  if ev.event_key is null or ev.owner_d9 <> me then raise exception 'Only the organizer can do this'; end if;
  update public.evx_events
     set capacity = case when p_capacity is null or p_capacity <= 0 then null else least(p_capacity, 100000) end,
         bookings_open = coalesce(p_open, bookings_open)
   where event_key = p_event;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- private chat + booking ----------
create or replace function public.evx_find_thread(p_event uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.evx_threads where event_key = p_event and visitor_d9 = public.evx_me()
$$;

-- p_thread null  => visitor writes to the organizer (thread created on first message)
-- p_thread given => caller must be the visitor or the organizer of that thread
create or replace function public.evx_send(
  p_event uuid, p_thread uuid, p_kind text, p_body text, p_seats int, p_note text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me text := public.evx_need_me();
  prof public.evx_profiles; ev public.evx_events; th public.evx_threads;
  v_role text; mid bigint; bid uuid; body text := btrim(coalesce(p_body, ''));
  taken int; pend int;
begin
  perform public.evx_flood(me);
  select * into prof from public.evx_profiles where uid = auth.uid();

  if p_thread is null then
    select * into ev from public.evx_events where event_key = p_event;
    if ev.event_key is null then raise exception 'Event not found'; end if;
    if ev.owner_d9 = me then raise exception 'You are the organizer of this event'; end if;
    insert into public.evx_threads(event_key, event_title, owner_d9, visitor_d9, visitor_name, visitor_phone)
    values (ev.event_key, ev.title, ev.owner_d9, me, prof.name, prof.phone)
    on conflict (event_key, visitor_d9) do update set visitor_name = excluded.visitor_name, visitor_phone = excluded.visitor_phone
    returning * into th;
    v_role := 'visitor';
  else
    select * into th from public.evx_threads where id = p_thread;
    if th.id is null then raise exception 'Conversation not found'; end if;
    if th.visitor_d9 = me then v_role := 'visitor';
    elsif th.owner_d9 = me then v_role := 'owner';
    else raise exception 'Not allowed'; end if;
    select * into ev from public.evx_events where event_key = th.event_key;
  end if;

  if p_kind = 'booking' then
    if v_role <> 'visitor' then raise exception 'Only visitors can reserve'; end if;
    if not ev.bookings_open then raise exception 'Reservations are closed for this event'; end if;
    if p_seats is null or p_seats < 1 or p_seats > 20 then raise exception 'Choose 1 to 20 people'; end if;
    select count(*) into pend from public.evx_bookings where thread_id = th.id and status = 'pending';
    if pend >= 3 then raise exception 'You already have 3 reservations waiting'; end if;
    select coalesce(sum(seats), 0) into taken from public.evx_bookings where event_key = ev.event_key and status = 'accepted';
    if ev.capacity is not null and taken + p_seats > ev.capacity then
      raise exception 'Only % seats left', greatest(ev.capacity - taken, 0);
    end if;
    insert into public.evx_messages(thread_id, sender, kind, body)
      values (th.id, 'visitor', 'booking', '') returning id into mid;
    insert into public.evx_bookings(thread_id, message_id, event_key, visitor_d9, name, phone, seats, note)
      values (th.id, mid, ev.event_key, me, prof.name, prof.phone, p_seats, left(btrim(coalesce(p_note,'')), 300))
      returning id into bid;
    body := 'Reservation: ' || p_seats || ' ' || case when p_seats = 1 then 'person' else 'people' end;
  else
    if body = '' then raise exception 'Write a message first'; end if;
    insert into public.evx_messages(thread_id, sender, kind, body)
      values (th.id, v_role, 'text', left(body, 1000)) returning id into mid;
  end if;

  update public.evx_threads
     set last_body = left(case when p_kind = 'booking' then '🎟 ' || body else body end, 140),
         last_at = now(),
         owner_unread = owner_unread + case when v_role = 'visitor' then 1 else 0 end,
         visitor_unread = visitor_unread + case when v_role = 'owner' then 1 else 0 end
   where id = th.id;

  return jsonb_build_object('thread', th.id, 'message', mid, 'booking', bid);
end $$;

-- Returns the conversation and marks the other side's messages as delivered/seen.
create or replace function public.evx_thread(p_thread uuid, p_limit int default 200)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me text := public.evx_need_me(); th public.evx_threads; v_role text; ev public.evx_events;
  msgs jsonb; taken int;
begin
  select * into th from public.evx_threads where id = p_thread;
  if th.id is null then raise exception 'Conversation not found'; end if;
  if th.visitor_d9 = me then v_role := 'visitor';
  elsif th.owner_d9 = me then v_role := 'owner';
  else raise exception 'Not allowed'; end if;

  update public.evx_messages
     set delivered_at = coalesce(delivered_at, now()), seen_at = coalesce(seen_at, now())
   where thread_id = th.id and sender <> v_role and sender <> 'system' and seen_at is null;
  update public.evx_threads
     set owner_unread = case when v_role = 'owner' then 0 else owner_unread end,
         visitor_unread = case when v_role = 'visitor' then 0 else visitor_unread end
   where id = th.id;

  select * into ev from public.evx_events where event_key = th.event_key;
  select coalesce(sum(seats), 0) into taken from public.evx_bookings where event_key = th.event_key and status = 'accepted';

  select coalesce(jsonb_agg(x order by (x->>'id')::bigint), '[]'::jsonb) into msgs from (
    select jsonb_build_object(
      'id', m.id, 'mine', (m.sender = v_role), 'sender', m.sender, 'kind', m.kind, 'body', m.body,
      'reaction', m.reaction, 'at', m.created_at, 'seen', (m.seen_at is not null),
      'delivered', (m.delivered_at is not null),
      'booking', case when b.id is null then null else jsonb_build_object(
          'id', b.id, 'seats', b.seats, 'note', b.note, 'status', b.status, 'code', b.code, 'name', b.name, 'phone', b.phone) end
    ) as x
    from (select * from public.evx_messages where thread_id = th.id order by id desc limit least(greatest(p_limit, 1), 500)) m
    left join public.evx_bookings b on b.message_id = m.id
  ) q;

  return jsonb_build_object(
    'role', v_role,
    'thread', jsonb_build_object('id', th.id, 'event_key', th.event_key, 'title', th.event_title,
       'visitor_name', th.visitor_name, 'visitor_phone', case when v_role = 'owner' then th.visitor_phone else null end),
    'event', jsonb_build_object('capacity', ev.capacity, 'open', ev.bookings_open, 'taken', taken),
    'messages', msgs);
end $$;

create or replace function public.evx_react(p_message bigint, p_emoji text)
returns void language plpgsql security definer set search_path = public as $$
declare me text := public.evx_need_me(); th public.evx_threads; m public.evx_messages;
begin
  select * into m from public.evx_messages where id = p_message;
  if m.id is null then raise exception 'Message not found'; end if;
  select * into th from public.evx_threads where id = m.thread_id;
  if th.visitor_d9 <> me and th.owner_d9 <> me then raise exception 'Not allowed'; end if;
  update public.evx_messages
     set reaction = case when reaction = p_emoji then null else left(p_emoji, 8) end
   where id = p_message;
end $$;

-- Organizer accepts/declines; visitor may cancel their own.
create or replace function public.evx_booking_decide(p_booking uuid, p_status text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me text := public.evx_need_me(); b public.evx_bookings; th public.evx_threads; ev public.evx_events;
  taken int; v_code text; txt text;
begin
  if p_status not in ('accepted','declined','cancelled') then raise exception 'Bad status'; end if;
  select * into b from public.evx_bookings where id = p_booking for update;
  if b.id is null then raise exception 'Reservation not found'; end if;
  select * into th from public.evx_threads where id = b.thread_id;
  select * into ev from public.evx_events where event_key = b.event_key;

  if p_status = 'cancelled' then
    if th.visitor_d9 <> me then raise exception 'Not allowed'; end if;
    if b.status not in ('pending','accepted') then raise exception 'Already %', b.status; end if;
  else
    if th.owner_d9 <> me then raise exception 'Only the organizer can do this'; end if;
    if b.status <> 'pending' then raise exception 'Already %', b.status; end if;
  end if;

  if p_status = 'accepted' then
    select coalesce(sum(seats), 0) into taken from public.evx_bookings where event_key = b.event_key and status = 'accepted';
    if ev.capacity is not null and taken + b.seats > ev.capacity then
      raise exception 'Not enough seats left (% left)', greatest(ev.capacity - taken, 0);
    end if;
    v_code := 'AZ-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 5));
  end if;

  update public.evx_bookings
     set status = p_status, decided_at = now(), code = coalesce(v_code, code)
   where id = b.id;

  txt := case p_status
    when 'accepted'  then '✅ Reservation confirmed · code ' || v_code
    when 'declined'  then '❌ Reservation declined'
    else '↩️ Reservation cancelled' end;
  insert into public.evx_messages(thread_id, sender, kind, body) values (th.id, 'system', 'system', txt);
  update public.evx_threads
     set last_body = txt, last_at = now(),
         visitor_unread = visitor_unread + case when p_status <> 'cancelled' then 1 else 0 end,
         owner_unread   = owner_unread   + case when p_status =  'cancelled' then 1 else 0 end
   where id = th.id;
  return jsonb_build_object('status', p_status, 'code', v_code);
end $$;

-- ---------- inbox + badges ----------
create or replace function public.evx_inbox()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me text := public.evx_me(); r jsonb;
begin
  if me is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(x order by (x->>'at') desc), '[]'::jsonb) into r from (
    select jsonb_build_object(
      'id', t.id, 'event_key', t.event_key, 'title', t.event_title,
      'role', case when t.owner_d9 = me then 'owner' else 'visitor' end,
      'peer', case when t.owner_d9 = me then t.visitor_name else 'Organizer' end,
      'last', t.last_body, 'at', t.last_at,
      'unread', case when t.owner_d9 = me then t.owner_unread else t.visitor_unread end,
      'pending', (select count(*) from public.evx_bookings b where b.thread_id = t.id and b.status = 'pending')
    ) as x
    from public.evx_threads t
    where t.owner_d9 = me or t.visitor_d9 = me
    order by t.last_at desc limit 100
  ) q;
  return r;
end $$;

create or replace function public.evx_pulse()
returns int language sql stable security definer set search_path = public as $$
  select coalesce(sum(case when t.owner_d9 = public.evx_me() then t.owner_unread else t.visitor_unread end), 0)::int
  from public.evx_threads t
  where public.evx_me() is not null and (t.owner_d9 = public.evx_me() or t.visitor_d9 = public.evx_me())
$$;

-- organizer dashboard for one event
create or replace function public.evx_owner_bookings(p_event uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me text := public.evx_need_me(); ev public.evx_events; r jsonb; taken int;
begin
  select * into ev from public.evx_events where event_key = p_event;
  if ev.event_key is null or ev.owner_d9 <> me then raise exception 'Only the organizer can do this'; end if;
  select coalesce(sum(seats), 0) into taken from public.evx_bookings where event_key = p_event and status = 'accepted';
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', b.id, 'thread', b.thread_id, 'name', b.name, 'phone', b.phone, 'seats', b.seats,
      'note', b.note, 'status', b.status, 'code', b.code, 'at', b.created_at) order by b.created_at desc), '[]'::jsonb)
    into r from public.evx_bookings b where b.event_key = p_event;
  return jsonb_build_object('capacity', ev.capacity, 'open', ev.bookings_open, 'taken', taken, 'list', r);
end $$;

-- ---------- group room ----------
create or replace function public.evx_group_list(p_event uuid, p_limit int default 150)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me text := public.evx_me(); r jsonb;
begin
  select coalesce(jsonb_agg(x order by (x->>'id')::bigint), '[]'::jsonb) into r from (
    select jsonb_build_object('id', g.id, 'name', g.name, 'body', g.body, 'owner', g.is_owner,
      'mine', (me is not null and g.author_d9 = me), 'at', g.created_at) as x
    from public.evx_group g
    where g.event_key = p_event and not g.deleted
    order by g.id desc limit least(greatest(p_limit, 1), 300)
  ) q;
  return r;
end $$;

create or replace function public.evx_group_send(p_event uuid, p_body text)
returns void language plpgsql security definer set search_path = public as $$
declare me text := public.evx_need_me(); prof public.evx_profiles; ev public.evx_events; b text := btrim(coalesce(p_body,''));
begin
  perform public.evx_flood(me);
  if b = '' then raise exception 'Write a message first'; end if;
  select * into ev from public.evx_events where event_key = p_event;
  if ev.event_key is null then raise exception 'Event not found'; end if;
  select * into prof from public.evx_profiles where uid = auth.uid();
  insert into public.evx_group(event_key, author_d9, name, body, is_owner)
  values (p_event, me, coalesce(nullif(prof.name,''), 'Guest'), left(b, 600), ev.owner_d9 = me);
end $$;

create or replace function public.evx_group_delete(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
declare me text := public.evx_need_me(); g public.evx_group; ev public.evx_events;
begin
  select * into g from public.evx_group where id = p_id;
  if g.id is null then return; end if;
  select * into ev from public.evx_events where event_key = g.event_key;
  if ev.owner_d9 <> me and g.author_d9 <> me then raise exception 'Not allowed'; end if;
  update public.evx_group set deleted = true where id = p_id;
end $$;

-- ---------- permissions ----------
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p
           join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'evx\_%' loop
    execute format('revoke all on function %s from public', f.sig);
    execute format('grant execute on function %s to anon, authenticated', f.sig);
  end loop;
end $$;

notify pgrst, 'reload schema';
