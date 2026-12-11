/* Build 13, Part 4 (Robert, 10 Dec): there is always a way out. Every step of the daily warm-up and the sessions can
   be skipped before it starts and while it runs, and every Coach me step can be skipped, an exercise step included.
   Offline, in a real Chrome, with a recorded voice as the mic (RP_MIC).
   - skip-before: the daily warm-up's first step, not started: Skip opens the next step
   - skip-running: a step running (Start tapped): Skip stops the sound and opens the next step
   - skip-last: Skip on the last step goes back to Train
   - coach-skip: Coach me's first step (an exercise): Skip moves on to the next step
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
  if (want('coach-skip')) {
    await go('/home', `!!document.querySelector('#go-coach')`);
    await page.eval(`sessionStorage.removeItem('rp.coach.now')`);
    await go('/home', `!!document.querySelector('#go-coach')`);
    await page.tap('#go-coach');
    await page.waitFor(`!!document.querySelector('#coach-mins')`, 5000);
    await page.tap('#coach-mins [data-mins="10"]');
    await page.waitFor(`!!document.querySelector('#coach-feel')`, 3000);
    await page.tap('#coach-feel [data-feel="good"]');
    await page.waitFor(`!!document.querySelector('#coach-step')`, 3000);
    const kind = await page.eval(`document.querySelector('#coach-step')?.dataset.kind`);
    const had = await page.eval(`!!document.querySelector('#coach-skip')`);
    if (had) await page.tap('#coach-skip');
    await sleep(500);
    const at = await page.eval(`JSON.parse(sessionStorage.getItem('rp.coach.now') || 'null')?.at`);
    check('coach-skip', kind === 'ex' && had && at === 1, `first step a ${kind}; Skip shown ${had}; now at step ${at}`);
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
  const ALL = ['skip-before', 'skip-running', 'skip-last', 'coach-skip', 'hidden-keeps', 'no-page-errors'];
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
