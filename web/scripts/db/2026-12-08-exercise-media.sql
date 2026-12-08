-- APPLIED 8 Dec 2026 (migration exercise_media_slot) after a dry run that undid itself; read back: no rows, RLS on,
-- select only for anon and authenticated, the function callable by signed-in people only (it checks the role).
-- Big build 8, Part 6: the places for a teacher's demo video and a sung guide note, per exercise.
-- Only the slot: nothing is made, generated or bought here. Each is a link (https) to a file the
-- owner or a content designer has put somewhere that serves it. Nothing shows in the app for an
-- exercise with neither; the piano note plays as now.
-- Who can change them: the owner and content designers only, decided on the server (role_of), through
-- set_exercise_media. Everyone can read them (they're the app's content, like its lessons).
create table if not exists public.exercise_media (
  ex_id text primary key check (ex_id ~ '^[a-z0-9]{2,20}$'),
  demo_url text check (demo_url is null or (demo_url ~ '^https://' and length(demo_url) <= 500)),
  guide_url text check (guide_url is null or (guide_url ~ '^https://' and length(guide_url) <= 500)),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.exercise_media enable row level security;
revoke all on public.exercise_media from anon, authenticated;
grant select on public.exercise_media to anon, authenticated;
drop policy if exists em_read on public.exercise_media;
create policy em_read on public.exercise_media for select to anon, authenticated using (true);
-- set or clear an exercise's two links (empty clears); owner or content designer only; logged
create or replace function public.set_exercise_media(p_ex text, p_demo text, p_guide text) returns void
language plpgsql security definer set search_path to 'public' as $$
declare d text := nullif(trim(coalesce(p_demo, '')), ''); g text := nullif(trim(coalesce(p_guide, '')), '');
begin
  if public.role_of(auth.uid()) is null or public.role_of(auth.uid()) not in ('owner', 'content_designer') then
    raise exception 'Only the owner or a content designer can change this.';
  end if;
  if d is null and g is null then
    -- both cleared: the row is marked empty (no raw delete), and the app shows nothing
    update public.exercise_media set demo_url = null, guide_url = null, updated_by = auth.uid(), updated_at = now() where ex_id = p_ex;
  else
    insert into public.exercise_media (ex_id, demo_url, guide_url, updated_by) values (p_ex, d, g, auth.uid())
      on conflict (ex_id) do update set demo_url = excluded.demo_url, guide_url = excluded.guide_url, updated_by = excluded.updated_by, updated_at = now();
  end if;
  perform public.log_admin('exercise_media', null, json_build_object('ex', p_ex, 'demo', d, 'guide', g)::jsonb);
end; $$;
revoke execute on function public.set_exercise_media(text, text, text) from public, anon;
grant execute on function public.set_exercise_media(text, text, text) to authenticated;
