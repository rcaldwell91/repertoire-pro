-- Dry run of 2026-12-14-coach-student.sql (with Build 17's "Stop working together" rule), on the test accounts only:
-- rp-test (singer), rp-coach (its coach), rp-test2 (a stranger). One block that ends by raising an error, so all of
-- it is rolled back, the script included; the error's text carries each count beside its prediction.
-- Predictions written 15 Dec, before any run:
--   before stopping, the coach reads: the sent take 1, the singer's results (all of them, N), the assignment 1, messages 2
--   rp-test2 calling stop on rp-test's coach: refused
--   after the singer stops: the coach reads takes 0, results 0, assignments 0, messages 0; the coach's edit of the
--   assignment changes 0 rows or is refused, its delete removes 0 or is refused, editing its own old message is refused
--   (15 Dec, first run: stopped at the edit, "permission denied for table assignments": a coach has no grant to change
--   an assignment at all. All rolled back. The step now records a refusal; the prediction was widened to say so.)
--   after stopping, the singer reads: the sent take 1, results N, the assignment 1 (its note too), messages 2
--   the stop is recorded: 1 row, the singer reads it (1), the coach reads it (0)
--   after reconnecting: the coach reads 1, N, 1, 2 again
--   rows of anyone else changed: 0
-- Second run, 15 Dec (Build 17): all 25 results matched their predictions (N = 53 results). Rolled back by the error
-- at the end; read back after: no coach_ended table, none of the new functions or columns, tk_read as before, the
-- test link still there, no dry-run take or message left. The script it tests was applied on 15 Dec.
do $dry$
declare
  me uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';     -- rp-test
  coach uuid := 'f818837c-afb1-40f6-85f2-9d28c194d928';  -- rp-coach
  stranger uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365'; -- rp-test2
  n int; nres int; out jsonb := '{}'; a_id uuid; m_id uuid; other_takes int; other_msgs int; other_as int;
  script text := $SCRIPT$
@@SCRIPT@@
$SCRIPT$;
begin
  execute script;
  select count(*) into other_takes from public.takes where student_id <> me;
  select count(*) into other_msgs from public.messages where from_id not in (me, coach) and to_id not in (me, coach);
  select count(*) into other_as from public.assignments where student_id <> me;
  select count(*) into nres from public.results where student_id = me;
  out := out || jsonb_build_object('the singer''s results, N', nres);
  insert into public.takes (student_id, coach_id, title, audio_path, kind) values (me, coach, 'Dry run take', me || '/dryrun.webm', 'free');
  insert into public.assignments (coach_id, student_id, title, note) values (coach, me, 'Dry run work', 'A note the singer sees') returning id into a_id;
  insert into public.messages (from_id, to_id, body) values (me, coach, 'Dry run, to the coach');
  insert into public.messages (from_id, to_id, body) values (coach, me, 'Dry run, to the singer') returning id into m_id;

  -- the coach, before
  perform set_config('request.jwt.claims', json_build_object('sub', coach, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.takes where student_id = me; out := out || jsonb_build_object('1 coach before: sent takes (predicted 1)', n);
  select count(*) into n from public.results where student_id = me; out := out || jsonb_build_object('1 coach before: results (predicted N)', n);
  select count(*) into n from public.assignments where student_id = me; out := out || jsonb_build_object('1 coach before: assignments (predicted 1)', n);
  select count(*) into n from public.messages where from_id = me or to_id = me; out := out || jsonb_build_object('1 coach before: messages (predicted 2)', n);
  execute 'reset role';

  -- a stranger tries to stop it
  perform set_config('request.jwt.claims', json_build_object('sub', stranger, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  begin perform public.stop_coach(coach); out := out || jsonb_build_object('2 stranger stops it (predicted refused)', 'ran');
  exception when others then out := out || jsonb_build_object('2 stranger stops it (predicted refused)', 'refused: ' || sqlerrm); end;
  execute 'reset role';

  -- the singer stops working together
  perform set_config('request.jwt.claims', json_build_object('sub', me, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  perform public.stop_coach(coach);
  select count(*) into n from public.takes where student_id = me and coach_id = coach; out := out || jsonb_build_object('4 singer after: sent take (predicted 1)', n);
  select count(*) into n from public.results where student_id = me; out := out || jsonb_build_object('4 singer after: results (predicted N)', n);
  select count(*) into n from public.assignments where student_id = me and note = 'A note the singer sees'; out := out || jsonb_build_object('4 singer after: assignment with its note (predicted 1)', n);
  select count(*) into n from public.messages where (from_id = me and to_id = coach) or (from_id = coach and to_id = me); out := out || jsonb_build_object('4 singer after: messages (predicted 2)', n);
  select count(*) into n from public.coach_ended where coach_id = coach; out := out || jsonb_build_object('5 singer reads the stop (predicted 1)', n);
  execute 'reset role';

  -- the coach, after
  perform set_config('request.jwt.claims', json_build_object('sub', coach, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.takes where student_id = me; out := out || jsonb_build_object('3 coach after: sent takes (predicted 0)', n);
  select count(*) into n from public.results where student_id = me; out := out || jsonb_build_object('3 coach after: results (predicted 0)', n);
  select count(*) into n from public.assignments where student_id = me; out := out || jsonb_build_object('3 coach after: assignments (predicted 0)', n);
  select count(*) into n from public.messages where from_id = me or to_id = me; out := out || jsonb_build_object('3 coach after: messages (predicted 0)', n);
  -- (a coach was never granted changes to an assignment's columns; either a refusal or 0 rows means it can't)
  begin update public.assignments set done_at = now() where id = a_id; get diagnostics n = row_count; out := out || jsonb_build_object('3 coach after: edits the assignment (predicted 0 rows or refused)', n);
  exception when others then out := out || jsonb_build_object('3 coach after: edits the assignment (predicted 0 rows or refused)', 'refused: ' || sqlerrm); end;
  begin delete from public.assignments where id = a_id; get diagnostics n = row_count; out := out || jsonb_build_object('3 coach after: deletes the assignment (predicted 0 rows or refused)', n);
  exception when others then out := out || jsonb_build_object('3 coach after: deletes the assignment (predicted 0 rows or refused)', 'refused: ' || sqlerrm); end;
  begin perform public.edit_my_message(m_id, 'changed'); out := out || jsonb_build_object('3 coach after: edits its old message (predicted refused)', 'ran');
  exception when others then out := out || jsonb_build_object('3 coach after: edits its old message (predicted refused)', 'refused: ' || sqlerrm); end;
  select count(*) into n from public.coach_ended; out := out || jsonb_build_object('5 coach reads the stop (predicted 0)', n);
  execute 'reset role';

  select count(*) into n from public.coach_ended where coach_id = coach and student_id = me; out := out || jsonb_build_object('5 the stop recorded (predicted 1)', n);

  -- they reconnect (the link made again, as the app's connect does)
  insert into public.coach_students (coach_id, student_id) values (coach, me);
  perform set_config('request.jwt.claims', json_build_object('sub', coach, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.takes where student_id = me; out := out || jsonb_build_object('6 coach reconnected: sent takes (predicted 1)', n);
  select count(*) into n from public.results where student_id = me; out := out || jsonb_build_object('6 coach reconnected: results (predicted N)', n);
  select count(*) into n from public.assignments where student_id = me; out := out || jsonb_build_object('6 coach reconnected: assignments (predicted 1)', n);
  select count(*) into n from public.messages where from_id = me or to_id = me; out := out || jsonb_build_object('6 coach reconnected: messages (predicted 2)', n);
  execute 'reset role';

  out := out || jsonb_build_object('7 others changed (predicted 0)',
    abs(other_takes - (select count(*) from public.takes where student_id <> me))
    + abs(other_msgs - (select count(*) from public.messages where from_id not in (me, coach) and to_id not in (me, coach)))
    + abs(other_as - (select count(*) from public.assignments where student_id <> me)));
  raise exception 'DRY RUN, ROLLED BACK: %', out;
end $dry$;
