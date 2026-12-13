/* Robert, Big build 4, Part 3: month by month. Online, signed in as the
   test singer (RP_ONLINE=1). The months' results are kept on the phone for
   the singer, as an exercise keeps them; nothing is saved to the account.
   - Reached from the weekly wrap-up and from the program's progress page.
   - Nothing yet: each measure says so plainly, with no number.
   - Pitch: one exercise at one level per list, month by month; a month
     shows only with enough sessions behind it (never a number it isn't
     sure of); another level is its own list.
   - Range from range tests (the last each month); breath the longest timed
     hold; days a week; ear and theory checks only (not other lessons);
     Practice a line; comfort and confidence from the weekly ratings.
   - Pages at 360; every word from the copy.
   Prints one line per check; exits 1 if any fails. */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve, resultsKeptOnPhone } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { keyName } from '../src/core/notemap.ts';
import { dayOf } from '../src/core/streak.ts';
import { WEEK_TUNING } from '../src/core/program-tuning.ts';
import { daysAWeekByMonth, monthsTo } from '../src/core/weeks.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { clearTestResults, EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ALL = ['months-doors', 'not-enough', 'months-more', 'pitch-like-with-like', 'pitch-sure-only', 'range-months', 'breath-months', 'days-a-week', 'learn-months', 'song-months',
  'feel-months', 'pages-360', 'pages-words', 'no-page-errors'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (process.env.RP_ONLINE !== '1') {
  console.log('FAIL setup: run with RP_ONLINE=1 (it signs in as the test singer)');
  process.exit(1);
}
function rest(method, path, token, body) {
  const out = execFileSync('curl', ['-sS', '-w', '\n%{http_code}', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY,
    ...(token ? ['-H', 'authorization: Bearer ' + token] : []), '-H', 'content-type: application/json', '-H', 'prefer: return=representation', ...(body ? ['--data', JSON.stringify(body)] : [])], { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not json */ }
  return { status: Number(out.slice(i + 1)), json };
}
const S = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json;
if (!S?.access_token) { console.log('FAIL setup: could not sign in as the test singer'); process.exit(1); }
const ME = S.user.id, TOKEN = S.access_token;
const T0 = new Date(Date.now() - 1000).toISOString();
const today = dayOf(Date.now());
const [M2, M1, M0] = monthsTo(today, 3);
const day = (mo, d) => `${mo}-${String(d).padStart(2, '0')}`;
const at = (d, h = 12) => new Date(`${d}T${String(h).padStart(2, '0')}:00:00`).toISOString();
const monthName = (mo) => { const [y, m] = mo.split('-').map(Number); return new Date(y, m - 1, 15).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }); };
const row = (mo, v) => fill(copy.month.row, { month: monthName(mo), v });
const pct = (v) => fill(copy.month.pct, { v });
const clearProgramsSince = (since) => rest('POST', '/rest/v1/rpc/clear_my_test_programs', TOKEN, { since });

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: process.env.RP_MIC, allowMic: true, online: true });
const { page } = env;
/* made-up results stay on the phone; the account shows only this run's (Big build 8) */
const SINCE = new Date(Date.now() - 60e3).toISOString();
await resultsKeptOnPhone(page, SINCE);
let loads = 0;
const go = async (hash, ready, ms = 15000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const fits = () => page.eval(`document.documentElement.scrollWidth <= window.innerWidth + 1`);
const keep = (rows) => page.eval(`localStorage.setItem('rp.results', ${JSON.stringify(JSON.stringify(rows.map((r) => ({ kind: 'practice', label: r.id, app_ex_id: r.id,
  created_at: at(r.day, r.h ?? 12), online: false, by: ME, ...(r.level ? { level: r.level } : {}), ...(r.pct != null ? { pct: r.pct, score: r.pct, out_of: 100 } : {}),
  ...(r.seconds != null ? { seconds: r.seconds } : {}), ...(r.details ? { details: r.details } : {}) }))))})`);
/* Big build 9: the three main numbers show; the other four sit behind "More", opened here when one of them is asked for */
const REST = ['m-breath', 'm-learn', 'm-song', 'm-feel'];
const metric = async (id) => {
  if (REST.includes(id) && !(await page.eval(`!!document.querySelector('#months-rest')`))) await page.tap('#months-more');
  return metricNow(id);
};
const metricNow = (id) => page.eval(`(() => { const m = document.querySelector('#${id}'); return m ? { months: +m.dataset.months, notYet: !!m.querySelector('.month-not-yet'),
  groups: [...m.querySelectorAll('.month-group')].map((g) => ({ ex: g.dataset.ex, level: g.dataset.level, rows: [...g.querySelectorAll('.month-row')].map((r) => r.textContent) })),
  rows: [...m.querySelectorAll(':scope > ul .month-row')].map((r) => r.textContent) } : null; })()`);
const words = [];
const narrow = [];
const knownWords = async () => (await strayWords(page));

try {
  /* nothing yet: signed out, on a phone that kept nothing (the test account holds other checks' results) */
  await go('/profile/progress', `!!document.querySelector('#m-pitch')`);
  const empty = [];
  for (const id of ['m-pitch', 'm-range', 'm-breath', 'm-days', 'm-learn', 'm-song', 'm-feel']) {
    const m = await metric(id);
    if (!m || !m.notYet || m.months !== 0 || m.rows.length || m.groups.length) empty.push(id + ': ' + JSON.stringify(m));
  }
  const numbers = await page.eval(`[...document.querySelectorAll('#months .month-row, #months .month-group')].length`);
  check('not-enough', empty.length === 0 && numbers === 0, empty.join('; ') || `each of 7 says "${copy.month.notYet}"; values shown: ${numbers}`);
  words.push(...(await knownWords()));
  /* the three main numbers, the rest behind More */
  await go('/profile/progress', `!!document.querySelector('#m-pitch')`);
  const shownFirst = await page.eval(`['m-pitch', 'm-range', 'm-days', 'm-breath', 'm-learn', 'm-song', 'm-feel'].filter((id) => !!document.querySelector('#' + id))`);
  await page.tap('#months-more');
  const shownAfter = await page.eval(`['m-pitch', 'm-range', 'm-days', 'm-breath', 'm-learn', 'm-song', 'm-feel'].filter((id) => !!document.querySelector('#' + id))`);
  check('months-more', shownFirst.join() === 'm-pitch,m-range,m-days' && shownAfter.length === 7, `at first ${shownFirst.join(', ')}; after More ${shownAfter.length} of 7`);

  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (!(await page.eval(`!!document.querySelector('#sign-out')`))) {
    await page.tap('#email');
    await page.type(EMAIL);
    await page.tap('#password');
    await page.type(password(EMAIL));
    await page.tap('#sign-in');
    if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
  }
  await page.eval(`Object.keys(localStorage).filter((k) => /^rp\\.(program|wrapup|ratings|rangeoffer)\\./.test(k)).forEach((k) => localStorage.removeItem(k)); localStorage.removeItem('rp.results')`);

  /* the doors: from the wrap-up, and from the program's progress page */
  const run = rest('POST', '/rest/v1/program_runs', TOKEN, { student_id: ME, program: 'pitchtop', started_on: dayOf(Date.now() - 8 * 86400e3), adjust: 'ask', moves: {}, baseline: {} });
  await go('/home/week', `!!document.querySelector('#go-months')`);
  await page.tap('#go-months');
  const fromWeek = await page.waitFor(`!!document.querySelector('#months #m-pitch')`, 8000);
  await go('/profile/program', `!!document.querySelector('#go-months')`);
  await page.tap('#go-months');
  const fromProgress = await page.waitFor(`!!document.querySelector('#months #m-pitch')`, 8000);
  check('months-doors', run.status < 300 && fromWeek && fromProgress, `from the wrap-up ${fromWeek}; from the progress page ${fromProgress}`);

  /* seeded: three months */
  const N = WEEK_TUNING.minPerMonth;
  const seeds = [
    ...[60, 60, 60].map((p, i) => ({ id: 'match', level: 1, pct: p, day: day(M2, 10 + i) })),
    ...[70, 75, 80].map((p, i) => ({ id: 'match', level: 1, pct: p, day: day(M1, 10 + i) })),
    /* fewer than enough in a month: no number (Three-step run, never sung on the test account) */
    ...Array(N - 1).fill(99).map((p, i) => ({ id: 'threestep', level: 1, pct: p, day: day(M1, 1 + i) })),
    ...[90, 90, 90].map((p, i) => ({ id: 'match', level: 2, pct: p, day: day(M1, 14 + i) })),
    { id: 'rangecheck', day: day(M2, 5), details: { v: 'range-1', lo: 50, hi: 65 } },
    { id: 'rangecheck', day: day(M1, 5), details: { v: 'range-1', lo: 48, hi: 64 } },
    { id: 'rangecheck', day: day(M1, 20), details: { v: 'range-1', lo: 47, hi: 67 } },
    { id: 'hiss', seconds: 12, day: day(M2, 6) }, { id: 'hiss', seconds: 15.5, day: day(M1, 6) }, { id: 'hiss', seconds: 14, day: day(M1, 7) },
    { id: 'lesson-notenames', pct: 100, day: day(M1, 8) }, { id: 'lesson-steps', pct: 50, day: day(M1, 9) }, { id: 'lesson-major', pct: 75, day: day(M1, 21) },
    { id: 'lesson-howsound', pct: 0, day: day(M1, 22) },
    ...[50, 60, 70].map((p, i) => ({ id: 'practise-line', pct: p, day: day(M1, 23 + i) })),
  ];
  await keep(seeds);
  await page.eval(`localStorage.setItem('rp.ratings.${ME}', JSON.stringify([{ week: '${day(M1, 3)}', comfort: 2, confidence: 3 }, { week: '${day(M1, 10)}', comfort: 3, confidence: 4 }]))`);
  await go('/profile/progress', `document.querySelector('#m-pitch')?.dataset.months !== undefined`);
  await sleep(1200);
  const pitch = await metric('m-pitch');
  /* the months seeded here: this month is left out, as the test account may hold this month's results from other checks
     (4 Dec: 63 left from 3 Dec, too old for the clean-up; removing them is held for Robert's yes) */
  const seeded = (rows) => rows.filter((r) => r.startsWith(monthName(M2)) || r.startsWith(monthName(M1)));
  for (const g of pitch.groups) g.rows = seeded(g.rows);
  const l1 = pitch.groups.find((g) => g.ex === 'match' && g.level === '1');
  const l2 = pitch.groups.find((g) => g.ex === 'match' && g.level === '2');
  check('pitch-like-with-like', !!l1 && !!l2 && l1.rows.join('|') === [row(M2, pct(60)), row(M1, pct(75))].join('|') && l2.rows.join('|') === row(M1, pct(90)),
    `Beginner: ${JSON.stringify(l1?.rows)}; Intermediate on its own: ${JSON.stringify(l2?.rows)}`);
  const three = pitch.groups.find((g) => g.ex === 'threestep');
  check('pitch-sure-only', !three || !three.rows.length, `${copy.ex.threestep.name} sung ${N - 1} times in a month (fewer than ${N}): ${JSON.stringify(three ?? 'not shown')}`);
  const range = await metric('m-range');
  check('range-months', seeded(range.rows).join('|') === [row(M2, fill(copy.month.rangeV, { lo: keyName(50), hi: keyName(65) })), row(M1, fill(copy.month.rangeV, { lo: keyName(47), hi: keyName(67) }))].join('|'),
    JSON.stringify(range.rows));
  const breath = await metric('m-breath');
  const hiss = breath.groups.find((g) => g.ex === 'hiss');
  check('breath-months', !!hiss && seeded(hiss.rows).join('|') === [row(M2, fill(copy.month.secs, { v: 12 })), row(M1, fill(copy.month.secs, { v: 15.5 }))].join('|'), JSON.stringify(hiss?.rows));
  const daysM = await metric('m-days');
  const allDays = new Set(seeds.map((s) => s.day));
  const acct = rest('GET', `/rest/v1/results?select=created_at&student_id=eq.${ME}&created_at=gte.${encodeURIComponent(new Date(M2 + '-01T00:00:00').toISOString())}&created_at=gte.${encodeURIComponent(SINCE)}`, TOKEN).json ?? [];
  const takes = rest('GET', `/rest/v1/takes?select=created_at&student_id=eq.${ME}&created_at=gte.${encodeURIComponent(new Date(M2 + '-01T00:00:00').toISOString())}`, TOKEN).json ?? [];
  for (const r of [...acct, ...takes]) allDays.add(dayOf(r.created_at));
  const since = dayOf(S.user.created_at);
  const first = [since, [...allDays].sort()[0]].sort()[0];
  const want = daysAWeekByMonth(allDays, first, today, monthsTo(today)).map((x) => row(x.month, fill(copy.month.perWeek, { v: x.value })));
  check('days-a-week', daysM.rows.join('|') === want.join('|') && want.length >= 2, `shown ${JSON.stringify(daysM.rows)}; worked out ${JSON.stringify(want)}`);
  const learn = await metric('m-learn');
  check('learn-months', seeded(learn.rows).join('|') === row(M1, pct(75)), `ear and theory checks only (Your voice's left out): ${JSON.stringify(learn.rows)}`);
  const song = await metric('m-song');
  check('song-months', seeded(song.rows).join('|') === row(M1, pct(60)), JSON.stringify(song.rows));
  const feel = await metric('m-feel');
  check('feel-months', seeded(feel.rows).join('|') === row(M1, fill(copy.month.feelV, { c: 2.5, f: 3.5 })), JSON.stringify(feel.rows));
  words.push(...(await knownWords()));
  if (!(await fits())) narrow.push('months at 390');

  await page.c.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
  await go('/profile/progress', `!!document.querySelector('#m-pitch')`);
  await sleep(800);
  if (!(await fits())) narrow.push('months at 360');
  words.push(...(await knownWords()));
  check('pages-360', narrow.length === 0, narrow.join(', ') || 'month by month fits at 390 and 360');
  check('pages-words', words.length === 0, words.length ? 'not from the copy: ' + [...new Set(words)].join(' | ') : 'every word from the copy');
  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const done = new Set(results.map((r) => r.name));
  for (const n of ALL) if (!done.has(n)) check(n, false, why);
} finally {
  try {
    const gone = clearProgramsSince(T0);
    const res = clearTestResults(SUPABASE_URL, SUPABASE_KEY, TOKEN, T0);
    console.log(`cleaned up: ${gone.json} program runs, check-ins and ratings (${gone.status}); ${res.line}`);
    if (gone.status >= 300) results.push({ name: 'cleanup', ok: false });
  } catch { /* best effort */ }
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
