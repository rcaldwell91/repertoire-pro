-- APPLIED 5 Dec 2026 (Big build 5, Part B) with Robert present; read back: RLS on all four tables, ai_calls and ai_settings closed to app users, plans and help requests own-only.
-- 5 Dec 2026 (Big build 5, Part B): the app's AI (Claude Haiku 5.5), safety first.
-- All AI calls go through the Edge Function "ai" (supabase/functions/ai), which holds
-- the key (the Supabase secret ANTHROPIC_API_KEY; never in the app or the repo) and
-- writes here with the service role. Nothing a singer types is kept here except a
-- help request they (or the AI on their behalf) send to a person, and the plans the
-- AI makes for them. Prices are Anthropic's for claude-haiku-5-5, checked 5 Dec 2026
-- on platform.claude.com/docs/en/about-claude/pricing (prompts up to 100,000 tokens).

-- 1. The settings: one row the owner can change
create table if not exists public.ai_settings (
  id integer primary key default 1 check (id = 1),
  enabled boolean not null default true,
  daily_calls integer not null default 40 check (daily_calls between 0 and 1000),
  daily_plans integer not null default 3 check (daily_plans between 0 and 50),
  burst_per_minute integer not null default 6 check (burst_per_minute between 1 and 60),
  model text not null default 'claude-haiku-5-5',
  usd_per_m_input numeric not null default 0.10,
  usd_per_m_output numeric not null default 0.50,
  usd_per_m_cache_read numeric not null default 0.01,
  usd_per_m_cache_write numeric not null default 0.125,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
insert into public.ai_settings (id) values (1) on conflict do nothing;
alter table public.ai_settings enable row level security;
revoke all on public.ai_settings from anon, authenticated;

-- 2. Every AI call, with no content: who, when, what kind, how many tokens, whether it worked
create table if not exists public.ai_calls (
  id bigserial primary key,
  student_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  feature text not null check (feature in ('help', 'assistant', 'plan', 'adjust')),
  model text not null,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  cache_read_tokens integer not null default 0,
  cache_write_tokens integer not null default 0,
  ok boolean not null default true
);
create index if not exists ai_calls_student_at on public.ai_calls (student_id, at desc);
create index if not exists ai_calls_at on public.ai_calls (at desc);
alter table public.ai_calls enable row level security;
revoke all on public.ai_calls from anon, authenticated;

-- 3. Help requests for a person (the owner, and admins with "help users" on)
create table if not exists public.help_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question text not null check (length(question) between 1 and 1000),
  reason text not null check (reason in ('ai_could_not', 'asked_person')),
  status text not null default 'open' check (status in ('open', 'answered', 'closed')),
  reply text check (reply is null or length(reply) <= 2000),
  replied_by uuid references auth.users(id) on delete set null,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists help_requests_open on public.help_requests (status, created_at desc);
alter table public.help_requests enable row level security;
create policy help_requests_own_read on public.help_requests for select to authenticated using (student_id = auth.uid());
create policy help_requests_own_add on public.help_requests for insert to authenticated with check (student_id = auth.uid());
revoke all on public.help_requests from anon, authenticated;
grant select, insert (question, reason) on public.help_requests to authenticated;

-- 4. Plans the AI made for a singer (each checked by the app's rules before it is shown)
create table if not exists public.ai_plans (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plan jsonb not null check (octet_length(plan::text) <= 60000),
  research jsonb not null default '[]'::jsonb check (octet_length(research::text) <= 8000),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ai_plans_student on public.ai_plans (student_id, created_at desc);
alter table public.ai_plans enable row level security;
create policy ai_plans_own_read on public.ai_plans for select to authenticated using (student_id = auth.uid());
create policy ai_plans_own_add on public.ai_plans for insert to authenticated with check (student_id = auth.uid());
create policy ai_plans_own_change on public.ai_plans for update to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());
revoke all on public.ai_plans from anon, authenticated;
grant select, insert on public.ai_plans to authenticated;
grant update (plan, research, version, updated_at) on public.ai_plans to authenticated;

-- 5. The owner's view: calls and estimated cost per day; never content, never names
create or replace function public.ai_usage_days(p_days integer default 14)
returns table (day date, calls bigint, accounts bigint, failed bigint, input_tokens bigint, output_tokens bigint,
               cache_read_tokens bigint, cache_write_tokens bigint, est_usd numeric)
language plpgsql security definer set search_path = public as $$
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can see this.'; end if;
  return query
    select (c.at at time zone 'utc')::date, count(*), count(distinct c.student_id), count(*) filter (where not c.ok),
           sum(c.input_tokens)::bigint, sum(c.output_tokens)::bigint, sum(c.cache_read_tokens)::bigint, sum(c.cache_write_tokens)::bigint,
           round((sum(c.input_tokens) * s.usd_per_m_input + sum(c.output_tokens) * s.usd_per_m_output
                  + sum(c.cache_read_tokens) * s.usd_per_m_cache_read + sum(c.cache_write_tokens) * s.usd_per_m_cache_write) / 1000000.0, 4)
    from public.ai_calls c cross join public.ai_settings s
    where c.at >= now() - make_interval(days => greatest(1, least(p_days, 90)))
    group by 1, s.usd_per_m_input, s.usd_per_m_output, s.usd_per_m_cache_read, s.usd_per_m_cache_write
    order by 1 desc;
end; $$;

-- the owner reads and changes the limits
create or replace function public.ai_limits() returns json
language plpgsql security definer set search_path = public as $$
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can see this.'; end if;
  return (select json_build_object('enabled', enabled, 'daily_calls', daily_calls, 'daily_plans', daily_plans, 'burst_per_minute', burst_per_minute, 'model', model)
          from public.ai_settings where id = 1);
end; $$;
create or replace function public.set_ai_limits(p_enabled boolean, p_daily_calls integer, p_daily_plans integer, p_burst integer) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can change this.'; end if;
  update public.ai_settings set enabled = p_enabled, daily_calls = p_daily_calls, daily_plans = p_daily_plans, burst_per_minute = p_burst,
    updated_at = now(), updated_by = auth.uid() where id = 1;
  perform public.log_admin('ai limits', auth.uid(), json_build_object('enabled', p_enabled, 'daily_calls', p_daily_calls, 'daily_plans', p_daily_plans, 'burst', p_burst)::jsonb);
end; $$;

-- help requests for a person: the owner, and admins with "help users"
create or replace function public.help_requests_open() returns table (id uuid, question text, reason text, status text, created_at timestamptz, who text)
language plpgsql security definer set search_path = public as $$
begin
  if not (public.role_of(auth.uid()) = 'owner' or public.has_power(auth.uid(), 'help_users')) then raise exception 'You cannot do that.'; end if;
  return query select h.id, h.question, h.reason, h.status, h.created_at, coalesce(p.display_name, u.email)::text
    from public.help_requests h join auth.users u on u.id = h.student_id left join public.profiles p on p.id = h.student_id
    where h.status = 'open' order by h.created_at asc limit 200;
end; $$;
create or replace function public.answer_help(p_id uuid, p_reply text) returns void
language plpgsql security definer set search_path = public as $$
declare who uuid;
begin
  if not (public.role_of(auth.uid()) = 'owner' or public.has_power(auth.uid(), 'help_users')) then raise exception 'You cannot do that.'; end if;
  if p_reply is null or length(trim(p_reply)) = 0 or length(p_reply) > 2000 then raise exception 'A reply of 1 to 2000 characters.'; end if;
  update public.help_requests set reply = p_reply, status = 'answered', replied_by = auth.uid(), replied_at = now() where help_requests.id = p_id returning student_id into who;
  if who is null then raise exception 'No such request.'; end if;
  perform public.log_admin('help answered', who, json_build_object('request', p_id)::jsonb);
end; $$;

revoke execute on function public.ai_usage_days(integer), public.ai_limits(), public.set_ai_limits(boolean, integer, integer, integer),
  public.help_requests_open(), public.answer_help(uuid, text) from public, anon;
grant execute on function public.ai_usage_days(integer), public.ai_limits(), public.set_ai_limits(boolean, integer, integer, integer),
  public.help_requests_open(), public.answer_help(uuid, text) to authenticated;

-- 6. The checks' clean-up also clears the test accounts' own help requests and AI plans (last six hours);
--    their AI call counts stay: they are the record of what the test run cost
create or replace function public.clear_my_test_programs(since timestamptz)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  who text;
  a integer; b integer; c integer; d integer; e integer;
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
  return a + b + c + d + e;
end;
$$;
revoke all on function public.clear_my_test_programs(timestamptz) from public, anon;
grant execute on function public.clear_my_test_programs(timestamptz) to authenticated;
