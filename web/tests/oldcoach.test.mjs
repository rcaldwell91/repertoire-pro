/* 3 Dec (Part A, after the security fixes): the old app's coach screens
   still work for a properly linked test coach (rp-coach) and test singer
   (rp-test). Online, signed in through the new app on the same address (the
   two apps share their sign-in); the old app (next.html, frozen) is then
   opened as each. Nothing is changed: it only looks.
   - the coach: the Coach screen lists the singer, and opening the singer
     shows their page; no request to the database is refused on the way;
   - the singer: the app opens signed in, with no request refused.
   Prints one line per check; exits 1 if any fails. RP_ONLINE=1 only. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { COACH_EMAIL, EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const MIC = process.env.RP_MIC;
const ALL = ['coach-lists-singer', 'coach-opens-singer', 'coach-nothing-refused', 'singer-nothing-refused'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (process.env.RP_ONLINE !== '1') {
  console.log('FAIL setup: run with RP_ONLINE=1 (it signs in as the test accounts)');
  process.exit(1);
}

const { server, ORIGIN, URL_APP } = await serve(REPO, APP);
let env = null;
const refused = (page) => page.eval(`window.__probe.fetched.filter(([u, s]) => u.includes('supabase.co') && s >= 400 && !u.includes('/auth/v1/user')).map(([u, s]) => s + ' ' + u.split('?')[0].split('/').slice(-2).join('/'))`);

async function as(email) {
  env = await launch({ mic: MIC, allowMic: true, online: true });
  const { page } = env;
  await page.addInitScript(PROBE);
  await page.goto(URL_APP + '#/profile/account');
  await page.waitFor(`!!document.querySelector('#email') || !!document.querySelector('#sign-out')`, 15000);
  await page.tap('#email');
  await page.type(email);
  await page.tap('#password');
  await page.type(password(email));
  await page.tap('#sign-in');
  if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in as ' + email);
  await page.goto(ORIGIN + '/repertoire-pro/next.html');
  await sleep(6000);
  return page;
}

try {
  /* the coach */
  let page = await as(COACH_EMAIL);
  await page.eval(`document.getElementById('navCoach')?.click()`);
  const listed = await page.waitFor(`[...document.querySelectorAll('#modeCoach [data-stu]')].some((e) => /Repertoire Test|Test singer/i.test(e.textContent))`, 20000);
  const names = await page.eval(`[...document.querySelectorAll('#modeCoach [data-stu]')].map((e) => e.textContent.trim().slice(0, 40))`);
  check('coach-lists-singer', listed, JSON.stringify(names));
  if (listed) {
    await page.eval(`[...document.querySelectorAll('#modeCoach [data-stu]')].find((e) => /Repertoire Test|Test singer/i.test(e.textContent)).click()`);
    await sleep(4000);
    const shown = await page.eval(`(document.querySelector('#modeCoach')?.innerText || '').slice(0, 300)`);
    check('coach-opens-singer', /Repertoire Test|Test singer/i.test(shown) && shown.length > 40, shown.replace(/\s+/g, ' ').slice(0, 200));
  } else {
    check('coach-opens-singer', false, 'the singer was not listed');
  }
  const r1 = await refused(page);
  check('coach-nothing-refused', r1.length === 0, r1.join('; '));
  await env.close();

  /* the singer */
  page = await as(EMAIL);
  const r2 = await refused(page);
  const inApp = await page.eval(`document.body.innerText.length > 100`);
  check('singer-nothing-refused', inApp && r2.length === 0, r2.join('; '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (!said.has(name)) check(name, false, why);
} finally {
  await env?.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
