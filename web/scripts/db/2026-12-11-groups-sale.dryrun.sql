-- DRY RUN for 2026-12-11-groups-sale.sql (Build 13, Part 2). Run the script, then this block, in one call. Test accounts
-- only; it ends by raising the report, so everything is rolled back.
do $dry$
declare r text := ''; j json; code text; code2 text; test_id uuid := '662f56dd-298e-4003-8a14-bd14cb9e4e53';
  test2 uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365'; coach uuid := (select id from auth.users where email = 'rp-coach@example.com'); sid uuid;
begin
  -- rp-test makes a duo and a code; rp-test2 joins with it
  perform set_config('request.jwt.claim.sub', test_id::text, true); set local role authenticated;
  j := public.make_group('duo'); r := r || format('made: %s, size %s; ', j->>'kind', j->>'size');
  begin perform public.make_group('family'); r := r || 'second group ALLOWED (wrong); '; exception when others then r := r || 'second group refused; '; end;
  code := public.group_code();
  reset role; perform set_config('request.jwt.claim.sub', test2::text, true); set local role authenticated;
  begin perform public.group_code(); r := r || 'a non-payer made a code (wrong); '; exception when others then r := r || 'a non-payer cannot make a code; '; end;
  begin perform public.join_group('NOPE1234'); r := r || 'a wrong code worked (wrong); '; exception when others then r := r || 'a wrong code refused; '; end;
  j := public.join_group(code); r := r || format('joined: %s members; ', json_array_length(j->'members'));
  begin perform public.join_group(code); r := r || 'joined twice (wrong); '; exception when others then r := r || 'joining twice refused; '; end;
  -- the payer's plan reaches the member only while the payer has it
  reset role;
  r := r || format('member before the payer pays: %s; ', public.access_of(test2));
  insert into public.subscriptions (user_id, plan, interval, status, current_period_end) values (test_id, 'planB', 'month', 'active', now() + interval '20 days');
  r := r || format('member while the payer pays: %s; ', public.access_of(test2));
  -- a duo is full at 2
  perform set_config('request.jwt.claim.sub', test_id::text, true); set local role authenticated;
  code2 := public.group_code();
  reset role; perform set_config('request.jwt.claim.sub', coach::text, true); set local role authenticated;
  begin perform public.join_group(code2); r := r || 'a third joined a duo (wrong); '; exception when others then r := r || 'a full duo refused a third (' || sqlerrm || '); '; end;
  begin perform 1 from public.shares; r := r || 'READ shares directly (wrong); '; exception when insufficient_privilege then r := r || 'shares not readable directly; '; end;
  begin perform public.share_item(test_id, 'exercise', 'hiss', 'Hiss'); r := r || 'an outsider shared (wrong); '; exception when others then r := r || 'an outsider cannot share; '; end;
  -- sharing inside the group, each time; a song can never be shared
  reset role; perform set_config('request.jwt.claim.sub', test2::text, true); set local role authenticated;
  sid := public.share_item(test_id, 'exercise', 'hiss', 'Hiss');
  begin perform public.share_item(test_id, 'song', 'x', 'A song'); r := r || 'a song shared (WRONG); '; exception when others then r := r || 'a song refused; '; end;
  reset role; perform set_config('request.jwt.claim.sub', test_id::text, true); set local role authenticated;
  j := public.my_shares(); r := r || format('the receiver sees %s share(s), from "%s"; ', json_array_length(j), j->0->>'from');
  perform public.share_seen(sid);
  reset role; perform set_config('request.jwt.claim.sub', coach::text, true); set local role authenticated;
  j := public.my_shares(); r := r || format('an outsider sees %s; ', json_array_length(j));
  reset role; perform set_config('request.jwt.claim.sub', test2::text, true); set local role authenticated;
  perform public.unshare(sid); j := public.my_shares(); r := r || format('taken back: the sender sees %s; ', json_array_length(j));
  -- leaving: the member goes back to their own plan; their own data untouched
  j := public.leave_group(); r := r || format('member left: in a group %s; ', j is not null);
  reset role; r := r || format('member after leaving: %s; ', public.access_of(test2));
  -- the payer ends the group
  perform set_config('request.jwt.claim.sub', test_id::text, true); set local role authenticated;
  j := public.leave_group(); r := r || format('payer ended it: in a group %s; ', j is not null);
  reset role;
  -- the sale: the real count, a limit, telling before it ends
  update public.billing_settings set sale_first = 2 where id = 1;
  j := public.sale_confirm(test_id); r := r || format('sale 1: #%s; ', j->>'n');
  j := public.sale_confirm(test_id); r := r || format('same singer again: #%s new %s; ', j->>'n', j->>'new');
  j := public.sale_confirm(test2); r := r || format('sale 2: #%s; ', j->>'n');
  j := public.sale_confirm(coach); r := r || format('sale 3 past the limit: %s; count %s; open %s; ', coalesce(j::text, 'none'), public.sale_count(), public.sale_open());
  r := r || format('due to tell now: %s; ', json_array_length(public.sale_tell_due()));
  update public.sale_slots set ends_at = now() + interval '10 days' where user_id = test2;
  j := public.sale_tell_due(); r := r || format('due once 10 days left: %s (#%s); ', json_array_length(j), j->0->>'n');
  perform public.sale_mark_told(test2); r := r || format('after telling: %s; ', json_array_length(public.sale_tell_due()));
  perform set_config('request.jwt.claim.sub', test2::text, true); set local role authenticated;
  j := public.my_plan(); r := r || format('the singer sees their slot #%s, tell %s; ', j->'sale'->>'n', j->'sale'->>'tell');
  begin perform public.sale_roster(); r := r || 'a singer read the roster (wrong); '; exception when others then r := r || 'the roster is the owner''s only; '; end;
  begin perform public.sale_confirm(test2); r := r || 'a singer confirmed a slot (WRONG); '; exception when insufficient_privilege then r := r || 'a singer cannot take a slot; '; end;
  reset role;
  raise exception 'DRYRUN REPORT: %', r;
end $dry$;
