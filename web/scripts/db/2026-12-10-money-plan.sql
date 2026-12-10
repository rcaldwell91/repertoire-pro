-- APPLIED 10 Dec 2026 as migration money_plan_off, after a dry run that rolled back (Big build 12, Parts 1 and 2). The money plan, TEST MODE ONLY, switched off.
-- Robert, 9 Dec: three paid plans (Plan A, B, C: names are placeholders), a trial built as settings, new songs a month
-- counted on the server, saved takes capped on the server, song packs.
--
-- THE SMALLEST CHANGE: replaces the old two plans' names in one check, adds columns to two billing tables, adds
-- three small tables (trials, plan_limits, song_credits) and replaces the billing functions. No existing singer data is
-- touched. billing_on stays false, so none of this changes what any singer sees or can do.
--
-- WHAT EACH ROLE CAN CHANGE (not just see): every new table has row security on and NO grant to anon or authenticated,
-- so no one reaches a table directly; the only doors are the functions below.
--                         read                                   change
--   signed out (anon)     nothing                                nothing
--   a singer              own plan, own trial (my_plan)          starts their own trial once (start_trial), only where the
--                                                                server allows it; chooses at a trial's end; nothing else
--   content designer      same as a singer                       same as a singer (no billing power exists)
--   admin (any powers)    same as a singer                       same as a singer
--   owner                 own plan, plus counts (billing_overview) same as a singer; nothing by hand to anyone's plan
--   test account          same as a singer, and may start a trial while billing is off, to test it
--   the server's own key  everything                             the webhook writes plans, trial-with-card and song credits

-- the plans are Plan A, B, C (the table is empty: nothing to move)
alter table public.subscriptions drop constraint if exists subscriptions_plan_check;
alter table public.subscriptions add constraint subscriptions_plan_check check (plan in ('planA', 'planB', 'planC'));
alter table public.subscriptions add column if not exists paused_until timestamptz;

-- the server's copy of the trial settings (core/billing.ts TRIAL_*; a unit test holds the two together)
alter table public.billing_settings add column if not exists trial_days integer not null default 14 check (trial_days in (7, 14));
alter table public.billing_settings add column if not exists trial_needs_card boolean not null default false;
alter table public.billing_settings add column if not exists trial_at_signup boolean not null default false;
alter table public.billing_settings add column if not exists trial_splits integer not null default 5 check (trial_splits between 0 and 100);
alter table public.billing_settings add column if not exists signup_trial_from timestamptz;

-- what each access gets that the server enforces (core/billing.ts gives(); a unit test holds the two together)
create table if not exists public.plan_limits (
  access text primary key check (access in ('free', 'planA', 'planB', 'planC')),
  new_songs_a_month integer not null,
  saved_takes integer,            -- null: no limit; 0: none
  ai_messages_a_day integer not null,
  plan_changes_a_day integer not null
);
insert into public.plan_limits (access, new_songs_a_month, saved_takes, ai_messages_a_day, plan_changes_a_day) values
  ('free', 2, 0, 2, 0), ('planA', 5, 25, 20, 1), ('planB', 10, 50, 50, 3), ('planC', 25, null, 50, 5)
on conflict (access) do nothing;

-- one trial per account, and per card when a card is used
create table if not exists public.trials (
  user_id uuid primary key references auth.users(id) on delete cascade,
  started_at timestamptz not null default now(),
  ends_at timestamptz not null,
  style text not null check (style in ('signup', 'card', 'plain')),
  card_fingerprint text unique,
  choice text check (choice in ('pay', 'free'))      -- what they chose at the end (with a card); none means free
);

-- extra new songs, sold in packs: each purchase is one row; the webhook writes it
create table if not exists public.song_credits (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  songs integer not null check (songs > 0),
  bought_at timestamptz not null default now(),
  order_ref text unique
);

alter table public.plan_limits enable row level security;
alter table public.trials enable row level security;
alter table public.song_credits enable row level security;
revoke all on public.plan_limits, public.trials, public.song_credits from public, anon, authenticated;

-- a paused account keeps everything (Robert, 9 Dec)
create or replace function public.plan_access(p_plan text, p_status text, p_end timestamptz, p_grace timestamptz, p_now timestamptz default now())
returns text language sql immutable set search_path = public as $$
  select case
    when p_plan is null or p_status is null then 'free'
    when p_status in ('active', 'trialing') then
      case when (p_end is not null and p_now <= p_end) or (p_grace is not null and p_now <= p_grace) then p_plan else 'free' end
    when p_status in ('past_due', 'unpaid') then
      case when p_grace is not null and p_now <= p_grace then p_plan else 'free' end
    when p_status = 'canceled' then
      case when p_end is not null and p_now <= p_end then p_plan else 'free' end
    when p_status = 'paused' then p_plan
    else 'free'
  end;
$$;

-- what a person has now: a paid plan, else a running trial (Plan C), else free. The server's one answer; the AI function,
-- the separator and the takes rule all ask it.
create or replace function public.access_of(p uuid) returns text
language plpgsql stable security definer set search_path = public as $$
declare s public.subscriptions%rowtype; t public.trials%rowtype; a text;
begin
  select * into s from public.subscriptions where user_id = p;
  a := public.plan_access(s.plan, s.status, s.current_period_end, s.grace_until);
  if a <> 'free' then return a; end if;
  select * into t from public.trials where user_id = p;
  if found and now() >= t.started_at and now() <= t.ends_at then return 'planC'; end if;
  return 'free';
end $$;
revoke execute on function public.access_of(uuid) from public, anon, authenticated;
grant execute on function public.access_of(uuid) to service_role;

-- a trial the singer starts without a card (TRIAL_NEEDS_CARD off). Once per account. Only where billing is allowed for them.
create or replace function public.start_trial() returns json
language plpgsql security definer set search_path = public as $$
declare b public.billing_settings%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if not public.billing_allowed(auth.uid()) then raise exception 'Not available.'; end if;
  select * into b from public.billing_settings where id = 1;
  if b.trial_needs_card then raise exception 'A card is needed to start the trial.'; end if;
  if exists (select 1 from public.trials where user_id = auth.uid()) then raise exception 'You have had your trial.'; end if;
  insert into public.trials (user_id, ends_at, style) values (auth.uid(), now() + make_interval(days => b.trial_days), 'plain');
  return public.my_plan();
end $$;

-- every new singer starts on Plan C for the trial days, no card (TRIAL_AT_SIGNUP on): asked by the app when signed in
create or replace function public.ensure_signup_trial() returns json
language plpgsql security definer set search_path = public as $$
declare b public.billing_settings%rowtype; made timestamptz;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  select * into b from public.billing_settings where id = 1;
  if b.billing_on and b.trial_at_signup and b.signup_trial_from is not null
     and not exists (select 1 from public.trials where user_id = auth.uid()) then
    select created_at into made from auth.users where id = auth.uid();
    if made >= b.signup_trial_from then
      insert into public.trials (user_id, ends_at, style) values (auth.uid(), now() + make_interval(days => b.trial_days), 'signup');
    end if;
  end if;
  return public.my_plan();
end $$;

-- a trial that needs a card: the webhook starts it after the card is added (nothing is charged), once per account and per card
create or replace function public.start_trial_with_card(p uuid, p_fingerprint text) returns boolean
language plpgsql security definer set search_path = public as $$
declare b public.billing_settings%rowtype;
begin
  select * into b from public.billing_settings where id = 1;
  if exists (select 1 from public.trials where user_id = p) then return false; end if;
  if p_fingerprint is not null and exists (select 1 from public.trials where card_fingerprint = p_fingerprint) then return false; end if;
  insert into public.trials (user_id, ends_at, style, card_fingerprint) values (p, now() + make_interval(days => b.trial_days), 'card', p_fingerprint);
  return true;
end $$;
revoke execute on function public.start_trial_with_card(uuid, text) from public, anon, authenticated;
grant execute on function public.start_trial_with_card(uuid, text) to service_role;

-- at the end of a card trial the singer chooses; no answer means free (nothing is ever charged by itself)
create or replace function public.trial_choose(p_choice text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if p_choice not in ('pay', 'free') then raise exception 'Pay or free.'; end if;
  update public.trials set choice = p_choice where user_id = auth.uid() and now() > ends_at and choice is null;
end $$;

-- a song pack bought: the webhook records it; its songs count in the month it was bought
create or replace function public.add_song_credits(p uuid, p_songs integer, p_ref text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  insert into public.song_credits (user_id, songs, order_ref) values (p, p_songs, p_ref) on conflict (order_ref) do nothing;
  return found;
end $$;
revoke execute on function public.add_song_credits(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.add_song_credits(uuid, integer, text) to service_role;

-- my plan, for me only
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
    'trial', case when t.user_id is null then null else json_build_object('started_at', t.started_at, 'ends_at', t.ends_at, 'running', now() <= t.ends_at, 'choice', t.choice) end,
    'has_customer', exists (select 1 from public.billing_customers c where c.user_id = auth.uid()) or s.stripe_customer_id is not null
  );
end $$;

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
    'billing_on', (select billing_on from public.billing_settings where id = 1));
end $$;

-- what a person's splits are limited to: { daily, monthly }. Billing off: the owner's daily number and no monthly one.
-- Billing on: the plan's new songs a month (a trial: TRIAL_SPLITS), plus the packs bought this month.
create or replace function public.split_allowance() returns json
language plpgsql stable security definer set search_path = public as $$
declare b public.billing_settings%rowtype; acc text; cap integer; t public.trials%rowtype; packs integer;
begin
  select * into b from public.billing_settings where id = 1;
  if auth.uid() is null or not coalesce(b.billing_on, false) then
    return json_build_object('daily', public.split_limit(), 'monthly', 0);
  end if;
  acc := public.access_of(auth.uid());
  select new_songs_a_month into cap from public.plan_limits where access = acc;
  select * into t from public.trials where user_id = auth.uid();
  if t.user_id is not null and now() <= t.ends_at and acc = 'planC' and not exists (
       select 1 from public.subscriptions s where s.user_id = auth.uid() and public.plan_access(s.plan, s.status, s.current_period_end, s.grace_until) <> 'free') then
    cap := b.trial_splits;
  end if;
  select coalesce(sum(songs), 0) into packs from public.song_credits where user_id = auth.uid() and date_trunc('month', bought_at) = date_trunc('month', now());
  return json_build_object('daily', public.split_limit(), 'monthly', coalesce(cap, 0) + packs);
end $$;

-- saved takes are capped on the server by plan (free: none; A 25; B 50; C no limit), only while billing is on
create or replace function public.takes_cap() returns trigger
language plpgsql security definer set search_path = public as $$
declare on_ boolean; cap integer; have integer; acc text;
begin
  select billing_on into on_ from public.billing_settings where id = 1;
  if not coalesce(on_, false) then return new; end if;
  acc := public.access_of(new.student_id);
  select saved_takes into cap from public.plan_limits where access = acc;
  if cap is null then return new; end if;
  select count(*) into have from public.takes where student_id = new.student_id;
  if have >= cap then raise exception 'Your plan keeps % takes.', cap using errcode = 'P0001'; end if;
  return new;
end $$;
drop trigger if exists takes_cap_trg on public.takes;
create trigger takes_cap_trg before insert on public.takes for each row execute function public.takes_cap();

revoke execute on function public.start_trial(), public.ensure_signup_trial(), public.trial_choose(text), public.my_plan(),
  public.billing_overview(), public.split_allowance() from public, anon;
grant execute on function public.start_trial(), public.ensure_signup_trial(), public.trial_choose(text), public.my_plan(),
  public.billing_overview(), public.split_allowance() to authenticated;
