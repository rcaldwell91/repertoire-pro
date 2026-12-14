/* Robert, Big build 3, Part 3: programs in the app. Online, signed in as the
   test singer only (RP_ONLINE=1); the linked test coach only reads.
   - Picking: the two presets, each marked draft, with its goals; "browse
     exercises yourself"; no more than 4 choices at once; "by itself or asks
     first" has no default, and Start waits for it; the run is kept on the
     account, from set-up as from Train.
   - Start asks how much time and how the voice feels; Canta trims the day to fit; leaving keeps it; Change time asks
     again (Build 16).
   - Today: the day counter, the focus, today's plan in the spec's order,
     each part "To do" until a result for it is saved today, then "Done";
     the goal lines never on the exercise screen. All of it done: the day is
     kept as a result, then the check-in, one screen, optional, saved to the
     account, private (the coach can't read it, nor anyone signed out).
   - A sore throat yesterday eases today. Moving up: an offer with two
     choices ("asks first"), or done and said ("by itself").
   - Progress: each goal's start and now, like with like at its level.
   - Ending the program; pages at 360 wide; every word from the copy, the
     lessons or the programs.
   Prints one line per check; exits 1 if any fails. */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve, resultsKeptOnPhone } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { FOUNDATIONS, PITCH_TOP, PROGRAMS, fitDay, planFor } from '../src/core/programs.ts';
import { LESSONS } from '../src/core/lessons.ts';
import { dayOf } from '../src/core/streak.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { clearTestResults, COACH_EMAIL, EMAIL, OUTSIDER_EMAIL, password } from './test-account.mjs';
/* the exercise list imports the app's words without a file ending: loaded once the app's own loader is in */
await import('../scripts/ai/ts-register.mjs');
const { EXERCISES } = await import('../src/core/exercises.ts');
const { isQuiet } = await import('../src/core/traingroups.ts');

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ALL = ['pick-shows', 'pick-few-choices', 'adjust-no-default', 'start-saved', 'setup-door', 'today-card', 'program-fit', 'goals-not-on-exercise', 'ticks', 'day-kept',
  'checkin-one-screen', 'checkin-saved', 'checkin-private', 'eased-after-sore', 'offer-ask', 'offer-auto', 'progress-like-with-like', 'end-program', 'pages-360',
  'pages-words', 'no-page-errors'];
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
    ...(token ? ['-H', 'authorization: Bearer ' + token] : []), '-H', 'content-type: application/json', ...(body ? ['--data', JSON.stringify(body)] : [])], { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not json */ }
  return { status: Number(out.slice(i + 1)), json };
}
const signIn = (email) => rest('POST', '/auth/v1/token?grant_type=password', null, { email, password: password(email) }).json;
/* the flow runs on the long-lived test singer (Build 4: the clean-up is in, so its
   program runs and check-ins go at the end, through clear_my_test_programs and
   clear_my_test_results); the linked coach and the outsider for privacy */
const S = signIn(EMAIL), C = signIn(COACH_EMAIL), O = signIn(OUTSIDER_EMAIL);
if (!S?.access_token || !C?.access_token || !O?.access_token) { console.log('FAIL setup: could not sign in as the test accounts'); process.exit(1); }
const ME = S.user.id, TOKEN = S.access_token;
const clearPrograms = (since) => rest('POST', '/rest/v1/rpc/clear_my_test_programs', TOKEN, { since });
const T0 = new Date(Date.now() - 1000).toISOString();
const today = dayOf(Date.now());
const sec = (n) => new Date(Date.now() - n * 1000);
const ago = (n, h = 12) => { const d = new Date(); d.setHours(h, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
const runs = () => rest('GET', `/rest/v1/program_runs?select=id,program,started_on,adjust,moves,baseline,ended_at&student_id=eq.${ME}&created_at=gte.${encodeURIComponent(T0)}&order=created_at.desc`, TOKEN).json ?? [];
const endAll = () => { for (const r of runs().filter((x) => !x.ended_at)) rest('PATCH', `/rest/v1/program_runs?id=eq.${r.id}`, TOKEN, { ended_at: new Date().toISOString() }); };

/* the words a page may show besides the copy: the lessons' and the programs' own */
const KNOWN = new Set([...LESSONS.map((l) => l.title), ...PROGRAMS.flatMap((p) => [p.name, p.line, ...p.goals.map((g) => g.line), ...p.blocks.map((b) => b.focus)])]);
const stray = async () => (await strayWords(page)).filter((l) => !KNOWN.has(l) && !PROGRAMS.some((p) => p.blocks.some((b) => l === fill(copy.program.focus, { focus: b.focus }))));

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
  created_at: (r.at ?? new Date()).toISOString(), online: false, by: ME, ...(r.level ? { level: r.level } : {}), ...(r.pct != null ? { pct: r.pct, score: r.pct, out_of: 100 } : {}) }))))})`);
const words = [];
const narrow = [];

try {
  clearPrograms(new Date(Date.now() - 6 * 3600e3 + 60e3).toISOString());
  for (const r of rest('GET', `/rest/v1/program_runs?select=id&student_id=eq.${ME}&ended_at=is.null`, TOKEN).json ?? []) rest('PATCH', `/rest/v1/program_runs?id=eq.${r.id}`, TOKEN, { ended_at: new Date().toISOString() });
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  await page.tap('#email');
  await page.type(EMAIL);
  await page.tap('#password');
  await page.type(password(EMAIL));
  await page.tap('#sign-in');
  if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
  await page.eval(`localStorage.removeItem('rp.results'); Object.keys(localStorage).filter((k) => k.startsWith('rp.program.') || k.startsWith('rp.checkins.') || k.startsWith('rp.keepat.') || k.startsWith('rp.checkin.skip.') || k.startsWith('rp.ticks.')).forEach((k) => localStorage.removeItem(k))`);

  /* picking */
  /* Programs: from Home's "Change today's session" (Build 15) */
  await go('/home', `!!document.querySelector('#session-change')`);
  await sleep(300);
  await page.tap('#session-change');
  await page.waitFor(`!!document.querySelector('#change-programs')`, 8000);
  await sleep(300);
  await page.tap('#change-programs');
  await page.waitFor(`!!document.querySelector('#program-pick')`, 8000);
  /* Big build 9: a program shows its name and one line; its goals sit behind a tap */
  const hidden = await page.eval(`document.querySelectorAll('.program-goals').length`);
  for (const x of PROGRAMS) await page.tap('#goals-' + x.id);
  const cards = await page.eval(`[...document.querySelectorAll('.program-card')].map((c) => ({ name: c.querySelector('h2').textContent, draft: c.querySelector('.tag')?.textContent,
    goals: [...c.querySelectorAll('.program-goals li')].map((l) => l.textContent), days: c.textContent.includes('days') }))`);
  check('pick-shows', hidden === 0 && cards.length === PROGRAMS.length && PROGRAMS.length === 3 && cards.every((c, i) => c.name === PROGRAMS[i].name && c.draft == null && c.goals.join('|') === PROGRAMS[i].goals.map((g) => g.line).join('|')) &&
    (await page.eval(`!!document.querySelector('#browse-open.btn-link')`)) && (await page.eval(`document.querySelectorAll('[id^="choose-"]').length`)) <= 4, `goals shown before a tap: ${hidden}; ` + JSON.stringify(cards.map((c) => [c.name, c.draft, c.goals.length])));
  const choices = await page.eval(`document.querySelectorAll('#program-pick [id^="choose-"]').length`);
  check('pick-few-choices', choices <= 4, `${choices} choices on screen`);
  words.push(...(await stray()));
  await page.tap('#choose-pitchtop');
  await page.waitFor(`!!document.querySelector('#program-adjust')`, 5000);
  const before = await page.eval(`({ picked: [...document.querySelectorAll('#program-adjust .choice')].filter((b) => b.getAttribute('aria-checked') === 'true').length,
    disabled: document.querySelector('#program-start').disabled, said: document.querySelector('#adjust-pick')?.textContent })`);
  await page.tap('#adjust-ask');
  const after = await page.eval(`document.querySelector('#program-start').disabled`);
  check('adjust-no-default', before.picked === 0 && before.disabled && before.said === copy.program.adjustPick && after === false, JSON.stringify({ before, startAfterPick: !after }));
  words.push(...(await stray()));
  if (!(await fits())) narrow.push('pick at 390');
  await page.tap('#program-start');
  await page.waitFor(`location.hash === '#/home' && !!document.querySelector('#program-day')`, 15000);
  const r1 = runs()[0];
  check('start-saved', r1?.program === 'pitchtop' && r1.adjust === 'ask' && r1.started_on === today && !r1.ended_at, JSON.stringify(r1));

  /* set-up has the door too */
  await go('/profile/setup', `!!document.querySelector('#setup-go-programs')`);
  await page.tap('#setup-go-programs');
  check('setup-door', await page.waitFor(`location.hash === '#/profile/programs'`, 8000));

  /* today */
  await go('/home', `!!document.querySelector('#program-day')`);
  const plan = planFor(PITCH_TOP, 0);
  const card = await page.eval(`({ day: document.querySelector('#program-day').textContent, focus: document.querySelector('#program-focus').textContent,
    tests: document.querySelector('#program-tests')?.textContent ?? null, keys: [...document.querySelectorAll('.plan-part')].map((e) => e.dataset.key),
    todo: [...document.querySelectorAll('.plan-part .plan-tick')].map((e) => e.dataset.done), checkin: !!document.querySelector('#checkin') })`);
  check('today-card', card.day === fill(copy.program.dayOf, { n: 1, all: 30 }) && card.focus === fill(copy.program.focus, { focus: plan.focus }) && card.tests === null /* the line went (Build 14, the line check) */ &&
    JSON.stringify(card.keys) === JSON.stringify(plan.parts.map((x) => x.key)) && card.todo.every((d) => d === 'false') && !card.checkin, JSON.stringify(card));
  words.push(...(await stray()));
  if (!(await fits())) narrow.push('today at 390');
  /* Start asks how much time and how the voice feels, then Canta trims the day to fit (Robert, 14 Dec, Build 16) */
  await page.tap('#today-start');
  const askedTime = await page.waitFor(`!!document.querySelector('#today #coach-mins') && !document.querySelector('#today-start')`, 5000);
  await page.tap('#coach-mins [data-mins="10"]');
  const askedFeel = await page.waitFor(`!!document.querySelector('#today #coach-feel')`, 5000);
  await page.tap('#coach-feel [data-feel="okay"]');
  const ran10 = await page.waitFor(`location.hash.startsWith('#/train/routine/today/')`, 8000);
  /* back on Home (left partway, as after a phone call): the same trimmed day, with its line */
  await go('/home', `!!document.querySelector('#program-day')`);
  const q = (id) => { const e = EXERCISES.find((x) => x.id === id); return !!e && isQuiet(e); };
  const want10 = fitDay(plan.parts, 10, 'okay', q).parts.map((x) => x.key);
  const short = await page.eval(`({ keys: [...document.querySelectorAll('.plan-part')].map((e) => e.dataset.key), line: document.querySelector('#program-fit')?.textContent ?? null,
    start: !!document.querySelector('#today-start') })`);
  /* Start again goes straight in (asked once a day); Change time asks again */
  await page.tap('#program-fit-change');
  const again = await page.waitFor(`!!document.querySelector('#today #coach-mins')`, 5000);
  await page.tap('#coach-mins [data-mins="30"]');
  await page.tap('#coach-feel [data-feel="good"]');
  await page.waitFor(`location.hash.startsWith('#/train/routine/today/')`, 8000);
  await go('/home', `!!document.querySelector('#program-day')`);
  const want30 = fitDay(plan.parts, 30, 'good', q).parts.map((x) => x.key);
  const full = await page.eval(`[...document.querySelectorAll('.plan-part')].map((e) => e.dataset.key)`);
  check('program-fit', askedTime && askedFeel && ran10 && JSON.stringify(short.keys) === JSON.stringify(want10) && want10.length < plan.parts.length
    && short.line?.startsWith(fill(copy.program.fitted, { n: 10 })) && short.start && again && JSON.stringify(full) === JSON.stringify(want30),
    `Start asked the time ${askedTime}, then the voice ${askedFeel}, then opened the day ${ran10}; at 10 minutes, okay: ${short.keys.join(', ')} (want ${want10.join(', ')}), "${short.line}"; ` +
    `Change time asked again ${again}; at 30 minutes, good: ${full.length} of ${plan.parts.length} parts`);
  /* Start opens the plan's first exercise: no goal line on it */
  await page.tap('#today-start');
  await page.waitFor(`location.hash.startsWith('#/train/routine/today/')`, 8000);
  await sleep(800);
  const exText = await page.eval(`document.body.innerText`);
  check('goals-not-on-exercise', !/By the end, you can/.test(exText) && exText.includes(copy.ex[plan.parts[0].id].name), `opened ${await page.eval('location.hash')}`);

  /* every part done today (as each would keep its result): ticked, the day kept */
  const ex = plan.parts.filter((x) => x.kind === 'ex');
  await keep([...ex.map((x) => ({ id: x.id, level: x.level, pct: 60 })), { id: 'practise-line', pct: 70 }, ...plan.parts.filter((x) => x.kind === 'lesson').map((x) => ({ id: 'lesson-' + x.id }))]);
  await go('/home', `!!document.querySelector('#program-day')`);
  const ticked = await page.waitFor(`[...document.querySelectorAll('.plan-part .plan-tick')].every((e) => e.dataset.done === 'true') && !!document.querySelector('#program-day-done')`, 10000);
  check('ticks', ticked, `${await page.eval(`[...document.querySelectorAll('.plan-part .plan-tick')].filter((e) => e.dataset.done === 'true').length`)} of ${plan.parts.length} parts done`);
  await sleep(2500);
  const dayRow = rest('GET', `/rest/v1/results?select=app_ex_id,score,out_of,created_at&student_id=eq.${ME}&app_ex_id=eq.program-day&created_at=gte.${encodeURIComponent(T0)}`, TOKEN).json ?? [];
  check('day-kept', dayRow.length === 1 && dayRow[0].score === 1 && dayRow[0].out_of === 30, JSON.stringify(dayRow));

  /* the check-in: optional, one screen, both taps needed */
  const ci = await page.eval(`({ shown: !!document.querySelector('#checkin'), save: document.querySelector('#checkin-save')?.disabled, felt: document.querySelectorAll('#checkin-felt .choice').length,
    throat: document.querySelectorAll('#checkin-throat .choice').length, skip: !!document.querySelector('#checkin-skip'), note: !!document.querySelector('#checkin-note') })`);
  await page.tap('#checkin-felt .choice[data-val="good"]');
  const halfway = await page.eval(`document.querySelector('#checkin-save').disabled`);
  check('checkin-one-screen', ci.shown && ci.save === true && ci.felt === 3 && ci.throat === 3 && ci.skip && ci.note && halfway === true, JSON.stringify({ ...ci, oneTapOnly: halfway }));
  await page.tap('#checkin-throat .choice[data-val="fine"]');
  await page.tap('#checkin-note');
  await page.type('test check-in');
  await page.tap('#checkin-save');
  const savedSaid = await page.waitFor(`document.querySelector('#checkin-saved')?.textContent.includes(${JSON.stringify(copy.checkin.savedOnline)})`, 10000);
  const ciRows = rest('GET', `/rest/v1/checkins?select=day,felt,throat,note&student_id=eq.${ME}&created_at=gte.${encodeURIComponent(T0)}`, TOKEN).json ?? [];
  check('checkin-saved', savedSaid && ciRows.length === 1 && ciRows[0].felt === 'good' && ciRows[0].throat === 'fine' && ciRows[0].note === 'test check-in' && ciRows[0].day === today, JSON.stringify(ciRows));
  /* private: the linked test coach reads none of the test singer's check-ins or program runs, though the singer has some; nor does the outsider */
  const SID = ME;
  const ownCi = (rest('GET', `/rest/v1/checkins?select=id&student_id=eq.${SID}`, S.access_token).json ?? []).length;
  const ownRuns = (rest('GET', `/rest/v1/program_runs?select=id&student_id=eq.${SID}`, S.access_token).json ?? []).length;
  const coachSees = rest('GET', `/rest/v1/checkins?select=id&student_id=eq.${SID}`, C.access_token);
  const coachRuns = rest('GET', `/rest/v1/program_runs?select=id&student_id=eq.${SID}`, C.access_token);
  const coachFresh = rest('GET', `/rest/v1/checkins?select=id&student_id=eq.${SID}`, O.access_token);
  const anon = rest('GET', `/rest/v1/checkins?select=id&limit=1`, null);
  const coachAdds = rest('POST', '/rest/v1/checkins', C.access_token, { student_id: SID, day: today, felt: 'bad', throat: 'sore' });
  check('checkin-private', ownCi > 0 && ownRuns > 0 && (coachSees.json ?? []).length === 0 && (coachRuns.json ?? []).length === 0 && (coachFresh.json ?? []).length === 0 &&
    anon.status >= 400 && coachAdds.status >= 400,
    `the linked singer has ${ownCi} check-ins and ${ownRuns} program runs; the linked coach reads ${(coachSees.json ?? []).length} and ${(coachRuns.json ?? []).length}, and adding one for the singer: ${coachAdds.status}; the outsider reads: ${(coachFresh.json ?? []).length}; signed out: ${anon.status}`);
  words.push(...(await stray()));

  /* a sore throat yesterday eases today */
  const key = 'rp.checkins.' + ME;
  await page.eval(`localStorage.setItem(${JSON.stringify(key)}, JSON.stringify([{ day: ${JSON.stringify(dayOf(ago(1)))}, felt: 'okay', throat: 'sore' }, ...JSON.parse(localStorage.getItem(${JSON.stringify(key)}) || '[]')]))`);
  await page.eval(`localStorage.removeItem('rp.results')`);
  await go('/home', `!!document.querySelector('#program-day')`);
  /* eased: marked on the card; its line moved to Help (Build 14, the line check) */
  const eased = await page.waitFor(`document.querySelector('#today')?.dataset.eased === 'yesterday' && !document.querySelector('#program-eased')`, 8000);
  check('eased-after-sore', eased, 'after "sore" yesterday: ' + (await page.eval(`document.querySelector('#today')?.dataset.eased`)));

  /* moving up: Foundations, asks first, after high scores on 3 sessions over 2 days */
  endAll();
  await page.eval(`localStorage.setItem(${JSON.stringify(key)}, '[]')`);
  await go('/profile/programs', `!!document.querySelector('#choose-foundations')`);
  await page.tap('#choose-foundations');
  await page.tap('#adjust-ask');
  await page.tap('#program-start');
  await page.waitFor(`!!document.querySelector('#program-day')`, 15000);
  await keep([{ id: 'sustain', level: 1, pct: 95, at: sec(30) }, { id: 'sustain', level: 1, pct: 92, at: sec(20) }, { id: 'sustain', level: 1, pct: 91, at: sec(10) }]);
  await go('/home', `!!document.querySelector('#program-day')`);
  const noOfferOneDay = !(await page.waitFor(`!!document.querySelector('#program-offer')`, 4000));
  await keep([{ id: 'sustain', level: 1, pct: 95, at: ago(1) }, { id: 'sustain', level: 1, pct: 92, at: sec(20) }, { id: 'sustain', level: 1, pct: 91, at: sec(10) }]);
  /* yesterday is before the run started: the offer counts only from the start, so the run is started a day earlier here, as a real one begun yesterday would be */
  const fr = runs()[0];
  rest('PATCH', `/rest/v1/program_runs?id=eq.${fr.id}`, TOKEN, { ended_at: new Date().toISOString() });
  const back1 = rest('POST', '/rest/v1/program_runs', TOKEN, { student_id: ME, program: 'foundations', started_on: dayOf(ago(1)), adjust: 'ask', moves: {}, baseline: {} });
  await go('/home', `!!document.querySelector('#program-day')`);
  const offered = await page.waitFor(`!!document.querySelector('#program-offer')`, 10000);
  const offerText = await text('#program-offer p');
  const offerButtons = await page.eval(`document.querySelectorAll('#program-offer button').length`);
  if (offered) await page.tap('#offer-up');
  await sleep(2500);
  const movedRow = runs().find((r) => !r.ended_at);
  check('offer-ask', back1.status < 300 && noOfferOneDay && offered && offerButtons === 2 && offerText === fill(copy.program.moveUp, { name: copy.ex.sustain.name, level: copy.levels[2] }) &&
    movedRow?.moves?.sustain === 2, `on one day only: no offer ${noOfferOneDay}; over two days: "${offerText}", ${offerButtons} choices; moved up on the account: ${JSON.stringify(movedRow?.moves)}`);

  /* by itself: done and said */
  rest('PATCH', `/rest/v1/program_runs?id=eq.${movedRow.id}`, TOKEN, { ended_at: new Date().toISOString() });
  rest('POST', '/rest/v1/program_runs', TOKEN, { student_id: ME, program: 'foundations', started_on: dayOf(ago(1)), adjust: 'auto', moves: {}, baseline: {} });
  await go('/home', `!!document.querySelector('#program-day')`);
  const said = await page.waitFor(`document.querySelector('#program-moved')?.textContent === ${JSON.stringify(fill(copy.program.moved, { name: copy.ex.sustain.name, level: copy.levels[2] }))}`, 10000);
  await sleep(1500);
  const autoRow = runs().find((r) => !r.ended_at);
  check('offer-auto', said && !(await page.eval(`!!document.querySelector('#program-offer')`)) && autoRow?.moves?.sustain === 2, `said "${await text('#program-moved')}"; on the account: ${JSON.stringify(autoRow?.moves)}`);

  /* progress: like with like, at the goal's level */
  /* the newest is at another level: it must not count */
  /* seconds apart, just now (4 Dec: set at 8am and 9am, a run before 9am had the order wrong and proved nothing) */
  await keep([{ id: 'match', level: 1, pct: 50, at: sec(30) }, { id: 'match', level: 1, pct: 70, at: sec(20) }, { id: 'match', level: 2, pct: 99, at: sec(10) }]);
  await go('/profile/program', `!!document.querySelector('#goal-notes')`);
  await page.waitFor(`document.querySelector('#goal-notes .goal-start')?.textContent.includes('50%')`, 10000);
  const g = await page.eval(`({ start: document.querySelector('#goal-notes .goal-start').textContent, now: document.querySelector('#goal-notes .goal-now').textContent,
    goals: [...document.querySelectorAll('.program-goal')].length })`);
  check('progress-like-with-like', g.start === copy.program.start1 + '50%' && g.now === copy.program.nowAt + '70%' && g.goals === FOUNDATIONS.goals.length, JSON.stringify(g));
  words.push(...(await stray()));
  if (!(await fits())) narrow.push('progress at 390');

  /* ending it */
  await page.tap('#program-end');
  await page.waitFor(`!!document.querySelector('#program-end-sure')`, 4000);
  await page.tap('#program-end-yes');
  await page.waitFor(`location.hash === '#/home'`, 8000);
  const gone = await page.waitFor(`!document.querySelector('#program-day') && !!document.querySelector('#go-coach')`, 8000);
  const left = runs().filter((r) => !r.ended_at).length;
  check('end-program', gone && left === 0, `the program's card gone, the usual Today back: ${gone}; runs still open: ${left}`);

  /* 360 wide */
  await page.c.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
  for (const h of ['/profile/programs', '/home', '/profile/program']) {
    await go(h, `!!document.querySelector('h1')`);
    await sleep(400);
    if (!(await fits())) narrow.push(h + ' at 360');
    words.push(...(await stray()));
  }
  check('pages-360', narrow.length === 0, narrow.join(', ') || 'picking, Today and progress fit at 390 and 360');
  check('pages-words', words.length === 0, words.length ? 'not from the copy, lessons or programs: ' + [...new Set(words)].join(' | ') : 'every word from the copy, the lessons or the programs');
  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const done = new Set(results.map((r) => r.name));
  for (const n of ALL) if (!done.has(n)) check(n, false, why);
} finally {
  try {
    /* what this run saved on the test singer goes: its program runs and check-ins, and its results (the finished day) */
    const gone = clearPrograms(T0);
    const res = clearTestResults(SUPABASE_URL, SUPABASE_KEY, TOKEN, T0);
    const left = (rest('GET', `/rest/v1/program_runs?select=id&student_id=eq.${ME}&created_at=gte.${encodeURIComponent(T0)}`, TOKEN).json ?? []).length +
      (rest('GET', `/rest/v1/checkins?select=id&student_id=eq.${ME}&created_at=gte.${encodeURIComponent(T0)}`, TOKEN).json ?? []).length;
    console.log(`cleaned up: ${gone.json} program runs and check-ins (${gone.status}), ${res.line}; left from this run: ${left}`);
    if (gone.status >= 300 || left || res.removed < 0) results.push({ name: 'cleanup', ok: false });
  } catch { /* best effort */ }
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
