-- Build 19, Part 5: Your exercises, each person's own warm-ups and exercises (Robert, 16 Dec).
-- APPLIED on 17 Dec at 05:40 UTC, as the database change named "my_exercises", not by the builder (most likely the
-- planning chat, after Robert's yes; not proven). Read back by the builder on 17 Dec: every column, default and check
-- below, row security on, the four owner-only rules (named mx_read, mx_ins, mx_upd, mx_del there; written with those
-- names here so this file says what is live), no grant to anon; 0 rows. The shape is the one Claude dry-ran from the
-- planning chat on 16 Dec. Its dry run is 2026-12-17-my-exercises.dryrun.sql (one block that always rolls back).
-- Robert's seed is NOT APPLIED (see below).
--  * Each row is one warm-up or exercise: its title, whether it's a warm-up, and what it sings as arrangements of the
--    six elements (docs/elements.md, core/arrangement). Where it came from is a label, and a link only if one is kept.
--  * Only its owner reads, adds, changes or deletes it; signed-out people can't touch the table at all.
--  * Only Robert's account has any rows for now, so only he sees "Your exercises" on Train: the server decides,
--    because every other account reads none. The app has no way to add one yet.
--  * Robert's own rows are seeded by a separate script, kept with his video in his Drive folder, not in this public
--    repo ("Your exercises seed (17 Dec).sql"): it holds what was read from the video. Run it after this one.
--    The video itself is never stored, played or shipped; only the elements read from it are kept.

create table public.my_exercises (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 120),
  kind text not null check (kind in ('warmup','exercise')),
  arrangements jsonb not null default '[]'::jsonb,
  source_label text,
  source_link text,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.my_exercises enable row level security;
revoke all on public.my_exercises from anon;
revoke all on public.my_exercises from public;
grant select, insert, update, delete on public.my_exercises to authenticated;

create policy mx_read on public.my_exercises for select to authenticated using (owner_id = auth.uid());
create policy mx_ins on public.my_exercises for insert to authenticated with check (owner_id = auth.uid());
create policy mx_upd on public.my_exercises for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy mx_del on public.my_exercises for delete to authenticated using (owner_id = auth.uid());
