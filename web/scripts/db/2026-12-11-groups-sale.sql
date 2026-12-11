-- APPLIED 11 Dec 2026 as migration groups_and_sale, after its dry run (2026-12-11-groups-sale.dryrun.sql) matched, all rolled back. Build 13, Part 2 (Robert's Build 12 Parts 4 and 5, 9 Dec): duo and family, and the sale. TEST MODE ONLY, switched off.
-- Nothing here changes what any singer sees while billing is off: only the owner and the test accounts can make or join
-- a group (billing_allowed), and the sale is offered only by the billing function when billing is on.
--
-- DUO AND FAMILY. A group has one payer (the owner of the group) and up to 2 (duo) or 4 (family) singers. Every member
-- keeps their own account, levels, scores and songs. A member has the group's plan while the payer has it.
-- Two existing accounts link into a duo by consent on both sides: the payer makes a one-time code, the other enters it.
-- Inside a group a singer can share an exercise or one of their own takes with another member, only when they choose,
-- each time (one row per share). Song splits are never shared: the only kinds are 'exercise' and 'take'.
--
-- WHAT EACH ROLE CAN READ AND CHANGE (no table is reachable directly; the doors are functions):
--   signed out          nothing                                   nothing
--   a singer, no group  nothing about groups                       makes a group (only where billing allows it), joins one with a code
--   group payer         their group, its members, codes they made  makes a code (once, 2 days), removes a member, ends the group
--   group member        their group and its members' names          leaves; shares an exercise or their own take with a member
--   a share's receiver  the shares sent to them (my_shares)        marks one seen
--   a share's sender    the shares they sent                        takes one back (removed_at, never wiped)
--   owner, admin, content designer: the same as a singer; the owner also sees counts (billing_overview)
--   the server's key    everything                                 the sale's slots (sale_confirm), the told mark
--
-- THE SALE. The first 1,000 paying singers get half off for a year. The count is the real number of confirmed slots,
-- from the server, never padded. Each slot records when it ends and when the singer was told the price goes up.

-- the server's copy of the sale and group settings (core/billing.ts; a unit test holds them together)
alter table public.billing_settings add column if not exists sale_first integer not null default 1000;
alter table public.billing_settings add column if not exists sale_months integer not null default 12;
alter table public.billing_settings add column if not exists sale_tell_days integer not null default 30;

create table if not exists public.plan_groups (
  id uuid primary key default gen_random_uuid(),
  payer uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('duo', 'family')),
  created_at timestamptz not null default now(),
  ended_at timestamptz
);
create table if not exists public.group_members (
  group_id uuid not null references public.plan_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create table if not exists public.group_codes (
  code text primary key,
  group_id uuid not null references public.plan_groups(id) on delete cascade,
  made_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_by uuid references auth.users(id) on delete set null,
  used_at timestamptz
);
create table if not exists public.shares (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.plan_groups(id) on delete cascade,
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('exercise', 'take')),
  ref text not null check (length(ref) between 1 and 2000),
  title text check (length(title) <= 200),
  made_at timestamptz not null default now(),
  seen_at timestamptz,
  removed_at timestamptz
);
create table if not exists public.sale_slots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  n integer not null unique,
  confirmed_at timestamptz not null default now(),
  ends_at timestamptz not null,
  told_at timestamptz
);
-- one open group per payer; one open group per singer is checked by group_of() in every door
create unique index if not exists plan_groups_one_open on public.plan_groups (payer) where ended_at is null;
alter table public.plan_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_codes enable row level security;
alter table public.shares enable row level security;
alter table public.sale_slots enable row level security;
revoke all on public.plan_groups, public.group_members, public.group_codes, public.shares, public.sale_slots from public, anon, authenticated;

-- the group a person is in (as payer or member), if any
create or replace function public.group_of(p uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select g.id from public.plan_groups g
  where g.ended_at is null and (g.payer = p or exists (select 1 from public.group_members m where m.group_id = g.id and m.user_id = p))
  limit 1;
$$;
revoke execute on function public.group_of(uuid) from public, anon, authenticated;
grant execute on function public.group_of(uuid) to service_role;

-- what a person has now: their own paid plan, else the group payer's paid plan, else a running trial, else free
create or replace function public.access_of(p uuid) returns text
language plpgsql stable security definer set search_path = public as $$
declare s public.subscriptions%rowtype; t public.trials%rowtype; a text; payer uuid;
begin
  select * into s from public.subscriptions where user_id = p;
  a := public.plan_access(s.plan, s.status, s.current_period_end, s.grace_until);
  if a <> 'free' then return a; end if;
  select g.payer into payer from public.plan_groups g join public.group_members m on m.group_id = g.id
   where m.user_id = p and g.ended_at is null and g.payer <> p limit 1;
  if payer is not null then
    select * into s from public.subscriptions where user_id = payer;
    a := public.plan_access(s.plan, s.status, s.current_period_end, s.grace_until);
    if a <> 'free' then return a; end if;
  end if;
  select * into t from public.trials where user_id = p;
  if found and now() >= t.started_at and now() <= t.ends_at then return 'planC'; end if;
  return 'free';
end $$;
revoke execute on function public.access_of(uuid) from public, anon, authenticated;
grant execute on function public.access_of(uuid) to service_role;

-- make a group: only where billing allows it (while billing is off: the owner and the test accounts), once
create or replace function public.make_group(p_kind text) returns json
language plpgsql security definer set search_path = public as $$
declare gid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if not public.billing_allowed(auth.uid()) then raise exception 'Not available.'; end if;
  if p_kind not in ('duo', 'family') then raise exception 'Duo or family.'; end if;
  if public.group_of(auth.uid()) is not null then raise exception 'You are in a group already.'; end if;
  insert into public.plan_groups (payer, kind) values (auth.uid(), p_kind) returning id into gid;
  insert into public.group_members (group_id, user_id) values (gid, auth.uid());
  return public.my_group();
end $$;

-- a one-time code to give another singer (the payer only; lasts 2 days)
create or replace function public.group_code() returns text
language plpgsql security definer set search_path = public as $$
declare gid uuid; c text;
begin
  select id into gid from public.plan_groups where payer = auth.uid() and ended_at is null;
  if gid is null then raise exception 'Only the payer makes a code.'; end if;
  c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into public.group_codes (code, group_id, expires_at) values (c, gid, now() + interval '2 days');
  return c;
end $$;

-- join with a code: both sides chose it (the payer made the code; this singer entered it). Their own account, levels,
-- scores and songs stay theirs.
create or replace function public.join_group(p_code text) returns json
language plpgsql security definer set search_path = public as $$
declare c public.group_codes%rowtype; g public.plan_groups%rowtype; n int; size int;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if public.group_of(auth.uid()) is not null then raise exception 'You are in a group already.'; end if;
  select * into c from public.group_codes where code = upper(trim(p_code)) for update;
  if c.code is null or c.used_at is not null or now() > c.expires_at then raise exception 'That code does not work.'; end if;
  select * into g from public.plan_groups where id = c.group_id and ended_at is null;
  if g.id is null then raise exception 'That code does not work.'; end if;
  size := case g.kind when 'duo' then 2 else 4 end;
  select count(*) into n from public.group_members where group_id = g.id;
  if n >= size then raise exception 'That group is full.'; end if;
  insert into public.group_members (group_id, user_id) values (g.id, auth.uid());
  update public.group_codes set used_by = auth.uid(), used_at = now() where code = c.code;
  return public.my_group();
end $$;

-- leave (a member), or remove a member (the payer). The payer ends the group by leaving it; members keep everything of
-- their own and go back to their own plan.
create or replace function public.leave_group(p_who uuid default null) returns json
language plpgsql security definer set search_path = public as $$
declare gid uuid; payer uuid; who uuid := coalesce(p_who, auth.uid()); k int;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  gid := public.group_of(auth.uid());
  if gid is null then raise exception 'You are not in a group.'; end if;
  select g.payer into payer from public.plan_groups g where g.id = gid;
  if who <> auth.uid() and payer <> auth.uid() then raise exception 'Only the payer removes someone.'; end if;
  if who = payer then
    update public.plan_groups set ended_at = now() where id = gid;
    update public.shares set removed_at = coalesce(removed_at, now()) where group_id = gid;
  else
    -- removal of the membership row is the leaving itself (their own data is untouched)
    with gone as (delete from public.group_members where group_id = gid and user_id = who returning 1) select count(*) into k from gone;
  end if;
  return public.my_group();
end $$;

-- my group, for me: its kind, who pays, and the members' display names (never their emails or data)
create or replace function public.my_group() returns json
language plpgsql stable security definer set search_path = public as $$
declare gid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  gid := public.group_of(auth.uid());
  if gid is null then return null; end if;
  return (select json_build_object(
    'id', g.id, 'kind', g.kind, 'payer', g.payer = auth.uid(), 'size', case g.kind when 'duo' then 2 else 4 end,
    'members', (select coalesce(json_agg(json_build_object('id', m.user_id, 'name', coalesce(p.display_name, 'Singer'), 'me', m.user_id = auth.uid(), 'payer', m.user_id = g.payer) order by m.joined_at), '[]'::json)
                from public.group_members m left join public.profiles p on p.id = m.user_id where m.group_id = g.id))
    from public.plan_groups g where g.id = gid);
end $$;

-- share an exercise or one of my own takes with one member, this once. A take is shared as a link the sender's own
-- phone made to their own recording (it lasts a week); a song or its split parts can never be shared.
create or replace function public.share_item(p_to uuid, p_kind text, p_ref text, p_title text) returns uuid
language plpgsql security definer set search_path = public as $$
declare gid uuid; sid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if p_kind not in ('exercise', 'take') then raise exception 'Only an exercise or a take.'; end if;
  if p_to = auth.uid() then raise exception 'Pick someone else.'; end if;
  gid := public.group_of(auth.uid());
  if gid is null or public.group_of(p_to) is distinct from gid then raise exception 'Only with someone in your group.'; end if;
  insert into public.shares (group_id, from_user, to_user, kind, ref, title) values (gid, auth.uid(), p_to, p_kind, p_ref, left(p_title, 200)) returning id into sid;
  return sid;
end $$;

create or replace function public.my_shares() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('id', s.id, 'kind', s.kind, 'ref', s.ref, 'title', s.title, 'made_at', s.made_at, 'seen', s.seen_at is not null,
    'from', coalesce(p.display_name, 'Singer'), 'mine', s.from_user = auth.uid()) order by s.made_at desc), '[]'::json)
  from public.shares s left join public.profiles p on p.id = s.from_user
  where s.removed_at is null and (s.to_user = auth.uid() or s.from_user = auth.uid());
$$;
create or replace function public.share_seen(p_id uuid) returns void
language sql security definer set search_path = public as $$
  update public.shares set seen_at = coalesce(seen_at, now()) where id = p_id and to_user = auth.uid();
$$;
create or replace function public.unshare(p_id uuid) returns void
language sql security definer set search_path = public as $$
  update public.shares set removed_at = coalesce(removed_at, now()) where id = p_id and from_user = auth.uid();
$$;

-- THE SALE: the real count of confirmed slots; a slot is confirmed by the webhook on the first paid bill, while the
-- count is under the limit. Never padded: the count is count(*) of real rows.
create or replace function public.sale_count() returns integer
language sql stable security definer set search_path = public as $$ select count(*)::int from public.sale_slots; $$;
create or replace function public.sale_open() returns boolean
language sql stable security definer set search_path = public as $$
  select (select count(*) from public.sale_slots) < (select sale_first from public.billing_settings where id = 1);
$$;
create or replace function public.sale_confirm(p uuid) returns json
language plpgsql security definer set search_path = public as $$
declare b public.billing_settings%rowtype; have public.sale_slots%rowtype; n int;
begin
  perform pg_advisory_xact_lock(hashtext('repertoire_sale'));
  select * into have from public.sale_slots where user_id = p;
  if have.user_id is not null then return json_build_object('n', have.n, 'ends_at', have.ends_at, 'new', false); end if;
  select * into b from public.billing_settings where id = 1;
  select count(*) into n from public.sale_slots;
  if n >= b.sale_first then return null; end if;
  insert into public.sale_slots (user_id, n, ends_at) values (p, n + 1, now() + make_interval(months => b.sale_months));
  return json_build_object('n', n + 1, 'ends_at', now() + make_interval(months => b.sale_months), 'new', true);
end $$;
-- who is due to be told the price goes up (sale_tell_days before it ends), and marking them told
create or replace function public.sale_tell_due() returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('user_id', s.user_id, 'n', s.n, 'ends_at', s.ends_at) order by s.n), '[]'::json)
  from public.sale_slots s, public.billing_settings b
  where b.id = 1 and s.told_at is null and now() >= s.ends_at - make_interval(days => b.sale_tell_days);
$$;
create or replace function public.sale_mark_told(p uuid) returns void
language sql security definer set search_path = public as $$
  update public.sale_slots set told_at = coalesce(told_at, now()) where user_id = p;
$$;
-- the owner's roster: every slot in order, with when it ends and whether they were told
create or replace function public.sale_roster() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can see this.'; end if;
  return (select json_build_object('count', count(*), 'limit', (select sale_first from public.billing_settings where id = 1),
    'slots', coalesce(json_agg(json_build_object('n', s.n, 'confirmed_at', s.confirmed_at, 'ends_at', s.ends_at, 'told', s.told_at is not null) order by s.n), '[]'::json))
    from public.sale_slots s);
end $$;

revoke execute on function public.sale_confirm(uuid), public.sale_tell_due(), public.sale_mark_told(uuid), public.sale_count(), public.sale_open() from public, anon, authenticated;
grant execute on function public.sale_confirm(uuid), public.sale_tell_due(), public.sale_mark_told(uuid), public.sale_count(), public.sale_open() to service_role;
revoke execute on function public.make_group(text), public.group_code(), public.join_group(text), public.leave_group(uuid), public.my_group(),
  public.share_item(uuid, text, text, text), public.my_shares(), public.share_seen(uuid), public.unshare(uuid), public.sale_roster() from public, anon;
grant execute on function public.make_group(text), public.group_code(), public.join_group(text), public.leave_group(uuid), public.my_group(),
  public.share_item(uuid, text, text, text), public.my_shares(), public.share_seen(uuid), public.unshare(uuid), public.sale_roster() to authenticated;

-- my_plan: the sale slot, if they have one (Build 13)
create or replace function public.my_plan() returns json
language plpgsql stable security definer set search_path = public as $$
declare s public.subscriptions%rowtype; t public.trials%rowtype; b public.billing_settings%rowtype; acc text;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  select * into b from public.billing_settings where id = 1;
  select * into s from public.subscriptions where user_id = auth.uid();
  select * into t from public.trials where user_id = auth.uid();
  acc := public.access_of(auth.uid());
  return json_build_object(
    'billing_on', coalesce(b.billing_on, false),
    'can_open', public.billing_allowed(auth.uid()),
    'access', acc,
    'plan', s.plan, 'interval', s.interval, 'status', s.status,
    'renews_at', case when coalesce(s.cancel_at_period_end, false) then null else s.current_period_end end,
    'ends_at', case when coalesce(s.cancel_at_period_end, false) then s.current_period_end else null end,
    'grace_until', case when s.grace_until is not null and s.grace_until > now() and s.status in ('past_due', 'unpaid') then s.grace_until else null end,
    'paused_until', s.paused_until,
    'paying_since', s.paying_since,
    'trial', case when t.user_id is null then null else json_build_object('started_at', t.started_at, 'ends_at', t.ends_at, 'running', now() <= t.ends_at, 'choice', t.choice) end,
    'data', public.data_state_of(auth.uid()),
    'sale', (select json_build_object('n', x.n, 'ends_at', x.ends_at, 'tell', now() >= x.ends_at - make_interval(days => b.sale_tell_days)) from public.sale_slots x where x.user_id = auth.uid()),
    'group', public.group_of(auth.uid()) is not null,
    'has_customer', exists (select 1 from public.billing_customers c where c.user_id = auth.uid()) or s.stripe_customer_id is not null
  );
end $$;

-- the owner's counts, with the sale's real count and the groups
create or replace function public.billing_overview() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can see this.'; end if;
  return json_build_object(
    'planA', (select count(*) from public.subscriptions where public.plan_access(plan, status, current_period_end, grace_until) = 'planA'),
    'planB', (select count(*) from public.subscriptions where public.plan_access(plan, status, current_period_end, grace_until) = 'planB'),
    'planC', (select count(*) from public.subscriptions where public.plan_access(plan, status, current_period_end, grace_until) = 'planC'),
    'in_grace', (select count(*) from public.subscriptions where status in ('past_due', 'unpaid') and grace_until > now()),
    'on_trial', (select count(*) from public.trials where now() <= ends_at),
    'sale', (select count(*) from public.sale_slots),
    'sale_limit', (select sale_first from public.billing_settings where id = 1),
    'groups', (select count(*) from public.plan_groups where ended_at is null),
    'billing_on', (select billing_on from public.billing_settings where id = 1));
end $$;
