-- APPLIED 5 Dec 2026 (Big build 5, Part A) with Robert's yes, after a dry run (rolled back): the singer reads only their own; a 6 refused; the coach and signed-out refused. In the same migration: the 63 test results on rp-test from 3 Dec 21:01-21:54 UTC removed (dry run: 101 results -> 38; read back: 38, 0 left).
-- 4 Dec 2026 (Big build 4, Part 2): the weekly wrap-up's own rating, saved per
-- account. Like the check-ins: only the singer reads or adds their own; no one
-- signed out reads anything; no coach reads them (coaches' views are not in
-- this build). A week rated again adds a new row; the app reads the newest.
create table if not exists public.weekly_ratings (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  week date not null,
  comfort smallint not null check (comfort between 1 and 5),
  confidence smallint not null check (confidence between 1 and 5),
  note text check (note is null or length(note) <= 500),
  created_at timestamptz not null default now()
);
create index if not exists weekly_ratings_student on public.weekly_ratings (student_id, week desc);
alter table public.weekly_ratings enable row level security;
create policy weekly_ratings_own_read on public.weekly_ratings for select to authenticated using (student_id = auth.uid());
create policy weekly_ratings_own_add on public.weekly_ratings for insert to authenticated with check (student_id = auth.uid());
revoke all on public.weekly_ratings from anon, authenticated;
grant select, insert on public.weekly_ratings to authenticated;

-- the checks' clean-up (2026-12-04-test-programs-cleanup.sql) also removes the
-- test accounts' own ratings from the last six hours; nothing else changes
create or replace function public.clear_my_test_programs(since timestamptz)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  who text;
  a integer;
  b integer;
  c integer;
begin
  if me is null then
    raise exception 'not signed in';
  end if;
  select email into who from auth.users where id = me;
  if who is null or who not in ('rp-test@example.com', 'rp-coach@example.com', 'rp-test2@example.com') then
    raise exception 'only the test accounts';
  end if;
  if since < now() - interval '6 hours' then
    raise exception 'only rows from the last six hours';
  end if;
  delete from public.program_runs where student_id = me and created_at >= since;
  get diagnostics a = row_count;
  delete from public.checkins where student_id = me and created_at >= since;
  get diagnostics b = row_count;
  delete from public.weekly_ratings where student_id = me and created_at >= since;
  get diagnostics c = row_count;
  return a + b + c;
end;
$$;

revoke all on function public.clear_my_test_programs(timestamptz) from public, anon;
grant execute on function public.clear_my_test_programs(timestamptz) to authenticated;
