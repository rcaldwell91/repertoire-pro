-- Dry run of 2026-12-18-my-exercises-position.sql, on the test accounts (rp-test an owner, rp-test2 someone else), with
-- Dry run 19 Dec (Build 20): 9 of 9 matched their predictions; rolled back; read back after: no position column, 5 rows, no dry-run rows.
-- Robert's 5 rows read only. One block that ends by raising an error, so all of it is rolled back, the column included;
-- the error's text carries each count beside its prediction. Predictions written 18 Dec, before any run:
--   1 the column added: 1
--   2 before the script, rp-test adds 2 of its own; rows numbered by the script: 7 (Robert's 5 and rp-test's 2)
--   3 Robert's numbered 0 to 4 in the order the app shows them now (oldest first): 5 in place
--   4 rp-test's numbered 0 and 1, oldest first: 2 in place
--   5 rp-test swaps its two: 2 rows changed; rp-test changes Robert's: 0; rp-test2 changes rp-test's: 0
--   6 signed out changes any: refused
--   7 any other column of Robert's rows changed: 0 (title, arrangements, hidden, updated_at compared before and after)
do $dry$
declare
  me uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';
  other uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365';
  robert uuid := 'b611ce13-02ff-4352-9f0a-cbb73f3b6733';
  n int; out jsonb := '{}'; a uuid; b uuid; before text; after text;
begin
  select string_agg(md5(title || arrangements::text || hidden::text || updated_at::text), ',' order by id) into before from public.my_exercises where owner_id = robert;
  insert into public.my_exercises (owner_id, title, kind, arrangements, created_at) values (me, 'Dry run A', 'exercise', '[]', now() - interval '2 minutes') returning id into a;
  insert into public.my_exercises (owner_id, title, kind, arrangements, created_at) values (me, 'Dry run B', 'warmup', '[]', now() - interval '1 minute') returning id into b;
  alter table public.my_exercises add column if not exists position integer;
  select count(*) into n from information_schema.columns where table_schema = 'public' and table_name = 'my_exercises' and column_name = 'position';
  out := out || jsonb_build_object('1 the column (predicted 1)', n);
  execute $u$update public.my_exercises m set position = s.n
    from (select id, (row_number() over (partition by owner_id order by created_at, id) - 1)::int as n from public.my_exercises) s
    where s.id = m.id and m.position is null$u$;
  get diagnostics n = row_count; out := out || jsonb_build_object('2 rows numbered (predicted 7)', n);
  execute $q$select count(*) from (select position, row_number() over (order by created_at, id) - 1 as k from public.my_exercises where owner_id = $1) q where position = k$q$ into n using robert;
  out := out || jsonb_build_object('3 Robert''s in place (predicted 5)', n);
  execute $q$select count(*) from (select position, row_number() over (order by created_at, id) - 1 as k from public.my_exercises where owner_id = $1) q where position = k$q$ into n using me;
  out := out || jsonb_build_object('4 rp-test''s in place (predicted 2)', n);

  perform set_config('request.jwt.claims', json_build_object('sub', me, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  execute 'update public.my_exercises set position = case when id = $1 then 1 else 0 end where id in ($1, $2)' using a, b; get diagnostics n = row_count;
  out := out || jsonb_build_object('5 rp-test swaps its two (predicted 2)', n);
  execute 'update public.my_exercises set position = 99 where owner_id = $1' using robert; get diagnostics n = row_count;
  out := out || jsonb_build_object('5 rp-test changes Robert''s (predicted 0)', n);
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('sub', other, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  execute 'update public.my_exercises set position = 99 where owner_id = $1' using me; get diagnostics n = row_count;
  out := out || jsonb_build_object('5 rp-test2 changes rp-test''s (predicted 0)', n);
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  execute 'set local role anon';
  begin execute 'update public.my_exercises set position = 99'; get diagnostics n = row_count; out := out || jsonb_build_object('6 signed out changes (predicted refused)', n);
  exception when others then out := out || jsonb_build_object('6 signed out changes (predicted refused)', 'refused: ' || sqlerrm); end;
  execute 'reset role';
  select string_agg(md5(title || arrangements::text || hidden::text || updated_at::text), ',' order by id) into after from public.my_exercises where owner_id = robert;
  out := out || jsonb_build_object('7 Robert''s other columns changed (predicted 0)', case when before = after then 0 else 1 end);
  raise exception 'DRY RUN, ROLLED BACK: %', out;
end $dry$;
