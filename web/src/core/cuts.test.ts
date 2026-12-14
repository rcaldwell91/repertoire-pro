import { describe, expect, it } from 'vitest';
import { copy } from './copy';
import { EXERCISES } from './exercises';

/* Big build 9, Part 3: the screen cuts (Robert, yes to all eight). */
describe('the screen cuts', () => {
  it('every exercise goal line is at most 8 words', () => {
    const long = EXERCISES.map((e) => [e.id, copy.ex[e.id].goal] as const).filter(([, g]) => g.split(/\s+/).length > 8);
    expect(long).toEqual([]);
  });
  it('a Train row tag is only Quiet (Build 16: no difficulty line, no what-it-measures)', () => {
    expect(copy.train.quietMark).toBe('Quiet');
    expect('tagLine' in copy.train).toBe(false);
    expect('tagLineQuiet' in copy.train).toBe(false);
  });
});
