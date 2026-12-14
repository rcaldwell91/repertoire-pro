import { useEffect, useState } from 'react';
import type { SongPart } from '../core/sections';

/* A song's parts (Robert, 14 Dec, Build 16: Practice a part of a song, by sections), kept on this phone with the
   song itself (songs stay on the phone that added them). Suggested once from the song's sung line; after that only
   the singer changes them: add, remove (with Undo), move and rename. A part the singer tapped done is kept too. */

export interface KeptParts {
  readonly parts: readonly SongPart[];
  /** parts the singer marked done by hand */
  readonly done: readonly string[];
  /** made from the song's line (true) or by the singer from nothing (false) */
  readonly suggested: boolean;
}

const KEY = (songId: string) => 'rp.songparts.' + songId;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

export function keptParts(songId: string): KeptParts | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY(songId)) || 'null') as KeptParts | null;
    if (!v || !Array.isArray(v.parts)) return null;
    const parts = v.parts.filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string' && Number.isFinite(p.start) && Number.isFinite(p.end) && p.end > p.start);
    return { parts: [...parts].sort((a, b) => a.start - b.start), done: Array.isArray(v.done) ? v.done.filter((d) => typeof d === 'string') : [], suggested: !!v.suggested };
  } catch {
    return null;
  }
}
export function keepParts(songId: string, v: KeptParts): void {
  try {
    localStorage.setItem(KEY(songId), JSON.stringify({ ...v, parts: [...v.parts].sort((a, b) => a.start - b.start) }));
  } catch {
    /* nothing to keep it in: this visit only */
  }
  tell();
}
export function onParts(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function useParts(songId: string): KeptParts | null {
  const [v, setV] = useState(() => keptParts(songId));
  useEffect(() => {
    const f = () => setV(keptParts(songId));
    f();
    return onParts(f);
  }, [songId]);
  return v;
}

/** a new part's id, not used in this song */
export function newPartId(parts: readonly SongPart[]): string {
  let n = parts.length + 1;
  while (parts.some((p) => p.id === 'p' + n)) n++;
  return 'p' + n;
}

/** the singer tapped a part done, or not done */
export function markPartDone(songId: string, partId: string, on: boolean): void {
  const v = keptParts(songId);
  if (!v) return;
  const done = new Set(v.done);
  if (on) done.add(partId);
  else done.delete(partId);
  keepParts(songId, { ...v, done: [...done] });
}
