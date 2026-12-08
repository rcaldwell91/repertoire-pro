/* Big build 8, Part 2: the scoring accuracy audit's key cases, as a
   standing check. Runs the lab (tests/lab-accuracy.mjs) on the key
   exercises (one of each way of scoring), both real voices, clean and in
   made-up room noise and a quiet and a very quiet voice, then checks the standard
   (scripts/accuracy-report.mjs STANDARD, all drafts):
   - every right take (on the note, and inside the band) scores 90% or more;
   - every take past the band, or a half step off, scores 10% or less;
   - under 2% of notes judged wrongly either way;
   - the same score when the mic starts a little later;
   - in the room conditions, a right take 85%+, a half step off 15% or
     less, or the take refused as too noisy.
   Needs RP_VOICES, RP_MUSIC and CREPE_DIR as the lab does. Prints a line
   per check; exits 1 if any fails. */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const OUT = mkdtempSync(join(tmpdir(), 'rp-acc-check-'));
const KEY = process.env.KEY || 'mum,run5,chrom,sustain,interval,match,holdnote,matchtone';
const r = spawnSync(process.execPath, ['--import', './scripts/ai/ts-register.mjs', 'tests/lab-accuracy.mjs'], {
  cwd: WEB, env: { ...process.env, OUT, IDS: KEY, KEY, CONDS: process.env.CONDS || 'clean,noise,quiet20,quiet30' }, stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 26,
});
const report = spawnSync(process.execPath, ['--import', join(WEB, 'scripts/ai/ts-register.mjs'), join(WEB, 'scripts/accuracy-report.mjs'), join(OUT, 'accuracy.jsonl'), '--json', join(OUT, 'report.json')], { encoding: 'utf8' });
if (r.status !== 0 || report.status !== 0) {
  console.log('FAIL setup: the lab did not run (RP_VOICES, RP_MUSIC, CREPE_DIR?)');
  process.exit(1);
}
const rows = JSON.parse(readFileSync(join(OUT, 'report.json'), 'utf8'));
let failed = 0;
for (const x of rows) {
  const ok = x.group === 'judge';
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${x.id} level ${x.level} - cents within ${x.centsP95} on 95% of notes; false wrong ${x.falseWrong}, false right ${x.falseRight}; ` +
    `right takes at least ${Math.round(100 * x.rightMin)}%, wrong takes at most ${Math.round(100 * x.wrongMax)}%; same on a later start ${x.repeat}` +
    (x.roomBad.length ? `; room: ${x.roomBad.join(', ')}` : ''));
}
console.log(failed ? `\n${failed} of ${rows.length} checks FAILED` : `\nall ${rows.length} checks passed`);
process.exit(failed ? 1 : 0);
