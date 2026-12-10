-- DRY RUN for 2026-12-10-money-plan.sql: run the script, then this block, in one call. It ends by raising an error that
-- carries the report, so everything (the script too) is rolled back.
do $dry$
declare r text := ''; j json; test_id uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53'; test2 uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365';
  nobody uuid := '00000000-0000-0000-0000-000000000001';
begin
  -- plans: A, B, C accepted; the old names refused
  insert into public.subscriptions (user_id, plan, status, current_period_end) values (test_id, 'planB', 'active', now() + interval '10 days');
  r := r || 'planB row accepted; ';
  begin insert into public.subscriptions (user_id, plan, status) values (test2, 'plan1', 'active'); r := r || 'plan1 ACCEPTED (wrong); ';
  exception when check_violation then r := r || 'plan1 refused; '; end;
  r := r || format('plan_limits: %s; ', (select string_agg(access || '=' || new_songs_a_month || '/' || coalesce(saved_takes::text, 'none') || '/' || ai_messages_a_day || '/' || plan_changes_a_day, ' ' order by access) from public.plan_limits));
  -- access_of
  r := r || format('access_of: paid %s, ', public.access_of(test_id));
  update public.subscriptions set status = 'paused' where user_id = test_id;
  r := r || format('paused %s, ', public.access_of(test_id));
  update public.subscriptions set status = 'past_due', grace_until = now() - interval '1 second', current_period_end = now() - interval '1 day' where user_id = test_id;
  r := r || format('past grace %s, ', public.access_of(test_id));
  r := r || format('no row %s; ', public.access_of(nobody));
  -- trials, as the second test account (billing is off; test accounts may start one)
  perform set_config('request.jwt.claim.sub', test2::text, true); set local role authenticated;
  j := public.start_trial(); r := r || format('start_trial: %s days, running=%s; ', extract(day from ((j->'trial'->>'ends_at')::timestamptz - (j->'trial'->>'started_at')::timestamptz)), j->'trial'->>'running');
  begin perform public.start_trial(); r := r || 'second trial ALLOWED (wrong); '; exception when others then r := r || 'second trial refused (' || sqlerrm || '); '; end;
  begin perform 1 from public.trials; r := r || 'READ trials ALLOWED (wrong); '; exception when insufficient_privilege then r := r || 'read trials refused; '; end;
  begin perform public.start_trial_with_card(test2, 'fp'); r := r || 'start_trial_with_card by a singer ALLOWED (wrong); '; exception when insufficient_privilege then r := r || 'start_trial_with_card by a singer refused; '; end;
  begin perform public.access_of(test2); r := r || 'access_of by a singer ALLOWED (wrong); '; exception when insufficient_privilege then r := r || 'access_of by a singer refused; '; end;
  reset role; r := r || format('access during the trial %s; ', public.access_of(test2));
  -- a stranger can't start one
  perform set_config('request.jwt.claim.sub', nobody::text, true); set local role authenticated;
  begin perform public.start_trial(); r := r || 'stranger trial ALLOWED (wrong); '; exception when others then r := r || 'stranger trial refused (' || sqlerrm || '); '; end;
  reset role;
  -- a card trial: once per card
  r := r || format('card trial: first %s, same card again %s; ', public.start_trial_with_card(test_id, 'fp-1'), public.start_trial_with_card(nobody, 'fp-1'));
  -- the split allowance
  perform set_config('request.jwt.claim.sub', test2::text, true); set local role authenticated;
  r := r || format('split off: %s; ', public.split_allowance()::text);
  reset role; update public.billing_settings set billing_on = true;
  set local role authenticated;
  r := r || format('split on, trial: %s; ', public.split_allowance()::text);
  reset role; update public.trials set ends_at = now() - interval '1 day' where user_id = test2;
  set local role authenticated; r := r || format('split on, free: %s; ', public.split_allowance()::text);
  reset role; perform public.add_song_credits(test2, 5, 'order-1'); perform public.add_song_credits(test2, 5, 'order-1');
  set local role authenticated; r := r || format('split on, free + a pack of 5 (bought twice, counted once): %s; ', public.split_allowance()::text);
  reset role; update public.subscriptions set status = 'active', current_period_end = now() + interval '5 days', grace_until = null, plan = 'planB' where user_id = test_id;
  perform set_config('request.jwt.claim.sub', test_id::text, true); set local role authenticated;
  r := r || format('split on, Plan B: %s; ', public.split_allowance()::text);
  reset role;
  -- saved takes: free has none, Plan B keeps 50, Plan C no limit (billing is on in this transaction)
  begin insert into public.takes (student_id, title, audio_path, kind) values (test2, 'dry', test2 || '/dry.wav', 'song'); r := r || 'free singer saved a take (wrong); ';
  exception when others then r := r || 'free singer cannot save a take (' || sqlerrm || '); '; end;
  insert into public.takes (student_id, title, audio_path, kind) values (test_id, 'dry', test_id || '/dry.wav', 'song');
  r := r || 'Plan B singer saved a take; ';
  update public.plan_limits set saved_takes = 1 where access = 'planB';
  begin insert into public.takes (student_id, title, audio_path, kind) values (test_id, 'dry2', test_id || '/dry2.wav', 'song'); r := r || 'over the cap saved (wrong); ';
  exception when others then r := r || 'over the cap refused (' || sqlerrm || '); '; end;
  update public.billing_settings set billing_on = false;
  insert into public.takes (student_id, title, audio_path, kind) values (test2, 'dry3', test2 || '/dry3.wav', 'song');
  r := r || 'billing off: no cap; ';
  raise exception 'DRYRUN REPORT: %', r;
end $dry$;
