import { describe, expect, it } from 'vitest';
import { SING_LAG } from './exercises';
import { QUIET_TAIL, quietReadings, quietSpans, tooNoisy } from './noisy';

/* Big build 6, Part 9: too much other sound to judge, read from the quiet before each round */
const played = [
  { t: 0, d: 0.6, lead: true }, { t: 0.6, d: 0.6 }, { t: 1.2, d: 0.6 },
  { t: 2.4, d: 0.6, lead: true }, { t: 3.0, d: 0.6 }, { t: 3.6, d: 0.6 },
  { t: 4.8, d: 0.6, lead: true }, { t: 5.4, d: 0.6 },
];
const line = (fill: (t: number) => number) => {
  const t: number[] = [], m: number[] = [];
  for (let x = 0; x < 6.5; x += 0.05) { t.push(x); m.push(fill(x)); }
  return { t, m };
};

describe('too noisy to score (Big build 6, Part 9)', () => {
  it('the quiet stretches: before each round after the first, after the voice has stopped', () => {
    const s = quietSpans(played);
    expect(s).toHaveLength(2);
    expect(s[0][0]).toBeCloseTo(1.8 + SING_LAG + QUIET_TAIL);
    expect(s[0][1]).toBe(2.4);
  });
  it('a voice that stops between rounds: scored', () => {
    const quietBeats = quietSpans(played);
    const l = line((x) => (quietBeats.some(([a, b]) => x >= a && x < b) ? NaN : 60));
    expect(tooNoisy(quietReadings(played, l.t, l.m))).toBe(false);
  });
  it('notes heard all through the quiet: not scored', () => {
    const l = line(() => 64);
    const q = quietReadings(played, l.t, l.m);
    expect(q.n).toBeGreaterThanOrEqual(6);
    expect(tooNoisy(q)).toBe(true);
  });
  it('one round only, or too few readings: no way to tell, so scored as before', () => {
    expect(quietSpans(played.slice(0, 3))).toEqual([]);
    expect(tooNoisy({ n: 3, notes: 3 })).toBe(false);
  });
});

describe('too quiet to judge (Big build 8, Part 2)', async () => {
  const { tooQuiet } = await import('./noisy');
  const notes = Array.from({ length: 10 }, (_, i) => ({ t: i, d: 0.5 }));
  const all = notes.map(() => true);
  const line = (heard: (k: number) => boolean) => {
    const t: number[] = [], m: number[] = [];
    for (let i = 0; i < 200; i++) {
      const at = i * 0.05;
      t.push(at);
      m.push(heard(Math.floor(at)) && at % 1 < 0.5 ? 60 : NaN);
    }
    return { t, m };
  };
  it('a take heard on most notes is judged; one heard on a few is not scored', () => {
    const loud = line(() => true), quiet = line((k) => k < 3), missed = line((k) => k % 3 !== 2);
    expect(tooQuiet(notes, all, loud.t, loud.m, 0.05)).toBe(false);
    expect(tooQuiet(notes, all, missed.t, missed.m, 0.05)).toBe(false);
    expect(tooQuiet(notes, all, quiet.t, quiet.m, 0.05)).toBe(true);
  });
  it('a note at a time: a hold heard for a moment is not scored; one heard through is', async () => {
    const { heardFor, tooQuietParts } = await import('./noisy');
    const hold = { t: 0, d: 3, need: 2.1 };
    const t = Array.from({ length: 60 }, (_, i) => i * 0.05);
    const blip = t.map((x) => (x > 1 && x < 1.4 ? 60 : NaN)), through = t.map(() => 60);
    expect(heardFor(hold, t, blip, 0.05)).toBe(false);
    expect(heardFor(hold, t, through, 0.05)).toBe(true);
    expect(tooQuietParts([false, false, false])).toBe(true);
    expect(tooQuietParts([true, false, true])).toBe(false);
    expect(tooQuietParts([])).toBe(false);
  });
});
