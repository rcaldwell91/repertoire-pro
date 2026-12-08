import { copy } from './copy';
import { exercise, levelsOf, measures, type Exercise, type Level } from './exercises';
import { overall, type Hold } from './vibrato';
import { PASSES } from './practise';

/* What an exercise left behind, as the old app kept it (rp-cloud.js
   870-905, the results table): only numbers that were measured
   (rp-score.js). A sung exercise without the mic was done, not scored. */

export type Outcome =
  /* rounds: how many were sung, of how many, when some were left out (Robert,
     4 Nov); landing: Match the note's averages, in cents and seconds */
  | { kind: 'pitch'; hits: number; n: number; rounds?: { sung: number; of: number };
      landing?: { firstOn: number; tries: number; first: number | null; settleAfter: number | null; settled: number | null } }
  | { kind: 'time'; seconds: number }
  /** Long soft notes: how long each timed hold lasted, steps 1 and 4 */
  | { kind: 'holds'; step1: readonly number[]; step4: ReadonlyArray<{ m: number; s: number }> }
  /** Vibrato (24 Nov): each held note's wobble, measured, never scored;
      its speed and width kept on this phone, and since Robert's 25 Nov
      answer with the result on the account too (wobble_rate, wobble_width) */
  | { kind: 'wobble'; holds: ReadonlyArray<Hold & { readonly m: number }> }
  | { kind: 'none' };

/** a singer level check (Big build 8, Part 3): which level, passed or not, and each take */
export interface LevelCheckDetails {
  readonly v: 'levelcheck-1';
  readonly to: number;
  readonly passed: boolean;
  readonly takes: ReadonlyArray<{ readonly ex: string; readonly d: number; readonly pct: number | null }>;
  readonly lesson?: { readonly right: number; readonly of: number };
}
export interface ResultRow {
  readonly kind: 'practice';
  readonly label: string;
  readonly app_ex_id: string;
  readonly score?: number;
  readonly out_of?: number;
  readonly pct?: number;
  readonly seconds?: number;
  /** Match the note: first tries' average distance (cents) */
  readonly cents?: number;
  /** Match the note: how close it settled, on average (cents; 13 Nov) */
  readonly settle_cents?: number;
  /** the level it was sung at (Robert, 21 Nov), on an exercise with levels;
      online in the results table's own level column (Robert, 22 Nov) */
  readonly level?: Level;
  /** Vibrato: over the held notes that wobbled, how fast (cycles a second,
      to two places) and how wide (cents, top to bottom); online in the
      results table's own columns (Robert, 25 Nov) */
  readonly wobble_rate?: number;
  readonly wobble_width?: number;
  /** Practise a line (Robert, 1 Dec): what was practised, in the results
      table's own details column (scripts/db/2026-12-01-results-details.sql) */
  readonly details?: LineDetails | { readonly v: string } | RangeDetails | LevelCheckDetails;
}

/** a range test's notes, kept with the Range check's result (Big build 4: the monthly page's range, month by month) */
export interface RangeDetails {
  readonly v: 'range-1';
  readonly lo: number;
  readonly hi: number;
}

/** Practise a line's result (Robert, 1 Dec: "the step, the line, the song,
    both times through"), saved as Train saves an exercise's */
export interface LineDetails {
  /** the song's title, as the singer named it */
  readonly song: string;
  /** which line (1 to `of`), to which line when longer, and where it is in the song, seconds */
  readonly line: { readonly n: number; readonly to: number; readonly of: number; readonly start: number; readonly end: number };
  readonly step: 'notes' | 'sound' | 'words';
  /** the exercise sound, on that step (Train's id: liptrill, mum, straw) */
  readonly sound?: string;
  /** each time through: right notes %, null where too little was sung or it wasn't reached */
  readonly passes: ReadonlyArray<number | null>;
  /** Practise a line's own version (3 Dec): raise it by hand when its steps change */
  readonly v?: string;
}

/** Practise a line's version (3 Dec): raised by hand whenever its steps or scoring change */
export const LINE_VERSION = 'line-1';

/** An exercise's version (Robert, 3 Dec: every result records it): a short
    fingerprint of the exercise as listed (its notes, levels and how it is
    scored), so any change to the exercise gives a new version by itself.
    Its words are not part of it. */
export function exerciseVersion(id: string): string {
  const e = exercise(id);
  const text = JSON.stringify(e ?? id);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** Practise a line's results are kept under this */
export const LINE_ID = 'practise-line';

/** A Practise a line result: the right notes over both times through
    together (score of out_of, and as a %), with each time's own % in its
    details; null when nothing was scored (too little sung, or no mic), as
    then nothing was measured. */
export function lineResultRow(label: string, d: Omit<LineDetails, 'passes'>, counts: ReadonlyArray<{ hit: number; n: number } | null>, reached: number): ResultRow | null {
  const passes = counts.map((c, i) => (c && i < reached ? Math.round((100 * c.hit) / c.n) : null));
  const sung = counts.filter((c, i): c is { hit: number; n: number } => !!c && i < reached);
  if (!sung.length) return null;
  const hit = sung.reduce((a, c) => a + c.hit, 0), n = sung.reduce((a, c) => a + c.n, 0);
  return { kind: 'practice', label, app_ex_id: LINE_ID, score: hit, out_of: n, pct: Math.round((100 * hit) / n),
    details: { ...d, passes: [...passes, ...Array.from({ length: Math.max(0, PASSES - passes.length) }, () => null)], v: LINE_VERSION } };
}

/** Vibrato's last time (Robert, 25 Nov): from the account when signed in,
    from this phone when not. `account` is 'out' when no one is signed in,
    'unreached' when signed in but the account can't be reached (no
    signal: this phone's, and it says so), or the account's own Vibrato
    results, newest first. A session saved only on this phone stays there. */
export interface WobbleLast {
  readonly rate: number;
  readonly width: number;
  readonly from: 'account' | 'phone';
}
export function wobbleLast(account: 'out' | 'unreached' | ReadonlyArray<{ wobble_rate?: number | string | null; wobble_width?: number | string | null }>,
  phone: { rate: number; width: number } | null): WobbleLast | null {
  if (account === 'out' || account === 'unreached') return phone ? { rate: phone.rate, width: phone.width, from: 'phone' } : null;
  const r = account.find((x) => x.wobble_rate != null && x.wobble_width != null);
  return r ? { rate: Number(r.wobble_rate), width: Number(r.wobble_width), from: 'account' } : null;
}

/** the level of a saved result; null for one saved before it had its own
    level (Robert, 22 Nov: those stay without one) */
export function levelOfRow(r: { level?: Level | null }): Level | null {
  return r.level === 1 || r.level === 2 || r.level === 3 ? r.level : null;
}
/** the saved results sung at this level, newest first as given: "your best"
    and "last time" compare within a level only (Robert, 21 Nov) */
export function atSameLevel<T extends { level?: Level | null }>(rows: readonly T[], level: Level): T[] {
  return rows.filter((r) => levelOfRow(r) === level);
}
/** whether an exercise is sung at a level the singer picks */
export function hasLevels(e: Exercise): boolean {
  return levelsOf(e).length > 1 || e.engine.kind === 'interval';
}

export function resultRow(e: Exercise, o: Outcome, level: Level = e.level): ResultRow {
  const name = copy.ex[e.id].name;
  const base = { kind: 'practice' as const, app_ex_id: e.id, label: name, ...(hasLevels(e) ? { level } : {}), details: { v: exerciseVersion(e.id) } };
  if (o.kind === 'pitch' && o.n > 0) {
    const l = o.landing;
    return { ...base, score: o.hits, out_of: o.n, pct: Math.round((100 * o.hits) / o.n),
      ...(l?.first != null ? { cents: Math.round(l.first) } : {}),
      ...(l?.settleAfter != null ? { seconds: Math.round(l.settleAfter * 10) / 10 } : {}),
      ...(l?.settled != null ? { settle_cents: Math.round(l.settled) } : {}) };
  }
  /* the hiss: its seconds, and no target nobody measured (Robert, 4 Nov) */
  if (o.kind === 'time' && e.engine.kind === 'timed') {
    return { ...base, score: Math.round(o.seconds), seconds: Math.round(o.seconds * 10) / 10 };
  }
  /* Vibrato: the speed and width over the held notes that wobbled (Robert, 25 Nov) */
  if (o.kind === 'wobble') {
    const w = overall(o.holds);
    return w ? { ...base, wobble_rate: Math.round(w.rate * 100) / 100, wobble_width: Math.round(w.width) } : base;
  }
  /* Long soft notes: the longest hold on "ee" (step 1), the measure Stemple tracks */
  if (o.kind === 'holds' && o.step1.length) return { ...base, seconds: Math.round(Math.max(...o.step1) * 10) / 10 };
  return base;
}

/** whether an exercise is scored at all */
export function scored(id: string): boolean {
  const e = exercise(id);
  return !!e && measures(e) !== 'none';
}
