import { cleanLine } from './notemap.ts';
import { songLines, type Stretch } from './practise.ts';

/* The parts of a song, suggested from its sung line (Robert, 14 Dec, Build 16: Practice a part of a song, by
   sections). Only a suggestion: the singer can always add, remove, move and rename parts, and when nothing is found
   marks them by hand.

   How (measured 14 Dec on a song made of real sung voices, and a real split song; see the Build 16 report): the
   line is read in half-second steps, and a stretch of 16 s or more whose tune comes back later (the same notes, or
   moved up to 3 semitones) marks where sections start and end, both times; where the singing stops for long is an
   edge too. Each edge moves to the nearest pause between lines. Two sections one long repeat covers are the same
   part (with no repeat found at all, the same tune shape is). The part sung most often is the chorus; pieces
   between choruses join while they stay under 30 s; a section after the second chorus that matches nothing else
   is the bridge; the last chorus, when it is the last part, is the final chorus. With nothing repeated, the parts
   are numbered. Names are drafts the singer changes. */

export interface SongPart {
  readonly id: string;
  readonly name: string;
  readonly start: number;
  readonly end: number;
}

/** a silence this many times the usual gap between lines, and at least SECTION_GAP seconds, starts a new section */
export const SECTION_GAP = 1.8;
const GAP_TIMES = 2.2;
/** a section shorter than this joins the one before it */
export const MIN_SECTION = 8;
/** two tunes match when their notes differ by less than this, on average, in semitones (after moving to one key) */
export const MATCH_SEMITONES = 1.6;
/** ...and their lengths are within this ratio */
const MATCH_LENGTH = 1.6;
const POINTS = 48;

const median = (v: readonly number[]): number => {
  if (!v.length) return 0;
  const s = [...v].sort((a, b) => a - b);
  const k = Math.floor(s.length / 2);
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
};

/** the song's lines, grouped into sections */
export function groupLines(lines: readonly Stretch[]): Stretch[] {
  if (!lines.length) return [];
  const gaps = lines.slice(1).map((l, i) => l.start - lines[i].end);
  const cut = Math.max(SECTION_GAP, GAP_TIMES * median(gaps));
  const out: Array<{ start: number; end: number }> = [{ start: lines[0].start, end: lines[0].end }];
  lines.slice(1).forEach((l, i) => {
    if (gaps[i] >= cut) out.push({ start: l.start, end: l.end });
    else out[out.length - 1].end = l.end;
  });
  /* a short one joins the one before (the first joins the next) */
  for (let i = 0; i < out.length; ) {
    if (out.length > 1 && out[i].end - out[i].start < MIN_SECTION) {
      if (i > 0) {
        out[i - 1].end = out[i].end;
        out.splice(i, 1);
      } else {
        out[1].start = out[0].start;
        out.splice(0, 1);
      }
      continue;
    }
    i++;
  }
  return out;
}

/** a section's tune: its sung notes in order, spread over POINTS, moved so its middle note is 0 */
function tune(clean: Float32Array, hop: number, s: Stretch): number[] | null {
  const a = Math.max(0, Math.floor(s.start / hop)), b = Math.min(clean.length, Math.ceil(s.end / hop));
  const notes: number[] = [];
  for (let k = a; k < b; k++) if (Number.isFinite(clean[k])) notes.push(clean[k]);
  if (notes.length < 10) return null;
  const mid = median(notes);
  return Array.from({ length: POINTS }, (_, i) => notes[Math.min(notes.length - 1, Math.floor((i * notes.length) / POINTS))] - mid);
}
/** how far apart two tunes are, in semitones on average (an octave apart counts as the same note) */
export function tuneDistance(x: readonly number[], y: readonly number[]): number {
  let d = 0;
  for (let i = 0; i < x.length; i++) {
    const v = Math.abs(x[i] - y[i]) % 12;
    d += Math.min(v, 12 - v);
  }
  return d / x.length;
}

/* ---------------- repeats: a stretch of the tune that comes back later marks a section ----------------
   (measured 14 Dec: in real songs the singing hardly pauses between sections, so pauses alone found one part) */
/** the line is read in steps of this many seconds */
const FRAME = 0.5;
/** two notes are the same when this close, in semitones (an octave apart counts as the same) */
const NEAR = 1;
/** a repeat may come back this many semitones up or down (a last chorus sung higher) */
const SHIFTS = [0, 1, 2, 3, -1, -2, -3];
/** a repeat survives this many steps that don't match in a row (a slip, a breath) */
const MISSES = 3;
/** ...and matches on at least this share of the steps where both are sung */
const SAME_SHARE = 0.75;
/** pieces of a section, found apart, join up to this many seconds */
const MAX_MERGE = 30;
/** a repeat this long, in seconds, marks where sections start and end */
export const LONG_REPEAT = 16;
/** edges this close together are one edge, in seconds */
const EDGE_JOIN = 3;
/** an edge moves to the pause between two lines when one is this close, in seconds */
const SNAP = 4;

interface Run {
  readonly a: number;
  readonly b: number;
  readonly lag: number;
}

/** the line in steps of FRAME: each step's middle note, or NaN when too little of it is sung */
function steps(clean: Float32Array, hop: number): Float32Array {
  const per = Math.max(1, Math.round(FRAME / hop));
  const out = new Float32Array(Math.ceil(clean.length / per)).fill(NaN);
  for (let k = 0; k < out.length; k++) {
    const v: number[] = [];
    for (let i = k * per; i < Math.min(clean.length, (k + 1) * per); i++) if (Number.isFinite(clean[i])) v.push(clean[i]);
    if (v.length >= per * 0.4) out[k] = median(v);
  }
  return out;
}

/** every stretch of at least MIN_SECTION seconds whose tune comes back `lag` steps later */
export function repeatsOf(p: Float32Array): Run[] {
  const n = p.length, least = Math.round(MIN_SECTION / FRAME);
  const runs: Run[] = [];
  for (let lag = least; lag < n - least; lag++) {
    let best: Run[] = [], bestLen = 0;
    for (const shift of SHIFTS) {
      const found: Run[] = [];
      let start = -1, last = -1, matched = 0, misses = 0, both = 0, bothAtLast = 0;
      const notes: number[] = [];
      const close = () => {
        if (start >= 0) {
          const b = Math.min(last + 1, start + lag);
          const spread = notes.length ? Math.max(...notes) - Math.min(...notes) : 0;
          if (b - start >= least && matched >= least * 0.6 && matched >= SAME_SHARE * bothAtLast && spread >= 2) found.push({ a: start, b, lag });
        }
        start = -1; matched = 0; misses = 0; both = 0; bothAtLast = 0; notes.length = 0;
      };
      for (let i = 0; i + lag < n; i++) {
        const x = p[i], y = p[i + lag];
        const xs = Number.isFinite(x), ys = Number.isFinite(y);
        if (!xs && !ys) continue;
        let same = false;
        if (xs && ys && start >= 0) both++;
        if (xs && ys) {
          const d = (((y - x - shift) % 12) + 12) % 12;
          same = Math.min(d, 12 - d) <= NEAR;
        }
        if (same) {
          if (start < 0) {
            start = i;
            both = 1;
          }
          last = i;
          bothAtLast = both;
          matched++;
          misses = 0;
          notes.push(x);
        } else if (start >= 0 && ++misses > MISSES) close();
      }
      close();
      const len = found.reduce((t, r) => t + r.b - r.a, 0);
      if (len > bestLen) {
        best = found;
        bestLen = len;
      }
    }
    runs.push(...best);
  }
  return runs;
}

/** the edges the repeats point to, in seconds, with how strongly: each repeat's start and end, both times it is sung,
    joined when close; an edge only one short repeat points to is left out */
function repeatEdges(runs: readonly Run[]): Array<{ t: number; w: number }> {
  const raw: Array<{ t: number; w: number }> = [];
  for (const r of runs) {
    const w = (r.b - r.a) * FRAME;
    /* only a long repeat says where a section starts and ends: short ones are a phrase sung twice */
    if (w < LONG_REPEAT) continue;
    for (const t of [r.a, r.b, r.a + r.lag, r.b + r.lag]) raw.push({ t: t * FRAME, w });
  }
  raw.sort((x, y) => x.t - y.t);
  const out: Array<{ t: number; w: number }> = [];
  let group: Array<{ t: number; w: number }> = [];
  const flush = () => {
    if (!group.length) return;
    const weight = group.reduce((s, g) => s + g.w, 0);
    if (group.length) out.push({ t: group.reduce((s, g) => s + g.t * g.w, 0) / weight, w: weight });
    group = [];
  };
  for (const e of raw) {
    if (group.length && e.t - group[group.length - 1].t > EDGE_JOIN) flush();
    group.push(e);
  }
  flush();
  return out;
}

/** sections from edges: cut between the song's lines, at the pause nearest each edge. Where two cuts leave a section
    shorter than MIN_SECTION, the weaker cut goes */
function cutAt(lines: readonly Stretch[], edges: ReadonlyArray<{ t: number; w: number }>): Stretch[] {
  if (!lines.length) return [];
  const pauses = lines.slice(1).map((l, i) => ({ at: i + 1, t: (lines[i].end + l.start) / 2 }));
  const cuts = new Map<number, number>();
  for (const e of edges) {
    let best = -1, d = SNAP;
    for (const p of pauses) if (Math.abs(p.t - e.t) <= d) { d = Math.abs(p.t - e.t); best = p.at; }
    if (best > 0) cuts.set(best, (cuts.get(best) ?? 0) + e.w);
  }
  /* a cut is the middle of the pause: one part ends where the next begins, never overlapping */
  const mid = (k: number) => Math.round(((lines[k - 1].end + lines[k].start) / 2) * 10) / 10;
  const startOf = (k: number) => (k === 0 ? lines[0].start : mid(k));
  const endBefore = (k: number) => (k === lines.length ? lines[k - 1].end : mid(k));
  for (;;) {
    const at = [0, ...[...cuts.keys()].sort((x, y) => x - y), lines.length];
    let worst = -1, worstW = Infinity;
    for (let k = 0; k < at.length - 1; k++) {
      if (endBefore(at[k + 1]) - startOf(at[k]) >= MIN_SECTION) continue;
      /* too short: of its two cuts (the song's own start and end are never cut away), the weaker goes */
      for (const c of [at[k], at[k + 1]]) {
        const w = cuts.get(c);
        if (w !== undefined && w < worstW) { worst = c; worstW = w; }
      }
    }
    if (worst < 0) break;
    cuts.delete(worst);
  }
  const at = [0, ...[...cuts.keys()].sort((x, y) => x - y), lines.length];
  return at.slice(0, -1).map((k, i) => ({ start: startOf(k), end: endBefore(at[i + 1]) }));
}

const overlap = (a0: number, a1: number, b0: number, b1: number) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));

/** The parts a song seems to have, from its singer's line (`hop` seconds a note; NaN where nobody sings), in order,
    with draft names. Empty when there is too little singing to say. */
export function suggestParts(singer: ArrayLike<number>, hop: number, total: number): SongPart[] {
  const lines = songLines(singer, hop, total);
  if (!lines.length) return [];
  const clean = cleanLine(singer);
  const runs = repeatsOf(steps(clean, hop));
  /* where the repeats point, plus where the singing stops for long */
  const gapEdges = groupLines(lines).slice(1).map((g) => ({ t: g.start - 0.5, w: Infinity }));
  const groups = runs.length ? cutAt(lines, [...repeatEdges(runs), ...gapEdges]) : groupLines(lines);
  if (!groups.length) return [];
  const tunes = groups.map((g) => tune(clean, hop, g));
  /* which earlier section each one repeats (or itself): a repeat that covers both, or the same tune */
  const same: number[] = groups.map((_, i) => i);
  const sameAs = (j: number, i: number): boolean => {
    const gi = groups[i], gj = groups[j];
    const li = gi.end - gi.start, lj = gj.end - gj.start;
    if (Math.max(li, lj) / Math.min(li, lj) > MATCH_LENGTH) return false;
    const lag = (gi.start - gj.start) / FRAME;
    for (const r of runs) {
      if (Math.abs(r.lag - lag) > EDGE_JOIN / FRAME) continue;
      const a = r.a * FRAME, b = r.b * FRAME, sh = r.lag * FRAME;
      if (overlap(a, b, gj.start, gj.end) >= 0.5 * lj && overlap(a + sh, b + sh, gi.start, gi.end) >= 0.5 * li) return true;
    }
    /* with no repeats found at all, the same tune shape is the same part */
    if (runs.length) return false;
    const a = tunes[i], b = tunes[j];
    return !!a && !!b && tuneDistance(a, b) < MATCH_SEMITONES;
  };
  for (let i = 0; i < groups.length; i++) {
    for (let j = 0; j < i; j++) {
      if (same[j] !== j) continue;
      if (sameAs(j, i)) {
        same[i] = j;
        break;
      }
    }
  }
  const counted = (of: readonly number[]) => {
    const c = new Map<number, number>();
    for (const x of of) c.set(x, (c.get(x) ?? 0) + 1);
    return c;
  };
  const at = (g: Stretch, k: number) => ({ id: 'p' + (k + 1), start: Math.round(g.start * 10) / 10, end: Math.round(g.end * 10) / 10 });
  const firstRepeated = [...counted(same).entries()].filter(([, n]) => n >= 2);
  if (!firstRepeated.length) return groups.map((g, k) => ({ ...at(g, k), name: 'Part ' + (k + 1) }));
  /* the chorus: the part sung most often; of two, the one sung later first (verses come first) */
  const chorusAt = firstRepeated.sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
  /* pieces between choruses join while they stay short (a verse found in pieces is one verse) */
  const merged: Array<{ g: { start: number; end: number }; first: number }> = [];
  groups.forEach((g, k) => {
    const last = merged[merged.length - 1];
    if (last && same[k] !== chorusAt && same[last.first] !== chorusAt && g.end - last.g.start <= MAX_MERGE) last.g.end = g.end;
    else merged.push({ g: { start: g.start, end: g.end }, first: k });
  });
  const newOf = new Map<number, number>();
  merged.forEach((m, i) => newOf.set(m.first, i));
  const whereIs = (old: number) => {
    for (let i = merged.length - 1; i >= 0; i--) if (merged[i].first <= old) return i;
    return 0;
  };
  groups.splice(0, groups.length, ...merged.map((m) => m.g));
  const sameNew = merged.map((m) => whereIs(same[m.first]));
  same.splice(0, same.length, ...sameNew);
  const count = counted(same);
  const chorus = whereIs(chorusAt);
  const choruses = groups.map((_, k) => k).filter((k) => same[k] === chorus);
  const secondChorus = choruses[1] ?? Infinity;
  let verse = 0;
  return groups.map((g, k) => {
    let name: string;
    if (same[k] === chorus) name = k === choruses[choruses.length - 1] && k === groups.length - 1 && choruses.length >= 2 ? 'Final chorus' : 'Chorus';
    else if (k > secondChorus && count.get(same[k]) === 1 && !groups.some((_, j) => j < k && same[j] !== chorus && same[j] === same[k])) name = 'Bridge';
    else name = 'Verse ' + ++verse;
    return { ...at(g, k), name };
  });
}
