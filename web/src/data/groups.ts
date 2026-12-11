import { supabase } from './auth';
import type { StoredTake } from './takes';

/* Duo and family (Robert, 9 Dec; Build 13). Who can see what is decided on the server (my_group, my_shares): a member
   sees the group's members' names and the shares sent to or by them, nothing else. A song and its split parts are
   never shared: the only kinds are an exercise and a take. */

export interface Member { readonly id: string; readonly name: string; readonly me: boolean; readonly payer: boolean }
export interface Group { readonly id: string; readonly kind: 'duo' | 'family'; readonly payer: boolean; readonly size: number; readonly members: readonly Member[] }
export interface Share { readonly id: string; readonly kind: 'exercise' | 'take'; readonly ref: string; readonly title: string | null; readonly made_at: string; readonly seen: boolean; readonly from: string; readonly mine: boolean }

type Answer<T> = { ok: true; data: T } | { ok: false; why: string };
async function call<T>(fn: string, args?: Record<string, unknown>): Promise<Answer<T>> {
  try {
    const { data, error } = await supabase.rpc(fn, args ?? {});
    return error ? { ok: false, why: error.message } : { ok: true, data: data as T };
  } catch {
    return { ok: false, why: 'offline' };
  }
}

export const myGroup = () => call<Group | null>('my_group');
export const makeGroup = (kind: 'duo' | 'family') => call<Group>('make_group', { p_kind: kind });
export const groupCode = () => call<string>('group_code');
export const joinGroup = (code: string) => call<Group>('join_group', { p_code: code });
export const leaveGroup = (who?: string) => call<Group | null>('leave_group', who ? { p_who: who } : {});
export const myShares = () => call<Share[]>('my_shares');
export const shareSeen = (id: string) => call<null>('share_seen', { p_id: id });
export const unshare = (id: string) => call<null>('unshare', { p_id: id });
export const shareExercise = (to: string, id: string, title: string) => call<string>('share_item', { p_to: to, p_kind: 'exercise', p_ref: id, p_title: title });

/** a take is shared as a link the sender's own phone makes to their own recording online, good for a week; one that
    is only on this phone can't be shared until it has reached the account */
export const SHARE_LINK_S = 7 * 86400;
export async function shareTake(to: string, t: StoredTake): Promise<Answer<string>> {
  if (!t.path) return { ok: false, why: 'not_online' };
  const { data, error } = await supabase.storage.from('takes').createSignedUrl(t.path, SHARE_LINK_S);
  if (error || !data?.signedUrl) return { ok: false, why: error?.message ?? 'no_link' };
  return call<string>('share_item', { p_to: to, p_kind: 'take', p_ref: data.signedUrl, p_title: t.songTitle || 'Take' });
}
