import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { EXERCISES, ROUTINES, atLevel, exercise, levelsOf, notesFor, type Note, type Sung } from './exercises';
import { buildArrangement, type Arrangement } from './arrangement';

/* Build 19, Part 4: every warm-up and exercise rebuilt from its arrangements (src/data/arrangements.json,
   the six elements alone) must sing and play what the app's own exercise does, note by note: each note's
   pitch, start, length, syllable, the lead notes and the "counts once heard" time; the first round's
   pattern; the whole length and the beat. Over several real ranges, and stepping down as the Cool-down does. */
const DATA = JSON.parse(readFileSync(new URL('../data/arrangements.json', import.meta.url), 'utf8')) as {
  arrangements: Arrangement[]; unfit: Array<{ id: string; why: string }>;
};
/* ranges a person can have: a low voice, a high one, a narrow one, a wide one, one too narrow for most patterns */
const RANGES = [{ lo: 41, hi: 65 }, { lo: 53, hi: 77 }, { lo: 55, hi: 64 }, { lo: 40, hi: 81 }, { lo: 60, hi: 63 }];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
function differ(want: readonly Note[], got: readonly Note[], what: string): string[] {
  const out: string[] = [];
  if (want.length !== got.length) out.push(`${what}: ${got.length} notes, the app's ${want.length}`);
  for (let i = 0; i < Math.min(want.length, got.length); i++) {
    const a = want[i], b = got[i];
    if (a.m !== b.m || !near(a.t, b.t) || !near(a.d, b.d) || a.syl !== b.syl || !!a.lead !== !!b.lead || a.need !== b.need) {
      out.push(`${what} note ${i + 1}: ${JSON.stringify(b)}, the app's ${JSON.stringify(a)}`);
      break;
    }
  }
  return out;
}
export function compare(want: Sung, got: Sung): string[] {
  return [...differ(want.notes, got.notes, 'sung'), ...differ(want.played, got.played, 'played'), ...differ(want.pattern, got.pattern, 'pattern'),
    ...(near(want.length, got.length) ? [] : [`length ${got.length}, the app's ${want.length}`]), ...(near(want.beat, got.beat) ? [] : [`beat ${got.beat}, the app's ${want.beat}`])];
}

describe('warm-ups and exercises as arrangements (docs/elements.md)', () => {
  it('every exercise is mapped at every level, or listed as not fitting, with a reason', () => {
    const missing: string[] = [];
    for (const e of EXERCISES) {
      if (DATA.unfit.some((u) => u.id === e.id && u.why)) continue;
      for (const { level } of levelsOf(e)) if (!DATA.arrangements.some((a) => a.id.split('.')[0] === e.id && a.levels?.includes(level))) missing.push(`${e.id} at ${level}`);
    }
    expect(missing).toEqual([]);
    expect(DATA.arrangements.length).toBeGreaterThan(100);
  });

  it('each arrangement rebuilds the app\'s own notes, note by note', () => {
    const bad: string[] = [];
    let checked = 0;
    for (const a of DATA.arrangements) {
      const [id, lv] = a.id.split('.');
      const e = exercise(id);
      if (!e) { bad.push(`${a.id}: no such exercise`); continue; }
      const x = atLevel(e, +lv as 1 | 2 | 3);
      for (const range of RANGES) {
        const why = compare(notesFor(x, range), buildArrangement(a, range));
        if (why.length) bad.push(`${a.id} over ${range.lo} to ${range.hi}: ${why[0]}`);
        checked++;
      }
    }
    expect(bad).toEqual([]);
    expect(checked).toBe(DATA.arrangements.length * RANGES.length);
  });

  it('every level an exercise can be sung at is one of its arrangements', () => {
    const bad: string[] = [];
    for (const e of EXERCISES) {
      if (DATA.unfit.some((u) => u.id === e.id)) continue;
      for (const level of [1, 2, 3] as const) {
        const x = atLevel(e, level);
        const a = DATA.arrangements.find((r) => r.id.split('.')[0] === e.id && r.levels?.includes(x.level));
        if (!a) { bad.push(`${e.id} at ${level}: no arrangement for its level ${x.level}`); continue; }
        const why = compare(notesFor(x, RANGES[0]), buildArrangement(a, RANGES[0]));
        if (why.length) bad.push(`${e.id} at ${level}: ${why[0]}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('the Cool-down\'s steps, stepping down, rebuild the same way', () => {
    const bad: string[] = [];
    for (const s of ROUTINES.cooldown.steps) {
      const x = atLevel(exercise(s.id)!, s.level);
      const a = DATA.arrangements.find((r) => r.id.split('.')[0] === s.id && r.levels?.includes(x.level))!;
      for (const range of RANGES) {
        const why = compare(notesFor(x, range, { down: true }), buildArrangement(a, range, { down: true }));
        if (why.length) bad.push(`${s.id} over ${range.lo} to ${range.hi}: ${why[0]}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('your exercises are never locked', () => {
  it('a person\'s own exercise opens at any level with locks on, and has no level tag', async () => {
    const { exerciseOpen, levelLabelOf } = await import('./levels');
    const id = 'mine-00000000-0000-4000-8000-000000000001';
    expect(exerciseOpen(id, 1, 1, undefined, false, true)).toBe(true);
    expect(levelLabelOf(id, 1)).toBe(null);
  });
});
