-- APPLIED 3 Dec 2026 (late evening UTC) on the live project, with Robert tapping yes; read back afterwards.
-- NOT APPLIED (2 Dec): the database asked for Robert's yes and no answer came; held.
-- 3 Dec: still NOT APPLIED (the database change waits on the same yes as Part 1). The old test results
-- themselves were deleted on 3 Dec with Robert's yes: 842 counted, 842 predicted in a rolled-back
-- dry run, 842 deleted, 0 read back (REPORTS/2026-12-03-build/test-results-count.md). The third
-- test account (rp-test2, the outsider) is added below.
-- 2 Dec 2026 (Robert: "From now on every check that saves a result removes it
-- afterwards"). Results have no delete rule: no one can delete a result, and
-- that stays so for every real account. This adds one function, and nothing
-- else: the two test accounts (rp-test, rp-coach), and only they, can remove
-- their own results saved in the last six hours, so a check can remove what it
-- saved. It can't reach any other account's results, nor older ones (the old
-- test results wait on Robert's yes, given separately).
create or replace function public.clear_my_test_results(since timestamptz)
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
  if since < now() - interval '6 hours' then
    raise exception 'only results from the last six hours';
  end if;
  delete from public.results where student_id = me and created_at >= since;
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.clear_my_test_results(timestamptz) from public, anon;
grant execute on function public.clear_my_test_results(timestamptz) to authenticated;
