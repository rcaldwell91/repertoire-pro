import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/* Build 17 (the look, from the pictures): every box to type in or pick from is the app's own box (.input: the card
   color, a line round it, rounded, 44 tall). Ten had been the browser's plain grey box, some under 44 tall. */
const ROOTS = ['src/screens', 'src/ui'];
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? files(join(dir, d.name)) : d.name.endsWith('.tsx') && !d.name.includes('.test.') ? [join(dir, d.name)] : []);
const NOT_BOXES = /type=["'](checkbox|radio|range|file|hidden)["']/;

/** each <input>, <textarea> or <select> tag in the source that is a box and lacks the app's class */
export function plainBoxes(src: string, name = ''): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(/<(input|textarea|select)\b([^>]*)/g)) {
    const attrs = m[2];
    if (NOT_BOXES.test(attrs)) continue;
    if (/className=(["'][^"']*\binput\b|\{[^}]*\binput\b)/.test(attrs)) continue;
    out.push(`${name} <${m[1]}${(/id=["']([^"']+)/.exec(attrs)?.[1] ?? '').replace(/^/, ' #')}>`);
  }
  return out;
}

describe('every box to type in or pick from is the app\'s own', () => {
  it('in every screen and part of a screen', () => {
    const bad = ROOTS.flatMap((r) => files(r)).flatMap((f) => plainBoxes(readFileSync(f, 'utf8'), f));
    expect(bad).toEqual([]);
  });
  it('catches a plain box (its own broken build)', () => {
    expect(plainBoxes('<textarea id="x" rows={2} />')).toHaveLength(1);
    expect(plainBoxes('<select id="y" value={v}>')).toHaveLength(1);
    expect(plainBoxes('<input className="input" id="z" />')).toHaveLength(0);
    expect(plainBoxes('<input type="checkbox" id="c" />')).toHaveLength(0);
  });
});
