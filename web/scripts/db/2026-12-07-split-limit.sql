-- APPLIED 7 Dec 2026 (migration split_limit_5), after a dry run that was undone: a singer reads 5, cannot change it or read the table; the owner sets it; 101 refused; signed out refused. Read back through the real API the same.
-- 7 Dec 2026 (Big build 7, Part 1; Robert's decision 7 Dec): song splits
-- per person per day, 5, changeable on the Team screen like the AI limits.
-- The separator reads it with the singer's own sign-in (split_limit(), any
-- signed-in person: it is only a number) and counts each person's splits
-- itself, so the limit is kept on the server. Only the owner can change it.
-- The smallest change: one settings row, one reader, one owner-only writer.
create table if not exists public.split_settings (
  id integer primary key default 1 check (id = 1),
  daily_per_person integer not null default 5 check (daily_per_person between 0 and 100),
  updated_at timestamptz not null default now()
);
insert into public.split_settings (id) values (1) on conflict (id) do nothing;
alter table public.split_settings enable row level security;
revoke all on public.split_settings from public, anon, authenticated;

create or replace function public.split_limit() returns integer
language sql stable security definer set search_path = public as $$
  select daily_per_person from public.split_settings where id = 1;
$$;

create or replace function public.set_split_limit(p_daily integer) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.role_of(auth.uid()) is distinct from 'owner' then raise exception 'Only the owner can change this.'; end if;
  if p_daily is null or p_daily < 0 or p_daily > 100 then raise exception 'From 0 to 100.'; end if;
  update public.split_settings set daily_per_person = p_daily, updated_at = now() where id = 1;
end $$;

revoke execute on function public.split_limit(), public.set_split_limit(integer) from public, anon;
grant execute on function public.split_limit(), public.set_split_limit(integer) to authenticated;
