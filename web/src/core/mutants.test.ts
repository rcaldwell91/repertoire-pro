import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/* Every broken build (scripts/mutate-app.mjs) must still apply to today's code.
   Build 13: nine of them pointed at text that had since changed, so they could
   not run, and nothing said so until a full broken-build run reached them. */
const WEB = new URL('../../', import.meta.url);

type Mutant = { test?: string; what: string; file: string; from: string; to: string; and?: { file: string; from: string; to: string } };

function mutants(): Mutant[] {
  const src = readFileSync(new URL('scripts/mutate-app.mjs', WEB), 'utf8');
  const at = src.search(/^const MUTATIONS = \[/m);
  /* the file-name shorthands the list uses (const E = 'src/...') */
  const names = src.slice(0, at).split('\n').filter((l) => /^const [A-Z]+ = '[^']*';$/.test(l)).join('\n');
  const start = src.indexOf('[', at);
  const end = src.indexOf('\n];', start);
  return new Function(names + '\nreturn ' + src.slice(start, end + 2) + ';')() as Mutant[];
}

describe('broken builds', () => {
  it('each one still applies to the code it breaks', () => {
    const list = mutants();
    expect(list.length).toBeGreaterThan(500);
    const stale = list.flatMap((m) => [m, ...(m.and ? [m.and] : [])].filter((e) => !readFileSync(new URL(e.file, WEB), 'utf8').includes(e.from))
      .map(() => `${m.test ?? 'browser'}: ${m.what}`));
    expect(stale).toEqual([]);
  });
});
