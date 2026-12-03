/* Slow a part down without changing its pitch, and change its key without
   changing its speed (Robert, 3 Dec, Part 8: Practise a part of a song).
   Done to the part's samples before it plays, so the sound engine and the
   mic set-up are untouched: the result is played like any song part.

   Time: WSOLA (waveform-similarity overlap-add). Windows of 100 ms are
   laid down every half window; each is taken from near where the slower or
   faster clock says, nudged by up to 15 ms to the place whose waveform
   best continues the last one, so the joins don't beat (measured on a real
   voice, tests/part-sound.test.mjs: 40 ms windows and 10 ms made a buzz). Pitch is unchanged
   because the waveform inside each window is played as it was.
   Key: stretch by the key's ratio, then read the result back that much
   faster (a resample): the length comes back, and the pitch moves.

   No imports: run as it is by the checks (tests/part.test.mjs). */

/** 2^(semitones/12) */
export function ratioOf(semitones: number): number {
  return Math.pow(2, semitones / 12);
}

/** Stretch `x` so it lasts 1/tempo as long (tempo 0.5: twice as long), pitch unchanged. */
export function stretchTime(x: Float32Array, tempo: number, rate: number): Float32Array {
  if (Math.abs(tempo - 1) < 1e-6) return x.slice();
  const N = 2 * Math.round(0.05 * rate);         // window, 100 ms, even
  const Hs = N / 2;                               // laid down every half window
  const Ha = Hs * tempo;                          // read on this far each time
  const D = Math.round(0.015 * rate);             // may move by up to 15 ms
  const outLen = Math.max(0, Math.floor(x.length / tempo));
  const y = new Float32Array(outLen + N);
  const norm = new Float32Array(outLen + N);
  const w = new Float32Array(N);
  for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
  const at = (i: number) => (i >= 0 && i < x.length ? x[i] : 0);
  let prev = 0;                                    // where the last window was read from
  for (let k = 0; k * Hs < outLen; k++) {
    const ideal = Math.round(k * Ha);
    let best = ideal;
    if (k > 0) {
      /* the natural continuation of the last window, and the place near
         `ideal` most like it (compared every 8th sample, every 2nd offset) */
      const nat = prev + Hs;
      let bestC = -Infinity;
      for (let d = -D; d <= D; d += 2) {
        const p = ideal + d;
        let c = 0;
        for (let i = 0; i < N; i += 8) c += at(nat + i) * at(p + i);
        if (c > bestC) {
          bestC = c;
          best = p;
        }
      }
    }
    const o = k * Hs;
    for (let i = 0; i < N; i++) {
      y[o + i] += at(best + i) * w[i];
      norm[o + i] += w[i];
    }
    prev = best;
  }
  for (let i = 0; i < outLen; i++) if (norm[i] > 1e-3) y[i] /= norm[i];
  return y.subarray(0, outLen).slice();
}

/** Read `x` back `f` times as fast (cubic), so it lasts 1/f as long and every pitch is f times higher. */
export function resample(x: Float32Array, f: number): Float32Array {
  const n = Math.max(0, Math.floor(x.length / f));
  const y = new Float32Array(n);
  const at = (i: number) => x[Math.min(x.length - 1, Math.max(0, i))];
  for (let i = 0; i < n; i++) {
    const p = i * f;
    const j = Math.floor(p);
    const t = p - j;
    const a = at(j - 1), b = at(j), c = at(j + 1), d = at(j + 2);
    y[i] = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  }
  return y;
}

/** The part as practised: `speed` of its own speed (0.5 to 1) and moved by
    `semitones` (-6 to 6). Lasts length/speed; same pitch if semitones is 0. */
export function practisePart(x: Float32Array, rate: number, speed: number, semitones: number): Float32Array {
  const f = ratioOf(semitones);
  if (Math.abs(speed - 1) < 1e-6 && semitones === 0) return x.slice();
  const slow = stretchTime(x, speed / f, rate);
  return Math.abs(f - 1) < 1e-6 ? slow : resample(slow, f);
}

export const SPEEDS = [1, 0.9, 0.8, 0.7, 0.6, 0.5] as const;
export const KEY_LIMIT = 6;
