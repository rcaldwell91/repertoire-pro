import { describe, expect, it } from 'vitest';
import { cleanPartName, moveEdge, nailed, roomForPart, shiftPart } from './songparts';

const P = [{ id: 'a', name: 'Verse 1', start: 5, end: 30 }, { id: 'b', name: 'Chorus', start: 32, end: 50 }];
describe('changing a song\'s parts by hand (Build 16)', () => {
  it('an edge never passes a neighbour, the song, or makes a part too short', () => {
    expect(moveEdge(P, 'a', 'end', 40, 100).find((p) => p.id === 'a')!.end).toBe(32);
    expect(moveEdge(P, 'a', 'start', -3, 100)[0].start).toBe(0);
    expect(moveEdge(P, 'b', 'end', 400, 100)[1].end).toBe(100);
    expect(moveEdge(P, 'b', 'start', 60, 100)[1].start).toBe(48);
    expect(moveEdge(P, 'a', 'start', 12.34, 100)[0].start).toBe(12.3);
  });
  it('a whole part moves as far as there is room', () => {
    expect(shiftPart(P, 'a', 10, 100)[0]).toMatchObject({ start: 7, end: 32 });
    expect(shiftPart(P, 'b', 100, 100)[1]).toMatchObject({ start: 82, end: 100 });
  });
  it('a new part goes in the biggest stretch not in a part', () => {
    expect(roomForPart(P, 100)).toEqual({ start: 50, end: 60 });
    expect(roomForPart([], 6)).toEqual({ start: 0, end: 6 });
    expect(roomForPart([{ id: 'x', name: 'x', start: 0, end: 99 }], 100)).toBeNull();
  });
  it('a name is trimmed, never empty', () => {
    expect(cleanPartName('  Bridge   1 ', 'Part 3')).toBe('Bridge 1');
    expect(cleanPartName('   ', 'Part 3')).toBe('Part 3');
  });
  it('nailed at 80% or tapped done', () => {
    expect(nailed(80, false)).toBe(true);
    expect(nailed(79, false)).toBe(false);
    expect(nailed(null, true)).toBe(true);
    expect(nailed(null, false)).toBe(false);
  });
});
