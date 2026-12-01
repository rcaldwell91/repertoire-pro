/* Free sing's "On the note" (1 Dec), measured on real singers: how close
   held notes sit to the nearest note, as the app reads them. Reads the
   singers' lines saved by tests/lab-songmap.mjs (LINES_OUT=dir), real songs
   kept outside the repo:
     LINES_IN=dir node tests/lab-free.mjs
   A held note: every reading in the window within half a step of one note.
   For each window length, the average of the window against its note, in
   cents: the share within 10, 15, 20, 25 and 30 cents. core/freesing's
   ON_WITHIN (20 cents) and READ_S (0.3 s) came from this. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ON_WITHIN, READ_S } from '../src/core/freesing.ts';

const DIR = process.env.LINES_IN || '';
const files = DIR ? readdirSync(DIR).filter((f) => /^map-(?!wide).*\.json$/.test(f)) : [];
if (!files.length) {
  console.log('FAIL setup: LINES_IN names a folder of lines saved by tests/lab-songmap.mjs (LINES_OUT)');
  process.exit(1);
}
console.log(`the app: on the note within ${Math.round(ON_WITHIN * 100)} cents, averaged over ${READ_S} s`);
for (const f of files) {
  const l = JSON.parse(readFileSync(join(DIR, f), 'utf8'));
  const m = l.m.map((x) => (x == null ? NaN : x));
  for (const winS of [0.15, 0.3, 0.5]) {
    const w = Math.round(winS / l.hop);
    const ds = [];
    for (let i = w; i < m.length; i++) {
      const seg = m.slice(i - w + 1, i + 1);
      if (!seg.every(Number.isFinite)) continue;
      const near = Math.round(seg[seg.length - 1]);
      if (!seg.every((x) => Math.abs(x - near) < 0.5)) continue;
      const avg = seg.reduce((a, b) => a + b, 0) / seg.length;
      ds.push(avg - Math.round(avg));
    }
    const abs = ds.map(Math.abs).sort((a, b) => a - b);
    const med = [...ds].sort((a, b) => a - b)[ds.length >> 1];
    const within = (c) => ((100 * abs.filter((x) => x <= c / 100).length) / abs.length).toFixed(0);
    console.log(`${f}, ${winS} s: ${ds.length} held | middle ${(100 * med).toFixed(0)} cents | within 10/15/20/25/30 cents: ` +
      [10, 15, 20, 25, 30].map(within).join('/') + '%');
  }
}
