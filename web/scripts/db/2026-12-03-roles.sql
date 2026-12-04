-- APPLIED 3 Dec 2026 (late evening UTC) on the live project, with Robert tapping yes; read back afterwards.
-- NOT APPLIED (3 Dec): held with the other database changes (the database asked for Robert's yes;
-- none came). Robert applying it is his yes; the owner line at the end names his account by email
-- at that moment (this script was written without reading or changing his rows).
-- 3 Dec 2026, Part 9: roles, decided on the server, never trusted from the phone.
--   owner             Robert. Switches each admin power on or off, one by one.
--   content_designer  makes and edits the app's content (no power over people).
--   admin             a helper; can do only the powers the owner has switched on:
--                       help_users      look at one person's profile and set-up to help them
--                       remove_users    stop one person signing in (their data stays)
--                       close_accounts  delete one person's account and everything of theirs
--                       manage_helpers  bring on or let go a helper (an admin with no powers)
-- Prices and getting paid are never admin powers: there is no such power, and the check below
-- refuses any other name. The owner can't be removed, stopped or closed by anyone.
-- Every admin action is logged: who, when, what, to whom.

create table if not exists public.app_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'content_designer', 'admin')),
  granted_by uuid references auth.users(id) on delete set null,
  granted_at timestamptz not null default now()
);
create unique index if not exists app_roles_one_owner on public.app_roles ((role)) where role = 'owner';

create table if not exists public.admin_powers (
  user_id uuid not null references public.app_roles(user_id) on delete cascade,
  power text not null check (power in ('help_users', 'remove_users', 'close_accounts', 'manage_helpers')),
  set_by uuid references auth.users(id) on delete set null,
  set_at timestamptz not null default now(),
  primary key (user_id, power)
);

create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  who uuid,          -- who did it (kept if their account goes)
  action text not null,
  target uuid,       -- to whom
  detail jsonb
);

-- nobody reads or writes these tables directly; only the functions below, which check who is asking
alter table public.app_roles enable row level security;
alter table public.admin_powers enable row level security;
alter table public.admin_log enable row level security;
revoke all on public.app_roles, public.admin_powers, public.admin_log from anon, authenticated;

create or replace function public.role_of(p uuid) returns text
language sql stable security definer set search_path to 'public' as $$
  select role from public.app_roles where user_id = p;
$$;
create or replace function public.has_power(p uuid, p_power text) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.app_roles r join public.admin_powers a on a.user_id = r.user_id
                 where r.user_id = p and r.role = 'admin' and a.power = p_power);
$$;
create or replace function public.log_admin(p_action text, p_target uuid, p_detail jsonb default null) returns void
language sql security definer set search_path to 'public' as $$
  insert into public.admin_log (who, action, target, detail) values (auth.uid(), p_action, p_target, p_detail);
$$;
revoke execute on function public.role_of(uuid), public.has_power(uuid, text), public.log_admin(text, uuid, jsonb) from public, anon, authenticated;

-- what the app may show me: my role and, if I am an admin, my powers
create or replace function public.my_role() returns json
language sql stable security definer set search_path to 'public' as $$
  select json_build_object('role', public.role_of(auth.uid()),
    'powers', coalesce((select json_agg(power order by power) from public.admin_powers where user_id = auth.uid()), '[]'::json));
$$;

-- the owner: everyone with a role, and their powers
create or replace function public.team() returns json
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can see the team.'; end if;
  return coalesce((select json_agg(json_build_object('id', r.user_id, 'role', r.role, 'name', p.display_name,
      'powers', coalesce((select json_agg(a.power order by a.power) from public.admin_powers a where a.user_id = r.user_id), '[]'::json))
      order by r.granted_at)
    from public.app_roles r left join public.profiles p on p.id = r.user_id), '[]'::json);
end; $$;

-- the owner switches one power on or off for one admin
create or replace function public.set_power(p_user uuid, p_power text, p_on boolean) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can change powers.'; end if;
  if public.role_of(p_user) is distinct from 'admin' then raise exception 'Powers are only for admins.'; end if;
  if p_on then
    insert into public.admin_powers (user_id, power, set_by) values (p_user, p_power, auth.uid()) on conflict do nothing;
  else
    delete from public.admin_powers where user_id = p_user and power = p_power;
  end if;
  perform public.log_admin(case when p_on then 'power on' else 'power off' end, p_user, json_build_object('power', p_power)::jsonb);
end; $$;

-- the owner gives a role (never 'owner'); an admin with manage_helpers may bring on a helper (an admin, no powers)
create or replace function public.give_role(p_email text, p_role text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare v uuid; me text := public.role_of(auth.uid());
begin
  if p_role not in ('content_designer', 'admin') then raise exception 'That role cannot be given.'; end if;
  if not (me = 'owner' or (p_role = 'admin' and public.has_power(auth.uid(), 'manage_helpers'))) then
    raise exception 'You cannot give that role.';
  end if;
  select id into v from auth.users where lower(email) = lower(btrim(p_email));
  if v is null then raise exception 'No account with that email.'; end if;
  if public.role_of(v) = 'owner' then raise exception 'The owner keeps their role.'; end if;
  insert into public.app_roles (user_id, role, granted_by) values (v, p_role, auth.uid())
    on conflict (user_id) do update set role = excluded.role, granted_by = excluded.granted_by, granted_at = now();
  delete from public.admin_powers where user_id = v;   -- a new helper starts with no powers
  perform public.log_admin('role given', v, json_build_object('role', p_role)::jsonb);
end; $$;

-- let go of a helper: the owner (anyone but the owner), or an admin with manage_helpers (admins only)
create or replace function public.take_role(p_user uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
declare me text := public.role_of(auth.uid()); r text := public.role_of(p_user);
begin
  if r is null then raise exception 'They have no role.'; end if;
  if r = 'owner' then raise exception 'The owner keeps their role.'; end if;
  if not (me = 'owner' or (r = 'admin' and public.has_power(auth.uid(), 'manage_helpers'))) then
    raise exception 'You cannot do that.';
  end if;
  delete from public.app_roles where user_id = p_user;
  perform public.log_admin('role taken', p_user, json_build_object('role', r)::jsonb);
end; $$;

-- help users: one person's profile and set-up, to help them (looked at, and logged)
create or replace function public.admin_look(p_email text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare v uuid; out json;
begin
  if not (public.role_of(auth.uid()) = 'owner' or public.has_power(auth.uid(), 'help_users')) then raise exception 'You cannot do that.'; end if;
  select id into v from auth.users where lower(email) = lower(btrim(p_email));
  if v is null then raise exception 'No account with that email.'; end if;
  select json_build_object('name', p.display_name, 'experience', p.experience, 'range', json_build_array(p.range_lo, p.range_hi),
      'joined', u.created_at, 'last_sign_in', u.last_sign_in_at, 'stopped', u.banned_until is not null and u.banned_until > now())
    into out from auth.users u left join public.profiles p on p.id = u.id where u.id = v;
  perform public.log_admin('looked', v, null);
  return out;
end; $$;

-- remove users: stop them signing in (nothing of theirs is deleted); p_stop false lets them back in
create or replace function public.admin_stop(p_email text, p_stop boolean) returns void
language plpgsql security definer set search_path to 'public' as $$
declare v uuid;
begin
  if not (public.role_of(auth.uid()) = 'owner' or public.has_power(auth.uid(), 'remove_users')) then raise exception 'You cannot do that.'; end if;
  select id into v from auth.users where lower(email) = lower(btrim(p_email));
  if v is null then raise exception 'No account with that email.'; end if;
  if public.role_of(v) = 'owner' then raise exception 'The owner cannot be stopped.'; end if;
  update auth.users set banned_until = case when p_stop then 'infinity'::timestamptz else null end where id = v;
  perform public.log_admin(case when p_stop then 'stopped' else 'let back in' end, v, null);
end; $$;

-- close accounts: delete one person's account and everything of theirs (their rows go with it,
-- by the database's own rules). Their recording files can't be deleted from here (only their owner,
-- or the dashboard, can): they are listed in the log, and handed back, to remove from the dashboard.
create or replace function public.admin_close(p_email text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare v uuid; files json;
begin
  if not (public.role_of(auth.uid()) = 'owner' or public.has_power(auth.uid(), 'close_accounts')) then raise exception 'You cannot do that.'; end if;
  select id into v from auth.users where lower(email) = lower(btrim(p_email));
  if v is null then raise exception 'No account with that email.'; end if;
  if public.role_of(v) = 'owner' then raise exception 'The owner''s account cannot be closed.'; end if;
  select coalesce(json_agg(name), '[]'::json) into files from storage.objects where bucket_id = 'takes' and owner = v;
  perform public.log_admin('closed', v, json_build_object('files_left', files)::jsonb);
  delete from auth.users where id = v;
  return files;
end; $$;

-- the owner reads the log
create or replace function public.admin_log_recent(p_limit int default 100) returns json
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can read the log.'; end if;
  return coalesce((select json_agg(x) from (select l.at, l.action, l.detail, w.display_name as who, t.display_name as target
    from public.admin_log l left join public.profiles w on w.id = l.who left join public.profiles t on t.id = l.target
    order by l.at desc limit least(p_limit, 500)) x), '[]'::json);
end; $$;

revoke execute on function public.my_role(), public.team(), public.set_power(uuid, text, boolean), public.give_role(text, text),
  public.take_role(uuid), public.admin_look(text), public.admin_stop(text, boolean), public.admin_close(text), public.admin_log_recent(int)
  from public, anon;
grant execute on function public.my_role(), public.team(), public.set_power(uuid, text, boolean), public.give_role(text, text),
  public.take_role(uuid), public.admin_look(text), public.admin_stop(text, boolean), public.admin_close(text), public.admin_log_recent(int)
  to authenticated;

-- the owner: Robert's account, by its sign-in email, when Robert applies this
insert into public.app_roles (user_id, role)
  select id, 'owner' from auth.users where lower(email) = 'lyonxdewitt@gmail.com'
  on conflict do nothing;
