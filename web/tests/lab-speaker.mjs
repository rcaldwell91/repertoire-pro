/* Big build 7, Part 3: a singer with no headphones. The app's own sound
   (its real piano, as the app plays it) is fed back into the mic the way a
   phone's speaker leaks into its own mic: delayed by the speaker's lag,
   with a room's echo, at several loudnesses against the voice. The voice is
   a real sung voice (RP_SPLIT's separated voice) moved onto each note of
   Mum at Intermediate, three rounds. For each: the score, or "Too noisy",
   and the notes heard in the quiet before each round (core/noisy).
   It measures and reports; it doesn't pass or fail the build.
   The room's echo is a decaying-noise echo (no real room was recorded):
   LEAK_RT seconds to die away, 0.5 by default. */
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
const SOURCE30 = `${PREFIX}-voice30.mp3`;
const EX = process.env.EX || 'mum', LEVEL = process.env.LEVEL || '2';
const GAINS = (process.env.GAINS || '0,0.05,0.15,0.5,1.5').split(',').map(Number);
const RTS = (process.env.LEAK_RT || '0.5').split(',').map(Number);
const tmp = mkdtempSync(join(tmpdir(), 'rp-speaker-'));
const SILENCE = join(tmp, 'silence.wav');
spawnSync(FFMPEG, ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', '30', SILENCE]);
const STEADY = steadyNote(pcm(FFMPEG, SOURCE30));
const HOME = Math.round(STEADY.m);
const RANGE = { lo: HOME - 4, hi: HOME + 5 };

/* the speaker's leak into the mic: everything the app sends to its output, also sent (delayed, with a room) into the mic stream */
export const LEAK = `(() => {
  const L = window.__leak = { gain: 0, rt: 0.5, delay: 0.15, outs: [], inNode: null, sum: 0, n: 0 };
  const connect = AudioNode.prototype.connect;
  const ir = (ctx, rt) => {
    const n = Math.round(ctx.sampleRate * rt * 1.5), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < n; i++) { seed = (seed * 16807) % 2147483647; d[i] = ((seed / 2147483647) * 2 - 1) * Math.pow(10, (-3 * i) / (ctx.sampleRate * rt)); }
    return b;
  };
  L.attach = () => {
    const M = window.__mirror;
    if (!M || !M.dest || !M.ctx || L.inNode) return !!L.inNode;
    const ctx = M.ctx;
    const g = ctx.createGain(); g.gain.value = L.gain;
    const d = ctx.createDelay(1); d.delayTime.value = L.delay;
    const conv = ctx.createConvolver(); conv.buffer = ir(ctx, L.rt);
    const wet = ctx.createGain(); wet.gain.value = 0.5;
    const sum = ctx.createGain();
    const an = ctx.createAnalyser(); an.fftSize = 2048;
    connect.call(g, d); connect.call(d, sum); connect.call(d, conv); connect.call(conv, wet); connect.call(wet, sum);
    connect.call(sum, M.dest); connect.call(sum, an);
    L.inNode = g;
    for (const o of L.outs) if (o.context === ctx) try { connect.call(o, g); } catch {}
    const buf = new Float32Array(2048);
    L.timer = setInterval(() => { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const r = Math.sqrt(s / buf.length); if (r > 1e-3) { L.sum += r * r; L.n++; } }, 40);
    return true;
  };
  AudioNode.prototype.connect = function (target, ...rest) {
    const r = connect.call(this, target, ...rest);
    if (typeof AudioDestinationNode !== 'undefined' && target instanceof AudioDestinationNode && this !== L.inNode) {
      L.outs.push(this);
      if (L.inNode && this.context === L.inNode.context) try { connect.call(this, L.inNode); } catch {}
    }
    return r;
  };
})()`;

if (process.argv[1] && process.argv[1].endsWith('lab-speaker.mjs')) {
  const { server, ORIGIN, URL_APP } = await serve(REPO, APP);
  const env = await launch({ mic: SILENCE, allowMic: true });
  await env.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'granted', origin: ORIGIN });
  const { page } = env;
  await page.addInitScript(ANDROID);
  await page.addInitScript(MIRROR);
  await page.addInitScript(LEAK);
  await page.addInitScript(PROBE);
  let loads = 0;
  const rms = (x) => Math.sqrt(x.reduce((a, v) => a + v * v, 0) / Math.max(1, x.length));
  try {
    for (const rt of RTS) for (const gain of GAINS) {
      await page.goto(URL_APP + '?load=' + ++loads + '#/train');
      await page.waitFor(`!!document.querySelector('main h1')`, 8000);
      await page.eval(`localStorage.setItem('rp.range', ${JSON.stringify(JSON.stringify({ ...RANGE, at: '2026-11-13T00:00:00Z', by: 'test' }))}); localStorage.setItem('rp.level.${EX}', '${LEVEL}')`);
      await page.goto(URL_APP + '?load=' + ++loads + '#/train/ex/' + EX);
      await page.waitFor(`!!document.querySelector('#ex-start')`, 8000);
      const notes = (await page.eval(`JSON.parse(document.querySelector('#ex-start').dataset.round)`)).map(([m, t, d]) => ({ m, t, d }));
      const w = singNotes(FFMPEG, SOURCE30, STEADY, notes, tmp).buffer;
      const n = (w.length - 44) >> 1, v = new Float32Array(n);
      for (let i = 0; i < n; i++) v[i] = w.readInt16LE(44 + 2 * i) / 32768;
      const voiceRms = rms(v.filter((x) => Math.abs(x) > 1e-3));
      await page.eval(`window.__leak.gain = ${gain}; window.__leak.rt = ${rt}; window.__mirror.on = true; window.__mirror.atOnce = false; window.__mirror.load(${JSON.stringify(w.toString('base64'))})`);
      await page.tap('#ex-start');
      if (gain > 0) await page.waitFor(`window.__leak.attach()`, 8000);
      const end = Math.max(...notes.map((x) => x.t + x.d));
      await page.waitFor(`!!document.querySelector('#ex-result')`, end * 1000 + 20000);
      await sleep(500);
      const r = await page.eval(`({ score: document.querySelector('#ex-score')?.textContent ?? null, unscored: document.querySelector('#ex-unscored')?.textContent ?? null,
        quiet: document.querySelector('#ex-result')?.dataset.quiet ?? null, leak: window.__leak.n ? Math.sqrt(window.__leak.sum / window.__leak.n) : 0 })`);
      const db = r.leak > 0 ? (20 * Math.log10(r.leak / voiceRms)).toFixed(1) + ' dB against the voice' : 'none';
      console.log(`${EX} level ${LEVEL}, room ${rt} s, speaker leak ${gain} (${db}): ${r.score ?? r.unscored} · notes heard in the quiet before rounds: ${r.quiet}`);
    }
  } finally {
    await env.close();
    server.close();
  }
}
