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
/* Robert's 16 level names (13 Dec, Build 15) */
const LEVEL_NAMES = ['Breath support', 'Onset', 'Pitch accuracy', 'Diction', 'Mixed voice', 'Ear training', 'Resonance', 'Staccato and stamina',
  'Runs', 'Upper range', 'Dynamics', 'Leaps', 'Advanced runs', 'Harmony', 'Agility', 'Vibrato'];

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
    /* Build 15 (Robert, 13 Dec): the levels have their own names now, shown as "Level N · Name"; the bands stay
       Beginner to Expert. The names file, the served file and the screen: Robert's 16, and never Professional. */
    await go('/profile/levels', `document.body.innerText.includes('Level 1')`);
    if (await page.eval(`!!document.querySelector('#levels-all')`)) await page.tap('#levels-all');
    await sleep(500);
    const t = await body();
    const live = await page.eval(`fetch('levels.json').then((r) => r.json())`);
    const liveText = JSON.stringify(live);
    const same = JSON.stringify(names) === JSON.stringify(LEVEL_NAMES) && JSON.stringify(live.names) === JSON.stringify(LEVEL_NAMES);
    const shown = LEVEL_NAMES.every((n, i) => t.includes(`Level ${i + 1} · ${n}`));
    check('expert-name', same && shown && !/Professional/.test(JSON.stringify(names)) && !/Professional/.test(liveText) && !/Professional/.test(t),
      `the names file and the served file hold Robert's 16 names: ${same}; the Levels screen shows each as "Level N · Name": ${shown}; the screen ${/Professional/.test(t) ? 'says' : 'never says'} Professional`);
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
    check('no-routine-word', bad.length === 0 && link === copy.train.routines && link === 'More sessions', `Train's link says "${link}"; screens that say routine: ${bad.join(', ') || 'none'}`);
  }

  if (want('canta-bubble')) {
    /* Build 15 (Robert, 13 Dec): the chat bubble reads "Ask Canta", on every tab, and fits beside the screen's edge */
    const seen = [];
    for (const tab of ['/home', '/train', '/learn', '/sing']) {
      await go(tab, `!!document.querySelector('#assistant-open')`);
      seen.push(await page.eval(`(() => { const b = document.querySelector('#assistant-open'); const r = b.getBoundingClientRect();
        return { tab: ${JSON.stringify(tab)}, says: b.textContent.trim(), fits: r.left >= 0 && r.right <= window.innerWidth && r.height >= 44 }; })()`));
    }
    await page.tap('#assistant-open');
    await page.waitFor(`!!document.querySelector('#assistant')`, 3000);
    const title = await page.eval(`document.querySelector('#assistant h2')?.textContent ?? null`);
    await page.eval(`document.querySelector('#assistant .assistant-top button')?.click()`);
    check('canta-bubble', seen.every((s) => s.says === 'Ask Canta' && s.fits) && title === 'Ask Canta', JSON.stringify(seen) + `; opened, its title "${title}"`);
  }

  if (want('coach-tab-gone')) {
    /* Build 15 (Robert, 13 Dec): the Coach tab is gone, and "coaches are coming" with it. Its old address lands on
       the profile, and takes the old one's place in the history: Back goes to where the singer was, not round again */
    await go('/home', `!!document.querySelector('main h1')`);
    const tab = await page.eval(`!!document.querySelector('#tab-coach')`);
    await page.eval(`location.hash = '/coach'`);
    const landed = await page.waitFor(`location.hash === '#/profile' && document.querySelector('main h1')?.textContent === ${JSON.stringify(copy.pages.profile)}`, 4000);
    const said = await page.eval(`document.body.innerText.includes('Coaches are coming')`);
    await page.back();
    const backTo = await page.waitFor(`location.hash === '#/home'`, 3000);
    check('coach-tab-gone', !tab && landed && !said && backTo, `a Coach tab: ${tab}; the old address lands on the profile: ${landed}; "Coaches are coming" said: ${said}; Back from there goes Home: ${backTo}`);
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
