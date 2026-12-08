import { describe, expect, it } from 'vitest';
import { copy } from './copy';
import { EXERCISES } from './exercises';

/* Big build 9, Part 3: the screen cuts (Robert, yes to all eight). */
describe('the screen cuts', () => {
  it('every exercise goal line is at most 8 words', () => {
    const long = EXERCISES.map((e) => [e.id, copy.ex[e.id].goal] as const).filter(([, g]) => g.split(/\s+/).length > 8);
    expect(long).toEqual([]);
  });
  it('a Train row tag is the level text, then Quiet: no "Levels", no what-it-measures', () => {
    expect(copy.train.tagLine).toBe('{level}');
    expect(copy.train.tagLineQuiet).toBe('{level} · Quiet');
    expect(copy.train.levelSpan).toBe('{from} to {to}');
  });
});
