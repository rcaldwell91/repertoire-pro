-- APPLIED 3 Dec 2026 (late evening UTC) on the live project, with Robert tapping yes; read back afterwards.
-- NOT APPLIED (3 Dec): held with the other database changes (the database asked for Robert's yes;
-- none came). The dry run on the test outsider (rp-test2) was held too, for the same reason.
-- 3 Dec 2026, Part 5: a singer deletes their own account from the app.
-- Who: only the signed-in person, only their own account (auth.uid()); nothing from the phone is
-- trusted for who they are. What: the account itself; everything else is removed with it by the
-- database's own rules (read 3 Dec): profile, results, takes rows, coach links, requests,
-- messages to and from them, assignments, their coach levels and exercises if they coach,
-- their Before choices and tension spots. A coach's results kept for a singer lose the coach's
-- name (set null). Their recordings (the takes files) are removed by the app first, through
-- the files' own owner rule, before this is called.
-- p_check = true only counts, so the app can say plainly what will go before anything does.
create or replace function public.delete_my_account(p_check boolean default true)
returns json language plpgsql security definer set search_path to 'public' as $$
declare me uuid := auth.uid(); out json;
begin
  if me is null then raise exception 'not signed in'; end if;
  select json_build_object(
    'results', (select count(*) from results where student_id = me),
    'takes', (select count(*) from takes where student_id = me),
    'files', (select count(*) from storage.objects where bucket_id = 'takes' and owner = me),
    'messages', (select count(*) from messages where from_id = me or to_id = me),
    'coaches', (select count(*) from coach_students where student_id = me),
    'students', (select count(*) from coach_students where coach_id = me)
  ) into out;
  if p_check then return out; end if;
  if exists (select 1 from storage.objects where bucket_id = 'takes' and owner = me) then
    raise exception 'recordings left: delete them first';
  end if;
  delete from auth.users where id = me;
  return out;
end; $$;
revoke all on function public.delete_my_account(boolean) from public, anon;
grant execute on function public.delete_my_account(boolean) to authenticated;
