/* Prepare for a performance (Robert, 14 Dec, Build 16, Part 4; Plan C), in a real Chrome, signed out, with the
   sign-in service cut off. Two songs are on the phone, each with its parts.
   - perform-row: "Change today's session" has Prepare for a performance (no price while the locks are off)
   - perform-setup: one screen: "When is it?" (a date, with how many days away), "Your set, in order" (songs from
     the Library, put in order by dragging a handle, or with the arrow keys), and Build my plan
   - perform-home: until the date it takes over Today's session on Home: a countdown and that day's work
   - perform-start: Start asks the time and how the voice feels first; then the day's work fits the time, warm-up
     first; a sore voice gets the warm-up only
   - perform-come-back: the time asked is kept for the day: leaving and coming back shows the same work
   - perform-phases: by days left: learning part by part (the parts not yet nailed first), the last 5 days the
     whole set every day, the day before a light run, show day warm-up only
   - perform-after: after the date, Today's session is Canta's (or the program's) again
   - perform-stop: Stop preparing ends it; Home is as before
   - perform-twice: Build my plan tapped twice keeps one plan
   - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { dayOf } from '../src/core/streak.ts';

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
const ALL = ['perform-row', 'perform-setup', 'perform-home', 'perform-start', 'perform-come-back', 'perform-phases', 'perform-after',
  'perform-stop', 'perform-twice', 'no-page-errors'];

const DAY = 86400000;
const day = (n) => dayOf(Date.now() + n * DAY);
const TODAY = day(0);

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({});
const { page } = env;
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
  await sleep(200);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const has = (sel) => page.eval(`!!document.querySelector(${JSON.stringify(sel)})`);
const kept = (k) => page.eval(`JSON.parse(localStorage.getItem(${JSON.stringify(k)}) || 'null')`);
const RANGE = `localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }));`;
const DONE = `localStorage.setItem('rp.start.out', JSON.stringify({ done: true }));`;
const PARTS = (id, n) => `localStorage.setItem('rp.songparts.${id}', JSON.stringify({ suggested: true, done: [], parts: [${
  Array.from({ length: n }, (_, i) => `{ id: 'p${i + 1}', name: '${['Verse 1', 'Chorus', 'Bridge'][i]}', start: ${i * 30}, end: ${i * 30 + 30} }`).join(',')}] }));`;
const fresh = (extra = '') => page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1'); ${RANGE} ${DONE} ${PARTS('song-a', 3)} ${PARTS('song-b', 2)} ${extra}`);
/* two songs on the phone: Song one and Song two, each 2 minutes */
const SONGS = `(async () => { const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
  q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
  q.onsuccess = () => ok(q.result); q.onerror = no; });
  const b = new Blob([new Uint8Array(64)], { type: 'audio/mpeg' });
  await new Promise((ok) => { const t = db.transaction(['songs'], 'readwrite');
    t.objectStore('songs').put({ id: 'song-a', title: 'Song one', created: Date.now() - 2000, fileName: 'a.mp3', file: b, seconds: 120, state: 'ready', voice: b, music: b });
    t.objectStore('songs').put({ id: 'song-b', title: 'Song two', created: Date.now() - 1000, fileName: 'b.mp3', file: b, seconds: 120, state: 'ready', voice: b, music: b });
    t.oncomplete = ok; }); db.close(); })()`;
const perf = (date, built = TODAY, songs = ['song-a', 'song-b']) => `localStorage.setItem('rp.perf.out', JSON.stringify({ date: '${date}', songs: ${JSON.stringify(songs)}, built: '${built}' }));`;
/* a real drag: hold the handle, move, let go */
async function drag(sel, dy) {
  const box = await page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  const send = (type, y, buttons) => page.c.send('Input.dispatchMouseEvent', { type, x: box.x, y, button: 'left', buttons, clickCount: 1 });
  await send('mousePressed', box.y, 1);
  for (let i = 1; i <= 6; i++) await send('mouseMoved', box.y + (dy * i) / 6, 1);
  await send('mouseReleased', box.y + dy, 0);
}
/* set a date in the date box, as the phone's date picker does */
const setDate = (v) => page.eval(`(() => { const el = document.querySelector('#perform-date');
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ${JSON.stringify(v)});
  el.dispatchEvent(new Event('input', { bubbles: true })); })()`);
const work = () => page.eval(`[...document.querySelectorAll('#perform-work li')].map((l) => l.querySelector('span').textContent)`);

try {
  await page.cutOff('*supabase.co*');
  await go('/home', `!!document.querySelector('h1')`);
  await page.eval(SONGS);

  if (want('perform-row')) {
    await fresh();
    await go('/home/change', `!!document.querySelector('#change-perform')`);
    const label = await text('#change-perform strong');
    const price = await has('#change-perform-price');
    await page.tap('#change-perform');
    const opened = await page.waitFor(`location.hash === '#/home/perform' && !!document.querySelector('#perform-date')`, 5000);
    check('perform-row', label === copy.perform.title && !price && opened, `"${label}", price ${price}, opens ${opened}`);
  }

  if (want('perform-setup') || want('perform-home') || want('perform-twice')) {
    await fresh();
    await go('/home/perform', `!!document.querySelector('#perform-date')`);
    const before = await page.eval(`document.querySelector('#perform-build').disabled`);
    await setDate(day(12));
    await sleep(150);
    const away = await text('#perform-away');
    await page.tap('#perform-add');
    await page.eval(`document.querySelector('#perform-pick [data-pick="song-a"]').click()`);
    await sleep(100);
    await page.tap('#perform-add');
    await page.eval(`document.querySelector('#perform-pick [data-pick="song-b"]').click()`);
    await sleep(100);
    const order1 = await page.eval(`[...document.querySelectorAll('#perform-set > li')].map((l) => l.dataset.key)`);
    /* drag Song two above Song one */
    await drag('#perform-set [data-handle="song-b"]', -100);
    await sleep(200);
    const order2 = await page.eval(`[...document.querySelectorAll('#perform-set > li')].map((l) => l.dataset.key)`);
    /* and back with the keyboard: Song two, then the down arrow */
    await page.eval(`document.querySelector('#perform-set [data-handle="song-b"]').focus()`);
    await page.key('ArrowDown');
    await sleep(150);
    const order3 = await page.eval(`[...document.querySelectorAll('#perform-set > li')].map((l) => l.dataset.key)`);
    /* a past day can't be built */
    await setDate(day(-1));
    await sleep(150);
    const past = (await has('#perform-past')) && (await page.eval(`document.querySelector('#perform-build').disabled`));
    await setDate(day(12));
    await sleep(150);
    if (want('perform-setup')) {
      check('perform-setup', before && away === fill(copy.perform.daysAway, { n: 12 }) && order1.join() === 'song-a,song-b' && order2.join() === 'song-b,song-a'
        && order3.join() === 'song-a,song-b' && past,
        `build off before ${before}; "${away}"; order ${order1} → dragged ${order2} → arrow ${order3}; a past day refused ${past}`);
    }
    /* Build my plan, tapped twice */
    await page.eval(`(() => { const b = document.querySelector('#perform-build'); b.click(); b.click(); })()`);
    const home = await page.waitFor(`location.hash === '#/home' && document.querySelector('#home-session')?.dataset.by === 'performance'`, 5000);
    const p = await kept('rp.perf.out');
    const count = await text('#perform-countdown');
    const head = await text('#perform-headline');
    if (want('perform-home')) {
      check('perform-home', home && count === fill(copy.perform.inDays, { n: 12 }) && head === fill(copy.perform.workPart, { part: 'Verse 1', title: 'Song one' })
        && (await has('#perform-start')) && (await has('#session-change')),
        `on Home ${home}: "${count}", "${head}"`);
    }
    if (want('perform-twice')) check('perform-twice', !!p && p.date === day(12) && p.songs.join() === 'song-a,song-b' && p.built === TODAY, JSON.stringify(p));
  }

  if (want('perform-start') || want('perform-come-back') || want('perform-time-line')) {
    await fresh(perf(day(20)));
    await go('/home', `!!document.querySelector('#perform-start')`);
    const noWork = !(await has('#perform-work'));
    await page.tap('#perform-start');
    const asksTime = await page.waitFor(`!!document.querySelector('#coach-mins')`, 3000);
    await page.tap('#coach-mins [data-mins="20"]');
    const asksFeel = await page.waitFor(`!!document.querySelector('#coach-feel')`, 3000);
    await page.tap('#coach-feel [data-feel="good"]');
    await page.waitFor(`!!document.querySelector('#perform-work')`, 3000);
    const w20 = await work();
    const fitted = await text('#perform-fit');
    /* Build 21, Part 5, item 4: 20 minutes picked and all of the day's work shorter than that: it says so, never "Fitted to"
       a time that wasn't picked */
    if (want('perform-time-line')) {
      const n = Number((fitted || '').match(/\d+/)?.[0]);
      const line = n < 20 ? fill(copy.perform.allOf, { n }) : fill(copy.perform.fitted, { n });
      check('perform-time-line', !!n && (fitted || '').startsWith(line), `20 picked; the work takes ${n}: "${fitted}"`);
    }
    if (want('perform-start')) {
      /* a sore voice: the warm-up only */
      await page.tap('#perform-fit-change');
      await page.tap('#coach-mins [data-mins="20"]');
      await page.tap('#coach-feel [data-feel="sore"]');
      await sleep(150);
      const sore = await work();
      check('perform-start', noWork && asksTime && asksFeel && w20[0] === copy.perform.warmup && w20.length === 3
        && w20[1] === fill(copy.perform.workPart, { part: 'Verse 1', title: 'Song one' }) && !!fitted && sore.join() === copy.perform.warmup,
        `before Start no work ${noWork}; asks time ${asksTime}, voice ${asksFeel}; 20 minutes: ${JSON.stringify(w20)} "${fitted}"; sore: ${JSON.stringify(sore)}`);
      await page.tap('#perform-fit-change');
      await page.tap('#coach-mins [data-mins="20"]');
      await page.tap('#coach-feel [data-feel="good"]');
      await sleep(150);
    }
    if (want('perform-come-back')) {
      /* leave, come back: the same work, without asking again */
      await go('/train', `!!document.querySelector('h1')`);
      await go('/home', `!!document.querySelector('#home-session')`);
      await sleep(300);
      const again = await work();
      check('perform-come-back', w20.length > 0 && again.join('|') === w20.join('|') && !(await has('#coach-mins')), JSON.stringify(again));
    }
  }

  if (want('perform-phases')) {
    const fit = `localStorage.setItem('rp.perf.fit.out', JSON.stringify({ day: '${TODAY}', mins: 30, feel: 'good' }));`;
    const seen = {};
    /* learning: built today, 30 days ahead: the parts not yet nailed, in set order (Song one's Chorus is nailed) */
    await fresh(perf(day(30)) + fit + `localStorage.setItem('rp.songparts.song-a', JSON.stringify({ suggested: true, done: ['p1'], parts: [{ id: 'p1', name: 'Verse 1', start: 0, end: 30 }, { id: 'p2', name: 'Chorus', start: 30, end: 60 }, { id: 'p3', name: 'Bridge', start: 60, end: 90 }] }));`);
    await go('/home', `!!document.querySelector('#perform-work')`);
    seen.learn = await work();
    /* the last 5 days: the whole set, in order */
    await fresh(perf(day(4), day(-20)) + fit);
    await go('/home', `!!document.querySelector('#perform-work')`);
    seen.set = await work();
    /* the day before: a light run */
    await fresh(perf(day(1), day(-20)) + fit);
    await go('/home', `!!document.querySelector('#perform-work')`);
    seen.light = { head: await text('#perform-headline'), count: await text('#perform-countdown'), work: await work() };
    /* show day: warm-up only */
    await fresh(perf(day(0), day(-20)) + fit);
    await go('/home', `!!document.querySelector('#perform-work')`);
    seen.show = { head: await text('#perform-headline'), count: await text('#perform-countdown'), work: await work() };
    const setLine = fill(copy.perform.workSet, { n: 2 });
    check('perform-phases', seen.learn[0] === copy.perform.warmup && seen.learn[1] === fill(copy.perform.workPart, { part: 'Chorus', title: 'Song one' })
      && !seen.learn.includes(fill(copy.perform.workPart, { part: 'Verse 1', title: 'Song one' }))
      && seen.set[1] === setLine && seen.light.head === copy.perform.lightRun && seen.light.count === copy.perform.inOne && seen.light.work.join('|') === [copy.perform.warmup, setLine].join('|')
      && seen.show.head === copy.perform.showDay && seen.show.count === copy.perform.today && seen.show.work.join() === copy.perform.warmup,
      JSON.stringify(seen));
  }

  if (want('perform-after')) {
    await fresh(perf(day(-1), day(-20)));
    await go('/home', `!!document.querySelector('#home-session')`);
    const by = await page.eval(`document.querySelector('#home-session').dataset.by`);
    check('perform-after', by === 'canta' && !(await has('#perform-countdown')), `the day after: Today's session is "${by}"`);
  }

  if (want('perform-stop')) {
    await fresh(perf(day(9)));
    await go('/home/perform', `!!document.querySelector('#perform-stop')`);
    const keptDate = await page.eval(`document.querySelector('#perform-date').value`);
    const keptSet = await page.eval(`[...document.querySelectorAll('#perform-set > li')].map((l) => l.dataset.key)`);
    await page.tap('#perform-stop');
    const home = await page.waitFor(`location.hash === '#/home' && document.querySelector('#home-session')?.dataset.by === 'canta'`, 5000);
    check('perform-stop', keptDate === day(9) && keptSet.join() === 'song-a,song-b' && home && !(await kept('rp.perf.out')),
      `opened with ${keptDate} and ${keptSet}; stopped, Home is Canta's ${home}`);
  }

  check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  for (const n of ALL) if (want(n) && !results.some((r) => r.name === n)) check(n, false, 'the test stopped: ' + e.message);
}
await env.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `\n${failed.length} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
