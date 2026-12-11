import { beforeEach, describe, expect, it, vi } from 'vitest';

/* Build 13, Part 1 (Robert, 11 Dec): a free singer's scores, kept on the phone, are never sent to the account later by
   the catch-up sender. Only the practice day goes up, for the streak. */
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: () => null,
  length: 0,
};
const sent: { inserts: unknown[]; upserts: unknown[]; days: string[] } = { inserts: [], upserts: [], days: [] };
let remembers = false;
vi.mock('./billing', () => ({ givesNow: () => ({ remembers }) }));
vi.mock('./auth', () => ({
  user: () => ({ id: 'me' }),
  onUser: () => () => undefined,
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) },
    from: () => ({
      insert: async (r: unknown) => { sent.inserts.push(r); return { error: null }; },
      upsert: async (r: unknown) => { sent.upserts.push(r); return { error: null }; },
    }),
    rpc: async (fn: string, args: { p_day: string }) => { if (fn === 'mark_practised') sent.days.push(args.p_day); return { error: null }; },
  },
}));
const { keptResults, saveResult, sendResults } = await import('./results');

describe('free-plan scores stay on the phone (Build 13)', () => {
  beforeEach(() => { store.clear(); sent.inserts = []; sent.upserts = []; sent.days = []; remembers = false; });

  it('a free result is never inserted or sent later; only its day goes up, once', async () => {
    await saveResult({ kind: 'practice', label: 'Mum', app_ex_id: 'mum' });
    await sendResults();
    await sendResults();
    expect(sent.inserts).toEqual([]);
    expect(sent.upserts).toEqual([]);
    expect(sent.days.length).toBe(1);
    const k = keptResults()[0];
    expect(k.free).toBe(true);
    expect(k.dayMarked).toBe(true);
    expect(k.online).toBe(false);
  });

  it('after paying again, the free results still never go up; a paid one does', async () => {
    await saveResult({ kind: 'practice', label: 'Mum', app_ex_id: 'mum' });
    remembers = true;
    await sendResults();
    expect(sent.upserts).toEqual([]);
    await saveResult({ kind: 'practice', label: 'Hiss', app_ex_id: 'hiss' });
    expect(sent.inserts.length).toBe(1);
  });

  it('while scores are not kept, an older unsent paid result waits (it goes when they pay again)', async () => {
    store.set('rp.results', JSON.stringify([{ id: 'old', kind: 'practice', label: 'Mum', app_ex_id: 'mum', created_at: '2026-12-01T10:00:00Z', online: false, by: 'me' }]));
    await sendResults();
    expect(sent.upserts).toEqual([]);
    remembers = true;
    await sendResults();
    expect(sent.upserts.length).toBe(1);
  });
});
