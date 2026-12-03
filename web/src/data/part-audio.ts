import { practisePart } from '../core/stretch';
import { toInt16, wav } from '../core/resample';

/* A part of a song made ready at another speed or key (Robert, 3 Dec,
   Part 8): the song's own voice and music, decoded, cut to the part,
   slowed or moved, and handed back as files to play like any song part.
   Done on the phone; nothing goes online. Mono (the two sides averaged). */

export interface ReadyPart {
  readonly urls: readonly [string, string];
  /** how long it lasts as it plays */
  readonly seconds: number;
}

async function decode(url: string): Promise<AudioBuffer> {
  const data = await (await fetch(url)).arrayBuffer();
  const ctx = new OfflineAudioContext(1, 1, 44100);
  return ctx.decodeAudioData(data);
}

function cut(b: AudioBuffer, start: number, end: number): Float32Array {
  const a = Math.max(0, Math.floor(start * b.sampleRate));
  const z = Math.min(b.length, Math.ceil(end * b.sampleRate));
  const out = new Float32Array(Math.max(0, z - a));
  for (let ch = 0; ch < b.numberOfChannels; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < out.length; i++) out[i] += d[a + i] / b.numberOfChannels;
  }
  return out;
}

/** Make the part ready; onProgress gets the real share done, 0 to 1. */
export async function readyPart(urls: readonly string[], start: number, end: number, speed: number, semitones: number,
  onProgress: (f: number) => void): Promise<ReadyPart> {
  const made: string[] = [];
  let seconds = 0;
  for (let i = 0; i < 2; i++) {
    const b = await decode(urls[i]);
    onProgress(i * 0.5 + 0.15);
    await new Promise((r) => setTimeout(r, 0));
    const y = practisePart(cut(b, start, end), b.sampleRate, speed, semitones);
    seconds = y.length / b.sampleRate;
    made.push(URL.createObjectURL(new Blob([wav([toInt16(y)], b.sampleRate)], { type: 'audio/wav' })));
    onProgress((i + 1) * 0.5);
  }
  return { urls: [made[0], made[1]], seconds };
}
