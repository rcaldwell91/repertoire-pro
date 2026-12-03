/* Robert, 3 Dec, Part 8: Practise a part of a song. The part slowed down
   keeps its pitch, and a change of key moves every note by exactly that and
   keeps the length. Measured on a real voice (the separator's voice output
   for one song, RP_SPLIT), by its own pitch reader here (autocorrelation,
   not the method under test): the middle of each note sung, before and
   after. Prints one line per check; exits 1 if any fails. */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/* the code of the app under test: APP_DIR's own sources when a build is named
   (the broken builds of scripts/mutate-app.mjs), else this checkout's */
const SRC = process.env.APP_DIR ? resolve(process.env.APP_DIR, '..', 'src') : fileURLToPath(new URL('../src', import.meta.url));
const { practisePart } = await import(pathToFileURL(resolve(SRC, 'core/stretch.ts')).href);

const RATE = 44100;
const PREFIX = process.env.RP_SPLIT || '';
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (!existsSync(`${PREFIX}-voice.mp3`)) {
  console.log('FAIL setup: RP_SPLIT must name the separator\'s output for one song');
  process.exit(1);
}
/* 12 seconds of the real voice, from 40 s in, mono */
const raw = execFileSync('ffmpeg', ['-v', 'error', '-ss', '40', '-t', '12', '-i', `${PREFIX}-voice.mp3`, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const voice = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4).slice();

/** each 46 ms frame's note (MIDI, fractional), where it is clearly sung */
function notes(x) {
  const N = 2048, out = [];
  const lo = Math.floor(RATE / 1000), hi = Math.ceil(RATE / 70);
  for (let s = 0; s + N + hi < x.length; s += 1024) {
    let e0 = 0;
    for (let i = 0; i < N; i++) e0 += x[s + i] * x[s + i];
    if (e0 / N < 1e-4) continue;
    let best = -1, bestL = 0;
    const r = new Float64Array(hi + 2);
    for (let L = lo; L <= hi + 1; L++) {
      let c = 0, e1 = 0;
      for (let i = 0; i < N; i++) { c += x[s + i] * x[s + i + L]; e1 += x[s + i + L] * x[s + i + L]; }
      r[L] = c / Math.sqrt(e0 * e1 + 1e-12);
    }
    for (let L = lo + 1; L <= hi; L++) if (r[L] > best && r[L] >= r[L - 1] && r[L] >= r[L + 1]) { best = r[L]; bestL = L; }
    if (best < 0.85) continue;
    const a = r[bestL - 1], b = r[bestL], c = r[bestL + 1];
    const L = bestL + (0.5 * (a - c)) / (a - 2 * b + c || 1);
    out.push(69 + 12 * Math.log2(RATE / L / 440));
  }
  return out;
}
const median = (v) => { const s = [...v].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const before = notes(voice);
const m0 = median(before);
const low0 = Math.min(...before);
/* the notes sung, before: the same half octave either side, read the same way */
const near0 = before.filter((m) => Math.abs(m - m0) <= 6);
const base = median(near0);
const share0 = near0.length / before.length;
console.log(`before: ${(share0 * 100).toFixed(0)}% of readings within half an octave of the middle note`);
const peak0 = voice.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
check('real-voice-read', before.length > 50, `${before.length} sung frames, middle note ${m0.toFixed(2)}`);

for (const [speed, key, name] of [[0.75, 0, 'slow-keeps-pitch'], [0.5, 0, 'half-speed-keeps-pitch'], [1, 2, 'key-up-2'], [1, -3, 'key-down-3'], [0.8, 4, 'slow-and-key-up-4']]) {
  const t0 = Date.now();
  const y = practisePart(voice, RATE, speed, key);
  const ms = Date.now() - t0;
  const all = notes(y);
  /* the notes sung: readings within half an octave of where they should be */
  const after = all.filter((m) => Math.abs(m - (m0 + key)) <= 6);
  /* a buzz from the joins reads as notes far below anything sung */
  const buzz = all.filter((m) => m < low0 + key - 2).length / Math.max(1, all.length);
  const shift = (median(after) - base) * 100;
  const len = y.length / voice.length;
  const peak = y.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
  check(name, Math.abs(shift - key * 100) <= 25 && Math.abs(len - 1 / speed) <= 0.01 && after.length / all.length >= share0 - 0.05 && buzz <= 0.05 && peak <= peak0 * 1.15,
    `moved ${shift.toFixed(0)} cents (want ${key * 100}), length x${len.toFixed(3)} (want x${(1 / speed).toFixed(3)}), ${after.length} of ${all.length} readings near the notes (before ${(share0 * 100).toFixed(0)}%), buzz ${(buzz * 100).toFixed(1)}%, peak ${peak.toFixed(2)} (was ${peak0.toFixed(2)}), ${ms} ms for 12 s`);
}
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
