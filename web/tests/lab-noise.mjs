/* Big build 6, Part 9: what the app does with a take sung in a room with
   other sound, measured on the built app with real recordings only:
   a real sung voice moved onto each note (RP_SPLIT's separated voice), and
   the same song's real backing music (RP_SPLIT-music30.mp3) played into the
   mic with it, as music from another speaker would be:
   - the voice alone;
   - the voice with the music at the same loudness, and at half;
   - the music alone, nobody singing.
   Prints what the result says each time. It measures and reports; it
   doesn't pass or fail the build. */
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { launch, sleep } from './chrome.mjs';
import { ANDROID, MIRROR, PROBE, serve } from './harness.mjs';
import { pcm, singNotes, steadyNote } from './voice.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const PREFIX = process.env.RP_SPLIT || '';
const SOURCE30 = `${PREFIX}-voice30.mp3`, MUSIC30 = `${PREFIX}-music30.mp3`;
const tmp = mkdtempSync(join(tmpdir(), 'rp-noise-'));
const SILENCE = join(tmp, 'silence.wav');
spawnSync(FFMPEG, ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', '30', SILENCE]);
const STEADY = steadyNote(pcm(FFMPEG, SOURCE30));
const HOME = Math.round(STEADY.m);
const RANGE = { lo: HOME - 4, hi: HOME + 5 };
const MUSIC = pcm(FFMPEG, MUSIC30);
const rms = (x) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / Math.max(1, x.length));
const b64 = (b) => b.toString('base64');

const { server, ORIGIN, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: SILENCE, allowMic: true });
await env.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'granted', origin: ORIGIN });
const { page } = env;
await page.addInitScript(ANDROID);
await page.addInitScript(MIRROR);
await page.addInitScript(PROBE);
let loads = 0;

async function take(label, mix) {
  await page.goto(URL_APP + '?load=' + ++loads + '#/train');
  await page.waitFor(`!!document.querySelector('main h1')`, 8000);
  await page.eval(`localStorage.setItem('rp.range', ${JSON.stringify(JSON.stringify({ ...RANGE, at: '2026-11-13T00:00:00Z', by: 'test' }))}); localStorage.setItem('rp.level.mum', '2')`);
  await page.goto(URL_APP + '?load=' + ++loads + '#/train/ex/mum');
  await page.waitFor(`!!document.querySelector('#ex-start')`, 8000);
  const notes = (await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`)).map(([m, t, d]) => ({ m, t, d }));
  const wav = mix(notes);
  await page.eval(`window.__mirror.on = true; window.__mirror.atOnce = false; window.__mirror.load(${JSON.stringify(b64(wav))})`);
  await page.tap('#ex-start');
  const end = Math.max(...notes.map((n) => n.t + n.d));
  await page.waitFor(`!!document.querySelector('#ex-result')`, end * 1000 + 20000);
  await sleep(500);
  const r = await page.eval(`({ score: document.querySelector('#ex-score')?.textContent ?? null, unscored: document.querySelector('#ex-unscored')?.textContent ?? null,
    fix: document.querySelector('#ex-fix-line')?.textContent ?? null, quiet: document.querySelector('#ex-result')?.dataset.quiet ?? null })`);
  label += ` (${notes.length} notes)`;
  console.log(`${label}: ${r.score ?? r.unscored}${r.fix ? ' · fix line: ' + r.fix : ''} · notes heard in the quiet before rounds: ${r.quiet}`);
  return r;
}
/* the voice's wav (16-bit) with the music added at `gain` of the voice's loudness */
function mixed(notes, gain, voice = true) {
  const w = singNotes(FFMPEG, SOURCE30, STEADY, notes, tmp).buffer;
  const head = 44, n = (w.length - head) >> 1;
  const v = new Float32Array(n);
  for (let i = 0; i < n; i++) v[i] = w.readInt16LE(head + 2 * i) / 32768;
  const vr = rms(v.filter((x) => Math.abs(x) > 1e-4)), mr = rms(MUSIC);
  const out = Buffer.from(w);
  for (let i = 0; i < n; i++) {
    const s = (voice ? v[i] : 0) + (gain ? (MUSIC[i % MUSIC.length] * gain * vr) / mr : 0);
    out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(s * 32767))), head + 2 * i);
  }
  return out;
}

try {
  await take('voice alone, on the notes', (ns) => mixed(ns, 0));
  await take('voice on the notes + the song\'s music, half as loud', (ns) => mixed(ns, 0.5));
  await take('voice on the notes + the song\'s music, as loud', (ns) => mixed(ns, 1));
  await take('nobody singing, the song\'s music only', (ns) => mixed(ns, 1, false));
  await take('nobody singing, the song\'s music only, twice as loud', (ns) => mixed(ns, 2, false));
  await take('voice on the notes + the song\'s music, a quarter as loud', (ns) => mixed(ns, 0.25));
  await take('nobody singing, the song\'s music only, a quarter as loud', (ns) => mixed(ns, 0.25, false));
} finally {
  await env.close();
  server.close();
}
