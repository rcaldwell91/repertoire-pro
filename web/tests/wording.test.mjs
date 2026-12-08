/* Big build 9, on the built app, signed out (a phone's own singer).
   - expert-name: the top band is Expert (names file and the Singer levels
     screen); nothing a singer sees says Professional.
   - no-routine-word: no screen a singer reaches says "routine".
   - coach-tab-line: the Coach tab keeps its title and says coaches are coming.
   - levels-next-only: Singer levels shows your level and the next; the rest behind "All levels".
   - goal-line: an exercise shows its short goal line.
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { copy } from '../src/core/copy.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({});
const { page } = env;
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  return page.waitFor(ready, ms);
};
const body = () => page.eval(`document.body.innerText`);

try {
  await go('/train', `!!document.querySelector('main h1')`);
  await page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }))`);

  if (want('expert-name')) {
    const names = JSON.parse(readFileSync(resolve(WEB, 'public/levels.json'), 'utf8')).names ?? JSON.parse(readFileSync(resolve(WEB, 'public/levels.json'), 'utf8'));
    await go('/profile/levels', `!!document.querySelector('#levels-list') || document.querySelectorAll('.level-row, .level-step').length > 0 || document.body.innerText.includes('Beginner 1')`);
    await sleep(500);
    const t = await body();
    const four = [1, 2, 3, 4].map((n) => 'Expert ' + n);
    const live = await page.eval(`fetch('levels.json').then((r) => r.json())`);
    const liveText = JSON.stringify(live);
    check('expert-name', four.every((n) => JSON.stringify(names).includes(n)) && four.every((n) => liveText.includes(n)) && !/Professional/.test(JSON.stringify(names)) && !/Professional/.test(liveText) && !/Professional/.test(t),
      `the names file ${JSON.stringify(names).includes('Expert 4') ? 'has' : 'lacks'} Expert 1 to 4; the served file ${liveText.includes('Expert 4') ? 'has' : 'lacks'} them; the screen ${/Professional/.test(t) ? 'says' : 'never says'} Professional`);
  }

  if (want('no-routine-word')) {
    const routes = ['/home', '/train', '/train/routines', '/train/programs', '/train/cat/warmup', '/train/ex/mum', '/learn', '/learn/lesson/heard', '/profile', '/profile/levels', '/train/coach', '/coach'];
    const bad = [];
    for (const r of routes) {
      await go(r, `!!document.querySelector('main h1') || !!document.querySelector('main button')`);
      await sleep(400);
      const t = await body();
      if (/routine/i.test(t)) bad.push(r);
    }
    /* the lesson's own line, and Train's link */
    await go('/train', `!!document.querySelector('#more-routines')`);
    const link = await page.eval(`document.querySelector('#more-routines')?.textContent ?? null`);
    check('no-routine-word', bad.length === 0 && link === copy.train.routines && link === 'More programs', `Train's link says "${link}"; screens that say routine: ${bad.join(', ') || 'none'}`);
  }

  if (want('coach-tab-line')) {
    await go('/coach', `!!document.querySelector('main h1')`);
    await sleep(300);
    const h1 = await page.eval(`document.querySelector('main h1')?.textContent ?? null`);
    const line = await page.eval(`document.querySelector('#coach-soon')?.textContent ?? null`);
    check('coach-tab-line', h1 === copy.tabs.coach && line === copy.coachTab.soon, `title "${h1}"; line "${line}"`);
  }

  if (want('levels-next-only')) {
    /* the top level has no next one */
    await go('/profile/levels', `!!document.querySelector('#level-now')`);
    await sleep(300);
    const top = await page.eval(`[...document.querySelectorAll('#levels .ex-row')].map((r) => r.dataset.level).join()`);
    await page.eval(`localStorage.setItem('rp.singer.out', JSON.stringify({ level: 1, ex: {}, lessons: [] }))`);
    await go('/profile/levels', `!!document.querySelector('#level-now')`);
    await sleep(400);
    const first = await page.eval(`[...document.querySelectorAll('#levels .ex-row')].map((r) => r.dataset.level).join()`);
    if (await page.eval(`!!document.querySelector('#levels-all')`)) await page.tap('#levels-all');
    const all = await page.eval(`document.querySelectorAll('#levels .ex-row').length`);
    const hidden = await page.eval(`!document.querySelector('#levels-all')`);
    check('levels-next-only', top === '16' && first === '1,2' && all === 16 && hidden, `at the top level ${top}; at Beginner 1 ${first}; after All levels ${all} rows`);
  }

  if (want('goal-line')) {
    await go('/train/ex/mum', `!!document.querySelector('#ex-start')`);
    await sleep(500);
    const t = await body();
    check('goal-line', t.includes(copy.ex.mum.goal) && copy.ex.mum.goal === 'An easy hum to start the voice.', `Mum's goal "${copy.ex.mum.goal}" ${t.includes(copy.ex.mum.goal) ? 'shown' : 'not shown'}`);
  }

  check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message);
} finally {
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
