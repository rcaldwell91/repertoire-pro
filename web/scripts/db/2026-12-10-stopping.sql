-- APPLIED 11 Dec 2026 (Build 13, Part 1) as migration stopping_paid_data, after the dry run (2026-12-10-stopping.dryrun.sql) matched: predicted = actual, all rolled back. Big build 12, Part 3. Stopping paying: paid data hidden, kept 30 days, then deleted
-- for good through one logged function, never a raw delete. TEST MODE ONLY, switched off: nothing here runs by itself
-- (no schedule is set while billing is off), and with billing off nobody is ever marked as stopped.
--
-- Robert, 9 Dec: when someone stops paying (cancelled, or a failed card after the 7-day grace, or a trial ended without
-- paying) they move to free; their paid data (scores, saved takes, tracking, wrap-ups, levels above free) is hidden,
-- not deleted. They are told and offered a download. Paying again within 30 days brings everything back. After 30
-- days it is deleted for good, with a warning before.
--
-- WHAT THE DELETE REMOVES (listed before building, 10 Dec), and what depends on it:
--   results (scores)              except level checks up to Intermediate 1 (the free plan's placement is kept)
--   takes (saved takes' rows)     their recordings (storage 'takes', owner = them) are removed first by the sweep
--                                 function through Storage, as the account delete does; this refuses while any are left
--   song_befores                  depends on takes (a Before is a take id); goes with them
--   weekly_ratings (wrap-ups)
--   checkins (daily check-ins: tracking)
-- KEPT: the account, profile, songs (on their phone only), range, set-up answers, program runs (free keeps 3 days of a
--   program), AI lesson plans, tension spots, messages, coach links, roles, billing rows, and the days they practised
--   (practice_days: dates only, so the streak is kept).
-- Coach-owned rows are never touched: only rows where they are the singer (student_id) go.
--
-- WHAT EACH ROLE CAN CHANGE: the new tables have row security on and no grant to anyone; the doors are functions.
--   signed out            nothing
--   a singer              marks today as practised (mark_practised: today or yesterday only, their own); reads their
--                         own days (my_practice_days) and their own data state (in my_plan)
--   content designer, admin, owner, test account: the same as a singer
--   the server's own key  billing_sweep (marks who stopped, warns, lists who is due) and purge_paid_data

-- how long they have been paying (the cancel screen's discount depends on it): set by the database itself
alter table public.subscriptions add column if not exists paying_since timestamptz;
create or replace function public.subscriptions_paying_since() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.paying_since is null and new.status in ('active', 'past_due', 'paused') then
    new.paying_since := coalesce(case when tg_op = 'UPDATE' then old.paying_since end, now());
  end if;
  return new;
end $$;
create or replace trigger subscriptions_paying_since_trg before insert or update on public.subscriptions
  for each row execute function public.subscriptions_paying_since();

-- one row per person whose paid access ended
create table if not exists public.paid_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  stopped_at timestamptz,          -- when paid access (or a trial) ended; null while they have it
  warned_at timestamptz,           -- when the warning before the delete was due and shown
  purged_at timestamptz,
  purged jsonb                     -- what was deleted, by table
);
-- the days someone practised: dates only (no scores), so the streak is kept when scores are not
create table if not exists public.practice_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);
alter table public.paid_data enable row level security;
alter table public.practice_days enable row level security;
revoke all on public.paid_data, public.practice_days from public, anon, authenticated;

-- a free singer's practice reaches the account as a day only
create or replace function public.mark_practised(p_day date) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if p_day is null or p_day < current_date - 1 or p_day > current_date + 1 then raise exception 'Today only.'; end if;
  insert into public.practice_days (user_id, day) values (auth.uid(), p_day) on conflict do nothing;
end $$;
create or replace function public.my_practice_days() returns setof date
language sql stable security definer set search_path = public as $$
  select day from public.practice_days where user_id = auth.uid() and day >= current_date - 400 order by day desc;
$$;

-- the data state of one person: shown, hidden (with the day it goes), or deleted
create or replace function public.data_state_of(p uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare d public.paid_data%rowtype;
begin
  select * into d from public.paid_data where user_id = p;
  if d.purged_at is not null then return json_build_object('state', 'deleted', 'deleted_at', d.purged_at); end if;
  if d.stopped_at is null or now() < d.stopped_at then return json_build_object('state', 'shown'); end if;
  return json_build_object('state', 'hidden', 'stopped_at', d.stopped_at, 'delete_on', d.stopped_at + interval '30 days',
    'warn', now() >= d.stopped_at + interval '23 days');
end $$;
revoke execute on function public.data_state_of(uuid) from public, anon, authenticated;
grant execute on function public.data_state_of(uuid) to service_role;

-- when someone's paid access ended (null while they have it): the period's end, the grace's end, or the trial's end
create or replace function public.paid_ended_at(p uuid) returns timestamptz
language plpgsql stable security definer set search_path = public as $$
declare s public.subscriptions%rowtype; t public.trials%rowtype; ended timestamptz;
begin
  if public.access_of(p) <> 'free' then return null; end if;
  select * into s from public.subscriptions where user_id = p;
  select * into t from public.trials where user_id = p;
  if s.user_id is null and t.user_id is null then return null; end if;   -- never paid, never trialled: nothing to hide
  ended := greatest(
    case when s.user_id is not null then coalesce(case when s.status in ('past_due', 'unpaid') then s.grace_until end, s.current_period_end) end,
    case when t.user_id is not null then t.ends_at end);
  return least(coalesce(ended, now()), now());
end $$;
revoke execute on function public.paid_ended_at(uuid) from public, anon, authenticated;
grant execute on function public.paid_ended_at(uuid) to service_role;

-- the daily sweep (to be run by the billing-sweep function once billing is on; not scheduled now). Marks who stopped,
-- clears it for anyone who came back, marks the warning, and returns who is due for the delete.
-- With billing off it does nothing unless p_force (used only by the rolled-back dry run).
create or replace function public.billing_sweep(p_force boolean default false) returns json
language plpgsql security definer set search_path = public as $$
declare on_ boolean; stopped int := 0; back int := 0; warned int := 0; due uuid[];
begin
  select billing_on into on_ from public.billing_settings where id = 1;
  if not coalesce(on_, false) and not p_force then return json_build_object('billing_on', false); end if;
  -- anyone paying again (or on a trial): shown again, and marked afresh if they stop later
  update public.paid_data d set stopped_at = null, warned_at = null, purged_at = null
   where (d.stopped_at is not null or d.purged_at is not null) and public.access_of(d.user_id) <> 'free';
  get diagnostics back = row_count;
  with who as (select user_id from public.subscriptions union select user_id from public.trials),
       e as (select w.user_id, public.paid_ended_at(w.user_id) as ended from who w)
  insert into public.paid_data (user_id, stopped_at)
  select user_id, ended from e where ended is not null
  on conflict (user_id) do update set stopped_at = excluded.stopped_at
    where public.paid_data.stopped_at is null and public.paid_data.purged_at is null;
  get diagnostics stopped = row_count;
  update public.paid_data set warned_at = now()
   where stopped_at is not null and purged_at is null and warned_at is null and now() >= stopped_at + interval '23 days';
  get diagnostics warned = row_count;
  select coalesce(array_agg(user_id), '{}') into due from public.paid_data
   where stopped_at is not null and purged_at is null and now() >= stopped_at + interval '30 days';
  return json_build_object('stopped', stopped, 'came_back', back, 'warned', warned, 'due', due);
end $$;
revoke execute on function public.billing_sweep(boolean) from public, anon, authenticated;
grant execute on function public.billing_sweep(boolean) to service_role;

-- THE delete: one person's paid data, only when it is due (30 days after stopping, not back since), logged.
-- p_check = true only counts (the same counts the delete then reports).
create or replace function public.purge_paid_data(p uuid, p_check boolean default true) returns json
language plpgsql security definer set search_path = public as $$
declare d public.paid_data%rowtype; out json; files int;
begin
  select * into d from public.paid_data where user_id = p;
  if d.user_id is null or d.stopped_at is null or d.purged_at is not null then raise exception 'Not stopped: nothing to remove.'; end if;
  if now() < d.stopped_at + interval '30 days' then raise exception 'Kept until %.', d.stopped_at + interval '30 days'; end if;
  if public.access_of(p) <> 'free' then raise exception 'They are paying again: nothing to remove.'; end if;
  select json_build_object(
    'results', (select count(*) from public.results r where r.student_id = p
                 and not (r.app_ex_id = 'levelcheck' and coalesce((r.details->>'to')::int, 99) <= 5)),
    'takes', (select count(*) from public.takes where student_id = p),
    'song_befores', (select count(*) from public.song_befores where student_id = p),
    'weekly_ratings', (select count(*) from public.weekly_ratings where student_id = p),
    'checkins', (select count(*) from public.checkins where student_id = p)
  ) into out;
  if p_check then return out; end if;
  select count(*) into files from storage.objects where bucket_id = 'takes' and owner = p;
  if files > 0 then raise exception 'recordings left: % (the sweep removes them first)', files; end if;
  -- the streak is kept: the days they practised, dates only
  insert into public.practice_days (user_id, day)
    select p, (created_at at time zone 'utc')::date from public.results where student_id = p
    union select p, (created_at at time zone 'utc')::date from public.takes where student_id = p
  on conflict do nothing;
  with a as (delete from public.song_befores where student_id = p returning 1),
       b as (delete from public.takes where student_id = p returning 1),
       c as (delete from public.results r where r.student_id = p and not (r.app_ex_id = 'levelcheck' and coalesce((r.details->>'to')::int, 99) <= 5) returning 1),
       e as (delete from public.weekly_ratings where student_id = p returning 1),
       f as (delete from public.checkins where student_id = p returning 1)
  select 1 into files;
  update public.paid_data set purged_at = now(), purged = out::jsonb where user_id = p;
  insert into public.admin_log (who, action, target, detail) values (null, 'purge_paid_data', p, out::jsonb);
  return out;
end $$;
revoke execute on function public.purge_paid_data(uuid, boolean) from public, anon, authenticated;
grant execute on function public.purge_paid_data(uuid, boolean) to service_role;

-- my_plan, with the data state and how long they have been paying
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
    'has_customer', exists (select 1 from public.billing_customers c where c.user_id = auth.uid()) or s.stripe_customer_id is not null
  );
end $$;

revoke execute on function public.mark_practised(date), public.my_practice_days() from public, anon;
grant execute on function public.mark_practised(date), public.my_practice_days() to authenticated;
