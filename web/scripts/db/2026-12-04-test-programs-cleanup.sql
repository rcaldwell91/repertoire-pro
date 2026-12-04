-- APPLIED 4 Dec 2026, 18:20 UTC (Big build 4, Part 1), after a dry run in a rolled-back transaction: it removed a fresh test run and check-in (2 rows), refused rows older than six hours, and refused a non-test account. Read back: security definer, signed-in only, anon cannot run it. Held earlier (about 04:30 UTC) for want of Robert's yes; Build 4 asks for it to go in.
-- The 5 ended runs and 1 check-in left on rp-test from 08:50 UTC were older than six hours, so they were removed once by hand (test singer only, after a dry run predicting 5 and 1 -> 0 and 0).
-- 4 Dec 2026 (Big build 3, Part 3): like the test-results and test-messages
-- clean-ups. The program and check-in checks save rows on the test accounts that
-- no one can delete through the app. This adds one function and nothing else:
-- the three test accounts (rp-test, rp-coach, rp-test2), and only they, can
-- remove their own program runs and check-ins from the last six hours.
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
  return a + b;
end;
$$;

revoke all on function public.clear_my_test_programs(timestamptz) from public, anon;
grant execute on function public.clear_my_test_programs(timestamptz) to authenticated;
