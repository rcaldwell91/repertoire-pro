-- 6 Dec 2026 (Big build 6, Part 5; decided 1 Dec): the owner's overview on the
-- Team screen. Totals only: never a name, never anyone's data.
-- 1. Song splits are counted from today: the app adds one row (who, when, the
--    song's length) when the separator accepts a song. The separator's own
--    count lives on the GPU service for two days only, so this is the record.
--    A singer adds only their own row and can't read anyone's; nobody changes one.
create table if not exists public.split_log (
  id bigserial primary key,
  student_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  seconds numeric check (seconds is null or (seconds >= 0 and seconds <= 3600))
);
create index if not exists split_log_at on public.split_log (at desc);
alter table public.split_log enable row level security;
create policy split_log_own_add on public.split_log for insert to authenticated with check (student_id = auth.uid());
revoke all on public.split_log from anon, authenticated;
grant insert (seconds) on public.split_log to authenticated;
grant usage on sequence public.split_log_id_seq to authenticated;

-- 2. The owner's totals (UTC days; the week from Monday, the month from the 1st).
--    The test accounts (rp-...@example.com) are left out of every count.
create or replace function public.owner_overview() returns json
language plpgsql stable security definer set search_path = public as $$
declare
  day0 timestamptz := date_trunc('day', now() at time zone 'utc') at time zone 'utc';
  week0 timestamptz := date_trunc('week', now() at time zone 'utc') at time zone 'utc';
  month0 timestamptz := date_trunc('month', now() at time zone 'utc') at time zone 'utc';
  s public.ai_settings;
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can see this.'; end if;
  select * into s from public.ai_settings where id = 1;
  return (
    with real as (select id, created_at from auth.users where email not like 'rp-%@example.com'),
    cost as (select c.at, (c.input_tokens * s.usd_per_m_input + c.output_tokens * s.usd_per_m_output
                + c.cache_read_tokens * s.usd_per_m_cache_read + c.cache_write_tokens * s.usd_per_m_cache_write) / 1000000.0 as usd
             from public.ai_calls c where c.at >= least(week0, month0))
    select json_build_object(
      'signups', json_build_object('today', (select count(*) from real where created_at >= day0),
                                   'week', (select count(*) from real where created_at >= week0),
                                   'month', (select count(*) from real where created_at >= month0)),
      'practised_week', (select count(distinct r.student_id) from public.results r join real u on u.id = r.student_id where r.created_at >= week0),
      'ai_usd', json_build_object('week', round(coalesce((select sum(usd) from cost where at >= week0), 0), 4),
                                  'month', round(coalesce((select sum(usd) from cost where at >= month0), 0), 4)),
      'splits', json_build_object('today', (select count(*) from public.split_log l join real u on u.id = l.student_id where l.at >= day0),
                                  'week', (select count(*) from public.split_log l join real u on u.id = l.student_id where l.at >= week0),
                                  'month', (select count(*) from public.split_log l join real u on u.id = l.student_id where l.at >= month0)),
      'splits_counted_from', '2026-12-06'
    ));
end; $$;
revoke execute on function public.owner_overview() from public, anon;
grant execute on function public.owner_overview() to authenticated;
