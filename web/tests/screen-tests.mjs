/* The 11 screen tests (Robert, 14 Dec, Build 16; RULEBOOK 1): a picture of every screen at 390 by 844, and the
   tests a machine can measure on each. Not a pass/fail suite: a record, read by a person with the pictures.
     node tests/screen-tests.mjs <out dir> [out|in] [only,routes]
   out: signed out, a set-up singer on this phone. in: signed in as the test singer (rp-test), previewing Plan B
   with locks on (the owner and test accounts can preview a plan), so every lock shows.
   Measured per screen:
     - wide: anything wider than the phone
     - blank: the screen's words 150 ms after it is opened (test 10: never blank while loading)
     - main: how many big gradient buttons are in view at once (test 3: one main action)
     - notices: how many notices or problem lines show at once (test 5: one message at a time)
     - locks: every lock's words, and whether each names a plan and a price (test 7)
     - keyboard: every box to type in, focused with the phone keyboard open (844 less 336), is in view and not
       under the tab bar or Ask Canta (test 8)
     - write: every box that goes to a person, whether "Write it for me" is under it (test 11)
     - look (Build 17): words under 4.5 to 1, the gradient anywhere but the five places the look allows, a coloured
       edge on a card or row, a switch's chosen side filled, a main button on Train, Sing or Learn
   Tests 1, 2, 4, 6 and 9 are judged by a person from the picture and the words, which are kept beside it. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { launch, sleep } from './chrome.mjs';
import { buildLocksOn, serve } from './harness.mjs';
import { LOOK } from './checks.mjs';
import { EMAIL, password } from './test-account.mjs';

const [, , OUT, WHO = 'out', ONLY = ''] = process.argv;
if (!OUT) throw new Error('node tests/screen-tests.mjs <out dir> [out|in] [only]');
mkdirSync(OUT, { recursive: true });
const REPO = resolve(import.meta.dirname, '../..');
/* signed in, the app is built with the locks on, so every lock a Plan B singer meets shows */
const { server, URL_APP } = await serve(REPO, WHO === 'in' ? buildLocksOn() : resolve(REPO, 'app'));
const env = await launch({ mic: process.env.RP_MIC, allowMic: true, online: WHO === 'in', locks: true });
const { page } = env;
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
/* the page counts as focused, as it is on a phone, so a focused box is :focus (Build 16, Part 9: without it the
   keyboard test could not see the tab bar and Ask Canta step aside while typing) */
await page.c.send('Emulation.setFocusEmulationEnabled', { enabled: true });

/* every screen, with a song and a playlist on this phone so their screens have something to show */
const SCREENS = [
  '/home', '/home/session', '/home/change', '/home/week', '/home/start', '/home/hello',
  '/train', '/train/cat/breath', '/train/cat/body', '/train/ex/mum', '/train/ex/mum/takes', '/train/ex/hiss', '/train/ex/rangecheck', '/train/routine/daily/0',
  '/learn', '/learn/ear', '/learn/care', '/learn/lesson/howsound', '/learn/lesson/intervals',
  '/sing', '/sing/free', '/sing/learn', '/sing/learn/add', '/sing/part', '/sing/part/shot-a',
  '/sing/learn/song/shot-a', '/sing/learn/song/shot-a/line', '/sing/learn/song/shot-a/speak', '/sing/learn/song/shot-a/send',
  '/library', '/library/takes', '/library/takes/free', '/library/playlist/shot-pl',
  '/profile', '/profile/settings', '/profile/account', '/profile/account/new', '/profile/account/delete', '/profile/setup', '/profile/look',
  '/profile/sound-check', '/profile/xp', '/profile/level/2', '/profile/progress', '/profile/programs', '/profile/program',
  '/profile/coaches', '/profile/help', '/profile/billing', '/profile/billing/cancel', '/profile/group', '/profile/content', '/profile/team',
  /* screens made since this build began (Build 16, Parts 3 to 8) */
  '/sing/part/shot-a/edit', '/sing/part/shot-a/p/FIRST', '/home/perform', '/library/playlist/shot-pl/play', '/profile/progress/weeks', '/profile/coaches/add',
  '/profile/coach/f818837c-afb1-40f6-85f2-9d28c194d928', '/profile/coach/f818837c-afb1-40f6-85f2-9d28c194d928/pause', '/profile/coach/f818837c-afb1-40f6-85f2-9d28c194d928/stop',
  '/profile/coach-side', '/profile/coach-side/add', '/profile/coach-side/s/maya', '/profile/coach-side/s/maya/takes', '/profile/coach-side/s/maya/work',
  '/profile/coach-side/s/maya/stats', '/profile/coach-side/s/maya/take/m1', '/profile/coach-side/s/maya/assign', '/profile/coach-side/s/maya/message',
];
const want = ONLY ? ONLY.split(',') : SCREENS;

const go = async (hash, n) => {
  await page.goto(URL_APP + '?shot=' + n + '#' + hash);
};
await go('/home', 0);
await sleep(1500);
if (WHO === 'in') {
  await go('/profile/account', 'a');
  await page.waitFor(`!!document.querySelector('#email') || !!document.querySelector('#sign-out')`, 10000);
  if (await page.eval(`!!document.querySelector('#email')`)) {
    await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
    await page.waitFor(`document.querySelector('#signed-in-as')?.textContent.includes(${JSON.stringify(EMAIL)})`, 20000);
  }
  await page.eval(`localStorage.setItem('rp.billing.preview', 'planB')`);
} else {
  await page.eval(`localStorage.setItem('rp.hello','1'); localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' })); localStorage.setItem('rp.start.out', JSON.stringify({ done: true }))`);
}
/* a song on this phone (never split, nothing sent), and a playlist with it */
if (process.env.RP_SPLIT) {
  /* a split song (its voice and music, as the separator makes them), so Parts, Edit parts and a part's screen show
     what a singer sees, not "split it first" (Build 16, Part 9: the first pictures used an unsplit song) */
  await page.eval(`window.__parts = {}`);
  for (const p of ['voice', 'music', 'voice30', 'music30']) {
    const b64 = readFileSync(process.env.RP_SPLIT + '-' + p + '.mp3').toString('base64');
    await page.eval(`window.__parts[${JSON.stringify(p)}] = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })`);
  }
  await page.eval(`(async () => { const P = window.__parts;
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
    const secs = await new Promise((ok) => { const a = new Audio(URL.createObjectURL(P.voice)); a.onloadedmetadata = () => ok(a.duration); });
    await new Promise((ok) => { const t = db.transaction('songs', 'readwrite');
      t.objectStore('songs').put({ id: 'shot-a', title: 'Picture song', created: Date.now() - 3600e3, fileName: 'shot-a.mp3', file: P.voice, seconds: secs,
        state: 'ready', voice: P.voice, music: P.music, voice30: P.voice30, music30: P.music30 });
      t.oncomplete = ok; }); db.close();
    const pl = JSON.stringify([{ id: 'shot-pl', name: 'Picture playlist', items: [{ kind: 'song', id: 'shot-a' }] }]);
    for (const who of ['out', '662f56dd-298e-4003-8a14-bd14cb9e4e53']) localStorage.setItem('rp.playlists.' + who, pl); })()`);
}

const MEASURE = `(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
  const main = document.querySelector('main') || document.body;
  // Inside a sideways scroller that itself fits the phone, wider content is meant to scroll.
  const inScroller = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll') { const q = a.getBoundingClientRect(); return q.left >= -1 && q.right <= innerWidth + 1; } } return false; };
  const wide = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1) && getComputedStyle(e).position !== 'fixed' && !e.closest('[aria-hidden="true"]') && !inScroller(e); })
    .slice(0, 4).map((e) => (e.id ? '#' + e.id : String(e.className || e.tagName)) + ' ' + Math.round(e.getBoundingClientRect().right));
  const big = [...main.querySelectorAll('button, a')].filter((b) => vis(b) && /gradient/.test(getComputedStyle(b).backgroundImage) && !b.closest('nav'));
  const notices = [...main.querySelectorAll('[role="status"], [role="alert"], .problem, .notice')].filter((e) => vis(e) && e.textContent.trim().length > 0);
  const lockEls = [...main.querySelectorAll('[data-locked], .locked-note, .lock-price, .locked')].filter(vis);
  const locks = lockEls.map((e) => e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 80));
  const boxes = [...main.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=hidden]), textarea')].filter(vis);
  return { hash: location.hash, h1: main.querySelector('h1')?.textContent ?? null, scroll: document.documentElement.scrollWidth, wide,
    main: big.map((b) => b.textContent.trim().slice(0, 30)), notices: notices.map((e) => e.textContent.trim().slice(0, 60)),
    locks, lockNoPrice: locks.filter((t) => !/Plan [ABC]/.test(t) || !/\\$\\d/.test(t)),
    boxes: boxes.map((b) => b.id || b.name || b.placeholder || b.tagName), text: main.innerText.trim() };
})()`;

/* the keyboard test: each box focused with the keyboard taking the bottom 336 px; it must sit in what is left,
   and not under anything fixed to the bottom (the tab bar, Ask Canta) */
async function keyboard() {
  const ids = await page.eval(`[...document.querySelectorAll('main input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=hidden]), main textarea')]
    .filter((b) => b.getBoundingClientRect().height > 0).map((b, i) => { b.dataset.kb = String(i); return i; })`);
  if (!ids.length) return [];
  await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 508, deviceScaleFactor: 2, mobile: true });
  await sleep(300);
  const out = [];
  for (const i of ids) {
    out.push(await page.eval(`(() => { const b = document.querySelector('[data-kb="${i}"]'); b.focus(); b.scrollIntoView({ block: 'nearest' });
      const r = b.getBoundingClientRect(); const cx = Math.min(innerWidth - 2, Math.max(1, r.left + 8)), cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
      const top = document.elementFromPoint(cx, cy); const covered = !!top && top !== b && !b.contains(top) && !!top.closest('nav, .assistant-open, #assistant-open, .tabs');
      return { box: b.id || b.name || b.placeholder || b.tagName, inView: r.top >= 0 && r.bottom <= innerHeight, covered }; })()`));
    await page.eval(`document.activeElement?.blur()`);
  }
  await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await sleep(200);
  return out;
}

const all = [];
let n = 1;
for (let hash of want) {
  /* a part's own screen: its id is made when the parts are suggested, so it is read from the Parts list first */
  if (hash.endsWith('/p/FIRST')) {
    /* its own address (n + 'p'): the part's screen below differs only after the #, and a page that does not reload never says it has loaded */
    await go(hash.replace('/p/FIRST', ''), n + 'p');
    await page.waitFor(`!!document.querySelector('.parts-row[data-part]')`, 30000);
    hash = hash.replace('FIRST', await page.eval(`document.querySelector('.parts-row[data-part]')?.dataset.part ?? 'none'`));
  }
  await go(hash, n);
  await sleep(150);
  const early = await page.eval(`(document.querySelector('main')?.innerText ?? '').trim().length`);
  /* a song's Parts: pictured once its parts are found (the line takes about ten seconds to read), so it and Edit
     parts after it show what a singer works with */
  if (hash === '/sing/part/shot-a') await page.waitFor(`!!document.querySelector('.parts-row[data-part]')`, 60000);
  /* the screens a split song's line feeds: picture them once the line is read, as a singer mostly sees them */
  if (hash === '/sing/part/shot-a/edit') await page.waitFor(`!!document.querySelector('#parts-strip .part-box')`, 240000);
  if (hash === '/sing/learn/song/shot-a/speak') await page.waitFor(`!!document.querySelector('#speak-record')`, 240000);
  await sleep(1600);
  const m = await page.eval(MEASURE);
  /* the look (Build 17): where the gradient is, each switch's chosen side, coloured edges, and contrast (words 4.5 to 1) */
  const look = await page.eval(LOOK);
  const shot = await page.c.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
  const file = String(n).padStart(2, '0') + hash.replace(/\//g, '_') + '.jpg';
  writeFileSync(join(OUT, file), Buffer.from(shot.data, 'base64'));
  const kb = await keyboard();
  const rec = { file, ...m, blankAt150: early < 3, keyboard: kb, errors: page.errors.splice(0), look };
  all.push(rec);
  const flags = [rec.wide.length && 'TOO WIDE', rec.blankAt150 && 'BLANK AT FIRST', rec.main.length > 1 && 'MAIN x' + rec.main.length, rec.notices.length > 1 && 'NOTICES x' + rec.notices.length,
    rec.lockNoPrice.length && 'LOCK WITHOUT PRICE', look.low.length && 'LOW CONTRAST x' + look.low.length,
    look.grads.some((g) => g.kind === 'other') && 'GRADIENT ON ' + look.grads.filter((g) => g.kind === 'other').map((g) => g.what).join('; '),
    look.edges.length && 'COLOURED EDGE x' + look.edges.length, look.switches.some((x) => x.gradientFill) && 'SWITCH FILLED',
    ['#/train', '#/sing', '#/learn'].includes(m.hash) && m.main.length && 'HUB WITH A MAIN BUTTON', kb.some((k) => !k.inView || k.covered) && 'KEYBOARD', rec.errors.length && 'ERRORS'].filter(Boolean);
  console.log(`${hash} "${m.h1}" ${flags.join(', ') || 'ok'}`);
  n++;
}
writeFileSync(join(OUT, 'measured.json'), JSON.stringify(all, null, 1));
await env.close();
server.close();
process.exit(0);
