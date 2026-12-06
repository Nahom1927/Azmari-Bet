-- Removes the whole EVX event chat/booking system. Nothing else is touched.
drop table if exists public.evx_group cascade;
drop table if exists public.evx_bookings cascade;
drop table if exists public.evx_messages cascade;
drop table if exists public.evx_threads cascade;
drop table if exists public.evx_events cascade;
drop table if exists public.evx_profiles cascade;
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p
           join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'evx\_%' loop
    execute format('drop function if exists %s cascade', f.sig);
  end loop;
end $$;
notify pgrst, 'reload schema';
