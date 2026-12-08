import { describe, expect, it } from 'vitest';
import { SING_LAG } from './exercises';
import { FIX_EX, fixFor, offsetOf } from './fixline';
import { EXERCISES } from './exercises';

/* A line drawn the way the app keeps it: a reading every 10 ms. Each note's
   piano plays SING_LAG before its window (n.t). */
const HOP = 0.01;
function line(notes: Array<{ m: number; t: number; d: number }>, sing: (n: { m: number; t: number; d: number }, at: number) => number | null) {
  const t: number[] = [], m: number[] = [];
  const end = Math.max(...notes.map((n) => n.t + n.d)) + 0.5;
  for (let at = 0; at < end; at += HOP) {
    const n = notes.find((x) => at >= x.t - SING_LAG && at < x.t + x.d);
    t.push(at);
    m.push(n ? (sing(n, at) ?? NaN) : NaN);
  }
  return { t, m };
}
const run = (k: number, d: number, gap = 0.3) => Array.from({ length: k }, (_, i) => ({ m: 57 + (i % 5), t: 1 + i * (d + gap), d }));
const half = { anyOctave: false, hits: 4, n: 10 };

describe('the line after a take (Big build 6, Part 6)', () => {
  it('mostly flat: a voice a third of a half step under every note', () => {
    const ns = run(10, 0.6);
    const l = line(ns, (n) => n.m - 0.33);
    expect(fixFor(ns, l.t, l.m, half)?.fix).toBe('flat');
  });
  it('mostly sharp', () => {
    const ns = run(10, 0.6);
    const l = line(ns, (n) => n.m + 0.3);
    expect(fixFor(ns, l.t, l.m, half)?.fix).toBe('sharp');
  });
  it('late on the start: on the note but half a second after the piano', () => {
    const ns = run(10, 1);
    const l = line(ns, (n, at) => (at < n.t - SING_LAG + 0.5 ? null : n.m));
    expect(fixFor(ns, l.t, l.m, half)?.fix).toBe('late');
  });
  it('on time (0.14 s after the piano, as the saved takes show) is not late', () => {
    const ns = run(10, 1);
    const l = line(ns, (n, at) => (at < n.t ? null : n.m + 0.05));
    expect(fixFor(ns, l.t, l.m, half)).toBeNull();
  });
  it('drifting on long notes: each 2 s note sags by half a half step', () => {
    const ns = run(4, 2);
    const l = line(ns, (n, at) => n.m - 0.5 * Math.max(0, (at - n.t) / n.d));
    expect(fixFor(ns, l.t, l.m, half)?.fix).toBe('drift');
  });
  it('drift needs two long notes: one sagging note reads only as flat', () => {
    const ns = run(1, 2);
    const l = line(ns, (n, at) => n.m - 0.5 * Math.max(0, (at - n.t) / n.d));
    expect(fixFor(ns, l.t, l.m, half)?.fix).toBe('flat');
  });
  it('a voice flat all through, not sagging, is flat, not drifting', () => {
    const ns = run(4, 2);
    const l = line(ns, (n) => n.m - 0.35);
    expect(fixFor(ns, l.t, l.m, half)?.fix).toBe('flat');
  });
  it('no line when the score is unsure: too little sung (fewer than 20 readings)', () => {
    const ns = run(10, 0.6);
    const l = line(ns, (n, at) => (n === ns[0] && at >= n.t && at < n.t + 0.15 ? n.m - 0.4 : null));
    expect(fixFor(ns, l.t, l.m, half)).toBeNull();
  });
  it('no flat line when 9 in 10 notes were right already', () => {
    const ns = run(10, 0.6);
    const l = line(ns, (n) => n.m - 0.33);
    expect(fixFor(ns, l.t, l.m, { anyOctave: false, hits: 9, n: 10 })).toBeNull();
  });
  it('but drifting still speaks when every note counted as right', () => {
    const ns = run(4, 2);
    const l = line(ns, (n, at) => n.m - 0.5 * Math.max(0, (at - n.t) / n.d));
    expect(fixFor(ns, l.t, l.m, { anyOctave: false, hits: 4, n: 4 })?.fix).toBe('drift');
  });
  it('no line for a voice on the notes, or for wrong notes (more than a half step off is not "flat")', () => {
    const ns = run(10, 0.6);
    const on = line(ns, (n) => n.m + 0.02);
    expect(fixFor(ns, on.t, on.m, half)).toBeNull();
    const wrong = line(ns, (n) => n.m - 3);
    expect(fixFor(ns, wrong.t, wrong.m, half)).toBeNull();
  });
  it('one line only: the strongest wins', () => {
    const ns = run(10, 1);
    /* flat by 0.4 (twice its line) and a little late (0.4 s, just past it) */
    const l = line(ns, (n, at) => (at < n.t - SING_LAG + 0.4 ? null : n.m - 0.4));
    expect(fixFor(ns, l.t, l.m, half)?.fix).toBe('flat');
  });
  it('any octave: an octave up and flat is still flat', () => {
    expect(offsetOf(69 - 0.3, 57, true)).toBeCloseTo(-0.3);
    const ns = run(10, 0.6);
    const l = line(ns, (n) => n.m + 12 - 0.33);
    expect(fixFor(ns, l.t, l.m, { ...half, anyOctave: true })?.fix).toBe('flat');
  });
  it('every exercise it points to is in the app and scored by pitch', () => {
    for (const id of Object.values(FIX_EX)) expect(EXERCISES.some((e) => e.id === id)).toBe(true);
  });

  it('Big build 8, Part 2: on time but a little sharp (in the band) is not late; late from a note before is', () => {
    /* runs straight on, note to note, as Lip trills and Mum do */
    const ns = Array.from({ length: 12 }, (_, i) => ({ m: 57 + [0, 2, 4, 5, 7, 5, 4, 2][i % 8], t: 1 + i * 0.5, d: 0.5 }));
    /* arriving 0.09 s after the piano, the first 0.3 s at 0.6 of a half step sharp, then 0.45: inside
       Beginner's band (0.65) throughout, so every note counts; the old rule waited for 0.5 and said late */
    const sharp = line(ns, (n, at) => (at < n.t - SING_LAG + 0.09 ? null : n.m + (at < n.t - SING_LAG + 0.39 ? 0.6 : 0.45)));
    expect(fixFor(ns, sharp.t, sharp.m, { anyOctave: false, hits: 12, n: 12 })?.fix ?? null).toBe(null);
    /* still on the note before for 0.45 s after each piano note, then on it */
    const slow = line(ns, (n, at) => {
      const k = ns.indexOf(n);
      return at < n.t - SING_LAG + 0.45 && k > 0 ? ns[k - 1].m : n.m;
    });
    expect(fixFor(ns, slow.t, slow.m, half)?.fix).toBe('late');
  });
});
