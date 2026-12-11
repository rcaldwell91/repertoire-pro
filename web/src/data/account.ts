import { supabase, signOut } from './auth';
import { inStore } from './db';
import type { Song } from './songs';
import type { StoredTake } from './takes';

/* Deleting your own account (Robert, 3 Dec, Part 5). The server decides
   whose account it is (delete_my_account reads the sign-in itself:
   scripts/db/2026-12-03-delete-account.sql); nothing from the phone is
   trusted for that. Order: count first and say what will go; then the
   recordings online (their own files, by the files' owner rule); then the
   account, which takes every row of theirs with it; then this phone's
   copies of their things. */

export interface WhatGoes {
  readonly results: number;
  readonly takes: number;
  readonly files: number;
  readonly messages: number;
  readonly coaches: number;
  readonly students: number;
}

export type CountResult = { ok: true; goes: WhatGoes } | { ok: false; why: 'signed-out' | 'not-ready' | 'offline' };

async function me(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.user?.id ?? null;
  } catch {
    return null;
  }
}

/** What deleting would remove, counted by the server; nothing is changed. */
export async function countWhatGoes(): Promise<CountResult> {
  if (!(await me())) return { ok: false, why: 'signed-out' };
  try {
    const { data, error } = await supabase.rpc('delete_my_account', { p_check: true });
    if (error) return { ok: false, why: /function|not find|404|PGRST202/i.test(`${error.code} ${error.message}`) ? 'not-ready' : 'offline' };
    return { ok: true, goes: data as WhatGoes };
  } catch {
    return { ok: false, why: 'offline' };
  }
}

export type DeleteResult = 'deleted' | 'not-ready' | 'offline' | 'files-left';

/** Delete the signed-in person's account. Says what happened. */
export async function deleteMyAccount(): Promise<DeleteResult> {
  const id = await me();
  if (!id) return 'offline';
  const check = await countWhatGoes();
  if (!check.ok) return check.why === 'not-ready' ? 'not-ready' : 'offline';
  /* their recordings online: everything in their own folder */
  try {
    for (;;) {
      const { data, error } = await supabase.storage.from('takes').list(id, { limit: 100 });
      if (error) return 'offline';
      if (!data.length) break;
      const r = await supabase.storage.from('takes').remove(data.map((f) => `${id}/${f.name}`));
      if (r.error) return 'files-left';
    }
  } catch {
    return 'offline';
  }
  try {
    const { error } = await supabase.rpc('delete_my_account', { p_check: false });
    if (error) return /recordings left/.test(error.message) ? 'files-left' : 'offline';
  } catch {
    return 'offline';
  }
  await forgetOnPhone(id);
  await signOut().catch(() => undefined);
  return 'deleted';
}

/** This phone's copies of their things: their songs, their takes kept
    online under their folder, and their own settings. Songs and takes with
    no owner (from before 3 Dec) are not theirs to say, and stay. */
async function forgetOnPhone(id: string): Promise<void> {
  try {
    const songs = await inStore<Song[]>('songs', 'readonly', (s) => s.getAll() as IDBRequest<Song[]>);
    for (const s of songs) if (s.owner === id) await inStore('songs', 'readwrite', (st) => st.delete(s.id));
    const takes = await inStore<StoredTake[]>('takes', 'readonly', (s) => s.getAll() as IDBRequest<StoredTake[]>);
    for (const t of takes) if (t.path?.startsWith(id + '/') || t.owner === id) await inStore('takes', 'readwrite', (st) => st.delete(t.id));
  } catch {
    /* nothing kept here */
  }
  for (const k of ['rp.setup', 'rp.setup.' + id, 'rp.results', 'rp.range', 'rp_range']) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* nothing kept here */
    }
  }
}
