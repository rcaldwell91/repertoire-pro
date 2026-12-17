-- Dry run of 2026-12-17-my-exercises.sql and Robert's seed, on the test accounts (and Robert's seeded rows, read
-- only inside this block): rp-test (an owner), rp-test2 (someone else). One block that ends by raising an error, so
-- all of it is rolled back, the table included; the error's text carries each count beside its prediction.
-- The seed placeholder below takes the seed script from Robert's Drive folder (not in this public repo).
-- Predictions written 17 Dec, before any run:
--   1 the seed: Robert's rows 5
--   2 rp-test adds its own: 1 row; reads its own 1
--   3 rp-test reads Robert's 0; changes them 0; deletes them 0
--   4 rp-test adds one for rp-test2: refused; moves its own to rp-test2: refused
--   5 rp-test2 reads rp-test's 0; changes 0; deletes 0
--   6 signed out (anon): reading refused; adding refused
--   7 Robert reads his own 5, through the app's own query (not hidden, oldest first), each with 1 arrangement
--   8 a blank title refused; a kind other than warm-up or exercise refused
--   9 rp-test deletes its own: 1
--  10 rows of anyone else changed: 0 (the whole block rolls back; the live table holds 0 rows before and after)
do $dry$
declare
  me uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';       -- rp-test
  other uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365';    -- rp-test2
  robert uuid := 'b611ce13-02ff-4352-9f0a-cbb73f3b6733';   -- Robert: his seeded rows, read only
  n int; out jsonb := '{}'; mine_id uuid; r record;
  script text := $SCRIPT$
@@SCRIPT@@
$SCRIPT$;
  seed text := $SEED$
@@SEED@@
$SEED$;
begin
  /* the table was applied on 17 Dec: the script runs only where it isn't there yet */
  if to_regclass('public.my_exercises') is null then execute script; end if;
  execute seed;
  select count(*) into n from public.my_exercises where owner_id = robert; out := out || jsonb_build_object('1 the seed: Robert''s rows (predicted 5)', n);

  perform set_config('request.jwt.claims', json_build_object('sub', me, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  insert into public.my_exercises (owner_id, title, kind, arrangements) values (me, 'Dry run', 'exercise', '[]') returning id into mine_id;
  out := out || jsonb_build_object('2 rp-test adds its own (predicted 1)', 1);
  select count(*) into n from public.my_exercises; out := out || jsonb_build_object('2 rp-test reads (predicted 1)', n);
  select count(*) into n from public.my_exercises where owner_id = robert; out := out || jsonb_build_object('3 rp-test reads Robert''s (predicted 0)', n);
  update public.my_exercises set title = 'Taken' where owner_id = robert; get diagnostics n = row_count; out := out || jsonb_build_object('3 rp-test changes Robert''s (predicted 0)', n);
  delete from public.my_exercises where owner_id = robert; get diagnostics n = row_count; out := out || jsonb_build_object('3 rp-test deletes Robert''s (predicted 0)', n);
  begin insert into public.my_exercises (owner_id, title, kind) values (other, 'For someone else', 'exercise'); out := out || jsonb_build_object('4 adds for rp-test2 (predicted refused)', 'ran');
  exception when others then out := out || jsonb_build_object('4 adds for rp-test2 (predicted refused)', 'refused: ' || sqlerrm); end;
  begin update public.my_exercises set owner_id = other where id = mine_id; out := out || jsonb_build_object('4 moves its own to rp-test2 (predicted refused)', 'ran');
  exception when others then out := out || jsonb_build_object('4 moves its own to rp-test2 (predicted refused)', 'refused: ' || sqlerrm); end;
  begin insert into public.my_exercises (owner_id, title, kind) values (me, '   ', 'exercise'); out := out || jsonb_build_object('8 blank title (predicted refused)', 'ran');
  exception when others then out := out || jsonb_build_object('8 blank title (predicted refused)', 'refused: ' || sqlerrm); end;
  begin insert into public.my_exercises (owner_id, title, kind) values (me, 'A song', 'song'); out := out || jsonb_build_object('8 another kind (predicted refused)', 'ran');
  exception when others then out := out || jsonb_build_object('8 another kind (predicted refused)', 'refused: ' || sqlerrm); end;
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', other, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.my_exercises where owner_id = me; out := out || jsonb_build_object('5 rp-test2 reads rp-test''s (predicted 0)', n);
  update public.my_exercises set title = 'Taken' where owner_id = me; get diagnostics n = row_count; out := out || jsonb_build_object('5 rp-test2 changes (predicted 0)', n);
  delete from public.my_exercises where owner_id = me; get diagnostics n = row_count; out := out || jsonb_build_object('5 rp-test2 deletes (predicted 0)', n);
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  execute 'set local role anon';
  begin select count(*) into n from public.my_exercises; out := out || jsonb_build_object('6 signed out reads (predicted refused)', n);
  exception when others then out := out || jsonb_build_object('6 signed out reads (predicted refused)', 'refused: ' || sqlerrm); end;
  begin insert into public.my_exercises (owner_id, title, kind) values (me, 'Signed out', 'exercise'); out := out || jsonb_build_object('6 signed out adds (predicted refused)', 'ran');
  exception when others then out := out || jsonb_build_object('6 signed out adds (predicted refused)', 'refused: ' || sqlerrm); end;
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', robert, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from (select id, title, kind, arrangements, source_label, source_link from public.my_exercises
    where hidden = false order by created_at asc) q where jsonb_array_length(q.arrangements) = 1;
  out := out || jsonb_build_object('7 Robert reads his own, the app''s query, 1 arrangement each (predicted 5)', n);
  execute 'reset role';

  perform set_config('request.jwt.claims', json_build_object('sub', me, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  delete from public.my_exercises where id = mine_id; get diagnostics n = row_count; out := out || jsonb_build_object('9 rp-test deletes its own (predicted 1)', n);
  execute 'reset role';
  raise exception 'DRY RUN, ROLLED BACK: %', out;
end $dry$;
