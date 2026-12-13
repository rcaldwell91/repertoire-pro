import { describe, expect, it } from 'vitest';
import { kindOf } from './takes';
import { isRoute, KIND_ROUTE, kindRoute, tabOf } from '../shell/router';

/* Library's "Your takes" (Robert, 2 Dec): each take in its own kind's folder */
describe('the kind of each take', () => {
  it('a Free sing take, a song\'s and an exercise\'s', () => {
    expect(kindOf({ free: true })).toBe('free');
    expect(kindOf({})).toBe('learn');
    expect(kindOf({ exercise: { id: 'siren', notes: [] } })).toBe('train');
  });
  it('a Free sing take is never a song\'s, whatever else it has', () => {
    expect(kindOf({ free: true, exercise: undefined })).toBe('free');
  });
});

describe('Library\'s addresses', () => {
  it('each kind\'s folder has its own address, under Library (a page under no tab since Build 15)', () => {
    for (const k of ['free', 'learn', 'train', 'speak']) {
      expect(isRoute(kindRoute(k))).toBe(true);
      expect(KIND_ROUTE.exec(kindRoute(k))?.[1]).toBe(k);
      expect(tabOf(kindRoute(k))).toBe(null);
      expect(kindRoute(k).startsWith('/library/')).toBe(true);
    }
    expect(isRoute('/library/takes')).toBe(true);
    expect(isRoute('/library/takes/line')).toBe(false);
  });
});
