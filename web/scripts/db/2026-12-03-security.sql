-- APPLIED 3 Dec 2026 (late evening UTC) on the live project, with Robert tapping yes; read back afterwards.
-- NOT APPLIED (3 Dec): the database asked for Robert's yes and no answer came; held. Proof the holes are open: REPORTS/2026-12-03-build/security-before.txt
-- 3 Dec 2026, Part 1: close the holes found in the 3 Dec read-only check.
-- Both apps share this database. Proven open first, and refused after, on
-- the three test accounts only: tests/security.test.mjs.

-- 1. Nobody links to another person without that person's yes.
--    A coach can only send a request (an invite); the singer says yes in the
--    app before the coach sees anything of them.
alter table public.coach_requests add column if not exists from_coach boolean not null default false;

drop policy if exists cs_ins on public.coach_students;   -- links are made only by the functions below, on a yes

-- the old app's "Add a student by email" made the link at once; it now explains instead
-- (the old app is frozen and can only say "... is now your student" on success, so it
-- cannot truthfully report a request: it shows this message, and nothing is made)
create or replace function public.add_student_by_email(p_email text)
returns text language plpgsql security definer set search_path to 'public' as $$
begin
  raise exception 'Students now join you themselves: give them your pairing code, or ask them to send you a request.';
end; $$;

-- a coach's invite: a request the singer answers in the app (answer_invite)
create or replace function public.invite_student_by_email(p_email text)
returns text language plpgsql security definer set search_path to 'public' as $$
declare v_id uuid;
begin
  if not public.i_am_coach() then
    raise exception 'Only a coach can invite a student.';
  end if;
  -- the sign-in email, from the account itself (never the profile's editable copy)
  select u.id into v_id from auth.users u where lower(u.email) = lower(btrim(p_email)) limit 1;
  if v_id is not null and v_id <> auth.uid()
     and not exists (select 1 from public.coach_students where coach_id = auth.uid() and student_id = v_id) then
    insert into public.coach_requests (student_id, coach_id, note, from_coach)
    values (v_id, auth.uid(), '', true)
    on conflict do nothing;
  end if;
  -- the same answer whether or not the email has an account: nothing is given away
  return 'Request sent. If that email has an account, they will see it in the app. Nothing is shared until they say yes.';
end; $$;

create or replace function public.request_coach_by_email(p_email text, p_note text default '')
returns text language plpgsql security definer set search_path to 'public' as $$
declare v_id uuid; v_name text; v_is_coach boolean;
begin
  select u.id into v_id from auth.users u where lower(u.email) = lower(btrim(p_email)) limit 1;
  if v_id is null then
    raise exception 'No account with that email. They need to sign up first.';
  end if;
  select display_name, is_coach into v_name, v_is_coach from public.profiles where id = v_id;
  if v_id = auth.uid() then raise exception 'That is you.'; end if;
  if not coalesce(v_is_coach, false) then
    raise exception '% has not switched teaching on yet.', v_name;
  end if;
  if exists (select 1 from public.coach_students where coach_id = v_id and student_id = auth.uid()) then
    raise exception '% already teaches you.', v_name;
  end if;
  insert into public.coach_requests (student_id, coach_id, note)
  values (auth.uid(), v_id, coalesce(btrim(p_note), ''))
  on conflict do nothing;
  return v_name;
end; $$;

-- a coach answers only the requests singers sent them, never their own invites
create or replace function public.answer_request(p_id uuid, p_yes boolean)
returns text language plpgsql security definer set search_path to 'public' as $$
declare v_student uuid; v_name text;
begin
  select student_id into v_student from public.coach_requests
   where id = p_id and coach_id = auth.uid() and status = 'pending' and not from_coach;
  if v_student is null then
    raise exception 'That request is not yours to answer, or it has already been answered.';
  end if;
  update public.coach_requests
     set status = case when p_yes then 'accepted' else 'declined' end, decided_at = now()
   where id = p_id;
  if p_yes then
    insert into public.coach_students (coach_id, student_id) values (auth.uid(), v_student) on conflict do nothing;
  end if;
  select display_name into v_name from public.profiles where id = v_student;
  return v_name;
end; $$;

-- the singer answers a coach's invite
create or replace function public.answer_invite(p_id uuid, p_yes boolean)
returns text language plpgsql security definer set search_path to 'public' as $$
declare v_coach uuid; v_name text;
begin
  select coach_id into v_coach from public.coach_requests
   where id = p_id and student_id = auth.uid() and status = 'pending' and from_coach;
  if v_coach is null then
    raise exception 'That invite is not yours to answer, or it has already been answered.';
  end if;
  update public.coach_requests
     set status = case when p_yes then 'accepted' else 'declined' end, decided_at = now()
   where id = p_id;
  if p_yes then
    insert into public.coach_students (coach_id, student_id) values (v_coach, auth.uid()) on conflict do nothing;
  end if;
  select display_name into v_name from public.profiles where id = v_coach;
  return v_name;
end; $$;

-- while a request waits: the singer may see who is asking or inviting them; a coach
-- sees a singer only if the singer asked
create or replace function public.request_between(other uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (
    select 1 from public.coach_requests r
    where r.status = 'pending'
      and ((r.student_id = auth.uid() and r.coach_id = other)
        or (r.coach_id = auth.uid() and r.student_id = other and not r.from_coach))
  );
$$;

-- 3. Each person changes only their own parts of shared rows (the columns
--    each app actually writes; functions that run as the database owner are
--    not limited by these).
revoke update on public.messages from anon, authenticated;
grant update (read_at) on public.messages to authenticated;

revoke update on public.assignments from anon, authenticated;
grant update (done_at) on public.assignments to authenticated;

revoke update on public.coach_requests from anon, authenticated;   -- answered only through answer_request / answer_invite

revoke update on public.coach_students from anon, authenticated;
grant update (level_id, level_set_at, level_note) on public.coach_students to authenticated;

-- the profile: one's own parts; never role, coach status, pairing code or email
revoke update on public.profiles from anon, authenticated;
grant update (display_name, theme, words, experience, taught, placement, genres, teaches, blurb, listed,
              range_lo, range_hi, range_at, range_by) on public.profiles to authenticated;

-- 4. Signed out: nothing. Signed in: only what the apps use.
revoke all on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
revoke delete on public.results, public.messages, public.profiles from authenticated;
alter default privileges in schema public revoke all on tables from anon;
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
alter default privileges in schema public revoke execute on functions from public, anon;

-- the one message the 3 Dec proof left between the test accounts (its sender was
-- changed while the hole was open, so no rule lets anyone delete it)
delete from public.messages where id = '0c0e9b84-c58f-4dc5-998e-dce9a6dd5bb3'
  and from_id in (select id from auth.users where email in ('rp-test@example.com', 'rp-coach@example.com', 'rp-test2@example.com'))
  and to_id in (select id from auth.users where email in ('rp-test@example.com', 'rp-coach@example.com', 'rp-test2@example.com'));
