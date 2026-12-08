import { describe, expect, it } from 'vitest';
import { challengeDays, challengeFor, mondayOf, recordOf } from './challenge';
import { copy } from './copy';

/* Big build 8, Part 5: records and the weekly challenge (drafts). */
const at = (day: string) => day + 'T12:00:00';
const all = () => true;

describe('records and the weekly challenge (Big build 8, Part 5)', () => {
  it('a record is per exercise and difficulty, never mixed, from scored takes only', () => {
    const rows = [{ app_ex_id: 'mum', level: 1, pct: 90 }, { app_ex_id: 'mum', level: 2, pct: 70 }, { app_ex_id: 'mum', level: 2, pct: null }, { app_ex_id: 'gee', level: 2, pct: 99 }];
    expect(recordOf(rows, 'mum', 2)).toBe(70);
    expect(recordOf(rows, 'mum', 1)).toBe(90);
    expect(recordOf(rows, 'mum', 3)).toBe(null);
  });

  it("the challenge: the weakest area's weakest exercise, from the weeks before; steady all week", () => {
    const rows = [
      { app_ex_id: 'mum', created_at: at('2026-11-30'), level: 1 as const, pct: 90 },
      { app_ex_id: 'gee', created_at: at('2026-12-01'), level: 1 as const, pct: 85 },
      { app_ex_id: 'match', created_at: at('2026-12-02'), level: 2 as const, pct: 40 },
      { app_ex_id: 'holdnote', created_at: at('2026-12-03'), level: 1 as const, pct: 60 },
      { app_ex_id: 'match', created_at: at('2026-12-04'), level: 2 as const, pct: 50 },
    ];
    const c = challengeFor(rows, '2026-12-09', all);
    expect(c).toMatchObject({ ex: 'match', level: 2, sub: 'Pitch', from: '2026-12-07' });
    /* a take this week doesn't move it */
    expect(challengeFor([...rows, { app_ex_id: 'gee', created_at: at('2026-12-08'), level: 1 as const, pct: 5 }], '2026-12-09', all)?.ex).toBe('match');
    /* never a locked one */
    expect(challengeFor(rows, '2026-12-09', (id) => id !== 'match')?.ex).toBe('holdnote');
    expect(challengeDays([...rows, { app_ex_id: 'match', created_at: at('2026-12-08'), level: 2 as const, pct: 10 }, { app_ex_id: 'match', created_at: at('2026-12-08'), level: 2 as const, pct: 10 }], c!)).toBe(1);
  });

  it('too little to go on: no challenge; Monday is the week start', () => {
    expect(challengeFor([], '2026-12-09', all)).toBe(null);
    expect(mondayOf('2026-12-13')).toBe('2026-12-07');
    expect(mondayOf('2026-12-07')).toBe('2026-12-07');
  });

  it('no words of rankings, coins or praise for a missed week', () => {
    const words = JSON.stringify([copy.challenge, copy.records]).toLowerCase();
    for (const w of ['rank', 'leader', 'coin', 'missed', 'streak', 'confetti']) expect(words).not.toContain(w);
  });
});
