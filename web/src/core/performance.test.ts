import { describe, expect, it } from 'vitest';
import { daysBetween, perfDay, phaseOf, PART_MIN, SET_DAYS, WARMUP_MIN, type PerfSong, type Performance } from './performance';

const song = (id: string, parts: [string, number | null, boolean?][], seconds = 180): PerfSong => ({
  id, title: 'Song ' + id, seconds, parts: parts.map(([name, best, done]) => ({ id: id + '-' + name, name, best, done: !!done })),
});
const SET = [song('a', [['Verse 1', null], ['Chorus', 85], ['Bridge', 40]]), song('b', [['Verse 1', 60], ['Chorus', null]]), song('c', [])];
const P: Performance = { date: '2027-01-31', songs: ['a', 'b', 'c'], built: '2027-01-01' };

describe('Prepare for a performance: the phases', () => {
  it('counts whole days', () => {
    expect(daysBetween('2027-01-01', '2027-01-31')).toBe(30);
    expect(daysBetween('2027-01-31', '2027-01-30')).toBe(-1);
  });
  it('show day is warm-up only; the day before a light run; the last 5 days before that the whole set', () => {
    expect(phaseOf(P, '2027-01-31')).toBe('show');
    expect(phaseOf(P, '2027-01-30')).toBe('light');
    for (let d = 2; d <= SET_DAYS + 1; d++) expect(phaseOf(P, `2027-01-${String(31 - d).padStart(2, '0')}`)).toBe('set');
    expect(phaseOf(P, '2027-01-24')).not.toBe('set');
    expect(phaseOf(P, '2027-02-01')).toBeNull();
  });
  it('the early days: part by part, then the hard parts, then whole songs, in that order', () => {
    const seen = [] as string[];
    for (let d = 1; d <= 24; d++) {
      const ph = phaseOf(P, `2027-01-${String(d).padStart(2, '0')}`)!;
      if (seen[seen.length - 1] !== ph) seen.push(ph);
    }
    expect(seen).toEqual(['learn', 'hard', 'whole']);
  });
});

describe('Prepare for a performance: a day', () => {
  it('show day, and a sore voice: the warm-up only', () => {
    expect(perfDay(P, '2027-01-31', SET)!.work).toEqual([{ kind: 'warmup' }]);
    expect(perfDay(P, '2027-01-03', SET, 30, 'sore')!.work).toEqual([{ kind: 'warmup' }]);
  });
  it('learning: unnailed parts in set order, as many as fit; a song with no parts is learned whole', () => {
    const d = perfDay(P, '2027-01-02', SET, 20)!;
    expect(d.phase).toBe('learn');
    expect(d.work[0]).toEqual({ kind: 'warmup' });
    const names = d.work.slice(1).map((w) => (w.kind === 'part' ? w.song + ':' + w.name : w.kind));
    expect(names).toEqual(['a:Verse 1', 'a:Bridge']);
    expect(d.minutes).toBe(WARMUP_MIN + 2 * PART_MIN);
    const long = perfDay(P, '2027-01-02', SET, 60)!.work.slice(1).map((w) => (w.kind === 'part' ? w.song + ':' + w.name : w.kind === 'song' ? 'song:' + w.song : w.kind));
    expect(long).toEqual(['a:Verse 1', 'a:Bridge', 'b:Verse 1', 'b:Chorus', 'song:c']);
  });
  it('hard parts: the lowest best scores first; nailed ones left out', () => {
    const d = perfDay(P, '2027-01-14', SET, 60)!;
    expect(d.phase).toBe('hard');
    const parts = d.work.filter((w) => w.kind === 'part').map((w) => (w.kind === 'part' ? w.song + ':' + w.name : ''));
    expect(parts.slice(0, 4)).toEqual(['a:Verse 1', 'b:Chorus', 'a:Bridge', 'b:Verse 1']);
    expect(parts).not.toContain('a:Chorus');
  });
  it('whole songs: the weakest first', () => {
    const d = perfDay(P, '2027-01-22', SET, 60)!;
    expect(d.phase).toBe('whole');
    expect(d.work.slice(1).map((w) => (w.kind === 'song' ? w.song : w.kind))).toEqual(['c', 'b', 'a']);
  });
  it('the set days: the whole set in order, then the weakest parts with the time left', () => {
    const d = perfDay(P, '2027-01-27', SET, 30)!;
    expect(d.phase).toBe('set');
    expect(d.work[1]).toEqual({ kind: 'set', songs: ['a', 'b', 'c'] });
  });
  it('the day before: a light run of the set, nothing more', () => {
    expect(perfDay(P, '2027-01-30', SET, 60)!.work).toEqual([{ kind: 'warmup' }, { kind: 'set', songs: ['a', 'b', 'c'] }]);
  });
  it('a tired voice gets less time; at least one thing is always there', () => {
    const good = perfDay(P, '2027-01-02', SET, 30)!;
    const tired = perfDay(P, '2027-01-02', SET, 30, 'tired')!;
    expect(tired.work.length).toBeLessThan(good.work.length);
    expect(perfDay(P, '2027-01-02', SET, 5)!.work.length).toBe(2);
  });
  it('scores move the plan: a part nailed drops out of the learning days', () => {
    const better = [song('a', [['Verse 1', 90], ['Chorus', 85], ['Bridge', 40]]), SET[1], SET[2]];
    const names = perfDay(P, '2027-01-02', better, 20)!.work.slice(1).map((w) => (w.kind === 'part' ? w.name : ''));
    expect(names[0]).toBe('Bridge');
  });
});
