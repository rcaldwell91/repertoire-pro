-- Build 15, Part 1 (Robert, 13 Dec): a singer can rename their own takes, and only their own, so the name holds on
-- every phone. Before this, the takes table had no rule that let anyone change a row, so a new name stayed on the
-- phone that made it.
--   - a take's name is its title; the song's own title stays in notes.songTitle, so an empty name can put it back
--   - the rule: a signed-in singer may change a row only where student_id is theirs (before and after the change)
--   - the column grant: only title can be changed. Before this, "authenticated" held UPDATE on every column, with no
--     rule letting any row through; with a rule added, that grant would have let a singer move a take to another
--     coach or point it at another recording. So the table-wide grant goes and title alone is granted.
-- Dry run: 2026-12-13-take-rename.dryrun.sql (rolled back; predicted and actual counts in REPORTS).
revoke update on public.takes from authenticated;
grant update (title) on public.takes to authenticated;
drop policy if exists tk_rename on public.takes;
create policy tk_rename on public.takes for update to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());
