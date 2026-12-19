/* Sign out signs out THIS phone only (Build 21, 19 Dec). The app's sign-out used the sign-in library's default,
   which ends the person's sessions on every device: signing out on a laptop signed them out on their phone too
   (found when a test's sign-out ended another test's session mid-run). Runs on the test singer only.
   - sign-out-this-phone: the test singer is signed in on "another phone" (straight with the sign-in service) and in
     the app; the app's Sign out is tapped; the app is signed out, and the other phone's session still renews
   Prints one line per check; exits 1 if any fail. Needs RP_ONLINE=1. */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { launch } from './chrome.mjs';
import { serve } from './harness.mjs';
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
function auth(path, body) {
  const out = execFileSync('curl', ['-sS', '-w', '\n%{http_code}', '-X', 'POST', SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY,
    '-H', 'content-type: application/json', '--data', JSON.stringify(body)], { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not json */ }
  return { status: Number(out.slice(i + 1)), json };
}
if (process.env.RP_ONLINE !== '1') {
  console.log('FAIL setup: run with RP_ONLINE=1 (it signs in as the test singer)');
  process.exit(1);
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: true });
const { page } = env;
try {
  if (want('sign-out-this-phone')) {
    /* "another phone": its own session, straight from the sign-in service */
    const other = auth('/auth/v1/token?grant_type=password', { email: EMAIL, password: password(EMAIL) }).json;
    if (!other?.refresh_token) throw new Error('could not sign in as the test singer');
    /* this phone: signed in through the app, then Sign out */
    await page.goto(URL_APP + '?s=1#/profile/account');
    await page.waitFor(`!!document.querySelector('#email') || !!document.querySelector('#sign-out')`, 10000);
    if (await page.eval(`!!document.querySelector('#email')`)) {
      await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
    }
    const wasIn = await page.waitFor(`!!document.querySelector('#sign-out')`, 20000);
    await page.tap('#sign-out');
    const out = await page.waitFor(`!!document.querySelector('#email')`, 10000);
    /* the other phone renews its session as it would an hour later */
    const renewed = auth('/auth/v1/token?grant_type=refresh_token', { refresh_token: other.refresh_token });
    check('sign-out-this-phone', wasIn && out && renewed.status === 200 && !!renewed.json?.access_token,
      `this phone signed in ${wasIn}, then signed out ${out}; the other phone renews its session: ${renewed.status} ${renewed.status === 200 ? '' : JSON.stringify(renewed.json).slice(0, 120)}`);
  }
} catch (e) {
  check('setup', false, String(e.message || e).split('\n')[0]);
} finally {
  await env.close?.();
  server.close();
}
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} checks FAILED` : `all ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
