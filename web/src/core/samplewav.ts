/* A sample take's sound for the coach-side preview (Build 16, Part 8). Sample data has no real recordings, so a take
   is a short made-up line: a soft tone moving through a few notes, with a little vibrato. This only makes the file's
   bytes (a plain WAV); playing it goes through the conductor like any take, so it stops when tapped again, when the
   screen goes, and when the app is hidden. */
const RATE = 16000;

/** about `seconds` (2 to 6) of a sample line; `seed` picks its key */
export function sampleWav(seconds: number, seed: number): Uint8Array<ArrayBuffer> {
  const len = Math.min(6, Math.max(2, seconds));
  const n = Math.round(len * RATE);
  const steps = [0, 2, 4, 5, 7, 5, 4, 2];
  const base = 220 * Math.pow(2, (Math.abs(seed) % 5) / 12);
  const out = new Uint8Array(new ArrayBuffer(44 + n * 2));
  const v = new DataView(out.buffer);
  const str = (at: number, s: string) => [...s].forEach((ch, i) => v.setUint8(at + i, ch.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true);
  v.setUint32(28, RATE * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 2, true);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const step = steps[Math.min(steps.length - 1, Math.floor((t / len) * steps.length))];
    const f = base * Math.pow(2, step / 12) * (1 + 0.012 * Math.sin(2 * Math.PI * 5.5 * t));
    phase = (phase + f / RATE) % 1;
    const tri = 4 * Math.abs(phase - 0.5) - 1;
    const env = Math.min(1, t / 0.08, (len - t) / 0.15);
    v.setInt16(44 + i * 2, Math.round(tri * env * 0.25 * 32767), true);
  }
  return out;
}
