/* Writes every Learn lesson's full text to REPORTS/2026-12-03-learn/ for
   Robert and his singers to review (Robert, 3 Dec, Part C). Run:
   node scripts/lessons-report.mjs. The words come from src/core/lessons.ts
   itself, so the review copy is the app's own. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { AREAS, LESSONS, LISTEN_WORDS, NOT_CARRIED, lessonsIn } from '../src/core/lessons.ts';
import { copy } from '../src/core/copy.ts';
import { OFF_CENTS, LISTEN_ROUND } from '../src/core/learn-games.ts';

const OUT = new URL('../../REPORTS/2026-12-03-learn/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const LISTEN = {
  highlow: 'Played: two notes; the singer taps whether the second was Higher or Lower.',
  sharpflat: `Played: a note, then the same note on, or ${OFF_CENTS} cents (a quarter step) sharp or flat; the singer taps Flat, On or Sharp before anything is shown.`,
  contour: 'Played: three notes going up, down, or up and back; the singer taps the shape.',
  majorminor: 'Played: a chord, one note at a time, then together; the singer taps Major or Minor.',
  wrongnote: 'Played: the major scale, 1 to 8, with one of notes 2 to 7 moved a half step off the scale; the singer taps which.',
  steps: 'Played: two notes a half step or a whole step apart; the singer taps which.',
};
const tryName = (id) => (id === 'free' ? 'Free sing' : id.startsWith('routine:') ? 'Routines (' + id.slice(8) + ')' : id === 'song:line' ? 'Learn a song (Practice a line)'
  : id === 'song:part' ? 'Practice a part' : copy.ex[id].name);
const source = (f) => f.replace(/^old:(\d+)/, 'old app lesson $1').replace(/^old-game:/, 'old app game: ').replace(/^old-drill:/, 'old app ear drill: ')
  .replace(/^paper:/, '').replace(/^research:/, 'research report, part ').replace(/^body-research:/, 'body research, section ').replace(/^brief:/, '');

function lessonText(l) {
  const out = [`### ${l.title}`, '', `*${l.line}*`, ''];
  if (l.coach) out.push(`**Your coach might say:** ${l.coach}`, '');
  for (const b of l.blocks) {
    if (b.k === 'p') out.push(b.t, '');
    else if (b.k === 'say') out.push('> ' + b.t, '');
    else out.push('**Example:**', '', ...b.t.map((t) => '- ' + t), '');
  }
  if (l.sung) out.push(`**Check (sung, scored by pitch):** opens ${copy.ex[l.sung].name}; its score is kept with the singer's exercises.`, '');
  else if (l.listen) out.push(`**Check (played, ${LISTEN_ROUND} questions):** ${LISTEN[l.listen]} Answers: ${LISTEN_WORDS.options[l.listen].join(' / ')}.`, '');
  else if (l.check) {
    out.push('**Check:**', '');
    l.check.forEach((q, i) => out.push(`${i + 1}. ${q.q} ${q.options.map((o, k) => (k === q.answer ? `**[${o}]**` : o)).join(' / ')} — *${q.why}*`));
    out.push('');
  } else out.push('**Check:** none (explain only).', '');
  if (l.tryEx?.length) out.push('**Try it:** ' + l.tryEx.map(tryName).join(', '), '');
  out.push('**Source:** ' + (l.from.length ? l.from.map(source).join('; ') : 'none in the repo'), '');
  if (l.needsSource) out.push('**NEEDS SOURCE:** ' + l.needsSource, '');
  return out.join('\n');
}

const carried = (l) => l.from.some((f) => f.startsWith('old:') || f.startsWith('old-game:') || f.startsWith('old-drill:'));
const index = ['# The Learn tab: every lesson, full text (DRAFT for review)', '',
  `Written 4 Dec 2026 for Robert's 3 Dec brief. ${LESSONS.length} lessons in six areas. Every word here is generated from the app's own lesson file (web/src/core/lessons.ts), so this is exactly what a singer reads. Every lesson is a draft for Robert and his singers to review.`, '',
  'Each lesson\'s **Source** line is kept with the lesson in the app but never shown on screen (Robert, 4 Dec: there to back us up if anyone asks). "Judging yourself" was folded into Sharp, flat or on and Working with a coach (Robert, 4 Dec).', '',
  '## Areas', '', ...AREAS.map((a) => `- [${a.name}](${a.id}.md): ${lessonsIn(a.id).length} lessons`), '',
  '## Carried from the old app, or written new', '',
  `- Carried (old app lessons, games or drills, words kept): ${LESSONS.filter(carried).length} lessons — ` + LESSONS.filter(carried).map((l) => l.title).join('; '),
  `- Written new (from the research report, or no source): ${LESSONS.filter((l) => !carried(l)).length} lessons — ` + LESSONS.filter((l) => !carried(l)).map((l) => l.title).join('; '), '',
  '## Not carried, and why', '', ...Object.entries(NOT_CARRIED).map(([k, v]) => `- ${source(k)}: ${v}`), '',
  '## Needs a source', '', ...LESSONS.filter((l) => l.needsSource).map((l) => `- **${l.title}** (${AREAS.find((a) => a.id === l.area).name}): ${l.needsSource}`), ''];
writeFileSync(new URL('README.md', OUT), index.join('\n'));
for (const a of AREAS) {
  writeFileSync(new URL(a.id + '.md', OUT), [`# ${a.name} (DRAFT for review)`, '', `*${a.line}*`, '', ...lessonsIn(a.id).map(lessonText)].join('\n'));
}
console.log('wrote', AREAS.length + 1, 'files for', LESSONS.length, 'lessons');
