import { describe, expect, it } from 'vitest';
import { addTo, cleanName, holds, kindOfItems, kindsFor, make, matching, NAME_MAX, PLAYLIST_UNDO_MS, present, purge, readPlaylists, remove, removeFrom, rename, reorder, shown, undoRemove } from './playlists';

describe('playlists (Build 15, Part 7)', () => {
  const a = make([], 'a', '  Warm   set ', 1000, 'practice')!;
  it('make: a playlist with a tidy name and nothing on it; an empty name makes none', () => {
    expect(a).toEqual([{ id: 'a', name: 'Warm set', kind: 'practice', created: 1000, items: [] }]);
    expect(make([], 'l', 'Listen', 1)![0].kind).toBe('listen');
    expect(make(a, 'b', '   ', 2000)).toBeNull();
    expect(make(a, 'a', 'Again', 2000)).toBeNull();
    expect(cleanName('x'.repeat(200)).length).toBe(NAME_MAX);
  });
  it('rename: the new name is kept; an empty one changes nothing', () => {
    expect(rename(a, 'a', ' Gig ')[0].name).toBe('Gig');
    expect(rename(a, 'a', '  ')[0].name).toBe('Warm set');
    expect(rename(a, 'zz', 'Gig')[0].name).toBe('Warm set');
  });
  it('add a song and a take, each once, in the order added; remove one', () => {
    let all = addTo(a, 'a', { kind: 'song', id: 's1' });
    all = addTo(all, 'a', { kind: 'take', id: 't1' });
    all = addTo(all, 'a', { kind: 'song', id: 's1' });
    expect(all[0].items).toEqual([{ kind: 'song', id: 's1' }, { kind: 'take', id: 't1' }]);
    /* a take and a song with the same id are different things */
    expect(addTo(all, 'a', { kind: 'take', id: 's1' })[0].items.length).toBe(3);
    expect(removeFrom(all, 'a', { kind: 'song', id: 's1' })[0].items).toEqual([{ kind: 'take', id: 't1' }]);
  });
  it('delete: hidden at once, back with Undo, gone for good after the Undo moment', () => {
    const two = make(a, 'b', 'Second', 2000)!;
    const gone = remove(two, 'a', 5000);
    expect(shown(gone).map((p) => p.id)).toEqual(['b']);
    expect(shown(undoRemove(gone, 'a')).map((p) => p.id)).toEqual(['a', 'b']);
    expect(purge(gone, 5000 + PLAYLIST_UNDO_MS - 1).length).toBe(2);
    expect(purge(gone, 5000 + PLAYLIST_UNDO_MS).map((p) => p.id)).toEqual(['b']);
  });
  it('what was kept is read safely: junk is dropped, good ones stay', () => {
    expect(readPlaylists(null)).toEqual([]);
    expect(readPlaylists('x')).toEqual([]);
    const got = readPlaylists([{ id: 'a', name: 'Ok', created: 1, items: [{ kind: 'song', id: 's' }, { kind: 'x', id: 'y' }, 3] }, { id: 5, name: 'bad' }, { id: 'c', name: '  ' }, null]);
    /* made before kinds: songs only is a listening playlist */
    expect(got).toEqual([{ id: 'a', name: 'Ok', kind: 'listen', created: 1, items: [{ kind: 'song', id: 's' }] }]);
  });
  it('a song or take no longer on the phone is skipped when shown, and stays on the list', () => {
    const all = addTo(addTo(a, 'a', { kind: 'song', id: 's1' }), 'a', { kind: 'take', id: 't1' });
    expect(present(all[0], (i) => i.id !== 's1')).toEqual([{ kind: 'take', id: 't1' }]);
    expect(all[0].items.length).toBe(2);
  });
  it('three kinds, each holding its own things (Build 16, Part 5)', () => {
    const song = { kind: 'song' as const, id: 's' }, take = { kind: 'take' as const, id: 't' }, warm = { kind: 'warmup' as const, id: 'liptrill' };
    const part = { kind: 'part' as const, id: 'song1/p2' }, ex = { kind: 'exercise' as const, id: 'hiss' };
    expect(kindsFor(song)).toEqual(['listen', 'practice']);
    expect(kindsFor(take)).toEqual(['takes', 'practice']);
    expect([warm, part, ex].map(kindsFor)).toEqual([['practice'], ['practice'], ['practice']]);
    const l = make([], 'l', 'Car', 1, 'listen')!;
    expect(addTo(l, 'l', take)[0].items).toEqual([]);
    expect(addTo(l, 'l', song)[0].items).toEqual([song]);
    expect(holds('takes', song)).toBe(false);
    /* old playlists read by what they hold */
    expect([kindOfItems([song]), kindOfItems([take]), kindOfItems([song, take]), kindOfItems([])]).toEqual(['listen', 'takes', 'practice', 'listen']);
  });
  it('reorder: the same items in a new order; anything else is refused', () => {
    let all = addTo(addTo(addTo(a, 'a', { kind: 'warmup', id: 'liptrill' }), 'a', { kind: 'exercise', id: 'hiss' }), 'a', { kind: 'song', id: 's1' });
    const turned = [...all[0].items].reverse();
    all = reorder(all, 'a', turned);
    expect(all[0].items).toEqual(turned);
    expect(reorder(all, 'a', turned.slice(1))[0].items).toEqual(turned);
    expect(reorder(all, 'a', [...turned.slice(1), { kind: 'song', id: 'other' }])[0].items).toEqual(turned);
  });
  it('search: case and accents ignored; nothing typed shows everything', () => {
    const names = ['Café del Mar', 'Car warm-up', 'Home workout'];
    expect(matching(names, 'cafe', (x) => x)).toEqual(['Café del Mar']);
    expect(matching(names, ' CAR ', (x) => x)).toEqual(['Car warm-up']);
    expect(matching(names, '', (x) => x)).toEqual(names);
  });
});
