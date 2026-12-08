/* Big build 8, Part 1: prove the LIVE separator refuses the 6th split of a
   day (Robert's limit, 5, from Team). Signs in as a test account (the test
   outsider by default, who doesn't split songs in the checks), then sends the
   shortest song the separator takes (about 1.5 s of a real recording) again
   and again. Each job that starts is cancelled at once through the
   separator's own DELETE, so it holds nobody's turn and the GPU stops early.
   Stops at the first refusal, or after 7 tries.
   Prints each try, and how many started before the refusal. Run only with
   Robert's yes: every started split is a little GPU time.
   Run: node scripts/split-limit-live.mjs path/to/real-recording.mp3 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SEPARATOR_URL, SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { OUTSIDER_EMAIL, password } from '../tests/test-account.mjs';

const src = process.argv[2];
if (!src) throw new Error('give a real recording');
const dir = mkdtempSync(join(tmpdir(), 'rp-limit-'));
const clip = join(dir, 'clip.mp3');
execFileSync(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-y', '-ss', '20', '-t', '1.5', '-i', src, '-ac', '1', '-b:a', '64k', clip]);
const body = readFileSync(clip);

const email = process.env.RP_EMAIL || OUTSIDER_EMAIL;
const s = await (await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: SUPABASE_KEY, 'content-type': 'application/json' },
  body: JSON.stringify({ email, password: password(email) }) })).json();
if (!s.access_token) throw new Error('could not sign in');
const auth = { authorization: 'Bearer ' + s.access_token };

let started = 0;
for (let i = 1; i <= 7; i++) {
  const r = await fetch(SEPARATOR_URL + '/jobs', { method: 'POST', headers: { ...auth, 'content-type': 'audio/mpeg' }, body });
  const j = await r.json().catch(() => ({}));
  if (r.status === 202 && j.job) {
    started++;
    await fetch(SEPARATOR_URL + '/jobs/' + j.job, { method: 'DELETE', headers: auth }).catch(() => null);
    console.log(JSON.stringify({ try: i, status: r.status, started: true, at: new Date().toISOString() }));
    continue;
  }
  console.log(JSON.stringify({ try: i, status: r.status, error: j.error ?? null, at: new Date().toISOString() }));
  if (r.status === 429 && j.error === 'daily limit') break;
  if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 3000)); i--; continue; }   /* one at a time: the cancel hasn't landed yet */
  break;
}
console.log(JSON.stringify({ account: email.replace(/@.*/, '@…'), started_before_refusal: started }));
