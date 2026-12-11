/* Big build 6, Part 4: reminders in set-up. Online, signed in as the test
   singer (RP_ONLINE=1). The test singer's set-up is put back as it was.
   - The permission ask comes only from a tap: nothing asks on opening set-up,
     tapping "Turn on reminders" asks once.
   - No time picked: "Pick a time first.", and no button.
   - On an iPhone not opened from the home screen: the add-to-home-screen
     steps, and no button.
   - Signed out: sign in first.
   - Every word from the copy; at 360 nothing runs off the screen.
   This browser has no push service, so it can't show a real reminder: that is
   for a real phone. */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy } from '../src/core/copy.ts';
import { EXPERIENCE, GOALS, OFTEN, VOICES } from '../src/core/setup.ts';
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
  const out = execFileSync('curl', ['-sS', '-w', '\n%{http_code}', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY,
    ...(token ? ['-H', 'authorization: Bearer ' + token] : []), '-H', 'content-type: application/json', ...(body ? ['--data', JSON.stringify(body)] : [])], { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not json */ }
  return { status: Number(out.slice(i + 1)), json };
}
const S = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json;
if (!S?.access_token) { console.log('FAIL setup: could not sign in'); process.exit(1); }
const WAS = S.user.user_metadata?.setup ?? null;

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: process.env.RP_MIC, allowMic: false, online: true });
const { page } = env;
/* count every permission ask */
await page.addInitScript(`(() => { window.__asks = 0; if (window.Notification) { const r = Notification.requestPermission.bind(Notification);
  Notification.requestPermission = (...a) => { window.__asks++; return r(...a); }; } })()`);
let loads = 0;
const go = async (hash, ready, ms = 15000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const setTime = (i, v) => page.eval(`(() => { const el = document.querySelector('#reminder-${i}'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  set.call(el, ${JSON.stringify(v)}); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); })()`);
/* the set-up's own choices come from its list (core/setup), not the copy */
const SETUP_WORDS = new Set([...GOALS, ...VOICES, ...OFTEN, ...EXPERIENCE].flatMap((x) => [x.name, 'line' in x ? x.line : '']));
const words = [];

try {
  if (want('reminders-signed-out')) {
    await go('/profile/setup', `!!document.querySelector('#setup-reminders')`);
    check('reminders-signed-out', (await page.eval(`!!document.querySelector('#reminders-signin')`)) && !(await page.eval(`!!document.querySelector('#reminders-turn-on')`)));
  }
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (!(await page.eval(`!!document.querySelector('#sign-out')`))) {
    await page.tap('#email');
    await page.type(EMAIL);
    await page.tap('#password');
    await page.type(password(EMAIL));
    await page.tap('#sign-in');
    if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
  }

  await go('/profile/setup', `!!document.querySelector('#setup-reminders')`);
  await setTime(0, '');
  await setTime(1, '');
  if (want('reminders-pick-first')) {
    const ok = await page.waitFor(`document.querySelector('#reminders-pick')?.textContent === ${JSON.stringify(copy.setup.remindersPick)}`, 8000);
    check('reminders-pick-first', ok && !(await page.eval(`!!document.querySelector('#reminders-turn-on')`)), '"Pick a time first." and no button');
  }
  if (want('reminders-tap-only')) {
    await setTime(0, '18:30');
    const shown = await page.waitFor(`!!document.querySelector('#reminders-turn-on')`, 8000);
    await sleep(1500);
    const before = await page.eval('window.__asks');
    for (const w of await strayWords(page)) if (!SETUP_WORDS.has(w)) words.push(w);
    /* still there after a moment: the account's copy arriving late must not undo a time just picked (Build 13) */
    const still = await page.eval(`!!document.querySelector('#reminders-turn-on')`);
    if (still) await page.tap('#reminders-turn-on');
    await page.waitFor('window.__asks > 0', 5000);
    const after = await page.eval('window.__asks');
    check('reminders-tap-only', shown && still && before === 0 && after === 1, `button ${shown}, still there ${still}; asked before the tap ${before}, after it ${after}`);
  }
  if (want('reminders-iphone')) {
    await page.c.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', platform: 'iPhone' });
    await go('/profile/setup', `!!document.querySelector('#setup-reminders')`);
    await setTime(0, '18:30');
    const steps = await page.waitFor(`!!document.querySelector('#reminders-ios')`, 8000);
    const lines = await page.eval(`[...document.querySelectorAll('#reminders-ios li')].map((l) => l.textContent)`);
    for (const w of await strayWords(page)) if (!SETUP_WORDS.has(w)) words.push(w);
    check('reminders-iphone', steps && JSON.stringify(lines) === JSON.stringify([copy.setup.remindersIos1, copy.setup.remindersIos2]) && !(await page.eval(`!!document.querySelector('#reminders-turn-on')`)),
      JSON.stringify(lines));
    await page.c.send('Emulation.setUserAgentOverride', { userAgent: '' });
  }
  if (want('reminders-words')) check('reminders-words', !words.length && (await page.eval(`document.documentElement.scrollWidth <= window.innerWidth + 1`)), words.slice(0, 4).join(' | '));
  if (want('no-page-errors')) check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message);
  /* every check that never ran says so */
  for (const n of ['reminders-signed-out', 'reminders-pick-first', 'reminders-tap-only', 'reminders-iphone', 'reminders-words', 'no-page-errors']) {
    if (want(n) && !results.some((r) => r.name === n)) check(n, false, 'never ran: ' + e.message);
  }
} finally {
  /* the test singer's set-up as it was */
  rest('PUT', '/auth/v1/user', S.access_token, { data: { setup: WAS } });
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
