import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REACH, type Reach } from './reach';

/* Robert, 13 Dec (Build 15): "Every action in web/docs/actions.md must still be reachable after this build. Add a
   check that walks each one from the new screens." The walks are in reach.ts (walked by tests/reach.test.mjs); this
   holds that list to docs/actions.md both ways, so a row can't be added to the doc, or dropped from the walk, quietly. */
const WEB = new URL('../../', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, WEB), 'utf8');

interface Row { thing: string; action: string; mark: string; where: string }

export function rowsOf(doc: string): Row[] {
  const rows: Row[] = [];
  let thing = '';
  for (const line of doc.split('\n')) {
    const h = /^## (.+)$/.exec(line);
    if (h) thing = h[1].trim();
    const cells = line.split('|').map((c) => c.trim());
    /* | Action | Mark | Where it is now | Note | */
    if (!thing || cells.length < 6 || cells[1] === 'Action' || /^-+$/.test(cells[1]) || cells[1] === 'It was') continue;
    if (thing.startsWith('What moved')) continue;
    rows.push({ thing, action: cells[1], mark: cells[2], where: cells[3] });
  }
  return rows;
}

const works = (mark: string) => /^(there|built)/.test(mark);
const key = (r: { thing: string; action: string }) => r.thing + ' | ' + r.action;

function checkExists(ref: string): string | null {
  const at = ref.indexOf(':');
  const suite = ref.slice(0, at), rest = ref.slice(at + 1);
  if (suite === 'unit') {
    const i = rest.indexOf(':');
    const file = 'src/' + rest.slice(0, i);
    if (!existsSync(new URL(file, WEB))) return 'no such test file: ' + file;
    return read(file).replace(/\\/g, '').includes(rest.slice(i + 1)) ? null : `no test "${rest.slice(i + 1)}" in ${file}`;
  }
  const file = `tests/${suite}.test.mjs`;
  if (!existsSync(new URL(file, WEB))) return 'no such suite: ' + file;
  return read(file).includes(`'${rest}'`) ? null : `no check "${rest}" in ${file}`;
}

export function problems(doc: string, list: readonly Reach[]): string[] {
  const out: string[] = [];
  const rows = rowsOf(doc);
  if (rows.length < 80) out.push(`only ${rows.length} actions read from the doc`);
  const listed = new Map(list.map((r) => [key(r), r]));
  if (listed.size !== list.length) out.push('an action is in the list twice');
  for (const row of rows) {
    const r = listed.get(key(row));
    if (works(row.mark)) {
      if (!r) out.push('in the doc as working, with no walk: ' + key(row));
      if (!row.where) out.push('the doc does not say where it is now: ' + key(row));
      if (r?.see && row.where === 'by itself') out.push('walked, but the doc says the app does it by itself: ' + key(row));
    } else if (r) {
      out.push(`walked, but the doc marks it "${row.mark}": ` + key(row));
    }
  }
  const inDoc = new Set(rows.map(key));
  for (const r of list) {
    if (!inDoc.has(key(r))) out.push('walked, but not in the doc: ' + key(r));
    const kinds = [r.see ? 1 : 0, r.self ? 1 : 0, r.own ? 1 : 0, r.unproved ? 1 : 0].reduce((a, b) => a + b, 0);
    if (kinds !== 1) out.push('one of a walk, self, own or unproved, not ' + kinds + ': ' + key(r));
    if (r.see && !r.taps) out.push('a walk needs its taps: ' + key(r));
    if ((r.self || r.own) && !r.why) out.push('say why there is no walk: ' + key(r));
    for (const ref of [r.self, r.own]) {
      const bad = ref ? checkExists(ref) : null;
      if (bad) out.push(bad + ' (' + key(r) + ')');
    }
    /* a walk only taps: never an address */
    for (const t of r.taps ?? []) if (typeof t === 'string' && /^#\/|^\/|location/.test(t)) out.push('a walk taps, it never types an address: ' + key(r));
  }
  return out;
}

describe('every action in docs/actions.md is reached from the new screens', () => {
  it('has a walk, or a check of its own, for every action the doc marks there or built, and none for the rest', () => {
    expect(problems(read('docs/actions.md'), REACH)).toEqual([]);
  });

  it('most are walked by taps; the ones with nothing proving them are few and said', () => {
    const walked = REACH.filter((r) => r.see).length;
    expect(walked).toBeGreaterThan(REACH.length / 2);
    expect(REACH.filter((r) => r.unproved).map(key)).toEqual(['Levels and Level-up tests | On another phone', 'Set-up answers | On another phone', 'Song parts (Practice a part of a song, Build 16 Part 3) | Send your best to your coach']);
  });

  it('catches a working action with no walk, a walk for a missing one, a check that does not exist and a typed address (it can fail)', () => {
    const doc = read('docs/actions.md');
    expect(problems(doc + '\n## Songs\n\n| Action | Mark | Where it is now | Note |\n|---|---|---|---|\n| Print | there | Sing | |\n', REACH)).toEqual(['in the doc as working, with no walk: Songs | Print']);
    expect(problems(doc.replace('| Rename | built tonight | Sing › Library › hold', '| Rename | missing | Sing › Library › hold'), REACH)).toEqual(['walked, but the doc marks it "missing": Songs | Rename']);
    expect(problems(doc, REACH.map((r) => (r.self === 'songlist:add-clean-name' ? { ...r, self: 'songlist:no-such-check' } : r))).length).toBe(1);
    expect(problems(doc, REACH.map((r) => (r.action === 'Open' && r.thing === 'Songs' ? { ...r, taps: ['#/library'] } : r))).length).toBe(1);
    expect(problems(doc, REACH.filter((r) => !(r.thing === 'Songs' && r.action === 'Rename')))).toEqual(['in the doc as working, with no walk: Songs | Rename']);
  });
});
