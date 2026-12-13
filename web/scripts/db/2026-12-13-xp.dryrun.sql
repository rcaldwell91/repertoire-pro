-- Dry run of 2026-12-13-xp.sql on the test accounts only. Everything happens inside one block that ends by raising
-- an error, so the whole thing is rolled back (the table and both functions included); the error's text carries
-- the counts, each beside what was predicted.
do $dry$
declare
  me uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';      -- rp-test
  other uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365';   -- rp-test2
  n int; v int; out jsonb := '{}';
begin
  execute $sql$
create table if not exists public.xp_events (
  student_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  item text not null check (char_length(item) between 1 and 80),
  xp integer not null check (xp > 0 and xp <= 500),
  at timestamptz not null default now(),
  primary key (student_id, day, item)
);
alter table public.xp_events enable row level security;
revoke all on public.xp_events from anon, authenticated;
grant select on public.xp_events to authenticated;
drop policy if exists xp_read on public.xp_events;
create policy xp_read on public.xp_events for select to authenticated using (student_id = auth.uid());

create or replace function public.add_xp(p_day date, p_item text, p_xp integer, p_at timestamptz)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  v integer;
begin
  if me is null then
    raise exception 'not signed in';
  end if;
  if p_xp is null or p_xp <= 0 or p_xp > 500 then
    raise exception 'not a number of XP';
  end if;
  if p_item is null or char_length(p_item) not between 1 and 80 then
    raise exception 'no item';
  end if;
  if p_day is null or p_day > (now() + interval '2 days')::date or p_day < (now() - interval '400 days')::date then
    raise exception 'not a day';
  end if;
  insert into public.xp_events (student_id, day, item, xp, at)
  values (me, p_day, p_item, p_xp, coalesce(p_at, now()))
  on conflict (student_id, day, item) do update set xp = greatest(public.xp_events.xp, excluded.xp)
  returning xp into v;
  return v;
end;
$$;
revoke all on function public.add_xp(date, text, integer, timestamptz) from public, anon;
grant execute on function public.add_xp(date, text, integer, timestamptz) to authenticated;

-- the checks remove the XP they made (test accounts only, the last six hours), as they do results
create or replace function public.clear_my_test_xp(since timestamptz)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  who text;
  n integer;
begin
  if me is null then
    raise exception 'not signed in';
  end if;
  select email into who from auth.users where id = me;
  if who is null or who not in ('rp-test@example.com', 'rp-coach@example.com', 'rp-test2@example.com') then
    raise exception 'only the test accounts';
  end if;
  if since < now() - interval '6 hours' then
    raise exception 'only XP from the last six hours';
  end if;
  delete from public.xp_events where student_id = me and at >= since;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.clear_my_test_xp(timestamptz) from public, anon;
grant execute on function public.clear_my_test_xp(timestamptz) to authenticated;

  $sql$;

  -- as rp-test
  perform set_config('request.jwt.claims', json_build_object('sub', me, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select public.add_xp(current_date, 'ex:posture', 10, now()) into v; out := out || jsonb_build_object('a warm-up sent (predicted 10)', v);
  select public.add_xp(current_date, 'ex:posture', 10, now()) into v; out := out || jsonb_build_object('sent again (predicted 10)', v);
  select public.add_xp(current_date, 'ex:mum', 20, now()) into v;
  select public.add_xp(current_date, 'ex:mum', 30, now()) into v; out := out || jsonb_build_object('a better go the same day (predicted 30)', v);
  select public.add_xp(current_date, 'ex:mum', 20, now()) into v; out := out || jsonb_build_object('a worse go after it (predicted 30)', v);
  select count(*), coalesce(sum(xp), 0) into n, v from public.xp_events;
  out := out || jsonb_build_object('rows rp-test reads (predicted 2)', n, 'their XP in all (predicted 40)', v);
  begin
    insert into public.xp_events (student_id, day, item, xp) values (me, current_date, 'ex:gee', 400);
    out := out || jsonb_build_object('a row written directly (predicted refused)', 'written');
  exception when insufficient_privilege then out := out || jsonb_build_object('a row written directly (predicted refused)', 'refused');
  end;
  begin
    update public.xp_events set xp = 400 where student_id = me;
    get diagnostics n = row_count; out := out || jsonb_build_object('a row changed directly (predicted refused)', n);
  exception when insufficient_privilege then out := out || jsonb_build_object('a row changed directly (predicted refused)', 'refused');
  end;
  begin
    delete from public.xp_events where student_id = me;
    get diagnostics n = row_count; out := out || jsonb_build_object('a row removed directly (predicted refused)', n);
  exception when insufficient_privilege then out := out || jsonb_build_object('a row removed directly (predicted refused)', 'refused');
  end;
  begin
    select public.add_xp(current_date, 'ex:gee', 5000, now()) into v;
    out := out || jsonb_build_object('5,000 XP for one item (predicted refused)', v);
  exception when others then out := out || jsonb_build_object('5,000 XP for one item (predicted refused)', 'refused');
  end;
  execute 'reset role';

  -- as rp-test2
  perform set_config('request.jwt.claims', json_build_object('sub', other, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.xp_events; out := out || jsonb_build_object('rows rp-test2 reads (predicted 0)', n);
  select public.add_xp(current_date, 'ex:posture', 10, now()) into v;
  select count(*) into n from public.xp_events; out := out || jsonb_build_object('rows rp-test2 reads after earning its own (predicted 1)', n);
  select public.clear_my_test_xp(now() - interval '1 hour') into n; out := out || jsonb_build_object('rp-test2 clears its own (predicted 1)', n);
  execute 'reset role';

  -- signed out
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  execute 'set local role anon';
  begin
    select count(*) into n from public.xp_events; out := out || jsonb_build_object('rows read signed out (predicted refused)', n);
  exception when insufficient_privilege then out := out || jsonb_build_object('rows read signed out (predicted refused)', 'refused');
  end;
  begin
    select public.add_xp(current_date, 'ex:posture', 10, now()) into v; out := out || jsonb_build_object('XP sent signed out (predicted refused)', v);
  exception when others then out := out || jsonb_build_object('XP sent signed out (predicted refused)', 'refused');
  end;
  execute 'reset role';

  select count(*) into n from public.xp_events;
  out := out || jsonb_build_object('rows in the table at the end (predicted 2, both rp-test, none real)', n,
    'rows not a test account''s (predicted 0)', (select count(*) from public.xp_events where student_id not in (me, other)));
  raise exception 'DRY RUN, ROLLED BACK: %', out;
end $dry$;
-- afterwards (its own statement): select to_regclass('public.xp_events');  -- predicted: null (nothing was kept)
