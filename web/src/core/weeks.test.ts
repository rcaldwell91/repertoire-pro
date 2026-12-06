import { describe, expect, it } from 'vitest';
import { WEEK_TUNING } from './program-tuning';
import {
  addDays, averageByMonth, daysAWeekByMonth, feelByMonth, hardWeek, longestByMonth, monthsTo, pitchByMonth, rangeByMonth, rangeRetestDue,
  showedUpIn, weekSpan, weeksDone, winsOf, wrapUpDue, wrapUpOffered, type By, type Row,
} from './weeks';

/* the weekly wrap-up and the monthly page (Robert, Big build 4, Parts 2 and 3) */
const at = (day: string, h = 12) => new Date(`${day}T${String(h).padStart(2, '0')}:00:00`).toISOString();
const r = (id: string, day: string, x: Partial<Row> = {}): Row => ({ app_ex_id: id, created_at: at(day), ...x });
const byOf = (id: string): By => (id === 'hiss' ? 'seconds' : id === 'posture' || id.startsWith('lesson-') || id === 'program-day' ? null : 'pct');
const isEx = (id: string) => !id.startsWith('lesson-') && id !== 'program-day';

describe('weeks', () => {
  it('the wrap-up card only after a week with at least one practice day (Build 6, the no-guilt rule)', () => {
    const due = wrapUpDue('2026-12-01', '2026-12-08', []);
    expect(wrapUpOffered(due, [])).toBeNull();
    expect(wrapUpOffered(due, [r('match', '2026-11-30'), r('match', '2026-12-08')])).toBeNull();
    expect(wrapUpOffered(due, [r('match', '2026-12-07')])).toEqual(due);
    expect(wrapUpOffered(null, [r('match', '2026-12-07')])).toBeNull();
  });
  it('a week is 7 days from the first day; its wrap-up is offered once it is over, until opened or put off', () => {
    expect(weeksDone('2026-12-01', '2026-12-07')).toBe(0);
    expect(weeksDone('2026-12-01', '2026-12-08')).toBe(1);
    expect(weekSpan('2026-12-01', 2)).toEqual({ n: 2, from: '2026-12-08', to: '2026-12-14' });
    expect(wrapUpDue('2026-12-01', '2026-12-07', [])).toBeNull();
    expect(wrapUpDue('2026-12-01', '2026-12-08', [])).toEqual({ n: 1, from: '2026-12-01', to: '2026-12-07' });
    expect(wrapUpDue('2026-12-01', '2026-12-10', ['2026-12-01'])).toBeNull();
    expect(wrapUpDue('2026-12-01', '2026-12-15', ['2026-12-01'])).toEqual({ n: 2, from: '2026-12-08', to: '2026-12-14' });
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });

  it('wins: a personal best at the same exercise and level; another level is not compared', () => {
    const w = weekSpan('2026-12-01', 2);
    const rows = [
      r('match', '2026-12-02', { level: 1, pct: 70 }), r('match', '2026-12-09', { level: 1, pct: 80 }),
      /* a higher score at another level is not a best at this one */
      r('match', '2026-12-03', { level: 2, pct: 95 }), r('match', '2026-12-10', { level: 2, pct: 60 }),
      r('hiss', '2026-12-02', { seconds: 20 }), r('hiss', '2026-12-11', { seconds: 24.5 }),
      r('posture', '2026-12-09'),
    ];
    const wins = winsOf(rows, w, byOf);
    expect(wins).toEqual([
      { id: 'hiss', level: null, by: 'seconds', kind: 'best', was: 20, now: 24.5 },
      { id: 'match', level: 1, by: 'pct', kind: 'best', was: 70, now: 80 },
    ]);
  });

  it('wins: better than last week, on average, with enough sessions in each', () => {
    const w = weekSpan('2026-12-01', 2);
    const rows = [
      r('mum', '2026-12-01', { level: 1, pct: 90 }), r('mum', '2026-12-02', { level: 1, pct: 50 }), r('mum', '2026-12-03', { level: 1, pct: 50 }),
      r('mum', '2026-12-09', { level: 1, pct: 80 }), r('mum', '2026-12-10', { level: 1, pct: 70 }),
    ];
    expect(winsOf(rows, w, byOf)).toEqual([{ id: 'mum', level: 1, by: 'pct', kind: 'better', was: 63, now: 75 }]);
    /* one session this week is not enough to say */
    expect(winsOf(rows.slice(0, 4), w, byOf)).toEqual([]);
  });

  it('showing up: days against the plan, the rest counted as rest; exercises, lessons, whole plan days', () => {
    const w = weekSpan('2026-12-01', 1);
    const rows = [
      r('match', '2026-12-01', { pct: 50 }), r('mum', '2026-12-01', { pct: 60 }), r('program-day', '2026-12-01'),
      r('lesson-notenames', '2026-12-03', { pct: 100 }), r('lesson-notenames', '2026-12-04', { pct: 100 }), r('hiss', '2026-12-04', { seconds: 9 }),
      r('match', '2026-12-08', { pct: 50 }),
    ];
    expect(showedUpIn(rows, w, 7, isEx)).toEqual({ practiced: 3, planned: 7, rest: 4, exercises: 3, lessons: 1, planDays: 1 });
    expect(showedUpIn(rows, w, null, isEx).rest).toBe(4);
    expect(showedUpIn([], w, 5, isEx)).toEqual({ practiced: 0, planned: 5, rest: 5, exercises: 0, lessons: 0, planDays: 0 });
  });

  it('a hard week: a low rating of their own and low scores, enough of them to be sure', () => {
    const w = weekSpan('2026-12-01', 1);
    const low = [r('match', '2026-12-01', { pct: 40 }), r('match', '2026-12-02', { pct: 50 }), r('mum', '2026-12-03', { pct: 55 })];
    expect(hardWeek({ week: w.from, comfort: 2, confidence: 4 }, low, w, byOf)).toBe(true);
    expect(hardWeek({ week: w.from, comfort: 3, confidence: 3 }, low, w, byOf)).toBe(false);
    expect(hardWeek({ week: w.from, comfort: 1, confidence: 1 }, low.slice(0, WEEK_TUNING.lowScoreMin - 1), w, byOf)).toBe(false);
    expect(hardWeek({ week: w.from, comfort: 1, confidence: 1 }, low.map((x) => ({ ...x, pct: 85 })), w, byOf)).toBe(false);
    expect(hardWeek(null, low, w, byOf)).toBe(false);
  });

  it('a range retest is offered about once a month, never more', () => {
    expect(rangeRetestDue(null, null, '2026-12-04')).toBe(true);
    expect(rangeRetestDue('2026-11-20', null, '2026-12-04')).toBe(false);
    expect(rangeRetestDue('2026-11-01', null, '2026-12-04')).toBe(true);
    expect(rangeRetestDue('2026-11-01', '2026-11-30', '2026-12-04')).toBe(false);
  });
});

describe('month by month', () => {
  const months = monthsTo('2026-12-04', 3);
  it('the months, oldest first, ending with this one', () => {
    expect(months).toEqual(['2026-10', '2026-11', '2026-12']);
    expect(monthsTo('2027-01-10', 2)).toEqual(['2026-12', '2027-01']);
  });

  it('a month shows only with enough sessions behind it; each exercise and level on its own', () => {
    const rows = [
      r('match', '2026-11-02', { level: 1, pct: 60 }), r('match', '2026-11-03', { level: 1, pct: 70 }), r('match', '2026-11-05', { level: 1, pct: 80 }),
      r('match', '2026-12-01', { level: 1, pct: 90 }), r('match', '2026-12-02', { level: 1, pct: 90 }),
      r('match', '2026-11-04', { level: 2, pct: 40 }), r('match', '2026-11-06', { level: 2, pct: 40 }), r('match', '2026-11-07', { level: 2, pct: 40 }),
      r('lesson-steps', '2026-11-02', { pct: 100 }), r('practise-line', '2026-11-02', { pct: 50 }),
    ];
    expect(averageByMonth(rows.slice(0, 5), 'pct', months)).toEqual([{ month: '2026-11', value: 70, n: 3 }]);
    expect(pitchByMonth(rows, byOf, months)).toEqual([
      { id: 'match', level: 1, months: [{ month: '2026-11', value: 70, n: 3 }] },
      { id: 'match', level: 2, months: [{ month: '2026-11', value: 40, n: 3 }] },
    ]);
  });

  it('a score of 0% counts (no notes hit is a score); a hold of 0 seconds does not', () => {
    const rows = [r('match', '2026-11-02', { level: 1, pct: 0 }), r('match', '2026-11-03', { level: 1, pct: 60 }), r('match', '2026-11-04', { level: 1, pct: 90 })];
    expect(averageByMonth(rows, 'pct', months)).toEqual([{ month: '2026-11', value: 50, n: 3 }]);
    expect(longestByMonth([r('hiss', '2026-11-02', { seconds: 0 })], months)).toEqual([]);
  });

  it('breath: the longest each month; range: the last test each month', () => {
    expect(longestByMonth([r('hiss', '2026-11-02', { seconds: 12 }), r('hiss', '2026-11-20', { seconds: 15.25 }), r('hiss', '2026-12-01', { seconds: 14 })], months))
      .toEqual([{ month: '2026-11', value: 15.3, n: 2 }, { month: '2026-12', value: 14, n: 1 }]);
    expect(rangeByMonth([{ at: at('2026-11-02'), lo: 48, hi: 67 }, { at: at('2026-11-25'), lo: 47, hi: 69 }], months)).toEqual([{ month: '2026-11', lo: 47, hi: 69 }]);
  });

  it('days a week, each month: only months with a full week to count', () => {
    const days = new Set(['2026-11-02', '2026-11-03', '2026-11-10', '2026-12-01']);
    /* from 2 Nov: 29 days of November (2 a week would be 8.3); 4 days of December (too few to say) */
    expect(daysAWeekByMonth(days, '2026-11-02', '2026-12-04', months)).toEqual([{ month: '2026-11', value: 0.7, n: 3 }]);
  });

  it('comfort and confidence: the month\'s weekly ratings, averaged', () => {
    expect(feelByMonth([{ week: '2026-11-03', comfort: 2, confidence: 3 }, { week: '2026-11-10', comfort: 3, confidence: 4 }], months))
      .toEqual([{ month: '2026-11', comfort: 2.5, confidence: 3.5, n: 2 }]);
  });
});
