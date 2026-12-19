/* How loud things come out, measured at the speaker, on the built app, in a
   real Chrome made to behave like Chrome on Android (tests/harness.mjs).
   Robert's phone test, 22 Oct: Hear yourself was silent at first, then far
   too quiet with no level; and everything was too quiet at full volume.

   What leaves the app is measured as the speaker would sum it (everything
   connected to the way out), beside what the mic hears, over the same
   moments. The mic hears a real voice (RP_MIC), made as quiet as a raw
   phone mic with no auto gain: -24 dBFS on average. The songs are the
   separator's real first 30 seconds of one song (RP_SPLIT), as it is and
   made quiet. Loudness is recorded sample by sample at the speaker and
   read with ffmpeg's EBU R128 meter (LUFS, true peak). Prints one line per
   check; exits 1 if any fails. ONLY=name,name runs some; APP_DIR points it
   at another build. */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { ANDROID, PROBE, serve } from './harness.mjs';
import { copy } from '../src/core/copy.ts';
/* Build 21: once a take is sung, Save takes Start's place until the take is kept or thrown away (Robert, 19 Dec),
   so starting again after a stop first throws the waiting take away, as a singer would with Try again */
const startSong = async () => { if (await page.eval(`!!document.querySelector('#take-again')`)) await page.tap('#take-again'); await page.tap('#song-play'); };

/* Robert's numbers, written here as he said them (not read from the app):
   Hear yourself at 100 enough to stay about 3 dB over the music (23 Oct:
   measured, six times the mic), by ear (squared) like the other sliders;
   a song's loudest moment at -1 dBFS (22 Oct). */
const monitorOf = (v) => 6 * (v / 100) ** 2;
const SONG_PEAK = 10 ** (-1 / 20);

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || join(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...names) => !ONLY.length || names.some((n) => ONLY.includes(n));
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const PREFIX = process.env.RP_SPLIT || '';
const MIC = process.env.RP_MIC || '';
/* Ride, from RP_RECORDINGS ("Name:path,..."): its loud chorus has the sharp peaks a ceiling must hold between the samples */
const RIDE = ((process.env.RP_RECORDINGS || '').split(',').map((x) => x.split(':')).find((x) => x[0] === 'Ride') || [])[1] || '';
if (!['voice30', 'music30'].every((p) => existsSync(`${PREFIX}-${p}.mp3`)) || !existsSync(MIC) || !existsSync(RIDE)) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song, RP_MIC a WAV of a real voice, and RP_RECORDINGS hold Ride (all kept outside the repo)');
  process.exit(1);
}

const ALL = ['monitor-before-start', 'monitor-count-in', 'monitor-after-rebuild', 'monitor-unmute', 'monitor-level', 'monitor-remembered', 'song-level',
  'song-full', 'song-loudness', 'song-mic', 'song-louder', 'peaks-held', 'fx-peaks', 'fx-delay', 'fx-changes', 'no-page-errors'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
const dB = (v) => (v > 0 ? (20 * Math.log10(v)).toFixed(1) : '-inf') + ' dB';

/* the recordings, made here, outside the repo */
const tmp = mkdtempSync(join(tmpdir(), 'rp-loud-'));
const ff = (...a) => spawnSync(FFMPEG, ['-v', 'error', '-y', ...a], { encoding: 'utf8' });
const meanOf = (f) => +(/mean_volume: (-?[\d.]+) dB/.exec(spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'],
  { encoding: 'utf8' }).stderr) || [0, NaN])[1];
/* the voice, singing (from 30 s in), as quiet as a raw mic: -24 dBFS on average */
const RAW = join(tmp, 'raw.wav');
ff('-ss', '30', '-t', '60', '-i', MIC, '-ac', '1', '-ar', '48000', RAW);
const MIC_WAV = join(tmp, 'mic.wav');
ff('-i', RAW, '-af', `volume=${(-24 - meanOf(RAW)).toFixed(2)}dB`, '-ac', '1', '-ar', '48000', MIC_WAV);
/* a quiet song: the real voice and music, both made five times quieter */
const QUIET = {};
for (const p of ['voice30', 'music30']) {
  QUIET[p] = join(tmp, `quiet-${p}.wav`);
  ff('-i', `${PREFIX}-${p}.mp3`, '-af', 'volume=0.2', '-ac', '2', '-ar', '44100', QUIET[p]);
}
/* Ride's chorus, 30 s from 3 minutes in, and silence beside it */
const RIDE30 = join(tmp, 'ride30.wav'), HUSH = join(tmp, 'hush.wav');
ff('-ss', '180', '-t', '30', '-i', RIDE, '-ac', '2', '-ar', '44100', RIDE30);
ff('-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', '30', HUSH);
const micMean = meanOf(MIC_WAV);
/* the song's own files, voice and music added together: how loud it is in itself */
const SONG_OWN = r128Of(spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-i', `${PREFIX}-voice30.mp3`, '-i', `${PREFIX}-music30.mp3`, '-filter_complex',
  '[0:a][1:a]amix=inputs=2:normalize=0,ebur128=peak=true+sample:framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' }).stderr);
/* and its first 15 s, as the song-mic check hears it */
const SONG_OWN15 = r128Of(spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-t', '15', '-i', `${PREFIX}-voice30.mp3`, '-t', '15', '-i', `${PREFIX}-music30.mp3`, '-filter_complex',
  '[0:a][1:a]amix=inputs=2:normalize=0,ebur128=peak=true+sample:framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' }).stderr);
/* the quiet song's loudest moment, voice and music together, as decoded at the speaker's rate */
const QUIET_PEAK = (() => {
  const out = spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-i', QUIET.voice30, '-i', QUIET.music30, '-filter_complex',
    '[0:a][1:a]amix=inputs=2:normalize=0,aresample=48000,aformat=sample_fmts=flt,astats=measure_perchannel=none:measure_overall=Peak_level', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  return 10 ** (+((/Peak level dB: (-?[\d.]+)/.exec(out) || [])[1] ?? NaN) / 20);
})();
if (![MIC_WAV, RIDE30, HUSH, ...Object.values(QUIET)].every(existsSync) || !(Math.abs(micMean + 24) < 0.5) || !Number.isFinite(SONG_OWN.lufs) || !Number.isFinite(SONG_OWN15.lufs) || !Number.isFinite(QUIET_PEAK)) {
  console.log('FAIL setup: could not make the recordings (FFMPEG)');
  process.exit(1);
}

/* the speaker and the mic, side by side, over the same moments */
const METER = `(() => {
  const M = window.__meter = { on: false, out: { sum: 0, n: 0, peak: 0 }, mic: { sum: 0, n: 0 }, sources: [], sides: 0 };
  const connect = AudioNode.prototype.connect, outs = new Map(), mics = [];
  const reader = (an) => { const b = new Float32Array(an.fftSize); return () => { an.getFloatTimeDomainData(b); return b; }; };
  const outOf = (ctx) => {
    if (outs.has(ctx)) return outs.get(ctx);
    const g = ctx.createGain(), an = ctx.createAnalyser();
    an.fftSize = 2048; connect.call(g, an);
    /* and each side on its own (an analyser mixes the two): the loudest of either */
    const split = ctx.createChannelSplitter(2);
    connect.call(g, split);
    for (const k of [0, 1]) {
      const side = ctx.createAnalyser(), b = new Float32Array(32768);
      side.fftSize = 32768; connect.call(split, side, k);
      setInterval(() => { if (ctx.state === 'closed') return; side.getFloatTimeDomainData(b);
        for (let i = 0; i < b.length; i++) { const v = Math.abs(b[i]); if (v > M.sides) M.sides = v; } }, 200);
    }
    /* and every sample, both sides, while recording (for the loudness meter) */
    g.channelCount = 2; g.channelCountMode = 'explicit';
    const sp = ctx.createScriptProcessor(4096, 2, 2);
    connect.call(g, sp); connect.call(sp, ctx.destination);
    sp.onaudioprocess = (e) => { if (!M.rec || ctx.state !== 'running') return;
      M.l.push(new Float32Array(e.inputBuffer.getChannelData(0))); M.r.push(new Float32Array(e.inputBuffer.getChannelData(1))); M.at.push(e.playbackTime); M.rate = ctx.sampleRate; };
    /* the speaker (left side) and the mic, side by side in one recorder: nothing between them but the app */
    const pair = ctx.createChannelMerger(2), psp = ctx.createScriptProcessor(4096, 2, 1);
    const left = ctx.createChannelSplitter(2);
    connect.call(g, left); connect.call(left, pair, 0, 0);
    connect.call(pair, psp); connect.call(psp, ctx.destination);
    psp.onaudioprocess = (e) => { if (!M.rec || ctx.state !== 'running') return; M.po.push(new Float32Array(e.inputBuffer.getChannelData(0))); M.pm.push(new Float32Array(e.inputBuffer.getChannelData(1))); };
    outs.set(ctx, { g, read: reader(an), ctx, pair });
    return outs.get(ctx);
  };
  M.rec = false; M.l = []; M.r = []; M.at = []; M.rate = 48000; M.po = []; M.pm = [];
  M.takeMic = (which, from, n) => { const l = M[which].slice(from, from + n); let len = 0; l.forEach((c) => (len += c.length));
    const out = new Float32Array(len); let k = 0; l.forEach((c) => { out.set(c, k); k += c.length; });
    const b = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s); };
  /* what was recorded, both sides interleaved, as base64, a piece at a time */
  M.take = (from, n) => { const l = M.l.slice(from, from + n), r = M.r.slice(from, from + n);
    let len = 0; l.forEach((c) => (len += c.length)); const out = new Float32Array(len * 2); let k = 0;
    l.forEach((c, j) => { for (let i = 0; i < c.length; i++) { out[k++] = c[i]; out[k++] = r[j][i]; } });
    const b = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s); };
  AudioNode.prototype.connect = function (to, ...r) {
    if (to instanceof AudioDestinationNode && !(this instanceof AudioBufferSourceNode && this.buffer && this.buffer.length <= 1) && !(this instanceof ScriptProcessorNode)) connect.call(this, outOf(this.context).g);
    return connect.call(this, to, ...r);
  };
  const ms = AudioContext.prototype.createMediaStreamSource;
  AudioContext.prototype.createMediaStreamSource = function (...a) {
    const node = ms.apply(this, a), an = this.createAnalyser();
    an.fftSize = 2048; connect.call(node, an);
    M.sources.push({ node, ctx: this, at: performance.now() });
    mics.push({ ctx: this, read: reader(an) });
    /* and the mic beside the speaker, in one recorder, sample for sample (Free sing's
       effects, 2 Dec: how late you hear yourself) */
    connect.call(node, outOf(this).pair, 0, 1);
    return node;
  };
  setInterval(() => {
    if (!M.on) return;
    const ctx = [...outs.keys()].filter((c) => c.state === 'running').pop();
    if (!ctx) return;
    const o = outs.get(ctx).read(), m = mics.filter((x) => x.ctx === ctx).pop();
    const mb = m ? m.read() : null;
    for (let i = 0; i < o.length; i++) {
      M.out.sum += o[i] * o[i]; M.out.n++; if (Math.abs(o[i]) > M.out.peak) M.out.peak = Math.abs(o[i]);
      if (mb) { M.mic.sum += mb[i] * mb[i]; M.mic.n++; }
    }
  }, 2048 / 48);
})();`;

const { server, ORIGIN, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: MIC_WAV, allowMic: true });
await env.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'granted', origin: ORIGIN });
const { page } = env;
await page.addInitScript(ANDROID);
await page.addInitScript(PROBE);
await page.addInitScript(METER);
const A = (expr) => `window.__android.${expr}`;
const PLAY = `document.querySelector('#song-play')?.textContent`;
const TROUBLE = `document.querySelector('#sound-trouble-line')?.textContent`;
let loads = 0;

/** the song's page, with Hear yourself off unless asked for (it is remembered between visits) */
async function open(id, hear = false) {
  await page.goto(URL_APP + '?load=' + ++loads + '#/sing/learn/song/' + id);
  await page.waitFor(`!!document.querySelector('#song-play') && !document.querySelector('#song-play').disabled`, 8000);
  await hearOn(hear);
}
const hearIs = () => page.eval(`document.querySelector('#hear-yourself')?.checked ?? null`);
/** Hear yourself switched on or off by hand, whichever it is now */
async function hearOn(on) {
  if ((await hearIs()) !== on) await page.tap('#hear-yourself');
}
const playing = () => page.waitFor(`${PLAY} === ${JSON.stringify(copy.song.pause)} && window.__probe.live.size >= 2 && window.__probe.playing().filter((p) => p.seconds > 5).length >= 2 && window.__probe.playing().length === window.__probe.playing().filter((p) => p.seconds > 5).length`, 10000);
const stopped = () => page.waitFor(`${PLAY} === ${JSON.stringify(copy.song.start)} || !!document.querySelector('#take-save')`, 3000);
/** a slider moved by hand to a value */
const slide = (id, v) => page.eval(`(() => { const e = document.querySelector(${JSON.stringify(id)});
  if (!e) return false;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, ${JSON.stringify(String(v))});
  e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
/** the song itself silent, so only your voice can reach the speaker */
const songSilent = async () => {
  await slide('#voice-volume', 0);
  await slide('#music-volume', 0);
};
/** the speaker and the mic over the next `ms`: average and loudest */
async function measure(ms = 2500) {
  await page.eval(`Object.assign(window.__meter, { on: true, out: { sum: 0, n: 0, peak: 0 }, mic: { sum: 0, n: 0 } })`);
  await sleep(ms);
  return page.eval(`(() => { const M = window.__meter; M.on = false;
    const out = Math.sqrt(M.out.sum / Math.max(1, M.out.n)), mic = Math.sqrt(M.mic.sum / Math.max(1, M.mic.n));
    return { out, mic, peak: M.out.peak, ratio: mic > 0 ? out / mic : 0 }; })()`);
}
const near = (x, want, tol) => Math.abs(x / want - 1) <= tol;
/** EBU R128, as ffmpeg's meter reads it: integrated loudness (LUFS), true peak and sample peak (dBFS) */
function r128(args) {
  return r128Of(spawnSync(FFMPEG, ['-hide_banner', '-nostats', ...args, '-af', 'ebur128=peak=true+sample:framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' }).stderr);
}
function r128Of(out) {
  const pick = (re) => +((re.exec(out) || [])[1] ?? NaN);
  return { lufs: pick(/I:\s+(-?[\d.]+) LUFS/), truePeak: pick(/True peak:\s+Peak:\s+(-?[\d.]+)/), samplePeak: pick(/Sample peak:\s+Peak:\s+(-?[\d.]+)/) };
}
/* The loudest point between the samples, read the way the standard meter
   reads it (four times the rate, through a smooth filter), but only where
   the recording runs on unbroken. The recorder hands over the sound a block
   at a time; on a busy machine a block can be missed, and the jump where the
   recording joins up again reads as a peak the app never sent (17 Nov: one
   run of six read -1.0 dB that way). Each block carries its time, so a
   missed one is seen, counted, and the stretches either side are read on
   their own, away from their ends. */
const UP = 4, TAPS = 12;
const KERNEL = (() => {
  const k = [];
  for (let p = 0; p < UP; p++) {
    const row = [];
    for (let j = -TAPS; j < TAPS; j++) {
      const x = j - p / UP, w = 0.5 + 0.5 * Math.cos((Math.PI * x) / TAPS);
      row.push(x === 0 ? 1 : (Math.sin(Math.PI * x) / (Math.PI * x)) * w);
    }
    k.push(row);
  }
  return k;
})();
function truePeakOf(ch, from, to) {
  let peak = 0;
  for (let i = from + TAPS; i < to - TAPS; i++) {
    for (let p = 0; p < UP; p++) {
      const row = KERNEL[p];
      let s = 0;
      for (let j = 0; j < row.length; j++) s += row[j] * ch[i + j - TAPS + 1];
      const a = Math.abs(s);
      if (a > peak) peak = a;
    }
  }
  return peak;
}
/** what left the app while `run` ran, recorded at the speaker, measured */
/* in place, radix 2 (re, im of a power-of-two length) */
function fft(re, im, inverse = false) {
  const N = re.length;
  for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= N; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < N; i += len) { let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) { const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
  }
  if (inverse) for (let i = 0; i < N; i++) { re[i] /= N; im[i] /= N; }
}

/* how much of what is heard, while singing, isn't the voice straight through (an echo, a
   room), against what is, in dB, 100 Hz to 8 kHz: the speaker's sound against the mic's in
   short frames (21 ms, many of them, so the measure's own floor is low), the part that
   follows the voice frame by frame being the voice straight through; taken in pieces */
function wetOf(o, m, k, rate) {
  const N = 1024, win = new Float64Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
  /* in pieces of 1.5 s, and the middle one counts: a hiccup in the recording spoils only
     the piece it falls in (the effects sound the same all through) */
  const piece = Math.round(1.5 * rate), out = [];
  for (let from = 0; from + piece + k <= o.length; from += piece) {
    const xr = new Float64Array(N / 2), xi = new Float64Array(N / 2), pm = new Float64Array(N / 2), po = new Float64Array(N / 2);
    for (let at = from; at + N + k < from + piece; at += N / 4) {
      const ar = new Float64Array(N), ai = new Float64Array(N), br = new Float64Array(N), bi = new Float64Array(N);
      for (let i = 0; i < N; i++) { ar[i] = o[at + k + i] * win[i]; br[i] = m[at + i] * win[i]; }
      fft(ar, ai); fft(br, bi);
      for (let i = 0; i < N / 2; i++) { xr[i] += ar[i] * br[i] + ai[i] * bi[i]; xi[i] += ai[i] * br[i] - ar[i] * bi[i]; pm[i] += br[i] * br[i] + bi[i] * bi[i]; po[i] += ar[i] * ar[i] + ai[i] * ai[i]; }
    }
    let straight = 0, heard = 0;
    for (let i = Math.ceil((100 * N) / rate); i <= Math.floor((8000 * N) / rate); i++) { if (pm[i] > 0) straight += (xr[i] * xr[i] + xi[i] * xi[i]) / pm[i]; heard += po[i]; }
    if (straight > 0) out.push(10 * Math.log10(Math.max(heard - straight, 1e-20) / straight));
  }
  out.sort((a, b) => a - b);
  return out.length ? out[Math.floor(out.length / 2)] : NaN;
}

/* the power (not dB) the three EQ filters together pass at f: a low shelf at 220 Hz, a
   bump at 2.2 kHz (Q 1) and a high shelf at 6 kHz, by the standard filter formulas the
   browser's own filters are specified by (Audio EQ Cookbook, as in the Web Audio spec) */
function eqPower(eq, f, rate) {
  const mag2 = (b0, b1, b2, a0, a1, a2) => {
    const w = (2 * Math.PI * f) / rate, c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
    const nr = b0 + b1 * c1 + b2 * c2, ni = -(b1 * s1 + b2 * s2), dr = a0 + a1 * c1 + a2 * c2, di = -(a1 * s1 + a2 * s2);
    return (nr * nr + ni * ni) / (dr * dr + di * di);
  };
  const shelf = (f0, g, high) => {
    const A = Math.pow(10, g / 40), w0 = (2 * Math.PI * f0) / rate, c = Math.cos(w0), al = (Math.sin(w0) / 2) * Math.SQRT2, q = 2 * Math.sqrt(A) * al;
    return high
      ? mag2(A * (A + 1 + (A - 1) * c + q), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - q), A + 1 - (A - 1) * c + q, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - q)
      : mag2(A * (A + 1 - (A - 1) * c + q), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - q), A + 1 + (A - 1) * c + q, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - q);
  };
  const peak = (f0, g, Q) => {
    const A = Math.pow(10, g / 40), w0 = (2 * Math.PI * f0) / rate, c = Math.cos(w0), al = Math.sin(w0) / (2 * Q);
    return mag2(1 + al * A, -2 * c, 1 - al * A, 1 + al / A, -2 * c, 1 - al / A);
  };
  return shelf(220, eq.low, false) * peak(2200, eq.mid, 1) * shelf(6000, eq.high, true);
}

async function recorded(run, { mic = false } = {}) {
  await page.eval(`Object.assign(window.__meter, { rec: true, l: [], r: [], at: [], po: [], pm: [] })`);
  await run();
  await page.eval(`window.__meter.rec = false`);
  const n = await page.eval(`window.__meter.l.length`), rate = await page.eval(`window.__meter.rate`);
  const at = await page.eval(`window.__meter.at`), size = await page.eval(`window.__meter.l[0]?.length ?? 4096`);
  const bufs = [];
  for (let i = 0; i < n; i += 64) bufs.push(Buffer.from(await page.eval(`window.__meter.take(${i}, 64)`), 'base64'));
  const all = Buffer.concat(bufs);
  const raw = join(tmp, 'out-' + Date.now() + '.f32');
  writeFileSync(raw, all);
  /* unbroken stretches: a block that comes a block or more late starts a new one */
  const breaks = [0];
  /* (block times wobble by a render quantum, 128 samples, either way: a missed block is a whole one late) */
  for (let i = 1; i < at.length; i++) if (at[i] - at[i - 1] > 1.5 * size / rate) breaks.push(i);
  breaks.push(at.length);
  if (process.env.RP_DEBUG) console.log('blocks', at.length, 'size', size, 'rate', rate, 'steps', at.slice(1, 40).map((t, i) => ((t - at[i]) * rate).toFixed(1)).join(' '));
  const f = new Float32Array(all.buffer, all.byteOffset, all.length / 4);
  const len = f.length / 2, l = new Float32Array(len), r = new Float32Array(len);
  for (let i = 0; i < len; i++) { l[i] = f[2 * i]; r[i] = f[2 * i + 1]; }
  let tp = 0;
  for (let b = 0; b + 1 < breaks.length; b++) {
    const from = breaks[b] * size, to = breaks[b + 1] * size;
    tp = Math.max(tp, truePeakOf(l, from, to), truePeakOf(r, from, to));
  }
  const whole = r128(['-f', 'f32le', '-ar', String(rate), '-ac', '2', '-i', raw]);
  /* how late the mic's sound comes out: the two recordings laid on the one clock, and the
     delay at which the speaker's best matches the mic (within 60 ms) */
  let lag = null;
  if (mic) {
    const get = async (which) => {
      const n = await page.eval(`window.__meter.${which}.length`), parts = [];
      for (let i = 0; i < n; i += 64) parts.push(Buffer.from(await page.eval(`window.__meter.takeMic('${which}', ${i}, 64)`), 'base64'));
      const b = Buffer.concat(parts);
      return new Float32Array(b.buffer, b.byteOffset, b.length / 4);
    };
    const o = await get('po'), m2 = await get('pm');
    let best = { k: 0, c: -Infinity };
    const maxK = Math.round(0.06 * rate);
    for (let k = 0; k <= maxK; k++) {
      let c = 0, e1 = 0, e2 = 0;
      for (let i = maxK; i < o.length; i += 2) { c += o[i] * m2[i - k]; e1 += o[i] * o[i]; e2 += m2[i - k] * m2[i - k]; }
      c /= Math.sqrt(e1 * e2) || 1;
      if (c > best.c) best = { k, c };
    }
    /* what the effects did to it: how much of the sound is low (under 300 Hz) and high (over
       5 kHz) at the speaker against the mic, in dB; and how much is heard in the quiet just
       after the voice stops (an echo, a room), against the voice */
    const share = (x, fc, high) => {
      const a = Math.exp((-2 * Math.PI * fc) / rate);
      let y = 0, e = 0, all = 0;
      for (let i = 0; i < x.length; i++) { y = (1 - a) * x[i] + a * y; const v = high ? x[i] - y : y; e += v * v; all += x[i] * x[i]; }
      return e / (all || 1);
    };
    const dBr = (p, q) => 10 * Math.log10(p / q);
    /* sharper: the speaker's sound against the mic's, band by band (frames of 4096, a Hann
       window, the speaker moved back by its delay), as dB: 160-300 Hz (the low shelf's corner,
       where this voice has its low notes; under 150 Hz it has none, only the recording's
       hiss, which can't show a filter), around 2.2 kHz (the middle bump) and 8-11 kHz (over
       the 6 kHz high shelf) */
    const bands = (() => {
      const N = 4096, win = new Float32Array(N);
      for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
      const spec = (x, at) => {
        const re = new Float64Array(N), im = new Float64Array(N);
        for (let i = 0; i < N; i++) re[i] = (x[at + i] ?? 0) * win[i];
        for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
        for (let len = 2; len <= N; len <<= 1) {
          const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
          for (let i = 0; i < N; i += len) { let cr = 1, ci = 0;
            for (let k = 0; k < len / 2; k++) { const a = i + k, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
              re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
        }
        return { re, im };
      };
      /* the part of the speaker's sound that follows the mic (the cross spectrum against
         the mic's own): what a filter did to the voice, with anything that doesn't follow the
         voice (noise, a ceiling's side effects) averaging away */
      const xr = new Float64Array(N / 2), xi = new Float64Array(N / 2), pm = new Float64Array(N / 2);
      for (let at = maxK; at + N + best.k < o.length; at += N / 2) {
        const so = spec(o, at + best.k), sm = spec(m2, at);
        for (let i = 0; i < N / 2; i++) {
          xr[i] += so.re[i] * sm.re[i] + so.im[i] * sm.im[i];
          xi[i] += so.im[i] * sm.re[i] - so.re[i] * sm.im[i];
          pm[i] += sm.re[i] * sm.re[i] + sm.im[i] * sm.im[i];
        }
      }
      const bins = (f1, f2) => { const r = []; for (let i = Math.ceil((f1 * N) / rate); i <= Math.floor((f2 * N) / rate); i++) r.push(i); return r; };
      /* the filter's power in the band, weighted by the voice: sum |H|^2 pm / sum pm, H = X / pm */
      const band = (f1, f2) => { let a = 0, b = 0; for (const i of bins(f1, f2)) { if (pm[i] > 0) { a += (xr[i] * xr[i] + xi[i] * xi[i]) / pm[i]; b += pm[i]; } } return dBr(a || 1e-20, b || 1e-20); };
      /* what an EQ should do to this voice in each band: the three filters' own curves
         (the standard formulas the browser's filters follow), weighted by the voice */
      const expect = (eq) => [[160, 300], [1900, 2500], [8000, 11000]].map(([f1, f2]) => {
        let a = 0, b = 0;
        for (const i of bins(f1, f2)) { const f = (i * rate) / N; a += pm[i] * eqPower(eq, f, rate); b += pm[i]; }
        return dBr(a, b);
      });
      const wet = wetOf(o, m2, best.k, rate);
      return { blow: band(160, 300), b2200: band(1900, 2500), b9k: band(8000, 11000), expect, wet };
    })();
    const F = Math.round(0.02 * rate);
    let quiet = 0, loud = 0, since = Infinity;
    for (let i = 0; i + F <= o.length; i += F) {
      let em = 0, eo = 0;
      for (let k = i; k < i + F; k++) { em += m2[k] * m2[k]; eo += o[k] * o[k]; }
      const mic = Math.sqrt(em / F);
      if (mic > 0.01) { since = 0; loud += eo; } else { since += 0.02; if (mic < 0.002 && since > 0.05 && since < 1.5) quiet += eo; }
    }
    lag = { rate, ms: (1000 * best.k) / rate, match: best.c,
      low: dBr(share(o, 300, false), share(m2, 300, false)), high: dBr(share(o, 5000, true), share(m2, 5000, true)),
      tail: 10 * Math.log10((quiet || 1e-12) / (loud || 1)), ...bands };
  }
  return { seconds: all.length / 8 / rate, ...whole, meterTruePeak: whole.truePeak, truePeak: 20 * Math.log10(tp), missed: breaks.length - 2, lag };
}
const show = (m) => `your voice at the speaker ${dB(m.out)} for ${dB(m.mic)} at the mic (x${m.ratio.toFixed(2)})`;

try {
  await page.goto(URL_APP + '?load=0#/sing');
  await page.waitFor(`!!document.querySelector('main h1')`);
  await page.eval(`window.__parts = {}`);
  const put = async (name, file, type) => {
    const b64 = readFileSync(file).toString('base64');
    await page.eval(`window.__parts[${JSON.stringify(name)}] = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: ${JSON.stringify(type)} })`);
  };
  for (const p of ['voice30', 'music30']) {
    await put(p, `${PREFIX}-${p}.mp3`, 'audio/mpeg');
    await put('quiet-' + p, QUIET[p], 'audio/wav');
  }
  await put('ride', RIDE30, 'audio/wav');
  await put('hush', HUSH, 'audio/wav');
  await page.eval(`(async () => {
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
      q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
    const P = window.__parts;
    const one = (id, title, voice, music) => ({ id, title, created: Date.now(), fileName: id + '.mp3', file: voice, seconds: 30, state: 'ready', voice, music });
    await new Promise((ok) => { const t = db.transaction('songs', 'readwrite'), s = t.objectStore('songs');
      s.put(one('loud-song', 'A song', P.voice30, P.music30));
      s.put(one('quiet-song', 'A quiet song', P['quiet-voice30'], P['quiet-music30']));
      s.put(one('ride-song', 'Ride', P.ride, P.hush));
      t.oncomplete = ok; });
    db.close();
    delete window.__parts;
  })()`);
  const at70 = monitorOf(70);

  /* 1. Switched on before Start: heard on the very first Start */
  if (want('monitor-before-start')) {
    await open('loud-song');
    await songSilent();
    await hearOn(true);
    await startSong();
    const ok = await playing();
    await sleep(300);
    const m = await measure();
    await startSong();
    await stopped();
    check('monitor-before-start', ok && near(m.ratio, at70, 0.15), `${show(m)}; the slider at 70 should give x${at70.toFixed(2)}`);
  }

  /* 2. Switched on during the 3-2-1: heard as soon as the song starts */
  if (want('monitor-count-in')) {
    await open('loud-song');
    await songSilent();
    await startSong();
    const counting = await page.waitFor(`!!document.querySelector('#count-in')`, 5000);
    await hearOn(true);
    const ok = await playing();
    await sleep(300);
    const m = await measure();
    await startSong();
    await stopped();
    check('monitor-count-in', counting && ok && near(m.ratio, at70, 0.15), `switched on while counting in ${counting}; ${show(m)}`);
  }

  /* 3. Start, the sound stalls, a tap rebuilds it: your voice on the new sound */
  if (want('monitor-after-rebuild')) {
    await open('loud-song');
    await songSilent();
    await hearOn(true);
    await startSong();
    const ok1 = await playing();
    await sleep(300);
    const before = await measure(1500);
    await page.eval(A('freeze()'));
    const said = await page.waitFor(`(${TROUBLE}) === ${JSON.stringify(copy.song.soundStalled)}`, 5000);
    await startSong();
    const ok2 = await playing();
    await sleep(300);
    const m = await measure();
    const fresh = await page.eval(`window.__meter.sources.filter((s) => s.ctx === window.__android.newest()).length`);
    await startSong();
    await stopped();
    check('monitor-after-rebuild', ok1 && near(before.ratio, at70, 0.15) && said && ok2 && fresh >= 1 && near(m.ratio, at70, 0.15),
      `before: ${show(before)}; stalled ${said}; after the tap, on the new sound: ${show(m)}`);
  }

  /* 4. The phone takes the mic and gives it back (a route change does this):
        the mic is wired again, as the old app did (1371-1374), and heard */
  if (want('monitor-unmute')) {
    await open('loud-song');
    await songSilent();
    await hearOn(true);
    await startSong();
    const ok = await playing();
    const n0 = await page.eval(`window.__meter.sources.length`);
    await page.eval(`(() => { const t = window.__probe.tracks.filter((x) => x.readyState === 'live').pop(); t.dispatchEvent(new Event('mute')); t.dispatchEvent(new Event('unmute')); })()`);
    await sleep(600);
    const n1 = await page.eval(`window.__meter.sources.length`);
    const live = await page.eval(`window.__meter.sources.filter((s) => !s.node.__off).length`);
    const m = await measure();
    await startSong();
    await stopped();
    check('monitor-unmute', ok && n1 === n0 + 1 && live === 1 && near(m.ratio, at70, 0.15),
      `the mic given back: wired again ${n1 - n0} time(s), live mic paths ${live}; ${show(m)}`);
  }

  /* 5. The Hear yourself slider: 70 at first, remembered, 0 is silent, 100
        at the top Robert set, never clipping, and about 3 dB over the music
        at 100 (Robert, 23 Oct: "clearly louder than the music") */
  if (want('monitor-level')) {
    await open('loud-song');
    const first = await page.eval(`document.querySelector('#monitor-volume')?.value ?? null`);
    await songSilent();
    await hearOn(true);
    await startSong();
    const ok = await playing();
    await slide('#monitor-volume', 50);
    await sleep(300);
    const m50 = await measure();
    await slide('#monitor-volume', 0);
    await sleep(300);
    const m0 = await measure(1500);
    await slide('#monitor-volume', 100);
    await sleep(300);
    const m100 = await measure(4000);
    await startSong();
    await stopped();
    /* the music alone at 100, nothing else */
    await open('loud-song');
    const kept = await page.eval(`document.querySelector('#monitor-volume')?.value ?? null`);
    await slide('#voice-volume', 0);
    await startSong();
    await playing();
    await sleep(300);
    const music = await measure(4000);
    await startSong();
    await stopped();
    const louder = 20 * Math.log10(m100.out / music.out);
    /* at 100 the ceiling rounds off the voice's loudest moments, so a little
       under six: x5.6 with the ceiling at 0.8, x5.4 at 0.7, about x5.2 at
       0.66 (17 Nov: peaks under -1 dB between the samples), 2.8, 2.5 and
       about 2.3 dB over the music */
    check('monitor-level', first === '70' && ok && near(m50.ratio, monitorOf(50), 0.1) && m0.out < 1e-4 && near(m100.ratio, monitorOf(100), 0.15) && m100.peak < 1 &&
      kept === '100' && louder >= 2,
      `the slider first at ${first}; at 50: ${show(m50)}; at 0: ${dB(m0.out)}; at 100: ${show(m100)}, loudest ${m100.peak.toFixed(3)}; ` +
      `the music alone at 100 ${dB(music.out)}, so your voice is ${louder.toFixed(1)} dB louder; remembered after leaving: ${kept}`);
  }

  /* 5b. Robert, 23 Oct: whether Hear yourself is on is remembered between
         visits, as the old app did (rep_monitor, 1318-1320): on again, it is
         heard on the first Start; off again, nothing */
  if (want('monitor-remembered')) {
    await open('loud-song');
    await songSilent();
    await slide('#monitor-volume', 70);                /* the volume is remembered too: from 70 */
    await hearOn(true);
    await page.goto(URL_APP + '?load=' + ++loads + '#/sing/learn/song/loud-song');
    await page.waitFor(`!!document.querySelector('#song-play') && !document.querySelector('#song-play').disabled`, 8000);
    const on = await hearIs();
    await songSilent();
    await startSong();
    const ok = await playing();
    await sleep(300);
    const m = await measure();
    await startSong();
    await stopped();
    await hearOn(false);
    await page.goto(URL_APP + '?load=' + ++loads + '#/sing/learn/song/loud-song');
    await page.waitFor(`!!document.querySelector('#song-play') && !document.querySelector('#song-play').disabled`, 8000);
    const off = await hearIs();
    await songSilent();
    await startSong();
    await playing();
    await sleep(300);
    const quiet = await measure(1500);
    await startSong();
    await stopped();
    check('monitor-remembered', on === true && ok && near(m.ratio, at70, 0.15) && off === false && quiet.out < 1e-4,
      `switched on, then back to the song: on ${on}, ${show(m)}; switched off, then back: on ${off}, your voice at the speaker ${dB(quiet.out)}`);
  }

  /* 6. A quiet song is lifted so its loudest moment would be at -1 dBFS,
        voice and music alike, before the loudness stage; the level is kept
        with the song and read from there, not measured again */
  if (want('song-level')) {
    /* the song's own loudest moment, as decoded: what it is lifted from */
    await open('quiet-song');
    await startSong();
    const ok = await playing();
    await sleep(500);
    const gains = await page.eval(`window.__probe.playing().map((p) => p.gain)`);
    await startSong();
    await stopped();
    const own = QUIET_PEAK;
    /* the song as kept on the phone: read it, or change it */
    const idb = (body) => page.eval(`new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
      q.onerror = () => no(new Error('no store'));
      q.onsuccess = () => { const db = q.result, t = db.transaction('songs', 'readwrite'), s = t.objectStore('songs'), g = s.get('quiet-song');
        let value = null;
        g.onsuccess = () => { const out = (${body})(g.result) || {}; value = out.value ?? null; if (out.put) s.put(out.put); };
        t.oncomplete = () => { db.close(); ok(value); };
        t.onabort = t.onerror = () => { db.close(); no(new Error('could not read the song')); }; }; })`);
    const level = await idb(`(s) => ({ value: s.level ? s.level.full : null })`);
    /* kept: halve what is kept, and the song is sent at half */
    await idb(`(s) => ({ put: s.level && s.level.full ? { ...s, level: { ...s.level, full: s.level.full / 2 } } : s })`);
    await open('quiet-song');
    await startSong();
    await playing();
    await sleep(500);
    const halved = await page.eval(`window.__probe.playing().map((p) => p.gain)`);
    await startSong();
    await stopped();
    const same = gains.length === 2 && Math.abs(gains[0] - gains[1]) < 1e-6;
    check('song-level', ok && same && near(gains[0] * own, SONG_PEAK, 0.01) && typeof level === 'number' && near(level, gains[0], 1e-6) &&
      halved.length === 2 && near(halved[0], gains[0] / 2, 1e-6),
      `the quiet song's loudest moment ${own.toFixed(3)}, sent at x${gains.map((g) => g.toFixed(2)).join(' and x')} (voice and music alike ${same}), ` +
      `so at ${(gains[0] * own).toFixed(3)} (-1 dBFS is ${SONG_PEAK.toFixed(3)}); kept with the song: x${typeof level === 'number' ? level.toFixed(2) : level}; ` +
      `with the kept level halved, sent at x${halved.map((g) => g.toFixed(2)).join(' and x')}`);
  }

  /* 6b. A song whose parts together already reach full volume is brought
         up, never down: it plays as it is, and the limiter holds its peaks
         (the real song: voice and music together peak at +0.4 dB) */
  if (want('song-full')) {
    await open('loud-song');
    await startSong();
    const ok = await playing();
    await sleep(500);
    const gains = await page.eval(`window.__probe.playing().map((p) => p.gain)`);
    await startSong();
    await stopped();
    check('song-full', ok && gains.length === 2 && gains.every((g) => Math.abs(g - 1) < 1e-6),
      `a song already at full volume plays at ${gains.map((g) => g.toFixed(3)).join(' / ')} (1 is as it is)`);
  }

  /* 7. Robert, 23 Oct: the old app's v9.8 loudness stage, as it was, peaks
        held under -1 dB. His song at sliders 100 comes out 3 to 6 dB louder
        than its own files (which is how it played before), by the standard
        meter (EBU R128) */
  if (want('song-loudness')) {
    await open('loud-song');
    await startSong();
    const ok = await playing();
    const m = await recorded(() => page.waitFor(`${PLAY} === ${JSON.stringify(copy.song.start)} || !!document.querySelector('#take-save')`, 40000));
    const lift = m.lufs - SONG_OWN.lufs;
    check('song-loudness', ok && m.seconds > 25 && lift >= 3 && lift <= 6 && m.truePeak < -1 && m.samplePeak < -1,
      `the song's own files ${SONG_OWN.lufs.toFixed(1)} LUFS (peak ${SONG_OWN.truePeak.toFixed(1)} dBFS); at the speaker over ${m.seconds.toFixed(0)} s: ` +
      `${m.lufs.toFixed(1)} LUFS, ${lift >= 0 ? '+' : ''}${lift.toFixed(1)} dB louder; true peak ${m.truePeak.toFixed(1)} dBFS, sample peak ${m.samplePeak.toFixed(1)} dBFS`);
  }

  /* Robert, 17 Nov: "the song is still too quiet", even with Hear yourself
     off. The song at 100 with the mic open and with it refused (Carry on):
     what the app sends to the speaker is the same either way; and with
     Hear yourself at his 42 */
  if (want('song-mic')) {
    const take = async () => {
      await startSong();
      const ok = await playing();
      const m = await recorded(() => sleep(15000));
      await startSong();
      await stopped();
      return { ok, ...m };
    };
    await open('loud-song');
    const on = await take();
    /* the mic refused: the song plays all the same (RULEBOOK 3), with no mic */
    await env.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'denied', origin: ORIGIN });
    await open('loud-song');
    const off = await take();
    const noMic = await page.eval(`window.__probe.micLive() === 0`);
    await env.browser.send('Browser.setPermission', { permission: { name: 'microphone' }, setting: 'granted', origin: ORIGIN });
    await open('loud-song', true);
    await slide('#monitor-volume', 42);
    const hear = await take();
    await slide('#monitor-volume', 70);
    await hearOn(false);
    const db = (x) => `${x.lufs.toFixed(1)} LUFS (true peak ${x.truePeak.toFixed(1)} dBFS)`;
    /* and with the mic open it is as much louder than its own files as the v9.8 stage makes it (song-loudness: 3 to 6 dB) */
    const lift = on.lufs - SONG_OWN15.lufs;
    check('song-mic', on.ok && off.ok && noMic && off.seconds > 12 && Math.abs(on.lufs - off.lufs) <= 0.5 && hear.lufs >= on.lufs - 0.5 && lift >= 3 && lift <= 6,
      `the song at 100, 15 s: its own files ${SONG_OWN15.lufs.toFixed(1)} LUFS; with the mic open ${db(on)}, ${lift >= 0 ? '+' : ''}${lift.toFixed(1)} dB louder; with the mic refused ${db(off)} (no mic open ${noMic}); ` +
      `with the mic open and Hear yourself at 42 ${db(hear)}`);
  }

  /* Robert, 17 Nov: "He wants it louder": Voice and Music go on to 200,
     twice the song's level, as the old app's Hear me did. Moved by hand to
     the top, they stop at 200, the song is sent at twice, and it comes out
     louder than at 100 (the same 15 s), its peaks still under -1 dB */
  if (want('song-louder')) {
    const at = async (v) => {
      await open('loud-song');
      await slide('#voice-volume', v);
      await slide('#music-volume', v);
      const shown = await page.eval(`[...document.querySelectorAll('#voice-volume, #music-volume')].map((e) => [e.max, e.value, e.closest('label').textContent.trim()])`);
      await startSong();
      const ok = await playing();
      await sleep(300);
      const gains = await page.eval(`window.__probe.playing().map((p) => p.gain)`);
      const m = await recorded(() => sleep(15000));
      await startSong();
      await stopped();
      return { ok, shown, gains, ...m };
    };
    const a = await at(100), b = await at(250);
    const louder = b.lufs - a.lufs;
    const db = (x) => `${x.lufs.toFixed(1)} LUFS, true peak ${x.truePeak.toFixed(1)} dBFS, sample peak ${x.samplePeak.toFixed(1)} dBFS`;
    check('song-louder', a.ok && b.ok && b.shown.every(([max, v, t]) => max === '200' && v === '200' && t.endsWith('100%')) &&
      a.gains.every((g) => Math.abs(g - 1) < 1e-6) && b.gains.length === 2 && b.gains.every((g) => Math.abs(g - 2) < 1e-6) &&
      louder >= 0.8 && b.truePeak < -1 && b.samplePeak < -1 && a.truePeak < -1,
      `the sliders moved to the top: ${b.shown.map(([max, v, t]) => `${t} (stops at ${max})`).join(', ')}; sent at x${b.gains.map((g) => g.toFixed(2)).join(' and x')}; ` +
      `the song, 15 s, half way (shown 50%): ${db(a)}; at the top (shown 100%): ${db(b)}; ${louder >= 0 ? '+' : ''}${louder.toFixed(1)} dB louder`);
  }

  /* 8. Everything at the top at once, the song and your voice back at the
        top of its slider: still never over -1 dB, between the samples.
        And Ride's chorus, whose sharp peaks get past a ceiling between the
        samples unless it runs faster than the sound (measured offline:
        -0.7 dB at the plain rate). At 100, and at 200 (Robert, 17 Nov:
        "on every test song at every slider setting, every run") */
  if (want('peaks-held')) {
    const rows = [];
    let all = true;
    for (const v of [100, 200]) {
      await open('ride-song');
      await slide('#voice-volume', v);
      await slide('#music-volume', v);
      await startSong();
      const rideOk = await playing();
      const ride = await recorded(() => page.waitFor(`${PLAY} === ${JSON.stringify(copy.song.start)} || !!document.querySelector('#take-save')`, 40000));
      await open('loud-song', true);
      await slide('#voice-volume', v);
      await slide('#music-volume', v);
      await slide('#monitor-volume', 100);
      await startSong();
      const ok = await playing();
      const m = await recorded(() => sleep(12000));
      await startSong();
      await stopped();
      await slide('#monitor-volume', 70);
      await hearOn(false);
      all = all && rideOk && ride.seconds > 25 && ride.truePeak < -1 && ride.samplePeak < -1 && ok && m.seconds > 10 && m.truePeak < -1 && m.samplePeak < -1;
      /* at most two blocks missed (each 0.09 s), so nearly all of it is read */
      all = all && ride.missed <= 2 && m.missed <= 2;
      const tp = (x) => `true peak ${x.truePeak.toFixed(2)} dBFS (the standard meter over the whole: ${x.meterTruePeak.toFixed(1)}; blocks missed by the recorder: ${x.missed})`;
      rows.push(`Ride's chorus at ${v}, over ${ride.seconds.toFixed(0)} s: ${tp(ride)}, sample peak ${ride.samplePeak.toFixed(1)} dBFS, ${ride.lufs.toFixed(1)} LUFS; ` +
        `the song at ${v} and your voice back at 100, over ${m.seconds.toFixed(0)} s: ${tp(m)}, sample peak ${m.samplePeak.toFixed(1)} dBFS, ${m.lufs.toFixed(1)} LUFS`);
    }
    check('peaks-held', all, rows.join('; '));
  }

  /* ---------------- Free sing's effects (Robert, 2 Dec) ---------------- */
  /* Each effect at each of its settings, the singer's real voice into the mic,
     Hear yourself at its top: the loudest peak at the speaker, between the
     samples, and how late the voice comes out against the mic, on the one
     clock (the app's own part of the delay: the phone adds its own). */
  if (want('fx-peaks', 'fx-delay', 'fx-changes')) {
    const SETS = [
      ['all off', { comp: 'off', eq: 'flat', echo: 'off', verb: 'off' }],
      ['as they start (Moderate, As it is, Off, Small room)', { comp: 'moderate', eq: 'flat', echo: 'off', verb: 'room' }],
      ...['gentle', 'moderate', 'strong'].map((v) => [`Compressor ${v}`, { comp: v, eq: 'flat', echo: 'off', verb: 'off' }]),
      ...['warm', 'bright', 'telephone'].map((v) => [`EQ ${v}`, { comp: 'off', eq: v, echo: 'off', verb: 'off' }]),
      ...['slap', 'eighth', 'long'].map((v) => [`Echo ${v}`, { comp: 'off', eq: 'flat', echo: v, verb: 'off' }]),
      ...['room', 'club', 'hall'].map((v) => [`Reverb ${v}`, { comp: 'off', eq: 'flat', echo: 'off', verb: v }]),
      ['all at their strongest', { comp: 'strong', eq: 'telephone', echo: 'long', verb: 'hall' }],
    ];
    let runs = 0;
    const sing = async (fx, vol) => {
      await page.goto(URL_APP + '?load=fx' + ++runs + '#/sing/free');
      await page.waitFor(`!!document.querySelector('#free-start')`, 10000);
      await page.eval(`localStorage.setItem('rp.fx', ${JSON.stringify(JSON.stringify(fx))}); localStorage.setItem('rp.monitor.on', '1'); localStorage.setItem('rp.monitor.vol', '${vol}')`);
      await page.goto(URL_APP + '?load=fxb' + runs + '#/sing/free');
      await page.waitFor(`!!document.querySelector('#free-start')`, 10000);
      await page.tap('#free-start');
      await page.waitFor(`window.__probe.micLive() === 1`, 10000);
      await sleep(1500);
      const m = await recorded(() => sleep(6000), { mic: true });
      await page.tap('#free-start');
      await sleep(400);
      if (await page.eval(`!!document.querySelector('#free-throw')`)) await page.tap('#free-throw');
      return m;
    };
    const out = [];
    if (want('fx-peaks', 'fx-delay')) for (const [name, fx] of SETS) out.push({ name, fx, ...(await sing(fx, 100)) });
    const off = out[0]?.lag?.ms ?? NaN;
    const added = (r) => (r.lag ? r.lag.ms - off : NaN);
    if (want('fx-peaks')) {
      check('fx-peaks', out.every((r) => r.truePeak < -1 && r.samplePeak < -1 && r.seconds > 5),
        `Hear yourself at its top, the voice loud: the loudest peak, between the samples, ${out.map((r) => `${r.name} ${r.truePeak.toFixed(1)} dB`).join('; ')} (never over -1 dB)`);
    }
    if (want('fx-delay')) {
      /* your own voice on time: EQ, Echo and Reverb add nothing; the Compressor, offered
         since Robert's 3 Dec decision (starting at Moderate), adds its own 6 ms (measured
         2 Dec, at every setting) and no more, as its line says; each matched clearly (the
         voice, not its echo) */
      const comp = (r) => !!r.fx.comp && r.fx.comp !== 'off';
      check('fx-delay', out.every((r) => r.lag && r.lag.match > 0.3) && out.every((r) => (comp(r) ? added(r) > 5 && added(r) < 7 : Math.abs(added(r)) < 0.5)) && off < 5,
        `the voice comes out ${off.toFixed(1)} ms after the mic with the effects all off (the app's own part); added by each: ` +
        out.slice(1).map((r) => `${r.name} ${added(r) >= 0 ? '+' : ''}${added(r).toFixed(1)} ms`).join('; '));
    }
    if (want('fx-changes')) {
      /* each choice changes what you hear, the way its name says, against them all off,
         with Hear yourself at an everyday 25 (at its top the ceiling holds the voice back
         all the time, which hides what an EQ does) */
      const at25 = [];
      await sing(SETS[0][1], 25); /* a first run, not counted: the first recording of a page warms up */
      /* the echoes and rooms (and them all off) sung several times: now and then a recording
         follows the mic a little less closely (0.997 where it is 1.000 otherwise; with them
         all off too, so not the effects), which can only add to what isn't the voice
         straight, never take away, so the cleanest counts: four times for them all off and
         the small room (the quietest), three for the rest */
      for (const [name, fx] of SETS.filter(([n]) => (process.env.FX_EQONLY ? /^(all off|EQ )/ : /^(all off|EQ |Echo |Reverb )/).test(n))) {
        let r = await sing(fx, 25);
        const times = /^EQ /.test(name) ? 1 : /^(all off|Reverb room)/.test(name) ? 4 : 3;
        for (let t = 1; t < times; t++) { const again = await sing(fx, 25); if (again.lag && r.lag && again.lag.wet < r.lag.wet) r = { ...r, lag: { ...r.lag, wet: again.lag.wet } }; }
        at25.push({ name, fx, ...r });
      }
      const by = (name) => at25.find((r) => r.name === name)?.lag ?? null;
      const o0 = by('all off');
      /* each EQ against them all off, band by band, as its settings say (the old app's:
         low shelf at 220 Hz, a bump at 2.2 kHz, a high shelf at 6 kHz), within 1 dB: the
         measure itself agrees with them to half a dB, and Like a phone with its cuts swapped
         (-20 and -18 dB for -18 and -20) must not pass */
      const want3 = { 'EQ warm': [4, -2, -3], 'EQ bright': [-2, 1.5, 5], 'EQ telephone': [-18, 8, -20] };
      const eqs = Object.entries(want3).map(([name, [lo, mi, hi]]) => {
        const r = by(name), d = r && o0 ? [r.blow - o0.blow, r.b2200 - o0.b2200, r.b9k - o0.b9k] : [NaN, NaN, NaN];
        const e = o0 ? o0.expect({ low: lo, mid: mi, high: hi }) : [NaN, NaN, NaN];
        const ok = d.every((v, k) => Math.abs(v - e[k]) <= 1);
        return { name, d, e, ok };
      });
      /* each echo and room: how loud what isn't your voice straight through should be, from
         the old app's settings. An echo: each repeat `wet` loud, each next one `fb` as loud as
         the last, so wet^2 / (1 - fb^2) of the voice. A room: the browser makes every room as
         loud as its length (the Web Audio standard: an echo pattern of n samples comes out
         n x 0.00125^2 x (44100 / rate)^2 as loud as what goes in), at `wet`. */
      const R = o0?.rate ?? 48000, cal = (0.00125 * 44100) / R;
      const should = { 'Echo slap': [0.28, 0.15], 'Echo eighth': [0.3, 0.32], 'Echo long': [0.32, 0.45], 'Reverb room': [0.2, 0.9], 'Reverb club': [0.28, 1.7], 'Reverb hall': [0.34, 3] };
      const tails = at25.filter((r) => /^(Echo|Reverb) /.test(r.name)).map((r) => {
        const [w, x] = should[r.name];
        const p = /^Echo/.test(r.name) ? (w * w) / (1 - x * x) : w * w * Math.floor(R * x) * cal * cal;
        return { name: r.name, more: r.lag.tail - o0.tail, wet: r.lag.wet, e: 10 * Math.log10(p) };
      });
      /* within 2 dB of that, and each clear of what the measure finds with them all off (3 dB) */
      check('fx-changes', !!o0 && eqs.every((e) => e.ok) && tails.every((x) => Math.abs(x.wet - x.e) <= 2 && x.e > o0.wet + 3),
        `against them all off, low / middle / high, measured (should be): ${eqs.map((e) => `${e.name} ${e.d.map((v, k) => `${(v >= 0 ? '+' : '') + v.toFixed(1)} (${(e.e[k] >= 0 ? '+' : '') + e.e[k].toFixed(1)})`).join(' / ')} dB`).join('; ')}; ` +
        `what isn't the voice straight, while singing, measured (should be; all off ${o0?.wet.toFixed(1)} dB): ${tails.map((x) => `${x.name} ${x.wet.toFixed(1)} (${x.e.toFixed(1)}) dB`).join(', ')}; ` +
        `in the quiet after the voice: ${tails.map((x) => `${x.name} +${x.more.toFixed(1)} dB`).join(', ')}`);
      if (process.env.FX_OUT) writeFileSync(process.env.FX_OUT.replace(/\.json$/, '-25.json'), JSON.stringify(at25.map(({ name, lag }) => ({ name, lag })), null, 1));
    }
    if (process.env.FX_OUT) writeFileSync(process.env.FX_OUT, JSON.stringify(out.map(({ name, fx, truePeak, samplePeak, lufs, lag }) => ({ name, fx, truePeak, samplePeak, lufs, lag })), null, 1));
  }

  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (want(name) && !said.has(name)) check(name, false, why);
} finally {
  await env.close();
  server.close();
  rmSync(tmp, { recursive: true, force: true });
}
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
