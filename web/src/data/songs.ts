import type { Problem, SongHas, SongState } from '../core/song';
import { recleanName } from '../core/songname';
import { user } from './auth';
import { inStore } from './db';

/* Songs live on the phone (IndexedDB): the file the singer picked, and the
   voice and music once split, so reopening a song never splits it again.
   Saved straight away (RULEBOOK 3). The library belongs to the signed-in
   person (Robert, 3 Dec): a song added while signed in is theirs, and only
   they see it on this phone. Songs added before 3 Dec have no owner and
   stay shown to whoever uses the phone; nothing is moved or re-labelled. */

export interface Song {
  readonly id: string;
  readonly title: string;
  readonly created: number;
  readonly fileName: string;
  readonly file: Blob;
  readonly seconds?: number;
  readonly state: SongState;
  readonly problem?: Problem;
  readonly job?: { id: string; at: number };
  /** a split stopped by the singer whose job the separator has not yet been told to end (no signal then) */
  readonly stoppedJob?: string;
  readonly voice?: Blob;
  readonly music?: Blob;
  readonly voice30?: Blob;
  readonly music30?: Blob;
  /** the song's tempo, beats a minute, if it is known (for the count-in) */
  readonly bpm?: number;
  /** what lifts the song (voice and music alike) so its loudest moment is
      at -1 dBFS, measured once the first time it plays; for the whole
      song, and for its first 30 seconds (Robert, 22 Oct) */
  readonly level?: { readonly full?: number; readonly first30?: number };
  /** the account that added it (3 Dec); none for songs added before */
  readonly owner?: string;
  /** moved off the list (Robert, 9 Dec): kept, with its split voice and music, and putting it back is free and uses no new-song credit */
  readonly offList?: boolean;
  /** the singer's own order on the list (Build 13); none: newest first, above the ordered ones */
  readonly order?: number;
  /** removed from the list, for a moment, with Undo (Build 13); gone from the phone once the moment passes */
  readonly removedAt?: number;
  /** the name was typed by the person (Build 22): never cleaned again by the app */
  readonly named?: boolean;
}

/** how long a removed song can be brought back (Build 13) */
export const UNDO_MS = 8000;

/** the list's order: the singer's own, else newest first (pure, for the tests) */
export function songOrder<T extends { created: number; order?: number }>(songs: readonly T[]): T[] {
  return [...songs].sort((a, b) => (a.order ?? -Infinity) - (b.order ?? -Infinity) || b.created - a.created);
}

/** the songs this person sees: their own and the ones with no owner */
export function visibleTo<T extends { owner?: string }>(songs: readonly T[], me: string | null | undefined): T[] {
  return songs.filter((s) => !s.owner || s.owner === me);
}

/** the songs that count against the plan's list */
export const onList = <T extends { offList?: boolean }>(songs: readonly T[]): T[] => songs.filter((s) => !s.offList);

export function hasOf(s: Song): SongHas {
  return { state: s.state, full: !!(s.voice && s.music), first30: !!(s.voice30 && s.music30), problem: s.problem };
}

const STORE = 'songs';

function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return inStore(STORE, mode, run);
}

const listeners = new Set<() => void>();
function changed(): void {
  listeners.forEach((f) => f());
}

export function onSongs(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export async function listSongs(): Promise<Song[]> {
  const all = await tx<Song[]>('readonly', (s) => s.getAll() as IDBRequest<Song[]>);
  return songOrder(visibleTo(all, user()?.id).filter((s) => !s.removedAt));
}

/* ---- the list's basics (Robert, 10 Dec, Build 13): rename, remove with Undo, reorder. The list only, never the player ---- */

export async function renameSong(id: string, title: string): Promise<boolean> {
  const t = title.trim().slice(0, 120);
  if (!t) return false;
  return !!(await updateSong(id, { title: t, named: true }));
}

/** move a song one place up (-1) or down (+1) among those on the list */
export async function moveSong(id: string, by: -1 | 1): Promise<void> {
  const list = (await listSongs()).filter((s) => !s.offList);
  const i = list.findIndex((s) => s.id === id);
  const j = i + by;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  for (const [k, s] of list.entries()) if (s.order !== k) await updateSong(s.id, { order: k });
}

/** remove a song: off the list at once, with Undo for a moment; then gone from this phone */
export async function removeSong(id: string): Promise<void> {
  await updateSong(id, { removedAt: Date.now() });
  setTimeout(() => void purgeRemoved(), UNDO_MS + 100);
}
export async function undoRemove(id: string): Promise<void> {
  await updateSong(id, { removedAt: undefined });
}
/** songs removed more than a moment ago (also at start, for any left when the app was closed) */
export async function purgeRemoved(now = Date.now()): Promise<number> {
  let all: Song[] = [];
  try {
    all = await tx<Song[]>('readonly', (s) => s.getAll() as IDBRequest<Song[]>);
  } catch {
    return 0;
  }
  const gone = all.filter((s) => s.removedAt && now - s.removedAt >= UNDO_MS);
  for (const s of gone) await tx('readwrite', (st) => st.delete(s.id));
  if (gone.length) changed();
  return gone.length;
}

/** Build 22 (Robert, 21 Dec): names an older app made by itself from the file name are cleaned again with today's
    rules; a name the person typed never is. Runs at start; a name already clean is left, so a second run changes
    nothing. Returns how many were changed. */
export async function recleanNames(): Promise<number> {
  let all: Song[] = [];
  try {
    all = await tx<Song[]>('readonly', (s) => s.getAll() as IDBRequest<Song[]>);
  } catch {
    return 0;
  }
  let n = 0;
  for (const s of all) {
    const t = recleanName(s);
    if (t && (await updateSong(s.id, { title: t }))) n += 1;
  }
  return n;
}

export async function getSong(id: string): Promise<Song | undefined> {
  return tx<Song | undefined>('readonly', (s) => s.get(id) as IDBRequest<Song | undefined>);
}

export async function addSong(file: File, title: string, named = false): Promise<Song> {
  const me = user()?.id;
  const song: Song = { id: crypto.randomUUID(), title, created: Date.now(), fileName: file.name, file, state: 'new', ...(me ? { owner: me } : {}), ...(named ? { named: true } : {}) };
  await tx('readwrite', (s) => s.put(song));
  /* ask the phone to keep it, not clear it when space runs low */
  void navigator.storage?.persist?.().catch(() => false);
  changed();
  return song;
}

/* One change at a time (Build 15): each reads the song and writes it back, so two at once (Remove tapped twice, then
   Undo straight away) could put an older copy back over a newer one. They run in the order they were asked for. */
let changing: Promise<unknown> = Promise.resolve();
export function updateSong(id: string, patch: Partial<Song>): Promise<Song | undefined> {
  const run = changing.then(async () => {
    const now = await getSong(id);
    if (!now) return undefined;
    const next = { ...now, ...patch } as Song;
    await tx('readwrite', (s) => s.put(next));
    changed();
    return next;
  });
  changing = run.catch(() => undefined);
  return run;
}

/** Keep a song's level, measured the first time it played. Quietly: the
    screen already has it, and nothing else shows it. */
export async function keepLevel(id: string, which: 'full' | 'first30', level: number): Promise<void> {
  const now = await getSong(id);
  if (!now) return;
  const next: Song = { ...now, level: { ...now.level, [which]: level } };
  await tx('readwrite', (s) => s.put(next));
}

/* The file picked on Add a song, held until the singer confirms it. */
let pending: File | null = null;
export function holdPicked(f: File | null): void {
  pending = f;
}
export function picked(): File | null {
  return pending;
}
