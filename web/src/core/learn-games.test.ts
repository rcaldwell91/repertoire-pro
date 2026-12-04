import { describe, expect, it } from 'vitest';
import { listenQuestion, listenRound, LISTEN_ROUND, MAJ, OFF_CENTS, OPTIONS } from './learn-games';
import type { Listen } from './lessons';

/* the Learn tab's listening checks (Robert, 3 Dec, Part C) */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
const KINDS: Listen[] = ['highlow', 'sharpflat', 'contour', 'majorminor', 'wrongnote', 'steps'];

describe('listening checks', () => {
  it('every question\'s answer is one of its options, and it plays notes', () => {
    const r = seeded(7);
    for (const k of KINDS) for (let i = 0; i < 200; i++) {
      const q = listenQuestion(k, r);
      expect(q.options).toBe(OPTIONS[k]);
      expect(q.answer >= 0 && q.answer < q.options.length, k).toBe(true);
      expect(q.notes.length, k).toBeGreaterThanOrEqual(2);
      expect(q.why.length).toBeGreaterThan(5);
    }
  });

  it('starts every question on a white note (the old app\'s easy rounds)', () => {
    const r = seeded(21);
    for (const k of KINDS) for (let i = 0; i < 200; i++) {
      const q = listenQuestion(k, r);
      /* the note it is built on: the first, or the lowest of a phrase that comes down */
      const home = k === 'contour' ? Math.min(...q.notes.map((n) => n.m)) : q.notes[0].m;
      expect([0, 2, 4, 5, 7, 9, 11], k).toContain(home % 12);
    }
  });

  it('a round is five questions', () => {
    expect(listenRound('highlow', seeded(1))).toHaveLength(LISTEN_ROUND);
    expect(LISTEN_ROUND).toBe(5);
  });

  it('high or low: the answer is the second note\'s direction', () => {
    const r = seeded(3);
    for (let i = 0; i < 200; i++) {
      const q = listenQuestion('highlow', r);
      expect(q.notes[1].m > q.notes[0].m ? 0 : 1).toBe(q.answer);
      expect(q.notes[1].m).not.toBe(q.notes[0].m);
    }
  });

  it('sharp, flat or on: the same note, OFF_CENTS off or not at all, and every answer comes up', () => {
    const r = seeded(5);
    const seen = new Set<number>();
    for (let i = 0; i < 300; i++) {
      const q = listenQuestion('sharpflat', r);
      expect(q.notes[1].m).toBe(q.notes[0].m);
      expect(q.notes[1].cents).toBe([-OFF_CENTS, 0, OFF_CENTS][q.answer]);
      seen.add(q.answer);
    }
    expect([...seen].sort()).toEqual([0, 1, 2]);
  });

  it('major or minor: the chord\'s third is 4 or 3 half steps up', () => {
    const r = seeded(9);
    for (let i = 0; i < 200; i++) {
      const q = listenQuestion('majorminor', r);
      expect(q.notes[1].m - q.notes[0].m).toBe(q.answer === 0 ? 4 : 3);
      expect(q.notes[2].m - q.notes[0].m).toBe(7);
    }
  });

  it('spot the wrong note: one note of the major scale moved off the scale, never onto another of its notes', () => {
    const r = seeded(11);
    for (let i = 0; i < 300; i++) {
      const q = listenQuestion('wrongnote', r);
      const root = q.notes[0].m;
      const off = q.notes.map((n, k) => n.m - root - MAJ[k]);
      expect(off.filter((x) => x !== 0)).toHaveLength(1);
      const k = off.findIndex((x) => x !== 0);
      expect(k - 1).toBe(q.answer);
      expect(MAJ.includes(((q.notes[k].m - root) % 12 + 12) % 12)).toBe(false);
    }
  });

  it('half or whole: one or two half steps', () => {
    const r = seeded(13);
    for (let i = 0; i < 200; i++) {
      const q = listenQuestion('steps', r);
      expect(q.notes[1].m - q.notes[0].m).toBe(q.answer === 0 ? 1 : 2);
    }
  });

  it('the shape of a phrase: up, down, or up and back', () => {
    const r = seeded(17);
    for (let i = 0; i < 200; i++) {
      const q = listenQuestion('contour', r);
      const [a, b, c] = q.notes.map((n) => n.m);
      const shape = b > a && c > b ? 0 : b < a && c < b ? 1 : 2;
      expect(shape).toBe(q.answer);
    }
  });
});
