/* Build 13, Part 4 (Robert hit these on his phone, 10 Dec): the song list's basics, and a split that stopped partway.
   Online, signed in as the test singer only (RP_ONLINE=1). The separator is never called for real: its answers are
   given here (page.fake), so no song is sent anywhere and nothing is counted.
   - list-rename: a song is renamed on the list, and keeps its name after a reload
   - list-reorder: a song is moved down one place, and keeps its place after a reload
   - list-remove-undo: a removed song goes at once, and Undo brings it back
   - list-remove-gone: a removed song, once Undo has run out, is gone from the phone (after a reload too)
   - add-clean-name: a picked file named like "YTDown.com YouTube Media Jolene 009 128k (1).mp3" is offered as "Jolene"
   - resume-first30: a song whose first 30 seconds arrived, then the app was closed: on reopening it carries on by
     itself with the same job and finishes, with no new upload
   - resume-gone: the same, but the separator no longer has the job: it starts again from the beginning by itself
     (the separator counts no new song for the same file: services/separator/tests/test_api.py) and finishes
   - finish-shown: a half-split song that can't carry on right now shows a way to finish it on its screen
   Prints one line per check; exits 1 if any fails. */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { copy } from '../src/core/copy.ts';
import { EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...ns) => !ONLY.length || ns.some((n) => ONLY.includes(n));
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (process.env.RP_ONLINE !== '1') {
  console.log('FAIL setup: run with RP_ONLINE=1 (it signs in as the test singer)');
  process.exit(1);
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: true });
const { page } = env;
let loads = 0;
const go = async (hash, ready, ms = 15000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
/* songs put on the phone as the app keeps them (IndexedDB), with small stand-in parts */
const putSongs = (songs) => page.eval(`(async () => {
  const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
  const blob = () => new Blob([new Uint8Array(64)], { type: 'audio/mpeg' });
  const songs = ${JSON.stringify(songs)}.map((s) => ({ fileName: s.id + '.mp3', file: blob(), seconds: 200, ...s,
    ...(s.half ? { voice30: blob(), music30: blob() } : {}), ...(s.full ? { voice: blob(), music: blob() } : {}) }));
  await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'); for (const s of songs) { delete s.half; delete s.full; t.objectStore('songs').put(s); } t.oncomplete = ok; });
  db.close();
})()`);
const getSong = (id) => page.eval(`(async () => {
  const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
  const s = await new Promise((ok) => { const r = db.transaction('songs').objectStore('songs').get(${JSON.stringify(id)}); r.onsuccess = () => ok(r.result ?? null); });
  db.close();
  return s ? { id: s.id, title: s.title, state: s.state, order: s.order ?? null, removedAt: s.removedAt ?? null, full: !!(s.voice && s.music), job: s.job?.id ?? null } : null;
})()`);
const clearSongs = () => page.eval(`(async () => {
  const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
  await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'); t.objectStore('songs').clear(); t.oncomplete = ok; });
  db.close();
})()`);
/* edit mode on (or off), whatever it was */
const editing = async (on) => {
  const now = await page.eval(`document.querySelector('#songs-edit')?.getAttribute('aria-pressed') === 'true'`);
  if (now !== on) await page.tap('#songs-edit');
  await sleep(200);
};
const rowIds = () => page.eval(`[...document.querySelectorAll('[data-song]')].map((b) => b.dataset.song)`);
const fill = (sel, v) => page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}); r.focus();
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(r, ${JSON.stringify(v)});
  r.dispatchEvent(new Event('input', { bubbles: true })); r.blur(); })()`);

try {
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (await page.eval(`!!document.querySelector('#email')`)) {
    await page.tap('#email');
    await page.type(EMAIL);
    await page.tap('#password');
    await page.type(password(EMAIL));
    await page.tap('#sign-in');
  }
  if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');

  /* ---- the list's basics ---- */
  await clearSongs();
  const now = Date.now();
  await putSongs([{ id: 'list-a', title: 'Song A', created: now - 3000, state: 'ready', full: true },
    { id: 'list-b', title: 'Song B', created: now - 2000, state: 'ready', full: true },
    { id: 'list-c', title: 'Song C', created: now - 1000, state: 'ready', full: true }]);
  await go('/sing/learn', `document.querySelectorAll('[data-song]').length === 3`);
  const first = await rowIds();
  if (want('list-rename')) {
    await editing(true);
    await page.waitFor(`!!document.querySelector('#rename-list-b')`, 3000);
    await fill('#rename-list-b', 'My favourite song');
    await sleep(500);
    await go('/sing/learn', `document.querySelectorAll('[data-song]').length === 3`);
    const shown = await page.eval(`document.querySelector('[data-song="list-b"] strong')?.textContent`);
    check('list-rename', shown === 'My favourite song' && (await getSong('list-b'))?.title === 'My favourite song', `after a reload the list says "${shown}"`);
  }
  if (want('list-reorder')) {
    await editing(true);
    await page.waitFor(`!!document.querySelector('#down-' + ${JSON.stringify(first[0])})`, 3000);
    await page.tap('#down-' + first[0]);
    await sleep(600);
    await go('/sing/learn', `document.querySelectorAll('[data-song]').length === 3`);
    const after = await rowIds();
    check('list-reorder', JSON.stringify(after) === JSON.stringify([first[1], first[0], first[2]]), `before ${first.join(',')}; after moving the first down and a reload ${after.join(',')}`);
  }
  if (want('list-remove-undo', 'list-remove-gone')) {
    await editing(true);
    await page.waitFor(`!!document.querySelector('#remove-list-c')`, 3000);
    await page.tap('#remove-list-c');
    await page.waitFor(`!!document.querySelector('#song-undo')`, 3000);
    await editing(false);
    await sleep(300);
    const gone = !(await rowIds()).includes('list-c');
    const said = await page.eval(`document.querySelector('#song-removed')?.textContent ?? ''`);
    await page.tap('#song-undo');
    await sleep(600);
    const back = (await rowIds()).includes('list-c');
    if (want('list-remove-undo')) check('list-remove-undo', gone && said.startsWith(copy.songs.removed) && back && !(await getSong('list-c'))?.removedAt,
      `gone at once ${gone}; said "${said}"; Undo brought it back ${back}`);
    await editing(true);
    await page.waitFor(`!!document.querySelector('#remove-list-c')`, 3000);
    await page.tap('#remove-list-c');
    await sleep(9500);
    await go('/sing/learn', `document.querySelectorAll('[data-song]').length >= 1`);
    await sleep(800);
    if (want('list-remove-gone')) check('list-remove-gone', !(await rowIds()).includes('list-c') && (await getSong('list-c')) === null, `on the phone after Undo ran out: ${JSON.stringify(await getSong('list-c'))}`);
  }
  if (want('add-clean-name')) {
    const dir = mkdtempSync(join(tmpdir(), 'rp-songname-'));
    const f = join(dir, 'YTDown.com YouTube Media Jolene 009 128k (1).mp3');
    writeFileSync(f, Buffer.alloc(64));
    await go('/sing/learn', `!!document.querySelector('#pick-song')`);
    await page.setFiles('#pick-song', [f]);
    await page.waitFor(`!!document.querySelector('#song-title')`, 5000);
    const offered = await page.eval(`document.querySelector('#song-title')?.value`);
    check('add-clean-name', offered === 'Jolene', `the name offered: "${offered}"`);
  }

  /* ---- a split that stopped partway (the separator's answers given here) ---- */
  await clearSongs();
  const seen = [];
  const gone = new Set(['job-gone']);
  await page.fake('*modal.run*', (r) => {
    const path = new URL(r.url).pathname;
    seen.push(r.method + ' ' + path);
    if (r.method === 'POST' && path === '/jobs') return { status: 202, body: { job: 'job-new', expires_in: 2700 } };
    const m = /^\/jobs\/([^/]+)(\/(\w+))?$/.exec(path);
    if (!m) return { status: 404, body: { error: 'no' } };
    if (gone.has(m[1])) return { status: 404, body: { error: 'no such job' } };
    if (m[1] === 'job-busy') return { status: 503, body: { error: 'busy' } };
    if (m[3]) return { status: 200, body: {} };
    return { status: 200, body: { stage: 'done', progress: 1, ready_s: 200, seconds: 200, first30_ready: true, ready: ['voice', 'music'], expires_in: 1000 } };
  });
  const at = Date.now() - 60e3;
  await putSongs([{ id: 'half-on', title: 'Half song', created: at, state: 'first30', half: true, job: { id: 'job-on', at } },
    { id: 'half-gone', title: 'Half song, job gone', created: at - 1, state: 'first30', half: true, job: { id: 'job-gone', at } }]);
  /* the app opened again (a fresh load is a reopen: the split code is new) */
  await go('/sing', `!!document.querySelector('main h1')`);
  const done = await page.waitFor(`(async () => true)()`, 100) && (await (async () => {
    for (let i = 0; i < 40; i++) {
      const a = await getSong('half-on'), b = await getSong('half-gone');
      if (a?.state === 'ready' && b?.state === 'ready') return true;
      await sleep(500);
    }
    return false;
  })());
  const a = await getSong('half-on'), b = await getSong('half-gone');
  const uploads = seen.filter((x) => x === 'POST /jobs').length;
  if (want('resume-first30')) check('resume-first30', a?.state === 'ready' && a.full && seen.includes('GET /jobs/job-on') && seen.includes('GET /jobs/job-on/voice'),
    `carried on by itself: ${JSON.stringify(a)}`);
  if (want('resume-gone')) check('resume-gone', done && b?.state === 'ready' && b.full && uploads === 1 && seen.includes('GET /jobs/job-gone') && seen.includes('GET /jobs/job-new'),
    `the job was gone: ${JSON.stringify(b)}; uploads ${uploads}; asked ${[...new Set(seen)].join(', ')}`);
  if (want('finish-shown')) {
    await putSongs([{ id: 'half-busy', title: 'Half song, busy', created: at - 2, state: 'first30', half: true, job: { id: 'job-busy', at: Date.now() } }]);
    await go('/sing/learn/song/half-busy', `!!document.querySelector('main h1')`);
    await page.waitFor(`!!document.querySelector('#line-finish') || !!document.querySelector('#line-try-again')`, 15000);
    const way = await page.eval(`document.querySelector('#line-finish')?.id ?? document.querySelector('#line-try-again')?.id ?? null`);
    check('finish-shown', !!way, `the song's screen offers: ${way}`);
  }
  await page.fake(null);
  check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  /* a check that never ran is a failed check, never a silent pass */
  const ALL = ['list-rename', 'list-reorder', 'list-remove-undo', 'list-remove-gone', 'add-clean-name', 'resume-first30', 'resume-gone', 'finish-shown', 'no-page-errors'];
  for (const n of ALL) if (want(n) && !results.some((r) => r.name === n)) check(n, false, 'the test stopped: ' + e.message);
  check('setup', false, e.message);
} finally {
  await page.fake(null).catch(() => null);
  await clearSongs().catch(() => null);
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
