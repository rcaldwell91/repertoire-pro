-- Build 18, Part 0 (16 Dec): the two database rules, broken on purpose inside a transaction that always rolls back,
-- to show the live checks (tests/coachlink.test.mjs) catch each. Test accounts only.
-- Actual (16 Dec):
--   1. the pause rule left out of assignments: "paused insert WENT THROUGH, so pause-refuses-assignment (which
--      needs 403) FAILS = caught."
--   2. Stop leaves the coach reading takes: "after Stop the coach reads 1 take(s); stop-loses-access needs 0, so it
--      FAILS = caught."
-- Read back after both: the live rules unchanged (as_ins has the pause clause, tk_read the stop clause), the test pair
-- linked and not paused, 0 takes or assignments left, 0 stop records for the test coach.
do $$
declare
  coach uuid := 'f818837c-afb1-40f6-85f2-9d28c194d928';
  singer uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';
  r text := 'BROKEN BUILD 1 (the pause rule left out of assignments): ';
begin
  drop policy as_ins on public.assignments;
  create policy as_ins on public.assignments for insert to authenticated
    with check (coach_id = auth.uid() and i_am_coach() and teaches(student_id));
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', singer, 'role','authenticated')::text, true);
  perform pause_coach(coach, true);
  perform set_config('request.jwt.claims', json_build_object('sub', coach, 'role','authenticated')::text, true);
  begin
    insert into assignments (coach_id, student_id, title) values (coach, singer, 'broken build while paused');
    r := r || 'paused insert WENT THROUGH, so pause-refuses-assignment (which needs 403) FAILS = caught. ';
  exception when others then r := r || format('paused insert refused [%s], NOT caught. ', sqlstate);
  end;
  raise exception 'ROLLBACK: %', r;
end $$;

do $$
declare
  coach uuid := 'f818837c-afb1-40f6-85f2-9d28c194d928';
  singer uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';
  t uuid; n int; r text := 'BROKEN BUILD 2 (Stop leaves the coach reading takes): ';
begin
  drop policy tk_read on public.takes;
  create policy tk_read on public.takes for select to authenticated using (student_id = auth.uid() or coach_id = auth.uid());
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', singer, 'role','authenticated')::text, true);
  insert into takes (student_id, coach_id, title) values (singer, coach, 'broken build take') returning id into t;
  perform stop_coach(coach);
  perform set_config('request.jwt.claims', json_build_object('sub', coach, 'role','authenticated')::text, true);
  select count(*) into n from takes where id = t;
  r := r || format('after Stop the coach reads %s take(s); stop-loses-access needs 0, so it FAILS = %s. ', n, case when n > 0 then 'caught' else 'NOT caught' end);
  raise exception 'ROLLBACK: %', r;
end $$;
