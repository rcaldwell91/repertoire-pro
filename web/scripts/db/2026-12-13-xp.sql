-- XP kept on the account (Robert, 13 Dec, Build 15, Part 9).
-- APPLIED 14 Dec 2026 (about 03:25 UTC) on the live project, after Robert's "Try again". The dry run ran first and rolled back
-- (17 of 17 counts as predicted; the table and both functions were absent afterwards); read back after applying: row rules on,
-- one rule (xp_read: a singer reads their own rows), signed-in accounts may only read, both functions run as the owner and
-- can't be run signed out, 0 rows.
-- One row per singer, day and item: each item counts once a day. The phone sends what it earned through add_xp,
-- which keeps the better go; sent twice, it is still counted once. Nobody writes the table directly.
-- Who can do what:
--   a singer:   read their own rows; add through add_xp (their own id only, taken from their sign-in);
--               cannot change or remove a row, and cannot read anyone else's.
--   a coach, an admin, the owner, the content designer: nothing (no rule gives them these rows).
--   signed out: nothing.
--   the test accounts: also clear_my_test_xp (their own rows from the last six hours), for the checks.
-- XP is reported by the phone, as scores are; one item is capped at 500 a day so a made-up number stays small.
-- Deleting an account removes its rows (the reference cascades).

create table if not exists public.xp_events (
  student_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  item text not null check (char_length(item) between 1 and 80),
  xp integer not null check (xp > 0 and xp <= 500),
  at timestamptz not null default now(),
  primary key (student_id, day, item)
);
alter table public.xp_events enable row level security;
revoke all on public.xp_events from anon, authenticated;
grant select on public.xp_events to authenticated;
drop policy if exists xp_read on public.xp_events;
create policy xp_read on public.xp_events for select to authenticated using (student_id = auth.uid());

create or replace function public.add_xp(p_day date, p_item text, p_xp integer, p_at timestamptz)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  v integer;
begin
  if me is null then
    raise exception 'not signed in';
  end if;
  if p_xp is null or p_xp <= 0 or p_xp > 500 then
    raise exception 'not a number of XP';
  end if;
  if p_item is null or char_length(p_item) not between 1 and 80 then
    raise exception 'no item';
  end if;
  if p_day is null or p_day > (now() + interval '2 days')::date or p_day < (now() - interval '400 days')::date then
    raise exception 'not a day';
  end if;
  insert into public.xp_events (student_id, day, item, xp, at)
  values (me, p_day, p_item, p_xp, coalesce(p_at, now()))
  on conflict (student_id, day, item) do update set xp = greatest(public.xp_events.xp, excluded.xp)
  returning xp into v;
  return v;
end;
$$;
revoke all on function public.add_xp(date, text, integer, timestamptz) from public, anon;
grant execute on function public.add_xp(date, text, integer, timestamptz) to authenticated;

-- the checks remove the XP they made (test accounts only, the last six hours), as they do results
create or replace function public.clear_my_test_xp(since timestamptz)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  who text;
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
    raise exception 'only XP from the last six hours';
  end if;
  delete from public.xp_events where student_id = me and at >= since;
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.clear_my_test_xp(timestamptz) from public, anon;
grant execute on function public.clear_my_test_xp(timestamptz) to authenticated;
