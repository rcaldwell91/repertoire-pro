-- APPLIED 9 Dec 2026 (Big build 11) after a dry run that rolled back; read back after. (Written in Big build 10, Part 4.) Billing, TEST MODE ONLY (Stripe's sandbox).
-- Robert, 8 Dec: nobody pays yet; tier names and prices are not decided (they live in
-- web/src/core/billing.ts, one file, each marked "placeholder, Robert to decide").
--
-- Who has which plan is decided here, on the server, only from Stripe's signed webhook
-- (supabase/functions/stripe-webhook, which checks the signature before it writes anything).
-- The phone never says what plan it is on.
--
-- THE SMALLEST CHANGE: four tables and a few functions. Nothing existing is altered, no row of
-- anything existing is touched, nothing is ever deleted (a lapsed plan only stops giving; the row stays).
--
-- WHAT EACH ROLE CAN CHANGE (not just see). Every billing table has row security on and NO grant
-- to anon or authenticated, so no one reaches a table directly; the only doors are the functions below.
--                         read                                     change
--   signed out (anon)     nothing                                  nothing
--   a singer              own plan only (my_plan)                  nothing: no function lets a singer set a plan,
--                                                                  a customer id, a status or a date
--   content designer      same as a singer                         nothing (no billing power exists)
--   admin (any powers)    same as a singer                         nothing: "prices and getting paid are never admin powers"
--   owner                 own plan, plus counts (billing_overview) nothing by hand: the only writer is the webhook
--   test account          same as a singer, plus may open the      nothing by hand (the webhook is the only writer)
--                         billing screens (billing_allowed)
--   the server's own key  everything                               only supabase/functions/stripe-webhook and /billing use it
-- A person with two roles (an owner who also sings) gets the union of the above: still no hand-made plan.

create table if not exists public.billing_settings (
  id integer primary key default 1 check (id = 1),
  billing_on boolean not null default false,          -- the server's copy of BILLING_ON (off): limits are enforced only when on
  updated_at timestamptz not null default now()
);
insert into public.billing_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  plan text check (plan in ('plan1', 'plan2')),
  interval text check (interval in ('month', 'year')),
  status text check (status in ('trialing', 'active', 'past_due', 'unpaid', 'canceled', 'incomplete', 'incomplete_expired', 'paused')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  grace_until timestamptz,
  updated_at timestamptz not null default now()
);

-- a customer before there is a plan (Checkout was opened): which account the Stripe customer is
create table if not exists public.billing_customers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stripe_customer_id text not null unique,
  created_at timestamptz not null default now()
);

-- every Stripe event seen once: the same event twice changes nothing
create table if not exists public.stripe_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now(),
  handled boolean not null default false           -- set once the event has been applied; an unhandled one is tried again
);

alter table public.billing_settings enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_customers enable row level security;
alter table public.stripe_events enable row level security;
revoke all on public.billing_settings, public.subscriptions, public.billing_customers, public.stripe_events from public, anon, authenticated;

-- the access a row gives at a moment: free, plan1 or plan2. The same rule as accessOf() in billing.ts (a test holds them together).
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
    else 'free'
  end;
$$;

-- who may open the billing screens while BILLING_ON is off: the owner and the test accounts. Decided here, never from the phone.
-- Only ever asked about oneself (p must be the caller), so a singer can't learn who else is a tester.
create or replace function public.billing_allowed(p uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(p is not null and p = auth.uid() and (
    coalesce(public.role_of(p) = 'owner', false)
    or exists (select 1 from auth.users u where u.id = p and u.email in ('rp-test@example.com', 'rp-test2@example.com', 'rp-coach@example.com'))
    or coalesce((select billing_on from public.billing_settings where id = 1), false)
  ), false);
$$;

-- my plan, for me only: what the app shows and what the limits read
create or replace function public.my_plan() returns json
language plpgsql stable security definer set search_path = public as $$
declare s public.subscriptions%rowtype; on_ boolean; acc text;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  select billing_on into on_ from public.billing_settings where id = 1;
  select * into s from public.subscriptions where user_id = auth.uid();
  acc := public.plan_access(s.plan, s.status, s.current_period_end, s.grace_until);
  return json_build_object(
    'billing_on', coalesce(on_, false),
    'can_open', public.billing_allowed(auth.uid()),
    'access', acc,
    'plan', s.plan, 'interval', s.interval, 'status', s.status,
    'renews_at', case when coalesce(s.cancel_at_period_end, false) then null else s.current_period_end end,
    'ends_at', case when coalesce(s.cancel_at_period_end, false) then s.current_period_end else null end,
    'grace_until', case when s.grace_until is not null and s.grace_until > now() and s.status in ('past_due', 'unpaid') then s.grace_until else null end,
    'has_customer', exists (select 1 from public.billing_customers c where c.user_id = auth.uid()) or s.stripe_customer_id is not null
  );
end $$;

-- the owner's counts (no names): paying singers by plan, for the "Paying singers" line on Team
create or replace function public.billing_overview() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can see this.'; end if;
  return json_build_object(
    'plan1', (select count(*) from public.subscriptions where public.plan_access(plan, status, current_period_end, grace_until) = 'plan1'),
    'plan2', (select count(*) from public.subscriptions where public.plan_access(plan, status, current_period_end, grace_until) = 'plan2'),
    'in_grace', (select count(*) from public.subscriptions where status in ('past_due', 'unpaid') and grace_until > now()),
    'billing_on', (select billing_on from public.billing_settings where id = 1));
end $$;

-- the server's own readers (the AI function and the separator ask with the singer's own sign-in or the server key)
-- what a person's splits are limited to: { daily, monthly }. Billing off: the owner's daily number and no monthly one (as today).
create or replace function public.split_allowance() returns json
language plpgsql stable security definer set search_path = public as $$
declare s public.subscriptions%rowtype; on_ boolean; acc text;
begin
  select billing_on into on_ from public.billing_settings where id = 1;
  if auth.uid() is null or not coalesce(on_, false) then
    return json_build_object('daily', public.split_limit(), 'monthly', 0);
  end if;
  select * into s from public.subscriptions where user_id = auth.uid();
  acc := public.plan_access(s.plan, s.status, s.current_period_end, s.grace_until);
  return json_build_object('daily', public.split_limit(), 'monthly', case when acc = 'free' then 1 else 0 end);  -- 1: placeholder, Robert to decide (core/billing.ts FREE_LIMITS.splitsPerMonth)
end $$;

revoke execute on function public.plan_access(text, text, timestamptz, timestamptz, timestamptz), public.billing_allowed(uuid),
  public.my_plan(), public.billing_overview(), public.split_allowance() from public, anon;
grant execute on function public.plan_access(text, text, timestamptz, timestamptz, timestamptz), public.billing_allowed(uuid),
  public.my_plan(), public.billing_overview(), public.split_allowance() to authenticated;

-- The webhook's signing secret, made by Stripe when the billing function sets the endpoint up (action 'setup'),
-- is kept in Supabase's own secret store (Vault), never in a table of ours, the app, the repo, a report or a chat.
-- Only the server's own key can store or read it; no signed-in person and no signed-out visitor can.
create or replace function public.store_webhook_secret(p text) returns void
language plpgsql security definer set search_path = public, vault as $$
declare v uuid;
begin
  select id into v from vault.secrets where name = 'stripe_webhook_secret';
  if v is null then perform vault.create_secret(p, 'stripe_webhook_secret', 'Stripe test-mode webhook signing secret');
  else perform vault.update_secret(v, p); end if;
end $$;
create or replace function public.read_webhook_secret() returns text
language sql stable security definer set search_path = public, vault as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'stripe_webhook_secret';
$$;
revoke all on function public.store_webhook_secret(text), public.read_webhook_secret() from public, anon, authenticated;
grant execute on function public.store_webhook_secret(text), public.read_webhook_secret() to service_role;
