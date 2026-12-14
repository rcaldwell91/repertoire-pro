/* Prices on every lock (Robert, 14 Dec, Build 16, Part 2; screen test 7): anything that costs money shows its plan and
   price on the choice itself, "Plan B · $19.99/mo", never just a lock. Locks show only while the locks are on, so
   this builds the app with them on and previews each plan, signed in as the test singer (only the owner and the test
   accounts can preview a plan). Then the app as it is (locks off): no price anywhere.
   Needs RP_ONLINE=1 (the plan preview is the server's, for the test account). Prints one line per check. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { buildLocksOn, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { EMAIL, password } from './test-account.mjs';
await import('../scripts/ai/ts-register.mjs');
const { weekKey } = await import('../src/core/billing.ts');

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const ALL = ['price-sing-door', 'price-library', 'price-level', 'price-programs', 'price-words', 'price-plan-b', 'price-weekly', 'price-perform', 'price-playlists', 'price-locks-off'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (process.env.RP_ONLINE !== '1') {
  console.log('FAIL setup: RP_ONLINE=1 is needed (a plan is previewed by the server for the test account)');
  process.exit(1);
}
const A = fill(copy.billing.planPrice, { plan: 'Plan A', price: '9.99' });
const B = fill(copy.billing.planPrice, { plan: 'Plan B', price: '19.99' });
const C = fill(copy.billing.planPrice, { plan: 'Plan C', price: '29.99' });
const APP_ON = buildLocksOn();
const servers = [];
async function open(dir) {
  const s = await serve(REPO, dir);
  servers.push(s.server);
  return s.URL_APP;
}
const env = await launch({ locks: true, online: true });
const { page } = env;
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
let loads = 0;
let URL_APP = await open(APP_ON);
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash + ' (it showed: ' + (await page.eval(`document.querySelector('main')?.innerText.slice(0, 200).replace(/\\s+/g, ' ')`)) + ')');
};
const prices = () => page.eval(`[...document.querySelectorAll('main .lock-price')].map((e) => ({ id: e.id, plan: e.dataset.plan, text: e.textContent, lock: !!e.querySelector('svg') }))`);
const preview = async (plan) => page.eval(`localStorage.setItem('rp.billing.preview', ${JSON.stringify(plan)})`);
const SONG = `(async () => { const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
  q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
  q.onsuccess = () => ok(q.result); q.onerror = no; });
  const b = new Blob([new Uint8Array(64)], { type: 'audio/mpeg' });
  await new Promise((ok) => { const t = db.transaction(['songs'], 'readwrite');
    t.objectStore('songs').put({ id: 'price-song', title: 'Price song', created: Date.now(), fileName: 'p.mp3', file: b, seconds: 30, state: 'ready', voice: b, music: b, owner: window.__me });
    t.oncomplete = ok; }); db.close(); })()`;

try {
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  await page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1'); localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }))`);
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (await page.eval(`!!document.querySelector('#email')`)) {
    await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
    if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 20000))) throw new Error('could not sign in as the test singer');
  }
  const me = await page.eval(`(() => { for (const k of Object.keys(localStorage)) if (k.includes('auth-token')) return JSON.parse(localStorage.getItem(k)).user.id; return null; })()`);
  await page.eval(`localStorage.setItem('rp.start.' + ${JSON.stringify(me)}, JSON.stringify({ done: true })); window.__me = ${JSON.stringify(me)}`);
  await page.eval(SONG);

  for (const plan of ['free', 'planA']) {
    await preview(plan);
    if (want('price-sing-door')) {
      await go('/sing', `!!document.querySelector('#door-part')`);
      await page.waitFor(`!!document.querySelector('#door-part-price')`, 8000);
      const p = await prices();
      const door = p.find((x) => x.id === 'door-part-price');
      check('price-sing-door', door?.text === B && door.lock && door.plan === 'planB', `${plan}: ${JSON.stringify(p)}`);
    }
    if (want('price-library')) {
      await go('/library', `!!document.querySelector('.lib-row[data-song="price-song"]')`, 15000);
      await page.eval(`document.querySelector('.lib-row[data-song="price-song"] .lib-more')?.click()`);
      await sleep(400);
      const p = await prices();
      check('price-library', p.some((x) => x.text === B && x.lock), `${plan}: ${JSON.stringify(p)}`);
    }
    if (want('price-level') && plan === 'free') {
      await go('/home', `!!document.querySelector('#level-card')`);
      await page.waitFor(`!!document.querySelector('#level-lock-price')`, 8000);
      const t = await page.eval(`document.querySelector('#level-lock-price')?.textContent ?? null`);
      check('price-level', t === A, `free: the level card's lock reads "${t}"`);
    }
    if (want('price-programs') && plan === 'free') {
      await go('/profile/programs', `!!document.querySelector('main h1')`);
      await sleep(800);
      const p = await prices();
      check('price-programs', p.length > 0 && p.every((x) => x.lock && [A, B, C].includes(x.text)), `free: ${JSON.stringify(p)}`);
    }
  }

  if (want('price-words')) {
    /* every price on a lock is a plan and its monthly price, never a bare lock */
    await preview('free');
    const bare = [];
    for (const r of ['/sing', '/library', '/home', '/train', '/learn', '/profile/programs']) {
      await go(r, `!!document.querySelector('main h1')`);
      await sleep(700);
      bare.push(...(await page.eval(`[...document.querySelectorAll('main svg.lucide-lock')].filter((s) => !s.closest('.lock-price') && !s.closest('.ex-row') && !s.closest('.lesson-row') && !s.closest('[data-level-lock]')).map((s) => location.hash + ' ' + (s.parentElement?.id || s.parentElement?.className))`)));
    }
    check('price-words', bare.length === 0, bare.join(', ') || 'no lock without its plan and price (the level locks on Train and Learn say "Level N")');
  }

  if (want('price-weekly')) {
    /* the free plan's one Today's session a week, used: the line says which plan has it every day, and its price */
    await preview('free');
    await page.eval(`localStorage.setItem('rp.coach.week.' + ${JSON.stringify(me)}, JSON.stringify({ week: ${JSON.stringify(weekKey(Date.now()))}, n: 1 }))`);
    await go('/home/session', `!!document.querySelector('#coach-limit')`);
    const t = await page.eval(`document.querySelector('#coach-limit-price')?.textContent ?? ''`);
    check('price-weekly', t === A, `free, this week's session used: "${t}"`);
    await page.eval(`localStorage.removeItem('rp.coach.week.' + ${JSON.stringify(me)})`);
  }

  if (want('price-perform')) {
    /* Prepare for a performance is Plan C: on Plan B its row and its screen show Plan C and its price; on Plan C it opens */
    await preview('planB');
    await go('/home/change', `!!document.querySelector('#change-perform')`);
    await page.waitFor(`!!document.querySelector('#change-perform-price')`, 5000);
    const row = await page.eval(`document.querySelector('#change-perform-price')?.textContent ?? ''`);
    await page.tap('#change-perform');
    await page.waitFor(`!!document.querySelector('#perform-locked')`, 5000);
    const screen = await page.eval(`document.querySelector('#perform-locked')?.textContent ?? ''`);
    const once = await page.eval(`(document.querySelector('main')?.textContent ?? '').split(${JSON.stringify(C)}).length - 1`);
    const noDate = !(await page.eval(`!!document.querySelector('#perform-date')`));
    await preview('planC');
    await go('/home/perform', `!!document.querySelector('#perform-date') || !!document.querySelector('#perform-locked')`);
    const opens = await page.eval(`!!document.querySelector('#perform-date') && !document.querySelector('#perform-locked')`);
    check('price-perform', row === C && screen.includes(C) && once === 1 && noDate && opens, `Plan B: row "${row}", screen "${screen}" (price shown ${once} time(s)), no date box ${noDate}; Plan C opens ${opens}`);
  }

  if (want('price-playlists')) {
    /* a playlist's kind (Build 16, Part 5): Takes is Plan A, Practice Plan B; a locked kind says so and makes nothing */
    const kinds = async (plan) => {
      await preview(plan);
      await go('/library', `!!document.querySelector('#library')`);
      await page.tap('#library-switch-playlists');
      await page.tap('#library-add');
      await page.waitFor(`!!document.querySelector('#playlist-kind')`, 4000);
      await sleep(700);
      return page.eval(`[...document.querySelectorAll('#playlist-kind .choice')].map((b) => b.querySelector('.lock-price')?.textContent ?? '')`);
    };
    const free = await kinds('free');
    await page.tap('#playlist-kind-practice');
    await sleep(200);
    const note = await page.eval(`document.querySelector('#playlist-kind-locked')?.textContent ?? ''`);
    const noBox = !(await page.eval(`!!document.querySelector('#playlist-name')`));
    const b = await kinds('planB');
    check('price-playlists', free.join('|') === ['', A, B].join('|') && note.includes(B) && noBox && b.join('|') === '||',
      `free: ${JSON.stringify(free)}, Practice tapped: "${note}", no name box ${noBox}; Plan B: ${JSON.stringify(b)}`);
  }

  if (want('price-plan-b')) {
    await preview('planB');
    await go('/sing', `!!document.querySelector('#door-part')`);
    await sleep(1500);
    const p = await prices();
    check('price-plan-b', !p.some((x) => x.plan === 'planB'), `previewing Plan B: ${JSON.stringify(p)}`);
  }

  if (want('price-locks-off')) {
    /* the app as it is: the locks are off, so no price shows, whatever plan is previewed */
    URL_APP = await open(APP);
    await preview('free');
    const seen = [];
    for (const r of ['/sing', '/library', '/home', '/profile/programs']) {
      await go(r, `!!document.querySelector('main h1')`);
      await sleep(900);
      seen.push(...(await prices()).map((x) => r + ' ' + x.text));
    }
    check('price-locks-off', seen.length === 0, seen.join(', ') || 'no price on any screen');
  }
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (!said.has(name) && want(name)) check(name, false, why);
} finally {
  await page.eval(`localStorage.removeItem('rp.billing.preview')`).catch(() => {});
  await env.close();
  servers.forEach((s) => s.close());
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
