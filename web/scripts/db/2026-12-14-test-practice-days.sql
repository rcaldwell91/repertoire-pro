-- Build 15, Part 10 (14 Dec): the test clean-up reaches the practice dates too.
-- Why: since Build 13 a free singer's practice reaches the account as a date only (practice_days, through mark_practised),
-- and the streak counts those dates. Test runs that preview the free plan leave dates on the test account that
-- clear_my_test_results can't reach, so the streak check could not empty "today" and failed (14 Dec, two runs).
-- What it does: removes the calling test account's own dates for today and yesterday, the only days mark_practised can
-- write. Nothing else.
-- Who can do what:
--   signed out                           nothing (not granted)
--   a singer, coach, admin, owner,       nothing: refused unless the caller is one of the three test accounts
--   content designer
--   the test accounts                    their own dates, today and yesterday only
-- APPLIED on 15 Dec (by Claude from the planning chat, with Robert's yes), after its dry run matched every prediction.
-- Read back by the builder on 16 Dec: the function in the database matches this script word for word.
-- (Before 15 Dec: NOT APPLIED. Predicted then: rp-test 2 dates removed (13 and 14 Dec), rp-test2 0, a non-test account and a
-- signed-out caller refused, 0 other dates touched.)
-- Dry run: 2026-12-14-test-practice-days.dryrun.sql (ends by raising an error, so it is always rolled back).
create or replace function public.clear_my_test_practice_days()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  who text;
  n integer;
begin
  if me is null then
    raise exception 'not signed in';
  end if;
  select email into who from auth.users where id = me;
  if who is null or who not in ('rp-test@example.com', 'rp-coach@example.com', 'rp-test2@example.com') then
    raise exception 'only the test accounts';
  end if;
  delete from public.practice_days where user_id = me and day >= current_date - 1;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.clear_my_test_practice_days() from public, anon;
grant execute on function public.clear_my_test_practice_days() to authenticated;
