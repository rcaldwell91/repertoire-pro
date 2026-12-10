import type { Problem, SongHas, SongState } from '../core/song';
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
  return visibleTo(all, user()?.id).sort((a, b) => b.created - a.created);
}

export async function getSong(id: string): Promise<Song | undefined> {
  return tx<Song | undefined>('readonly', (s) => s.get(id) as IDBRequest<Song | undefined>);
}

export async function addSong(file: File, title: string): Promise<Song> {
  const me = user()?.id;
  const song: Song = { id: crypto.randomUUID(), title, created: Date.now(), fileName: file.name, file, state: 'new', ...(me ? { owner: me } : {}) };
  await tx('readwrite', (s) => s.put(song));
  /* ask the phone to keep it, not clear it when space runs low */
  void navigator.storage?.persist?.().catch(() => false);
  changed();
  return song;
}

export async function updateSong(id: string, patch: Partial<Song>): Promise<Song | undefined> {
  const now = await getSong(id);
  if (!now) return undefined;
  const next = { ...now, ...patch } as Song;
  await tx('readwrite', (s) => s.put(next));
  changed();
  return next;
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
