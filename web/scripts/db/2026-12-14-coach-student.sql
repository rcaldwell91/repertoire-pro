-- Build 16, Part 7: coaches, the student's side (Robert, 14 Dec).
-- NOT APPLIED (14 Dec, checked live 14 Dec: no paused_at or edited_at columns). The dry run (31 predictions, test accounts
-- only, rolled back) waited on Robert's yes in the database tool; no answer came, so nothing ran. The app shows these as a labelled preview.
--  * Pause: the singer pauses a coach. Everything is kept; new assignments and messages (both ways) are refused
--    by the server until the singer resumes.
--  * Stop working together: the singer ends the link. Assignments, messages and takes already sent are kept.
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

-- the singer stops working with one of their coaches: only the link goes
create or replace function public.stop_coach(p_coach uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.coach_students where coach_id = p_coach and student_id = auth.uid();
  if not found then raise exception 'That is not one of your coaches.'; end if;
end; $$;
revoke all on function public.stop_coach(uuid) from public, anon;
grant execute on function public.stop_coach(uuid) to authenticated;

-- edit one of your own messages
create or replace function public.edit_my_message(p_id uuid, p_body text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if btrim(coalesce(p_body, '')) = '' or length(p_body) > 2000 then raise exception 'A message has 1 to 2000 characters.'; end if;
  update public.messages set body = btrim(p_body), edited_at = now() where id = p_id and from_id = auth.uid();
  if not found then raise exception 'That is not your message.'; end if;
end; $$;
revoke all on function public.edit_my_message(uuid, text) from public, anon;
grant execute on function public.edit_my_message(uuid, text) to authenticated;

-- delete one of your own messages (the app's own delete; nothing depends on a message)
create or replace function public.delete_my_message(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.messages where id = p_id and from_id = auth.uid();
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
