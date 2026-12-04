/* Writes both preset programs, block by block, to REPORTS/2026-12-04-programs.md
   for Robert and his singers to review (Big build 3, Part 3: "List every choice
   you made"). The words come from the app's own program data. Run:
   node scripts/programs-report.mjs */
import { writeFileSync } from 'node:fs';
import { PROGRAMS, OFFERS_FROM } from '../src/core/programs.ts';
import { PROGRAM_TUNING, lessonDays } from '../src/core/program-tuning.ts';
import { copy } from '../src/core/copy.ts';
import { LESSONS } from '../src/core/lessons.ts';

const lvl = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' };
const role = { body: 'Body and breath', warmup: 'Warm-up', focus: 'Focus', song: 'Song', cooldown: 'Cool-down' };
const name = (id) => copy.ex[id]?.name ?? id;
const lesson = (id) => LESSONS.find((l) => l.id === id)?.title ?? id;
const out = ['# The preset programs, block by block (DRAFT for review)', '',
  'Written 4 Dec 2026 for Robert\'s Big build 3. Generated from the app\'s own program data (web/src/core/programs.ts), so this is exactly what the app plans. Both programs are drafts for Robert and his singers. The rules they keep are in web/docs/programs.md.', '',
  '## The numbers, in one setting', '',
  `- A move up is offered after ${PROGRAM_TUNING.moveUpPct}% or more at the same level on ${PROGRAM_TUNING.moveUpSessions} sessions over ${PROGRAM_TUNING.moveUpDays} separate days (the research report's advancement mark). After ${PROGRAM_TUNING.goodDaysToBringForward} "good" check-ins in a row: ${PROGRAM_TUNING.broughtForwardSessions} sessions on ${PROGRAM_TUNING.broughtForwardDays} day.`,
  `- A day: ${PROGRAM_TUNING.dayMins.min} to ${PROGRAM_TUNING.dayMins.max} minutes; body ${PROGRAM_TUNING.roleMins.body}, warm-up ${PROGRAM_TUNING.roleMins.warmup}, focus ${PROGRAM_TUNING.roleMins.focus}, song ${PROGRAM_TUNING.roleMins.song}, cool-down ${PROGRAM_TUNING.roleMins.cooldown} (each within ${PROGRAM_TUNING.roleSlack}).`,
  `- A lighter block at least every ${PROGRAM_TUNING.blocksBeforeLight + 1} blocks. A Learn lesson on the 2nd and 5th day of each week.`, ''];
for (const p of PROGRAMS) {
  out.push(`## ${p.name} (${p.days} days, DRAFT)`, '', p.line, '', '**Goals** (tested on the first day and the last):', '',
    ...p.goals.map((g) => `- ${g.line} Measured by ${name(g.test.ex)} at ${lvl[g.test.level]}, by its ${g.test.by === 'pct' ? 'score (%)' : g.test.by === 'seconds' ? 'time (s)' : 'top note'}.`), '',
    `**Moving up** is offered from day ${(OFFERS_FROM[p.id] ?? 0) + 1}.${p.next ? ` At the end it offers the next program: ${PROGRAMS.find((x) => x.id === p.next)?.name}.` : ''}`, '');
  let day = 1;
  p.blocks.forEach((b, i) => {
    out.push(`### Block ${i + 1}: days ${day} to ${day + b.days - 1}, ${b.focus}${b.light ? ' (lighter)' : ''}`, '');
    for (const x of b.parts) out.push(`- ${role[x.role]}: ${x.kind === 'ex' ? `${name(x.id)} at ${lvl[x.level]}` : x.to === 'line' ? 'Practice a line (the hardest line: on "mum", then with the words)' : 'Practice a part (a longer section)'}, ${x.mins} min`);
    out.push('');
    day += b.days;
  });
  out.push('**Learn lessons**, in order, on days ' + lessonDays(p.days).map((d) => d + 1).join(', ') + ':', '', p.lessons.map(lesson).join('; '), '');
}
writeFileSync(new URL('../../REPORTS/2026-12-04-programs.md', import.meta.url), out.join('\n'));
console.log('wrote', out.length, 'lines');
