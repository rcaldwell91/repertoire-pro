-- Dry run of 2026-12-14-xp-held.sql on rp-test2 only (a test account with nothing of its own). One block that ends by
-- raising an error, so all of it is rolled back; the error's text carries each count beside its prediction.
do $dry$
declare
  t2 uuid := '7e63fb0d-36ef-4638-9d57-7dc6f986f365';   -- rp-test2
  n int; j json; out jsonb := '{}'; others int;
begin
  execute $sql$
create or replace function public.purge_paid_data(p uuid, p_check boolean default true) returns json
language plpgsql security definer set search_path = public as $$
declare d public.paid_data%rowtype; out json; files int;
begin
  select * into d from public.paid_data where user_id = p;
  if d.user_id is null or d.stopped_at is null or d.purged_at is not null then raise exception 'Not stopped: nothing to remove.'; end if;
  if now() < d.stopped_at + interval '30 days' then raise exception 'Kept until %.', d.stopped_at + interval '30 days'; end if;
  if public.access_of(p) <> 'free' then raise exception 'They are paying again: nothing to remove.'; end if;
  select json_build_object(
    'results', (select count(*) from public.results r where r.student_id = p
                 and not (r.app_ex_id = 'levelcheck' and coalesce((r.details->>'to')::int, 99) <= 5)),
    'takes', (select count(*) from public.takes where student_id = p),
    'song_befores', (select count(*) from public.song_befores where student_id = p),
    'weekly_ratings', (select count(*) from public.weekly_ratings where student_id = p),
    'checkins', (select count(*) from public.checkins where student_id = p),
    'xp_events', (select count(*) from public.xp_events where student_id = p)
  ) into out;
  if p_check then return out; end if;
  select count(*) into files from storage.objects where bucket_id = 'takes' and owner = p;
  if files > 0 then raise exception 'recordings left: % (the sweep removes them first)', files; end if;
  -- the streak is kept: the days they practised, dates only
  insert into public.practice_days (user_id, day)
    select p, (created_at at time zone 'utc')::date from public.results where student_id = p
    union select p, (created_at at time zone 'utc')::date from public.takes where student_id = p
    union select p, day from public.xp_events where student_id = p
  on conflict do nothing;
  with a as (delete from public.song_befores where student_id = p returning 1),
       b as (delete from public.takes where student_id = p returning 1),
       c as (delete from public.results r where r.student_id = p and not (r.app_ex_id = 'levelcheck' and coalesce((r.details->>'to')::int, 99) <= 5) returning 1),
       e as (delete from public.weekly_ratings where student_id = p returning 1),
       f as (delete from public.checkins where student_id = p returning 1),
       g as (delete from public.xp_events where student_id = p returning 1)
  select 1 into files;
  update public.paid_data set purged_at = now(), purged = out::jsonb where user_id = p;
  insert into public.admin_log (who, action, target, detail) values (null, 'purge_paid_data', p, out::jsonb);
  return out;
end $$;
revoke execute on function public.purge_paid_data(uuid, boolean) from public, anon, authenticated;
grant execute on function public.purge_paid_data(uuid, boolean) to service_role;
$sql$;
  select count(*) into others from public.xp_events where student_id <> t2;
  select count(*) into n from public.practice_days where user_id = t2; out := out || jsonb_build_object('practice days before (predicted 0)', n);
  -- rp-test2: three XP rows, a passed Level-up test to level 9 (above the free placement: goes), one to level 5
  -- (Intermediate 1, the free placement: kept), and one exercise score (goes)
  insert into public.xp_events (student_id, day, item, xp, at) values
    (t2, current_date - 40, 'ex:mum', 20, now() - interval '40 days'),
    (t2, current_date - 39, 'lesson:onset', 40, now() - interval '39 days'),
    (t2, current_date - 33, 'warm:posture', 10, now() - interval '33 days');
  insert into public.results (student_id, kind, app_ex_id, details, created_at) values
    (t2, 'practice', 'levelcheck', '{"to": 9, "passed": true}', now() - interval '38 days'),
    (t2, 'practice', 'levelcheck', '{"to": 5, "passed": true}', now() - interval '41 days'),
    (t2, 'practice', 'mum', null, now() - interval '40 days');
  -- stopped 5 days ago: held, not deleted
  insert into public.paid_data (user_id, stopped_at) values (t2, now() - interval '5 days');
  begin
    j := public.purge_paid_data(t2, false); out := out || jsonb_build_object('delete at day 5 (predicted refused)', j);
  exception when others then out := out || jsonb_build_object('delete at day 5 (predicted refused)', 'refused: ' || sqlerrm);
  end;
  select count(*) into n from public.xp_events where student_id = t2; out := out || jsonb_build_object('XP rows held at day 5 (predicted 3)', n);
  -- 31 days on
  update public.paid_data set stopped_at = now() - interval '31 days' where user_id = t2;
  j := public.purge_paid_data(t2, true);
  out := out || jsonb_build_object('predicted by the check', j);
  j := public.purge_paid_data(t2, false);
  out := out || jsonb_build_object('reported by the delete', j);
  select count(*) into n from public.xp_events where student_id = t2; out := out || jsonb_build_object('XP rows after (predicted 0)', n);
  select count(*) into n from public.results where student_id = t2; out := out || jsonb_build_object('results after (predicted 1, the level 5 test)', n);
  select count(*) into n from public.practice_days where user_id = t2; out := out || jsonb_build_object('practice days kept (predicted 5: 41, 40, 39, 38 and 33 days ago)', n);
  select count(*) into n from public.admin_log where action = 'purge_paid_data' and target = t2 and (detail->>'xp_events')::int = 3;
  out := out || jsonb_build_object('logged with its XP count (predicted 1)', n);
  out := out || jsonb_build_object('XP rows of other accounts removed (predicted 0)', others - (select count(*) from public.xp_events x where x.student_id <> t2));
  raise exception 'DRY RUN, ROLLED BACK: %', out;
end $dry$;
