/* One note map, the same everywhere (Robert, 16 Dec, Build 19 Part 2, a standing rule): every note map has the same
   size, zoom and position on screen, so a singer only ever judges where they are on it, never a change of look.
   Measured here, at 390 x 844 and at 360 x 740, on every screen that draws one: an exercise while it runs (a sung
   one, a held one, a jump), a step of Today's session and of the daily warm-up while it runs, Free sing (before and
   after Start), Learn a song's player, Practice a part's part, and Practice a line. Each map's top, height and half
   step spacing (its zoom) must match the exercise map (Mum, running) within a pixel. "Use it in a song" is not a
   screen of its own (docs/programs.md): a program's song step is Practice a line or Practice a part, both measured.
   Build 22 (Robert, 21 Dec, his phone at 411 by 690): also at 411 x 690 and 375 x 667; nothing sits on any map (how far
   through, the song's time bar, your note, a pass, the headphones note are in the strip under it), and no map is cut off.
   Also: Learn a song's Start sits in the bottom row where Pause sits on an exercise, on the first screen.
   APP_DIR: the build to check (default: app/). RP_SPLIT: a split song for the song screens (kept outside the repo). */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { MIRROR, PROBE, serve } from './harness.mjs';
/* Build 21: once a take is sung, Save takes Start's place until the take is kept or thrown away (Robert, 19 Dec),
   so starting again after a stop first throws the waiting take away, as a singer would with Try again */
const startSong = async () => { if (await page.eval(`!!document.querySelector('#take-again')`)) await page.tap('#take-again'); await page.tap('#song-play'); };

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
/* Build 22 (Robert, 21 Dec): his phone's Chrome shows about 411 by 690, and a short phone 375 by 667 */
const SIZES = process.env.MAP_SIZES ? process.env.MAP_SIZES.split(',').map((x) => x.split('x').map(Number)) : [[390, 844], [360, 740], [411, 690], [375, 667]];
const SHOTS = process.env.MAP_SHOTS || '';
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean).map((n) => n.replace(/^map-/, ''));
const want = (n) => !ONLY.length || ONLY.includes(n);
const results = [];
const check = (name, ok, detail) => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} - ${detail}`);
};
if (!process.env.RP_SPLIT) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song (kept outside the repo; web/docs/test-recordings.md)');
  process.exit(1);
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ allowMic: true });
const { page } = env;
await page.addInitScript(MIRROR);
await page.addInitScript(PROBE);
let loads = 0;
const BASE = `localStorage.setItem('rp.hello','1'); localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }));
  localStorage.setItem('rp.start.out', JSON.stringify({ done: true })); localStorage.setItem('rp.tour.out', '1');`;
const go = async (hash) => {
  await page.goto(URL_APP + '?m=' + ++loads + '#' + hash);
  await page.waitFor(`!!document.querySelector('main')`, 10000);
  await sleep(400);
};
/* a split song on this phone, as Learn a song keeps one */
const seedSong = async () => {
  await page.eval(`window.__parts = {}`);
  for (const p of ['voice', 'music', 'voice30', 'music30']) {
    const b64 = readFileSync(process.env.RP_SPLIT + '-' + p + '.mp3').toString('base64');
    await page.eval(`window.__parts[${JSON.stringify(p)}] = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })`);
  }
  await page.eval(`(async () => { const P = window.__parts;
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
    const secs = await new Promise((ok) => { const a = new Audio(URL.createObjectURL(P.voice)); a.onloadedmetadata = () => ok(a.duration); });
    await new Promise((ok) => { const t = db.transaction('songs', 'readwrite');
      t.objectStore('songs').put({ id: 'map-a', title: 'Map song', created: Date.now() - 3600e3, fileName: 'map-a.mp3', file: P.voice, seconds: secs,
        state: 'ready', voice: P.voice, music: P.music, voice30: P.voice30, music30: P.music30 });
      t.oncomplete = ok; }); db.close(); })()`);
};
const DAY = () => page.eval(`(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })()`);
/* the map on screen now: its top, its height, its half step spacing; and the bottom row's Start or Pause */
const MEASURE = `(() => {
  const cv = document.querySelector('#bubbles') || document.querySelector('#note-map');
  if (!cv || !cv.offsetParent) return null;
  const b = cv.getBoundingClientRect();
  /* Build 22: nothing that used to sit on the map's edges is on it now, and the map is whole above the bottom row */
  const on = [...document.querySelectorAll('#ex-dots, .playbar, #free-read, #line-pass, #song-reading-under, #song-reading, .wireless-note, #wireless-note')]
    .filter((x) => x.offsetParent && x.getBoundingClientRect().height > 0 && x.textContent.trim() !== '' || (x.id === 'ex-dots' && x.offsetParent))
    .filter((x) => { const r = x.getBoundingClientRect(); return r.bottom > b.top + 1 && r.top < b.bottom - 1 && r.right > b.left + 1 && r.left < b.right - 1; })
    .map((x) => x.id || x.className);
  const bar = document.querySelector('.sing-bar, .map-bar');
  const barTop = bar ? Math.round(bar.getBoundingClientRect().top) : innerHeight;
  const barBottom = bar ? Math.round(bar.getBoundingClientRect().bottom) : 0;
  const tabs = document.querySelector('.tabs'); const tabTop = tabs ? Math.round(tabs.getBoundingClientRect().top) : innerHeight;
  return { top: Math.round(b.top), height: Math.round(b.height), left: Math.round(b.left), width: Math.round(b.width), row: +cv.dataset.row || null, which: cv.id,
    on, cut: Math.round(b.bottom) > barTop + 1 || b.top < 0 || barBottom > tabTop + 1 || Math.round(b.bottom) > tabTop + 1 };
})()`;
const map = async (ready, ms = 20000) => {
  await page.waitFor(`(() => { const cv = document.querySelector('#bubbles') || document.querySelector('#note-map'); return !!cv && !!cv.offsetParent && +cv.dataset.row > 0 && (${ready}); })()`, ms);
  await sleep(600);
  return page.eval(MEASURE);
};
const startEx = async () => {
  await page.waitFor(`!!document.querySelector('#ex-start')`, 10000);
  await page.tap('#ex-start');
  return map(`!!document.querySelector('#ex-run')`);
};

/* the screens with a map, each reached as a person reaches it */
const SCREENS = [
  ['exercise', 'Train › Mum, running', async () => { await go('/train/ex/mum'); return startEx(); }],
  ['exercise-held', 'Train › Hold the note, running', async () => { await go('/train/ex/holdnote'); return startEx(); }],
  ['exercise-jump', 'Train › Octave leap, running', async () => { await go('/train/ex/octleap'); return startEx(); }],
  ['session-step', "Today's session › a step, running", async () => {
    const day = await DAY();
    const v = { mins: 10, feel: 'good', queue: [{ kind: 'ex', ex: 'mum', difficulty: 1, role: 'focus' }, { kind: 'ex', ex: 'liptrill', difficulty: 1, role: 'warmup' }], at: 0, takes: [], day };
    await page.eval(`localStorage.setItem('rp.coach.now.out', ${JSON.stringify(JSON.stringify(v))})`);
    await go('/home/session');
    return startEx();
  }],
  ['routine-step', 'Train › the daily warm-up › a step, running', async () => { await go('/train/routine/daily/2'); return startEx(); }],
  ['free-before', 'Sing › Free sing, before Start', async () => { await go('/sing/free'); return map('!!document.querySelector("#free-start")'); }],
  ['free-singing', 'Sing › Free sing, singing', async () => {
    await go('/sing/free');
    await page.waitFor(`!!document.querySelector('#free-start')`, 8000);
    await page.tap('#free-start');
    /* the test's tap scrolls a button to the middle first; a person's screen stays where it was */
    await page.eval(`scrollTo(0, 0)`);
    return map(`document.querySelector('#free-start')?.textContent === ${JSON.stringify('Stop')} || !!document.querySelector('#mic-line .problem')`);
  }],
  ['song', 'Sing › Learn a song › a song (the player)', async () => {
    await go('/sing/learn/song/map-a');
    return map(`!!document.querySelector('#song-play')`, 60000);
  }],
  /* every state of the song player (Build 20, Part 2, item 4): the same map, empty until there are notes */
  ...[['song-new', 'not split yet', { state: 'new' }], ['song-splitting', 'splitting', { state: 'splitting', job: { id: 'map-job', at: Date.now() } }],
    ['song-toolong', 'too long', { state: 'problem', problem: 'too-long' }], ['song-failed', 'failed', { state: 'problem', problem: 'failed' }],
    ['song-stopped', 'stopped', { state: 'problem', problem: 'stopped' }]].map(([id, how, st]) => [id, 'A song, ' + how, async () => {
    await page.eval(`(async () => { const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
      await new Promise((ok) => { const t = db.transaction('songs', 'readwrite');
        t.objectStore('songs').put({ id: 'map-s', title: 'State song', created: Date.now(), fileName: 'state.mp3', file: new Blob([new Uint8Array(4096)], { type: 'audio/mpeg' }), seconds: 200, ...${JSON.stringify(st)} });
        t.oncomplete = ok; }); db.close(); })()`);
    await go('/sing/learn/song/map-s');
    return map(`!!document.querySelector('#song-play')`, 20000);
  }]),
  ['song-playing', 'A song, playing', async () => {
    await go('/sing/learn/song/map-a');
    await page.waitFor(`!!document.querySelector('#song-play:not([disabled])')`, 60000);
    await startSong();
    await page.eval(`scrollTo(0, 0)`);
    return map(`document.querySelector('#song-play')?.textContent === 'Pause'`, 20000);
  }],
  ['song-paused', 'A song, paused', async () => {
    await go('/sing/learn/song/map-a');
    await page.waitFor(`!!document.querySelector('#song-play:not([disabled])')`, 60000);
    await startSong();
    await page.waitFor(`document.querySelector('#song-play')?.textContent === 'Pause'`, 20000);
    await sleep(1500);
    await startSong();
    await page.eval(`scrollTo(0, 0)`);
    return map(`document.querySelector('#song-play')?.textContent !== 'Pause'`, 20000);
  }],
  ['part', 'Sing › Practice a part › a part', async () => {
    await go('/sing/part/map-a');
    await page.waitFor(`!!document.querySelector('.parts-row[data-part]')`, 240000);
    await page.eval(`location.hash = '#/sing/part/map-a/p/' + document.querySelector('.parts-row[data-part]').dataset.part`);
    return map(`!!document.querySelector('#part-sing')`, 60000);
  }],
  ['line', 'A song › Practice a line', async () => {
    await go('/sing/learn/song/map-a/line');
    return map(`!!document.querySelector('#line-sing, #line-on, #line-next-step')`, 240000);
  }],
];

const seen = {};
for (const [w, h] of SIZES) {
  await page.c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
  await go('/home');
  await page.eval(`localStorage.clear(); ${BASE}`);
  await seedSong();
  for (const [id, how, reach] of SCREENS) {
    if (ONLY.length && !ONLY.includes(id) && id !== 'exercise') continue;
    let m = null;
    try {
      m = await reach();
    } catch (err) {
      m = null;
      console.log(`  ${w}x${h} ${id}: ${err.message}`);
    }
    (seen[id] ??= { how })[w + 'x' + h] = m;
    if (SHOTS && m) (await import('node:fs')).writeFileSync(join(SHOTS, `${id}-${w}x${h}.png`), Buffer.from(await page.screenshot(), 'base64'));
    /* the song player's Start: in the bottom row, where an exercise's Pause sits, and on the first screen */
    if (id === 'song' && m) seen[id]['start' + w] = await page.eval(`(() => { const s = document.querySelector('#song-play'); const t = document.querySelector('.tabs');
      if (!s) return null; const b = s.getBoundingClientRect(), tb = t ? t.getBoundingClientRect().top : innerHeight; return { top: Math.round(b.top), bottom: Math.round(b.bottom), tabs: Math.round(tb) }; })()`);
    if (id === 'exercise' && m) seen[id]['pause' + w] = await page.eval(`(() => { const s = document.querySelector('#ex-pause'); if (!s) return null; const b = s.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) }; })()`);
    await page.eval(`document.querySelector('#ex-close')?.click()`).catch(() => {});
    await sleep(200);
  }
}

/* each map against the exercise's, at each size */
const near = (a, b) => Math.abs(a - b) <= 1;
if (want('exercise-whole')) {
  const e = seen.exercise ?? {};
  const bad = SIZES.map(([w, h]) => [w + 'x' + h, e[w + 'x' + h]]).filter(([, m]) => !m || m.on?.length || m.cut);
  check('map-exercise-whole', bad.length === 0, SIZES.map(([w, h]) => { const m = e[w + 'x' + h]; return `${w}x${h}: ${m ? `top ${m.top}, ${m.height} tall, on it: ${m.on.join(', ') || 'nothing'}, cut ${m.cut}` : 'not measured'}`; }).join('; '));
}
for (const [id, s] of Object.entries(seen)) {
  if (id === 'exercise') continue;
  if (!want(id)) continue;
  const bad = [], said = [];
  for (const [w, h] of SIZES) {
    const k = w + 'x' + h, m = s[k], e = seen.exercise[k];
    if (!e) { bad.push(`${k}: the exercise map was not measured`); continue; }
    if (!m) { bad.push(`${k}: no map`); continue; }
    said.push(`${k} top ${m.top} (exercise ${e.top}), height ${m.height} (${e.height}), width ${m.width} (${e.width}), ${m.row} px a half step (${e.row})`);
    if (!near(m.top, e.top)) bad.push(`${k} starts at ${m.top}, the exercise's at ${e.top}`);
    if (!near(m.height, e.height)) bad.push(`${k} is ${m.height} tall, the exercise's ${e.height}`);
    if (m.row !== e.row) bad.push(`${k} zoom ${m.row} px a half step, the exercise's ${e.row}`);
    if (!near(m.left, e.left) || !near(m.width, e.width)) bad.push(`${k} is ${m.width} wide from ${m.left}, the exercise's ${e.width} from ${e.left}`);
    if (m.on?.length) bad.push(`${k} has ${m.on.join(', ')} on the map`);
    if (m.cut) bad.push(`${k} is cut off (under the bottom row or off the top)`);
  }
  check('map-' + id, bad.length === 0, `${s.how}: ${said.join('; ')}${bad.length ? ' | DIFFERS: ' + bad.join('; ') : ''}`);
}
if (want('song-start')) {
  const s = seen.song ?? {}, e = seen.exercise ?? {};
  const rows = SIZES.map(([w]) => ({ w, st: s['start' + w], pz: e['pause' + w] }));
  const ok = rows.every((r) => r.st && r.pz && near(r.st.top, r.pz.top) && r.st.bottom <= r.st.tabs);
  check('song-start', ok, rows.map((r) => `${r.w} wide: Start ${r.st ? r.st.top + ' to ' + r.st.bottom + ' (tab bar at ' + r.st.tabs + ')' : 'not found'}, an exercise's Pause ${r.pz ? r.pz.top + ' to ' + r.pz.bottom : 'not found'}`).join('; '));
}

await env.close();
server.close();
const bad = results.filter((r) => !r.ok);
console.log(bad.length ? `${bad.length} checks FAILED` : `all ${results.length} checks passed`);
process.exit(bad.length ? 1 : 0);
