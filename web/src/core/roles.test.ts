import { describe, expect, it } from 'vitest';
import { POWERS, showsTeam, toolsFor } from './roles';

describe('roles (3 Dec): what the app shows for what the server said', () => {
  it('no role, or no answer: nothing', () => {
    expect(toolsFor(null)).toEqual([]);
    expect(toolsFor({ role: null, powers: [] })).toEqual([]);
    expect(showsTeam(null)).toBe(false);
  });
  it('the owner: every tool', () => {
    expect(toolsFor({ role: 'owner', powers: [] })).toEqual(POWERS);
    expect(showsTeam({ role: 'owner', powers: [] })).toBe(true);
  });
  it('an admin: only the powers switched on, one by one', () => {
    expect(toolsFor({ role: 'admin', powers: [] })).toEqual([]);
    expect(toolsFor({ role: 'admin', powers: ['close_accounts'] })).toEqual(['close_accounts']);
  });
  it('a content designer: no power over people', () => {
    expect(toolsFor({ role: 'content_designer', powers: ['close_accounts'] })).toEqual([]);
    expect(showsTeam({ role: 'content_designer', powers: [] })).toBe(false);
  });
  it('prices and getting paid are never powers', () => {
    expect(POWERS.some((p) => /price|pay|money|billing/.test(p))).toBe(false);
  });
});
