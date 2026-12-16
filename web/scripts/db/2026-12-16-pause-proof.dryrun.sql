-- Build 18, Part 0 (16 Dec): proof that a paused coach's new assignment is refused BECAUSE of the pause.
-- Test accounts only (rp-coach teaching rp-test). Ends by raising an error, so it always rolls back.
-- Predicted: while paused, i_am_coach, teaches and pair_paused are all true and the insert is refused (42501, the
-- assignments access rule); once resumed, the same insert goes through (1 row); afterwards 0 assignments, not paused.
-- Actual (16 Dec): "paused: i_am_coach=t teaches=t pair_paused=t; paused insert refused [42501] new row violates
-- row-level security policy for table "assignments"; resumed insert rows=1;" and read back after: 0 assignments,
-- paused_at null. Every prediction matched.
do $$
declare
  coach uuid := 'f818837c-afb1-40f6-85f2-9d28c194d928';
  singer uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';
  r text := '';
  a boolean; t boolean; p boolean; n int;
begin
  execute 'set local role authenticated';
  perform set_config('request.jwt.claims', json_build_object('sub', singer, 'role','authenticated')::text, true);
  perform pause_coach(coach, true);
  perform set_config('request.jwt.claims', json_build_object('sub', coach, 'role','authenticated')::text, true);
  select i_am_coach(), teaches(singer), pair_paused(coach, singer) into a, t, p;
  r := r || format('paused: i_am_coach=%s teaches=%s pair_paused=%s; ', a, t, p);
  begin
    insert into assignments (coach_id, student_id, title) values (coach, singer, 'dry run while paused');
    r := r || 'paused insert WENT THROUGH; ';
  exception when others then r := r || format('paused insert refused [%s] %s; ', sqlstate, sqlerrm);
  end;
  perform set_config('request.jwt.claims', json_build_object('sub', singer, 'role','authenticated')::text, true);
  perform pause_coach(coach, false);
  perform set_config('request.jwt.claims', json_build_object('sub', coach, 'role','authenticated')::text, true);
  begin
    insert into assignments (coach_id, student_id, title) values (coach, singer, 'dry run while paused');
    get diagnostics n = row_count;
    r := r || format('resumed insert rows=%s; ', n);
  exception when others then r := r || format('resumed insert refused [%s] %s; ', sqlstate, sqlerrm);
  end;
  raise exception 'ROLLBACK: %', r;
end $$;
