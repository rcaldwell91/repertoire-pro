import { describe, expect, it } from 'vitest';
import { exercise } from './exercises';
import { lessonById } from './lessons';
import { BELT, BIG, lessonDays, programProblems } from './program-rules';
import { checkpoints, dayIndex, FIRST_STEPS, FOUNDATIONS, goalMet, goalProgress, goodRun, moveUpDue, PITCH_TOP, planFor, PROGRAMS, weekOfDay, dayOneEx, type Checkin, type Scored } from './programs';

/* Robert, Big build 3, Part 3: the two presets, and a day of a program. */
const exIds = (plan: ReturnType<typeof planFor>) => plan.parts.filter((x) => x.kind === 'ex').map((x) => (x as { id: string; level: number }).id + '@' + (x as { level: number }).level);

describe('the presets (Robert, 4 Dec)', () => {
  it('lengths are 15, 30 and 60 days (Robert, 9 Dec); a 90-day one breaks the rules', () => {
    expect(programProblems({ ...FOUNDATIONS, days: 90 as 60 })).toContain('foundations: 90 days');
    expect(programProblems({ ...FIRST_STEPS, next: undefined })).toContain('firststeps: a 15-day program offers no next one');
    expect(FIRST_STEPS.next).toBe('foundations');
  });

  it('both keep every program rule, and are drafts', () => {
    for (const p of PROGRAMS) expect(programProblems(p), p.id).toEqual([]);
    expect(PROGRAMS.map((p) => [p.name, p.days, p.draft])).toEqual([['First steps', 15, true], ['Pitch and top range', 30, true], ['Foundations', 60, true]]);
  });

  it('use only exercises and lessons in the app, by their real ids', () => {
    for (const p of PROGRAMS) {
      for (const b of p.blocks) for (const x of b.parts) if (x.kind === 'ex') expect(exercise(x.id), x.id).toBeTruthy();
      for (const id of p.lessons) expect(lessonById(id), id).toBeTruthy();
      for (const g of p.goals) expect(exercise(g.test.ex), g.test.ex).toBeTruthy();
    }
  });

  it('Pitch and top range is built from Robert\'s test program', () => {
    const p = PITCH_TOP;
    /* warm-up: lip-trill slides, "mum" five-note */
    expect(exIds(planFor(p, 2))).toEqual(['posture@1', 'hiss@1', 'liptrill@1', 'mum@1', 'descend@1', 'match@1', 'hum@1']);
    /* week 2 adds the 1-3-5-8 arpeggio, and sings it back */
    expect(exIds(planFor(p, 8))).toContain('liptrill@2');
    expect(exIds(planFor(p, 8))).toContain('interval@2');
    expect(exIds(planFor(p, 2))).not.toContain('liptrill@2');
    /* top range: an octave and a half on a lip trill, "nay" five-note, the siren; kept light */
    expect(exIds(planFor(p, 13))).toEqual(expect.arrayContaining(['liptrill@3', 'nay@1', 'siren@1']));
    /* week 4 adds a held-note drill and a longer song section */
    expect(exIds(planFor(p, 22))).toContain('holdnote@1');
    expect(planFor(p, 22).parts.some((x) => x.kind === 'song' && x.to === 'part')).toBe(true);
    expect(planFor(p, 2).parts.some((x) => x.kind === 'song' && x.to === 'line')).toBe(true);
    /* theory twice a week, in his order */
    expect(p.lessons.slice(0, 6)).toEqual(['notenames', 'steps', 'major', 'degrees', 'jumps', 'key']);
    expect(p.goals.map((g) => g.id)).toEqual(['notes', 'top', 'chord']);
    expect(p.next).toBe('foundations');
  });

  it('Foundations: breath, clean starts, registers, pitch and words, one focus per block', () => {
    expect(FOUNDATIONS.blocks.map((b) => b.focus.split(',')[0])).toEqual(['Breath', 'Breath', 'Clean starts', 'Breath and starts', 'Your gears', 'Your gears', 'Pitch',
      'Pitch', 'Words', 'Words', 'Pitch and words', 'Pitch and words']);
  });
});

describe('a day of a program', () => {
  it('runs in the spec\'s order: body, warm-up, focus, song, cool-down; a lesson on lesson days', () => {
    for (const p of PROGRAMS) for (let d = 0; d < p.days; d++) {
      const plan = planFor(p, d);
      const roles = plan.parts.map((x) => x.role).filter((r) => r !== 'lesson');
      const order = ['body', 'warmup', 'focus', 'song', 'cooldown'];
      expect(roles.map((r) => order.indexOf(r)).every((x, i, a) => i === 0 || x >= a[i - 1]), p.id + ' day ' + d).toBe(true);
      expect(plan.parts.some((x) => x.kind === 'lesson'), p.id + ' day ' + d).toBe(lessonDays(p.days).includes(d));
      expect(plan.day).toBe(d + 1);
    }
  });

  it('tests every goal on the first day and the last, after the warm-up', () => {
    for (const p of PROGRAMS) {
      for (const d of [0, p.days - 1]) {
        const plan = planFor(p, d);
        expect(plan.tests).toEqual(p.goals.map((g) => g.id));
        for (const g of p.goals) expect(plan.parts.some((x) => x.kind === 'ex' && x.id === g.test.ex && x.level === g.test.level), p.id + ' ' + g.id).toBe(true);
      }
      expect(planFor(p, 3).tests).toEqual([]);
    }
  });

  it('after a bad day or a sore throat: easier, with no big leaps or belting', () => {
    const sore: Checkin = { day: '2026-12-04', felt: 'okay', throat: 'sore' };
    const plain = planFor(PITCH_TOP, 13);
    const easy = planFor(PITCH_TOP, 13, { yesterday: sore });
    expect(easy.eased).toBe(true);
    expect(exIds(plain)).toContain('nay@1');
    expect(easy.parts.some((x) => x.kind === 'ex' && (BIG.includes(x.id) || BELT.includes(x.id)))).toBe(false);
    expect(exIds(easy)).toContain('liptrill@2');
    expect(planFor(PITCH_TOP, 13, { yesterday: { day: '2026-12-04', felt: 'bad', throat: 'fine' } }).eased).toBe(true);
    expect(planFor(PITCH_TOP, 13, { yesterday: { day: '2026-12-04', felt: 'good', throat: 'tired' } }).eased).toBe(false);
  });

  it('a level moved up is used from then on; a goal not met brings its exercise back', () => {
    expect(exIds(planFor(PITCH_TOP, 2, { moves: { match: 2 } }))).toContain('match@2');
    expect(exIds(planFor(PITCH_TOP, 13, { unmet: ['notes'] }))).not.toContain('match@1');
    expect(exIds(planFor(FOUNDATIONS, 2, { unmet: ['notes'] }))).toContain('match@1');
  });

  it('counts the days from the start, and past the end the program is over', () => {
    expect(dayIndex('2026-12-01', '2026-12-04')).toBe(3);
    expect(planFor(PITCH_TOP, 30).over).toBe(true);
    expect(planFor(PITCH_TOP, 29).over).toBe(false);
  });
});

describe('moving up and progress', () => {
  const r = (day: string, pct: number, level = 1): Scored => ({ app_ex_id: 'match', level: level as 1, pct, created_at: day + 'T12:00:00' });
  it('offers a move up after high scores on 3 sessions over 2 separate days, at the same level', () => {
    expect(moveUpDue([r('2026-12-05', 95), r('2026-12-05', 92), r('2026-12-06', 90)], 'match', 1, '2026-12-01')).toBe(true);
    expect(moveUpDue([r('2026-12-05', 95), r('2026-12-05', 92), r('2026-12-05', 90)], 'match', 1, '2026-12-01')).toBe(false);
    expect(moveUpDue([r('2026-12-05', 95), r('2026-12-06', 92), r('2026-12-06', 89)], 'match', 1, '2026-12-01')).toBe(false);
    expect(moveUpDue([r('2026-12-05', 95, 2), r('2026-12-06', 92, 2), r('2026-12-06', 99, 2)], 'match', 1, '2026-12-01')).toBe(false);
    expect(moveUpDue([r('2026-11-25', 95), r('2026-11-26', 92), r('2026-12-06', 99)], 'match', 1, '2026-12-01')).toBe(false);
  });

  it('three good check-ins in a row bring the offer forward', () => {
    const good = ['2026-12-03', '2026-12-04', '2026-12-05'].map((day): Checkin => ({ day, felt: 'good', throat: 'fine' }));
    expect(goodRun(good)).toBe(true);
    expect(goodRun([...good.slice(0, 2), { day: '2026-12-05', felt: 'okay', throat: 'fine' }])).toBe(false);
    expect(moveUpDue([r('2026-12-05', 95), r('2026-12-05', 92)], 'match', 1, '2026-12-01', true)).toBe(true);
    expect(moveUpDue([r('2026-12-05', 95), r('2026-12-05', 92)], 'match', 1, '2026-12-01', false)).toBe(false);
  });

  it('progress: the first measure and the latest, like with like at the goal\'s level; checkpoints at week 1, day 30 and day 66', () => {
    const g = PITCH_TOP.goals[0];
    const rows = [r('2026-12-01', 50), r('2026-12-02', 70, 2), r('2026-12-03', 65)];
    const x = goalProgress(g, rows, '2026-12-01', '2026-12-31');
    expect(x).toEqual({ goal: 'notes', start: 50, now: 65 });
    expect(goalMet(x)).toBe(true);
    expect(goalProgress(g, rows, '2026-12-01', '2026-12-01').now).toBe(null);
    expect(checkpoints(PITCH_TOP)).toEqual([7, 30]);
    expect(checkpoints(FOUNDATIONS)).toEqual([7, 30]);
    expect(checkpoints({ ...FOUNDATIONS, days: 90 as 60 })).toEqual([7, 30, 66]);
  });

  it('a week made easier after a hard one (Build 4): every day of that week, and no other', () => {
    expect([0, 6, 7, 13, 14].map(weekOfDay)).toEqual([1, 1, 2, 2, 3]);
    for (const d of [7, 10, 13]) {
      const plan = planFor(PITCH_TOP, d, { easyWeeks: [2] });
      expect(plan.eased).toBe(true);
      expect(plan.easedFor).toBe('week');
      const plain = planFor(PITCH_TOP, d);
      const focus = (x: typeof plan) => x.parts.filter((y) => y.role === 'focus' && y.kind === 'ex').map((y) => (y.kind === 'ex' ? y.level : 0));
      expect(focus(plan).every((l, i) => l === Math.max(1, focus(plain)[i] - 1))).toBe(true);
    }
    expect(planFor(PITCH_TOP, 6, { easyWeeks: [2] }).eased).toBe(false);
    expect(planFor(PITCH_TOP, 14, { easyWeeks: [2] }).eased).toBe(false);
    /* yesterday's sore throat says so first */
    expect(planFor(PITCH_TOP, 8, { easyWeeks: [2], yesterday: { day: '2026-12-01', felt: 'okay', throat: 'sore' } }).easedFor).toBe('yesterday');
  });

  it('Day 1 versus now (Build 4): the first take is of the first goal scored by pitch, an exercise that keeps takes', () => {
    expect(dayOneEx(PITCH_TOP)).toEqual({ ex: 'match', level: 1 });
    expect(dayOneEx(FOUNDATIONS)).toEqual({ ex: 'mum', level: 1 });
    for (const p of PROGRAMS) expect(exercise(dayOneEx(p).ex)).toBeTruthy();
  });
});

describe('an exercise added to a week after a take (Big build 6, Part 6)', () => {
  const p = PITCH_TOP;
  it('is on every day of that week, before the cool-down, once, and on no other week', () => {
    const extras = { '1': ['staccato'] };
    for (const day of [0, 3, 6]) {
      const ids = exIds(planFor(p, day, { extras }));
      expect(ids.filter((x) => x === 'staccato@1')).toHaveLength(1);
      const plan = planFor(p, day, { extras });
      const at = plan.parts.findIndex((x) => x.key === 'extra:staccato');
      const cool = plan.parts.findIndex((x) => x.role === 'cooldown');
      expect(cool < 0 || at < cool).toBe(true);
    }
    expect(exIds(planFor(p, 7, { extras }))).not.toContain('staccato@1');
    expect(exIds(planFor(p, 7, { extras: { '2': ['staccato'] } }))).toContain('staccato@1');
  });
  it('is not added twice when the day has it already', () => {
    const plan = planFor(p, 2);
    const has = plan.parts.find((x) => x.kind === 'ex') as { id: string };
    const n = (q: ReturnType<typeof planFor>) => q.parts.filter((x) => x.kind === 'ex' && x.id === has.id).length;
    expect(n(planFor(p, 2, { extras: { '1': [has.id] } }))).toBe(n(plan));
  });
});
