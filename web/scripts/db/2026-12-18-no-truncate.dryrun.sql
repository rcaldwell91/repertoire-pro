-- Dry run of 2026-12-18-no-truncate.sql. One block that ends by raising an error, so all of it is rolled back; the
-- error's text carries each count beside its prediction. Predictions written 18 Dec, before any run:
--   1 tables in public where signed in or signed out can empty them, before: 2 (coach_ended, my_exercises, signed in)
--   2 after: 0
--   3 every other right of signed in and signed out on public's tables (reading, adding, changing, deleting, and the
--     rest), before and after: the same 60
--   4 the default for tables postgres makes later still gives signed in the right to empty them: no
--   5 rp-test empties my_exercises after: refused; rp-test reads its own exercises after: allowed (0 rows)
--   6 rows in my_exercises and coach_ended after: the same as before
do $dry$
declare
  me uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';
  n int; out jsonb := '{}'; other_before int; mx int; ce int;
  q_trunc text := $q$select count(*) from pg_class c join pg_namespace s on s.oid = c.relnamespace cross join pg_roles r
    where s.nspname = 'public' and c.relkind in ('r','p') and r.rolname in ('anon','authenticated') and has_table_privilege(r.oid, c.oid, 'TRUNCATE')$q$;
  q_other text := $q$select count(*) from information_schema.role_table_grants where table_schema = 'public' and grantee in ('anon','authenticated') and privilege_type <> 'TRUNCATE'$q$;
begin
  execute q_trunc into n; out := out || jsonb_build_object('1 tables that can be emptied, before (predicted 2)', n);
  execute q_other into other_before;
  select count(*) into mx from public.my_exercises; select count(*) into ce from public.coach_ended;
  revoke truncate on all tables in schema public from anon, authenticated;
  alter default privileges for role postgres in schema public revoke truncate on tables from anon, authenticated;
  execute q_trunc into n; out := out || jsonb_build_object('2 after (predicted 0)', n);
  execute q_other into n; out := out || jsonb_build_object('3 every other right, before (predicted 60)', other_before) || jsonb_build_object('3 after (predicted 60)', n);
  select count(*) into n from pg_default_acl d join pg_namespace s on s.oid = d.defaclnamespace
    where s.nspname = 'public' and d.defaclobjtype = 'r' and pg_get_userbyid(d.defaclrole) = 'postgres' and d.defaclacl::text ~ 'authenticated=[a-zA-Z]*D';
  out := out || jsonb_build_object('4 the default still gives it (predicted 0)', n);
  perform set_config('request.jwt.claims', json_build_object('sub', me, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin execute 'truncate public.my_exercises'; out := out || jsonb_build_object('5 rp-test empties my_exercises (predicted refused)', 'ran');
  exception when others then out := out || jsonb_build_object('5 rp-test empties my_exercises (predicted refused)', 'refused: ' || sqlerrm); end;
  select count(*) into n from public.my_exercises; out := out || jsonb_build_object('5 rp-test reads its own (predicted 0)', n);
  execute 'reset role';
  select count(*) into n from public.my_exercises; out := out || jsonb_build_object('6 my_exercises rows (predicted ' || mx || ')', n);
  select count(*) into n from public.coach_ended; out := out || jsonb_build_object('6 coach_ended rows (predicted ' || ce || ')', n);
  raise exception 'DRY RUN, ROLLED BACK: %', out;
end $dry$;
