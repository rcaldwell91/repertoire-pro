import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { groupLines, suggestParts, tuneDistance } from './sections';

const HOP = 0.05;
/* a song made of sections, each four lines of 3 s with 0.6 s between lines, and 4 s of music between sections */
function song(sections: ReadonlyArray<readonly number[]>): { m: Float32Array; total: number } {
  const frames: number[] = [];
  const rest = (s: number) => { for (let i = 0; i < Math.round(s / HOP); i++) frames.push(NaN); };
  rest(3);
  for (const tune of sections) {
    for (let line = 0; line < 4; line++) {
      for (let i = 0; i < Math.round(3 / HOP); i++) frames.push(tune[(line * 4 + Math.floor(i / 15)) % tune.length]);
      if (line < 3) rest(0.6);
    }
    rest(4);
  }
  return { m: Float32Array.from(frames), total: frames.length * HOP };
}
const VERSE = [57, 59, 60, 62, 60, 59, 57, 55, 57, 59, 60, 57, 55, 57, 59, 57];
const CHORUS = [64, 67, 69, 67, 64, 62, 64, 67, 69, 71, 69, 67, 64, 62, 60, 62];
const BRIDGE = [60, 60, 65, 65, 64, 64, 62, 62, 70, 70, 69, 69, 67, 67, 65, 65];
const names = (m: Float32Array, total: number) => suggestParts(m, HOP, total).map((p) => p.name);

describe('song parts, suggested from the sung line (Build 16)', () => {
  it('verse, chorus, verse, chorus, bridge, chorus', () => {
    const s = song([VERSE, CHORUS, VERSE, CHORUS, BRIDGE, CHORUS]);
    expect(names(s.m, s.total)).toEqual(['Verse 1', 'Chorus', 'Verse 2', 'Chorus', 'Bridge', 'Final chorus']);
  });
  it('a chorus sung in another key is still the chorus', () => {
    const up = CHORUS.map((n) => n + 2);
    const s = song([VERSE, CHORUS, VERSE, up]);
    expect(names(s.m, s.total)).toEqual(['Verse 1', 'Chorus', 'Verse 2', 'Final chorus']);
  });
  it('each part starts before its first note and ends after its last, in order, never overlapping', () => {
    const s = song([VERSE, CHORUS, VERSE, CHORUS]);
    const p = suggestParts(s.m, HOP, s.total);
    expect(p[0].start).toBeLessThanOrEqual(3);
    for (let i = 1; i < p.length; i++) expect(p[i].start).toBeGreaterThanOrEqual(p[i - 1].end);
    expect(p.at(-1)!.end).toBeLessThanOrEqual(s.total);
  });
  it('nothing repeated: the parts are numbered', () => {
    const s = song([VERSE, CHORUS, BRIDGE]);
    expect(names(s.m, s.total)).toEqual(['Part 1', 'Part 2', 'Part 3']);
  });
  it('no singing: no parts', () => {
    expect(suggestParts(new Float32Array(400).fill(NaN), HOP, 20)).toEqual([]);
  });
  it('a short section joins the one before', () => {
    /* lines 0.5 s apart; 4 s of music before a 2 s section, and after it */
    const g = groupLines([{ start: 0, end: 4 }, { start: 4.5, end: 9 }, { start: 9.5, end: 13 }, { start: 17, end: 19 },
      { start: 23, end: 27 }, { start: 27.5, end: 31 }, { start: 31.5, end: 35 }]);
    expect(g).toEqual([{ start: 0, end: 19 }, { start: 23, end: 35 }]);
  });
  it('an octave apart is the same tune', () => {
    expect(tuneDistance([0, 2, 4], [12, 14, -8])).toBe(0);
  });
});

describe('song parts on a line read from real singing (Build 16 measurement)', () => {
  /* the app's own reading of a song made of real sung voices: A, B, A, B, C, B (see the file's "about") */
  it('the B section, sung three times, is the chorus; the song reads verse, chorus, verse, chorus, bridge, final chorus', () => {
    const d = JSON.parse(readFileSync(new URL('../../tests/data/sections-built.json', import.meta.url), 'utf8')) as { hop: number; total: number; m: Array<number | null> };
    const m = Float32Array.from(d.m, (v) => (v == null ? NaN : v));
    const p = suggestParts(m, d.hop, d.total);
    expect(p.map((x) => x.name)).toEqual(['Verse 1', 'Chorus', 'Verse 2', 'Chorus', 'Bridge', 'Final chorus']);
    /* every true edge within 8 s of a suggested one (measured: 6 of 12 within 2 s) */
    const edges = p.flatMap((x) => [x.start, x.end]);
    for (const e of [0, 30, 32, 62, 64, 94, 96, 126, 128, 148, 150, 180]) expect(Math.min(...edges.map((x) => Math.abs(x - e)))).toBeLessThanOrEqual(8);
  });
});
