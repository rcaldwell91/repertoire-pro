/* Writes Coach me's rules table into web/docs/coach.md, between <!-- rules -->
   and <!-- /rules -->, from core/coach COACH_RULES; coach.test.ts checks it.
   Run: node --import ./scripts/ai/ts-register.mjs scripts/coach-doc.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
const { coachTable } = await import('../src/core/coach.ts');
const file = new URL('../docs/coach.md', import.meta.url);
const doc = readFileSync(file, 'utf8');
const a = doc.indexOf('<!-- rules -->'), b = doc.indexOf('<!-- /rules -->');
writeFileSync(file, doc.slice(0, a) + '<!-- rules -->\n\n' + coachTable() + '\n<!-- /rules -->' + doc.slice(b + '<!-- /rules -->'.length));
console.log('docs/coach.md: rules written');
