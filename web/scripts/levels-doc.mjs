/* Writes the ladder into web/docs/levels.md, between <!-- ladder --> and
   <!-- /ladder -->, from the app's own data (core/levels). levels.test.ts
   checks the doc still matches. Run: node --import ./scripts/ai/ts-register.mjs scripts/levels-doc.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
const { ladderMarkdown, LEVEL_NAMES } = await import('../src/core/levels.ts');
const { copy } = await import('../src/core/copy.ts');
const { routineNames } = { routineNames: copy.routineNames };
const file = new URL('../docs/levels.md', import.meta.url);
const doc = readFileSync(file, 'utf8');
const a = doc.indexOf('<!-- ladder -->'), b = doc.indexOf('<!-- /ladder -->');
if (a < 0 || b < 0) throw new Error('no ladder markers in docs/levels.md');
writeFileSync(file, doc.slice(0, a) + '<!-- ladder -->\n\n' + ladderMarkdown(LEVEL_NAMES, (id) => copy.ex[id].name, undefined, (k) => routineNames[k] ?? k) + '\n<!-- /ladder -->' + doc.slice(b + '<!-- /ladder -->'.length));
console.log('docs/levels.md: ladder written');
