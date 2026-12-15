/* Robert, Big build 4, Part 2: the weekly wrap-up. Online, signed in as the
   test singer (RP_ONLINE=1). The week's results are kept on the phone for the
   singer, as an exercise keeps them, so nothing is saved to the account but
   the program runs (removed at the end through clear_my_test_programs).
   - Offered on Train once a week is over (7 days from the program's first
     day), optional: Not now puts it off; Open it opens it.
   - Wins first: a personal best at the same exercise and level, before
     anything else on the page; another level is not compared.
   - How they showed up: days practiced of days planned, the rest named as
     rest days; exercises and lessons done; days the whole plan was done.
   - Their own rating, 1 to 5 twice, and a note: Save waits for both; kept
     on the account, or on the phone while the account can't take it (the
     weekly ratings table held, 4 Dec), and it says which.
   - A low rating with low scores: "Ask me first" offers an easier week (two
     choices) and the next week's plan is eased; "By itself" eases it and
     says so; a good week offers nothing.
   - A range retest offered about once a month, never more.
   - No program: the weeks count from sign-up.
   - Never: other singers, shame, money, minutes. Pages at 360; every word
     from the copy.
   Prints one line per check; exits 1 if any fails. */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve, resultsKeptOnPhone } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { dayOf } from '../src/core/streak.ts';
import { addDays, weekSpan, weeksDone } from '../src/core/weeks.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { clearTestResults, EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ALL = ['rating-moves', 'wrapup-empty-week', 'wrapup-card', 'wrapup-later', 'wins-first', 'showed-up', 'never-words', 'rate-saved', 'ease-ask', 'ease-week-plan', 'ease-auto', 'good-week-no-offer',
  'range-offer', 'no-program-weeks', 'pages-360', 'pages-words', 'no-page-errors'];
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
const START = addDays(today, -8);
const W1 = weekSpan(START, 1);
const at = (day, h = 12) => new Date(`${day}T${String(h).padStart(2, '0')}:00:00`).toISOString();
const openRuns = () => rest('GET', `/rest/v1/program_runs?select=id&student_id=eq.${ME}&ended_at=is.null`, TOKEN).json ?? [];
const endAll = () => { for (const r of openRuns()) rest('PATCH', `/rest/v1/program_runs?id=eq.${r.id}`, TOKEN, { ended_at: new Date().toISOString() }); };
const startRun = (adjust, started = START) => { endAll(); return rest('POST', '/rest/v1/program_runs', TOKEN, { student_id: ME, program: 'pitchtop', started_on: started, adjust, moves: {}, baseline: {} }).json?.[0]; };
const runNow = () => rest('GET', `/rest/v1/program_runs?select=id,adjust,baseline&student_id=eq.${ME}&ended_at=is.null&order=created_at.desc&limit=1`, TOKEN).json?.[0];
const ratingsTable = () => rest('GET', '/rest/v1/weekly_ratings?select=week&limit=1', TOKEN).status;

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: process.env.RP_MIC, allowMic: true, online: true });
const { page } = env;
/* made-up results stay on the phone; the account shows only this run's (Big build 8) */
await resultsKeptOnPhone(page, new Date(Date.now() - 60e3).toISOString());
let loads = 0;
const go = async (hash, ready, ms = 15000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const fits = () => page.eval(`document.documentElement.scrollWidth <= window.innerWidth + 1`);
/* results kept on this phone for the singer, as an exercise keeps them */
const keep = (rows) => page.eval(`localStorage.setItem('rp.results', ${JSON.stringify(JSON.stringify(rows.map((r) => ({ kind: 'practice', label: r.id, app_ex_id: r.id,
  created_at: at(r.day, r.h ?? 12), online: false, by: ME, ...(r.level ? { level: r.level } : {}), ...(r.pct != null ? { pct: r.pct, score: r.pct, out_of: 100 } : {}),
  ...(r.seconds != null ? { seconds: r.seconds } : {}) }))))})`);
const forget = () => page.eval(`Object.keys(localStorage).filter((k) => /^rp\\.(program|checkins|ticks|wrapup|ratings|rangeoffer|keepat|checkin)\\./.test(k)).forEach((k) => localStorage.removeItem(k)); localStorage.removeItem('rp.results')`);
/* rate the week, and wait until the phone has that rating (the status line stays from an earlier save) */
const rate = async (c, f, note) => {
  await page.tap(`#rate-comfort .choice[data-val="${c}"]`);
  await page.tap(`#rate-confidence .choice[data-val="${f}"]`);
  if (note) {
    await page.tap('#rate-note');
    await page.type(note);
  }
  await page.tap('#rate-save');
  const ok = await page.waitFor(`(() => { const r = JSON.parse(localStorage.getItem('rp.ratings.${ME}') || '[]')[0]; return !!r && r.comfort === ${c} && r.confidence === ${f} && !!document.querySelector('#rate-saved'); })()`, 10000);
  await sleep(1500);
  return ok;
};
const offeredNow = () => page.eval(`!!document.querySelector('#week-ease') || !!document.querySelector('#week-eased')`);
const words = [];
const narrow = [];
const pageText = () => page.eval(`document.querySelector('main').innerText`);
const NEVER = /\b(fail(ed|ure)?|missed|minutes?|mins?|other singers|everyone else|average singer|behind|\$|price|pay|lazy|should have|streak lost)\b/i;
/* the rating's 1 to 5 are numbers, not words */
const knownWords = async () => (await strayWords(page)).filter((l) => !/^[1-5]$/.test(l));

try {
  clearProgramsSince(new Date(Date.now() - 6 * 3600e3 + 60e3).toISOString());
  endAll();
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (!(await page.eval(`!!document.querySelector('#sign-out')`))) {
    await page.tap('#email');
    await page.type(EMAIL);
    await page.tap('#password');
    await page.type(password(EMAIL));
    await page.tap('#sign-in');
    if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
  }
  await forget();

  /* a rating kept on this phone that never reached the account (the table was held on 4 Dec) goes up on the next sign-in */
  const OLDWEEK = addDays(today, -40);
  await page.eval(`localStorage.setItem('rp.ratings.${ME}', JSON.stringify([{ week: '${OLDWEEK}', comfort: 3, confidence: 2, note: 'kept on the phone' }]))`);
  await go('/profile/account', `!!document.querySelector('#sign-out')`);
  const moved = await page.waitFor(`(() => { const r = JSON.parse(localStorage.getItem('rp.ratings.${ME}') || '[]'); return r.length > 0 && r.every((x) => x.sent === true); })()`, 15000);
  const up = rest('GET', `/rest/v1/weekly_ratings?select=week,comfort,confidence,note&student_id=eq.${ME}&week=eq.${OLDWEEK}`, TOKEN).json ?? [];
  check('rating-moves', moved && up.length === 1 && up[0].comfort === 3 && up[0].confidence === 2 && up[0].note === 'kept on the phone',
    `on the phone, marked sent: ${moved}; on the account: ${JSON.stringify(up)}`);
  await page.eval(`localStorage.removeItem('rp.ratings.${ME}')`);

  /* a program started 8 days ago: week 1 is over */
  startRun('ask');
  /* Build 6: a week with no practice day gets no card (only practice from before the program) */
  await keep([{ id: 'match', level: 1, pct: 60, day: addDays(START, -4) }]);
  await go('/home', `!!document.querySelector('#program-day')`);
  await sleep(4000);
  check('wrapup-empty-week', !(await page.eval(`!!document.querySelector('#wrapup-ready')`)), 'no card after a week with no practice day');
  await keep([
    { id: 'match', level: 1, pct: 60, day: addDays(START, -4) },
    { id: 'match', level: 2, pct: 95, day: addDays(START, -3) },
    { id: 'match', level: 1, pct: 85, day: addDays(START, 1) },
    { id: 'match', level: 2, pct: 70, day: addDays(START, 2) },
    { id: 'mum', level: 1, pct: 80, day: addDays(START, 2) },
    { id: 'lesson-notenames', pct: 100, day: addDays(START, 1) },
    { id: 'program-day', day: addDays(START, 1) },
    { id: 'hiss', seconds: 12, day: addDays(START, 4) },
  ]);
  await go('/home', `!!document.querySelector('#program-day')`);
  const card = await page.waitFor(`!!document.querySelector('#wrapup-ready')`, 8000);
  const cardText = await text('#wrapup-ready h2');
  /* one main action on Home (screen test 3): the wrap-up's buttons are quiet beside Today's session's Start
     (Build 16, Part 9: on a Monday the screen tests found Open it as a second big button) */
  const mains = await page.eval(`[...document.querySelectorAll('main button, main a')].filter((b) => b.getBoundingClientRect().height > 0 && /gradient/.test(getComputedStyle(b).backgroundImage) && !b.closest('nav')).map((b) => b.id || b.textContent.trim())`);
  check('wrapup-card', card && cardText === copy.home.weekReady && (await page.eval(`!!document.querySelector('#wrapup-open') && !!document.querySelector('#wrapup-later')`))
    && !mains.includes('wrapup-open') && mains.length <= 1,
    `on Home after week 1: "${cardText}", with Open it and Not now; big buttons: ${mains.join(', ')}`);
  words.push(...(await knownWords()));

  /* Not now: put off, and still off after a reload */
  await page.tap('#wrapup-later');
  const gone = await page.waitFor(`!document.querySelector('#wrapup-ready')`, 4000);
  await go('/home', `!!document.querySelector('#program-day')`);
  await sleep(1500);
  const stillGone = !(await page.eval(`!!document.querySelector('#wrapup-ready')`));
  check('wrapup-later', gone && stillGone, `put off: gone ${gone}, still gone after a reload ${stillGone}`);

  /* opened */
  await go('/home/week', `!!document.querySelector('#week-wins')`);
  const order = await page.eval(`[...document.querySelector('#week-wrapup').children].map((c) => c.id).filter(Boolean)`);
  const wins = await page.eval(`[...document.querySelectorAll('#week-wins .win')].map((w) => ({ ex: w.dataset.ex, kind: w.dataset.kind, text: w.innerText.replace(/\\n+/g, ' | ') }))`);
  const firstCard = order.find((id) => id.startsWith('week-') && !['week-dates', 'week-unreached'].includes(id));
  const matchWin = wins.find((w) => w.ex === 'match');
  check('wins-first', firstCard === 'week-wins' && wins.length >= 1 && !!matchWin && matchWin.kind === 'best' &&
    matchWin.text.includes('Match the note, Beginner') && matchWin.text.includes(fill(copy.week.best, { v: '85%' })) && matchWin.text.includes(fill(copy.week.before, { v: '60%' })) &&
    !wins.some((w) => w.text.includes('Intermediate')),
    `first on the page: ${firstCard}; wins: ${JSON.stringify(wins)}`);
  const days = await text('#week-days'), restLine = await text('#week-rest'), done = await text('#week-done'), plan = await text('#week-plan');
  check('showed-up', days === fill(copy.week.days, { n: 3, of: 7 }) && restLine === null /* the line went (Build 14) */ && done === fill(copy.week.done, { n: 4, m: 1 }) &&
    plan === fill(copy.week.plan, { n: 1, of: 7 }), `"${days}" "${restLine}" "${done}" "${plan}"`);
  const all = await pageText();
  check('never-words', !NEVER.test(all), NEVER.test(all) ? 'found: ' + all.match(NEVER)[0] : 'no other singers, shame, money or minutes on the page');
  words.push(...(await knownWords()));
  if (!(await fits())) narrow.push('wrap-up at 390');

  /* the rating: Save waits for both; a good week offers nothing */
  const before = await page.eval(`document.querySelector('#rate-save').disabled`);
  await page.tap('#rate-comfort .choice[data-val="4"]');
  const half = await page.eval(`document.querySelector('#rate-save').disabled`);
  await page.tap('#rate-confidence .choice[data-val="4"]');
  await page.tap('#rate-note');
  await page.type('test week');
  await page.tap('#rate-save');
  const saidOk = await page.waitFor(`!!document.querySelector('#rate-saved')`, 10000);
  const said = await text('#rate-saved');
  const table = ratingsTable();
  const kept = await page.eval(`JSON.parse(localStorage.getItem('rp.ratings.${ME}') || '[]')`);
  const online = table < 300 ? rest('GET', `/rest/v1/weekly_ratings?select=week,comfort,confidence,note&student_id=eq.${ME}&week=eq.${W1.from}&created_at=gte.${encodeURIComponent(T0)}`, TOKEN).json ?? [] : [];
  const where = table < 300 ? said === copy.week.savedOnline && online.length === 1 && online[0].comfort === 4 && online[0].note === 'test week'
    : said === copy.week.savedPhone;
  check('rate-saved', before === true && half === true && saidOk && where && kept[0]?.week === W1.from && kept[0]?.comfort === 4 && kept[0]?.confidence === 4 && kept[0]?.note === 'test week',
    `Save waited for both: ${before}, ${half}; said "${said}"; the account's table ${table < 300 ? 'is in: ' + JSON.stringify(online) : 'is not in yet (' + table + '), so kept on the phone'}; on the phone: ${JSON.stringify(kept[0])}`);
  await sleep(1500);
  /* nothing offered: a good rating with good scores; a low rating with good scores; then, below, a good rating with low scores */
  const goodGood = !(await offeredNow());
  await go('/home/week', `!!document.querySelector('#rate-save')`);
  await rate(2, 2);
  const lowGood = !(await offeredNow());

  /* a hard week, asks first: offered, two choices; yes eases week 2 */
  await keep([
    { id: 'match', level: 1, pct: 40, day: addDays(START, 1) }, { id: 'match', level: 1, pct: 50, day: addDays(START, 2) }, { id: 'mum', level: 1, pct: 45, day: addDays(START, 3) },
  ]);
  await go('/home/week', `!!document.querySelector('#rate-save')`);
  await rate(4, 4);
  const goodLow = !(await offeredNow());
  check('good-week-no-offer', goodGood && lowGood && goodLow, `nothing offered: rated 4 and 4 with good scores ${goodGood}; 2 and 2 with good scores ${lowGood}; 4 and 4 with low scores ${goodLow}`);
  await go('/home/week', `!!document.querySelector('#rate-save')`);
  await rate(2, 3);
  const offered = await page.waitFor(`!!document.querySelector('#week-ease')`, 6000);
  const q = await text('#week-ease p');
  const n = await page.eval(`document.querySelectorAll('#week-ease button').length`);
  if (offered) await page.tap('#ease-yes');
  const yes = await page.waitFor(`document.querySelector('#week-eased')?.textContent === ${JSON.stringify(copy.week.eased)}`, 8000);
  await sleep(1500);
  const r1 = runNow();
  check('ease-ask', offered && q === copy.week.easeQ && n === 2 && yes && (r1?.baseline?.easyWeeks ?? []).includes(2), `asked "${q}" with ${n} choices; said "${await text('#week-eased')}"; on the account: ${JSON.stringify(r1?.baseline)}`);
  await go('/home', `!!document.querySelector('#program-day')`);
  /* eased: marked on the card; its line moved to Help (Build 14, the line check) */
  const easedLine = await page.waitFor(`document.querySelector('#today')?.dataset.eased === 'week' && !document.querySelector('#program-eased')`, 8000);
  check('ease-week-plan', easedLine, `today (day 9, week 2): eased for ${await page.eval(`document.querySelector('#today')?.dataset.eased`)}`);

  /* by itself: eased and said, no question */
  startRun('auto');
  await page.eval(`localStorage.removeItem('rp.program.${ME}')`);
  await go('/home/week', `!!document.querySelector('#rate-save')`);
  await rate(1, 2);
  const autoSaid = await page.waitFor(`document.querySelector('#week-eased')?.textContent === ${JSON.stringify(copy.week.eased)}`, 8000);
  await sleep(1500);
  const r2 = runNow();
  check('ease-auto', autoSaid && !(await page.eval(`!!document.querySelector('#week-ease')`)) && (r2?.baseline?.easyWeeks ?? []).includes(2) && r2?.adjust === 'auto',
    `said "${await text('#week-eased')}"; asked: ${await page.eval(`!!document.querySelector('#week-ease')`)}; on the account: ${JSON.stringify(r2?.baseline)}`);

  /* the range retest: offered when the last test is a month old; not again within the month */
  await page.eval(`localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: ${JSON.stringify(new Date(Date.now() - 40 * 86400e3).toISOString())}, by: 'test' })); localStorage.removeItem('rp.rangeoffer.${ME}')`);
  await go('/home/week', `!!document.querySelector('#week-wins')`);
  const shown = await page.waitFor(`!!document.querySelector('#week-range')`, 5000);
  const rangeText = await text('#week-range p');
  await go('/home/week', `!!document.querySelector('#week-wins')`);
  await sleep(800);
  const sameDay = await page.eval(`!!document.querySelector('#week-range')`);
  await page.eval(`localStorage.setItem('rp.rangeoffer.${ME}', JSON.stringify(${JSON.stringify(addDays(today, -10))}))`);
  await go('/home/week', `!!document.querySelector('#week-wins')`);
  await sleep(800);
  const tenDays = await page.eval(`!!document.querySelector('#week-range')`);
  await page.eval(`localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: ${JSON.stringify(new Date(Date.now() - 5 * 86400e3).toISOString())}, by: 'test' })); localStorage.removeItem('rp.rangeoffer.${ME}')`);
  await go('/home/week', `!!document.querySelector('#week-wins')`);
  await sleep(800);
  const fresh = await page.eval(`!!document.querySelector('#week-range')`);
  await go('/home/week', `!!document.querySelector('#week-wins')`);
  if (shown) {
    await page.eval(`localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: ${JSON.stringify(new Date(Date.now() - 40 * 86400e3).toISOString())}, by: 'test' })); localStorage.removeItem('rp.rangeoffer.${ME}')`);
    await go('/home/week', `!!document.querySelector('#week-range')`);
    await page.tap('#week-range-go');
  }
  const opened = await page.waitFor(`location.hash.includes('rangecheck')`, 5000);
  check('range-offer', shown && rangeText === copy.week.range && sameDay && !tenDays && !fresh && opened,
    `a month since the last test: offered "${rangeText}"; again that day ${sameDay}; offered 10 days ago: ${tenDays}; tested 5 days ago: ${fresh}; Retest my range opens the range check: ${opened}`);
  await go('/home', `!!document.querySelector('h1')`);

  /* no program: the weeks count from sign-up */
  endAll();
  await page.eval(`localStorage.removeItem('rp.program.${ME}')`);
  const since = dayOf(S.user.created_at);
  const wantN = weeksDone(since, today);
  await go('/home/week', `!!document.querySelector('#week-wrapup[data-week]') || !!document.querySelector('#week-none')`);
  const gotN = await page.eval(`+document.querySelector('#week-wrapup')?.dataset.week || 0`);
  const gotFrom = await page.eval(`document.querySelector('#week-wrapup')?.dataset.from`);
  check('no-program-weeks', wantN >= 1 && gotN === wantN && gotFrom === weekSpan(since, wantN).from && !(await page.eval(`!!document.querySelector('#week-plan')`)),
    `signed up ${since}: week ${gotN} from ${gotFrom} (want ${wantN} from ${weekSpan(since, wantN).from}); no plan line`);
  words.push(...(await knownWords()));

  await page.c.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
  startRun('ask');
  await page.eval(`localStorage.removeItem('rp.wrapup.seen.${ME}'); localStorage.removeItem('rp.program.${ME}')`);
  for (const [h, ready] of [['/home', '#wrapup-ready'], ['/home/week', '#week-wins']]) {
    await go(h, `!!document.querySelector('${ready}')`);
    await sleep(300);
    if (!(await fits())) narrow.push(h + ' at 360');
    words.push(...(await knownWords()));
  }
  check('pages-360', narrow.length === 0, narrow.join(', ') || 'Train with the card, and the wrap-up, fit at 390 and 360');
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
    const left = (rest('GET', `/rest/v1/program_runs?select=id&student_id=eq.${ME}&created_at=gte.${encodeURIComponent(T0)}`, TOKEN).json ?? []).length;
    console.log(`cleaned up: ${gone.json} program runs, check-ins and ratings (${gone.status}); ${res.line}; left from this run: ${left}`);
    if (gone.status >= 300 || left) results.push({ name: 'cleanup', ok: false });
  } catch { /* best effort */ }
  await env.close();
  server.close();
}
function clearProgramsSince(since) {
  return rest('POST', '/rest/v1/rpc/clear_my_test_programs', TOKEN, { since });
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
