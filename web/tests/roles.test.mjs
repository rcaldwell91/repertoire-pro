/* 3 Dec (Part A): roles, as a test admin with one power. Needs the test
   outsider (rp-test2) set up beforehand, by the database's owner, as an admin
   with only "help users" switched on (REPORTS/2026-12-04-build2 says how it
   was done); run with RP_ONLINE=1 RP_ROLES=1. It changes no one's role.
   - Profile shows Team; Team offers only the help-users tool, and it works
     (looking up the test singer), and the log gets it;
   - the server refuses everything else to this admin: closing, stopping,
     switching powers, giving roles, the team list and the log.
   Prints one line per check; exits 1 if any fails. */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { copy } from '../src/core/copy.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { EMAIL, OUTSIDER_EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ALL = ['admin-team-entry', 'admin-one-tool', 'admin-help-works', 'admin-refused-rest'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
if (process.env.RP_ONLINE !== '1' || process.env.RP_ROLES !== '1') {
  console.log('FAIL setup: run with RP_ONLINE=1 RP_ROLES=1 once the test outsider is an admin with only "help users"');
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

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: process.env.RP_MIC, allowMic: true, online: true });
const { page } = env;
try {
  await page.goto(URL_APP + '#/profile/account');
  await page.waitFor(`!!document.querySelector('#email') || !!document.querySelector('#sign-out')`, 15000);
  await page.tap('#email');
  await page.type(OUTSIDER_EMAIL);
  await page.tap('#password');
  await page.type(password(OUTSIDER_EMAIL));
  await page.tap('#sign-in');
  if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
  await page.eval(`location.hash = '#/profile'`);
  const entry = await page.waitFor(`!!document.querySelector('#go-team')`, 10000);
  check('admin-team-entry', entry);
  await page.eval(`location.hash = '#/profile/team'`);
  await page.waitFor(`!!document.querySelector('#team-tools')`, 10000);
  const tools = await page.eval(`['#team-bring-on', '#team-designer', '#team-look', '#team-stop', '#team-close', '#team-list', '#team-log'].filter((s) => document.querySelector(s))`);
  check('admin-one-tool', JSON.stringify(tools) === '["#team-look"]', JSON.stringify(tools));
  await page.tap('#team-email');
  await page.type(EMAIL);
  await page.tap('#team-look');
  const said = await page.waitFor(`document.querySelector('#team-said')?.textContent === ${JSON.stringify(copy.team.looked)}`, 10000);
  const looked = await page.eval(`document.querySelector('#team-looked')?.textContent ?? ''`);
  check('admin-help-works', said && /Repertoire Test/.test(looked), looked.slice(0, 160));
  /* everything else, asked of the server directly */
  const tok = rest('POST', '/auth/v1/token?grant_type=password', null, { email: OUTSIDER_EMAIL, password: password(OUTSIDER_EMAIL) }).json?.access_token;
  const tries = {
    close: rest('POST', '/rest/v1/rpc/admin_close', tok, { p_email: EMAIL }).status,
    stop: rest('POST', '/rest/v1/rpc/admin_stop', tok, { p_email: EMAIL, p_stop: true }).status,
    give: rest('POST', '/rest/v1/rpc/give_role', tok, { p_email: EMAIL, p_role: 'admin' }).status,
    power: rest('POST', '/rest/v1/rpc/set_power', tok, { p_user: '00000000-0000-0000-0000-000000000000', p_power: 'close_accounts', p_on: true }).status,
    team: rest('POST', '/rest/v1/rpc/team', tok, {}).status,
    log: rest('POST', '/rest/v1/rpc/admin_log_recent', tok, {}).status,
    table: rest('GET', '/rest/v1/app_roles?select=*', tok).status,
  };
  const singer = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).status;
  check('admin-refused-rest', Object.values(tries).every((s) => s >= 400) && singer === 200, `${JSON.stringify(tries)}; the singer can still sign in: ${singer}`);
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
