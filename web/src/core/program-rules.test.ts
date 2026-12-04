import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lessonDays, PROGRAM_TUNING, programProblems, type Block, type ExPart, type Program } from './program-rules';

/* Robert, Big build 3, Part 2: the program rules (web/docs/programs.md).
   A program that keeps every rule passes; each rule broken on purpose is
   caught, one at a time. */

const day = (over: Partial<Block> = {}): Block => ({
  days: 5, focus: 'Pitch', parts: [
    { kind: 'ex', role: 'body', id: 'posture', level: 1, mins: 1 },
    { kind: 'ex', role: 'body', id: 'hiss', level: 1, mins: 1 },
    { kind: 'ex', role: 'warmup', id: 'liptrill', level: 1, mins: 1.5 },
    { kind: 'ex', role: 'warmup', id: 'mum', level: 1, mins: 1.5 },
    { kind: 'ex', role: 'focus', id: 'match', level: 1, mins: 4 },
    { kind: 'song', role: 'song', to: 'line', mins: 4 },
    { kind: 'ex', role: 'cooldown', id: 'straw', level: 1, mins: 2 },
  ], ...over,
});
const GOOD: Program = {
  id: 'fixture', name: 'Fixture', line: 'A test program.', draft: true, days: 30, next: 'other',
  goals: [
    { id: 'notes', line: 'By the end, you can hit more notes.', test: { ex: 'match', level: 1, by: 'pct' } },
    { id: 'top', line: 'By the end, you can sing a higher top note.', test: { ex: 'rangecheck', level: 1, by: 'top' } },
    { id: 'hiss', line: 'By the end, you can hiss for longer.', test: { ex: 'hiss', level: 1, by: 'seconds' } },
  ],
  blocks: [day(), day(), day(), day({ light: true }), day(), day()],
  lessons: ['notenames', 'steps', 'major', 'degrees', 'jumps', 'key', 'notenames', 'steps', 'major'],
};
const withPart = (i: number, over: object): Block => ({ ...day(), parts: day().parts.map((p, k) => (k === i ? { ...p, ...over } as Block['parts'][number] : p)) });
const broken = (over: Partial<Program>) => programProblems({ ...GOOD, ...over });

describe('the program rules (Robert, 4 Dec)', () => {
  it('the spec is copied word for word into web/docs/programs.md', () => {
    const spec = readFileSync(new URL('../../docs/programs.md', import.meta.url), 'utf8');
    for (const line of ['Every program states 3 to 5 "by the end, you can..." goals', 'Length: 30, 60 or 90 days, with a visible day counter.',
      'Shape: blocks of 4 to 6 days', 'Put the numbers in one setting so they can be tuned.', 'no default, they must pick',
      'claim a plan replaces a coach.']) expect(spec, line).toContain(line);
  });

  it('a program that keeps every rule passes', () => {
    expect(programProblems(GOOD)).toEqual([]);
  });

  it('catches each rule broken (it can fail)', () => {
    const one = (p: string[], what: RegExp) => expect(p.some((x) => what.test(x)), p.join(' | ')).toBe(true);
    one(broken({ goals: GOOD.goals.slice(0, 2) }), /2 goals, not 3 to 5/);
    one(broken({ goals: [...GOOD.goals, ...GOOD.goals] }), /6 goals/);
    one(broken({ goals: [{ ...GOOD.goals[0], test: { ex: 'match', level: 1, by: 'seconds' } }, ...GOOD.goals.slice(1)] }), /measured by seconds/);
    one(broken({ goals: [{ ...GOOD.goals[0], line: 'Hit more notes.' }, ...GOOD.goals.slice(1)] }), /By the end, you can/);
    one(broken({ days: 45 as 30 }), /45 days/);
    one(broken({ next: undefined }), /offers no next one/);
    one(broken({ blocks: [day({ days: 3 }), day(), day(), day({ light: true }), day(), day({ days: 7 })] }), /block 1 is 3 days/);
    one(broken({ blocks: [day(), day(), day(), day(), day(), day()] }), /no lighter block/);
    one(broken({ blocks: [day(), { ...withPart(4, { level: 3 }) }, day(), day({ light: true }), day(), day()] }), /moves match up 2 levels/);
    one(broken({ blocks: [day(), day(), day(), { ...withPart(4, { level: 2 }), light: true }, day(), day()] }), /marked lighter but is not/);
    /* the day */
    one(broken({ blocks: [{ ...day(), parts: [...day().parts].reverse() }, ...GOOD.blocks.slice(1)] }), /out of order/);
    one(broken({ blocks: [{ ...day(), parts: day().parts.filter((p) => p.role !== 'song') }, ...GOOD.blocks.slice(1)] }), /no song/);
    one(broken({ blocks: [withPart(4, { mins: 12 }), ...GOOD.blocks.slice(1)] }), /minutes, not about 15/);
    one(broken({ blocks: [{ ...day(), parts: [...day().parts.slice(0, 4), { kind: 'ex', role: 'focus', id: 'match', level: 1, mins: 1 }, { kind: 'ex', role: 'focus', id: 'interval', level: 1, mins: 1 },
      { kind: 'ex', role: 'focus', id: 'holdnote', level: 1, mins: 2 }, ...day().parts.slice(5)] }, ...GOOD.blocks.slice(1)] }), /3 focus exercises/);
    one(broken({ blocks: [withPart(0, { id: 'mum' }), ...GOOD.blocks.slice(1)] }), /mum is not body or breath/);
    one(broken({ lessons: ['notenames'] }), /1 lessons for 9 lesson days/);
    one(broken({ lessons: [...GOOD.lessons.slice(1), 'nosuchlesson'] }), /no lesson nosuchlesson/);
  });

  it('catches the warm-up out of order (it can fail)', () => {
    const one = (p: string[], what: RegExp) => expect(p.some((x) => what.test(x)), p.join(' | ')).toBe(true);
    /* breath after the voice */
    one(broken({ blocks: [{ ...day(), parts: [day().parts[0], day().parts[2], { ...(day().parts[1] as ExPart), role: 'warmup' } as ExPart, ...day().parts.slice(3)] }, ...GOOD.blocks.slice(1)] }), /body or breath after the voice|out of order/);
    /* an open sound before the trills */
    one(broken({ blocks: [{ ...day(), parts: [...day().parts.slice(0, 2), day().parts[3], day().parts[2], ...day().parts.slice(4)] }, ...GOOD.blocks.slice(1)] }), /open sound before straw/);
    /* up before down */
    one(broken({ blocks: [{ ...day(), parts: [...day().parts.slice(0, 3), { kind: 'ex', role: 'warmup', id: 'mum', level: 1, mins: 0.75 }, { kind: 'ex', role: 'warmup', id: 'descend', level: 1, mins: 0.75 }, ...day().parts.slice(4)] }, ...GOOD.blocks.slice(1)] }), /up before down/);
    /* loud before quiet */
    one(broken({ blocks: [{ ...day(), parts: [...day().parts.slice(0, 3), { kind: 'ex', role: 'warmup', id: 'nay', level: 1, mins: 0.75 }, { kind: 'ex', role: 'warmup', id: 'mum', level: 1, mins: 0.75 }, ...day().parts.slice(4)] }, ...GOOD.blocks.slice(1)] }), /loud before quiet/);
    /* fast before slow */
    one(broken({ blocks: [{ ...day(), parts: [...day().parts.slice(0, 2), { ...(day().parts[2] as ExPart), level: 2 } as ExPart, day().parts[3], ...day().parts.slice(4)] }, ...GOOD.blocks.slice(1)] }), /fast before slow/);
    /* big leaps in the warm-up, and before the rest of the focus */
    one(broken({ blocks: [{ ...day(), parts: [...day().parts.slice(0, 3), { kind: 'ex', role: 'warmup', id: 'octleap', level: 1, mins: 1.5 }, ...day().parts.slice(4)] }, ...GOOD.blocks.slice(1)] }), /big leaps or belting in the warm-up/);
    one(broken({ blocks: [{ ...day(), parts: [...day().parts.slice(0, 4), { kind: 'ex', role: 'focus', id: 'octrep', level: 1, mins: 2 }, { kind: 'ex', role: 'focus', id: 'match', level: 1, mins: 2 }, ...day().parts.slice(5)] }, ...GOOD.blocks.slice(1)] }), /big leap or belting before the rest of the focus/);
  });

  it('a Learn lesson about twice a week; the move-up numbers in one setting', () => {
    expect(lessonDays(7)).toEqual([1, 4]);
    expect(lessonDays(30)).toHaveLength(9);
    expect(PROGRAM_TUNING).toMatchObject({ moveUpPct: 90, moveUpSessions: 3, moveUpDays: 2 });
  });
});
