-- APPLIED 6 Dec 2026 with Robert's yes ("Apply the role fix"). Dry run first, rolled back: the old check gave null (unknown) for a test singer, the new one refuses it and lets the owner through; all 7 built; the rollback left 0 of 7 changed. Applied, read back: all 7 strict, signed-out callers refused. Proved: all 7 refuse a plain test account (in a rolled-back run, and through the API), the owner still gets admin_look and help_requests_open.
-- 5 Dec 2026 (Big build 5, Part F): a hole found by tests/ai.test.mjs (owner-only).
-- Seven gate checks let ANY signed-in account through. For an account with no
-- role, role_of() is null, so "role_of(...) = 'owner' or has_power(...)" is
-- null, "not null" is null, and the "if" does not raise.
-- Proved 5 Dec 02:37 UTC: the test singer (no role) called admin_look() on
-- rp-test2 and got its details; help_requests_open() answered too.
-- By the same logic (not tried: they change accounts) admin_stop, admin_close,
-- give_role, take_role and answer_help were open to any signed-in account.
-- admin_log, read 5 Dec: no role given, taken, stopped or closed by anyone but
-- the owner; app_roles holds only the owner.
-- The smallest change: the same seven functions, bodies unchanged, each gate
-- made strict (coalesce(..., false)). Nothing else changes.

create or replace function public.admin_look(p_email text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare v uuid; out json;
begin
  if not (coalesce(public.role_of(auth.uid()) = 'owner', false) or coalesce(public.has_power(auth.uid(), 'help_users'), false)) then raise exception 'You cannot do that.'; end if;
  select id into v from auth.users where lower(email) = lower(btrim(p_email));
  if v is null then raise exception 'No account with that email.'; end if;
  select json_build_object('name', p.display_name, 'experience', p.experience, 'range', json_build_array(p.range_lo, p.range_hi),
      'joined', u.created_at, 'last_sign_in', u.last_sign_in_at, 'stopped', u.banned_until is not null and u.banned_until > now())
    into out from auth.users u left join public.profiles p on p.id = u.id where u.id = v;
  perform public.log_admin('looked', v, null);
  return out;
end; $$;

create or replace function public.admin_stop(p_email text, p_stop boolean) returns void
language plpgsql security definer set search_path to 'public' as $$
declare v uuid;
begin
  if not (coalesce(public.role_of(auth.uid()) = 'owner', false) or coalesce(public.has_power(auth.uid(), 'remove_users'), false)) then raise exception 'You cannot do that.'; end if;
  select id into v from auth.users where lower(email) = lower(btrim(p_email));
  if v is null then raise exception 'No account with that email.'; end if;
  if public.role_of(v) = 'owner' then raise exception 'The owner cannot be stopped.'; end if;
  update auth.users set banned_until = case when p_stop then 'infinity'::timestamptz else null end where id = v;
  perform public.log_admin(case when p_stop then 'stopped' else 'let back in' end, v, null);
end; $$;

create or replace function public.admin_close(p_email text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare v uuid; files json;
begin
  if not (coalesce(public.role_of(auth.uid()) = 'owner', false) or coalesce(public.has_power(auth.uid(), 'close_accounts'), false)) then raise exception 'You cannot do that.'; end if;
  select id into v from auth.users where lower(email) = lower(btrim(p_email));
  if v is null then raise exception 'No account with that email.'; end if;
  if public.role_of(v) = 'owner' then raise exception 'The owner''s account cannot be closed.'; end if;
  select coalesce(json_agg(name), '[]'::json) into files from storage.objects where bucket_id = 'takes' and owner = v;
  perform public.log_admin('closed', v, json_build_object('files_left', files)::jsonb);
  delete from auth.users where id = v;
  return files;
end; $$;

create or replace function public.give_role(p_email text, p_role text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare v uuid; me text := public.role_of(auth.uid());
begin
  if p_role not in ('content_designer', 'admin') then raise exception 'That role cannot be given.'; end if;
  if not (coalesce(me = 'owner', false) or (p_role = 'admin' and coalesce(public.has_power(auth.uid(), 'manage_helpers'), false))) then
    raise exception 'You cannot give that role.';
  end if;
  select id into v from auth.users where lower(email) = lower(btrim(p_email));
  if v is null then raise exception 'No account with that email.'; end if;
  if public.role_of(v) = 'owner' then raise exception 'The owner keeps their role.'; end if;
  insert into public.app_roles (user_id, role, granted_by) values (v, p_role, auth.uid())
    on conflict (user_id) do update set role = excluded.role, granted_by = excluded.granted_by, granted_at = now();
  delete from public.admin_powers where user_id = v;
  perform public.log_admin('role given', v, json_build_object('role', p_role)::jsonb);
end; $$;

create or replace function public.take_role(p_user uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
declare me text := public.role_of(auth.uid()); r text := public.role_of(p_user);
begin
  if r is null then raise exception 'They have no role.'; end if;
  if r = 'owner' then raise exception 'The owner keeps their role.'; end if;
  if not (coalesce(me = 'owner', false) or (r = 'admin' and coalesce(public.has_power(auth.uid(), 'manage_helpers'), false))) then
    raise exception 'You cannot do that.';
  end if;
  delete from public.app_roles where user_id = p_user;
  perform public.log_admin('role taken', p_user, json_build_object('role', r)::jsonb);
end; $$;

create or replace function public.help_requests_open() returns table (id uuid, question text, reason text, status text, created_at timestamptz, who text)
language plpgsql security definer set search_path = public as $$
begin
  if not (coalesce(public.role_of(auth.uid()) = 'owner', false) or coalesce(public.has_power(auth.uid(), 'help_users'), false)) then raise exception 'You cannot do that.'; end if;
  return query select h.id, h.question, h.reason, h.status, h.created_at, coalesce(p.display_name, u.email)::text
    from public.help_requests h join auth.users u on u.id = h.student_id left join public.profiles p on p.id = h.student_id
    where h.status = 'open' order by h.created_at asc limit 200;
end; $$;

create or replace function public.answer_help(p_id uuid, p_reply text) returns void
language plpgsql security definer set search_path = public as $$
declare who uuid;
begin
  if not (coalesce(public.role_of(auth.uid()) = 'owner', false) or coalesce(public.has_power(auth.uid(), 'help_users'), false)) then raise exception 'You cannot do that.'; end if;
  if p_reply is null or length(trim(p_reply)) = 0 or length(p_reply) > 2000 then raise exception 'A reply of 1 to 2000 characters.'; end if;
  update public.help_requests set reply = p_reply, status = 'answered', replied_by = auth.uid(), replied_at = now() where help_requests.id = p_id returning student_id into who;
  if who is null then raise exception 'No such request.'; end if;
  perform public.log_admin('help answered', who, json_build_object('request', p_id)::jsonb);
end; $$;
