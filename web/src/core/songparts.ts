import type { SongPart } from './sections';

/* Changing a song's parts by hand (Robert, 14 Dec, Build 16): each part's edges move, but never past its
   neighbours or out of the song, and a part is never shorter than MIN_PART; a part can be added in the song's
   biggest stretch not yet in a part, renamed to anything, and removed. A part is nailed when its best take scores
   NAILED_PCT or better, or the singer taps it done. */

/** a part is at least this long, seconds */
export const MIN_PART = 2;
/** a new part is this long, where there is room */
export const NEW_PART = 10;
/** a part is nailed when its best take scores this or better (Robert, 14 Dec) */
export const NAILED_PCT = 80;
/** a part's name, at most this many characters */
export const PART_NAME_MAX = 40;

const r1 = (v: number) => Math.round(v * 10) / 10;

/** one edge of a part moved to `t`, kept inside the song, off its neighbours, and at least MIN_PART long */
export function moveEdge(parts: readonly SongPart[], id: string, which: 'start' | 'end', t: number, total: number): SongPart[] {
  const list = [...parts].sort((a, b) => a.start - b.start);
  const i = list.findIndex((p) => p.id === id);
  if (i < 0) return list;
  const p = list[i];
  const lo = i > 0 ? list[i - 1].end : 0;
  const hi = i < list.length - 1 ? list[i + 1].start : total;
  const next = which === 'start'
    ? { ...p, start: r1(Math.min(Math.max(t, lo), p.end - MIN_PART)) }
    : { ...p, end: r1(Math.max(Math.min(t, hi), p.start + MIN_PART)) };
  if (next.start < lo || next.end > hi) return list;
  list[i] = next;
  return list;
}

/** the whole part moved by `by` seconds, as far as its neighbours and the song allow */
export function shiftPart(parts: readonly SongPart[], id: string, by: number, total: number): SongPart[] {
  const list = [...parts].sort((a, b) => a.start - b.start);
  const i = list.findIndex((p) => p.id === id);
  if (i < 0) return list;
  const p = list[i];
  const lo = i > 0 ? list[i - 1].end : 0;
  const hi = i < list.length - 1 ? list[i + 1].start : total;
  const d = Math.max(lo - p.start, Math.min(hi - p.end, by));
  list[i] = { ...p, start: r1(p.start + d), end: r1(p.end + d) };
  return list;
}

/** where a new part would go: the song's biggest stretch not in a part (null when there is no room for one) */
export function roomForPart(parts: readonly SongPart[], total: number): { start: number; end: number } | null {
  const list = [...parts].sort((a, b) => a.start - b.start);
  let best: { start: number; end: number } | null = null;
  let from = 0;
  for (const p of [...list, { start: total, end: total }]) {
    if (p.start - from >= MIN_PART && (!best || p.start - from > best.end - best.start)) best = { start: from, end: p.start };
    from = Math.max(from, p.end);
  }
  if (!best) return null;
  return { start: r1(best.start), end: r1(Math.min(best.end, best.start + NEW_PART)) };
}

/** a name as typed: trimmed, and never empty (the old name stays) */
export function cleanPartName(typed: string, old: string): string {
  const s = typed.replace(/\s+/g, ' ').trim().slice(0, PART_NAME_MAX);
  return s || old;
}

/** nailed: the best take scored NAILED_PCT or better, or the singer said it's done */
export const nailed = (best: number | null, byHand: boolean): boolean => byHand || (best != null && best >= NAILED_PCT);
