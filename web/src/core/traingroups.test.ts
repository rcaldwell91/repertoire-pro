import { describe, expect, it } from 'vitest';
import { EXERCISES } from './exercises';
import { EXERCISE_GROUPS, groupOf, groupsOn, inOrder, isQuiet, TRAIN_GROUPS, WARM_GROUPS } from './traingroups';

describe("Train's groups (Build 15, Part 5)", () => {
  it('every warm-up is in exactly one of the three groups, in the order Robert gave', () => {
    const warm = EXERCISES.filter((e) => e.category === 'warmup').map((e) => e.id).sort();
    const grouped = WARM_GROUPS.flatMap((g) => g.items);
    expect([...grouped].sort()).toEqual(warm);
    expect(new Set(grouped).size).toBe(grouped.length);
    expect(WARM_GROUPS.map((g) => g.id)).toEqual(['body', 'lips', 'hum']);
    expect(WARM_GROUPS[0].items).toEqual(['posture', 'neckrelease', 'tensioncheck']);
    expect(WARM_GROUPS[1].items).toEqual(['liptrill', 'tonguetrill', 'buzz', 'raspberry', 'cheekpuffs', 'tonguefwd']);
    expect(WARM_GROUPS[2].items).toEqual(['restnote', 'hum', 'chewhum', 'straw', 'siren']);
  });
  it('the six skill groups are Breath, Tone, Pitch, Range, Agility, Articulation, and every exercise is in one group', () => {
    expect(EXERCISE_GROUPS).toEqual(['breath', 'tone', 'pitch', 'range', 'agility', 'words']);
    expect(groupsOn('warm').length).toBe(3);
    expect(groupsOn('ex').length).toBe(6);
    for (const e of EXERCISES) expect(TRAIN_GROUPS.filter((g) => g.items.some((x) => x.id === e.id)).length, e.id).toBe(1);
    expect(groupOf('mum')?.id).toBe('tone');
    expect(groupOf('posture')?.id).toBe('body');
  });
  it("Quiet: the quiet session's exercises, and any already marked quiet", () => {
    const of = (id: string) => EXERCISES.find((e) => e.id === id)!;
    for (const id of ['hiss', 'farinelli', 'liptrill', 'hum', 'siren', 'mum', 'noo', 'tongueout']) expect(isQuiet(of(id)), id).toBe(true);
    expect(isQuiet(of('neckrelease'))).toBe(true);
    expect(isQuiet(of('posture'))).toBe(of('posture').quiet);
    expect(isQuiet({ id: 'zz', quiet: false } as never)).toBe(false);
  });
  it('rows: the ones the singer can do first, in their own order; harder ones below, by the level that opens them', () => {
    const items = [{ id: 'a', at: 9 }, { id: 'b', at: 1 }, { id: 'c', at: 5 }, { id: 'd', at: 2 }, { id: 'e', at: null }];
    const rows = inOrder(items, (x) => x.at, 2);
    expect(rows.map((r) => r.item.id)).toEqual(['b', 'd', 'e', 'c', 'a']);
    expect(rows.map((r) => r.harder)).toEqual([false, false, false, true, true]);
    expect(inOrder(items, (x) => x.at, 16).map((r) => r.item.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
  });
});
