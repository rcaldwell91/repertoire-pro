-- DRY RUN (Big build 12, Part 2): the sign-up trial and the answer at a trial's end, on the applied money-plan functions.
-- Test accounts only. Ends by raising the report, so everything is rolled back.
do $dry$
declare r text := ''; j json; test2 uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365';
begin
  -- TRIAL_AT_SIGNUP off (as shipped): no trial
  perform set_config('request.jwt.claim.sub', test2::text, true); set local role authenticated;
  j := public.ensure_signup_trial(); r := r || format('signup off: trial %s; ', coalesce(j->>'trial', 'none'));
  reset role;
  -- switched on, counted from before this account was made: the account gets Plan C for trial_days
  update public.billing_settings set billing_on = true, trial_at_signup = true, signup_trial_from = now() - interval '10 years', trial_days = 7;
  set local role authenticated;
  j := public.ensure_signup_trial(); r := r || format('signup on: access %s, days %s; ', j->>'access', extract(day from ((j->'trial'->>'ends_at')::timestamptz - (j->'trial'->>'started_at')::timestamptz)));
  j := public.ensure_signup_trial();
  reset role; r := r || format('asked again: still one trial (%s rows); ', (select count(*) from public.trials where user_id = test2));
  update public.trials set ends_at = now() - interval '1 minute' where user_id = test2;
  set local role authenticated;
  j := public.my_plan(); r := r || format('after the end: access %s, choice %s; ', j->>'access', coalesce(j->'trial'->>'choice', 'none'));
  perform public.trial_choose('free'); j := public.my_plan(); r := r || format('answered free: choice %s, access %s; ', j->'trial'->>'choice', j->>'access');
  perform public.trial_choose('pay'); j := public.my_plan(); r := r || format('a second answer changes nothing: %s; ', j->'trial'->>'choice');
  begin perform public.trial_choose('maybe'); r := r || 'odd answer ACCEPTED (wrong); '; exception when others then r := r || 'odd answer refused; '; end;
  reset role;
  -- the card trial setting on: a trial without a card is refused
  update public.billing_settings set trial_needs_card = true;
  perform set_config('request.jwt.claim.sub', '662f56dd-298e-4003-8a14-bd14cb9e4e53', true); -- the other test account, with no trial
  set local role authenticated;
  begin perform public.start_trial(); r := r || 'no-card trial ALLOWED with card needed (wrong); '; exception when others then r := r || 'no-card trial refused (' || sqlerrm || '); '; end;
  reset role;
  raise exception 'DRYRUN REPORT: %', r;
end $dry$;
