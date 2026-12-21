/* Playlists of every kind (Robert, 14 Dec, Build 16, Part 5), in a real Chrome, signed out, with the sign-in service
   cut off (the send-to-a-coach check signs in: RP_ONLINE=1). Songs, parts and playlists live on the phone.
   - pl-kinds: + on Playlists asks what it holds: Songs to listen to (picked), Takes, Practice; no price while the
     locks are off; a practice playlist is kept as one
   - pl-add: a practice playlist adds warm-ups, exercises, song parts, whole songs and takes from one Add, each once
   - pl-drag: drag a row's handle to put it in order (or the arrow keys); the order is kept
   - pl-search: search shows once a list has more than 8 items and narrows it (a playlist, Library's songs, a takes
     folder); 8 or fewer, no search
   - pl-run: Play all on a practice playlist: "1 of 3", Start opens the item's own screen, coming back moves on to the
     next; Skip; a reload keeps the place; Start tapped twice opens one screen; Stop ends it
   - pl-run-done: after the last item, "All done." with Again
   - pl-listen: Play all on a songs playlist plays them back to back; tapped again, it stops
   - pl-send (online): a takes playlist is sent to the coach whole: every take on it is queued for the coach
   - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
const ONLINE = process.env.RP_ONLINE === '1';
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
const ALL = ['pl-kinds', 'pl-add', 'pl-drag', 'pl-search', 'pl-run', 'pl-run-done', 'pl-run-quick-back', 'pl-listen', ...(ONLINE ? ['pl-send'] : []), 'no-page-errors'];

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: ONLINE });
const { page } = env;
await page.addInitScript(PROBE);
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
  await sleep(200);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const has = (sel) => page.eval(`!!document.querySelector(${JSON.stringify(sel)})`);
const lists = (who = 'out') => page.eval(`JSON.parse(localStorage.getItem('rp.playlists.${who}') || '[]').filter((p) => !p.removedAt)`);
const PARTS = `localStorage.setItem('rp.songparts.song-a', JSON.stringify({ suggested: true, done: [], parts: [{ id: 'p1', name: 'Verse 1', start: 0, end: 30 }, { id: 'p2', name: 'Chorus', start: 30, end: 60 }] }));`;
const fresh = (extra = '') => page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1');
  localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' })); localStorage.setItem('rp.start.out', JSON.stringify({ done: true })); ${PARTS} ${extra}`);
/* songs on the phone (n of them), each a short sound so playing is quick to hear; a take too */
const SONGS = (n) => `(async () => { const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
  q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
  q.onsuccess = () => ok(q.result); q.onerror = no; });
  const rate = 8000, secs = 1.5, len = rate * secs, dv = new DataView(new ArrayBuffer(44 + len * 2)); const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); dv.setUint32(4, 36 + len * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, len * 2, true);
  for (let i = 0; i < len; i++) dv.setInt16(44 + i * 2, Math.sin(i / 6) * 8000, true);
  const b = new Blob([dv.buffer], { type: 'audio/wav' });
  const names = ['Song one', 'Song two', 'Lullaby', 'River', 'Morning', 'Blue', 'Night drive', 'Rain', 'Lantern', 'Harbor'];
  await new Promise((ok) => { const t = db.transaction(['songs', 'takes'], 'readwrite');
    for (let i = 0; i < ${n}; i++) t.objectStore('songs').put({ id: i ? 'song-' + i : 'song-a', title: names[i], created: Date.now() - 10000 + i, fileName: 'x.wav', file: b, seconds: secs, state: 'ready', voice: b, music: b });
    t.objectStore('takes').put({ id: 'take-1', songId: 'free', songTitle: 'Free sing', created: Date.now() - 5000, audio: b, seconds: secs, songAt: 0,
      line: { t: new Float32Array(0), m: new Float32Array(0) }, anyOctave: false, rightPct: null, sendTo: [], sent: [] });
    t.oncomplete = ok; }); db.close(); })()`;
/* a playlist kept as the app keeps it */
const putList = (p, who = 'out') => page.eval(`(() => { const all = JSON.parse(localStorage.getItem('rp.playlists.${who}') || '[]').filter((x) => x.id !== ${JSON.stringify(p.id)});
  all.push(${JSON.stringify({ created: 1, ...p })}); localStorage.setItem('rp.playlists.${who}', JSON.stringify(all)); })()`);
const keys = () => page.eval(`[...document.querySelectorAll('#playlist-items > li')].map((l) => l.dataset.key)`);
async function drag(sel, dy) {
  const box = await page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  const send = (type, y, buttons) => page.c.send('Input.dispatchMouseEvent', { type, x: box.x, y, button: 'left', buttons, clickCount: 1 });
  await send('mousePressed', box.y, 1);
  for (let i = 1; i <= 6; i++) await send('mouseMoved', box.y + (dy * i) / 6, 1);
  await send('mouseReleased', box.y + dy, 0);
}
const typeIn = async (sel, v) => {
  await page.tap(sel);
  await page.eval(`document.querySelector(${JSON.stringify(sel)}).select?.()`);
  await page.type(v);
  await sleep(200);
};

try {
  if (!ONLINE) await page.cutOff('*supabase.co*');
  await go('/home', `!!document.querySelector('h1')`);
  await page.eval(SONGS(2));

  if (want('pl-kinds')) {
    await fresh();
    await go('/library', `!!document.querySelector('#library')`);
    await page.tap('#library-switch-playlists');
    await page.tap('#library-add');
    await page.waitFor(`!!document.querySelector('#playlist-kind') && !!document.querySelector('#playlist-name')`, 4000);
    const kinds = await page.eval(`[...document.querySelectorAll('#playlist-kind .choice')].map((b) => ({ id: b.id, on: b.getAttribute('aria-checked'), price: !!b.querySelector('.lock-price') }))`);
    /* focus moved to a kind from the keyboard: the name box stays open */
    await page.eval(`document.querySelector('#playlist-kind-takes').focus()`);
    await sleep(200);
    const stays = await has('#playlist-name');
    await page.tap('#playlist-kind-practice');
    await typeIn('#playlist-name', 'Car warm-up');
    await page.key('Enter');
    await sleep(300);
    const made = (await lists()).find((p) => p.name === 'Car warm-up');
    const icon = await page.eval(`document.querySelector('#library-playlists .lib-row .lib-open svg')?.getAttribute('aria-label')`);
    check('pl-kinds', kinds.map((k) => k.id).join() === 'playlist-kind-listen,playlist-kind-takes,playlist-kind-practice' && kinds[0].on === 'true' && kinds.every((k) => !k.price)
      && stays && made?.kind === 'practice' && icon === copy.library.kinds3.practice,
      `${kinds.map((k) => `${k.id.slice(14)}${k.on === 'true' ? ' (picked)' : ''}`).join(', ')}; prices ${kinds.some((k) => k.price)}; the name box stays open as focus moves to a kind ${stays}; made "${made?.name}" as ${made?.kind}, shown as "${icon}"`);
  }

  if (want('pl-options')) {
    try {
      /* Build 22 (Robert, 21 Dec): Options on the playlists: Rename or Delete, each asking which one; Delete has Undo */
      await fresh();
      await go('/library', `!!document.querySelector('#library')`);
      await page.tap('#library-switch-playlists');
      await page.tap('#library-add');
      await page.waitFor(`!!document.querySelector('#playlist-name')`, 4000);
      await typeIn('#playlist-name', 'Options list');
      await page.key('Enter');
      await page.waitFor(`!!document.querySelector('#playlists-options')`, 4000);
      const made = (await lists()).find((p) => p.name === 'Options list');
      await page.tap('#playlists-options');
      await page.waitFor(`!!document.querySelector('#playlists-sheet')`, 3000);
      const acts = await page.eval(`[...document.querySelectorAll('#playlists-sheet [data-act]')].map((b) => b.textContent.trim())`);
      await page.tap('#playlists-sheet [data-act="rename"]');
      await page.tap(`#playlists-sheet [data-pick="${made?.id}"]`);
      const box = await page.waitFor(`!!document.querySelector('#playlist-name-${made?.id}')`, 3000);
      await page.key('Escape');
      await sleep(200);
      await page.tap('#playlists-options');
      await page.waitFor(`!!document.querySelector('#playlists-sheet')`, 3000);
      await page.tap('#playlists-sheet [data-act="delete"]');
      await page.tap(`#playlists-sheet [data-pick="${made?.id}"]`);
      const gone = await page.waitFor(`!!document.querySelector('#playlist-removed') && !document.querySelector('[data-playlist="${made?.id}"]')`, 3000);
      await page.tap('#playlist-undo');
      const back = await page.waitFor(`!!document.querySelector('[data-playlist="${made?.id}"]')`, 3000);
      check('pl-options', !!made && acts.join('|') === [copy.options.renamePlaylist, copy.options.deletePlaylist].join('|') && box && gone && back,
        `made ${!!made}; choices ${JSON.stringify(acts)}; rename box ${box}; deleted ${gone}; Undo ${back}`);
    } catch (e) {
      check('pl-options', false, e.message.slice(0, 240));
    }
  }

  if (want('pl-add') || want('pl-drag')) {
    await fresh();
    await putList({ id: 'pl-p', name: 'Home workout', kind: 'practice', items: [] });
    await go('/library/playlist/pl-p', `!!document.querySelector('#playlist-add')`);
    await page.tap('#playlist-add');
    await page.waitFor(`!!document.querySelector('#playlist-add-side')`, 3000);
    const sides = await page.eval(`[...document.querySelectorAll('#playlist-add-side .seg-btn')].map((b) => b.textContent)`);
    const add = async (side, key, twice = false) => {
      await page.tap('#playlist-add-side-' + side);
      await page.waitFor(`!!document.querySelector('[data-add="${key}"] button')`, 3000);
      await page.eval(`(() => { const b = document.querySelector('[data-add="${key}"] button'); b.click(); ${twice ? 'b.click();' : ''} })()`);
      await sleep(150);
    };
    await add('warmup', 'warmup:liptrill', true);
    await add('exercise', 'exercise:hiss');
    await add('part', 'part:song-a/p2');
    await add('song', 'song:song-1');
    await add('take', 'take:take-1');
    const items = (await lists()).find((p) => p.id === 'pl-p')?.items ?? [];
    const addedMark = await text('[data-add="take:take-1"] button');
    await page.tap('#playlist-add-done');
    const shown = await page.eval(`[...document.querySelectorAll('#playlist-items .lib-name strong')].map((s) => s.textContent)`);
    if (want('pl-add')) {
      check('pl-add', sides.join('|') === [copy.train.warmups, copy.train.exercises, copy.library.pickParts, copy.library.songs, copy.library.takesTab].join('|')
        && items.map((i) => i.kind + ':' + i.id).join() === 'warmup:liptrill,exercise:hiss,part:song-a/p2,song:song-1,take:take-1' && addedMark === copy.library.added
        && shown[0] === copy.ex.liptrill.name && shown[2] === 'Chorus · Song one',
        `Add offers ${sides.join(', ')}; added (Lip trills tapped twice): ${items.map((i) => i.kind + ' ' + i.id).join(', ')}; shown: ${shown.join(', ')}`);
    }
    if (want('pl-drag')) {
      /* Song two (4th) dragged to the top; then the warm-up down one with the arrow key */
      const before = await keys();
      await drag('#playlist-items [data-handle="song:song-1"]', -66 * 3 - 20);
      await sleep(250);
      const dragged = await keys();
      await page.eval(`document.querySelector('#playlist-items [data-handle="warmup:liptrill"]').focus()`);
      await page.key('ArrowDown');
      await sleep(200);
      const arrowed = await keys();
      await go('/library/playlist/pl-p', `document.querySelectorAll('#playlist-items > li').length === 5`);
      const kept = await keys();
      check('pl-drag', dragged[0] === 'song:song-1' && arrowed.join() === kept.join() && kept[0] === 'song:song-1' && kept.indexOf('warmup:liptrill') === 2,
        `${before.join(', ')} → dragged ${dragged.join(', ')} → arrow ${arrowed.join(', ')}; after reopening ${kept.join(', ')}`);
    }
  }

  if (want('pl-search')) {
    await fresh();
    await page.eval(SONGS(10));
    const nine = ['siren', 'liptrill', 'hum', 'hiss', 'posture', 'buzz', 'straw', 'chewhum', 'restnote'].map((id) => ({ kind: id === 'hiss' ? 'exercise' : 'warmup', id }));
    await putList({ id: 'pl-9', name: 'Nine', kind: 'practice', items: nine });
    await putList({ id: 'pl-8', name: 'Eight', kind: 'practice', items: nine.slice(0, 8) });
    await go('/library/playlist/pl-8', `document.querySelectorAll('#playlist-items > li').length === 8`);
    const eight = await has('#playlist-search');
    await go('/library/playlist/pl-9', `document.querySelectorAll('#playlist-items > li').length === 9`);
    const nineBox = await has('#playlist-search');
    await typeIn('#playlist-search', 'lip');
    const narrowed = await page.eval(`[...document.querySelectorAll('#playlist-items .lib-name strong')].map((s) => s.textContent)`);
    await typeIn('#playlist-search', 'zzz');
    const none = await text('#playlist-no-match');
    /* Library's songs: 10 on the phone */
    await go('/library', `!!document.querySelector('#library')`);
    await page.tap('#library-switch-songs');
    await page.waitFor(`document.querySelectorAll('#library-songs .lib-row').length === 10`, 5000);
    const songBox = await has('#songs-search');
    await typeIn('#songs-search', 'river');
    const songs = await page.eval(`[...document.querySelectorAll('#library-songs .lib-row strong')].map((s) => s.textContent)`);
    /* a takes folder: 10 takes of songs */
    await page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
      const base = await new Promise((ok) => { const r = db.transaction(['takes']).objectStore('takes').get('take-1'); r.onsuccess = () => ok(r.result); });
      const names = ['Song two', 'Lullaby', 'River', 'Morning', 'Blue', 'Night drive', 'Rain', 'Lantern', 'Harbor'];
      await new Promise((ok) => { const t = db.transaction(['takes'], 'readwrite');
        names.forEach((n, i) => t.objectStore('takes').put({ ...base, id: 'take-s' + i, songId: 'song-' + (i + 1), songTitle: n, created: Date.now() - i }));
        t.oncomplete = ok; }); db.close(); })()`);
    await go('/library/takes/learn', `document.querySelectorAll('.take-row').length === 10`);
    const takeBox = await has('#takes-search');
    await typeIn('#takes-search', 'harbor');
    const takeRows = await page.eval(`document.querySelectorAll('.take-row').length`);
    check('pl-search', !eight && nineBox && narrowed.join() === copy.ex.liptrill.name && none === copy.library.noMatch && songBox && songs.join() === 'River' && takeBox && takeRows === 1,
      `8 items: search ${eight}; 9: search ${nineBox}, "lip" leaves ${narrowed.join(', ')}; nothing matching: "${none}"; Library's 10 songs: search ${songBox}, "river" leaves ${songs.join(', ')}; 10 takes of songs: search ${takeBox}, "harbor" leaves ${takeRows}`);
    await page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
      await new Promise((ok) => { const t = db.transaction(['takes'], 'readwrite'); for (let i = 0; i < 9; i++) t.objectStore('takes').delete('take-s' + i); t.oncomplete = ok; }); db.close(); })()`);
    /* back to two songs */
    await page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
      await new Promise((ok) => { const t = db.transaction(['songs'], 'readwrite'); for (let i = 2; i < 10; i++) t.objectStore('songs').delete('song-' + i); t.oncomplete = ok; }); db.close(); })()`);
  }

  if (want('pl-run') || want('pl-run-done')) {
    await fresh();
    await putList({ id: 'pl-r', name: 'Car warm-up', kind: 'practice', items: [{ kind: 'warmup', id: 'liptrill' }, { kind: 'exercise', id: 'hiss' }, { kind: 'part', id: 'song-a/p1' }] });
    await go('/library/playlist/pl-r', `!!document.querySelector('#playlist-play-all')`);
    await page.tap('#playlist-play-all');
    const opened = await page.waitFor(`location.hash === '#/library/playlist/pl-r/play' && !!document.querySelector('#run-now')`, 5000);
    const of1 = await text('#run-of');
    const now1 = await text('#run-now');
    /* Start, tapped twice: one screen */
    await page.eval(`(() => { const b = document.querySelector('#run-start'); b.click(); b.click(); })()`);
    const ex = await page.waitFor(`location.hash === '#/train/ex/liptrill'`, 5000);
    await sleep(300);
    await page.back();
    const next = await page.waitFor(`document.querySelector('#run-now')?.dataset.item === 'exercise:hiss'`, 5000);
    const of2 = await text('#run-of');
    /* a reload: the same place */
    await go('/library/playlist/pl-r/play', `!!document.querySelector('#run-now')`);
    const still = await page.eval(`document.querySelector('#run-now').dataset.item`);
    await page.tap('#run-skip');
    const skipped = await page.waitFor(`document.querySelector('#run-now')?.dataset.item === 'part:song-a/p1'`, 3000);
    await page.tap('#run-start');
    const part = await page.waitFor(`location.hash === '#/sing/part/song-a/p/p1'`, 5000);
    await page.back();
    /* back from the last item, the run is done (a part's page can take a few seconds to give the phone back) */
    const done = await page.waitFor(`!!document.querySelector('#run-done')`, 10000);
    if (want('pl-run-done')) {
      const said = await text('#run-done');
      await page.tap('#run-again');
      const again = await page.waitFor(`document.querySelector('#run-now')?.dataset.item === 'warmup:liptrill'`, 3000);
      check('pl-run-done', done && said === copy.library.allDone && again, `after the last: "${said}"; Again starts at the top ${again}`);
    }
    if (want('pl-run')) {
      /* Stop while the run is under way; Done once it has finished: both go back to the playlist and clear the run */
      await page.tap((await page.eval(`!!document.querySelector('#run-stop')`)) ? '#run-stop' : '#run-back');
      const stopped = await page.waitFor(`location.hash === '#/library/playlist/pl-r'`, 5000);
      const cleared = !(await page.eval(`localStorage.getItem('rp.playlist.run.out')`));
      check('pl-run', opened && of1 === fill(copy.library.runOf, { i: 1, n: 3 }) && now1 === copy.ex.liptrill.name && ex && next && of2 === fill(copy.library.runOf, { i: 2, n: 3 })
        && still === 'exercise:hiss' && skipped && part && stopped && cleared,
        `Play all opens the run ${opened}: "${of1}" ${now1}; Start (twice) opens Lip trills ${ex}; back: the next ${next} "${of2}"; reloaded: ${still}; Skip ${skipped}; the part opens ${part}; Stop back to the playlist ${stopped}, run cleared ${cleared}`);
    }
  }

  /* Build 20: Back landing before the app has handled the move to the item's screen (both address changes are then
     read as the run's own address): the run still moves on. It used to stay on the same item, about 1 run in 3. Here
     the two changes are made in one go, so it happens every time. */
  if (want('pl-run-quick-back')) {
    await fresh();
    await putList({ id: 'pl-q', name: 'Quick', kind: 'practice', items: [{ kind: 'exercise', id: 'hiss' }, { kind: 'part', id: 'song-a/p1' }] });
    await go('/library/playlist/pl-q/play', `!!document.querySelector('#run-now')`);
    const moved = [];
    for (const want of ['part:song-a/p1', null]) {
      await page.eval(`(() => { const here = location.hash; document.querySelector('#run-start').click(); location.hash = here; })()`);
      const ok = want ? await page.waitFor(`document.querySelector('#run-now')?.dataset.item === ${JSON.stringify(want)}`, 5000)
        : await page.waitFor(`!!document.querySelector('#run-done')`, 5000);
      moved.push(ok);
      await sleep(300);
    }
    check('pl-run-quick-back', moved.every(Boolean), `Start then Back at once: on to the part ${moved[0]}; then "All done." ${moved[1]}`);
  }

  if (want('pl-listen')) {
    await fresh();
    await putList({ id: 'pl-l', name: 'Drive', kind: 'listen', items: [{ kind: 'song', id: 'song-a' }, { kind: 'song', id: 'song-1' }] });
    await go('/library/playlist/pl-l', `!!document.querySelector('#playlist-play-all')`);
    await page.waitFor(`[...document.querySelectorAll('#playlist-items .lib-play')].every((b) => !b.disabled)`, 5000);
    const n = await page.eval(`window.__probe.starts.length`);
    await page.tap('#playlist-play-all');
    const first = await page.waitFor(`window.__probe.starts.length > ${n}`, 5000);
    const mark1 = await page.eval(`document.querySelector('#playlist-items .lib-row[data-playing="true"]')?.dataset.song`);
    const label = await text('#playlist-play-all');
    const second = await page.waitFor(`window.__probe.starts.length > ${n + 1}`, 8000);
    await sleep(300);
    const mark2 = await page.eval(`document.querySelector('#playlist-items .lib-row[data-playing="true"]')?.dataset.song`);
    await page.tap('#playlist-play-all');
    const quiet = await page.waitFor(`window.__probe.live.size === 0`, 4000);
    check('pl-listen', first && mark1 === 'song-a' && label === copy.library.stopAll && second && mark2 === 'song-1' && quiet,
      `Play all: the first plays ${first} (${mark1}), the button reads "${label}"; then the next by itself ${second} (${mark2}); tapped again, quiet ${quiet}`);
  }

  if (want('pl-send') && ONLINE) {
    /* signed in as the test singer, who has the test coach; the recordings' uploads are cut off, so nothing leaves:
       the takes are queued for the coach on the phone */
    await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
    if (await has('#email')) {
      await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
      if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 20000))) throw new Error('could not sign in as the test singer');
    }
    const me = await page.eval(`(() => { for (const k of Object.keys(localStorage)) if (k.includes('auth-token')) return JSON.parse(localStorage.getItem(k)).user.id; return null; })()`);
    await page.cutOff('*supabase.co/storage*');
    await page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
      const all = await new Promise((ok) => { const r = db.transaction(['takes']).objectStore('takes').getAll(); r.onsuccess = () => ok(r.result); });
      const base = all.find((t) => t.id === 'take-1');
      await new Promise((ok) => { const t = db.transaction(['takes'], 'readwrite');
        for (const id of ['pl-send-1', 'pl-send-2']) t.objectStore('takes').put({ ...base, id, owner: ${JSON.stringify(me)}, created: Date.now() });
        t.oncomplete = ok; }); db.close(); })()`);
    await putList({ id: 'pl-t', name: 'For my coach', kind: 'takes', items: [{ kind: 'take', id: 'pl-send-1' }, { kind: 'take', id: 'pl-send-2' }] }, me);
    await go('/library/playlist/pl-t', `!!document.querySelector('#playlist-send')`, 15000);
    await page.tap('#playlist-send');
    await page.waitFor(`!!document.querySelector('#playlist-sent')`, 3000);
    const said = await text('#playlist-sent');
    await sleep(500);
    const queued = await page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
      const all = await new Promise((ok) => { const r = db.transaction(['takes']).objectStore('takes').getAll(); r.onsuccess = () => ok(r.result); }); db.close();
      return all.filter((t) => t.id.startsWith('pl-send-')).map((t) => [...t.sendTo, ...t.sent].map((c) => c.id).join('+')); })()`);
    check('pl-send', said === fill(copy.library.sendingAll, { n: 2 }) && queued.length === 2 && queued.every((q) => q === 'f818837c-afb1-40f6-85f2-9d28c194d928'),
      `"${said}"; each take on it is for the coach: ${JSON.stringify(queued)}`);
    await page.cutOff(null);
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
