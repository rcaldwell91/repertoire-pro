import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/* Robert, 9 Dec (Big build 12): a song's split voice and music are never downloadable; takes can be. The only
   place the app hands a file to the phone's downloads is data/download.ts, and it saves a take only. */
const SRC = new URL('..', import.meta.url).pathname;
const files = (d: string): string[] => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) && !/\.test\./.test(f) ? [p] : [];
});

describe('what can be downloaded (Big build 12)', () => {
  it('only data/download.ts saves a file to the phone, and it takes a take, never a song or its split', () => {
    const where = files(SRC).filter((p) => /\.download\s*=|\bdownload=\{|\bdownload="/.test(readFileSync(p, 'utf8')));
    expect(where.map((p) => p.slice(SRC.length))).toEqual(['data/download.ts']);
    const d = readFileSync(join(SRC, 'data/download.ts'), 'utf8');
    expect(d).toMatch(/export async function downloadTake\(t: StoredTake\)/);
    expect(d).not.toMatch(/\bvoice\b|\bmusic\b|songs'|getSong/);
  });
});
