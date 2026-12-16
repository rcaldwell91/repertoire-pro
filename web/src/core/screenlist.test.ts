import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain node module, read by the picture tool too
import { ROWS, appAddresses, appScreens } from '../../tests/screen-list.mjs';

/* The full screen list (Build 18, Part 3, item 3): a pass means every screen. Fails when any row has no picture in
   web/docs/screens/all/, or when an address or a screen file in the app has no row, or when docs/screen-list.md is not
   the list as it stands. */
type Row = { id: string; who: string; screen: string; route: string; file: string };
const WEB = new URL('../../', import.meta.url);
const rows = ROWS as Row[];

/** what the list is missing, in words: rows with no picture, addresses and screens with no row */
export function gaps(list: Row[], addresses: { fixed: string[]; patterns: { name: string; re: RegExp }[] }, screens: string[],
  hasPicture: (file: string) => boolean): string[] {
  const out: string[] = [];
  const routes = new Set(list.map((r) => r.route));
  for (const a of addresses.fixed) if (!routes.has(a)) out.push('address with no row: ' + a);
  for (const p of addresses.patterns) if (!list.some((r) => p.re.test(r.route))) out.push('address with no row: ' + p.name);
  const shown = new Set(list.map((r) => r.screen));
  for (const s of screens) if (!shown.has(s)) out.push('screen with no row: ' + s);
  for (const r of list) if (!hasPicture(r.file)) out.push('row with no picture: ' + r.id);
  return out;
}
const picture = (f: string) => existsSync(new URL('docs/screens/all/' + f, WEB));

describe('the full screen list', () => {
  it('has one row per id, each with how to reach it and whether signed in', () => {
    const ids = rows.map((r) => r.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const r of rows) {
      expect(['out', 'in']).toContain(r.who);
      expect(r.file).toBe(r.id + '.jpg');
    }
  });
  it('has a row for every address and screen file in the app, and a picture for every row', () => {
    expect(gaps(rows, appAddresses(), appScreens(), picture)).toEqual([]);
  });
  it('has the result screen of every exercise, and every question of every lesson', () => {
    const src = readFileSync(new URL('src/core/exercises.ts', WEB), 'utf8');
    const listed = src.slice(src.indexOf('const LISTED'), src.indexOf('\n];', src.indexOf('const LISTED')));
    const ex = [...listed.matchAll(/(?:ex|leveled)\('([a-z0-9]+)'/g)].map((m) => m[1]);
    expect(ex.length).toBeGreaterThan(50);
    for (const id of ex) expect(rows.some((r) => r.id === 'ex-' + id + '-result-out')).toBe(true);
    const lessons = [...readFileSync(new URL('src/core/lessons.ts', WEB), 'utf8').matchAll(/^\s+id: '([a-z0-9]+)', area: '/gm)].map((m) => m[1]);
    for (const id of lessons) expect(rows.some((r) => r.id === 'lesson-' + id + '-out')).toBe(true);
  });
  it('catches a screen missing from the list (the check, tried on a list with one row taken out)', () => {
    const fixed = ['/home', '/home/week'];
    const list = rows.filter((r) => r.route === '/home' || r.route === '/home/week');
    expect(gaps(list, { fixed, patterns: [] }, ['HomePage', 'Weeks'], () => true)).toEqual([]);
    expect(gaps(list.filter((r) => r.screen !== 'Weeks'), { fixed, patterns: [] }, ['HomePage', 'Weeks'], () => true))
      .toEqual(['address with no row: /home/week', 'screen with no row: Weeks']);
    expect(gaps(list, { fixed, patterns: [] }, ['HomePage', 'Weeks'], (f) => f !== list[0].file)).toEqual(['row with no picture: ' + list[0].id]);
  });
  it('is written out, as it stands, in docs/screen-list.md', () => {
    const now = execFileSync(process.execPath, [new URL('tests/screen-list.mjs', WEB).pathname], { encoding: 'utf8' });
    expect(readFileSync(new URL('docs/screen-list.md', WEB), 'utf8')).toBe(now);
  });
});
