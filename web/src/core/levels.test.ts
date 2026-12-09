import { LOCKS_ON } from './settings';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BINS } from './bins';
import { copy } from './copy';
import { EXERCISES } from './exercises';
import { LESSONS } from './lessons';
import {
  ALL_LEVELS, BAND_EXERCISES, checkFor, checkPassed, CHECK_PASS, difficultiesOf, exerciseOpen, JUDGED, ladderMarkdown, LESSON_LEVEL, lessonOpen, LEVEL_NAMES,
  levelFrom, NEVER_LOCKED_EX, opensAt, PAID_PLAN_OPENS_ALL, placementFor, SKILL, type SingerLevel,
} from './levels';
import { onlyOpen, planFor, PROGRAMS } from './programs';

/* Big build 8, Part 3: singer levels (all drafts). */
const exName = (id: string) => (copy.ex as Record<string, { name: string }>)[id].name;

describe('singer levels (Big build 8, Part 3)', () => {
  it('sixteen: Beginner, Intermediate, Advanced, Expert, 1 to 4; the names in levels.json, one place', () => {
    expect(LEVEL_NAMES).toHaveLength(16);
    expect(LEVEL_NAMES[0]).toBe('Beginner 1');
    expect(LEVEL_NAMES[15]).toBe('Expert 4');
    const file = JSON.parse(readFileSync(new URL('../../public/levels.json', import.meta.url), 'utf8')) as { names: string[] };
    expect(file.names).toEqual(LEVEL_NAMES);
    expect(Object.keys(SKILL)).toHaveLength(16);
  });

  it('never locked: all 14 warm-ups at every difficulty, the range test, every Voice care lesson', () => {
    const warm = Object.keys(BINS).filter((id) => BINS[id].bin === 'Warm-ups');
    expect(warm).toHaveLength(14);
    for (const id of [...warm, 'rangecheck']) {
      expect(NEVER_LOCKED_EX.has(id)).toBe(true);
      for (const d of difficultiesOf(EXERCISES.find((e) => e.id === id)!)) expect(exerciseOpen(id, d, 1)).toBe(true);
    }
    for (const l of LESSONS.filter((x) => x.area === 'care')) expect(lessonOpen(l, 1)).toBe(true);
  });

  it("every exercise is in Robert's draft bands or never locked, once", () => {
    const placed = [...NEVER_LOCKED_EX, ...Object.values(BAND_EXERCISES).flatMap(([a, b]) => [...a, ...b])];
    expect(new Set(placed).size).toBe(placed.length);
    expect([...placed].sort()).toEqual(EXERCISES.map((e) => e.id).sort());
    expect(BAND_EXERCISES.beginner.flat()).toEqual(expect.arrayContaining(['hiss', 'farinelli', 'pulses', 'sustain', 'vfe', 'mum', 'gee', 'staccato', 'match', 'holdnote']));
    expect(BAND_EXERCISES.expert.flat()).toEqual(expect.arrayContaining(['vibrato', 'nay', 'arp19']));
  });

  it('every lesson is placed; harder difficulties open later; a level opens its own', () => {
    for (const l of LESSONS.filter((x) => x.area !== 'care')) expect(LESSON_LEVEL[l.id], l.id).toBeGreaterThanOrEqual(1);
    for (const e of EXERCISES) {
      const ds = difficultiesOf(e);
      for (let i = 1; i < ds.length; i++) expect(opensAt(e.id, ds[i])).toBeGreaterThanOrEqual(opensAt(e.id, ds[i - 1]));
    }
    expect(opensAt('mum', 1)).toBe(1);
    expect(opensAt('match', 1)).toBe(2);
    expect(opensAt('mum', 3)).toBe(4);
    expect(opensAt('vibrato', 3)).toBe(14);
  });

  it('nothing lost: what a singer already has a result for stays open, whatever their level', () => {
    const kept = { ex: new Map([['vibrato', new Set([3])]]), lessons: new Set(['nashville']) };
    expect(exerciseOpen('vibrato', 3, 1, undefined, false, true)).toBe(false);
    expect(exerciseOpen('vibrato', 3, 1, kept, false, true)).toBe(true);
    expect(lessonOpen(LESSONS.find((l) => l.id === 'nashville')!, 1, kept, false, true)).toBe(true);
  });

  it('the paid plan way in is one setting, switched off', () => {
    expect(PAID_PLAN_OPENS_ALL).toBe(false);
    expect(exerciseOpen('vibrato', 3, 1, undefined, true, true)).toBe(false);
  });

  it('LOCKS_ON is one setting, switched off: with it off nothing is locked for anyone, with it on the lock rules stand', () => {
    expect(LOCKS_ON).toBe(false);
    /* off: every exercise at every difficulty and every lesson is open at Beginner 1 */
    for (const e of EXERCISES) for (const d of difficultiesOf(e)) expect(exerciseOpen(e.id, d, 1), `${e.id} ${d}`).toBe(true);
    for (const l of LESSONS) expect(lessonOpen(l, 1), l.id).toBe(true);
    /* on: today's rules, exactly */
    expect(exerciseOpen('vibrato', 3, 1, undefined, false, true)).toBe(false);
    expect(exerciseOpen('mum', 1, 1, undefined, false, true)).toBe(true);
    expect(lessonOpen(LESSONS.find((l) => l.id === 'nashville')!, 1, undefined, false, true)).toBe(false);
  });

  it('with nothing locked, a program and Coach me plan keep every item they would have had', () => {
    const open = (id: string, d: 1 | 2 | 3) => exerciseOpen(id, d, 1);
    expect(onlyOpen([{ kind: 'ex', role: 'focus', id: 'mum', level: 3, mins: 2, key: 'k' }], { open })).toEqual([{ kind: 'ex', role: 'focus', id: 'mum', level: 3, mins: 2, key: 'k' }]);
  });

  it('a level is the highest check passed; with none, Beginner 1', () => {
    expect(levelFrom([])).toBe(1);
    expect(levelFrom([5, 2, 99])).toBe(5);
  });

  it("a check uses only exercises Part 2 judged accurate enough, at those difficulties", () => {
    for (const n of ALL_LEVELS) {
      const c = checkFor(n);
      for (const s of c?.takes ?? []) expect(JUDGED[s.ex]?.includes(s.difficulty), `${n}: ${s.ex} ${s.difficulty}`).toBe(true);
    }
    /* and none from an exercise not judged, even when it is the level's */
    const c = checkFor(3, { mum: [1] });
    expect(c?.takes ?? []).toEqual([]);
  });

  it('a check passes only on every take at the pass mark and the lesson all right; an unscored take is not a fail, it waits', () => {
    const c = { to: 2 as SingerLevel, takes: [{ ex: 'mum', difficulty: 1 as const }], lesson: 'onset' };
    const pass = CHECK_PASS * 100;
    expect(checkPassed(c, [{ ex: 'mum', pct: pass }], true)).toBe(true);
    expect(checkPassed(c, [{ ex: 'mum', pct: pass - 1 }], true)).toBe(false);
    expect(checkPassed(c, [{ ex: 'mum', pct: null }], true)).toBe(false);
    expect(checkPassed(c, [{ ex: 'mum', pct: pass }], false)).toBe(false);
  });

  it('placement is offered to anyone who did not answer Beginner', () => {
    expect(placementFor(1)).toBe(null);
    expect(placementFor(2)).toBe(5);
    expect(placementFor(3)).toBe(9);
  });

  it('a program never holds a locked item and is never empty, at Beginner 1, every day of every preset', () => {
    const open = (id: string, d: 1 | 2 | 3) => exerciseOpen(id, d, 1, undefined, false, true);
    const lessonOk = (id: string) => lessonOpen(LESSONS.find((l) => l.id === id) ?? { id, area: 'care' }, 1, undefined, false, true);
    const sameGroup = (id: string) => Object.keys(BINS).filter((k) => BINS[k].sub === BINS[id]?.sub);
    for (const p of PROGRAMS) {
      for (let d = 0; d < p.days; d++) {
        const plan = planFor(p, d, { open, lessonOpen: lessonOk, sameGroup });
        for (const x of plan.parts) {
          if (x.kind === 'ex') expect(open(x.id, x.level), `${p.id} day ${d + 1}: ${x.id} ${x.level}`).toBe(true);
          if (x.kind === 'lesson') expect(lessonOk(x.id)).toBe(true);
        }
        expect(plan.parts.filter((x) => x.kind === 'ex').length, `${p.id} day ${d + 1}`).toBeGreaterThan(0);
      }
    }
    /* with nothing open beyond the start, a locked item steps down or swaps, never stays */
    expect(onlyOpen([{ kind: 'ex', role: 'focus', id: 'mum', level: 3, mins: 2, key: 'k' }], { open })).toEqual([{ kind: 'ex', role: 'focus', id: 'mum', level: 1, mins: 2, key: 'k' }]);
  });

  it('web/docs/levels.md holds the ladder as the app has it', () => {
    const doc = readFileSync(new URL('../../docs/levels.md', import.meta.url), 'utf8');
    const want = ladderMarkdown(LEVEL_NAMES, exName);
    const from = doc.indexOf('<!-- ladder -->'), to = doc.indexOf('<!-- /ladder -->');
    expect(from).toBeGreaterThan(0);
    expect(doc.slice(from + '<!-- ladder -->'.length, to).trim()).toBe(want.trim());
  });
});
