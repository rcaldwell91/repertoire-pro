import { describe, expect, it } from 'vitest';
import { rangeLine } from '../screens/ProfilePage';
import { KNOW } from './know';
import { copy } from './copy';
import { MOVED, isRoute } from '../shell/router';

/* The profile page (Robert, 13 Dec, Build 15, Part 8) */
describe('your range and its closest voice type', () => {
  it("Robert's example: G2 to A4 is closest to Baritone", () => {
    expect(rangeLine({ lo: 43, hi: 69 })).toBe('G2 to A4 · Baritone');
  });
  it('each of the six voice types is the closest for its own usual notes', () => {
    const got = [[40, 64], [45, 69], [48, 72], [53, 77], [57, 81], [60, 84]].map(([lo, hi]) => rangeLine({ lo, hi }).split(' · ')[1]);
    expect(got).toEqual(['Bass', 'Baritone', 'Tenor', 'Alto', 'Mezzo-soprano', 'Soprano']);
  });
  it('the line that range alone is a guide lives in Help\'s "Good to know", under Your range', () => {
    const k = KNOW.find((x) => x.where === copy.train.range);
    expect(k?.lines).toEqual(['Range alone is a guide.', 'A real classification also depends on two things.', 'Where your voice sits comfortably.', 'How your voice sounds.']);
  });
});

describe('the profile\'s pages have addresses, and the old Coach tab lands on Your coaches', () => {
  it('addresses', () => {
    for (const r of ['/profile', '/profile/settings', '/profile/coaches', '/profile/coach/f818837c-afb1-40f6-85f2-9d28c194d928', '/profile/progress', '/profile/programs', '/profile/help', '/profile/xp'])
      expect(isRoute(r), r).toBe(true);
    expect(MOVED['/coach']).toBe('/profile/coaches');
  });
});
