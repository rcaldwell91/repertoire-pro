/* Robert, 2 Dec: every volume slider shows 100% at its top, not 200%, and
   nothing else changes: "what the singer hears at every slider position
   must be exactly what it is today". This proves it.

   On each screen with a volume slider, with its sound playing, each slider
   is moved through its places, and at every place the check reads the
   volume each sound is actually sent at (the gain the app sets on it, read
   from the sound itself) and the number shown beside the slider.
     VOLUME_OUT=file  APP_DIR=<the build of 1 Dec, c7756c5>  node tests/volume.test.mjs
   writes the 1 Dec build's readings (tests/volume-before.json is that
   file, made from c7756c5); without VOLUME_OUT, the build under test is
   held to it: the same volume at every place, to a millionth (a change of
   volume glides for a moment; each reading waits until it has arrived),
   and the number shown its place along the slider, 100% at its top.
   Also: a Hear yourself volume kept on the phone from before is the same
   setting, shown and heard the same.

   Real voices only: the song is the separator's real output for one song
   (RP_SPLIT); the takes are that singer's voice. Nothing is signed in and
   nothing goes online. Prints one line per check; exits 1 if any fails.
   ONLY=name,name runs some. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
/* Build 21: once a take is sung, Save takes Start's place until the take is kept or thrown away (Robert, 19 Dec),
   so starting again after a stop first throws the waiting take away, as a singer would with Try again */
const startSong = async () => { if (await page.eval(`!!document.querySelector('#take-again')`)) await page.tap('#take-again'); await page.tap('#song-play'); };

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const OUT = process.env.VOLUME_OUT || '';
const BEFORE = join(WEB, 'tests', 'volume-before.json');
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...names) => !ONLY.length || names.some((n) => ONLY.includes(n));
const PREFIX = process.env.RP_SPLIT || '';
const PARTS = ['voice', 'music', 'voice30', 'music30'];
if (!PARTS.every((p) => existsSync(`${PREFIX}-${p}.mp3`))) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song (PREFIX-voice.mp3 and so on), kept outside the repo');
  process.exit(1);
}
if (!OUT && !existsSync(BEFORE)) {
  console.log('FAIL setup: tests/volume-before.json, the readings of the 1 Dec build, is missing');
  process.exit(1);
}

const ALL = ['vol-song', 'vol-take', 'vol-line', 'vol-speak', 'vol-free-over', 'vol-free-hear', 'vol-train-hear', 'vol-kept', 'no-page-errors'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

/* the places each slider is set to: every end, the middle and either side of it */
const TOP200 = [0, 1, 2, 25, 49, 50, 51, 99, 100, 101, 150, 199, 200];
const TOP100 = [0, 1, 25, 49, 50, 51, 70, 99, 100];

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: `${PREFIX}-voice30.mp3`, allowMic: true });
const { page } = env;
await page.addInitScript(PROBE);
const ID = 'volume-test-song';
const TITLE = 'Volume test song';
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  return page.waitFor(ready, ms);
};
const slide = (sel, v) => page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}); r.focus();
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(r, ${v});
  r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
const shownOf = (sel) => page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}); const l = r.closest('label'); return { max: +r.max, value: +r.value, shown: l.lastElementChild.textContent, valuetext: r.getAttribute('aria-valuetext') }; })()`);
/** the long sounds playing, each at the volume it is sent at */
const gainsNow = () => page.eval(`window.__probe.playing().filter((p) => p.seconds > 1).map((p) => p.gain)`);
const monitorNow = () => page.eval(`window.__probe.monitorNow()`);

/** each place along a slider: what is shown and what is sent */
async function sweep(sel, places, read) {
  const out = [];
  for (const v of places) {
    await slide(sel, v);
    /* a change of volume glides for a moment: read once it has stopped moving */
    await sleep(300);
    let last = await read();
    for (let i = 0; i < 20; i++) {
      await sleep(150);
      const now = await read();
      if (JSON.stringify(now) === JSON.stringify(last)) break;
      last = now;
    }
    out.push({ v, ...(await shownOf(sel)), sent: last });
  }
  return out;
}

const readings = {};
const before = OUT ? null : JSON.parse(readFileSync(BEFORE, 'utf8'));
const same = (a, b) => Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= 1e-6)
  : typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 1e-6;
/** a sweep held to the 1 Dec build's: the same volume at every place, and the place shown as a share of the slider */
function judge(name, key, rows, label) {
  readings[key] = rows;
  if (OUT) {
    check(name, rows.length > 0 && rows.every((r) => r.sent != null && (!Array.isArray(r.sent) || r.sent.length)), `${label}: read at ${rows.length} places (the 1 Dec build)`);
    return;
  }
  const old = before[key] ?? [];
  const bad = rows.filter((r, i) => !old[i] || old[i].v !== r.v || !same(r.sent, old[i].sent));
  const wrongShown = rows.filter((r) => r.shown !== fill(copy.song.percent, { n: Math.round((100 * r.v) / r.max) }) || r.valuetext !== r.shown);
  const top = rows[rows.length - 1], mid = rows.find((r) => r.v === r.max / 2);
  const f = (x) => (Array.isArray(x) ? x.map((g) => g.toFixed(3)).join('/') : x.toFixed(3));
  check(name, rows.length === old.length && rows.length > 0 && !bad.length && !wrongShown.length && top.shown === '100%',
    `${label}: at all ${rows.length} places the same volume as on 1 Dec ${bad.length ? `(not at ${bad.map((r) => r.v).join(', ')})` : ''}; ` +
    `shown ${rows.map((r) => r.shown).join(' ')} (was ${old.map((r) => r.shown).join(' ')}); ` +
    `half way ${mid ? `${mid.shown} sends ${f(mid.sent)}` : '-'}, the top ${top.shown} sends ${f(top.sent)}` +
    (wrongShown.length ? `; shown wrong at ${wrongShown.map((r) => r.v).join(', ')}` : ''));
}

/** a short recording of the singer, as a wav Blob in the page */
async function seedTakes() {
  const b64 = readFileSync(`${PREFIX}-voice30.mp3`).toString('base64');
  await page.eval(`(async () => {
    const mp3 = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' });
    const ctx = new OfflineAudioContext(1, 48000 * 8, 48000);
    const buf = await ctx.decodeAudioData(await mp3.arrayBuffer());
    const n = 48000 * 8, x = buf.getChannelData(0).subarray(48000 * 20, 48000 * 20 + n);
    const dv = new DataView(new ArrayBuffer(44 + n * 2));
    const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, 48000, true); dv.setUint32(28, 96000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i] || 0)) * 32767, true);
    const wav = new Blob([dv.buffer], { type: 'audio/wav' });
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
    const line = { t: Float32Array.from({ length: 160 }, (_, i) => 20 + i * 0.05), m: Float32Array.from({ length: 160 }, () => 60) };
    const base = { created: Date.now(), audio: wav, seconds: 8, line, anyOctave: false, rightPct: null, sendTo: [], sent: [], owner: (() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return k ? JSON.parse(localStorage.getItem(k)).user.id : undefined; })() };
    await new Promise((ok) => { const t = db.transaction('takes', 'readwrite');
      t.objectStore('takes').put({ ...base, id: 'vol-song-take', songId: ${JSON.stringify(ID)}, songTitle: ${JSON.stringify(TITLE)}, songAt: 20 });
      t.objectStore('takes').put({ ...base, id: 'vol-free-take', songId: 'free', songTitle: 'Volume test take', songAt: 0,
        line: { t: Float32Array.from({ length: 160 }, (_, i) => i * 0.05), m: line.m }, free: true });
      t.oncomplete = ok; });
    db.close();
  })()`);
}

try {
  /* the phone: Hear yourself as it was kept before (70, on), the split song, two takes */
  await go('/sing', `!!document.querySelector('#door-learn')`);
  await page.eval(`localStorage.setItem('rp.monitor.vol', '70'); localStorage.setItem('rp.monitor.on', '1')`);
  await page.eval(`window.__parts = {}`);
  for (const p of PARTS) {
    const b64 = readFileSync(`${PREFIX}-${p}.mp3`).toString('base64');
    await page.eval(`window.__parts[${JSON.stringify(p)}] = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })`);
  }
  await page.eval(`(async () => {
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
      q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
    const P = window.__parts;
    const secs = await new Promise((ok) => { const a = new Audio(URL.createObjectURL(P.voice)); a.onloadedmetadata = () => ok(a.duration); });
    const song = { id: ${JSON.stringify(ID)}, title: ${JSON.stringify(TITLE)}, created: Date.now(), fileName: 'test.mp3', file: P.voice, seconds: secs,
      state: 'ready', voice: P.voice, music: P.music, voice30: P.voice30, music30: P.music30 };
    await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'); t.objectStore('songs').put(song); t.oncomplete = ok; });
    db.close();
    delete window.__parts;
  })()`);
  await seedTakes();

  /* ---------------- Learn a song ---------------- */
  const openSong = () => go('/sing/learn/song/' + ID, `!!document.querySelector('#song-play')`);
  if (want('vol-song', 'vol-kept')) {
    await openSong();
    await page.waitFor(`!document.querySelector('#song-reading')`, 120000);
    if (want('vol-kept')) {
      const k = await shownOf('#monitor-volume');
      const on = await page.eval(`document.querySelector('#hear-yourself').checked`);
      await startSong();
      await page.waitFor(`window.__probe.playing().filter((p) => p.seconds > 1).length >= 2`, 15000);
      await sleep(400);
      const m = await monitorNow();
      readings.kept = [{ v: k.value, ...k, sent: m }];
      const old = before?.kept?.[0];
      check('vol-kept', OUT ? k.value === 70 && on : k.value === 70 && on && k.shown === '70%' && same(m, old?.sent),
        `Hear yourself kept on the phone before as 70, on: the slider at ${k.value}, shown "${k.shown}", on ${on}; heard at ${m.toFixed(3)}${old ? ` (1 Dec: ${old.sent.toFixed(3)}, shown "${old.shown}")` : ''}`);
      await startSong();
      await sleep(400);
    }
    if (want('vol-song')) {
      await startSong();
      await page.waitFor(`window.__probe.playing().filter((p) => p.seconds > 1).length >= 2`, 15000);
      await sleep(400);
      judge('vol-song', 'song-voice', await sweep('#voice-volume', TOP200, gainsNow), 'Learn a song, Voice');
      await slide('#voice-volume', 100);
      judge('vol-song', 'song-music', await sweep('#music-volume', TOP200, gainsNow), 'Learn a song, Music');
      await slide('#music-volume', 100);
      judge('vol-song', 'song-hear', await sweep('#monitor-volume', TOP100, monitorNow), 'Learn a song, Hear yourself volume');
      await slide('#monitor-volume', 70);
      await startSong();
      await sleep(400);
    }
  }
  if (want('vol-take')) {
    await openSong();
    await page.waitFor(`(() => { const b = document.querySelector('.take-row[data-take="vol-song-take"] .take-hear'); return !!b && !b.disabled; })()`, 15000);
    await page.tap('.take-row[data-take="vol-song-take"] .take-hear');
    await page.waitFor(`!!document.querySelector('#take-volume') && window.__probe.playing().filter((p) => p.seconds > 1).length >= 3`, 15000);
    await sleep(400);
    judge('vol-take', 'song-take', await sweep('#take-volume', TOP100, gainsNow), 'Learn a song, Your take');
    await page.tap('.take-row[data-take="vol-song-take"] .take-hear');
    await sleep(400);
  }

  /* ---------------- Practise a line, and Speak it, then sing it ---------------- */
  if (want('vol-line')) {
    await go('/sing/learn/song/' + ID + '/line', `!!document.querySelector('#line-sing')`, 120000);
    /* a stretch long enough to sweep two sliders while it plays (kept for Speak it, then sing it too) */
    for (let i = 0; i < 5; i++) if (await page.eval(`!!document.querySelector('#line-longer') && !document.querySelector('#line-longer').disabled`)) await page.tap('#line-longer');
    await page.tap('#line-sing');
    await page.waitFor(`window.__probe.playing().filter((p) => p.seconds > 1).length >= 2`, 20000);
    await sleep(400);
    judge('vol-line', 'line-voice', await sweep('#voice-volume', TOP200, gainsNow), 'Practise a line, Voice');
    await slide('#voice-volume', 100);
    judge('vol-line', 'line-music', await sweep('#music-volume', TOP200, gainsNow), 'Practise a line, Music');
    await page.tap('#line-sing');
    await sleep(400);
  }
  if (want('vol-speak')) {
    await go('/sing/learn/song/' + ID + '/speak', `!!document.querySelector('#speak-record')`, 120000);
    for (let i = 0; i < 5; i++) if (await page.eval(`!!document.querySelector('#line-longer') && !document.querySelector('#line-longer').disabled`)) await page.tap('#line-longer');
    await page.tap('#speak-record');
    await page.waitFor(`window.__probe.playing().filter((p) => p.seconds > 1).length >= 2`, 20000);
    await sleep(400);
    judge('vol-speak', 'speak-voice', await sweep('#voice-volume', TOP200, gainsNow), 'Speak it, then sing it, Voice');
    await slide('#voice-volume', 100);
    judge('vol-speak', 'speak-music', await sweep('#music-volume', TOP200, gainsNow), 'Speak it, then sing it, Music');
    await page.tap('#speak-record').catch(() => {});
    await sleep(600);
  }

  /* ---------------- Free sing ---------------- */
  const openFree = () => go('/sing/free', `!!document.querySelector('#free-start')`);
  if (want('vol-free-over')) {
    await openFree();
    await page.tap('#free-open-takes');
    await page.waitFor(`(() => { const b = document.querySelector('.take-row[data-take="vol-free-take"] .take-sing-over'); return !!b && !b.disabled; })()`, 10000);
    await page.tap('.take-row[data-take="vol-free-take"] .take-sing-over');
    await page.waitFor(`!!document.querySelector('#free-over')`, 5000);
    await page.tap('#free-start');
    await page.waitFor(`window.__probe.playing().filter((p) => p.seconds > 1).length >= 1`, 15000);
    await page.tap('#free-open-sound');
    await sleep(400);
    judge('vol-free-over', 'free-over', await sweep('#over-volume', TOP200, gainsNow), 'Free sing, Take volume (singing over a take)');
    await page.tap('#free-start');
    await sleep(400);
  }
  if (want('vol-free-hear')) {
    await openFree();
    await page.tap('#free-start');
    await page.waitFor(`window.__probe.micLive() === 1`, 10000);
    await page.tap('#free-open-sound');
    await sleep(400);
    judge('vol-free-hear', 'free-hear', await sweep('#monitor-volume', TOP100, monitorNow), 'Free sing, Hear yourself volume');
    await slide('#monitor-volume', 70);
    await page.tap('#free-start');
    await sleep(400);
  }

  /* ---------------- Train: the sound panel ---------------- */
  if (want('vol-train-hear')) {
    await go('/train/ex/mum', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await page.waitFor(`window.__probe.micLive() === 1 && !!document.querySelector('#ex-gear-run')`, 15000);
    await page.tap('#ex-gear-run');
    await page.waitFor(`!!document.querySelector('#monitor-volume')`, 5000);
    /* Train plays you back once the notes begin (after the count-in and the lead note) */
    await page.waitFor(`window.__probe.monitorNow() > 0`, 15000);
    await sleep(400);
    judge('vol-train-hear', 'train-hear', await sweep('#monitor-volume', TOP100, monitorNow), 'Train (Mum), Hear yourself volume');
    await slide('#monitor-volume', 70);
  }

  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (want(name) && !said.has(name)) check(name, false, why);
} finally {
  if (OUT) writeFileSync(OUT, JSON.stringify(readings, null, 1));
  await env.close();
  server.close();
}
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} checks failed` : `all ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
