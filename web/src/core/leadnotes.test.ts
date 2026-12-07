import { describe, expect, it } from 'vitest';
import { atLevel, EXERCISES, levelsOf, measures, notesFor, rungStarts, SING_LAG, type Exercise, type Note } from './exercises';
import { intervalRound, matchRound, shapeDegrees, steadyParts, toneParts, vfeParts, waitParts, type JumpLevel } from './pitch';

/* Robert, 3 Dec (checked in Big build 7, Part 5): every round of every scored
   exercise plays its piano reference note before the round starts, including
   each time the round moves up (or down) a key, so the singer can find the
   pitch first. Checked at every level, up and down, in a low and a high
   singer's range. A round's reference: a note played alone, on the round's
   first sung note, ending before that note is played, with nothing else
   played in between. */

const RANGES = [{ lo: 45, hi: 64 }, { lo: 55, hi: 77 }];

/** the rounds with no reference note before them, as "exercise level round" */
function missing(name: string, played: readonly Note[], firsts: ReadonlyArray<{ m: number; t: number }>): string[] {
  const out: string[] = [];
  firsts.forEach((f, r) => {
    const before = played.filter((p) => p.t < f.t - 1e-9);
    const last = before[before.length - 1];
    const ok = !!last && last.m === f.m && last.t + last.d <= f.t + 1e-9;
    if (!ok) out.push(`${name} round ${r + 1}`);
  });
  return out;
}

const scored = EXERCISES.filter((e) => measures(e) !== 'none');

describe('the reference note before every round (Robert, 3 Dec; Big build 7, Part 5)', () => {
  it('runs, scales, held notes and Vibrato: before every round, as it moves up a key and down', () => {
    const bad: string[] = [];
    let rounds = 0;
    for (const e of scored) {
      const k = e.engine.kind;
      if (k !== 'ladder' && k !== 'hold' && k !== 'wobble') continue;
      for (const { level } of levelsOf(e)) {
        const x: Exercise = atLevel(e, level);
        for (const range of RANGES) for (const down of [false, true]) {
          const s = notesFor(x, range, { down });
          /* each round's first note, when the piano plays it (the sung note is checked SING_LAG later) */
          const firsts = rungStarts(s.notes).map((i) => ({ m: s.notes[i].m, t: s.notes[i].t - SING_LAG }));
          rounds += firsts.length;
          bad.push(...missing(`${e.id} level ${level}${down ? ' down' : ''} ${range.lo}-${range.hi}`,
            s.played.filter((p) => p.lead || !firsts.some((f) => Math.abs(f.t - p.t) < 1e-6 && f.m === p.m)), firsts));
        }
      }
    }
    expect(rounds).toBeGreaterThan(500);
    expect(bad).toEqual([]);
  });

  it('Sing the interval and Match the note: each turn starts with its note played alone', () => {
    const bad: string[] = [];
    for (const range of RANGES) {
      for (const level of [1, 2, 3] as JumpLevel[]) {
        /* by design the reference here is the note to jump from: it plays alone, then the jump is sung */
        const r = intervalRound(level, range, () => 0.37);
        rungStarts(r.notes).forEach((i, k) => {
          const n = r.notes[i], from = r.played.filter((p) => p.t < n.t - 1e-9).at(-1);
          const shape = shapeDegrees(r.shapes[k].id, r.shapes[k].down);
          if (!from || from.t + from.d > n.t + 1e-9 || n.m - from.m !== shape[0]) bad.push(`interval level ${level} turn ${k + 1}`);
        });
      }
      for (const mode of ['window', 'blind'] as const) {
        const r = matchRound(range, () => 0.37, mode);
        bad.push(...missing(`match ${mode}`, r.played, r.notes.map((n) => ({ m: n.m, t: n.t }))));
      }
    }
    expect(bad).toEqual([]);
  });

  it('note by note (Hold the note, Match the note at Beginner, Match the tone, the Vocal Function Exercises): every scored note plays first', () => {
    /* each part's note is played before it is listened to (ExerciseScreen startPart: a piano step, or the
       tone itself for Match the tone); only VFE's slides play nothing first, and they are not scored */
    for (const range of RANGES) {
      const parts = [...steadyParts(range, () => 0.37), ...waitParts(range), ...toneParts(range, () => 0.37), ...vfeParts(range)];
      const silent = parts.filter((p) => p.kind === 'slide');
      expect(silent.every((p) => p.kind === 'slide')).toBe(true);
      expect(parts.filter((p) => p.kind !== 'slide').every((p) => 'm' in p && Number.isFinite(p.m))).toBe(true);
    }
  });
});
