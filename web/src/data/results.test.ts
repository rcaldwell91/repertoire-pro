import { beforeEach, describe, expect, it } from 'vitest';

/* Big build 8, Part 2 (the tracking audit): a result kept on the phone that
   the account already has (its answer was lost on the way) is counted once,
   and an unsent one is never dropped by the phone's 200 limit. */
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: () => null,
  length: 0,
};
const { keptResults, unsentMine } = await import('./results');

const row = (id: string, online: boolean, by = 'me') => ({ id, kind: 'practice', label: 'Mum', app_ex_id: 'mum', created_at: '2026-12-08T10:00:00Z', online, by });

describe('results kept on the phone (Big build 8, Part 2)', () => {
  beforeEach(() => store.clear());

  it("an unsent copy the account already has isn't counted again; one it lacks is", () => {
    store.set('rp.results', JSON.stringify([row('a', false), row('b', false), row('c', true), row('d', false, 'someone')]));
    expect(unsentMine('me', new Set(['a'])).map((r) => r.id)).toEqual(['b']);
  });

  it('keeps every unsent result past the newest 200', async () => {
    const old = Array.from({ length: 200 }, (_, i) => row('s' + i, true));
    store.set('rp.results', JSON.stringify([...old, row('unsent', false)]));
    /* saving one more, signed out (no account in a unit test): the oldest sent one goes, the unsent stays */
    const { saveResult } = await import('./results');
    await saveResult({ kind: 'practice', label: 'Mum', app_ex_id: 'mum' });
    const ids = keptResults().map((r) => r.id);
    expect(ids).toContain('unsent');
    expect(ids).not.toContain('s199');
    expect(ids.length).toBe(201);
  });
});
