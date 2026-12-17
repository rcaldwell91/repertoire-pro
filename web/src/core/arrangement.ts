import { keyName, type Range } from './notemap';
import { SING_LAG, type Note, type Sung } from './exercises';

/* Warm-ups and exercises are built from six ELEMENTS (Robert, 16 Dec; docs/elements.md):
   1. pattern: the order of notes in one round, in half steps from the round's key
   2. sound: what is sung on it (syllables, a note at a time or a round at a time)
   3. key: the note it starts on (from the singer's range)
   4. climb: how the key moves between rounds, and how far
   5. rhythm: each note's length, the holds, the lead note before each round, the gap before it
   6. tempo: how fast
   One specific combination of the six is an ARRANGEMENT. This file builds the notes an
   arrangement sings and plays from its elements alone (never from an exercise's own code), so
   src/core/arrangement.test.ts can rebuild every exercise and compare it with the app's, note by note. */

export interface Arrangement {
  /** the exercise and level it is, or a person's own exercise and its place */
  readonly id: string;
  readonly title?: string;
  /** the levels it is sung at (levels that play the same notes share one; they differ in how exact you must be) */
  readonly levels?: readonly number[];
  /** 1. half steps from the round's key, one a note; `scale` the same as scale numbers, for people (1 = the key) */
  readonly pattern: { readonly steps: readonly number[]; readonly scale?: string };
  /** 2. the syllables, used in turn a note at a time ('note') or a round at a time ('round');
      `choices`: other sounds it can be sung on */
  readonly sound: { readonly syls: readonly string[]; readonly by: 'note' | 'round'; readonly choices?: readonly string[] };
  /** 3. the first round's key: `above` half steps over the bottom of the range ('bottom'), or the
      middle of the range, less half the pattern ('middle'); 'spread': keys evenly through the range; 'fixed':
      always the same note (`note`, a MIDI number), as a video's exercise is sung */
  readonly key: { readonly from: 'bottom' | 'middle' | 'spread' | 'fixed'; readonly above: number; readonly note?: number };
  /** 4. the climb: `step` half steps a round, up to the top of the range less `below`; `back`: then back
      down to where it began; `most`: at most this many rounds, evenly picked; `flip`: every other round
      upside down. 'spread' instead: `count` keys from `above` over the bottom to `below` under the top */
  readonly climb: { readonly step: number; readonly below: number; readonly back?: boolean; readonly most?: number;
    readonly flip?: boolean; readonly count?: number; readonly round?: boolean;
    /** a climb of a set size: `up` half steps over the first key (in place of `below`), and with `back`, `backBy` of them back down (all, unless set) */
    readonly up?: number; readonly backBy?: number };
  /** 5. each note's length in beats; the lead note before each round (the round's first note, alone),
      in beats; the gap before each round's lead (none before the first), in beats; `short`: a short
      note is sung (and drawn) at most this many seconds, counted once `shortNeed` seconds of it are heard */
  readonly rhythm: { readonly beats: readonly number[]; readonly lead: number; readonly gap: number;
    readonly short?: number; readonly shortNeed?: number };
  /** 6. beats a minute */
  readonly tempo: number;
  /** the piano plays this many half steps below the singer's note (harmony) */
  readonly below?: number;
}

/** the keys of each round, from the range */
export function arrangementKeys(a: Arrangement, range: Range, opts: { down?: boolean } = {}): number[] {
  const c = a.climb;
  const lo = c.round ? Math.round(range.lo) : range.lo;
  const hi = c.round ? Math.round(range.hi) : range.hi;
  if (a.key.from === 'spread') {
    const from = lo + a.key.above, to = Math.max(from, hi - c.below), n = c.count ?? 1;
    return Array.from({ length: n }, (_, i) => Math.round(from + ((to - from) * i) / Math.max(1, n - 1)));
  }
  if (a.key.from === 'fixed') {
    const from = a.key.note ?? 60, up: number[] = [];
    for (let k = 0; k <= (c.up ?? 0); k += Math.max(1, c.step)) up.push(from + k);
    const down = c.back ? up.slice(0, -1).reverse().slice(0, c.backBy ?? up.length) : [];
    return [...up, ...down];
  }
  const first = lo + a.key.above;
  const top = c.round ? Math.max(first, hi - c.below) : hi - c.below;
  const middle = Math.max(first, Math.min(top, Math.round((range.lo + range.hi) / 2 - c.below / 2)));
  let keys: number[] = [];
  if (opts.down) for (let k = middle; k >= first; k -= c.step) keys.push(k);
  else for (let k = a.key.from === 'middle' ? middle : first; k <= top; k += c.step) keys.push(k);
  if (c.back && !opts.down) keys = [...keys, ...keys.slice(0, -1).reverse()];
  if (!keys.length) keys = [first];
  if (c.most && keys.length > c.most) {
    const every = Math.ceil(keys.length / c.most);
    keys = keys.filter((_, i) => i % every === 0);
  }
  return keys;
}

/** what an arrangement sings and plays, in the app's own shape (core/exercises Sung) */
export function buildArrangement(a: Arrangement, range: Range, opts: { down?: boolean } = {}): Sung {
  const beat = 60 / a.tempo;
  const keys = arrangementKeys(a, range, opts);
  const notes: Note[] = [], played: Note[] = [], pattern: Note[] = [];
  const syl = (i: number, r: number) => a.sound.syls[(a.sound.by === 'round' ? r : i) % a.sound.syls.length];
  let t = 0;
  keys.forEach((key, r) => {
    const way = a.climb.flip && r % 2 ? -1 : 1;
    if (r > 0) t += a.rhythm.gap * beat;
    const lead = a.rhythm.lead * beat;
    played.push({ m: key + way * a.pattern.steps[0], t, d: lead, syl: '', lead: true });
    t += lead;
    const from = t;
    a.pattern.steps.forEach((s, i) => {
      const len = a.rhythm.beats[i] * beat;
      const short = a.rhythm.short !== undefined;
      const n: Note = { m: key + way * s, t, d: short ? Math.min(len, a.rhythm.short!) : len,
        syl: i === 0 ? keyName(key) + ' · ' + syl(i, r) : syl(i, r), ...(short ? { need: a.rhythm.shortNeed } : {}) };
      played.push({ ...n, m: n.m - (a.below ?? 0), d: len });
      notes.push({ ...n, t: t + SING_LAG });
      if (r === 0) pattern.push({ ...n, t: t - from });
      t += len;
    });
  });
  return { notes, played, pattern, length: t, beat };
}

/** an exercise of several arrangements, one after another: the next one's lead after its own gap */
export function buildArrangements(list: readonly Arrangement[], range: Range, opts: { down?: boolean } = {}): Sung {
  const out: Sung = { notes: [], played: [], pattern: [], length: 0, beat: 1 };
  list.forEach((a, i) => {
    const s = buildArrangement(a, range, opts);
    const at = i === 0 ? 0 : out.length + a.rhythm.gap * (60 / a.tempo);
    const move = (n: Note): Note => ({ ...n, t: n.t + at });
    out.notes.push(...s.notes.map(move));
    out.played.push(...s.played.map(move));
    if (i === 0) {
      out.pattern = s.pattern;
      out.beat = s.beat;
    }
    out.length = at + s.length;
  });
  return out;
}
