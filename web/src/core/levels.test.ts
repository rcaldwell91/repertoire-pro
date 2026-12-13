import { FREE_CHECK_PASS, LOCKS_ON } from './settings';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BINS } from './bins';
import { copy } from './copy';
import { EXERCISES, ROUTINES } from './exercises';
import { LESSONS } from './lessons';
import {
  ALL_LEVELS, checkFor, checkPassed, CHECK_PASS, difficultiesOf, exerciseOpen, FREE_LEVELS, freeCounts, freeExercise, freeLesson, freeRoutine, JUDGED, LADDER, ladderMarkdown,
  LESSON_LEVEL, LESSON_NEEDS, lessonOpen, LEVEL_NAMES, levelFrom, NEVER_LOCKED_EX, opensAt, PAID_PLAN_OPENS_ALL, placementFor, placementsFor, placementCheck, PLACEMENT, routineOpen, SKILL, type SingerLevel,
  bandStep,
} from './levels';
import { onlyOpen, planFor, PROGRAMS } from './programs';

/* Big build 8, Part 3: singer levels (all drafts); the ladder is Robert's of 8 Dec (Big build 10, Part 2). */
const EX_FIRST_LEVEL = (id: string) => ALL_LEVELS.find((n) => LADDER[n].exercises.includes(id));
const exName = (id: string) => (copy.ex as Record<string, { name: string }>)[id].name;

describe('singer levels (Big build 8, Part 3)', () => {
  it("sixteen, each with Robert's name (13 Dec, Build 15); the bands stay Beginner to Expert, four levels each; the names in levels.json, one place", () => {
    expect(LEVEL_NAMES).toEqual(['Breath support', 'Onset', 'Pitch accuracy', 'Diction', 'Mixed voice', 'Ear training', 'Resonance', 'Staccato and stamina',
      'Runs', 'Upper range', 'Dynamics', 'Leaps', 'Advanced runs', 'Harmony', 'Agility', 'Vibrato']);
    expect([1, 4, 5, 9, 16].map((n) => bandStep(n as SingerLevel))).toEqual(['Beginner 1', 'Beginner 4', 'Intermediate 1', 'Advanced 1', 'Expert 4']);
    /* each level's plain line, in Robert's words */
    expect(ALL_LEVELS.map((n) => LADDER[n].skill)).toEqual(['steady air, loose body', 'start a note cleanly and land on it', 'move between notes in tune', 'clear words on the notes',
      'chest to head without a crack', 'hear it, then sing it', 'open sound, even vowels', 'short notes, and lasting longer', 'short runs, clean', 'up to the top without pushing',
      'loud and soft on one note', 'wide jumps between notes', 'longer runs in other scales', 'hold your own part', 'bright, quick, exact', 'a natural, even vibrato']);
    const file = JSON.parse(readFileSync(new URL('../../public/levels.json', import.meta.url), 'utf8')) as { names: string[] };
    expect(file.names).toEqual(LEVEL_NAMES);
    expect(Object.keys(SKILL)).toHaveLength(16);
  });

  it("the ladder is Robert's (8 Dec): every id is real, placed once; everything else is never locked", () => {
    const ex = ALL_LEVELS.flatMap((n) => LADDER[n].exercises), rs = ALL_LEVELS.flatMap((n) => LADDER[n].routines), ls = ALL_LEVELS.flatMap((n) => LADDER[n].lessons);
    for (const [list, all, what] of [[ex, EXERCISES.map((e) => e.id), 'exercise'], [rs, Object.keys(ROUTINES), 'session'], [ls, LESSONS.map((l) => l.id), 'lesson']] as const) {
      expect(new Set(list).size, `${what} placed twice`).toBe(list.length);
      for (const id of list) expect(all, `${what} ${id} does not exist`).toContain(id);
    }
    expect(EXERCISES.map((e) => e.id).filter((id) => !ex.includes(id))).toEqual(['rangecheck']);
    expect(Object.keys(ROUTINES).filter((k) => !rs.includes(k)).sort()).toEqual(['daily', 'today', 'todaycool']);
    expect(LESSONS.filter((l) => !ls.includes(l.id)).every((l) => l.area === 'care')).toBe(true);
    expect(LADDER[1].skill).toBe('steady air, loose body');
    expect(LADDER[16].skill).toBe('a natural, even vibrato');
    expect(LADDER[16].exercises).toEqual(['vibrato']);
    expect(LADDER[2].routines).toEqual(['quiet']);
    expect([3, 7, 11].map((n) => LADDER[n as SingerLevel].routines.join())).toEqual(['cooldown', 'intermediate', 'advanced']);
  });

  it('never locked: the range check, the daily warm-up, every Voice care lesson (with locks on, at Beginner 1)', () => {
    expect([...NEVER_LOCKED_EX]).toEqual(['rangecheck']);
    for (const d of difficultiesOf(EXERCISES.find((e) => e.id === 'rangecheck')!)) expect(exerciseOpen('rangecheck', d, 1, undefined, false, true)).toBe(true);
    for (const k of ['daily', 'today', 'todaycool']) expect(routineOpen(k, 1, true), k).toBe(true);
    for (const l of LESSONS.filter((x) => x.area === 'care')) expect(lessonOpen(l, 1, undefined, false, true)).toBe(true);
    /* warm-ups have levels now */
    expect(opensAt('posture', 1)).toBe(1);
    expect(opensAt('hum', 1)).toBe(2);
    expect(opensAt('straw', 1)).toBe(5);
    expect(opensAt('tonguefwd', 1)).toBe(8);
  });

  it('an exercise opens at its level; its next difficulty 2 levels later, its third 4 later, capped at 16; Lip trills are the exception', () => {
    expect([1, 2, 3].map((d) => opensAt('mum', d as 1))).toEqual([2, 4, 6]);
    expect([1, 2, 3].map((d) => opensAt('hiss', d as 1))).toEqual([1, 1, 1]); /* a single difficulty */
    expect([1, 2, 3].map((d) => opensAt('nay', d as 1))).toEqual([10, 12, 14]);
    expect([1, 2, 3].map((d) => opensAt('messa', d as 1))).toEqual([11, 13, 15]);
    expect([1, 2, 3].map((d) => opensAt('octleap', d as 1))).toEqual([12, 14, 16]);
    expect([1, 2, 3].map((d) => opensAt('minor5', d as 1))).toEqual([13, 15, 16]); /* capped */
    expect([2, 3].map((d) => opensAt('chrom', d as 2))).toEqual([15, 16]); /* its first difficulty is Intermediate */
    expect(opensAt('vibrato', 3)).toBe(16);
    expect([1, 2, 3].map((d) => opensAt('liptrill', d as 1))).toEqual([1, 7, 11]);
    for (const e of EXERCISES) {
      const ds = difficultiesOf(e);
      for (let i = 1; i < ds.length; i++) expect(opensAt(e.id, ds[i]), e.id).toBeGreaterThanOrEqual(opensAt(e.id, ds[i - 1]));
      for (const d of ds) expect(opensAt(e.id, d)).toBeLessThanOrEqual(16);
    }
  });

  it('every lesson is placed, and none opens before a lesson it builds on', () => {
    for (const l of LESSONS.filter((x) => x.area !== 'care')) expect(LESSON_LEVEL[l.id], l.id).toBeGreaterThanOrEqual(1);
    for (const [id, needs] of Object.entries(LESSON_NEEDS)) {
      expect(LESSON_LEVEL[id], id).toBeGreaterThanOrEqual(1);
      for (const need of needs) expect(LESSON_LEVEL[need], `${id} needs ${need}`).toBeLessThanOrEqual(LESSON_LEVEL[id]);
    }
  });

  it('the free tier is Beginner 1 and 2 and Intermediate 1 and 2, and what is never locked: a mark only', () => {
    expect([...FREE_LEVELS]).toEqual([1, 2, 5, 6]);
    expect(freeExercise('hiss', 1)).toBe(true);
    expect(freeExercise('mum', 1)).toBe(true); /* Beginner 2 */
    expect(freeExercise('mum', 2)).toBe(false); /* Beginner 4 */
    expect(freeExercise('noo', 1)).toBe(true); /* Intermediate 1 */
    expect(freeExercise('loo', 1)).toBe(false); /* Beginner 3 */
    expect(freeExercise('rangecheck', 1)).toBe(true);
    expect(freeLesson(LESSONS.find((l) => l.id === 'onset')!)).toBe(true);
    expect(freeLesson(LESSONS.find((l) => l.id === 'major')!)).toBe(false);
    expect(freeLesson(LESSONS.find((l) => l.id === 'warmup')!)).toBe(true);
    expect(freeRoutine('quiet')).toBe(true);
    expect(freeRoutine('cooldown')).toBe(false);
    expect(freeRoutine('daily')).toBe(true);
    const c = freeCounts();
    expect(c.exercises.free).toBeGreaterThan(0);
    expect(c.exercises.free).toBeLessThan(c.exercises.all);
    /* a mark only: with locks off nothing is locked, free or not */
    expect(exerciseOpen('vibrato', 3, 1)).toBe(true);
  });

  it("free singers' other way into Intermediate 1: Beginner 1 and 2 exercises at Intermediate difficulty, 90% right; nobody else gets it", () => {
    const c = checkFor(5, JUDGED, 'free');
    expect(c?.pass).toBe(FREE_CHECK_PASS);
    expect(FREE_CHECK_PASS).toBe(0.9);
    expect(c?.takes.length).toBeGreaterThan(0);
    for (const s of c!.takes) {
      expect(s.difficulty).toBe(2);
      expect(JUDGED[s.ex]).toContain(2);
      expect([1, 2]).toContain(EX_FIRST_LEVEL(s.ex));
    }
    expect(c?.lesson).toBeUndefined();
    /* at 89% it fails, at 90% it passes */
    expect(checkPassed(c!, c!.takes.map((s) => ({ ex: s.ex, pct: 89 })), null)).toBe(false);
    expect(checkPassed(c!, c!.takes.map((s) => ({ ex: s.ex, pct: 90 })), null)).toBe(true);
    /* anyone else gets the usual check (80%, with a lesson), and no other level changes */
    const usual = checkFor(5, JUDGED, 'all');
    expect(usual?.pass).toBeUndefined();
    expect(usual?.takes.some((s) => s.difficulty === 2)).toBe(false);
    expect(checkFor(6, JUDGED, 'free')).toEqual(checkFor(6, JUDGED, 'all'));
    expect(checkFor(3, JUDGED, 'free')).toEqual(checkFor(3, JUDGED, 'all'));
  });

  it('nothing lost: what a singer already has a result for stays open, whatever their level', () => {
    const kept = { ex: new Map([['vibrato', new Set([3])]]), lessons: new Set(['nashville']) };
    expect(exerciseOpen('vibrato', 3, 1, undefined, false, true)).toBe(false);
    expect(exerciseOpen('vibrato', 3, 1, kept, false, true)).toBe(true);
    expect(lessonOpen(LESSONS.find((l) => l.id === 'nashville')!, 1, kept, false, true)).toBe(true);
  });

  it('Plan C opens every level (one setting); nobody is on it until the billing layer says so; the other plans and free keep the wall', () => {
    expect(PAID_PLAN_OPENS_ALL).toBe(true);
    expect(exerciseOpen('vibrato', 3, 1, undefined, false, true)).toBe(false);
    expect(exerciseOpen('vibrato', 3, 1, undefined, true, true)).toBe(true);
    expect(exerciseOpen('vibrato', 3, 1, undefined, undefined, true)).toBe(false);
  });

  it('LOCKS_ON is one setting, switched off: with it off nothing is locked for anyone, with it on the lock rules stand', () => {
    expect(LOCKS_ON).toBe(false);
    /* off: every exercise at every difficulty and every lesson is open at Beginner 1 */
    for (const e of EXERCISES) for (const d of difficultiesOf(e)) expect(exerciseOpen(e.id, d, 1), `${e.id} ${d}`).toBe(true);
    for (const l of LESSONS) expect(lessonOpen(l, 1), l.id).toBe(true);
    /* on: today's rules, exactly */
    expect(exerciseOpen('vibrato', 3, 1, undefined, false, true)).toBe(false);
    expect(exerciseOpen('sustain', 1, 1, undefined, false, true)).toBe(true);
    expect(exerciseOpen('mum', 1, 1, undefined, false, true)).toBe(false);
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
    const c = checkFor(3, { liptrill: [1] });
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
    expect(onlyOpen([{ kind: 'ex', role: 'focus', id: 'sustain', level: 3, mins: 2, key: 'k' }], { open })).toEqual([{ kind: 'ex', role: 'focus', id: 'sustain', level: 1, mins: 2, key: 'k' }]);
  });

  it('web/docs/levels.md holds the ladder as the app has it', () => {
    const doc = readFileSync(new URL('../../docs/levels.md', import.meta.url), 'utf8');
    const want = ladderMarkdown(LEVEL_NAMES, exName, undefined, (k) => (copy.routineNames as Record<string, string>)[k] ?? k);
    const from = doc.indexOf('<!-- ladder -->'), to = doc.indexOf('<!-- /ladder -->');
    expect(from).toBeGreaterThan(0);
    expect(doc.slice(from + '<!-- ladder -->'.length, to).trim()).toBe(want.trim());
  });
});

describe('the placement checks (Robert, 9 Dec; Build 13)', () => {
  it('some experience: into Intermediate 1; lots: into Advanced 1 and Expert 1; a beginner: none', () => {
    expect(placementsFor(1)).toEqual([]);
    expect(placementsFor(2)).toEqual([5]);
    expect(placementsFor(3)).toEqual([9, 13]);
    expect(placementsFor(null)).toEqual([]);
  });
  it('each is one judged exercise from each level of the band before, at a judged difficulty that level opens', () => {
    for (const to of [5, 9, 13] as const) {
      const steps = PLACEMENT[to];
      expect(steps.length).toBe(4);
      steps.forEach((s, i) => {
        const lvl = to - 4 + i;
        expect(JUDGED[s.ex], s.ex).toBeTruthy();
        expect(JUDGED[s.ex].includes(s.difficulty), s.ex).toBe(true);
        expect(LADDER[lvl as SingerLevel].exercises, s.ex).toContain(s.ex);
        expect(opensAt(s.ex, s.difficulty)).toBeLessThan(to);
      });
    }
  });
  it('into Intermediate 1 is no longer the tongue twisters', () => {
    const ids = PLACEMENT[5].map((s) => s.ex);
    for (const t of ['redleather', 'uniqueny', 'peterpiper']) expect(ids).not.toContain(t);
    expect(ids).toEqual(['sustain', 'match', 'loo', 'lipstongue']);
  });
  it('80% on every take passes; an unsure take never counts as a fail (it waits for another go)', () => {
    const c = placementCheck(5);
    const at = (pct: number | null) => c.takes.map((s) => ({ ex: s.ex, pct }));
    expect(checkPassed(c, at(CHECK_PASS * 100), null)).toBe(true);
    expect(checkPassed(c, at(79), null)).toBe(false);
    expect(checkPassed(c, at(null), null)).toBe(false);
  });
});
