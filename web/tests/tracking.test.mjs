/* Big build 8, Part 2 (the tracking audit): a result finished with no
   signal reaches the account later, with the time it was done, and is never
   counted twice. Online, signed in as the test singer only (RP_ONLINE=1).
   - unsent-sent: a lesson check finished with the database cut off is kept
     on the phone, not sent; back online it reaches the account, once, with
     the phone's own time, and the phone marks it sent.
   - lost-answer: a result the account already has but the phone thinks
     wasn't sent (its answer was lost on the way) is sent again and the
     account still has it once.
   - home-range-later (Build 14; Build 16: never blank, "Find your range" at once): the account's range arriving after Home opened brings Coach me back (it stayed on
     "Finish setting up")
   - checkin-later (Build 13, Part 5): a check-in saved with no signal reaches the account once the phone is back,
     once only (it used to stay on the phone for good)
   - run-later (Build 13, Part 5): a program started while the account couldn't be reached reaches it once the
     phone is back (it used to stay on the phone for good)
   (While such a copy waits, the week's rows count it once: src/data/results.test.ts.)
   The results this run saves are removed afterwards through
   clear_my_test_results. Prints one line per check; exits 1 if any fails. */
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { LESSONS } from '../src/core/lessons.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (n) => !ONLY.length || ONLY.includes(n);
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
const SINCE = new Date(Date.now() - 60e3).toISOString();
const onAccount = (id) => rest('GET', `/rest/v1/results?select=id,created_at&student_id=eq.${ME}&id=eq.${id}`, TOKEN).json ?? [];

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: true });
const { page } = env;
let loads = 0;
const go = async (hash, ready, ms = 15000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const kept = () => page.eval(`JSON.parse(localStorage.getItem('rp.results') || '[]')`);

try {
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  /* Build 13 (Robert, 10 Dec): a phone with no range of its own gets the account's on sign-in */
  await page.eval(`localStorage.removeItem('rp.range'); localStorage.removeItem('rp_range')`);
  await page.tap('#email');
  await page.type(EMAIL);
  await page.tap('#password');
  await page.type(password(EMAIL));
  await page.tap('#sign-in');
  if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
  await page.eval(`localStorage.removeItem('rp.results')`);
  if (want('range-from-account')) {
    const came = await page.waitFor(`!!localStorage.getItem('rp.range')`, 10000);
    const r = await page.eval(`JSON.parse(localStorage.getItem('rp.range') || 'null')`);
    await go('/profile/welcome', `!!document.querySelector('main h1')`);
    await sleep(1500);
    const asked = await page.eval(`!!document.querySelector('#welcome-range')`);
    check('range-from-account', came && !!r && r.hi > r.lo && !asked, `the account's range on this phone: ${JSON.stringify(r)}; the welcome asks for it again: ${asked}`);
  }
  if (want('home-range-later')) {
    /* Build 14, Part 3 (found walking the live app): signed in on a phone with no range, the account's range arrives
       after Home has opened; Home must then show Coach me, not "Finish setting up" */
    await page.eval(`localStorage.removeItem('rp.range'); localStorage.removeItem('rp_range')`);
    await page.fake('*supabase.co/rest/v1/profiles*', async (q) => {
      if (q.method === 'GET' && q.url.includes('range_lo')) await sleep(4000);
      return { pass: true };
    });
    await go('/home', `!!document.querySelector('main h1')`);
    /* Robert, 14 Dec (Build 16): Home is never blank. Before the range comes, "Find your range" shows at once (not
       Today's session, so the switch below is Home looking again) */
    await sleep(300);
    const before = await page.eval(`!!document.querySelector('#home-find-range') && !document.querySelector('#home-session') && !localStorage.getItem('rp.range')`);
    const early = !(await page.eval(`!!localStorage.getItem('rp.range')`));
    const came = await page.waitFor(`!!localStorage.getItem('rp.range')`, 15000);
    const coach = came && (await page.waitFor(`!!document.querySelector('#go-coach') && !document.querySelector('#home-first')`, 3000));
    const seen = await page.eval(`({ range: localStorage.getItem('rp.range'), home: document.querySelector('main').innerText.replace(/\\n+/g, ' / ') })`);
    await page.fake(null);
    check('home-range-later', before && came && coach, `with no range on the phone and the account's on its way, Home showed "Find your range" at once, and no session: ${before} (range still missing just after: ${early}); the range came: ${came}; Today's session shown once it came: ${coach}; then the phone's range ${seen.range}, Home says "${seen.home}"`);
  }

  if (want('unsent-sent')) {
    const L = LESSONS.find((l) => l.id === 'form');
    await go('/learn/lesson/form', `!!document.querySelector('#check-q')`);
    await page.cutOff('*supabase.co/rest/*');
    for (const q of L.check) {
      await page.tap(`.lesson-options .choice[data-i="${q.answer}"]`);
      if (await page.waitFor(`!!document.querySelector('#check-next:not(:disabled)')`, 2000)) await page.tap('#check-next');
    }
    await page.waitFor(`!!document.querySelector('#check-saved')`, 8000);
    const row = (await kept()).find((r) => r.app_ex_id === 'lesson-form');
    const before = row?.id ? onAccount(row.id).length : -1;
    await page.cutOff(null);
    await page.eval(`window.dispatchEvent(new Event('online'))`);
    const sent = await page.waitFor(`JSON.parse(localStorage.getItem('rp.results') || '[]').some((r) => r.id === ${JSON.stringify(row?.id ?? '')} && r.online)`, 15000);
    const after = row?.id ? onAccount(row.id) : [];
    const sameTime = after.length === 1 && Math.abs(new Date(after[0].created_at) - new Date(row.created_at)) < 1000;
    check('unsent-sent', !!row && row.online === false && before === 0 && sent && after.length === 1 && sameTime,
      `offline: kept ${!!row}, sent ${row?.online}, on the account ${before}; back online: marked sent ${sent}, on the account ${after.length}, with the phone's time ${sameTime}`);
  }

  if (want('lost-answer')) {
    /* the account has it; the phone thinks it wasn't sent */
    const id = randomUUID();
    const at = new Date(Date.now() - 30e3).toISOString();
    const r = rest('POST', '/rest/v1/results', TOKEN, { id, student_id: ME, kind: 'practice', label: 'Mum', app_ex_id: 'mum', score: 8, out_of: 10, pct: 80, level: 2, created_at: at });
    await page.eval(`localStorage.setItem('rp.results', JSON.stringify([{ id: ${JSON.stringify(id)}, kind: 'practice', label: 'Mum', app_ex_id: 'mum', score: 8, out_of: 10, pct: 80, level: 2,
      created_at: ${JSON.stringify(at)}, online: false, by: ${JSON.stringify(ME)} }, ...JSON.parse(localStorage.getItem('rp.results') || '[]')]))`);
    {
      await page.eval(`window.dispatchEvent(new Event('online'))`);
      const sent = await page.waitFor(`JSON.parse(localStorage.getItem('rp.results') || '[]').some((r) => r.id === ${JSON.stringify(id)} && r.online)`, 15000);
      await sleep(500);
      /* the take's rows on the account, by its time, whatever their id: one */
      const same = rest('GET', `/rest/v1/results?select=id&student_id=eq.${ME}&app_ex_id=eq.mum&created_at=eq.${encodeURIComponent(at)}`, TOKEN).json ?? [];
      check('lost-answer', r.status === 201 && sent && same.length === 1, `put on the account ${r.status}; the phone's copy marked sent ${sent}; that take on the account ${same.length} time(s)`);
    }
  }
  if (want('checkin-later')) {
    /* a check-in this phone kept, still to send, for a day the account doesn't have (20 days ago) */
    const day = new Date(Date.now() - 20 * 86400e3 - new Date().getTimezoneOffset() * 60e3).toISOString().slice(0, 10);
    const has = () => rest('GET', `/rest/v1/checkins?select=id&student_id=eq.${ME}&day=eq.${day}`, TOKEN).json ?? [];
    const before = has().length;
    await page.eval(`(() => { const k = 'rp.checkins.${ME}'; const all = JSON.parse(localStorage.getItem(k) || '[]').filter((c) => c.day !== '${day}');
      localStorage.setItem(k, JSON.stringify([{ day: '${day}', felt: 'okay', throat: 'fine', note: 'kept with no signal', unsent: true }, ...all])); })()`);
    await page.eval(`window.dispatchEvent(new Event('online'))`);
    const marked = await page.waitFor(`!JSON.parse(localStorage.getItem('rp.checkins.${ME}') || '[]').some((c) => c.day === '${day}' && c.unsent)`, 10000);
    await page.eval(`window.dispatchEvent(new Event('online'))`);
    await sleep(2500);
    const after = has().length;
    check('checkin-later', before === 0 && marked && after === 1, `on the account before ${before}; sent and marked ${marked}; on the account after two tries ${after}`);
  }
  if (want('run-later')) {
    const day = new Date(Date.now() - new Date().getTimezoneOffset() * 60e3).toISOString().slice(0, 10);
    const runs = () => rest('GET', `/rest/v1/program_runs?select=id,program&student_id=eq.${ME}&created_at=gte.${encodeURIComponent(SINCE)}`, TOKEN).json ?? [];
    const before = runs().length;
    const was = await page.eval(`localStorage.getItem('rp.program.${ME}')`);
    await page.eval(`localStorage.setItem('rp.program.${ME}', JSON.stringify({ program: 'firststeps', started_on: '${day}', adjust: 'auto', moves: {}, baseline: { top: null }, unsent: true }))`);
    await page.eval(`window.dispatchEvent(new Event('online'))`);
    const got = await page.waitFor(`!!JSON.parse(localStorage.getItem('rp.program.${ME}') || 'null')?.id`, 10000);
    const after = runs();
    await page.eval(`localStorage.setItem('rp.program.${ME}', ${JSON.stringify(was ?? 'null')})`);
    check('run-later', before === 0 && got && after.length === 1 && after[0].program === 'firststeps', `on the account before ${before}; the phone has its id ${got}; on the account after ${JSON.stringify(after)}`);
  }
  check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message);
} finally {
  await page.cutOff(null).catch(() => null);
  rest('POST', '/rest/v1/rpc/clear_my_test_results', TOKEN, { since: SINCE });
  rest('POST', '/rest/v1/rpc/clear_my_test_programs', TOKEN, { since: SINCE });
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
