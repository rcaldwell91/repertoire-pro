-- Build 16, Part 6 (Robert, 14 Dec): small items that need the account.
-- 1. Your picture, kept on the account: a small picture (a data address, at most 200 kB) on the singer's own
--    profile row. Read by whoever can read the profile today (the singer, their coaches); changed only by the singer
--    (profiles_update: id = auth.uid()). Remove picture sets it back to null: nothing is deleted.
-- 2. Delete on a plan Canta built: the plan is hidden (hidden_at), not deleted (rule 7). Changed only by its owner
--    (ai_plans_own_change: student_id = auth.uid()).
-- 3. Help > Your questions: Withdraw (the singer, on their own open question) and Close (staff: the owner, or anyone
--    with the help_users power). Both set status 'closed'; nothing is deleted. Logged like answer_help.
alter table public.profiles add column if not exists picture text;
alter table public.profiles drop constraint if exists profiles_picture_size;
alter table public.profiles add constraint profiles_picture_size check (picture is null or (picture like 'data:image/%' and length(picture) <= 200000));

alter table public.ai_plans add column if not exists hidden_at timestamptz;

-- the columns are granted one by one (as before): these two, to change, and nothing else new
grant update (picture) on public.profiles to authenticated;
grant update (hidden_at) on public.ai_plans to authenticated;

create or replace function public.withdraw_help(p_id uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
declare n int;
begin
  if auth.uid() is null then raise exception 'You cannot do that.'; end if;
  update public.help_requests set status = 'closed' where id = p_id and student_id = auth.uid() and status = 'open';
  get diagnostics n = row_count;
  if n = 0 then raise exception 'No such open question.'; end if;
end; $$;

create or replace function public.close_help(p_id uuid)
returns void language plpgsql security definer set search_path to 'public' as $$
declare who uuid;
begin
  if not (coalesce(public.role_of(auth.uid()) = 'owner', false) or coalesce(public.has_power(auth.uid(), 'help_users'), false)) then raise exception 'You cannot do that.'; end if;
  update public.help_requests set status = 'closed', replied_by = auth.uid(), replied_at = now() where id = p_id and status <> 'closed' returning student_id into who;
  if who is null then raise exception 'No such request.'; end if;
  perform public.log_admin('help closed', who, json_build_object('request', p_id)::jsonb);
end; $$;

revoke all on function public.withdraw_help(uuid) from public, anon;
revoke all on function public.close_help(uuid) from public, anon;
grant execute on function public.withdraw_help(uuid) to authenticated;
grant execute on function public.close_help(uuid) to authenticated;
