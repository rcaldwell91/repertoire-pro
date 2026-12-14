/* Robert, 3 Dec, Part 5: account.
   Offline (the sign-in service cut off, and the cut proved):
   - Library: each take's menu has Download, and it saves the recording as it
     was kept, byte for byte, named by its name and the day.
   - Delete my account, signed out: says to sign in; nothing can be deleted.
   Online (RP_ONLINE=1), signed in as the test outsider (rp-test2) only:
   - the delete screen says plainly what will go and offers the download
     first, and asks before anything goes (Keep my account keeps it);
   then a fresh test account made here (rp-test3-<time>), with one result and
   one recording, is deleted for real through the screen: it can't sign in
   afterwards and its recording is gone.
   Then a brand-new singer, signing up through the screen the way a tester will (Big build 11), then deleted
   through the screen:
   - welcome-asks-experience: after the range, the welcome asks "Beginner / Some experience / Experienced" (the database
     fills in 2 for every new account; it used to skip the question) and the answer is kept;
   - range-next-welcome: after the range check, "Next" carries on to the start's questions (Build 15), not on to Octave leaps;
   - new-singer-no-billing: with billing off the server tells an ordinary new singer billing is off, that they can't open its screens, and refuses the billing function (Big build 11, Part 3);
   - new-account-removed: the new singer's account is deleted through the screen and can't sign in afterwards.
   Prints one line per check; exits 1 if any fails. */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { OUTSIDER_EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const MIC = process.env.RP_MIC;
const ONLINE = process.env.RP_ONLINE === '1';

const ALL = ['offline-proved', 'download-offered', 'download-same-bytes', 'download-named', 'delete-signed-out', 'team-hidden',
  ...(ONLINE ? ['delete-says-what', 'delete-offers-download', 'delete-asks-first', 'team-no-role', 'delete-real', 'welcome-asks-experience', 'range-next-welcome', 'no-phone', 'new-singer-no-billing', 'new-account-removed'] : [])];
const results = [];
/* the sign-in service and the database, as the app reaches them */
function rest(method, path, token, body) {
  const out = execFileSync('curl', ['-sS', '-w', '\\n%{http_code}', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY,
    ...(token ? ['-H', 'authorization: Bearer ' + token] : []), '-H', 'content-type: application/json', ...(body ? ['--data', JSON.stringify(body)] : [])], { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not json */ }
  return { status: Number(out.slice(i + 1)), json };
}
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

const { server, URL_APP } = await serve(REPO, APP);
let env = await launch({ mic: MIC, allowMic: true });
let page = env.page;
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};

const TITLE = 'Download check';
const CREATED = Date.UTC(2026, 11, 3, 18, 30);
try {
  await page.cutOff('*supabase.co*');
  /* every download the app starts is recorded here instead of saved */
  await page.addInitScript(`(() => { window.__saved = [];
    HTMLAnchorElement.prototype.click = function () { if (this.download) { const href = this.href, name = this.download;
      window.__saved.push(fetch(href).then((r) => r.arrayBuffer()).then((b) => ({ name, bytes: Array.from(new Uint8Array(b, 0, 64)), size: b.byteLength }))); } }; })()`);
  await go('/library', `!!document.querySelector('h1')`);
  const reached = await page.eval(`fetch(${JSON.stringify(SUPABASE_URL)} + '/auth/v1/health').then(() => true, () => false)`);
  check('offline-proved', reached === false);
  if (reached) throw new Error('not offline');

  /* a Free sing take on the phone: a real voice recording */
  const b64 = readFileSync(MIC).toString('base64');
  const size = readFileSync(MIC).length;
  await page.eval(`(async () => {
    const audio = new Blob([Uint8Array.from(atob(${JSON.stringify(b64)}), (c) => c.charCodeAt(0))], { type: 'audio/wav' });
    const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app');
      q.onupgradeneeded = () => { const d = q.result; for (const s of ['songs', 'lines', 'takes']) if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); };
      q.onsuccess = () => ok(q.result); q.onerror = no; });
    await new Promise((ok) => { const t = db.transaction(['takes'], 'readwrite');
      t.objectStore('takes').put({ id: 'download-check', songId: 'free', songTitle: ${JSON.stringify(TITLE)}, created: ${CREATED}, audio, seconds: 3, songAt: 0,
        line: { t: new Float32Array(0), m: new Float32Array(0) }, anyOctave: false, rightPct: null, sendTo: [], sent: [], free: true });
      t.oncomplete = ok; });
    db.close(); })()`);
  await go('/library/takes/free', `document.querySelectorAll('.take-row').length > 0`);
  await page.tap('.take-more');
  const offered = await page.waitFor(`!!document.querySelector('.take-download')`);
  check('download-offered', offered && (await page.eval(`document.querySelector('.take-download').textContent`)) === copy.download.button);
  await page.tap('.take-download');
  await page.waitFor(`window.__saved.length > 0`);
  const saved = await page.eval(`Promise.all(window.__saved)`);
  const head = [...readFileSync(MIC).subarray(0, 64)];
  check('download-same-bytes', saved.length === 1 && saved[0].size === size && JSON.stringify(saved[0].bytes) === JSON.stringify(head),
    saved.length ? `${saved[0].size} of ${size} bytes` : 'nothing saved');
  check('download-named', saved[0]?.name === `${TITLE} 2026-12-03.wav`, saved[0]?.name);

  await go('/profile/account/delete', `!!document.querySelector('h1')`);
  check('delete-signed-out', (await page.eval(`document.querySelector('#del-signed-out')?.textContent`)) === copy.del.signedOut &&
    !(await page.eval(`!!document.querySelector('#del-start')`)));

  /* Part 9: no Team entry unless the server says owner or admin (signed out here) */
  await go('/profile', `!!document.querySelector('#go-settings')`);
  await sleep(800);
  check('team-hidden', !(await page.eval(`!!document.querySelector('#go-team')`)));
  if (ONLINE) {
    await env.close();
    env = await launch({ mic: MIC, allowMic: true, online: true });
    page = env.page;
    const signInAs = async (email) => {
      await go('/profile/account', `!!document.querySelector('#sign-in') || !!document.querySelector('#sign-out')`);
      if (await page.eval(`!!document.querySelector('#sign-out')`)) {
        await page.tap('#sign-out');
        await page.waitFor(`!!document.querySelector('#sign-in')`, 8000);
      }
      await page.tap('#email');
      await page.type(email);
      await page.tap('#password');
      await page.type(password(email));
      await page.tap('#sign-in');
      if (!(await page.waitFor(`!!document.querySelector('#go-delete-account')`, 15000))) throw new Error('could not sign in as ' + email);
    };
    /* the test outsider (never deleted here): the screen says what would go and offers the download */
    await signInAs(OUTSIDER_EMAIL);
    await page.tap('#go-delete-account');
    await page.waitFor(`!!document.querySelector('#del-list') && document.querySelector('#del-start')?.disabled === false`, 15000);
    const list = await page.eval(`[...document.querySelectorAll('#del-list li')].map((l) => l.textContent)`);
    /* Build 6: it also names the programs and check-ins, weekly ratings, AI plans and help requests that go with the account */
    const also = [copy.del.programs, copy.del.ratings, copy.del.aiPlans, copy.del.helpAsks];
    check('delete-says-what', list.length === 9 && list[0] === copy.del.account && list[1] === fill(copy.del.takes, { n: 0 }) && also.every((x) => list.includes(x)) && list.at(-1) === copy.del.phone, JSON.stringify(list));
    check('delete-offers-download', (await page.eval(`document.querySelector('#del-download')?.textContent`)) === copy.del.download);
    /* the outsider has no role: no Team, and the screen offers nothing */
    await go('/profile', `!!document.querySelector('#go-settings')`);
    await sleep(1500);
    const entry = await page.eval(`!!document.querySelector('#go-team')`);
    await go('/profile/team', `!!document.querySelector('h1')`);
    await sleep(1500);
    check('team-no-role', !entry && (await page.eval(`!!document.querySelector('#team-none') && !document.querySelector('#team-tools')`)), `entry shown: ${entry}`);

    /* a fresh test account, made here, with a result and a recording, deleted for real through the screen */
    const FRESH = `rp-test3-${Date.now()}@example.com`;
    const made = rest('POST', '/auth/v1/signup', null, { email: FRESH, password: password(FRESH), data: { display_name: 'Delete check' } });
    const tok = made.json?.access_token, id = made.json?.user?.id;
    if (!tok || !id) throw new Error('could not make the fresh test account: ' + made.status);
    rest('POST', '/rest/v1/results', tok, { student_id: id, kind: 'practice', label: 'Mum', app_ex_id: 'mum', score: 1, out_of: 2, pct: 50 });
    const wav = readFileSync(MIC).subarray(0, 48044);
    const up = execFileSync('curl', ['-sS', '-o', '/dev/null', '-w', '%{http_code}', '-X', 'POST', `${SUPABASE_URL}/storage/v1/object/takes/${id}/delete-check.wav`,
      '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + tok, '-H', 'content-type: audio/wav', '--data-binary', '@-'], { input: wav, encoding: 'utf8' });
    rest('POST', '/rest/v1/takes', tok, { student_id: id, title: 'Delete check', audio_path: `${id}/delete-check.wav`, kind: 'song' });
    await signInAs(FRESH);
    await page.tap('#go-delete-account');
    await page.waitFor(`document.querySelector('#del-start')?.disabled === false`, 15000);
    const shown = await page.eval(`[...document.querySelectorAll('#del-list li')].map((l) => l.textContent)`);
    /* it asks first; Keep my account keeps it (on this throwaway account, so a broken build that skips the question costs nothing) */
    await page.tap('#del-start');
    const asked = await page.waitFor(`document.querySelector('#del-sure .line')?.textContent === ${JSON.stringify(copy.del.sure)}`, 3000);
    if (asked) await page.tap('#del-keep');
    await sleep(800);
    const kept = rest('POST', '/auth/v1/token?grant_type=password', null, { email: FRESH, password: password(FRESH) }).status;
    check('delete-asks-first', asked && kept === 200 && (await page.eval(`!!document.querySelector('#del-start')`)), `asked "${copy.del.sure}": ${asked}; Keep my account kept it (sign-in ${kept})`);
    if (!(await page.eval(`!!document.querySelector('#del-start')`))) throw new Error('the account went without asking');
    await page.tap('#del-start');
    await page.waitFor(`!!document.querySelector('#del-yes')`, 3000);
    await page.tap('#del-yes');
    const done = await page.waitFor(`document.querySelector('#del-done')?.textContent === ${JSON.stringify(copy.del.done)}`, 20000);
    const after = rest('POST', '/auth/v1/token?grant_type=password', null, { email: FRESH, password: password(FRESH) }).status;
    const file = execFileSync('curl', ['-sS', '-o', '/dev/null', '-w', '%{http_code}', `${SUPABASE_URL}/storage/v1/object/authenticated/takes/${id}/delete-check.wav`,
      '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + tok], { encoding: 'utf8' });
    check('delete-real', up === '200' && shown[1] === fill(copy.del.takes, { n: 1 }) && shown[2] === fill(copy.del.results, { n: 1 }) && done && after !== 200 && file !== '200',
      `${FRESH}: recording uploaded ${up}; the screen said ${JSON.stringify(shown.slice(1, 3))}; "${copy.del.done}" ${done}; signing in afterwards ${after}; the recording afterwards ${file}`);

    /* ---- a brand-new singer, as a tester arrives (Big build 11) ---- */
    const NEW = `rp-test3-new-${Date.now()}@example.com`;
    const fillIn = (sel, v) => page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}); r.focus();
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(r, ${JSON.stringify(v)});
      r.dispatchEvent(new Event('input', { bubbles: true })); })()`);
    await go('/profile/account', `!!document.querySelector('#sign-out') || !!document.querySelector('#go-make-account')`);
    if (await page.eval(`!!document.querySelector('#sign-out')`)) { await page.tap('#sign-out'); await page.waitFor(`!!document.querySelector('#go-make-account')`, 5000); }
    await page.tap('#go-make-account');
    await page.waitFor(`!!document.querySelector('#sign-up')`, 5000);
    await fillIn('#new-name', 'New Singer'); await fillIn('#new-username', 'new_' + Date.now().toString(36)); await fillIn('#new-email', NEW);
    /* Build 13 (Robert, 10 Dec): sign-up asks for no phone number */
    const noPhone = !(await page.eval(`!!document.querySelector('#new-phone')`)) && !(await page.eval(`document.querySelector('#sign-up').innerText.includes('Phone')`));
    await fillIn('#new-password', password(NEW));
    await page.tap('#make-account');
    /* a brand-new singer lands on Home, which holds one card: Find your range (Build 15) */
    if (!(await page.waitFor(`location.hash === '#/home' && !!document.querySelector('#home-find-range')`, 20000))) throw new Error('the new singer was not taken to Home\'s first card');
    await page.eval(`localStorage.removeItem('rp.range')`);
    /* the range check, then Next */
    await page.tap('#home-find-range');
    await page.waitFor(`!!document.querySelector('#ex-start')`, 8000);
    await page.tap('#ex-start');
    const ranged = await page.waitFor(`!!document.querySelector('#ex-next')`, 90000);
    if (ranged) await page.tap('#ex-next');
    await sleep(1500);
    const nextTo = await page.eval(`location.hash`);
    check('range-next-welcome', ranged && nextTo === '#/home/start', `Next after the range check went to ${nextTo}`);
    check('no-phone', noPhone, `sign-up has no phone box: ${noPhone}`);
    /* the start: goals, then the experience question, which the database's default used to hide */
    await page.waitFor(`!!document.querySelector('#start-goals')`, 8000);
    await sleep(700);
    await page.tap('#start-next');
    const asks = await page.waitFor(`!!document.querySelector('#start-experience')`, 8000);
    let given = null;
    if (asks) {
      await page.tap('#exp-1');
      /* the answer is saved as it is picked: give the save a moment */
      await page.waitFor(`document.querySelector('#exp-1')?.getAttribute('aria-checked') === 'true'`, 3000);
      await sleep(2500);
      const tokN = rest('POST', '/auth/v1/token?grant_type=password', null, { email: NEW, password: password(NEW) }).json;
      const prof = rest('GET', `/rest/v1/profiles?select=experience&id=eq.${tokN?.user?.id}`, tokN?.access_token).json;
      given = { experience: prof?.[0]?.experience, open: tokN?.user?.user_metadata?.exp_open };
    }
    check('welcome-asks-experience', asks && given?.experience === 1 && given?.open === false, `asked ${asks}; kept ${JSON.stringify(given)}`);
    /* billing is off and shut to an ordinary singer, on the server */
    const tokB = rest('POST', '/auth/v1/token?grant_type=password', null, { email: NEW, password: password(NEW) }).json?.access_token;
    const planB = rest('POST', '/rest/v1/rpc/my_plan', tokB, {}).json;
    const fnB = await (await fetch(SUPABASE_URL + '/functions/v1/billing', { method: 'POST', headers: { apikey: SUPABASE_KEY, authorization: 'Bearer ' + tokB, 'content-type': 'application/json' }, body: '{"action":"checkout","plan":"plan1","interval":"month"}' })).json().catch(() => null);
    const subB = rest('GET', '/rest/v1/subscriptions?select=*', tokB);
    check('new-singer-no-billing', planB?.billing_on === false && planB?.can_open === false && planB?.access === 'free' && fnB?.error === 'not_allowed' && subB.status === 403,
      `my_plan ${JSON.stringify({ billing_on: planB?.billing_on, can_open: planB?.can_open, access: planB?.access })}; the billing function says ${JSON.stringify(fnB)}; reading subscriptions ${subB.status}`);
    /* remove the throwaway account through the screen */
    await go('/profile/account/delete', `document.querySelector('#del-start')?.disabled === false`, 15000);
    await page.tap('#del-start');
    await page.waitFor(`!!document.querySelector('#del-yes')`, 3000);
    await page.tap('#del-yes');
    const gone = await page.waitFor(`document.querySelector('#del-done')?.textContent === ${JSON.stringify(copy.del.done)}`, 20000);
    const back = rest('POST', '/auth/v1/token?grant_type=password', null, { email: NEW, password: password(NEW) }).status;
    check('new-account-removed', gone && back !== 200, `deleted through the screen: ${gone}; signing in afterwards ${back}`);
  }
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (!said.has(name)) check(name, false, why);
} finally {
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
