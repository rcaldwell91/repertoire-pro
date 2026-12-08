/* Big build 8, Part 8: tone readings, measured first. Can the app read
   airiness, ring and loudness from the sound it already has (the mic as
   set up today, nothing changed), well enough to tell a singer about it?

   Real voices only (separated vocals of real songs, kept outside the repo;
   RP_VOICES=name:file:from,...). For each voice, eight stretches of its
   real singing, each read:
     - loudness: the level of the sung parts (dB below full scale);
     - airiness: cepstral peak prominence (CPP, dB), the usual measure of a
       breathy voice in voice clinics: lower is airier;
     - ring: energy from 2 to 4 kHz against 0 to 2 kHz (dB), where a
       singer's "ring" sits: higher is more ring.
   Under the conditions a phone meets (RP_MUSIC for real music in the room):
   clean; made-up room noise (pink, -35 dB); real music in the room (-12 dB
   under the voice); a quiet voice (-20 dB); a phone-like mic (cut below
   150 Hz and above 7 kHz).
   The test of a reading (draft): it is "reliable" if no condition moves it
   by more than a third of the difference between the two real singers,
   and it repeats (spread across one singer's stretches under that
   difference). "Not possible": it depends on something the app can't
   know (for loudness, how far the phone is and its mic level). Otherwise
   "shaky". Prints a table; doesn't pass or fail. */
import { spawnSync } from 'node:child_process';
import { pcm } from './voice.mjs';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const RATE = 48000;
const VOICES = (process.env.RP_VOICES || '').split(',').filter(Boolean).map((x) => { const [name, file, from] = x.split(':'); return { name, file, from: +(from || 0) }; });
const MUSIC = process.env.RP_MUSIC;

/* a real FFT (radix 2) */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) {
      const wr = Math.cos(a * k), wi = Math.sin(a * k);
      const xr = re[i + k + len / 2] * wr - im[i + k + len / 2] * wi, xi = re[i + k + len / 2] * wi + im[i + k + len / 2] * wr;
      re[i + k + len / 2] = re[i + k] - xr; im[i + k + len / 2] = im[i + k] - xi;
      re[i + k] += xr; im[i + k] += xi;
    }
  }
}
const N = 2048;
const hann = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
const rms = (x, a, n) => { let s = 0; for (let i = 0; i < n; i++) s += x[a + i] ** 2; return Math.sqrt(s / n); };

/** the three readings over a stretch: frames whose level is within 25 dB of its loudest (the sung parts) */
function readings(x) {
  const frames = [];
  for (let a = 0; a + N < x.length; a += N / 2) frames.push({ a, r: rms(x, a, N) });
  const top = Math.max(...frames.map((f) => f.r));
  const sung = frames.filter((f) => f.r > top * Math.pow(10, -25 / 20) && f.r > 1e-4);
  let loud = 0, cpp = 0, ring = 0;
  for (const f of sung) {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] = x[f.a + i] * hann[i];
    fft(re, im);
    const mag = Float64Array.from({ length: N / 2 }, (_, k) => Math.hypot(re[k], im[k]) + 1e-12);
    const band = (lo, hi) => { let s = 0; for (let k = Math.floor((lo * N) / RATE); k < Math.floor((hi * N) / RATE); k++) s += mag[k] ** 2; return s; };
    ring += 10 * Math.log10(band(2000, 4000) / band(50, 2000));
    /* the cepstrum: the FFT of the log spectrum; the peak between 60 and 1000 Hz of pitch, over the line under it */
    const cre = new Float64Array(N), cim = new Float64Array(N);
    for (let k = 0; k < N / 2; k++) { cre[k] = 20 * Math.log10(mag[k]); cre[N - 1 - k] = cre[k]; }
    fft(cre, cim);
    const ceps = Float64Array.from({ length: N / 2 }, (_, q) => 20 * Math.log10(Math.hypot(cre[q], cim[q]) + 1e-9));
    const qlo = Math.floor(RATE / 1000), qhi = Math.floor(RATE / 60);
    let pk = qlo;
    for (let q = qlo; q <= qhi; q++) if (ceps[q] > ceps[pk]) pk = q;
    /* the regression line over the quefrency range */
    let sx = 0, sy = 0, sxx = 0, sxy = 0, n = 0;
    for (let q = qlo; q <= qhi; q++) { sx += q; sy += ceps[q]; sxx += q * q; sxy += q * ceps[q]; n++; }
    const b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a0 = (sy - b * sx) / n;
    cpp += ceps[pk] - (a0 + b * pk);
    loud += 20 * Math.log10(f.r);
  }
  const k = Math.max(1, sung.length);
  return { loud: loud / k, air: cpp / k, ring: ring / k, frames: sung.length };
}

function condition(x, c, music) {
  if (c === 'clean') return x;
  if (c === 'quiet') return x.map((v) => v * 0.1);
  if (c === 'noise') {
    const n = pcm(FFMPEG, `anoisesrc=c=pink:a=0.0178:d=${(x.length / RATE).toFixed(2)}`, [], ['-f', 'lavfi']);
    return x.map((v, i) => v + (n[i] ?? 0));
  }
  if (c === 'music') return x.map((v, i) => v + 0.25 * (music[i % music.length] ?? 0));
  if (c === 'phone') {
    const r = spawnSync(FFMPEG, ['-v', 'error', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-af', 'highpass=f=150,lowpass=f=7000', '-f', 'f32le', '-'], { input: Buffer.from(x.buffer), maxBuffer: 1 << 30 });
    return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length / 4);
  }
  return x;
}

const CONDS = ['clean', 'noise', 'music', 'quiet', 'phone'];
const music = MUSIC ? pcm(FFMPEG, MUSIC) : new Float32Array(RATE);
const table = {};
for (const v of VOICES) {
  const all = pcm(FFMPEG, v.file, [], ['-ss', String(v.from), '-t', '40']);
  const parts = Array.from({ length: 8 }, (_, i) => all.subarray(i * 5 * RATE, (i + 1) * 5 * RATE));
  table[v.name] = {};
  for (const c of CONDS) table[v.name][c] = parts.map((p) => readings(condition(Float32Array.from(p), c, music)));
}
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const sd = (a) => Math.sqrt(mean(a.map((x) => (x - mean(a)) ** 2)));
const names = Object.keys(table);
const out = {};
for (const key of ['loud', 'air', 'ring']) {
  const byVoice = names.map((n) => mean(table[n].clean.map((r) => r[key])));
  const between = Math.abs(byVoice[0] - (byVoice[1] ?? byVoice[0]));
  const spread = Math.max(...names.map((n) => sd(table[n].clean.map((r) => r[key]))));
  const moves = Object.fromEntries(CONDS.slice(1).map((c) => [c, Math.max(...names.map((n) => Math.abs(mean(table[n][c].map((r) => r[key])) - mean(table[n].clean.map((r) => r[key])))))]));
  const worst = Math.max(...Object.values(moves));
  const verdict = key === 'loud' ? 'not possible' : between > 0 && worst <= between / 3 && spread < between ? 'reliable' : 'shaky';
  out[key] = { voices: Object.fromEntries(names.map((n, i) => [n, +byVoice[i].toFixed(1)])), between: +between.toFixed(1), spread: +spread.toFixed(1),
    moves: Object.fromEntries(Object.entries(moves).map(([c, m]) => [c, +m.toFixed(1)])), verdict };
  console.log(`${key}: singers ${JSON.stringify(out[key].voices)} (apart ${out[key].between} dB); spread within one singer ${out[key].spread}; moved by ${JSON.stringify(out[key].moves)} -> ${verdict}`);
}
console.log(JSON.stringify(out));
