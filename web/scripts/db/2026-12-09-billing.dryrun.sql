-- DRY RUN for 2026-12-09-billing.sql: run the script, then this block, in one call. The block ends by raising an
-- error that carries the report, so everything (the script too) is rolled back. Nothing is kept.
do $dry$
declare r text := ''; j json; ok boolean;
  test_id uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';      -- rp-test@example.com
  nobody uuid := '00000000-0000-0000-0000-000000000001';       -- an id that is no one's: a signed-in stranger
  owner_id uuid;
begin
  select user_id into owner_id from public.app_roles where role = 'owner';
  -- tables, row security
  r := r || format('tables with row security: %s of 4; ', (select count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname in ('billing_settings','subscriptions','billing_customers','stripe_events') and c.relrowsecurity));
  -- plan_access vectors
  r := r || format('plan_access: %s; ', concat_ws(',',
    public.plan_access(null, null, null, null),
    public.plan_access('plan1', 'active', now() + interval '1 day', null),
    public.plan_access('plan1', 'active', now() - interval '1 day', null),
    public.plan_access('plan2', 'past_due', now() - interval '1 day', now() + interval '1 day'),
    public.plan_access('plan2', 'past_due', now() - interval '1 day', now() - interval '1 second'),
    public.plan_access('plan1', 'canceled', now() + interval '1 day', null),
    public.plan_access('plan1', 'canceled', now() - interval '1 day', null),
    public.plan_access('plan1', 'paused', now() + interval '1 day', null)));
  -- as the test account
  perform set_config('request.jwt.claim.sub', test_id::text, true); set local role authenticated;
  j := public.my_plan(); r := r || format('test account my_plan: access=%s can_open=%s billing_on=%s; ', j->>'access', j->>'can_open', j->>'billing_on');
  -- a signed-in singer cannot read or write a billing table
  begin perform 1 from public.subscriptions limit 1; r := r || 'READ subscriptions: ALLOWED (wrong); '; exception when insufficient_privilege then r := r || 'read subscriptions: refused; '; end;
  begin insert into public.subscriptions (user_id, plan, status) values (test_id, 'plan2', 'active'); r := r || 'WRITE subscriptions: ALLOWED (wrong); '; exception when insufficient_privilege then r := r || 'write subscriptions: refused; '; end;
  begin update public.billing_settings set billing_on = true; r := r || 'WRITE billing_settings: ALLOWED (wrong); '; exception when insufficient_privilege then r := r || 'write billing_settings: refused; '; end;
  begin perform public.billing_overview(); r := r || 'billing_overview for a singer: ALLOWED (wrong); '; exception when others then r := r || 'billing_overview for a singer: refused; '; end;
  -- a stranger
  reset role; perform set_config('request.jwt.claim.sub', nobody::text, true); set local role authenticated;
  j := public.my_plan(); r := r || format('stranger my_plan: access=%s can_open=%s; ', j->>'access', j->>'can_open');
  r := r || format('stranger asks about the test account: %s; ', public.billing_allowed(test_id));
  -- signed out
  reset role; perform set_config('request.jwt.claim.sub', '', true); set local role anon;
  begin perform public.my_plan(); r := r || 'anon my_plan: ALLOWED (wrong); '; exception when insufficient_privilege then r := r || 'anon my_plan: refused; '; end;
  -- the owner
  reset role; perform set_config('request.jwt.claim.sub', owner_id::text, true); set local role authenticated;
  j := public.my_plan(); r := r || format('owner my_plan: can_open=%s; ', j->>'can_open');
  j := public.billing_overview(); r := r || format('owner billing_overview: plan1=%s plan2=%s; ', j->>'plan1', j->>'plan2');
  begin insert into public.subscriptions (user_id, plan, status) values (owner_id, 'plan2', 'active'); r := r || 'WRITE by owner: ALLOWED (wrong); '; exception when insufficient_privilege then r := r || 'owner cannot write a plan by hand: refused; '; end;
  -- the server writes a failed card; the test account sees the grace, then the free limits
  reset role;
  insert into public.subscriptions (user_id, plan, interval, status, current_period_end, grace_until) values (test_id, 'plan2', 'year', 'past_due', now() - interval '1 day', now() + interval '3 days');
  perform set_config('request.jwt.claim.sub', test_id::text, true); set local role authenticated;
  j := public.my_plan(); r := r || format('in grace: access=%s grace_until_set=%s; ', j->>'access', (j->>'grace_until') is not null);
  reset role; update public.subscriptions set grace_until = now() - interval '1 second' where user_id = test_id;
  set local role authenticated; j := public.my_plan(); r := r || format('grace over: access=%s; ', j->>'access');
  -- splits: billing off -> monthly 0; on -> free singer gets 1
  j := public.split_allowance(); r := r || format('split_allowance off: %s; ', j::text);
  reset role; update public.billing_settings set billing_on = true; set local role authenticated;
  j := public.split_allowance(); r := r || format('split_allowance on, free: %s; ', j::text);
  raise exception 'DRYRUN REPORT: %', r;
end $dry$;
