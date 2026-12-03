import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { closeness, cleanName, Follow, freeName, inView, readout, EDGE, FREE_KEY, GLIDE_S, ON_WITHIN, READ_S, STALE_S } from './freesing';
import { lineResultRow, LINE_ID, LINE_VERSION } from './results';
import { passCounts, passScores } from './practise';
import { rightCount, rightPct, MIN_SCORED } from './takes';
import { copy } from './copy';
import { isRoute } from '../shell/router';

/* Robert, 1 Dec: Free sing (the old app's Pitch Tracker), and Practise a
   line's scores saved as results. */

/** your line: a reading every 0.05 s, `m(t)` from `a` to `b` seconds */
const line = (a: number, b: number, m: (t: number) => number) => {
  const t: number[] = [], v: number[] = [];
  for (let x = a; x <= b + 1e-9; x += 0.05) {
    t.push(+x.toFixed(2));
    v.push(m(x));
  }
  return { t, m: v };
};

describe('Free sing: the note, and how close', () => {
  it('names the nearest note, and says on, a bit high or a bit low from the last 0.3 s held', () => {
    const at = (d: number) => {
      const l = line(0, 2, () => 57 + d);
      return readout(l.t, l.m, 2.05);
    };
    expect(at(0)).toEqual({ note: 57, d: 0 });
    expect(closeness(at(0)!.d)).toBe('on');
    expect(closeness(at(0.15)!.d)).toBe('on');
    expect(closeness(at(-0.15)!.d)).toBe('on');
    expect(closeness(at(0.3)!.d)).toBe('high');
    expect(closeness(at(-0.3)!.d)).toBe('low');
    expect(at(0.45)!.note).toBe(57);
    expect(at(-0.45)!.note).toBe(57);
    expect(at(0.55)!.note).toBe(58);
    expect(at(0.3)!.d).toBeCloseTo(0.3, 6);
  });

  it('"On the note" is within a fifth of a half step (20 cents), as measured on real held notes', () => {
    expect(ON_WITHIN).toBe(0.2);
    expect(READ_S).toBe(0.3);
    expect(closeness(0.2)).toBe('on');
    expect(closeness(0.21)).toBe('high');
    expect(closeness(-0.21)).toBe('low');
    expect(closeness(null)).toBeNull();
  });

  it('averages the held stretch, so a wobble around the note still reads on', () => {
    const l = line(0, 2, (t) => 60 + 0.4 * Math.sin(2 * Math.PI * 5.5 * t));
    const r = readout(l.t, l.m, 2.02)!;
    expect(r.note).toBe(60);
    expect(closeness(r.d)).toBe('on');
  });

  it('on a slide: the note it is passing, and no closeness', () => {
    const l = line(0, 1, (t) => 55 + 6 * t);
    const r = readout(l.t, l.m, 1.02)!;
    expect(r.note).toBe(61);
    expect(r.d).toBeNull();
  });

  it('a stretch broken by another note or a gap has no closeness, even with readings missing', () => {
    /* the readings came unevenly: the last two 0.245 s apart, and the one before them off the note */
    expect(readout([1.6, 1.65, 1.7, 1.72, 1.755, 2.0], [60, 60, 60, 61, 60, 60], 2.0)!.d).toBeNull();
    expect(readout([1.6, 1.65, 1.7, 1.72, 1.755, 2.0], [60, 60, 60, NaN, 60, 60], 2.0)!.d).toBeNull();
    expect(readout([1.6, 1.65, 1.7, 1.72, 1.755, 2.0], [60, 60, 60, 60, 60, 60], 2.0)!.d).toBe(0);
  });

  it('a note just begun has a name but no closeness until it has held for the stretch', () => {
    const l = line(0, 0.1, () => 64.3);
    const r = readout(l.t, l.m, 0.12)!;
    expect(r.note).toBe(64);
    expect(r.d).toBeNull();
  });

  it('nothing when nothing is sung now: silence, or a reading gone stale', () => {
    const l = line(0, 1, () => 60);
    expect(readout(l.t, l.m, 1 + STALE_S + 0.01)).toBeNull();
    expect(readout([], [], 0)).toBeNull();
    const quiet = { t: [...l.t, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3], m: [...l.m, NaN, NaN, NaN, NaN, NaN, NaN] };
    expect(readout(quiet.t, quiet.m, 1.32)).toBeNull();
  });

  it('any part of any range: a bass\'s low E and a soprano\'s high C read the same way', () => {
    for (const m of [40, 84]) {
      const l = line(0, 1, () => m + 0.3);
      const r = readout(l.t, l.m, 1.02)!;
      expect(r.note).toBe(m);
      expect(closeness(r.d)).toBe('high');
    }
  });
});

describe('Free sing: the map follows the voice, never zooming', () => {
  const SPAN = 14;
  it('goes straight to the first note sung, wherever it is', () => {
    const f = new Follow(60);
    expect(f.at(0, SPAN, NaN, NaN)).toBe(60);
    expect(f.at(0.1, SPAN, 40, 40)).toBe(40);
    const g = new Follow(60);
    expect(g.at(0.1, SPAN, 84, 84)).toBe(84);
  });

  it('stays put while the notes sit inside it, then glides to them', () => {
    const f = new Follow(60);
    f.at(0, SPAN, 60, 60);
    /* still inside, with EDGE to spare: no move */
    expect(f.at(1, SPAN, 60 + SPAN / 2 - EDGE - 0.1, 60 + SPAN / 2 - EDGE - 0.1)).toBe(60);
    expect(f.moves).toBe(0);
    /* past the edge: a glide, over GLIDE_S */
    expect(f.at(2, SPAN, 70, 70)).toBe(60);
    const half = f.at(2 + GLIDE_S / 2, SPAN, 70, 70);
    expect(half).toBeGreaterThan(60);
    expect(half).toBeLessThan(70);
    expect(f.at(2 + GLIDE_S, SPAN, 70, 70)).toBe(70);
    expect(f.moves).toBe(1);
  });

  it('a new session waits for its first note again, and goes straight there', () => {
    const f = new Follow(60);
    f.at(0, SPAN, 60, 60);
    f.restart();
    expect(f.at(5, SPAN, 45, 45)).toBe(45);
  });

  it('keeps your last second in view, and a saved take\'s next two seconds, as much as fits', () => {
    const you = line(0, 2, (t) => (t < 1.5 ? 50 : 52));
    expect(inView(2, SPAN, you.t, you.m)).toEqual([50, 52]);
    const take = line(0, 6, (t) => (t < 3.5 ? 55 : 70));
    expect(inView(2, SPAN, you.t, you.m, take.t, take.m)).toEqual([50, 55]);
    /* a leap wider than the view: the nearer notes only */
    expect(inView(3, SPAN, you.t, you.m, take.t, take.m)[1]).toBeLessThan(70);
    expect(inView(10, SPAN, you.t, you.m).every(Number.isNaN)).toBe(true);
  });
});

describe('Free sing: takes', () => {
  it('kept under their own key, named by the singer', () => {
    expect(FREE_KEY).toBe('free');
    expect(freeName(new Date(2026, 11, 1, 9, 5))).toBe('Free sing, 1 Dec, 09:05');
    expect(cleanName('  My   high  C  ', 'x')).toBe('My high C');
    expect(cleanName('   ', 'Free sing, 1 Dec, 09:05')).toBe('Free sing, 1 Dec, 09:05');
    expect(cleanName('a'.repeat(200), 'x')).toHaveLength(80);
  });

  it('kept apart from songs: never listed under a song, even one named the same', () => {
    const code = readFileSync('src/data/takes.ts', 'utf8');
    expect(code).toMatch(/songId === FREE_KEY \? !!t\.free/);
    expect(code).toMatch(/!t\.free && \(songId == null/);
    expect(code).toMatch(/app: t\.free \? 'free'/);
    expect(code).toMatch(/\['learn', 'train', 'free'\]/);
  });

  it('one door on Sing, with its own address, and every word plain', () => {
    expect(isRoute('/sing/free')).toBe(true);
    const page = readFileSync('src/screens/SingPage.tsx', 'utf8');
    expect(page).toMatch(/navigate\('\/sing\/free'/);
    expect(page).not.toMatch(/pitchTracker/);
    expect(copy.sing.freeSing).toBe('Free sing');
  });

  it('takes nothing from anywhere: no address fetched from the page', () => {
    for (const f of ['src/screens/FreeSing.tsx', 'src/core/freesing.ts']) {
      expect(readFileSync(f, 'utf8')).not.toMatch(/fetch\(|XMLHttpRequest|https?:\/\//);
    }
  });
});

describe('Practise a line: each step saved as a result (Robert, 1 Dec)', () => {
  const singer = Float32Array.from({ length: 200 }, () => 60);
  const sung = (m: number) => line(1, 3, () => m);

  it('counts right notes the same way as the %', () => {
    const a = sung(60);
    expect(rightCount(a.t, a.m, singer, 0.05, false)).toEqual({ hit: a.t.length, n: a.t.length });
    expect(rightPct(a.t, a.m, singer, 0.05, false)).toBe(100);
    const few = line(1, 1.5, () => 60);
    expect(few.t.length).toBeLessThan(MIN_SCORED);
    expect(rightCount(few.t, few.m, singer, 0.05, false)).toBeNull();
    const st = { start: 1, end: 3 };
    expect(passScores([sung(60), sung(62)], st, singer, 0.05, false)).toEqual([100, 0]);
    expect(passCounts([sung(60), sung(62)], st, singer, 0.05, false).map((c) => c && c.hit)).toEqual([41, 0]);
  });

  it('the step, the line, the song and both times through, with the right notes over both', () => {
    const row = lineResultRow('Practise a line', { song: 'All of Me', line: { n: 10, to: 10, of: 48, start: 59.95, end: 64.45 }, step: 'sound', sound: 'mum' },
      [{ hit: 30, n: 40 }, { hit: 20, n: 40 }], 2)!;
    expect(row).toEqual({ kind: 'practice', label: 'Practise a line', app_ex_id: LINE_ID, score: 50, out_of: 80, pct: 63,
      details: { song: 'All of Me', line: { n: 10, to: 10, of: 48, start: 59.95, end: 64.45 }, step: 'sound', sound: 'mum', passes: [75, 50], v: LINE_VERSION } });
  });

  it('a time through not reached, or with too little sung, has no % and does not count', () => {
    const d = { song: 'S', line: { n: 1, to: 2, of: 5, start: 0, end: 9 }, step: 'notes' as const };
    expect((lineResultRow('L', d, [{ hit: 10, n: 20 }], 1)!.details as { passes: unknown }).passes).toEqual([50, null]);
    expect(lineResultRow('L', d, [{ hit: 10, n: 20 }, null], 2)!.pct).toBe(50);
    expect(lineResultRow('L', d, [{ hit: 10, n: 20 }, { hit: 20, n: 20 }], 1)!.out_of).toBe(20);
    /* nothing scored (no mic, or too little sung): nothing saved */
    expect(lineResultRow('L', d, [null, null], 2)).toBeNull();
    expect(lineResultRow('L', d, [], 0)).toBeNull();
  });

  it('the database: one optional column, nothing else changed', () => {
    const sql = readFileSync('scripts/db/2026-12-01-results-details.sql', 'utf8');
    const code = sql.split('\n').filter((l) => !l.startsWith('--')).join('\n').toLowerCase();
    expect(code).toMatch(/alter table public\.results add column if not exists details jsonb/);
    expect(code).toMatch(/jsonb_typeof\(details\) = 'object'/);
    expect(code).toMatch(/octet_length\(details::text\) <= 2000/);
    expect(code).not.toMatch(/policy|grant|revoke|delete|update|drop|insert/);
  });

  it('saved where each run ends, as Train saves', () => {
    const page = readFileSync('src/screens/PractiseLine.tsx', 'utf8');
    expect(page).toMatch(/void saveResult\(row\)/);
    expect(page).toMatch(/lineResultRow\(copy\.line\.title/);
  });
});
