/* Times real song splits on the separator (Big build 6, Part 3), each from a
   cold start as a singer's first split of the day would be: upload accepted,
   first 30 seconds ready, all done. As the test singer only; each job is
   cancelled through the separator's own DELETE afterwards (the app's own
   clean-up), so nothing is left. Cost is worked out separately from the GPU
   service's prices (the billing report can't be read from this machine).
   Run: node scripts/split-cost.mjs file.mp3 [file2.mp3 ...]
   Prints one JSON line per song. */
import { readFileSync } from 'node:fs';
import { SEPARATOR_URL } from '../src/data/config.ts';
import { signedIn } from '../tests/ai-call.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { token } = await signedIn();
const auth = { authorization: 'Bearer ' + token };
const files = process.argv.slice(2);
for (const [i, f] of files.entries()) {
  /* a cold start each time: the GPU copy lets go 60 s after its last job */
  if (i > 0) await sleep(150_000);
  const body = readFileSync(f);
  const t0 = Date.now();
  const r = await fetch(SEPARATOR_URL + '/jobs', { method: 'POST', headers: { ...auth, 'content-type': 'audio/mpeg' }, body });
  const j = await r.json().catch(() => ({}));
  if (r.status !== 202 || !j.job) {
    console.log(JSON.stringify({ file: f, error: r.status + ' ' + JSON.stringify(j) }));
    continue;
  }
  const accepted = (Date.now() - t0) / 1000;
  let first30 = null, done = null, last = null;
  while ((Date.now() - t0) / 1000 < 900) {
    await sleep(1000);
    const s = await (await fetch(SEPARATOR_URL + '/jobs/' + j.job, { headers: auth })).json().catch(() => null);
    if (!s) continue;
    last = s;
    const now = (Date.now() - t0) / 1000;
    if (first30 == null && s.first30_ready) first30 = now;
    if (s.error || s.stage === 'done' || (s.ready ?? []).includes('voice') && (s.ready ?? []).includes('music')) {
      done = now;
      break;
    }
  }
  await fetch(SEPARATOR_URL + '/jobs/' + j.job, { method: 'DELETE', headers: auth }).catch(() => null);
  console.log(JSON.stringify({ file: f, song_s: last?.seconds ?? null, chunks: last?.chunks ?? null, accepted_s: accepted, first30_s: first30, done_s: done, stage: last?.stage, error: last?.error ?? null, finished_utc: new Date().toISOString() }));
}
