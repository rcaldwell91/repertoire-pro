-- Dry run of 2026-12-13-take-rename.sql on the test accounts only. Everything happens inside one block that ends by
-- raising an error, so the whole thing is rolled back; the error's text carries the counts.
do $$
declare
  me uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';      -- rp-test
  other uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365';   -- rp-test2
  mine_path text := '662f56dd-298e-4003-8a14-bd14cb9e4e53/dl-5.wav';
  n int; out jsonb := '{}'; before_titles jsonb; after_changed int;
begin
  select jsonb_object_agg(id, title) into before_titles from public.takes;
  revoke update on public.takes from authenticated;
  grant update (title) on public.takes to authenticated;
  drop policy if exists tk_rename on public.takes;
  create policy tk_rename on public.takes for update to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());

  -- as rp-test
  perform set_config('request.jwt.claims', json_build_object('sub', me, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  update public.takes set title = 'Dry run name' where student_id = me and audio_path = mine_path;
  get diagnostics n = row_count; out := out || jsonb_build_object('own take renamed (predicted 1)', n);
  update public.takes set title = 'Dry run name' where student_id <> me;
  get diagnostics n = row_count; out := out || jsonb_build_object('other people''s takes renamed by rp-test (predicted 0)', n);
  begin
    update public.takes set coach_id = null where student_id = me;
    get diagnostics n = row_count; out := out || jsonb_build_object('own take''s coach changed (predicted refused)', n);
  exception when insufficient_privilege then out := out || jsonb_build_object('own take''s coach changed (predicted refused)', 'refused');
  end;
  begin
    update public.takes set audio_path = 'x' where student_id = me;
    get diagnostics n = row_count; out := out || jsonb_build_object('own take''s recording changed (predicted refused)', n);
  exception when insufficient_privilege then out := out || jsonb_build_object('own take''s recording changed (predicted refused)', 'refused');
  end;
  execute 'reset role';

  -- as rp-test2
  perform set_config('request.jwt.claims', json_build_object('sub', other, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  update public.takes set title = 'Not yours' where student_id = me;
  get diagnostics n = row_count; out := out || jsonb_build_object('rp-test''s takes renamed by rp-test2 (predicted 0)', n);
  execute 'reset role';

  select count(*) into after_changed from public.takes t where t.title is distinct from (before_titles->>t.id::text);
  out := out || jsonb_build_object('rows whose title differs afterwards (predicted 1)', after_changed, 'rows in all', (select count(*) from public.takes));
  raise exception 'DRY RUN, ROLLED BACK: %', out;
end $$;
