/* Robert, 3 Dec, Part C: the Learn tab. In a real Chrome, with the sign-in
   service cut off (and the cut proved first), so a check's score is kept on
   the phone and nothing goes online.
   - Learn shows the six areas in Robert's order; each area lists its
     lessons, in order; Back goes back.
   - A lesson: its title, "Draft for review", what a coach might say, the
     worked example, then the quick check: one question at a time, a tap is
     right or wrong and says why, then Next; at the end the score, and it is
     kept like an exercise's result; the area then marks the lesson done.
   - A played check: nothing can be tapped before it is played; Play plays
     the notes; for Sharp, flat or on the second note is really a quarter
     step off (or not), and nothing says which until a guess is tapped.
   - A sung check opens the exercise that scores by pitch; Try it opens its
     exercise; Back comes back to the lesson.
   - Counting in and bars has no check. Leaving by a tab silences a played
     check. Every page fits at 360 wide, and every word is from the copy or
     the lessons.
   Prints one line per check; exits 1 if any fails. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { AREAS, LESSONS, LISTEN_WORDS, lessonsIn } from '../src/core/lessons.ts';
import { OFF_CENTS } from '../src/core/learn-games.ts';
import { SUPABASE_URL } from '../src/data/config.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ALL = ['offline-proved', 'learn-areas', 'area-lists', 'area-titles-only', 'area-back', 'lesson-reads', 'check-steady', 'check-wrong', 'check-right', 'check-score-kept', 'lesson-done', 'topic-cards', 'lesson-start', 'topic-count',
  'listen-play-first', 'listen-plays', 'sharpflat-guess-first', 'sharpflat-really-off', 'sung-opens', 'sung-back', 'try-opens', 'bars-no-check',
  'leave-silences', 'sources-hidden', 'pages-360', 'pages-words', 'no-page-errors'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: process.env.RP_MIC, allowMic: true });
const { page } = env;
await page.addInitScript(PROBE);
await page.cutOff('*supabase.co*');
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const hashTo = async (hash, ready) => {
  await page.eval(`location.hash = ${JSON.stringify('#' + hash)}`);
  if (!(await page.waitFor(ready, 10000))) throw new Error('the screen did not open: ' + hash);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const plain = (t) => t.replace(/\*\*/g, '');
/* the lessons' own words, as the page shows them */
const LESSON_LINES = new Set(LESSONS.flatMap((l) => [l.title, l.line, l.coach ?? '', ...l.blocks.flatMap((b) => (b.k === 'example' ? b.t : [b.t])).map(plain),
  ...(l.check ?? []).flatMap((q) => [q.q, ...q.options, copy.learn.right + ' ' + q.why, copy.learn.wrong + ' ' + q.why])]));
for (const a of AREAS) { LESSON_LINES.add(a.name); LESSON_LINES.add(a.line); }
for (const o of Object.values(LISTEN_WORDS.options).flat()) LESSON_LINES.add(o);
const strays = async () => (await strayWords(page)).filter((l) => !LESSON_LINES.has(l) && !/^(Right\.|Not quite\.) /.test(l) && l !== copy.learn.done);
const fits = () => page.eval(`document.documentElement.scrollWidth <= window.innerWidth + 1`);
const stray = [];
const narrow = [];

try {
  await go('/learn', `!!document.querySelector('#learn')`);
  const reached = await page.eval(`fetch(${JSON.stringify(SUPABASE_URL)} + '/auth/v1/health').then(() => true, () => false)`);
  check('offline-proved', reached === false, reached ? 'the sign-in service answered' : '');
  if (reached) throw new Error('not offline');
  await page.eval(`localStorage.removeItem('rp.results')`);

  /* the areas */
  const areas = await page.eval(`[...document.querySelectorAll('#learn .cat-card strong')].map((e) => e.textContent)`);
  check('learn-areas', JSON.stringify(areas) === JSON.stringify(['Ear', 'Music theory', 'Your voice', 'Voice care', 'The mind', 'Practicing and performing']), JSON.stringify(areas));
  /* Build 15, Part 6: the level card, then the six topics as cards, each with "x of y done" and nothing else */
  const cards = await page.eval(`({ order: [...document.querySelector('#learn').children].map((el) => el.id || el.tagName.toLowerCase()),
    said: Object.fromEntries([...document.querySelectorAll('#learn .cat-card')].map((c) => [c.id.replace('area-', ''), c.querySelector('.area-done')?.textContent ?? null])),
    pictures: document.querySelectorAll('#learn .cat-card svg').length, second: document.querySelectorAll('#learn .ex-plain').length, rows: document.querySelectorAll('#learn .ex-row').length })`);
  check('topic-cards', JSON.stringify(cards.order) === JSON.stringify(['h1', 'level-card', 'learn-cards']) && cards.pictures === 6 && cards.second === 0 && cards.rows === 0 &&
    AREAS.every((a) => cards.said[a.id] === fill(copy.learn.doneOf, { n: 0, of: lessonsIn(a.id).length })),
    `on the page: ${cards.order.join(', ')}; ${JSON.stringify(cards.said)}; pictures ${cards.pictures}; second lines ${cards.second}`);
  stray.push(...(await strays()));
  let listsOk = true;
  let secondLines = 0;
  const counts = [];
  for (const a of AREAS) {
    await page.tap('#area-' + a.id);
    await page.waitFor(`!!document.querySelector('#learn-${a.id}')`, 8000);
    const titles = await page.eval(`[...document.querySelectorAll('#learn-${a.id} .ex-row strong')].map((e) => e.textContent)`);
    const want = lessonsIn(a.id).map((l) => l.title);
    if (JSON.stringify(titles) !== JSON.stringify(want)) listsOk = false;
    counts.push(a.name + ' ' + titles.length);
    secondLines += await page.eval(`document.querySelectorAll('#learn-${a.id} .ex-row .ex-plain').length`);
    stray.push(...(await strays()));
    if (!(await fits())) narrow.push('area ' + a.id + ' at 390');
    await page.tap('.back');
    await page.waitFor(`!!document.querySelector('#learn')`, 8000);
  }
  check('area-lists', listsOk, counts.join(', '));
  /* Big build 9: a lesson row is its title only (and Done, or when it opens) */
  check('area-titles-only', secondLines === 0, `second lines in the six areas' rows: ${secondLines}`);
  check('area-back', await page.eval(`location.hash === '#/learn'`));

  /* a written check: Note names */
  await page.tap('#area-theory');
  await page.waitFor(`!!document.querySelector('#lesson-notenames')`, 8000);
  await page.tap('#lesson-notenames');
  await page.waitFor(`!!document.querySelector('#lesson-page-notenames')`, 8000);
  const L = LESSONS.find((l) => l.id === 'notenames');
  const shown = await page.eval(`({ h1: document.querySelector('h1').textContent, draft: document.querySelector('#lesson-draft')?.textContent ?? null, draftWords: document.querySelector('article.lesson')?.innerText.includes('Draft for review'),
    coach: document.querySelector('#lesson-coach')?.textContent, example: !!document.querySelector('.lesson-example'),
    exampleFirst: document.querySelector('.lesson-example').compareDocumentPosition(document.querySelector('#lesson-check')) === 4,
    q: document.querySelector('#check-q')?.textContent })`);
  check('lesson-reads', shown.h1 === L.title && shown.draft === null && !shown.draftWords && shown.coach === undefined && shown.example && shown.exampleFirst && shown.q === L.check[0].q,
    JSON.stringify(shown));
  stray.push(...(await strays()));
  /* the first question answered wrongly */
  const wrong = (L.check[0].answer + 1) % L.check[0].options.length;
  /* Build 21: the pinned bar is there before an answer and after it, so the page never jumps under a finger */
  const pinBefore = await page.eval(`[document.querySelector('main').classList.contains('pinned'), !!document.querySelector('#check-next')]`);
  await page.tap(`.lesson-options .choice[data-i="${wrong}"]`);
  await page.waitFor(`!!document.querySelector('#check-said')`, 4000);
  await sleep(300);
  const pinAfter = await page.eval(`[document.querySelector('main').classList.contains('pinned'), !!document.querySelector('#check-next:not(:disabled)')]`);
  check('check-steady', pinBefore[0] && pinBefore[1] && pinAfter[0] && pinAfter[1], `pinned before an answer ${pinBefore[0]} (Next shown ${pinBefore[1]}), after ${pinAfter[0]} (Next open ${pinAfter[1]})`);
  const said1 = await text('#check-said');
  const marked = await page.eval(`document.querySelector('.lesson-options .choice[data-right="yes"]')?.dataset.i`);
  check('check-wrong', said1 === copy.learn.wrong + ' ' + L.check[0].why && Number(marked) === L.check[0].answer, `said "${said1}"; the right one marked: ${marked}`);
  await page.tap('#check-next');
  /* the rest answered rightly */
  await page.waitFor(`document.querySelector('#check-q')?.textContent === ${JSON.stringify(L.check[1].q)}`, 4000);
  await page.tap(`.lesson-options .choice[data-i="${L.check[1].answer}"]`);
  await page.waitFor(`!!document.querySelector('#check-said')`, 4000);
  const said2 = await text('#check-said');
  check('check-right', said2 === copy.learn.right + ' ' + L.check[1].why, said2);
  await page.tap('#check-next');
  await page.waitFor(`document.querySelector('#check-q')?.textContent === ${JSON.stringify(L.check[2].q)}`, 4000);
  await page.tap(`.lesson-options .choice[data-i="${L.check[2].answer}"]`);
  await page.waitFor(`!!document.querySelector('#check-next:not(:disabled)')`, 4000);
  await page.tap('#check-next');
  await page.waitFor(`!!document.querySelector('#check-saved')`, 8000);
  const score = await text('#check-score');
  const savedLine = await text('#check-saved');
  const kept = await page.eval(`JSON.parse(localStorage.getItem('rp.results') || '[]').filter((r) => r.app_ex_id === 'lesson-notenames')`);
  check('check-score-kept', score === fill(copy.learn.score, { n: 2, all: 3 }) && savedLine === copy.learn.savedPhone && kept.length === 1 &&
    kept[0].score === 2 && kept[0].out_of === 3 && kept[0].pct === 67 && kept[0].kind === 'practice' && kept[0].label === L.title,
    `"${score}" "${savedLine}"; kept on the phone: ${JSON.stringify(kept)}`);
  stray.push(...(await strays()));
  if (!(await fits())) narrow.push('lesson at 390');
  await page.tap('.back');
  await page.waitFor(`!!document.querySelector('#learn-theory')`, 8000);
  const doneMark = await page.eval(`({ mine: document.querySelector('#lesson-notenames .lesson-done')?.textContent ?? null, other: !!document.querySelector('#lesson-steps .lesson-done') })`);
  check('lesson-done', doneMark.mine === copy.learn.done && !doneMark.other, JSON.stringify(doneMark));
  /* each lesson row: "Done" once its check is done, else Start (Build 15, Part 6) */
  const rowSide = await page.eval(`({ doneStart: !!document.querySelector('#lesson-notenames .ex-go'), other: document.querySelector('#lesson-steps .ex-go')?.textContent ?? null,
    starts: document.querySelectorAll('#learn-theory .ex-row .ex-go').length, rows: document.querySelectorAll('#learn-theory .ex-row').length })`);
  check('lesson-start', !rowSide.doneStart && rowSide.other === copy.train.start && rowSide.starts === rowSide.rows - 1, JSON.stringify(rowSide));
  await page.tap('.back');
  await page.waitFor(`!!document.querySelector('#learn')`, 8000);
  const counted = await page.eval(`({ theory: document.querySelector('#area-theory .area-done')?.textContent ?? null, ear: document.querySelector('#area-ear .area-done')?.textContent ?? null })`);
  check('topic-count', counted.theory === fill(copy.learn.doneOf, { n: 1, of: lessonsIn('theory').length }) && counted.ear === fill(copy.learn.doneOf, { n: 0, of: lessonsIn('ear').length }), JSON.stringify(counted));

  /* a played check: High or low */
  await hashTo('/learn/lesson/highlow', `!!document.querySelector('#check-play')`);
  const before = await page.eval(`[...document.querySelectorAll('.lesson-options .choice')].every((b) => b.disabled)`);
  await page.tap('.lesson-options .choice[data-i="0"]');
  await sleep(300);
  const noSaid = !(await page.eval(`!!document.querySelector('#check-said')`));
  check('listen-play-first', before && noSaid, `before Play, every answer greyed: ${before}; a tap said nothing: ${noSaid}`);
  const startsBefore = await page.eval(`window.__probe.starts.length`);
  await page.tap('#check-play');
  const played = await page.waitFor(`window.__probe.starts.length >= ${startsBefore} + 2`, 8000);
  const enabled = await page.eval(`[...document.querySelectorAll('.lesson-options .choice')].every((b) => !b.disabled)`);
  check('listen-plays', played && enabled, `two notes played: ${played} (${(await page.eval(`window.__probe.starts.length`)) - startsBefore} started); answers open: ${enabled}`);

  /* Sharp, flat or on: really off, and said only after a guess */
  await hashTo('/learn/lesson/sharpflat', `!!document.querySelector('#check-play')`);
  let offOk = true, guessFirst = true;
  const seen = [];
  for (let i = 0; i < 5; i++) {
    await page.waitFor(`document.querySelector('#check-of')?.textContent === ${JSON.stringify(fill(copy.learn.of, { n: i + 1, all: 5 }))}`, 4000);
    const n0 = await page.eval(`window.__probe.starts.length`);
    await page.tap('#check-play');
    await page.waitFor(`window.__probe.starts.length >= ${n0} + 2`, 8000);
    const pair = await page.eval(`window.__probe.starts.slice(${n0}, ${n0} + 2).map((s) => s.rate)`);
    if (await page.eval(`!!document.querySelector('#check-said') || !!document.querySelector('.choice[data-right]')`)) guessFirst = false;
    await page.tap('.lesson-options .choice[data-i="1"]');
    await page.waitFor(`!!document.querySelector('#check-said')`, 4000);
    const said = await text('#check-said');
    const cents = Math.round(1200 * Math.log2(pair[1] / pair[0]));
    const wantCents = /flat/.test(said) ? -OFF_CENTS : /sharp/.test(said) ? OFF_CENTS : 0;
    if (cents !== wantCents) offOk = false;
    seen.push(cents + ' (' + said.split(' ').slice(-4).join(' ') + ')');
    await page.tap('#check-next');
    await sleep(200);
  }
  check('sharpflat-guess-first', guessFirst, 'nothing said or marked before each guess');
  check('sharpflat-really-off', offOk, 'the second note against the first, in cents: ' + seen.join('; '));

  /* sung: Echo a note opens Match the note */
  await hashTo('/learn/lesson/echo', `!!document.querySelector('#lesson-sing')`);
  const noTap = !(await page.eval(`!!document.querySelector('#lesson-check')`));
  await page.tap('#lesson-sing');
  const opened = await page.waitFor(`location.hash === '#/train/ex/match'`, 8000);
  check('sung-opens', opened && noTap, `opens Match the note: ${opened}; no tap check instead: ${noTap}`);
  await page.eval(`history.back()`);
  check('sung-back', await page.waitFor(`!!document.querySelector('#lesson-page-echo')`, 8000));
  /* try it */
  await hashTo('/learn/lesson/onset', `!!document.querySelector('[data-try="mum"]')`);
  await page.tap('[data-try="mum"]');
  check('try-opens', await page.waitFor(`location.hash === '#/train/ex/mum'`, 8000));
  /* explain only */
  await hashTo('/learn/lesson/bars', `!!document.querySelector('#lesson-page-bars')`);
  check('bars-no-check', !(await page.eval(`!!document.querySelector('#lesson-check')`)) && (await text('#lesson-no-check')) === copy.learn.noCheck);
  stray.push(...(await strays()));

  /* leaving by a tab while a check plays */
  await hashTo('/learn/lesson/wrongnote', `!!document.querySelector('#check-play')`);
  await page.tap('#check-play');
  await page.waitFor(`window.__probe.live.size > 0`, 8000);
  await page.eval(`window.__probe.mark()`);
  await page.tap('#tab-home');
  const quiet = await page.waitFor(`window.__probe.quietAt !== null`, 3000);
  check('leave-silences', quiet, `silent ${await page.eval(`window.__probe.quietAt - window.__probe.actionAt`)} ms after the tab`);

  /* every lesson's sources stay with it but never show (Robert, 4 Dec: "there to back us up if anyone asks") */
  const shownSources = [];
  const withSources = LESSONS.filter((l) => l.from.length > 0 || !!l.needsSource).length;
  for (const l of LESSONS) {
    await hashTo('/learn/lesson/' + l.id, `document.querySelector('h1')?.textContent === ${JSON.stringify(l.title)}`);
    const all = await page.eval(`document.querySelector('main').textContent`);
    /* each source in full, and its text without the kind in front when that is long enough to be the source itself, and the kinds' own markers */
    const bits = [...l.from.flatMap((f) => [f, f.slice(f.indexOf(':') + 1)]), ...(l.needsSource ? [l.needsSource] : []), 'Source:', 'Needs source', 'Larrouy', 'doi 10.', 'paper:', 'old:', 'old-game:', 'old-drill:', 'research:B', 'research:E', 'research:finding']
      .filter((b) => b.length >= 12 || /:|Larrouy|doi/.test(b));
    for (const b of bits) if (all.includes(b)) shownSources.push(`${l.id}: "${b}"`);
  }
  check('sources-hidden', withSources === LESSONS.length && shownSources.length === 0,
    `${withSources} of ${LESSONS.length} lessons keep their sources; shown on screen: ${shownSources.length ? shownSources.slice(0, 6).join(', ') : 'none'}`);

  /* 360 wide */
  await page.c.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
  for (const h of ['/learn', '/learn/theory', '/learn/lesson/notenames', '/learn/lesson/myths', '/learn/lesson/wrongnote']) {
    await hashTo(h, `!!document.querySelector('h1')`);
    await sleep(200);
    if (!(await fits())) narrow.push(h + ' at 360');
    stray.push(...(await strays()));
  }
  check('pages-360', narrow.length === 0, narrow.length ? 'too wide: ' + narrow.join(', ') : 'Learn, an area and three lessons fit at 390 and 360');
  check('pages-words', stray.length === 0, stray.length ? 'words not from the copy or the lessons: ' + [...new Set(stray)].join(' | ') : 'every word is from the copy or the lessons');
  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (!said.has(name)) check(name, false, why);
} finally {
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
