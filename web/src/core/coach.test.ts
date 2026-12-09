import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { adapt, buildSession, coachTable, COACH_TUNING, GENTLE, type CoachIn, type CoachStep } from './coach';
import { exercise } from './exercises';
import { exerciseOpen, opensExercises } from './levels';
import { BELT, BIG } from './program-tuning';

/* Coach me (Big build 8, Part 4): each rule in docs/coach.md, checked. */
const range = { lo: 48, hi: 67 };
/* the lock rules, switched on (they are off in the app: core/settings LOCKS_ON) */
const openAt = (lv: number) => (id: string, d: 1 | 2 | 3) => exerciseOpen(id, d, lv as 1, undefined, false, true);
const base = (over: Partial<CoachIn> = {}): CoachIn => ({
  mins: 20, feel: 'good', range, open: openAt(1), lessonOpen: () => true,
  pool: opensExercises(1).map((s) => s.ex).filter((id, i, a) => a.indexOf(id) === i), recent: [], ...over,
});
const exs = (q: CoachStep[]) => q.filter((s): s is Extract<CoachStep, { kind: 'ex' }> => s.kind === 'ex');

describe('Coach me rules (Big build 8, Part 4)', () => {
  it('the doc holds the rules table as the app has it', () => {
    const doc = readFileSync(new URL('../../docs/coach.md', import.meta.url), 'utf8');
    const a = doc.indexOf('<!-- rules -->'), b = doc.indexOf('<!-- /rules -->');
    expect(doc.slice(a + 14, b).trim()).toBe(coachTable().trim());
  });

  it('a warm-up always first: one in 10 minutes, two in 20 or 30', () => {
    for (const mins of [10, 20, 30] as const) {
      const q = buildSession(base({ mins }));
      const warm = exs(q).filter((s) => s.role === 'warmup');
      expect(q[0].kind === 'ex' && q[0].role).toBe('warmup');
      expect(warm.length).toBe(mins === 10 ? 1 : 2);
    }
  });

  it('never a locked step, at every level', () => {
    for (const lv of [1, 2, 5, 9, 16]) {
      const open = openAt(lv);
      for (const s of exs(buildSession(base({ open, pool: ['mum', 'vibrato', 'chrom', 'match', 'octleap', 'nay'] })))) expect(open(s.ex, s.difficulty), `${lv} ${s.ex}`).toBe(true);
    }
  });

  it('a program under way: its focus, in order; no program: weakest recent first', () => {
    const p = buildSession(base({ open: openAt(16), program: [{ id: 'staccato', level: 1 }, { id: 'mum', level: 1 }] }));
    expect(exs(p).filter((s) => s.role === 'focus').map((s) => s.ex).slice(0, 2)).toEqual(['staccato', 'mum']);
    const w = buildSession(base({ open: openAt(16), pool: ['mum', 'gee', 'staccato'], recent: [{ app_ex_id: 'mum', pct: 95 }, { app_ex_id: 'gee', pct: 20 }, { app_ex_id: 'staccato', pct: 70 }] }));
    expect(exs(w).filter((s) => s.role === 'focus')[0].ex).toBe('gee');
  });

  it('sore: gentle only, 10 minutes at most; tired: quiet only, no big leaps or belting', () => {
    const sore = buildSession(base({ mins: 30, feel: 'sore', pool: ['mum', 'octleap', 'nay'] }));
    expect(exs(sore).every((s) => (GENTLE as readonly string[]).includes(s.ex))).toBe(true);
    expect(sore.some((s) => s.kind !== 'ex')).toBe(false);
    const tired = buildSession(base({ feel: 'tired', open: openAt(16), pool: ['mum', 'octleap', 'nay', 'gee', 'match'] }));
    for (const s of exs(tired)) {
      expect(exercise(s.ex)?.quiet, s.ex).toBe(true);
      expect(BIG.includes(s.ex) || BELT.includes(s.ex)).toBe(false);
    }
  });

  it("after a bad check-in yesterday: each focus one difficulty easier", () => {
    const q = buildSession(base({ open: openAt(16), program: [{ id: 'mum', level: 3 }], easedYesterday: true }));
    expect(exs(q).find((s) => s.ex === 'mum')?.difficulty).toBe(2);
  });

  it('after a take: under 60% easier or again, two tries then on; 60-84% next; 85% up if open; not scored: offered again', () => {
    const open = openAt(16);
    const q: CoachStep[] = [{ kind: 'ex', ex: 'mum', difficulty: 2, role: 'focus' }, { kind: 'ex', ex: 'gee', difficulty: 1, role: 'focus' }];
    const low = adapt(q, 0, 40, open);
    expect(low.said).toBe('easier');
    expect(low.queue[1]).toMatchObject({ ex: 'mum', difficulty: 1, tries: 2 });
    expect(adapt(low.queue, 1, 40, open).said).toBe('next');
    expect(adapt(q, 0, 70, open)).toMatchObject({ next: 1, said: 'next' });
    const high = adapt(q, 0, 90, open);
    expect(high.said).toBe('harder');
    expect(high.queue[1]).toMatchObject({ ex: 'mum', difficulty: 3 });
    expect(adapt(q, 0, 90, openAt(1)).said).toBe('next');
    expect(adapt(q, 0, null, open)).toMatchObject({ next: 0, said: 'again' });
    expect(COACH_TUNING.struggle).toBe(60);
  });

  it('a lesson and a song line only in longer sessions; length follows the time picked', () => {
    const short = buildSession(base({ mins: 10, lesson: 'onset', hasSong: true }));
    expect(short.some((s) => s.kind === 'lesson' || s.kind === 'part')).toBe(false);
    const long = buildSession(base({ mins: 30, lesson: 'onset', hasSong: true }));
    expect(long.at(-1)?.kind).toBe('part');
    expect(long.some((s) => s.kind === 'lesson')).toBe(true);
    expect(exs(buildSession(base({ mins: 30 }))).length).toBeGreaterThanOrEqual(exs(buildSession(base({ mins: 10 }))).length);
  });
});
