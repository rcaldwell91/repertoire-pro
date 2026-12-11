/* Robert, 3 Dec, Part 8: Practise a part of a song, in a real Chrome with
   the sign-in service cut off (the cut proved). The song is the separator's
   real output for one song (RP_SPLIT), kept on the phone as a split song.
   - Sing has its own door to it; Learn a song is not changed.
   - The part loops between its start and end until stopped.
   - Slowed: the part is made at that speed (it lasts longer) and loops; it is
     not played faster or slower (that would move the pitch). The pitch held
     is proved on a real voice in tests/part-sound.test.mjs.
   - Another key: said on screen; the part keeps its length.
   - The whole song plays start to finish.
   - Lyrics typed by the singer are kept, marked as theirs, and nothing is
     fetched for them.
   Prints one line per check; exits 1 if any fails. */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { SUPABASE_URL } from '../src/data/config.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const PREFIX = process.env.RP_SPLIT || '';
const PARTS = ['voice', 'music', 'voice30', 'music30'];
if (!PARTS.every((p) => existsSync(`${PREFIX}-${p}.mp3`))) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song');
  process.exit(1);
}
const ALL = ['offline-proved', 'part-door', 'part-first', 'part-loop', 'part-slow', 'part-key', 'part-whole', 'part-lyrics', 'part-no-fetch'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: `${PREFIX}-voice30.mp3`, allowMic: true });
const { page } = env;
const ID = 'part-test-song';
const TITLE = 'Part test song';
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const setRange = (sel, v) => page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)});
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(r, ${v});
  r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); })()`);
const long = () => page.eval(`window.__probe.starts.filter((s) => s.seconds > 1)`);

try {
  await page.cutOff('*supabase.co*');
  await page.addInitScript(PROBE);
  await go('/sing', `!!document.querySelector('h1')`);
  const reached = await page.eval(`fetch(${JSON.stringify(SUPABASE_URL)} + '/auth/v1/health').then(() => true, () => false)`);
  check('offline-proved', reached === false);
  if (reached) throw new Error('not offline');

  /* the split song on the phone */
  await page.eval(`window.__parts = {}`);
  for (const p of PARTS) {
    const b64 = readFileSync(`${PREFIX}-${p}.mp3`).toString('base64');
    await page.eval(`window.__parts[${JSON.stringify(p)}] = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' })`);
  }
  const total = await page.eval(`(async () => {
    const P = window.__parts;
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
      q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
    const secs = await new Promise((ok) => { const a = new Audio(URL.createObjectURL(P.voice)); a.onloadedmetadata = () => ok(a.duration); });
    await new Promise((ok) => { const t = db.transaction(['songs'], 'readwrite');
      t.objectStore('songs').put({ id: ${JSON.stringify(ID)}, title: ${JSON.stringify(TITLE)}, created: Date.now(), fileName: 'test.mp3', file: P.voice, seconds: secs,
        state: 'ready', voice: P.voice, music: P.music, voice30: P.voice30, music30: P.music30 });
      t.oncomplete = ok; });
    db.close(); return secs; })()`);

  await go('/sing', `!!document.querySelector('#door-part')`);
  await page.tap('#door-part');
  const listed = await page.waitFor(`[...document.querySelectorAll('.part-song')].some((b) => b.textContent === ${JSON.stringify(TITLE)})`, 8000);
  check('part-door', listed);
  await page.eval(`[...document.querySelectorAll('.part-song')].find((b) => b.textContent === ${JSON.stringify(TITLE)}).click()`);
  await page.waitFor(`!!document.querySelector('#part-play')`, 10000);
  check('part-first', (await text('#part-edges')) === fill(copy.part.edges, { from: '0:00', to: '0:10' }), await text('#part-edges'));

  /* 0:30 to 0:40, looped */
  await setRange('#part-end', 40);
  await setRange('#part-start', 30);
  await page.tap('#part-play');
  await page.waitFor(`window.__probe.starts.filter((s) => s.seconds > 1).length >= 2`, 10000);
  let s = await long();
  check('part-loop', s.length === 2 && s.every((x) => x.loop && Math.abs(x.loopStart - 30) < 0.01 && Math.abs(x.loopEnd - 40) < 0.01 && x.rate === 1 && Math.abs(x.offset - 30) < 0.05),
    JSON.stringify(s.map((x) => ({ loop: x.loop, from: x.loopStart, to: x.loopEnd, offset: x.offset, rate: x.rate }))));
  await page.tap('#part-play');
  await sleep(300);

  /* half speed: the part is made 20 s long and loops; never played at another rate */
  await page.eval(`window.__probe.starts.length = 0`);
  await page.tap('#speed-50');
  const readyHalf = await page.waitFor(`!document.querySelector('#part-play').disabled`, 60000);
  await page.tap('#part-play');
  const made = await page.waitFor(`window.__probe.starts.filter((s) => s.seconds > 1).length >= 2`, 60000);
  s = await long();
  if (!readyHalf) console.log('screen: ' + (await page.eval(`document.querySelector('main').textContent.slice(0, 600)`)));
  check('part-slow', readyHalf && made && s.length === 2 && s.every((x) => x.loop && Math.abs(x.seconds - 20) < 0.1 && Math.abs(x.loopEnd - x.seconds) < 0.05 && x.rate === 1),
    JSON.stringify(s.map((x) => ({ seconds: +x.seconds.toFixed(2), loopEnd: +x.loopEnd.toFixed(2), rate: x.rate }))));
  await page.tap('#part-play');
  await sleep(300);

  /* two up, at full speed: said on screen; the part keeps its 10 s */
  await page.eval(`window.__probe.starts.length = 0`);
  await page.tap('#speed-100');
  await page.tap('#key-up');
  await page.tap('#key-up');
  const said = await text('#key-now');
  await page.waitFor(`!document.querySelector('#part-play').disabled`, 60000);
  await page.tap('#part-play');
  const madeKey = await page.waitFor(`window.__probe.starts.filter((s) => s.seconds > 1).length >= 2`, 60000);
  s = await long();
  check('part-key', said === fill(copy.part.keyUp, { n: 2 }) && madeKey && s.every((x) => Math.abs(x.seconds - 10) < 0.1 && x.rate === 1),
    `"${said}"; ${JSON.stringify(s.map((x) => ({ seconds: +x.seconds.toFixed(2), rate: x.rate })))}`);
  await page.tap('#part-play');
  await sleep(300);

  /* the whole song, start to finish, as it is */
  await page.eval(`window.__probe.starts.length = 0`);
  await page.tap('#part-whole');
  await page.waitFor(`window.__probe.starts.filter((s) => s.seconds > 1).length >= 2`, 10000);
  s = await long();
  check('part-whole', s.length === 2 && s.every((x) => !x.loop && x.offset < 0.05 && Math.abs(x.seconds - total) < 1 && x.rate === 1),
    `${JSON.stringify(s.map((x) => ({ loop: x.loop, offset: x.offset, seconds: +x.seconds.toFixed(1) })))} of ${total.toFixed(1)} s`);
  await page.tap('#part-whole');

  /* the singer's own lyrics */
  const before = await page.eval(`window.__probe.net.length`);
  await page.tap('#part-lyrics');
  await page.type('First line of my words\nSecond line');
  await go('/sing/part/' + ID, `!!document.querySelector('#part-lyrics')`);
  const kept = await page.eval(`({ shown: document.querySelector('#part-lyrics').value, yours: document.querySelector('#part-lyrics-yours')?.textContent,
    stored: JSON.parse(localStorage.getItem('rp.lyrics.${ID}') || 'null') })`);
  check('part-lyrics', kept.shown === 'First line of my words\nSecond line' && kept.yours === undefined /* moved to Help (Build 14) */ && kept.stored?.by === 'singer', JSON.stringify(kept));
  const net = await page.eval(`window.__probe.net.slice(${before}).filter((u) => !u.startsWith(location.origin) && !u.startsWith('blob:') && !u.startsWith('data:'))`);
  check('part-no-fetch', net.length === 0, net.join(' '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (!said.has(name)) check(name, false, why);
} finally {
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
