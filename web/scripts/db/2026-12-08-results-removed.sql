-- NOT APPLIED, and NOT DRY-RUN yet (8 Dec 2026, Big build 9, Part 4): the database tool asked for a yes and got no
-- answer, so nothing ran (read back: the results table has no removed_at column). To do: dry run in a rolled-back
-- transaction, compare the predicted count to 37, then apply, then read back.
--
-- Why: 37 made-up results sit on the test account rp-test@example.com, dated 5 Oct to 7 Dec. Big build 8's
-- results sync sent them there (REPORTS/2026-12-08-build/test-results-left.md). clear_my_test_results can only
-- reach the last six hours, so it cannot reach them. RULEBOOK: no raw deletes; "anything those can't reach is
-- marked removed and hidden, not wiped". Robert (8 Dec): clear them, no one-by-one approval.
--
-- What: one new column, results.removed_at, which only the database owner can set (the app has no grant on it),
-- and the read rule hides any result that has it, from the singer and from a coach alike. Nothing is deleted.
-- The 37 are the test singer's results made before 8 Dec 2026 00:00 UTC (the ones the six-hour clean-up misses).
--
-- Dry run (rolled back): predicted 37 marked; the test singer then reads none of them and still reads a result
-- made today; the singer's own insert still works; the coach read still works.
alter table public.results add column if not exists removed_at timestamptz;
comment on column public.results.removed_at is 'Set only by the database owner: a result marked removed is hidden from every read (RULEBOOK: marked, not wiped).';

-- the read rule, as before, plus: not removed
drop policy if exists rs_read on public.results;
create policy rs_read on public.results for select to authenticated
  using (removed_at is null and ((student_id = auth.uid()) or teaches(student_id)));

-- the 37: the test singer's results made before 8 Dec 2026 (UTC)
update public.results r
   set removed_at = now()
  from auth.users u
 where u.id = r.student_id
   and u.email = 'rp-test@example.com'
   and r.created_at < timestamptz '2026-12-08 00:00:00+00'
   and r.removed_at is null;
