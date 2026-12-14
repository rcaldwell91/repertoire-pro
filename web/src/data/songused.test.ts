import { describe, expect, it } from 'vitest';
import { recentSongs } from './songused';

describe("Sing's Recent (Robert, 14 Dec, Build 16)", () => {
  const songs = [{ id: 'a', created: 3 }, { id: 'b', created: 2 }, { id: 'c', created: 1 }, { id: 'd', created: 4 }];
  it('is the songs last played or practiced, newest first, not the last added', () => {
    expect(recentSongs(songs, 3, { c: 300, a: 100, b: 200 }).map((s) => s.id)).toEqual(['c', 'b', 'a']);
  });
  it('leaves out a song never played or practiced, however new', () => {
    expect(recentSongs(songs, 3, { b: 5 }).map((s) => s.id)).toEqual(['b']);
  });
  it('keeps to the number asked for', () => {
    expect(recentSongs(songs, 2, { a: 1, b: 2, c: 3, d: 4 }).map((s) => s.id)).toEqual(['d', 'c']);
  });
});
