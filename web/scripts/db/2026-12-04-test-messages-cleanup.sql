-- APPLIED 4 Dec 2026 (about 03:45 UTC) on the live project; read back: security definer, not callable signed out.
-- 4 Dec 2026 (Robert, Big build 3, Part 1.3: "Add a small clean-up for checks
-- that leave test messages, test accounts only, like the test-results clean-up").
-- Since the 3 Dec security fix nobody can delete a message through the app, and
-- that stays so for every real account. This adds one function and nothing else:
-- the three test accounts (rp-test, rp-coach, rp-test2), and only they, can
-- remove messages from the last six hours that they sent or received, and only
-- where the other person is a test account too. It can't reach any message of
-- a real account, nor older ones.
create or replace function public.clear_my_test_messages(since timestamptz)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  who text;
  tests uuid[];
  n integer;
begin
  if me is null then
    raise exception 'not signed in';
  end if;
  select email into who from auth.users where id = me;
  if who is null or who not in ('rp-test@example.com', 'rp-coach@example.com', 'rp-test2@example.com') then
    raise exception 'only the test accounts';
  end if;
  if since < now() - interval '6 hours' then
    raise exception 'only messages from the last six hours';
  end if;
  select array_agg(id) into tests from auth.users
    where email in ('rp-test@example.com', 'rp-coach@example.com', 'rp-test2@example.com');
  delete from public.messages
    where created_at >= since
      and (from_id = me or to_id = me)
      and from_id = any(tests) and to_id = any(tests);
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.clear_my_test_messages(timestamptz) from public, anon;
grant execute on function public.clear_my_test_messages(timestamptz) to authenticated;
