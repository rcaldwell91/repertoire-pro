-- APPLIED 14 Dec 2026 (Build 16) as migration xp_held_with_paid_data, after the dry run (2026-12-14-xp-held.dryrun.sql)
-- matched every prediction and rolled back (read back: nothing kept). Read back after applying: the function counts XP;
-- only the server's own key can run it (signed-out and signed-in callers cannot); no one is stopped (0 rows). Build 16, Part 1, item 7 (Robert, 14 Dec): XP and level follow the paid-data rule. When someone
-- stops paying, their XP is hidden with the rest of their paid data (the app shows none while it is held), kept 30
-- days, back if they pay again within 30 days, then deleted for good through the one logged delete (purge_paid_data),
-- never a raw delete. Levels already followed it (level checks above Intermediate 1 go with the scores; Build 13).
-- The only change: purge_paid_data now also counts and removes the person's XP rows, and keeps the days they earned
-- XP as practice days (dates only), so the streak is kept. Nothing runs by itself: billing is off, no one is stopped.
-- Who can do what is unchanged: only the server's own key can run it; singers, staff and signed-out people cannot.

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
