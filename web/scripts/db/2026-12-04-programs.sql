-- APPLIED 4 Dec 2026 (about 04:10 UTC) on the live project; read back: owner-only policies, no signed-out access, updates only on adjust, moves, baseline, ended_at.
-- 4 Dec 2026 (Robert, Big build 3, Part 3): programs and the daily check-in,
-- kept per account. The smallest change: two new tables, nothing else changed.
--
-- program_runs: a singer's program, from the day it starts. Only its owner can
-- read it, start one, or change its own run's level moves, start measures,
-- "changes by itself or asks first" and end. Nobody else, a coach included,
-- can read or change it; signed out, nothing.
-- checkins: one tap for how today felt and one for the throat, and an
-- optional note. Only its owner can read or add one; no one can change or
-- delete one (an account's deletion removes them with it).
create table if not exists public.program_runs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  program text not null check (length(program) between 1 and 40),
  started_on date not null,
  adjust text not null check (adjust in ('auto', 'ask')),
  moves jsonb not null default '{}'::jsonb,
  baseline jsonb not null default '{}'::jsonb,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists program_runs_student on public.program_runs (student_id, created_at desc);
alter table public.program_runs enable row level security;
create policy program_runs_own_read on public.program_runs for select to authenticated using (student_id = auth.uid());
create policy program_runs_own_add on public.program_runs for insert to authenticated with check (student_id = auth.uid());
create policy program_runs_own_change on public.program_runs for update to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());
revoke all on public.program_runs from anon, authenticated;
grant select, insert on public.program_runs to authenticated;
grant update (adjust, moves, baseline, ended_at) on public.program_runs to authenticated;

create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null,
  felt text not null check (felt in ('good', 'okay', 'bad')),
  throat text not null check (throat in ('fine', 'tired', 'sore')),
  note text check (note is null or length(note) <= 500),
  created_at timestamptz not null default now()
);
create index if not exists checkins_student on public.checkins (student_id, day desc);
alter table public.checkins enable row level security;
create policy checkins_own_read on public.checkins for select to authenticated using (student_id = auth.uid());
create policy checkins_own_add on public.checkins for insert to authenticated with check (student_id = auth.uid());
revoke all on public.checkins from anon, authenticated;
grant select, insert on public.checkins to authenticated;
