-- Applied by Claude 19 Dec (planning chat, after a dry run that matched every prediction); read back by the builder 19 Dec. Your exercises: the list's own order (Build 20, Part 1.3: "reorder the list").
-- Adds my_exercises.position (a number per row, 0 first). The rows already there keep the order they show in now
-- (oldest first, each owner's own list numbered from 0). Row rules are unchanged: only a row's owner can change its
-- position, as with every other column (mx_upd: owner_id = auth.uid()).
-- The app asks for the column before offering Move up and Move down; until this is applied, the list isn't offered
-- for reordering. Dry run: 2026-12-18-my-exercises-position.dryrun.sql (rolled back, counts beside predictions).
alter table public.my_exercises add column if not exists position integer;
update public.my_exercises m set position = s.n
  from (select id, (row_number() over (partition by owner_id order by created_at, id) - 1)::int as n from public.my_exercises) s
  where s.id = m.id and m.position is null;
