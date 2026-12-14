/* Robert, Big build 4, Part 4: Day 1 versus now. Online, signed in as the
   test singer (RP_ONLINE=1). Takes are put on this phone as the exercise
   screen keeps them (a recording, its piano notes and its score); the run is
   on the account and removed at the end, and so are any takes.
   - A program's first week: the Today card asks for a first take of its day-1
     exercise (Match the note in Pitch and top range), with a way to sing it.
   - Nothing is kept without Save take: opening the exercise and coming back
     keeps no take. A take of another exercise is not the first take.
   - Kept: it says so.
   - At a checkpoint (week 1) with a first take: it asks for a new one; then
     both scores, and both takes heard, one after the other (the probe sees
     both recordings started, by their lengths).
   - The progress page shows both at the week 1 mark.
   - Pages at 360; every word from the copy.
   Prints one line per check; exits 1 if any fails. */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { dayOf } from '../src/core/streak.ts';
import { addDays } from '../src/core/weeks.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { clearTestResults, EMAIL, password } from './test-account.mjs';
import { clearTestTakes } from './clear-test-takes.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ALL = ['day1-asks', 'day1-no-auto-keep', 'day1-other-ex', 'day1-kept', 'mark-asks-again', 'mark-both-scores', 'mark-hears-both', 'progress-mark',
  'pages-360', 'pages-words', 'no-page-errors'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (process.env.RP_ONLINE !== '1') {
  console.log('FAIL setup: run with RP_ONLINE=1 (it signs in as the test singer)');
  process.exit(1);
}
function rest(method, path, token, body) {
  const out = execFileSync('curl', ['-sS', '-w', '\n%{http_code}', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY,
    ...(token ? ['-H', 'authorization: Bearer ' + token] : []), '-H', 'content-type: application/json', '-H', 'prefer: return=representation', ...(body ? ['--data', JSON.stringify(body)] : [])], { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not json */ }
  return { status: Number(out.slice(i + 1)), json };
}
const S = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json;
if (!S?.access_token) { console.log('FAIL setup: could not sign in as the test singer'); process.exit(1); }
const ME = S.user.id, TOKEN = S.access_token;
const T0 = new Date(Date.now() - 1000).toISOString();
const today = dayOf(Date.now());
const NAME = copy.ex.match.name;
const openRuns = () => rest('GET', `/rest/v1/program_runs?select=id&student_id=eq.${ME}&ended_at=is.null`, TOKEN).json ?? [];
const endAll = () => { for (const r of openRuns()) rest('PATCH', `/rest/v1/program_runs?id=eq.${r.id}`, TOKEN, { ended_at: new Date().toISOString() }); };
const startRun = (started) => { endAll(); return rest('POST', '/rest/v1/program_runs', TOKEN, { student_id: ME, program: 'pitchtop', started_on: started, adjust: 'ask', moves: {}, baseline: {} }).json?.[0]; };
const clearProgramsSince = (since) => rest('POST', '/rest/v1/rpc/clear_my_test_programs', TOKEN, { since });

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: process.env.RP_MIC, allowMic: true, online: true });
const { page } = env;
await page.addInitScript(PROBE);
let loads = 0;
const go = async (hash, ready, ms = 15000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const fits = () => page.eval(`document.documentElement.scrollWidth <= window.innerWidth + 1`);
/* takes as the exercise screen keeps them: a short tone of a given length, its piano notes, its score */
const putTakes = (takes) => page.eval(`(async () => {
  const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
    q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
    q.onsuccess = () => ok(q.result); q.onerror = no; });
  const wavOf = (secs) => { const n = Math.round(48000 * secs), dv = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, 48000, true); dv.setUint32(28, 96000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.sin((2 * Math.PI * 262 * i) / 48000) * 8000, true);
    return new Blob([dv.buffer], { type: 'audio/wav' }); };
  const T = ${JSON.stringify(takes)};
  await new Promise((ok) => { const t = db.transaction('takes', 'readwrite');
    for (const x of T) t.objectStore('takes').put({ id: x.id, songId: 'ex:' + x.ex, songTitle: x.ex, created: x.created, audio: wavOf(x.secs), seconds: x.secs, songAt: 0,
      line: { t: new Float32Array([0, 0.5]), m: new Float32Array([60, 60]) }, anyOctave: false, rightPct: x.pct, sendTo: [], sent: [], owner: ${JSON.stringify(ME)},
      exercise: { id: x.ex, notes: [[60, 0.2, 0.6], [64, 0.9, 0.6]] } });
    t.oncomplete = ok; });
  db.close();
})()`);
const takesOf = (ex) => page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
  if (!db.objectStoreNames.contains('takes')) return 0;
  const all = await new Promise((ok) => { const r = db.transaction('takes').objectStore('takes').getAll(); r.onsuccess = () => ok(r.result); }); db.close();
  return all.filter((t) => t.songId === ${JSON.stringify('ex:')} + ${JSON.stringify(ex)}).length; })()`);
const wipeTakes = () => page.eval(`(async () => { const db = await new Promise((ok) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); });
  if (db.objectStoreNames.contains('takes')) await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); t.objectStore('takes').clear(); t.oncomplete = ok; }); db.close(); })()`);
const words = [];
const narrow = [];
const known = async () => { const w = await strayWords(page); if (w.length) console.log('  stray at ' + (await page.eval('location.hash')) + ': ' + w.join(' / ')); return w; };
const at = (day, h = 10) => new Date(`${day}T${String(h).padStart(2, '0')}:00:00`).getTime();

try {
  clearTestTakes();
  endAll();
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (!(await page.eval(`!!document.querySelector('#sign-out')`))) {
    await page.tap('#email');
    await page.type(EMAIL);
    await page.tap('#password');
    await page.type(password(EMAIL));
    await page.tap('#sign-in');
    if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
  }
  await page.eval(`Object.keys(localStorage).filter((k) => /^rp\\.(program|wrapup|ratings|rangeoffer|checkins|ticks)\\./.test(k)).forEach((k) => localStorage.removeItem(k)); localStorage.removeItem('rp.results')`);
  await wipeTakes();

  /* day 1 */
  startRun(today);
  await go('/home', `!!document.querySelector('#program-day')`);
  const asked = await page.waitFor(`!!document.querySelector('#day1-save')`, 8000);
  const askText = await text('#day1-save p');
  check('day1-asks', asked && askText === fill(copy.dayone.save, { ex: NAME }) && (await text('#day1-sing')) === fill(copy.dayone.go, { ex: NAME }), `"${askText}", "${await text('#day1-sing')}"`);
  words.push(...(await known()));
  if (!(await fits())) narrow.push('Train, day 1, at 390');
  await page.tap('#day1-sing');
  const opened = await page.waitFor(`location.hash.includes('match') && !!document.querySelector('h1')`, 8000);
  await sleep(1500);
  await go('/home', `!!document.querySelector('#program-day')`);
  await sleep(1200);
  const none = await takesOf('match');
  check('day1-no-auto-keep', opened && none === 0 && (await page.eval(`!!document.querySelector('#day1-save')`)), `opened ${NAME}: ${opened}; takes kept without Save take: ${none}; still asked`);

  await putTakes([{ id: 'd1-mum', ex: 'mum', created: Date.now() - 60e3, secs: 1.5, pct: 50 }]);
  await go('/home', `!!document.querySelector('#program-day')`);
  await sleep(1200);
  check('day1-other-ex', await page.eval(`!!document.querySelector('#day1-save')`), 'a take of Mum is not the first take of Match the note');

  await putTakes([{ id: 'd1-first', ex: 'match', created: Date.now() - 30e3, secs: 2.25, pct: 62 }]);
  await go('/home', `!!document.querySelector('#program-day')`);
  const kept = await page.waitFor(`document.querySelector('#day1-kept')?.textContent === ${JSON.stringify(copy.dayone.kept)}`, 8000);
  check('day1-kept', kept && !(await page.eval(`!!document.querySelector('#day1-save')`)), `"${await text('#day1-kept')}"`);

  /* week 1's checkpoint: day 7 */
  const start = addDays(today, -6);
  startRun(start);
  await wipeTakes();
  await putTakes([{ id: 'd1-first', ex: 'match', created: at(start), secs: 2.25, pct: 62 }]);
  await page.eval(`localStorage.removeItem('rp.program.${ME}')`);
  await go('/home', `!!document.querySelector('#program-day')`);
  const again = await page.waitFor(`!!document.querySelector('#day1-now')`, 8000);
  const againText = await page.eval(`document.querySelector('#day1-now p')?.textContent`);
  check('mark-asks-again', again && (await text('#day1-now h3')) === copy.dayone.title && againText === fill(copy.dayone.again, { ex: NAME }) && (await page.eval(`!!document.querySelector('#day1-now #day1-sing')`)),
    `day 7: "${await text('#day1-now h3')}" / "${againText}"`);
  words.push(...(await known()));

  await putTakes([{ id: 'd1-now', ex: 'match', created: Date.now() - 20e3, secs: 3.5, pct: 78 }]);
  await go('/home', `!!document.querySelector('#program-day')`);
  const both = await page.waitFor(`!!document.querySelector('#day1-now .day1-both')`, 8000);
  const f = await text('#day1-now .day1-first'), n = await text('#day1-now .day1-now');
  check('mark-both-scores', both && f === fill(copy.dayone.first, { v: fill(copy.dayone.pct, { v: 62 }) }) && n === fill(copy.dayone.now, { v: fill(copy.dayone.pct, { v: 78 }) }), `"${f}" and "${n}"`);
  await page.waitFor(`!document.querySelector('#day1-now button[id^="day1-hear"]')?.disabled`, 5000);
  await page.eval(`window.__probe.starts.length = 0`);
  await page.tap('#day1-now button[id^="day1-hear"]');
  const playing = await page.waitFor(`document.querySelector('#day1-now button[id^="day1-hear"]')?.textContent === ${JSON.stringify(copy.dayone.stop)}`, 5000);
  const heard = await page.waitFor(`window.__probe.starts.some((d) => Math.abs(d.seconds - 2.25) < 0.05) && window.__probe.starts.some((d) => Math.abs(d.seconds - 3.5) < 0.05)`, 20000);
  const ended = await page.waitFor(`document.querySelector('#day1-now button[id^="day1-hear"]')?.textContent === ${JSON.stringify(copy.dayone.hear)}`, 25000);
  const decoded = await page.eval(`window.__probe.starts.map((d) => Math.round(d.seconds * 100) / 100)`);
  check('mark-hears-both', playing && heard && ended, `playing ${playing}; both takes started (2.25 s and 3.5 s): ${heard} (${JSON.stringify(decoded)}); ended ${ended}`);
  words.push(...(await known()));

  await go('/profile/program', `!!document.querySelector('#program-progress')`);
  const mark = await page.waitFor(`!!document.querySelector('.day1-mark[data-mark="7"] .day1-both')`, 8000);
  check('progress-mark', mark && (await text('.day1-mark[data-mark="7"] .day1-first')) === f && (await text('.day1-mark[data-mark="7"] .day1-now')) === n, `at the week 1 mark: ${mark}`);
  words.push(...(await known()));
  if (!(await fits())) narrow.push('progress at 390');

  await page.c.send('Emulation.setDeviceMetricsOverride', { width: 360, height: 780, deviceScaleFactor: 2, mobile: true });
  for (const [h, ready] of [['/home', '#day1-now'], ['/profile/program', '#program-progress']]) {
    await go(h, `!!document.querySelector('${ready}')`);
    await sleep(500);
    if (!(await fits())) narrow.push(h + ' at 360');
  }
  check('pages-360', narrow.length === 0, narrow.join(', ') || 'Train and progress fit at 390 and 360');
  check('pages-words', words.length === 0, words.length ? 'not from the copy: ' + [...new Set(words)].join(' | ') : 'every word from the copy');
  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const done = new Set(results.map((r) => r.name));
  for (const n of ALL) if (!done.has(n)) check(n, false, why);
} finally {
  try {
    await wipeTakes().catch(() => {});
    const t = clearTestTakes();
    const gone = clearProgramsSince(T0);
    const res = clearTestResults(SUPABASE_URL, SUPABASE_KEY, TOKEN, T0);
    console.log(`cleaned up: ${gone.json} program runs (${gone.status}); ${t.rows} take rows and ${t.files} recordings online; ${res.line}`);
    if (gone.status >= 300) results.push({ name: 'cleanup', ok: false });
  } catch { /* best effort */ }
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
