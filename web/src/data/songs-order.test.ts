import { describe, expect, it } from 'vitest';
import { songOrder } from './songs';

/* Build 13 (Robert, 10 Dec): the singer's own order on the song list; songs never put in order stay newest first, above */
describe('the song list order', () => {
  it('newest first until the singer orders it, then their order', () => {
    const a = { id: 'a', created: 1 }, b = { id: 'b', created: 2 }, c = { id: 'c', created: 3 };
    expect(songOrder([a, b, c]).map((s) => s.id)).toEqual(['c', 'b', 'a']);
    expect(songOrder([{ ...a, order: 0 }, { ...b, order: 2 }, { ...c, order: 1 }]).map((s) => s.id)).toEqual(['a', 'c', 'b']);
    /* a new song (no order yet) comes first, above the ordered ones */
    expect(songOrder([{ ...a, order: 0 }, { ...b, order: 1 }, c]).map((s) => s.id)).toEqual(['c', 'a', 'b']);
  });
});
