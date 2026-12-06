-- 6 Dec 2026 (Big build 6, Part 4; decided by Robert 4 Dec): reminders by free
-- web push (the browser's own Push API; no paid service). Sent by the server
-- function "reminders" (supabase/functions/reminders), woken every 15 minutes
-- by the database's own scheduler, at each singer's own time.

-- 1. A phone's reminder sign-up: where to send (the browser's push address and
--    keys), the singer's times (HH:MM, at most two) and time zone. Only its owner
--    reads or changes it; turning reminders off switches it off (no delete).
create table if not exists public.push_subs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null check (length(endpoint) between 10 and 1000),
  p256dh text not null check (length(p256dh) <= 200),
  auth text not null check (length(auth) <= 100),
  times text[] not null default '{}' check (cardinality(times) <= 2),
  tz text not null default 'UTC' check (length(tz) <= 64),
  enabled boolean not null default true,
  last_sent_day date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, endpoint)
);
alter table public.push_subs enable row level security;
create policy push_subs_own_read on public.push_subs for select to authenticated using (student_id = auth.uid());
create policy push_subs_own_add on public.push_subs for insert to authenticated with check (student_id = auth.uid());
create policy push_subs_own_change on public.push_subs for update to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());
revoke all on public.push_subs from anon, authenticated;
grant select, insert (endpoint, p256dh, auth, times, tz) on public.push_subs to authenticated;
grant update (p256dh, auth, times, tz, enabled, updated_at) on public.push_subs to authenticated;

-- 2. The server's own push keys (made by the function the first time) and the
--    scheduler's token: no one but the server reads either.
create table if not exists public.push_keys (
  id integer primary key default 1 check (id = 1),
  public_key text not null,
  private_key text not null,
  created_at timestamptz not null default now()
);
alter table public.push_keys enable row level security;
revoke all on public.push_keys from anon, authenticated;
create table if not exists public.push_cron (
  id integer primary key default 1 check (id = 1),
  token text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
insert into public.push_cron (id) values (1) on conflict do nothing;
alter table public.push_cron enable row level security;
revoke all on public.push_cron from anon, authenticated;

-- 3. The scheduler: every 15 minutes, wake the function with the token
create extension if not exists pg_net;
create extension if not exists pg_cron;
select cron.schedule('reminders', '*/15 * * * *', $cron$
  select net.http_post(
    url := 'https://ovafsbloyrlwrolqtcat.supabase.co/functions/v1/reminders',
    headers := jsonb_build_object('content-type', 'application/json', 'x-cron-token', (select token from public.push_cron where id = 1)),
    body := '{}'::jsonb)
$cron$);

-- 4. The test clean-up also clears the test accounts' own reminder sign-ups (last six hours)
create or replace function public.clear_my_test_programs(since timestamptz)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  who text;
  a integer; b integer; c integer; d integer; e integer; f integer;
begin
  if me is null then raise exception 'not signed in'; end if;
  select email into who from auth.users where id = me;
  if who is null or who not in ('rp-test@example.com', 'rp-coach@example.com', 'rp-test2@example.com') then raise exception 'only the test accounts'; end if;
  if since < now() - interval '6 hours' then raise exception 'only rows from the last six hours'; end if;
  delete from public.program_runs where student_id = me and created_at >= since; get diagnostics a = row_count;
  delete from public.checkins where student_id = me and created_at >= since; get diagnostics b = row_count;
  delete from public.weekly_ratings where student_id = me and created_at >= since; get diagnostics c = row_count;
  delete from public.help_requests where student_id = me and created_at >= since; get diagnostics d = row_count;
  delete from public.ai_plans where student_id = me and created_at >= since; get diagnostics e = row_count;
  delete from public.push_subs where student_id = me and created_at >= since; get diagnostics f = row_count;
  return a + b + c + d + e + f;
end;
$$;
revoke all on function public.clear_my_test_programs(timestamptz) from public, anon;
grant execute on function public.clear_my_test_programs(timestamptz) to authenticated;
