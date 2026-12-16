/* Build 13, Part 4 (Robert, 10 Dec): there is always a way out. Every step of the daily warm-up and the sessions can
   be skipped before it starts and while it runs, and every Coach me step can be skipped, an exercise step included.
   Offline, in a real Chrome, with a recorded voice as the mic (RP_MIC).
   - skip-before: the daily warm-up's first step, not started: Skip opens the next step
   - skip-running: a step running (Start tapped): Skip stops the sound and opens the next step
   - skip-last: Skip on the last step goes back to Train
   - coach-skip: Coach me's first step (an exercise): Skip moves on to the next step
   - check-resume (Build 14, Robert 11 Dec): a level check left partway, the app closed: Home offers to carry on, and the
     check opens at the same step with the take already sung kept
   - coach-resume (Build 14): a Coach me session left partway, the app closed: it opens at the same step; another day's
     session is not carried on (a new one is planned for today)
   - hidden-keeps (Part 5): the app hidden part way through a sung exercise: the rounds already sung give their result,
     as Close does (they used to be lost, back to the start)
   Prints one line per check; exits 1 if any fails. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const MIC = process.env.RP_MIC;
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...ns) => !ONLY.length || ns.some((n) => ONLY.includes(n));
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: MIC, allowMic: true });
const { page } = env;
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const hash = () => page.eval(`location.hash`);
/* Home with Today's session on it: a phone with a range (Build 15, Part 4: without one, Home is only "Find your range") */
const goHome = async () => {
  await go('/home', `!!document.querySelector('#go-coach') || !!document.querySelector('#home-first')`);
  if (await page.eval(`!!document.querySelector('#home-first')`)) {
    await page.eval(`localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }))`);
    await go('/home', `!!document.querySelector('#go-coach')`);
  }
};

try {
  if (want('skip-before')) {
    await go('/train/routine/daily/0', `!!document.querySelector('#skip-step')`);
    await page.tap('#skip-step');
    const to = await page.waitFor(`location.hash === '#/train/routine/daily/1'`, 4000);
    check('skip-before', to, 'Skip went to ' + (await hash()));
  }
  if (want('skip-running')) {
    await go('/train/routine/daily/1', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    const ran = await page.waitFor(`!!document.querySelector('#ex-skip-run')`, 8000);
    if (ran) await page.tap('#ex-skip-run');
    const to = await page.waitFor(`location.hash === '#/train/routine/daily/2' && !document.querySelector('#ex-run')`, 4000);
    check('skip-running', ran && to, `Skip shown while running ${ran}; went to ${await hash()}`);
  }
  if (want('skip-last')) {
    /* Skip, step after step, to the end: after the last one, Train */
    await go('/train/routine/daily/0', `!!document.querySelector('#skip-step')`);
    let k = 0;
    while (k < 30 && (await hash()).startsWith('#/train/routine/')) {
      const was = await hash();
      await page.waitFor(`!!document.querySelector('#skip-step')`, 8000);
      await page.tap('#skip-step');
      await page.waitFor(`location.hash !== ${JSON.stringify(was)}`, 4000);
      await page.waitFor(`!!document.querySelector('#skip-step') || location.hash === '#/train'`, 4000);
      k++;
    }
    check('skip-last', (await hash()) === '#/train' && k > 1, `Skip through ${k} steps ended on ${await hash()}`);
  }
  /* the step on screen: a lesson or part has its own step (#coach-step), an exercise runs inside the session (#ex-page) */
  const STEP_KIND = `(document.querySelector('#coach-step')?.dataset.kind ?? (document.querySelector('#ex-page') ? 'ex' : null))`;
  if (want('coach-skip')) {
    await goHome();
    await page.eval(`localStorage.removeItem('rp.coach.now.out')`);
    await goHome();
    await page.tap('#go-coach');
    await page.waitFor(`!!document.querySelector('#coach-mins')`, 5000);
    await page.tap('#coach-mins [data-mins="10"]');
    await page.waitFor(`!!document.querySelector('#coach-feel')`, 3000);
    await page.tap('#coach-feel [data-feel="good"]');
    await page.waitFor(`!!document.querySelector('#coach-step, #ex-page')`, 3000);
    const kind = await page.eval(STEP_KIND);
    const had = await page.eval(`!!document.querySelector('#skip-step')`);
    if (had) await page.tap('#skip-step');
    await sleep(500);
    const at = await page.eval(`JSON.parse(localStorage.getItem('rp.coach.now.out') || 'null')?.at`);
    check('coach-skip', kind === 'ex' && had && at === 1, `first step a ${kind}; Skip shown ${had}; now at step ${at}`);
  }
  /* closing the app: this tab's memory goes (a new visit), what the phone keeps stays */
  const closeApp = () => page.eval(`sessionStorage.clear()`);
  if (want('check-resume')) {
    await goHome();
    await page.eval(`localStorage.removeItem('rp.check.now.out')`);
    /* the test opens once the XP bar is full (Build 15, Part 9): a singer on Level 1 with 500 XP earned on the days before
       (the test browser otherwise opens everything, as a Level 16 singer, who has no test left to take) */
    await page.eval(`localStorage.setItem('rp.singer.out', JSON.stringify({ level: 1, ex: {}, lessons: [] }))`);
    await page.eval(`localStorage.setItem('rp.xp.out', JSON.stringify([1, 2, 3].map((k) => ({ day: '2026-12-0' + k, item: 'ex:mum', xp: 200, at: '2026-12-0' + k + 'T10:00:00.000Z' }))))`);
    await go('/profile/level/2', `!!document.querySelector('#level-sing-0')`);
    const ex0 = await page.eval(`document.querySelector('#level-step-0')?.dataset.ex`);
    await page.tap('#level-sing-0');
    await page.waitFor(`location.hash.startsWith('#/train/ex/')`, 5000);
    /* the take sung for step 0, as the exercise's result gives it (85%) */
    await page.eval(`(() => { const k = 'rp.check.now.out'; const v = JSON.parse(localStorage.getItem(k));
      v.takes = { ...v.takes, 0: { ex: ${JSON.stringify(ex0)}, difficulty: 1, pct: 85 } }; delete v.at; localStorage.setItem(k, JSON.stringify(v)); })()`);
    await closeApp();
    await goHome();
    const offered = await page.waitFor(`!!document.querySelector('#go-check')`, 3000);
    if (offered) await page.tap('#go-check');
    const at = await page.waitFor(`location.hash === '#/profile/level/2' && !!document.querySelector('#level-step-said-0')`, 5000);
    const shown = await page.eval(`({ pct: document.querySelector('#level-step-0')?.dataset.pct, next: !!document.querySelector('#level-sing-1') })`);
    check('check-resume', offered && at && shown.pct === '85' && shown.next, `Home offered ${offered}; opened at the check ${at}; ${JSON.stringify(shown)}`);
    await page.eval(`localStorage.removeItem('rp.singer.out'); localStorage.removeItem('rp.check.now.out'); localStorage.removeItem('rp.xp.out')`);
  }
  if (want('coach-resume')) {
    await goHome();
    await page.eval(`localStorage.removeItem('rp.coach.now.out')`);
    await go('/home/session', `!!document.querySelector('#coach-mins')`);
    await page.tap('#coach-mins [data-mins="10"]');
    await page.waitFor(`!!document.querySelector('#coach-feel')`, 3000);
    await page.tap('#coach-feel [data-feel="good"]');
    await page.waitFor(`!!document.querySelector('#coach-step, #ex-page')`, 3000);
    await page.tap('#skip-step');
    await sleep(500);
    const before = await page.eval(`({ ex: document.querySelector('#ex-name')?.textContent, kind: ${STEP_KIND} })`);
    await closeApp();
    await goHome();
    await page.tap('#go-coach');
    const back = await page.waitFor(`!!document.querySelector('#coach-step, #ex-page')`, 5000);
    const after = await page.eval(`({ ex: document.querySelector('#ex-name')?.textContent, kind: ${STEP_KIND},
      at: JSON.parse(localStorage.getItem('rp.coach.now.out') || 'null')?.at })`);
    /* another day: a new session is planned */
    await page.eval(`(() => { const k = 'rp.coach.now.out'; const v = JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify({ ...v, day: '2000-01-01' })); })()`);
    await go('/home/session', `!!document.querySelector('#coach-mins') || !!document.querySelector('#coach-step, #ex-page')`);
    const fresh = await page.eval(`!!document.querySelector('#coach-mins')`);
    check('coach-resume', back && after.at === 1 && after.ex === before.ex && after.kind === before.kind && fresh,
      `before closing ${JSON.stringify(before)}; reopened ${back}: ${JSON.stringify(after)}; another day's session left: new ${fresh}`);
  }
  if (want('hidden-keeps')) {
    await go('/train/ex/mum', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run')`, 8000);
    await sleep(16000);
    const back = await env.hide();
    await sleep(2000);
    await back();
    await sleep(2000);
    const shown = await page.eval(`({ result: !!document.querySelector('#ex-score') || !!document.querySelector('#ex-result') || !!document.querySelector('.ex-result'),
      preview: !!document.querySelector('#ex-start') && !document.querySelector('#ex-score'), run: !!document.querySelector('#ex-run') })`);
    check('hidden-keeps', shown.result && !shown.run, JSON.stringify(shown));
  }
  check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  /* a check that never ran is a failed check, never a silent pass */
  const ALL = ['skip-before', 'skip-running', 'skip-last', 'coach-skip', 'check-resume', 'coach-resume', 'hidden-keeps', 'no-page-errors'];
  for (const n of ALL) if (want(n) && !results.some((r) => r.name === n)) check(n, false, 'the test stopped: ' + e.message);
  check('setup', false, e.message);
} finally {
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
