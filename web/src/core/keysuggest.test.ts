import { describe, expect, it } from 'vitest';
import { songSpan, suggestKey } from './keysuggest';

/* Big build 8, Part 7: suggest a key only when both the range and the song's notes are known well enough. */
const line = (notes: number[], secsEach = 1, hop = 0.05) => Float32Array.from(notes.flatMap((m) => Array(Math.round(secsEach / hop)).fill(m)));

describe('suggest a key (Big build 8, Part 7)', () => {
  it('the smallest move into the range; down first when tied', () => {
    const span = songSpan(line([60, 62, 64, 67, 69, 72], 5), 0.05, false);
    expect(span).toEqual({ lo: 60, hi: 72 });
    expect(suggestKey(span, { lo: 55, hi: 68 }, 6)).toBe(-4);
    expect(suggestKey(span, { lo: 62, hi: 75 }, 6)).toBe(2);
    expect(suggestKey({ lo: 60, hi: 70 }, { lo: 59, hi: 71 }, 6)).toBe(null);
  });
  it('nothing when the song is still being read, has too little singing, or nothing within the limit fits', () => {
    expect(songSpan(line([60, 70], 30), 0.05, true)).toBe(null);
    expect(songSpan(line([60, 70], 5), 0.05, false)).toBe(null);
    expect(suggestKey({ lo: 40, hi: 80 }, { lo: 50, hi: 70 }, 6)).toBe(null);
    expect(suggestKey({ lo: 60, hi: 70 }, null, 6)).toBe(null);
    expect(suggestKey({ lo: 80, hi: 84 }, { lo: 50, hi: 62 }, 6)).toBe(null);
  });
  it('a stray note does not count', () => {
    const notes = [...Array(40).fill(62), 90];
    expect(songSpan(line(notes, 1), 0.05, false)?.hi).toBe(62);
  });
});
