create or replace function public.azn_find_post(p_kind text,p_title text,p_phone text)
returns table(pid uuid, o9 text)
language sql stable security definer set search_path to 'public' as $f$
  with c as (
    select p.id, public.azn_d9(p.author_phone) as own, p.created_at,
      (length(public.azn_d9(p_phone))=9
        and public.azn_d9(p.author_phone)=public.azn_d9(p_phone)) as pm,
      (btrim(coalesce(p_title,''))<>'' and exists(
        select 1 from jsonb_each_text(
          case when jsonb_typeof(to_jsonb(p.data))='object'
               then to_jsonb(p.data) else '{}'::jsonb end) v
        where lower(btrim(v.value))=lower(btrim(p_title)))) as tm
    from app_posts p
    where p.kind=p_kind and p.status='approved'
      and (p.visible_from is null or p.visible_from<=now())
      and (p.expires_at is null or p.expires_at>now())
      and length(public.azn_d9(p.author_phone))=9
  )
  select c.id, c.own from c
  where c.pm or (c.tm and (select count(distinct x.own) from c x where x.tm)=1)
  order by c.pm desc, c.tm desc, c.created_at desc
  limit 1
$f$;
