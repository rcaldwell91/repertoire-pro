import type { copy } from './copy';
import { SING_LAG } from './exercises';
import { MIN_SCORED } from './takes';

/* After a scored take (Big build 6, Part 6): one short line on what to fix,
   picked by plain rules from your line against the notes, never by the AI.
   The rules (all draft, Robert to confirm):
   - no flat or sharp line when most notes were already right (90% or
     more): the score says they were on. Late and drifting still speak,
     as a long note can sag and still count as right (the real-voice check,
     6 Dec);
   - no line when too little was sung to say: fewer than MIN_SCORED
     readings near the notes (the same count Learn a song uses before it
     gives a %);
   - "mostly flat" / "mostly sharp": over the readings within a half step
     either side of their note, the middle one is at least a fifth of a half
     step under (or over) it, and at least 6 in 10 readings are under (over);
   - "late on the start": over the notes long enough to tell (0.4 s and
     up), the middle time from the piano note to your first reading near
     the note (within a half step, and nearer it than the note before) is
     0.35 s or more (the saved takes of 20 Nov: 9 in 10 notes
     arrive by 0.24 s on the same clock, Bwoop's slides by 0.34 s), with
     at least 4 such notes reached;
   - "drifting on long notes": on notes of 1.5 s and up, the last third
     against the first third moves by at least 0.3 of a half step, the
     same way on 6 in 10 of them, with at least 2 such notes;
   - a long note that sags also reads as flat overall (and one that climbs
     as sharp): when drifting is found going the same way, it is the more
     exact reading and the flat or sharp line gives way to it;
   - more than one: the one furthest past its own line wins (one situation,
     one message). */

export type Fix = 'flat' | 'sharp' | 'late' | 'drift';

export const FIX_TUNING = {
  allRight: 0.9,
  near: 1,
  offBy: 0.2,
  mostly: 0.6,
  lateFrom: 0.4,
  lateBy: 0.35,
  minLate: 4,
  longNote: 1.5,
  driftBy: 0.3,
  minLong: 2,
  minThird: 5,
} as const;

/** the exercise each fix points to (draft) */
export const FIX_EX: Record<Fix, keyof typeof copy.ex> = { flat: 'match', sharp: 'match', late: 'staccato', drift: 'holdnote' };

interface N {
  readonly m: number;
  readonly t: number;
  readonly d: number;
}

const median = (v: readonly number[]): number => {
  const s = [...v].sort((a, b) => a - b);
  const k = s.length >> 1;
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
};

/** how far a reading is from its note, in half steps (any octave: to the nearest one) */
export function offsetOf(m: number, target: number, anyOctave: boolean): number {
  const d = m - target;
  return anyOctave ? ((((d + 6) % 12) + 12) % 12) - 6 : d;
}

/** what to fix, from the notes counted (rounds sung) and your line; null for nothing to say */
export function fixFor(notes: readonly N[], t: ArrayLike<number>, m: ArrayLike<number>, o: { anyOctave: boolean; hits: number; n: number }): { fix: Fix; by: number } | null {
  const T = FIX_TUNING;
  if (!o.n) return null;
  const mostlyRight = o.hits / o.n >= T.allRight;
  const near: number[] = [];
  const arrivals: number[] = [];
  const drifts: number[] = [];
  notes.forEach((n, k) => {
    const inNote: number[] = [];
    const times: number[] = [];
    let arrived: number | null = null;
    const piano = n.t - SING_LAG;
    /* the note before, if the voice runs straight on from it */
    const prev = k > 0 && notes[k - 1].t + notes[k - 1].d >= n.t - 0.05 ? notes[k - 1] : null;
    for (let i = 0; i < t.length; i++) {
      if (!Number.isFinite(m[i]) || t[i] < piano || t[i] >= n.t + n.d) continue;
      const off = offsetOf(m[i], n.m, o.anyOctave);
      /* arrived: the voice has left the note before and is near this one, however
         in tune (Big build 8, Part 2: a voice on time but a little sharp read as late) */
      const nearer = !prev || prev.m === n.m || Math.abs(off) < Math.abs(offsetOf(m[i], prev.m, o.anyOctave));
      if (arrived == null && Math.abs(off) < T.near && nearer) arrived = t[i] - piano;
      if (t[i] < n.t || Math.abs(off) > T.near) continue;
      inNote.push(off);
      times.push(t[i]);
    }
    near.push(...inNote);
    if (n.d >= T.lateFrom && arrived != null) arrivals.push(arrived);
    if (n.d >= T.longNote) {
      const first = inNote.filter((_, k) => times[k] < n.t + n.d / 3);
      const last = inNote.filter((_, k) => times[k] >= n.t + (2 * n.d) / 3);
      if (first.length >= T.minThird && last.length >= T.minThird) drifts.push(median(last) - median(first));
    }
  });
  /* too little sung to say */
  if (near.length < MIN_SCORED) return null;
  const found: Array<{ fix: Fix; by: number }> = [];
  const mid = median(near);
  const under = near.filter((x) => x < 0).length / near.length;
  if (!mostlyRight && mid <= -T.offBy && under >= T.mostly) found.push({ fix: 'flat', by: -mid / T.offBy });
  if (!mostlyRight && mid >= T.offBy && 1 - under >= T.mostly) found.push({ fix: 'sharp', by: mid / T.offBy });
  if (arrivals.length >= T.minLate && median(arrivals) >= T.lateBy) found.push({ fix: 'late', by: median(arrivals) / T.lateBy });
  if (drifts.length >= T.minLong) {
    const dm = median(drifts);
    const same = drifts.filter((x) => Math.sign(x) === Math.sign(dm)).length / drifts.length;
    if (Math.abs(dm) >= T.driftBy && same >= T.mostly) {
      const way: Fix = dm < 0 ? 'flat' : 'sharp';
      return found.filter((f) => f.fix !== way).concat({ fix: 'drift', by: Math.abs(dm) / T.driftBy }).reduce((a, b) => (b.by > a.by ? b : a));
    }
  }
  return found.length ? found.reduce((a, b) => (b.by > a.by ? b : a)) : null;
}
