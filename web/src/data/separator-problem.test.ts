import { describe, expect, it } from 'vitest';
import { problemFor } from './separator';
import { songLine } from '../core/song';
import { copy } from '../core/copy';

/* 3 Dec: the separator's per-person daily limit (a setting, off as shipped)
   is told plainly, and never as "the server is busy, try again soon". */
describe('separator refusals', () => {
  it('one at a time and the daily limit are told apart', () => {
    expect(problemFor(429, 'one at a time')).toBe('one-at-a-time');
    expect(problemFor(429, 'daily limit')).toBe('today');
    expect(problemFor(503, 'busy')).toBe('busy');
  });
  /* 3 Dec this had no Try again (my design, not Robert's): a song refused once was then never offered
     a split again. Big build 7: Try again, so it is split another day. */
  it('the daily limit says come back tomorrow, with Try again for another day', () => {
    const line = songLine({ state: 'problem', full: false, first30: false, problem: 'today' }, null);
    expect(line).toEqual({ text: copy.song.today, action: 'try-again' });
  });
});
