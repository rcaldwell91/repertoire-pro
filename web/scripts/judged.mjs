/* Writes core/levels.ts JUDGED from the accuracy report (scripts/accuracy-report.mjs --json):
   the exercises, at each difficulty, the audit put in "judge". Run:
   node scripts/judged.mjs report.json */
import { readFileSync, writeFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const by = {};
for (const r of rows) if (r.group === 'judge') (by[r.id] ??= []).push(r.level);
const body = Object.entries(by).sort(([a], [b]) => a.localeCompare(b)).map(([id, ls]) => `  ${id}: [${[...new Set(ls)].sort().join(', ')}],`).join('\n');
const file = new URL('../src/core/levels.ts', import.meta.url);
const s = readFileSync(file, 'utf8');
const a = s.indexOf('export const JUDGED: Readonly<Record<string, readonly Level[]>> = {');
const b = s.indexOf('};', a);
writeFileSync(file, s.slice(0, a) + 'export const JUDGED: Readonly<Record<string, readonly Level[]>> = {\n' + body + '\n' + s.slice(b));
console.log(Object.keys(by).length + ' exercises judged');
