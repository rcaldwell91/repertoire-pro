import { describe, expect, it } from 'vitest';
import { EXERCISES } from './exercises';
import { exerciseVersion, lineResultRow, LINE_VERSION, resultRow } from './results';

/* Robert, 3 Dec: every result records the exercise's version. */
describe("an exercise's version", () => {
  it('every exercise has one, and each result carries it', () => {
    for (const e of EXERCISES) {
      expect(exerciseVersion(e.id)).toMatch(/^[0-9a-f]{8}$/);
      expect(resultRow(e, { kind: 'none' }).details).toEqual({ v: exerciseVersion(e.id) });
    }
  });
  it('it stays the same while the exercise stays the same, and differs between exercises', () => {
    expect(exerciseVersion('mum')).toBe(exerciseVersion('mum'));
    const all = new Set(EXERCISES.map((e) => exerciseVersion(e.id)));
    expect(all.size).toBe(EXERCISES.length);
  });
  it('Practise a line carries its own', () => {
    const r = lineResultRow('L', { song: 'S', line: { n: 1, to: 1, of: 2, start: 0, end: 3 }, step: 'notes' }, [{ hit: 1, n: 2 }], 1);
    expect((r!.details as { v: string }).v).toBe(LINE_VERSION);
  });
  it('fits the details box (an object under 2000 bytes)', () => {
    expect(JSON.stringify({ v: exerciseVersion('mum') }).length).toBeLessThan(2000);
  });
});
