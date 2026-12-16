-- Build 16, Part 7: coaches, the student's side (Robert, 14 Dec).
-- APPLIED on 15 Dec (by Claude from the planning chat, with Robert's yes): the dry run rerun first, 25 of 25 matched, and a
-- second for Pause and editing messages, 13 of 13; both rolled back, then this script applied and read back. Read back again
-- by the builder on 16 Dec: every column, table, function (word for word) and rule below is in the database. The app uses
-- them for real since Build 18; tests/coachlink.test.mjs checks them live on the test accounts.
-- (Before 15 Dec: NOT APPLIED; the app showed these as a labelled preview.)
--  * Pause: the singer pauses a coach. Everything is kept; new assignments and messages (both ways) are refused
--    by the server until the singer resumes.
--  * Stop working together: the singer ends the link. Build 17 (Robert, 15 Dec: "people control their data"):
--    that coach loses access to everything of the singer's (sent takes, progress, the notes the singer can see,
--    and the messages between them). The singer keeps all of it. Reconnecting gives the coach access again.
--    Nothing is deleted but the link itself: the rows stay, the coach just can't read them.
-- Build 17's stop rule is part of this script (applied 15 Dec with the rest). Its dry run is
-- 2026-12-14-coach-student.dryrun.sql (one block that always rolls back).
--  * The singer edits or deletes their own messages, and only their own.
-- Assignment ticks need nothing new: the singer may already set done_at on their own assignments (as_upd, done_at only).

alter table public.coach_students add column if not exists paused_at timestamptz;
alter table public.messages add column if not exists edited_at timestamptz;

-- is this coach and singer pair paused, either way round
create or replace function public.pair_paused(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.coach_students
    where paused_at is not null and ((coach_id = a and student_id = b) or (coach_id = b and student_id = a)));
$$;
revoke all on function public.pair_paused(uuid, uuid) from public, anon;
grant execute on function public.pair_paused(uuid, uuid) to authenticated;

-- the singer pauses or resumes one of their coaches
create or replace function public.pause_coach(p_coach uuid, p_pause boolean) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare v timestamptz;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.coach_students set paused_at = case when p_pause then coalesce(paused_at, now()) else null end
   where coach_id = p_coach and student_id = auth.uid()
   returning paused_at into v;
  if not found then raise exception 'That is not one of your coaches.'; end if;
  return v;
end; $$;
revoke all on function public.pause_coach(uuid, boolean) from public, anon;
grant execute on function public.pause_coach(uuid, boolean) to authenticated;

-- who stopped working with which coach (Build 17), written only by stop_coach; the singer can read their own
create table if not exists public.coach_ended (
  coach_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  ended_at timestamptz not null default now(),
  primary key (coach_id, student_id));
alter table public.coach_ended enable row level security;
drop policy if exists ce_read on public.coach_ended;
create policy ce_read on public.coach_ended for select to authenticated using (student_id = auth.uid());

-- true when the person signed in is a coach this singer stopped working with, and they haven't reconnected
create or replace function public.coach_was_stopped(p_student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.coach_ended e where e.coach_id = auth.uid() and e.student_id = p_student)
     and not exists (select 1 from public.coach_students cs where cs.coach_id = auth.uid() and cs.student_id = p_student);
$$;
revoke all on function public.coach_was_stopped(uuid) from public, anon;
grant execute on function public.coach_was_stopped(uuid) to authenticated;

-- the singer stops working with one of their coaches: the link goes, and the coach loses access (policies below)
create or replace function public.stop_coach(p_coach uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.coach_students where coach_id = p_coach and student_id = auth.uid();
  if not found then raise exception 'That is not one of your coaches.'; end if;
  insert into public.coach_ended (coach_id, student_id) values (p_coach, auth.uid())
    on conflict (coach_id, student_id) do update set ended_at = now();
end; $$;
revoke all on function public.stop_coach(uuid) from public, anon;
grant execute on function public.stop_coach(uuid) to authenticated;

-- edit one of your own messages
create or replace function public.edit_my_message(p_id uuid, p_body text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if btrim(coalesce(p_body, '')) = '' or length(p_body) > 2000 then raise exception 'A message has 1 to 2000 characters.'; end if;
  update public.messages set body = btrim(p_body), edited_at = now() where id = p_id and from_id = auth.uid() and not coach_was_stopped(to_id);
  if not found then raise exception 'That is not your message.'; end if;
end; $$;
revoke all on function public.edit_my_message(uuid, text) from public, anon;
grant execute on function public.edit_my_message(uuid, text) to authenticated;

-- delete one of your own messages (the app's own delete; nothing depends on a message)
create or replace function public.delete_my_message(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.messages where id = p_id and from_id = auth.uid() and not coach_was_stopped(to_id);
  if not found then raise exception 'That is not your message.'; end if;
end; $$;
revoke all on function public.delete_my_message(uuid) from public, anon;
grant execute on function public.delete_my_message(uuid) to authenticated;

-- while paused, no new assignment and no new message between the pair
drop policy if exists as_ins on public.assignments;
create policy as_ins on public.assignments for insert to authenticated
  with check (coach_id = auth.uid() and i_am_coach() and teaches(student_id) and not pair_paused(coach_id, student_id));
drop policy if exists ms_ins on public.messages;
create policy ms_ins on public.messages for insert to authenticated
  with check (from_id = auth.uid() and (is_my_coach(to_id) or teaches(to_id)) and not pair_paused(from_id, to_id));

-- Build 17: a coach the singer stopped working with reads nothing of theirs. Results and the takes' audio already
-- need the link (rs_read, takes_read_coach); these close the rest. The singer's own side is unchanged.
drop policy if exists tk_read on public.takes;
create policy tk_read on public.takes for select to authenticated
  using (student_id = auth.uid() or (coach_id = auth.uid() and not coach_was_stopped(student_id)));
drop policy if exists as_read on public.assignments;
create policy as_read on public.assignments for select to authenticated
  using (student_id = auth.uid() or (coach_id = auth.uid() and not coach_was_stopped(student_id)));
drop policy if exists as_upd on public.assignments;
create policy as_upd on public.assignments for update to authenticated
  using (student_id = auth.uid() or (coach_id = auth.uid() and not coach_was_stopped(student_id)))
  with check (student_id = auth.uid() or (coach_id = auth.uid() and not coach_was_stopped(student_id)));
drop policy if exists as_del on public.assignments;
create policy as_del on public.assignments for delete to authenticated
  using (coach_id = auth.uid() and not coach_was_stopped(student_id));
drop policy if exists ms_read on public.messages;
create policy ms_read on public.messages for select to authenticated
  using ((from_id = auth.uid() and not coach_was_stopped(to_id)) or (to_id = auth.uid() and not coach_was_stopped(from_id)));
drop policy if exists ms_upd on public.messages;
create policy ms_upd on public.messages for update to authenticated
  using (to_id = auth.uid() and not coach_was_stopped(from_id)) with check (to_id = auth.uid());
