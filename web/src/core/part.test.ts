import { describe, expect, it } from 'vitest';
import { fitPart, moveLine, songTimeOf } from './part';

describe('practise a part (3 Dec)', () => {
  it('the part stays inside the song and at least 2 seconds long', () => {
    expect(fitPart(10, 20, 200, 'start')).toEqual({ start: 10, end: 20 });
    expect(fitPart(25, 20, 200, 'start')).toEqual({ start: 25, end: 27 });
    expect(fitPart(10, 5, 200, 'end')).toEqual({ start: 3, end: 5 });
    expect(fitPart(-3, 500, 200, 'end')).toEqual({ start: 0, end: 200 });
    expect(fitPart(199, 200, 200, 'start')).toEqual({ start: 198, end: 200 });
  });
  it('a moment of the slowed part is found in the song', () => {
    expect(songTimeOf(0, 30, 0.5)).toBe(30);
    expect(songTimeOf(4, 30, 0.5)).toBe(32);
    expect(songTimeOf(4, 30, 1)).toBe(34);
  });
  it('the note map moves with the key; silence stays silence', () => {
    const m = Float32Array.from([60, NaN, 62]);
    const up = moveLine(m, 2);
    expect(up[0]).toBe(62);
    expect(Number.isNaN(up[1])).toBe(true);
    expect(up[2]).toBe(64);
    expect(moveLine(m, 0)).toBe(m);
  });
});
