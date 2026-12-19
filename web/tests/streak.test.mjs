/* Robert, 3 Dec (Part B): the streak counts from the signed-in account, not
   the phone; take drafts belong to the signed-in person. Online, signed in as
   the test singer only (RP_ONLINE=1).
   - The streak shown is the one the account's own days give (its results and
     takes online, read here straight from the database), with any result of
     theirs this phone kept that never reached the account; a result this
     phone kept for no one does not count. A missed day is rest; two in a row
     start it fresh, with nothing said about it. Signed out: no streak.
   - A take draft kept on this phone by someone else (signed out) is not
     offered to the singer; the singer's own is.
   Prints one line per check; exits 1 if any fails. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve, resultsKeptOnPhone } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { dayOf, streakDays } from '../src/core/streak.ts';
import { LESSONS } from '../src/core/lessons.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const MIC = process.env.RP_MIC;
const ALL = ['streak-lesson-day', 'streak-from-account', 'streak-phone-unowned', 'streak-ends-quietly', 'streak-signed-out', 'draft-not-others', 'draft-own'];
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
  const out = execFileSync('curl', ['-sS', '-w', '\\n%{http_code}', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY,
    ...(token ? ['-H', 'authorization: Bearer ' + token] : []), '-H', 'content-type: application/json', ...(body ? ['--data', JSON.stringify(body)] : [])], { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not json */ }
  return { status: Number(out.slice(i + 1)), json };
}
const sess = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json;
const TOKEN = sess.access_token, ME = sess.user.id;
/* the account's own days, straight from the database */
const accountDays = () => {
  const r = rest('GET', `/rest/v1/results?select=created_at&student_id=eq.${ME}&limit=5000`, TOKEN).json ?? [];
  const t = rest('GET', `/rest/v1/takes?select=created_at&student_id=eq.${ME}&limit=5000`, TOKEN).json ?? [];
  /* and the days kept as dates only (Build 13: a free singer's practice), which the app counts too (14 Dec: without
     them the check expected a shorter streak than the app rightly showed) */
  const d = rest('POST', '/rest/v1/rpc/my_practice_days', TOKEN, {}).json;
  const dates = Array.isArray(d) ? d.map((x) => String(x).slice(0, 10)) : [];
  return [...[...r, ...t].map((x) => dayOf(x.created_at)), ...dates];
};
const ago = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d.toISOString(); };
const phone = (rows) => JSON.stringify(rows.map(([n, by]) => ({ kind: 'practice', label: 'Mum', app_ex_id: 'mum', created_at: ago(n), online: false, ...(by ? { by } : {}) })));
const want = (mine) => streakDays(new Set([...accountDays(), ...mine.map((n) => dayOf(ago(n)))]), dayOf(Date.now()));
const said = (n) => (n < 1 ? null : fill(n === 1 ? copy.streak.one : copy.streak.many, { n }));

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: MIC, allowMic: true, online: true });
const { page } = env;
/* made-up results stay on the phone (Big build 8); this check reads the account's own as it is */
await resultsKeptOnPhone(page);
let loads = 0;
const go = async (hash, ready, ms = 15000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const streakNow = async () => {
  await go('/home', `!!document.querySelector('h1')`);
  await sleep(2500);
  return page.eval(`document.querySelector('#streak .streak-n')?.textContent ?? null`);
};

try {
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  await page.tap('#email');
  await page.type(EMAIL);
  await page.tap('#password');
  await page.type(password(EMAIL));
  await page.tap('#sign-in');
  if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');

  /* Robert, 4 Dec: finishing a Learn lesson's check counts as a practice day. Today is
     emptied first (the test singer's own results of the last six hours, by the clean-up
     function), so the lesson is what makes today a practice day */
  {
    await page.eval(`localStorage.removeItem('rp.results')`);
    const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
    const since = new Date(Math.max(midnight.getTime(), Date.now() - 6 * 3600e3 + 60e3)).toISOString();
    rest('POST', '/rest/v1/rpc/clear_my_test_results', TOKEN, { since });
    /* the dates kept on the account (Build 13) go too: the test account's own, today and yesterday
       (clear_my_test_practice_days, 14 Dec; until it is in the database, today may stay a practice day, and this says so) */
    const datesCleared = rest('POST', '/rest/v1/rpc/clear_my_test_practice_days', TOKEN, {}).status === 200;
    const today = dayOf(Date.now());
    const empty = !accountDays().includes(today);
    const before = await streakNow();
    const L = LESSONS.find((l) => l.id === 'form');
    await go('/learn/lesson/form', `!!document.querySelector('#check-q')`);
    for (const q of L.check) {
      await page.waitFor(`document.querySelector('#check-q')?.textContent === ${JSON.stringify(q.q)}`, 5000);
      await page.tap(`.lesson-options .choice[data-i="${q.answer}"]`);
      await page.waitFor(`!!document.querySelector('#check-next:not(:disabled)')`, 5000);
      await page.tap('#check-next');
    }
    const saved = await page.waitFor(`document.querySelector('#check-saved')?.textContent === ${JSON.stringify(copy.learn.savedOnline)}`, 15000);
    const nowDays = accountDays();
    const after = await streakNow();
    check('streak-lesson-day', saved && empty && nowDays.includes(today) && after === said(streakDays(new Set(nowDays), today)) && after !== before,
      `today had no practice: ${empty} (emptied since ${since.slice(11, 16)} UTC; the dates kept on the account ${datesCleared ? 'cleared' : 'NOT cleared: the clean-up for them is not in the database yet'}` +
      `${empty ? '' : '; results older than six hours today can\'t be emptied, so this proves less'}); ` +
      `the streak before the lesson "${before}", after its check was saved to the account (${saved}) "${after}"`);
  }

  /* the singer's own phone-kept days 0, 1, 3, 4 (a rest day at 2) */
  await page.eval(`localStorage.setItem('rp.results', ${JSON.stringify(phone([[0, ME], [1, ME], [3, ME], [4, ME]]))})`);
  const a = await streakNow();
  check('streak-from-account', a === said(want([0, 1, 3, 4])), `shown "${a}", the account's days and the singer's own give "${said(want([0, 1, 3, 4]))}"`);
  /* day 2 kept on this phone for no one: it must not fill the rest day */
  await page.eval(`localStorage.setItem('rp.results', ${JSON.stringify(phone([[0, ME], [1, ME], [2, null], [3, ME], [4, ME]]))})`);
  const b = await streakNow();
  const differs = said(want([0, 1, 2, 3, 4])) !== said(want([0, 1, 3, 4]));
  check('streak-phone-unowned', b === said(want([0, 1, 3, 4])), `shown "${b}"; counting the unowned day would show "${said(want([0, 1, 2, 3, 4]))}" (${differs ? 'different' : 'the same here, so this alone proves less'})`);
  /* two missed in a row: it starts fresh, and nothing says it was lost. The
     two days are the first pair the account itself has no practice on (its
     own days would otherwise fill them: 4 Dec, the check proved nothing when
     the test singer had practised yesterday); the phone fills every day
     before them and three after */
  const theirs = new Set(accountDays());
  let k = 1;
  while (theirs.has(dayOf(ago(k))) || theirs.has(dayOf(ago(k + 1)))) k++;
  const days = [...Array(k).keys(), k + 2, k + 3, k + 4];
  await page.eval(`localStorage.setItem('rp.results', ${JSON.stringify(phone(days.map((n) => [n, ME])))})`);
  const c = await streakNow();
  const text = await page.eval(`document.querySelector('main').textContent`);
  const bridged = said(streakDays(new Set([...theirs, ...days.map((n) => dayOf(ago(n))), dayOf(ago(k)), dayOf(ago(k + 1))]), dayOf(Date.now())));
  check('streak-ends-quietly', c === said(want(days)) && bridged !== said(want(days)) && !/lost|broke|ended|missed out/i.test(text),
    `days ${k} and ${k + 1} ago missed: shown "${c}", want "${said(want(days))}" (not "${bridged}", as if they were practised)`);

  /* drafts: someone else's (signed out) is not offered; the singer's own is */
  const wav = readFileSync(MIC);
  const b64 = wav.subarray(44, 44 + 48000 * 2 * 3).toString('base64');
  const seed = (key) => page.eval(`(async () => {
    const bytes = Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0));
    const samples = new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2));
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-drafts', 1);
      q.onupgradeneeded = () => { if (!q.result.objectStoreNames.contains('drafts')) q.result.createObjectStore('drafts', { keyPath: 'songId' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
    await new Promise((ok) => { const t = db.transaction(['drafts'], 'readwrite'); const s = t.objectStore('drafts'); s.clear();
      s.put({ songId: ${JSON.stringify(key)}, owner: 'free', rate: 48000, samples, seconds: samples.length / 48000, songAt: 0,
        t: new Float32Array(0), m: new Float32Array(0), created: Date.now() });
      t.oncomplete = ok; });
    db.close(); })()`);
  await seed('free|signed-out');
  await go('/sing/free', `!!document.querySelector('#free-start')`);
  await sleep(2500);
  const others = await page.eval(`!!document.querySelector('#free-keep')`);
  check('draft-not-others', !others, `someone else's draft offered: ${others}`);
  await seed('free|' + ME);
  await go('/sing/free', `!!document.querySelector('#free-start')`);
  const own = await page.waitFor(`!!document.querySelector('#free-keep')`, 8000);
  check('draft-own', own);
  await seed('none');

  /* signed out: no streak */
  await go('/profile/account', `!!document.querySelector('#sign-out')`);
  await page.tap('#sign-out');
  await page.waitFor(`!!document.querySelector('#email')`, 8000);
  await page.eval(`localStorage.setItem('rp.results', ${JSON.stringify(phone([[0, ME], [1, ME], [2, null]]))})`);
  const d = await streakNow();
  check('streak-signed-out', d === null, `shown "${d}"`);
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const s = new Set(results.map((r) => r.name));
  for (const name of ALL) if (!s.has(name)) check(name, false, why);
} finally {
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
