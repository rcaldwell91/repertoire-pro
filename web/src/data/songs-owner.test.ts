import { describe, expect, it } from 'vitest';
import { visibleTo } from './songs';

/* 3 Dec: the library belongs to the signed-in person. Songs from before
   have no owner and stay shown; nothing is moved. */
describe('whose songs show', () => {
  const songs = [{ id: 'old' }, { id: 'mine', owner: 'me' }, { id: 'theirs', owner: 'them' }];
  it('my own and the ones with no owner', () => {
    expect(visibleTo(songs, 'me').map((s) => s.id)).toEqual(['old', 'mine']);
  });
  it('signed out: only the ones with no owner', () => {
    expect(visibleTo(songs, null).map((s) => s.id)).toEqual(['old']);
  });
});
