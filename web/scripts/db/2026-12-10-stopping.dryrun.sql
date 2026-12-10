-- DRY RUN for 2026-12-10-stopping.sql (Big build 12, Part 3): run the script, then this block, in one call. Test accounts
-- only. It ends by raising the report, so everything (the script, the sample rows, the delete) is rolled back.
-- rp-test keeps its 37 old test results (Robert, Build 10: left as they are); here they are counted and deleted only
-- inside this rolled-back transaction. rp-test2 is given one sample row of each kind first, in the same transaction.
do $dry$
declare r text := ''; j json; predicted json; actual json; after json; test_id uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';
  test2 uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365'; coach uuid := (select id from auth.users where email = 'rp-coach@example.com');
  long_ago timestamptz := now() - interval '31 days';
begin
  -- sample rows for rp-test2: 3 results (a score, a level check into Intermediate 1, a level check into Advanced 1),
  -- 2 takes rows (no recordings), 1 Before, 1 wrap-up, 2 check-ins
  insert into public.results (student_id, kind, app_ex_id, label, created_at) values (test2, 'practice', 'hiss', 'dry', long_ago - interval '3 days');
  insert into public.results (student_id, kind, app_ex_id, label, details, created_at) values (test2, 'practice', 'levelcheck', 'dry', '{"to": 5, "passed": true}', long_ago - interval '2 days');
  insert into public.results (student_id, kind, app_ex_id, label, details, created_at) values (test2, 'practice', 'levelcheck', 'dry', '{"to": 9, "passed": true}', long_ago - interval '1 day');
  insert into public.takes (student_id, title, created_at) values (test2, 'dry 1', long_ago - interval '5 days'), (test2, 'dry 2', long_ago - interval '5 days');
  insert into public.song_befores (student_id, song_title, take_id) values (test2, 'dry', 'dry-take');
  insert into public.weekly_ratings (student_id, week, comfort, confidence) values (test2, current_date - 40, 3, 3);
  insert into public.checkins (student_id, day, felt, throat) values (test2, current_date - 40, 'good', 'fine'), (test2, current_date - 39, 'okay', 'tired');
  -- both stopped paying 31 days ago (cancelled, period over); the coach account is still paying
  insert into public.subscriptions (user_id, plan, interval, status, current_period_end) values
    (test_id, 'planA', 'month', 'canceled', long_ago), (test2, 'planB', 'year', 'canceled', long_ago), (coach, 'planC', 'month', 'active', now() + interval '20 days');
  r := r || format('paying_since set by itself for the active one: %s; ', (select paying_since is not null from public.subscriptions where user_id = coach));

  -- the sweep (billing is off: forced, in this transaction only)
  j := public.billing_sweep(false); r := r || format('sweep with billing off: %s; ', j);
  j := public.billing_sweep(true);
  r := r || format('sweep: stopped %s, came back %s, warned %s, due %s; ', j->>'stopped', j->>'came_back', j->>'warned', json_array_length(j->'due'));
  r := r || format('state rp-test2: %s; coach: %s; ', public.data_state_of(test2)->>'state', public.data_state_of(coach)->>'state');

  -- what a singer sees in my_plan: hidden, with the day it goes
  perform set_config('request.jwt.claim.sub', test2::text, true); set local role authenticated;
  j := public.my_plan(); r := r || format('my_plan data: %s %s; ', j->'data'->>'state', (j->'data'->>'delete_on')::date);
  begin perform public.purge_paid_data(test2, true); r := r || 'a singer can call the delete (WRONG); '; exception when insufficient_privilege then r := r || 'a singer cannot call the delete; '; end;
  begin perform public.billing_sweep(true); r := r || 'a singer can run the sweep (WRONG); '; exception when insufficient_privilege then r := r || 'a singer cannot run the sweep; '; end;
  begin perform 1 from public.paid_data; r := r || 'a singer reads paid_data (WRONG); '; exception when insufficient_privilege then r := r || 'a singer cannot read paid_data; '; end;
  perform public.mark_practised(current_date); r := r || 'a singer marks today; ';
  begin perform public.mark_practised(current_date - 5); r := r || 'marked 5 days ago (WRONG); '; exception when others then r := r || 'an old day refused; '; end;
  reset role;

  -- refused: still paying, and not yet 30 days
  begin perform public.purge_paid_data(coach, true); r := r || 'paying account deletable (WRONG); '; exception when others then r := r || 'paying account refused (' || sqlerrm || '); '; end;
  update public.paid_data set stopped_at = now() - interval '10 days' where user_id = test_id;
  begin perform public.purge_paid_data(test_id, true); r := r || '10-day account deletable (WRONG); '; exception when others then r := r || '10 days in refused (' || sqlerrm || '); '; end;
  j := public.data_state_of(test_id); r := r || format('10 days in: warn %s; ', j->>'warn');
  update public.paid_data set stopped_at = now() - interval '24 days' where user_id = test_id;
  j := public.data_state_of(test_id); r := r || format('24 days in: warn %s; ', j->>'warn');
  update public.paid_data set stopped_at = long_ago where user_id = test_id;

  -- predicted, then the delete, then read back
  predicted := json_build_object('rp-test', public.purge_paid_data(test_id, true), 'rp-test2', public.purge_paid_data(test2, true));
  actual := json_build_object('rp-test', public.purge_paid_data(test_id, false), 'rp-test2', public.purge_paid_data(test2, false));
  r := r || format('PREDICTED %s; ACTUAL %s; same: %s; ', predicted, actual, predicted::jsonb = actual::jsonb);
  after := json_build_object(
    'rp-test2 results left', (select count(*) from public.results where student_id = test2),
    'level check into Int 1 kept', (select count(*) from public.results where student_id = test2 and app_ex_id = 'levelcheck' and details->>'to' = '5'),
    'rp-test results left', (select count(*) from public.results where student_id = test_id),
    'takes', (select count(*) from public.takes where student_id = test2),
    'befores', (select count(*) from public.song_befores where student_id = test2),
    'wrap-ups', (select count(*) from public.weekly_ratings where student_id = test2),
    'check-ins', (select count(*) from public.checkins where student_id = test2),
    'practice days kept rp-test2', (select count(*) from public.practice_days where user_id = test2),
    'logged', (select count(*) from public.admin_log where action = 'purge_paid_data' and target in (test_id, test2)),
    'state', public.data_state_of(test2)->>'state');
  r := r || format('AFTER %s; ', after);
  begin perform public.purge_paid_data(test2, false); r := r || 'deleted twice (WRONG); '; exception when others then r := r || 'a second delete refused; '; end;

  -- paying again after a delete: shown again, and marked afresh if they stop later
  update public.subscriptions set status = 'active', current_period_end = now() + interval '30 days' where user_id = test2;
  j := public.billing_sweep(true); r := r || format('came back: %s, state %s; ', j->>'came_back', public.data_state_of(test2)->>'state');
  raise exception 'DRYRUN REPORT: %', r;
end $dry$;
