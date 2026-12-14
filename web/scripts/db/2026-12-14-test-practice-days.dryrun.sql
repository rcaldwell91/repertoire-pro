-- Dry run of 2026-12-14-test-practice-days.sql, on the test accounts only. One block that ends by raising an error,
-- so everything is rolled back (the function too); the error's text carries the predicted and actual counts.
do $dry$
declare
  me uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';      -- rp-test
  other uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365';   -- rp-test2
  nobody uuid := '00000000-0000-0000-0000-000000000001';  -- not an account
  n int; out jsonb := '{}'; total_before int; mine_before int; mine_older int; others_before int;
begin
  select count(*) into total_before from public.practice_days;
  select count(*) into mine_before from public.practice_days where user_id = me and day >= current_date - 1;
  select count(*) into mine_older from public.practice_days where user_id = me and day < current_date - 1;
  select count(*) into others_before from public.practice_days where user_id <> me;
  execute $fn$create or replace function public.clear_my_test_practice_days()
returns integer
language plpgsql
security definer
set search_path = public
as $body$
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
  delete from public.practice_days where user_id = me and day >= current_date - 1;
  get diagnostics n = row_count;
  return n;
end;
$body$;
revoke all on function public.clear_my_test_practice_days() from public, anon;
grant execute on function public.clear_my_test_practice_days() to authenticated;
$fn$;

  -- as rp-test
  perform set_config('request.jwt.claims', json_build_object('sub', me, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  n := public.clear_my_test_practice_days();
  out := out || jsonb_build_object('rp-test dates removed (predicted ' || mine_before || ')', n);
  execute 'reset role';

  -- as rp-test2: only its own (it has none today or yesterday unless a check made some)
  perform set_config('request.jwt.claims', json_build_object('sub', other, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  n := public.clear_my_test_practice_days();
  out := out || jsonb_build_object('rp-test2 dates removed (its own only)', n);
  execute 'reset role';

  -- as someone who is not a test account
  perform set_config('request.jwt.claims', json_build_object('sub', nobody, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin
    n := public.clear_my_test_practice_days();
    out := out || jsonb_build_object('not a test account (predicted refused)', n);
  exception when others then out := out || jsonb_build_object('not a test account (predicted refused)', 'refused: ' || sqlerrm);
  end;
  execute 'reset role';

  -- signed out
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  execute 'set local role anon';
  begin
    n := public.clear_my_test_practice_days();
    out := out || jsonb_build_object('signed out (predicted refused)', n);
  exception when others then out := out || jsonb_build_object('signed out (predicted refused)', 'refused: ' || sqlerrm);
  end;
  execute 'reset role';

  out := out || jsonb_build_object('rp-test older dates left (predicted ' || mine_older || ')',
      (select count(*) from public.practice_days where user_id = me and day < current_date - 1),
    'other people''s dates left (predicted ' || others_before || ' less rp-test2''s removed)',
      (select count(*) from public.practice_days where user_id <> me),
    'all dates before', total_before);
  raise exception 'DRY RUN, ROLLED BACK: %', out;
end $dry$;
