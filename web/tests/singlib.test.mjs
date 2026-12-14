/* Build 15, Part 7 (Robert, 13 Dec): Sing and Library.
   Sing: four buttons (Free sing, Learn a song, Practice a part, Library), and under them "Recent": the last songs
   added, each with play and "Learn". Library: a switch, Songs | Takes | Playlists, and a + to add. A song row has
   play and "Learn"; a long press, or the More button, opens Rename, Move up, Move down, Add to playlist, Practice a
   part, Remove (with Undo). Playlists are new: made, renamed, deleted (with Undo), and songs and takes added.
   The interruption checks are here too: leave partway, come back later, tap twice, no signal, the phone sleeps.

   Real voices only: every song and take is the separator's real output for one song (RP_SPLIT). The phone is signed
   out: songs, takes and playlists live on the phone, and nothing here goes anywhere. (Send to a coach, which needs an
   account with a coach, is checked in yourtakes: lib-send.) Prints one line per check; exits 1 if any fails.
   ONLY=name,name runs some. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...names) => !ONLY.length || names.some((n) => ONLY.includes(n));
const PREFIX = process.env.RP_SPLIT || '';
const PARTS = ['voice30', 'music30'];
if (!PARTS.every((p) => existsSync(`${PREFIX}-${p}.mp3`))) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song (PREFIX-voice30.mp3 and so on), kept outside the repo');
  process.exit(1);
}

const ALL = ['sing-four', 'sing-recent', 'lib-open', 'lib-switch', 'song-row', 'song-menu', 'song-long-press', 'song-rename', 'song-move', 'song-remove-undo',
  'song-part', 'song-add-signed-out', 'playlist-make', 'tap-twice', 'playlist-rename', 'playlist-delete-undo', 'playlist-add-song', 'playlist-add-take', 'take-menu',
  'playlist-page', 'playlist-plays-on', 'playlist-remove-from', 'playlist-missing', 'playlist-own', 'leave-partway', 'come-back', 'no-signal', 'phone-sleeps',
  'pages-360', 'pages-words', 'no-page-errors'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({});
const { page } = env;
await page.addInitScript(PROBE);
const S = (expr) => `window.__probe.${expr}`;
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  const ok = await page.waitFor(ready, ms);
  await sleep(250);
  return ok;
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const has = (sel) => page.eval(`!!document.querySelector(${JSON.stringify(sel)})`);
const songIds = (root = '#library-songs') => page.eval(`[...document.querySelectorAll(${JSON.stringify(root + ' .lib-row')})].map((r) => r.dataset.song)`);
/* the playlists kept on the phone (one deleted a moment ago is still held for Undo, and not counted) */
const stored = () => page.eval(`JSON.parse(localStorage.getItem('rp.playlists.out') || '[]').filter((p) => !p.removedAt)`);
const libSide = async (side) => {
  await go('/library', `!!document.querySelector('#library')`);
  await page.tap('#library-switch-' + side);
  await page.waitFor(`document.querySelector('#library')?.dataset.side === ${JSON.stringify(side)}`, 4000);
  await sleep(200);
};
const openSongMenu = async (id) => {
  await page.tap(`.lib-row[data-song="${id}"] .lib-more`);
  await page.waitFor(`!!document.querySelector('.lib-row[data-song="${id}"] .song-menu')`, 4000);
};
const menuWords = (sel) => page.eval(`[...document.querySelectorAll(${JSON.stringify(sel + ' button')})].map((b) => b.textContent)`);
/* a press held for ms at the middle of an element (a finger held down), optionally sliding first */
const press = async (selector, ms, slide = 0, across = 0) => {
  const box = await page.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null; el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (!box) throw new Error('nothing to press: ' + selector);
  const at = { x: box.x, y: box.y, button: 'left', clickCount: 1 };
  await page.c.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...at });
  if (slide || across) await page.c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at, x: at.x + across, y: at.y + slide, buttons: 1 });
  await sleep(ms);
  await page.c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at, x: at.x + across, y: at.y + slide });
  await sleep(200);
};
const typeName = async (sel, name) => {
  await page.waitFor(`document.activeElement === document.querySelector(${JSON.stringify(sel)})`, 4000);
  await page.eval(`document.querySelector(${JSON.stringify(sel)}).select()`);
  await page.type(name);
};
const enter = () => page.c.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });

const HOUR = 3600e3, T0 = Date.now();
const SONGS = [
  { id: 'lb-a', title: 'Library song A', created: T0 - 4 * HOUR, full: true },
  { id: 'lb-b', title: 'Library song B', created: T0 - 3 * HOUR },
  { id: 'lb-c', title: 'Library song C', created: T0 - 2 * HOUR },
  { id: 'lb-d', title: 'Library song D', created: T0 - 1 * HOUR },
];
const TAKES = { free: { id: 'lb-free', name: 'Library free take', seconds: 4 }, ex: { id: 'lb-ex', seconds: 3 } };
const EX = 'siren';

/* songs and takes on the phone as the app keeps them, every recording the real singer's voice */
async function seed() {
  await page.eval(`window.__parts = {}`);
  for (const p of PARTS) {
    const b64 = readFileSync(`${PREFIX}-${p}.mp3`).toString('base64');
    await page.eval(`window.__parts[${JSON.stringify(p)}] = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })`);
  }
  return page.eval(`(async () => {
    const P = window.__parts;
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
      q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
    const secs = await new Promise((ok) => { const a = new Audio(URL.createObjectURL(P.voice30)); a.onloadedmetadata = () => ok(a.duration); });
    const ctx = new OfflineAudioContext(1, 48000 * 40, 48000);
    const buf = await ctx.decodeAudioData(await P.voice30.arrayBuffer());
    const cut = (from, secs) => buf.getChannelData(0).slice(Math.round(48000 * from), Math.round(48000 * (from + secs)));
    const wavOf = (x) => { const n = x.length, dv = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, 48000, true); dv.setUint32(28, 96000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i] || 0)) * 32767, true);
      return new Blob([dv.buffer], { type: 'audio/wav' }); };
    const line = (secs) => ({ t: Float32Array.from({ length: secs * 20 }, (_, i) => i * 0.05), m: Float32Array.from({ length: secs * 20 }, () => 60) });
    const T = ${JSON.stringify(TAKES)};
    const take = (x, more) => ({ id: x.id, created: Date.now() - 60e3, audio: wavOf(cut(8, x.seconds)), seconds: x.seconds, songAt: 0, line: line(x.seconds), anyOctave: false,
      rightPct: null, sendTo: [], sent: [], ...more });
    await new Promise((ok) => { const t = db.transaction(['songs', 'takes'], 'readwrite');
      for (const s of ${JSON.stringify(SONGS)}) {
        const full = s.full; delete s.full;
        t.objectStore('songs').put({ fileName: s.id + '.mp3', file: P.voice30, seconds: secs, state: full ? 'ready' : 'added', ...s,
          ...(full ? { voice: P.voice30, music: P.music30, voice30: P.voice30, music30: P.music30 } : {}) });
      }
      t.objectStore('takes').put(take(T.free, { songId: 'free', songTitle: T.free.name, free: true }));
      t.objectStore('takes').put(take(T.ex, { songId: 'ex:${EX}', songTitle: ${JSON.stringify(copy.ex[EX].name)}, exercise: { id: '${EX}', notes: [[55, 0.5, 1.2]] } }));
      t.oncomplete = ok; });
    db.close();
    delete window.__parts;
    return secs;
  })()`);
}

try {
  /* a singer who has done the start, signed out, with nothing kept yet */
  await go('/home', `!!document.querySelector('main')`);
  await page.eval(`localStorage.setItem('rp.hello', '1'); localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' })); localStorage.setItem('rp.start.out', JSON.stringify({ done: true }));`);

  if (want('sing-four')) {
    await go('/sing', `!!document.querySelector('#door-free')`);
    const doors = await page.eval(`[...document.querySelectorAll('#sing-doors > *')].map((d) => ({ id: d.id, text: d.textContent.trim(), tag: d.tagName, h: d.getBoundingClientRect().height }))`);
    const wantDoors = [['door-free', copy.sing.freeSing], ['door-learn', copy.sing.learnSong], ['door-part', copy.part.title], ['door-library', copy.pages.library]];
    const ok = doors.length === 4 && wantDoors.every(([id, name], i) => doors[i].id === id && doors[i].text === name && doors[i].tag === 'BUTTON' && doors[i].h >= 44);
    const recent = await has('#sing-recent');
    check('sing-four', ok && !recent, `Sing's buttons, in order: ${doors.map((d) => `"${d.text}"`).join(', ')} (no second lines, nothing "coming soon"); with no songs, no Recent ${!recent}`);
  }

  const secs = await seed();

  if (want('sing-recent')) {
    /* Recent is the songs last played or practiced, not the last added (Robert, 14 Dec, Build 16): B was played last,
       then D, then A; C (added after A and B) was never played, so it is not recent */
    const used = (o) => page.eval(`localStorage.setItem('rp.songs.used.out', ${JSON.stringify(JSON.stringify(o))})`);
    await used({ 'lb-b': T0 - 10e3, 'lb-d': T0 - 20e3, 'lb-a': T0 - 30e3 });
    await go('/sing', `document.querySelectorAll('#sing-recent .lib-row').length > 0`);
    const head = await text('#sing-recent h2');
    const ids = await songIds('#sing-recent');
    const rows = await page.eval(`[...document.querySelectorAll('#sing-recent .lib-row')].map((r) => ({ play: !!r.querySelector('.lib-play'), learn: r.querySelector('.lib-learn')?.textContent, more: !!r.querySelector('.lib-more') }))`);
    const n = await page.eval(S('starts.length'));
    await page.tap('#sing-recent .lib-row[data-song="lb-d"] .lib-play');
    const played = await page.waitFor(S(`starts.length > ${n}`), 8000);
    const st = await page.eval(S(`starts.at(-1).seconds`));
    const on = await page.eval(`document.querySelector('#sing-recent .lib-row[data-song="lb-d"]').dataset.playing`);
    await page.tap('#sing-recent .lib-row[data-song="lb-d"] .lib-play');
    const quiet = await page.waitFor(S('live.size === 0'), 4000);
    /* playing D moves it to the top */
    await go('/sing', `document.querySelectorAll('#sing-recent .lib-row').length > 0`);
    const afterPlay = await songIds('#sing-recent');
    /* opening C to learn it (from the Library) makes it recent, at the top */
    await page.tap('#sing-recent .lib-row[data-song="lb-a"] .lib-learn');
    const learn = await page.waitFor(`location.hash === '#/sing/learn/song/lb-a'`, 5000);
    await go('/sing/learn/song/lb-c', `!!document.querySelector('main')`);
    await sleep(500);
    await go('/sing', `document.querySelectorAll('#sing-recent .lib-row').length > 0`);
    const afterLearn = await songIds('#sing-recent');
    check('sing-recent', head === copy.library.recent && ids.join() === 'lb-b,lb-d,lb-a' && rows.every((r) => r.play && r.learn === copy.library.learn && !r.more)
      && played && Math.abs(st - secs) < 0.5 && on === 'true' && quiet && afterPlay.join() === 'lb-d,lb-b,lb-a' && learn && afterLearn.join() === 'lb-c,lb-a,lb-d',
      `"${head}": last played first (${ids.join(', ')}; want lb-b, lb-d, lb-a, and C never played is left out), each with play and "${copy.library.learn}"; play sounds the song (${st?.toFixed?.(1)} s of ${secs.toFixed(1)}), again stops it ${quiet}; after playing D: ${afterPlay.join(', ')}; "${copy.library.learn}" opens it in Learn a song ${learn}; after opening A then C to learn: ${afterLearn.join(', ')} (want lb-c, lb-a, lb-d)`);
  }

  if (want('lib-open')) {
    await go('/sing', `!!document.querySelector('#door-library')`);
    await page.tap('#door-library');
    const at = await page.waitFor(`location.hash === '#/library' && document.querySelectorAll('#library-songs .lib-row').length === 4`, 6000);
    const side = await page.eval(`document.querySelector('#library')?.dataset.side`);
    const sw = await page.eval(`[...document.querySelectorAll('#library-switch .seg-btn')].map((b) => ({ t: b.textContent, on: b.getAttribute('aria-selected') }))`);
    const ids = await songIds();
    const add = await page.eval(`document.querySelector('#library-add')?.getAttribute('aria-label')`);
    await page.tap('.back');
    const back = await page.waitFor(`location.hash === '#/sing'`, 4000);
    check('lib-open', at && side === 'songs' && sw.map((x) => x.t).join('|') === [copy.library.songs, copy.library.takesTab, copy.library.playlists].join('|')
      && sw.map((x) => x.on).join() === 'true,false,false' && ids.join() === 'lb-d,lb-c,lb-b,lb-a' && add === copy.library.addSong && back,
      `Library, from Sing, opens on ${sw.find((x) => x.on === 'true')?.t}; the switch: ${sw.map((x) => x.t).join(' | ')}; the songs as on the list (${ids.join(', ')}); + is "${add}"; Back goes to Sing ${back}`);
  }

  if (want('lib-switch')) {
    await go('/library', `!!document.querySelector('#library')`);
    await page.tap('#library-switch-takes');
    const folders = await page.waitFor(`document.querySelectorAll('#library-folders .folder').length === 4`, 5000);
    await page.waitFor(`[...document.querySelectorAll('.folder .folder-count')].every((x) => x.textContent)`, 5000);
    const counts = await page.eval(`[...document.querySelectorAll('.folder')].map((b) => b.dataset.folder + ': ' + b.querySelector('.folder-count').textContent)`);
    const noAdd = !(await has('#library-add'));
    await page.tap('#folder-free');
    const inFree = await page.waitFor(`location.hash === '#/library/takes/free' && document.querySelectorAll('.take-row').length === 1`, 5000);
    await page.tap('.back');
    const backTakes = await page.waitFor(`document.querySelector('#library')?.dataset.side === 'takes'`, 5000);
    await page.tap('#library-switch-playlists');
    const none = await page.waitFor(`!!document.querySelector('#library-no-playlists')`, 4000);
    const addP = await page.eval(`document.querySelector('#library-add')?.getAttribute('aria-label')`);
    /* the side is kept for the visit; the old address of "Your takes" opens Takes */
    await go('/library', `!!document.querySelector('#library')`);
    const kept = await page.eval(`document.querySelector('#library')?.dataset.side`);
    await go('/library/takes', `!!document.querySelector('#library')`);
    const old = await page.eval(`document.querySelector('#library')?.dataset.side`);
    await page.tap('#library-switch-songs');
    check('lib-switch', folders && counts.join('; ') === `free: ${copy.library.one}; learn: ${copy.library.none}; train: ${copy.library.one}; speak: ${copy.library.none}` && noAdd && inFree && backTakes
      && none && addP === copy.library.addPlaylist && kept === 'playlists' && old === 'takes',
      `Takes: a folder for each kind (${counts.join('; ')}), no +; a folder opens ${inFree} and Back returns to Takes ${backTakes}; Playlists: "${copy.library.noPlaylists}", + is "${addP}"; the side is kept (${kept}); the old "Your takes" address opens ${old}`);
  }

  if (want('song-row')) {
    await libSide('songs');
    const rows = await page.eval(`[...document.querySelectorAll('#library-songs .lib-row')].map((r) => ({ id: r.dataset.song, title: r.querySelector('.lib-name').textContent, play: r.querySelector('.lib-play')?.getAttribute('aria-label'),
      learn: r.querySelector('.lib-learn')?.textContent, more: r.querySelector('.lib-more')?.getAttribute('aria-label') }))`);
    const n = await page.eval(S('starts.length'));
    await page.tap('.lib-row[data-song="lb-a"] .lib-play');
    const played = await page.waitFor(S(`starts.length > ${n}`), 8000);
    await sleep(300);
    const onA = await page.eval(`[...document.querySelectorAll('.lib-row[data-playing="true"]')].map((r) => r.dataset.song).join()`);
    /* another: the first stops, one at a time */
    await page.tap('.lib-row[data-song="lb-b"] .lib-play');
    await page.waitFor(S(`starts.length > ${n + 1}`), 8000);
    await sleep(300);
    const onB = await page.eval(`[...document.querySelectorAll('.lib-row[data-playing="true"]')].map((r) => r.dataset.song).join()`);
    const one = await page.eval(S('live.size'));
    /* tapped again while it plays: it stops, and stays stopped (it does not start over) */
    const startsThen = await page.eval(S('starts.length'));
    await page.tap('.lib-row[data-song="lb-b"] .lib-play');
    await page.waitFor(S('live.size === 0'), 4000);
    await sleep(1500);
    const quiet = (await page.eval(S('live.size'))) === 0 && (await page.eval(S('starts.length'))) === startsThen && (await page.eval(`document.querySelectorAll('.lib-row[data-playing="true"]').length`)) === 0;
    await page.tap('.lib-row[data-song="lb-b"] .lib-learn');
    const learn = await page.waitFor(`location.hash === '#/sing/learn/song/lb-b'`, 5000);
    check('song-row', rows.length === 4 && rows.every((r) => r.play === copy.library.play && r.learn === copy.library.learn && r.more === copy.library.more) && played && onA === 'lb-a'
      && onB === 'lb-b' && one === 1 && quiet && learn,
      `each song: play, its name, "${copy.library.learn}", More; play sounds it (marked: ${onA}); another takes over (${onB}, ${one} sounding); again stops it ${quiet}; "${copy.library.learn}" opens it in Learn a song ${learn}`);
  }

  if (want('song-menu')) {
    await libSide('songs');
    await openSongMenu('lb-c');
    const words = await menuWords('.lib-row[data-song="lb-c"] .song-menu');
    const wantWords = [copy.library.rename, copy.songs.up, copy.songs.down, copy.library.addTo, copy.part.title, copy.songs.remove, copy.library.done];
    await page.tap('.lib-row[data-song="lb-c"] .song-menu-close');
    const closed = await page.waitFor(`!document.querySelector('.song-menu')`, 3000);
    check('song-menu', words.join('|') === wantWords.join('|') && closed, `More opens: ${words.join(', ')}; "${copy.library.done}" closes it ${closed}`);
  }

  if (want('song-long-press')) {
    await libSide('songs');
    const n = await page.eval(S('starts.length'));
    /* a short tap on the name does nothing; a finger that slides is scrolling */
    await press('.lib-row[data-song="lb-b"] .lib-name', 80);
    const short = await has('.song-menu');
    await press('.lib-row[data-song="lb-b"] .lib-name', 700, 40);
    const slidOff = await has('.song-menu');
    /* and one that slides a little while still on the row (the finger never leaves it) */
    await press('.lib-row[data-song="lb-b"] .lib-name', 700, 0, 24);
    const slid = slidOff || (await has('.song-menu'));
    /* held: the menu, on the name and on the play button alike, and nothing else happens */
    await press('.lib-row[data-song="lb-b"] .lib-name', 700);
    const held = await has('.lib-row[data-song="lb-b"] .song-menu');
    await page.tap('.lib-row[data-song="lb-b"] .song-menu-close');
    await press('.lib-row[data-song="lb-a"] .lib-play', 700);
    const onPlay = await has('.lib-row[data-song="lb-a"] .song-menu');
    const started = (await page.eval(S('starts.length'))) - n;
    const hash = await page.eval(`location.hash`);
    await press('.lib-row[data-song="lb-a"] .lib-learn', 700);
    const stayed = (await page.eval(`location.hash`)) === '#/library';
    check('song-long-press', !short && !slid && held && onPlay && started === 0 && hash === '#/library' && stayed,
      `a short tap opens no menu ${!short}; a sliding finger opens none ${!slid}; held on the name, the menu opens ${held}; held on play, the menu opens ${onPlay} and nothing plays (${started} started); held on "${copy.library.learn}", the page stays ${stayed}`);
  }

  if (want('song-rename')) {
    await libSide('songs');
    await openSongMenu('lb-c');
    await page.tap('.lib-row[data-song="lb-c"] .song-rename-go');
    await typeName('#song-name-lb-c', 'Renamed in Library');
    await enter();
    const now = await page.waitFor(`document.querySelector('.lib-row[data-song="lb-c"] .lib-name')?.textContent === 'Renamed in Library'`, 4000);
    await libSide('songs');
    const after = await text('.lib-row[data-song="lb-c"] .lib-name');
    /* Escape leaves it as it was */
    await openSongMenu('lb-c');
    await page.tap('.lib-row[data-song="lb-c"] .song-rename-go');
    await typeName('#song-name-lb-c', 'Not this');
    await page.c.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(300);
    const esc = await text('.lib-row[data-song="lb-c"] .lib-name');
    check('song-rename', now && after === 'Renamed in Library' && esc === 'Renamed in Library', `renamed in its row ${now}; after reopening the app: "${after}"; Escape leaves it: "${esc}"`);
  }

  if (want('song-move')) {
    await libSide('songs');
    const before = await songIds();
    await openSongMenu(before[0]);
    const upOff = await page.eval(`document.querySelector('.lib-row[data-song="${before[0]}"] .song-up').disabled`);
    await page.tap(`.lib-row[data-song="${before[0]}"] .song-down`);
    await page.waitFor(`document.querySelector('#library-songs .lib-row')?.dataset.song === ${JSON.stringify(before[1])}`, 4000);
    const moved = await songIds();
    await libSide('songs');
    const after = await songIds();
    const wantOrder = [before[1], before[0], ...before.slice(2)].join();
    check('song-move', upOff && moved.join() === wantOrder && after.join() === wantOrder, `the top song has no Move up ${upOff}; moved down: ${before.join(', ')} becomes ${moved.join(', ')}; after reopening the app: ${after.join(', ')}`);
  }

  if (want('song-remove-undo')) {
    await libSide('songs');
    await openSongMenu('lb-a');
    await page.tap('.lib-row[data-song="lb-a"] .song-remove');
    const gone = await page.waitFor(`!document.querySelector('.lib-row[data-song="lb-a"]') && !!document.querySelector('#song-undo')`, 4000);
    const said = await page.eval(`document.querySelector('#song-removed')?.firstChild?.textContent`);
    await page.tap('#song-undo');
    const back = await page.waitFor(`!!document.querySelector('.lib-row[data-song="lb-a"]') && !document.querySelector('#song-removed')`, 4000);
    await sleep(8600);
    await libSide('songs');
    const still = await has('.lib-row[data-song="lb-a"]');
    check('song-remove-undo', gone && said === copy.songs.removed && back && still, `removed: gone at once, "${said}" with Undo ${gone}; Undo brings it back ${back}; still there once the moment has passed and the app is reopened ${still}`);
  }

  if (want('song-part')) {
    await libSide('songs');
    await openSongMenu('lb-a');
    await page.tap('.lib-row[data-song="lb-a"] .song-part');
    const there = await page.waitFor(`location.hash === '#/sing/part/lb-a'`, 5000);
    check('song-part', there, `"${copy.part.title}" in a song's menu opens that song there ${there}`);
  }

  if (want('song-add-signed-out')) {
    await libSide('songs');
    await page.tap('#library-add');
    const there = await page.waitFor(`location.hash === '#/sing/learn'`, 5000);
    const line = await page.waitFor(`document.body.innerText.includes(${JSON.stringify(copy.songs.signInFirst)})`, 4000);
    check('song-add-signed-out', there && line, `signed out, + opens Learn a song, which says "${copy.songs.signInFirst}" ${line}`);
  }

  if (want('playlist-make')) {
    await page.eval(`localStorage.removeItem('rp.playlists.out')`);
    await libSide('playlists');
    await page.tap('#library-add');
    await typeName('#playlist-name', 'Warm set');
    await enter();
    const made = await page.waitFor(`document.querySelectorAll('#library-playlists .lib-row').length === 1`, 4000);
    const name = await text('#library-playlists .lib-row .lib-open');
    /* an empty name makes nothing */
    await page.tap('#library-add');
    await page.waitFor(`!!document.querySelector('#playlist-name')`, 3000);
    await enter();
    await sleep(300);
    const afterEmpty = (await stored()).length;
    await libSide('playlists');
    const kept = await page.eval(`[...document.querySelectorAll('#library-playlists .lib-row .lib-open')].map((b) => b.textContent)`);
    check('playlist-make', made && name === 'Warm set' && afterEmpty === 1 && kept.join() === 'Warm set', `+ on Playlists asks its name; "Warm set" is made ${made}; an empty name makes nothing (${afterEmpty} kept); after reopening the app: ${kept.join(', ')}`);
  }

  if (want('tap-twice')) {
    await libSide('playlists');
    const n0 = (await stored()).length;
    /* + twice: one name box; Enter twice: one playlist */
    await page.tap('#library-add');
    await page.tap('#library-add');
    await page.waitFor(`!!document.querySelector('#playlist-name')`, 3000);
    const boxes = await page.eval(`document.querySelectorAll('#playlist-name').length`);
    await typeName('#playlist-name', 'Twice');
    await enter();
    await enter();
    await sleep(400);
    const made = (await stored()).filter((p) => p.name === 'Twice').length;
    /* Add to playlist chosen twice: in it once */
    const id = (await stored()).find((p) => p.name === 'Twice')?.id;
    for (let i = 0; i < 2; i++) {
      await libSide('songs');
      await openSongMenu('lb-d');
      await page.tap('.lib-row[data-song="lb-d"] .song-playlist');
      await page.tap(`[data-playlist-pick="${id}"]`);
      await page.waitFor(`!!document.querySelector('.playlist-added')`, 3000);
    }
    const items = (await stored()).find((p) => p.id === id)?.items ?? [];
    /* Remove tapped twice quickly: one song goes */
    await libSide('songs');
    const before = (await songIds()).length;
    await openSongMenu('lb-d');
    /* the phone's storage answers the first of the two taps slowly (as a busy phone does): its read of the song
       comes back a second and a half late. Changes still land in the order they were asked for, so that late,
       older copy can never go back over the Undo that follows. */
    await page.eval(`(() => { const real = IDBDatabase.prototype.transaction; let slow = 1;
      IDBDatabase.prototype.transaction = function (store, mode) {
        const t = real.apply(this, arguments);
        if (slow > 0 && store === 'songs' && (mode ?? 'readonly') === 'readonly') {
          slow--;
          let fn = null;
          Object.defineProperty(t, 'oncomplete', { set(f) { fn = f; }, get() { return fn; } });
          t.addEventListener('complete', (ev) => setTimeout(() => fn && fn.call(t, ev), 1500));
          IDBDatabase.prototype.transaction = real;
        }
        return t;
      }; })()`);
    await page.eval(`(() => { const b = document.querySelector('.lib-row[data-song="lb-d"] .song-remove'); b.click(); b.click(); })()`);
    /* and Undo as soon as it shows: the song comes back and stays */
    await page.waitFor(`!!document.querySelector('#song-undo')`, 5000);
    await page.tap('#song-undo');
    await sleep(2400);
    const backNow = (await songIds()).length;
    await openSongMenu('lb-d');
    await page.eval(`(() => { const b = document.querySelector('.lib-row[data-song="lb-d"] .song-remove'); b.click(); b.click(); })()`);
    await page.waitFor(`!document.querySelector('.lib-row[data-song="lb-d"]')`, 3000);
    const afterRemove = (await songIds()).length;
    await page.tap('#song-undo');
    const undone = await page.waitFor(`!!document.querySelector('.lib-row[data-song="lb-d"]')`, 3000);
    await libSide('songs');
    const kept = (await songIds()).length;
    check('tap-twice', boxes === 1 && made === 1 && (await stored()).length === n0 + 1 && items.length === 1 && backNow === before && afterRemove === before - 1 && undone && kept === before,
      `+ twice: ${boxes} name box; Enter twice: ${made} playlist made; a song added to it twice is in it ${items.length} time; Remove tapped twice then Undo at once: ${backNow} of ${before} songs there; Remove tapped twice takes ${before - afterRemove} song, Undo brings it back ${undone}, and it stays after reopening (${kept})`);
  }

  if (want('playlist-rename')) {
    await libSide('playlists');
    const id = (await stored()).find((p) => p.name === 'Warm set')?.id;
    await page.tap(`.lib-row[data-playlist="${id}"] .lib-more`);
    const words = await menuWords(`.lib-row[data-playlist="${id}"] .playlist-menu`);
    await page.tap(`.lib-row[data-playlist="${id}"] .playlist-rename-go`);
    await typeName('#playlist-name-' + id, 'Morning set');
    await enter();
    const now = await page.waitFor(`document.querySelector('.lib-row[data-playlist="${id}"] .lib-open')?.textContent === 'Morning set'`, 4000);
    /* held: the same menu */
    await press(`.lib-row[data-playlist="${id}"] .lib-open`, 700);
    const held = await has(`.lib-row[data-playlist="${id}"] .playlist-menu`);
    const stayed = (await page.eval(`location.hash`)) === '#/library';
    await libSide('playlists');
    const after = await text(`.lib-row[data-playlist="${id}"] .lib-open`);
    check('playlist-rename', words.join('|') === [copy.library.rename, copy.library.deletePlaylist, copy.library.done].join('|') && now && held && stayed && after === 'Morning set',
      `a playlist's menu: ${words.join(', ')}; renamed ${now}; a long press opens the same menu ${held} without opening the playlist ${stayed}; after reopening the app: "${after}"`);
  }

  if (want('playlist-add-song')) {
    const id = (await stored()).find((p) => p.name === 'Morning set')?.id;
    await libSide('songs');
    await openSongMenu('lb-c');
    await page.tap('.lib-row[data-song="lb-c"] .song-playlist');
    const offered = await page.eval(`[...document.querySelectorAll('[data-playlist-pick]')].map((b) => b.textContent)`);
    await page.tap(`[data-playlist-pick="${id}"]`);
    await page.waitFor(`!!document.querySelector('.playlist-added')`, 3000);
    const said = await text('.playlist-added');
    await page.tap('.playlist-pick-done');
    const closed = await page.waitFor(`!document.querySelector('.playlist-pick') && !document.querySelector('.song-menu')`, 3000);
    /* a new playlist, named right there */
    await openSongMenu('lb-b');
    await page.tap('.lib-row[data-song="lb-b"] .song-playlist');
    await page.tap('.playlist-new-name');
    await page.type('Made from a song');
    await page.tap('.playlist-new-go');
    await page.waitFor(`!!document.querySelector('.playlist-added')`, 3000);
    const saidNew = await text('.playlist-added');
    const all = await stored();
    const inIt = all.find((p) => p.id === id)?.items ?? [];
    const fresh = all.find((p) => p.name === 'Made from a song')?.items ?? [];
    check('playlist-add-song', offered.includes('Morning set') && said === fill(copy.library.addedTo, { name: 'Morning set' }) && closed && inIt.some((i) => i.kind === 'song' && i.id === 'lb-c')
      && saidNew === fill(copy.library.addedTo, { name: 'Made from a song' }) && fresh.length === 1 && fresh[0].id === 'lb-b',
      `"${copy.library.addTo}" offers the playlists (${offered.join(', ')}); picked: "${said}"; a new one named there: "${saidNew}", holding that song ${fresh.length === 1}`);
  }

  if (want('take-menu', 'playlist-add-take')) {
    const id = (await stored()).find((p) => p.name === 'Morning set')?.id;
    await go('/library/takes/free', `document.querySelectorAll('.take-row').length === 1`);
    await page.waitFor(`!document.querySelector('.take-row .take-hear').disabled`, 6000);
    const n = await page.eval(S('starts.length'));
    /* held: the menu, and the take does not play */
    await press(`.take-row[data-take="${TAKES.free.id}"] .take-hear`, 700);
    const held = await has(`.take-row[data-take="${TAKES.free.id}"] .take-menu`);
    const started = (await page.eval(S('starts.length'))) - n;
    const words = await menuWords(`.take-row[data-take="${TAKES.free.id}"] .take-menu`);
    if (want('take-menu')) {
      check('take-menu', held && started === 0 && words.slice(0, 2).join('|') === [copy.takes.rename, copy.library.addTo].join('|') && !words.includes(copy.takes.send)
        && words.includes(copy.takes.delete) && words.at(-1) === copy.library.done,
        `a long press on a take opens its menu ${held} and plays nothing (${started} started): ${words.join(', ')}; with no coach, no "${copy.takes.send}"`);
    }
    if (want('playlist-add-take')) {
      /* a takes playlist (Build 16, Part 5): a songs-to-listen playlist is not offered for a take; a new one named here holds takes */
      await page.tap(`.take-row[data-take="${TAKES.free.id}"] .take-playlist`);
      const offeredListen = await has(`[data-playlist-pick="${id}"]`);
      await page.tap('.playlist-new-name');
      await page.type('My takes');
      await page.tap('.playlist-new-go');
      await page.waitFor(`!!document.querySelector('.playlist-added')`, 3000);
      const said = await text('.playlist-added');
      await page.tap('.playlist-pick-done');
      const mine = (await stored()).find((p) => p.name === 'My takes');
      /* an exercise take too */
      await go('/library/takes/train', `document.querySelectorAll('.take-row').length === 1`);
      await page.tap(`.take-row[data-take="${TAKES.ex.id}"] .take-more`);
      await page.tap(`.take-row[data-take="${TAKES.ex.id}"] .take-playlist`);
      await page.tap(`[data-playlist-pick="${mine?.id}"]`);
      await page.waitFor(`!!document.querySelector('.playlist-added')`, 3000);
      const now = (await stored()).find((p) => p.id === mine?.id);
      const items = now?.items ?? [];
      check('playlist-add-take', !offeredListen && said === fill(copy.library.addedTo, { name: 'My takes' }) && now?.kind === 'takes'
        && items.filter((i) => i.kind === 'take').map((i) => i.id).join() === `${TAKES.free.id},${TAKES.ex.id}`,
        `a songs playlist is offered for a take ${offeredListen}; a Free sing take and an exercise take are added from their menus: "${said}"; the ${now?.kind} playlist now holds ${items.map((i) => i.kind + ' ' + i.id).join(', ')}`);
    }
  }

  /* a playlist to open: a short take, then a song (so "plays on" is quick to hear) */
  const playlistId = 'pl-check-1';
  const setList = (items) => page.eval(`(() => { const all = JSON.parse(localStorage.getItem('rp.playlists.out') || '[]').filter((p) => p.id !== ${JSON.stringify(playlistId)});
    all.push({ id: ${JSON.stringify(playlistId)}, name: 'Check list', created: Date.now(), items: ${JSON.stringify(items)} }); localStorage.setItem('rp.playlists.out', JSON.stringify(all)); })()`);
  const ITEMS = [{ kind: 'take', id: TAKES.ex.id }, { kind: 'song', id: 'lb-a' }, { kind: 'take', id: TAKES.free.id }];
  const rowKeys = () => page.eval(`[...document.querySelectorAll('#playlist-items .lib-row')].map((r) => r.dataset.song ? 'song ' + r.dataset.song : 'take ' + r.dataset.take)`);

  if (want('playlist-page')) {
    await setList(ITEMS);
    await libSide('playlists');
    await page.tap(`.lib-row[data-playlist="${playlistId}"] .lib-open`);
    const there = await page.waitFor(`location.hash === '#/library/playlist/${playlistId}' && document.querySelectorAll('#playlist-items .lib-row').length === 3`, 6000);
    const h1 = await text('main h1');
    const keys = await rowKeys();
    const rows = await page.eval(`[...document.querySelectorAll('#playlist-items .lib-row')].map((r) => ({ name: r.querySelector('.lib-name strong').textContent, learn: r.querySelector('.lib-learn')?.textContent ?? null,
      out: r.querySelector('.lib-out')?.getAttribute('aria-label') }))`);
    await page.tap('#playlist-items .lib-row[data-song="lb-a"] .lib-learn');
    const learn = await page.waitFor(`location.hash === '#/sing/learn/song/lb-a'`, 5000);
    await page.back();
    const back = await page.waitFor(`location.hash === '#/library/playlist/${playlistId}'`, 5000);
    check('playlist-page', there && h1 === 'Check list' && keys.join('; ') === ITEMS.map((i) => i.kind + ' ' + i.id).join('; ') && rows[0].name === copy.ex[EX].name && rows[1].name === 'Library song A'
      && rows[1].learn === copy.library.learn && rows[0].learn === null && rows[2].name === TAKES.free.name && rows.every((r) => r.out === copy.library.removeFrom) && learn && back,
      `tapped, a playlist opens ${there}: "${h1}" with ${rows.map((r) => `"${r.name}"`).join(', ')} in the order added; the song has "${copy.library.learn}" (opens it ${learn}), the takes don't; each can be taken out`);
  }

  if (want('playlist-plays-on')) {
    await setList(ITEMS);
    await go('/library/playlist/' + playlistId, `document.querySelectorAll('#playlist-items .lib-row').length === 3`);
    await page.waitFor(`[...document.querySelectorAll('#playlist-items .lib-play')].every((b) => !b.disabled)`, 8000);
    const n = await page.eval(S('starts.length'));
    await page.tap(`#playlist-items .lib-row[data-take="${TAKES.ex.id}"] .lib-play`);
    const first = await page.waitFor(S(`starts.length > ${n}`), 8000);
    await sleep(400);
    const on1 = await page.eval(`[...document.querySelectorAll('#playlist-items .lib-row[data-playing="true"]')].map((r) => r.dataset.take || r.dataset.song).join()`);
    const s1 = await page.eval(S(`starts[${n}].seconds`));
    /* when it ends, the next one down plays by itself */
    const second = await page.waitFor(S(`starts.length > ${n + 1}`), 9000);
    await sleep(400);
    const on2 = await page.eval(`[...document.querySelectorAll('#playlist-items .lib-row[data-playing="true"]')].map((r) => r.dataset.take || r.dataset.song).join()`);
    const s2 = await page.eval(S(`starts[${n + 1}]?.seconds`));
    const sounding = await page.eval(S('live.size'));
    /* tapping the one sounding stops it all */
    await page.tap('#playlist-items .lib-row[data-song="lb-a"] .lib-play');
    const quiet = await page.waitFor(S('live.size === 0'), 4000);
    await sleep(1200);
    const noMore = (await page.eval(S('starts.length'))) === n + 2;
    check('playlist-plays-on', first && on1 === TAKES.ex.id && Math.abs(s1 - TAKES.ex.seconds) < 0.3 && second && on2 === 'lb-a' && Math.abs(s2 - secs) < 0.5 && sounding === 1 && quiet && noMore,
      `play on the first (a ${s1?.toFixed?.(1)} s take, marked ${on1}); when it ends the next plays by itself (the ${s2?.toFixed?.(1)} s song, marked ${on2}, ${sounding} sounding); tapped, it all stops ${quiet} and nothing more starts ${noMore}`);
  }

  if (want('playlist-remove-from')) {
    await setList(ITEMS);
    await go('/library/playlist/' + playlistId, `document.querySelectorAll('#playlist-items .lib-row').length === 3`);
    await page.tap('#playlist-items .lib-row[data-song="lb-a"] .lib-out');
    const two = await page.waitFor(`document.querySelectorAll('#playlist-items .lib-row').length === 2`, 4000);
    const keptSong = await page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
      const s = await new Promise((ok) => { const q = db.transaction('songs').objectStore('songs').get('lb-a'); q.onsuccess = () => ok(q.result); }); db.close(); return !!s && !s.removedAt; })()`);
    for (let i = 0; i < 2; i++) {
      await page.tap('#playlist-items .lib-row .lib-out');
      await sleep(250);
    }
    const empty = await page.waitFor(`!!document.querySelector('#playlist-empty')`, 4000);
    const line = await text('#playlist-empty');
    const left = (await stored()).find((p) => p.id === playlistId);
    check('playlist-remove-from', two && keptSong && empty && line === copy.library.emptyPlaylist && left?.items.length === 0,
      `a song taken out of a playlist leaves it ${two} and stays in Library ${keptSong}; with nothing left: "${line}", and the playlist itself is kept ${!!left}`);
  }

  if (want('playlist-missing')) {
    /* something no longer on the phone is left out; a playlist that isn't there says so, with the way back */
    await setList([{ kind: 'song', id: 'not-on-this-phone' }, { kind: 'take', id: 'gone-take' }, { kind: 'song', id: 'lb-b' }]);
    await go('/library/playlist/' + playlistId, `document.querySelectorAll('#playlist-items .lib-row').length > 0`);
    const keys = await rowKeys();
    await go('/library/playlist/pl-none', `!!document.querySelector('#no-playlist')`);
    const line = await text('#no-playlist');
    await page.tap('.back');
    const back = await page.waitFor(`location.hash === '#/library'`, 4000);
    check('playlist-missing', keys.join() === 'song lb-b' && line === copy.library.noPlaylist && back, `a song and a take no longer on the phone are left out (shown: ${keys.join(', ')}); a playlist that isn't there says "${line}", and Back opens Library ${back}`);
  }

  if (want('playlist-delete-undo')) {
    await setList(ITEMS);
    await libSide('playlists');
    await page.tap(`.lib-row[data-playlist="${playlistId}"] .lib-more`);
    await page.tap(`.lib-row[data-playlist="${playlistId}"] .playlist-delete`);
    const gone = await page.waitFor(`!document.querySelector('.lib-row[data-playlist="${playlistId}"]') && !!document.querySelector('#playlist-undo')`, 4000);
    const said = await page.eval(`document.querySelector('#playlist-removed')?.firstChild?.textContent`);
    await page.tap('#playlist-undo');
    const back = await page.waitFor(`!!document.querySelector('.lib-row[data-playlist="${playlistId}"]')`, 4000);
    const items = (await stored()).find((p) => p.id === playlistId)?.items.length;
    /* deleted and left: gone for good once the moment passes, and its songs and takes are untouched */
    await page.tap(`.lib-row[data-playlist="${playlistId}"] .lib-more`);
    await page.tap(`.lib-row[data-playlist="${playlistId}"] .playlist-delete`);
    await sleep(8600);
    await libSide('playlists');
    const after = await has(`.lib-row[data-playlist="${playlistId}"]`);
    await libSide('songs');
    const songs = (await songIds()).length;
    check('playlist-delete-undo', gone && said === copy.library.playlistDeleted && back && items === 3 && !after && songs === 4,
      `deleted: gone at once, "${said}" with Undo ${gone}; Undo brings it back with its ${items} items ${back}; deleted again and left, it is gone after reopening ${!after}; the ${songs} songs are untouched`);
  }

  if (want('playlist-own')) {
    /* a shared phone: another person's playlists are not this person's */
    await page.eval(`localStorage.setItem('rp.playlists.someone-else', JSON.stringify([{ id: 'pl-theirs', name: 'Theirs', created: 1, items: [] }]))`);
    await libSide('playlists');
    const names = await page.eval(`[...document.querySelectorAll('#library-playlists .lib-open')].map((b) => b.textContent)`);
    await go('/library/playlist/pl-theirs', `!!document.querySelector('#no-playlist') || !!document.querySelector('#playlist')`);
    const closed = await has('#no-playlist');
    check('playlist-own', !names.includes('Theirs') && closed, `another account's playlist on this phone is not listed (${names.join(', ') || 'none'}) and does not open by its address ${closed}`);
  }

  if (want('leave-partway')) {
    /* the app closed while naming a playlist, renaming a song, and choosing a playlist: nothing half-done is kept */
    await libSide('playlists');
    const n0 = (await stored()).length;
    await page.tap('#library-add');
    await typeName('#playlist-name', 'Half typed');
    await libSide('playlists');
    const halfMade = (await stored()).length - n0;
    const box = await has('#playlist-name');
    await libSide('songs');
    const title = await text('.lib-row[data-song="lb-b"] .lib-name');
    await openSongMenu('lb-b');
    await page.tap('.lib-row[data-song="lb-b"] .song-rename-go');
    await typeName('#song-name-lb-b', 'Half renamed');
    await libSide('songs');
    const titleAfter = await text('.lib-row[data-song="lb-b"] .lib-name');
    await openSongMenu('lb-b');
    await page.tap('.lib-row[data-song="lb-b"] .song-playlist');
    await page.tap('.playlist-new-name');
    await page.type('Half picked');
    await page.tap('#tab-home');
    await page.waitFor(`location.hash === '#/home'`, 4000);
    const picked = (await stored()).some((p) => p.name === 'Half picked');
    /* left while a song plays: it stops */
    await libSide('songs');
    const n = await page.eval(S('starts.length'));
    await page.tap('.lib-row[data-song="lb-b"] .lib-play');
    await page.waitFor(S(`starts.length > ${n}`), 8000);
    await page.tap('#tab-train');
    const quiet = await page.waitFor(S('live.size === 0'), 4000);
    check('leave-partway', halfMade === 0 && !box && titleAfter === title && !picked && quiet,
      `closed while naming a playlist: ${halfMade} made, no box left open ${!box}; closed while renaming a song: still "${titleAfter}"; left while naming one in the picker: none made ${!picked}; left while a song plays: it stops ${quiet}`);
  }

  if (want('come-back')) {
    /* closed and opened again later: the order, the names and the playlists are as they were left */
    await libSide('songs');
    const order = await songIds();
    const lists = (await stored()).map((p) => p.name + ' (' + p.items.length + ')');
    await go('/home', `!!document.querySelector('main')`);
    await go('/library', `document.querySelectorAll('#library-songs .lib-row').length > 0`);
    const order2 = await songIds();
    await page.tap('#library-switch-playlists');
    await sleep(300);
    const lists2 = await page.eval(`[...document.querySelectorAll('#library-playlists .lib-open')].map((b) => b.textContent)`);
    const shown = (await stored()).map((p) => p.name);
    check('come-back', order.join() === order2.join() && [...lists2].sort().join() === [...shown].sort().join() && shown.length === lists.length && shown.length > 0,
      `closed and opened again: the songs in the same order (${order2.join(', ')}); the playlists as left (${lists.join(', ')})`);
  }

  if (want('no-signal')) {
    /* nothing here needs the network: with it cut, a playlist is made, a song added, renamed, and played */
    await libSide('playlists');
    await page.cutOff('*://*/*');
    let ok = {};
    try {
      await page.tap('#library-add');
      await typeName('#playlist-name', 'No signal');
      await enter();
      ok.made = await page.waitFor(`[...document.querySelectorAll('#library-playlists .lib-open')].some((b) => b.textContent === 'No signal')`, 4000);
      const id = (await stored()).find((p) => p.name === 'No signal')?.id;
      await page.tap('#library-switch-songs');
      await page.waitFor(`document.querySelectorAll('#library-songs .lib-row').length > 0`, 4000);
      await openSongMenu('lb-b');
      await page.tap('.lib-row[data-song="lb-b"] .song-playlist');
      await page.tap(`[data-playlist-pick="${id}"]`);
      ok.added = await page.waitFor(`!!document.querySelector('.playlist-added')`, 3000);
      await page.tap('.playlist-pick-done');
      const n = await page.eval(S('starts.length'));
      await page.tap('.lib-row[data-song="lb-b"] .lib-play');
      ok.played = await page.waitFor(S(`starts.length > ${n}`), 8000);
      await page.tap('.lib-row[data-song="lb-b"] .lib-play');
      await page.waitFor(S('live.size === 0'), 4000);
    } finally {
      await page.cutOff(null);
    }
    check('no-signal', !!ok.made && !!ok.added && !!ok.played, `with no signal: a playlist is made ${!!ok.made}, a song is added to it ${!!ok.added}, and a song plays ${!!ok.played}`);
  }

  if (want('phone-sleeps')) {
    /* the phone locked while a song plays from Library: it stops, and nothing starts again when the phone wakes */
    await libSide('songs');
    const n = await page.eval(S('starts.length'));
    await page.tap('.lib-row[data-song="lb-b"] .lib-play');
    await page.waitFor(S(`starts.length > ${n}`), 8000);
    const show = await env.hide();
    await page.waitFor(`document.visibilityState === 'hidden'`, 2000);
    const quiet = await page.waitFor(S('live.size === 0'), 4000);
    await sleep(800);
    await show();
    await page.waitFor(`document.visibilityState === 'visible'`, 2000);
    await sleep(800);
    const after = (await page.eval(S('starts.length'))) - n;
    const marked = await page.eval(`document.querySelectorAll('.lib-row[data-playing="true"]').length`);
    const list = (await songIds()).length;
    /* and it plays again when asked */
    await page.tap('.lib-row[data-song="lb-b"] .lib-play');
    const again = await page.waitFor(S(`starts.length > ${n + 1}`), 8000);
    await page.tap('.lib-row[data-song="lb-b"] .lib-play');
    await page.waitFor(S('live.size === 0'), 4000);
    check('phone-sleeps', quiet && after === 1 && marked === 0 && list === 4 && again, `the phone locked mid-song: the sound stops ${quiet}; awake again, nothing starts by itself (${after} start in all), no row says playing (${marked}), the list is there (${list}); play works again ${again}`);
  }

  if (want('pages-360', 'pages-words')) {
    const out = [], stray = [];
    await setList(ITEMS);
    const views = [
      ['/sing', '#sing-recent .lib-row', null],
      ['/library', '#library-songs .lib-row', async () => { await openSongMenu('lb-b'); }],
      ['/library', '#library-songs .lib-row', async () => { await openSongMenu('lb-b'); await page.tap('.lib-row[data-song="lb-b"] .song-playlist'); }],
      ['/library', '#library-songs .lib-row', async () => { await openSongMenu('lb-b'); await page.tap('.lib-row[data-song="lb-b"] .song-rename-go'); }],
      ['/library/takes', '.folder', null],
      ['/library/takes/free', '.take-row', async () => { await page.tap('.take-row .take-more'); }],
      ['/library/takes/free', '.take-row', async () => { await page.tap('.take-row .take-more'); await page.tap('.take-row .take-playlist'); }],
      ['/library', '#library', async () => { await page.tap('#library-switch-playlists'); await sleep(200); await page.tap(`.lib-row[data-playlist="${playlistId}"] .lib-more`); }],
      ['/library', '#library', async () => { await page.tap('#library-switch-playlists'); await sleep(200); await page.tap('#library-add'); }],
      ['/library/playlist/' + playlistId, '#playlist-items .lib-row', null],
      ['/library/playlist/pl-none', '#no-playlist', null],
    ];
    for (const [w, h] of [[390, 844], [360, 740]]) {
      await page.c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      let i = 0;
      for (const [hash, ready, open] of views) {
        await go(hash, `!!document.querySelector(${JSON.stringify(ready)})`);
        await sleep(300);
        if (open) await open();
        await sleep(250);
        const r = await page.eval(`(() => { const small = [...document.querySelectorAll('main button, main input')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.height < 44 || b.width < 44); });
          return { scroll: document.documentElement.scrollWidth > innerWidth, small: small.map((e) => e.id || e.className || e.textContent).slice(0, 4) }; })()`);
        out.push({ w, hash: hash + (open ? ' (view ' + ++i + ')' : ''), ...r });
        if (w === 390) stray.push(...(await strayWords(page)).map((l) => hash + ': ' + l));
        /* RP_SHOTS=folder keeps a picture of each view, to look them over */
        if (w === 390 && process.env.RP_SHOTS) {
          const shot = await page.c.send('Page.captureScreenshot', { format: 'png' });
          writeFileSync(join(process.env.RP_SHOTS, String(out.length).padStart(2, '0') + hash.replace(/\//g, '_') + '.png'), Buffer.from(shot.data, 'base64'));
        }
      }
      await page.eval(`sessionStorage.removeItem('rp.library.side')`);
    }
    const bad = out.filter((o) => o.scroll || o.small.length);
    if (want('pages-360')) check('pages-360', bad.length === 0, bad.length ? bad.map((o) => `${o.hash} at ${o.w}: ${o.scroll ? 'scrolls sideways' : 'fits'}${o.small.length ? ', small: ' + o.small.join(', ') : ''}`).join('; ')
      : `Sing, Library's three sides (menus, the name box and the playlist picker open) and a playlist fit at 390 and 360 wide, every button at least 44 high and wide (${out.length} views)`);
    if (want('pages-words')) check('pages-words', stray.length === 0, stray.length ? 'words not from the copy: ' + [...new Set(stray)].join(' | ') : 'every word on Sing, Library and a playlist (menus open) is from the copy');
  }

  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (want(name) && !said.has(name)) check(name, false, why);
} finally {
  await page.cutOff(null).catch(() => null);
  await env.close();
  server.close();
}
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} checks FAILED` : `all ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
