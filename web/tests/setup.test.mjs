/* Robert, 3 Dec, Part 4: sign-up and set-up in the new app.
   In a real Chrome with the sign-in service cut off, and the cut proved
   first (nothing is signed up and nothing goes online: a real sign-up from
   a check would make a real account):
   - First visit (Build 13): a brand-new visitor opening the app's address sees two lines on what the app is, then
     "Make an account" and "Try it first"; after either, the app opens as before.
   - Account: "Make an account" asks for name, username, email and password (no phone: Robert, 10 Dec); each box is checked where it is typed, and an attempt that
     can't reach the sign-up says so plainly.
   - Welcome: the range test first; once a range is kept, the three
     experience choices, each with its plain line; after a pick, the next
     step (Train).
   - Set-up: the walkthrough rings the next box; answering or skipping moves
     it on; answers are kept on the phone at once (a reload keeps them); the
     voice type is suggested from the range; tips can be turned off in
     Profile, and the ring goes.
   - help-know (Build 14, the line check): Help's "Good to know", closed until tapped, holds every line moved off its
     screen, in its own words ("Songs stay on the phone that added them." among them)
   - lesson-lines (Build 14): an Ear lesson shows its line (the task); another lesson and an area's page show none
   Prints one line per check; exits 1 if any fails. */
import { resolve } from 'node:path';
import { KNOW } from '../src/core/know.ts';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { SUPABASE_URL } from '../src/data/config.ts';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const MIC = process.env.RP_MIC;

const ALL = ['hello-first', 'hello-try', 'hello-make', 'songs-on-phone', 'help-know', 'lesson-lines', 'offline-proved', 'signup-boxes', 'signup-checks-name', 'signup-checks-username', 'signup-checks-password', 'signup-offline-said', 'welcome-range-first',
  'welcome-range-opens-test', 'welcome-three-choices', 'welcome-then-often', 'welcome-kept-on-phone', 'walk-starts-goals', 'voice-suggested', 'walk-moves-on',
  'walk-skip', 'setup-kept-on-reload', 'goals-four', 'goals-old-picks', 'profile-has-setup', 'tips-off-no-ring', 'tips-back-on', 'streak-none'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: MIC, allowMic: true });
const { page } = env;
/* Offline for real: the test Chrome can reach the internet, so the sign-in
   service is cut off here, and the cut is proved before anything is typed
   (3 Dec: without it, this check made a real account; it was removed). */
await page.cutOff('*supabase.co*');
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const waitOr = async (expr, why) => {
  if (!(await page.waitFor(expr))) throw new Error(why);
};
const fillIn = async (sel, v) => {
  await page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}); r.focus();
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(r, ${JSON.stringify(v)});
    r.dispatchEvent(new Event('input', { bubbles: true })); })()`);
};
const ringed = () => page.eval(`[...document.querySelectorAll('.next-box')].map((e) => e.id)`);

try {
  /* Build 13: the first screen for a brand-new visitor (nothing kept on this phone, never signed in) */
  await page.goto(URL_APP + '?load=' + ++loads);
  await page.eval(`localStorage.clear()`);
  await page.goto(URL_APP + '?load=' + ++loads);
  await page.waitFor(`!!document.querySelector('#hello') || !!document.querySelector('main h1')`, 10000);
  const hello = await page.eval(`({ on: !!document.querySelector('#hello'), hash: location.hash, lines: [...document.querySelectorAll('#hello p')].map((p) => p.textContent),
    buttons: [...document.querySelectorAll('#hello button')].map((b) => b.textContent) })`);
  check('hello-first', hello.on && hello.lines.join('|') === [copy.hello.line1].join('|') && hello.buttons.join('|') === [copy.hello.make, copy.hello.try].join('|'),
    JSON.stringify(hello));
  await page.tap('#hello-try');
  const tried = await page.waitFor(`location.hash === '#/home' && !document.querySelector('#hello')`, 5000);
  await page.goto(URL_APP + '?load=' + ++loads);
  await sleep(1500);
  const again = await page.eval(`!!document.querySelector('#hello')`);
  check('hello-try', tried && !again, `Try it first opened Home: ${tried}; shown again on the next visit: ${again}`);
  await page.eval(`localStorage.clear()`);
  await page.goto(URL_APP + '?load=' + ++loads);
  await page.waitFor(`!!document.querySelector('#hello-make')`, 8000);
  await page.tap('#hello-make');
  check('hello-make', await page.waitFor(`location.hash === '#/profile/account/new' && !!document.querySelector('#sign-up')`, 5000), 'Make an account opens the sign-up boxes');
  /* Build 13 said "Songs stay on the phone that added them." on an empty song list; Build 14's line check moved it to
     Help (Robert's own example): gone from the list, there in Help's Good to know */
  await go('/sing/learn', `!!document.querySelector('main h1')`);
  await sleep(1500);
  const onList = await page.eval(`document.body.textContent.includes(${JSON.stringify(copy.songs.onPhone)})`);
  await go('/profile/help', `!!document.querySelector('#help-know')`);
  const inHelp = await page.eval(`document.querySelector('#help-know')?.textContent.includes(${JSON.stringify(copy.songs.onPhone)})`);
  check('songs-on-phone', !onList && inHelp, `on the song list: ${onList}; in Help's Good to know: ${inHelp}`);
  {
    const shut = await page.eval(`!document.querySelector('#help-know').open`);
    await page.tap('#help-know summary');
    const opened = await page.waitFor(`document.querySelector('#help-know').open`, 3000);
    const textNow = await page.eval(`document.querySelector('#help-know').textContent`);
    const all = KNOW.flatMap((k) => [k.where, ...k.lines]);
    const missing = all.filter((l) => !textNow.includes(l));
    check('help-know', shut && opened && missing.length === 0 && all.length > 30,
      `closed at first ${shut}; opened ${opened}; ${all.length - missing.length} of ${all.length} lines there${missing.length ? '; missing: ' + missing.slice(0, 3).join(' | ') : ''}`);
  }
  {
    await go('/learn/lesson/echo', `!!document.querySelector('main h1')`);
    const ear = await page.eval(`document.querySelector('#lesson-line')?.textContent ?? null`);
    await go('/learn/lesson/registers', `!!document.querySelector('main h1')`);
    const other = await page.eval(`({ line: !!document.querySelector('#lesson-line'), lines: [...document.querySelectorAll('main p, main .hint, main .line')].map((p) => p.textContent.trim()) })`);
    await go('/learn/voice', `!!document.querySelector('main h1')`);
    const area = await page.eval(`document.querySelector('main').textContent`);
    const { LESSONS, AREAS } = await import('../src/core/lessons.ts');
    const reg = LESSONS.find((l) => l.id === 'registers'), voice = AREAS.find((a) => a.id === 'voice');
    check('lesson-lines', ear === LESSONS.find((l) => l.id === 'echo').line && !other.line && !other.lines.includes(reg.line) && !area.includes(voice.line),
      `Echo a note: "${ear}"; Registers shows its line ${other.line || other.lines.includes(reg.line)}; the voice area shows its line ${area.includes(voice.line)}`);
  }
  await go('/profile/settings', `!!document.querySelector('#tips')`);
  const reached = await page.eval(`fetch(${JSON.stringify(SUPABASE_URL)} + '/auth/v1/health').then(() => true, () => false)`);
  check('offline-proved', reached === false, reached ? 'the sign-in service answered: stopping before anything is sent' : '');
  if (reached) throw new Error('not offline');
  /* sign-up */
  await go('/profile/account', `!!document.querySelector('#go-make-account')`);
  await page.tap('#go-make-account');
  await waitOr(`!!document.querySelector('#sign-up')`, 'the sign-up form did not open');
  const boxes = await page.eval(`['#new-name','#new-username','#new-email','#new-password'].map((s) => !!document.querySelector(s))`);
  const phoneBox = await page.eval(`!!document.querySelector('#new-phone')`);
  check('signup-boxes', boxes.every(Boolean) && !phoneBox, JSON.stringify(boxes) + '; a phone box: ' + phoneBox);
  await page.tap('#make-account');
  await waitOr(`!!document.querySelector('#bad-name')`, 'nothing shown: #bad-name');
  check('signup-checks-name', (await text('#bad-name')) === copy.account.badName);
  await fillIn('#new-name', 'Test Singer');
  await fillIn('#new-username', 'test singer');
  await page.tap('#make-account');
  await waitOr(`!!document.querySelector('#bad-username')`, 'nothing shown: #bad-username');
  check('signup-checks-username', (await text('#bad-username')) === copy.account.badUsername);
  await fillIn('#new-username', 'test_singer');
  await fillIn('#new-email', 'nobody@example.invalid');
  await fillIn('#new-password', 'short');
  await page.tap('#make-account');
  await waitOr(`!!document.querySelector('#bad-password')`, 'nothing shown: #bad-password');
  check('signup-checks-password', (await text('#bad-password')) === copy.account.badPassword);
  await fillIn('#new-password', 'long enough password');
  await page.tap('#make-account');
  check('signup-offline-said', await page.waitFor(`document.querySelector('#sign-up [role=status]')?.textContent === ${JSON.stringify(copy.account.offline)}`, 15000),
    'the line under the button: ' + (await text('#sign-up [role=status]')));

  /* a brand-new person: the range first (Home's one card), then the start's questions (Build 15) */
  await page.eval(`localStorage.removeItem('rp.range'); localStorage.removeItem('rp_range'); localStorage.removeItem('rp.setup'); localStorage.removeItem('rp.tips'); localStorage.removeItem('rp.start.out'); localStorage.removeItem('rp.tour')`);
  await go('/home', `!!document.querySelector('#home-first')`);
  check('welcome-range-first', !(await page.eval(`!!document.querySelector('#start-experience') || !!document.querySelector('#home-session')`)));
  await sleep(300);
  await page.tap('#home-find-range');
  check('welcome-range-opens-test', await page.waitFor(`location.hash === '#/train/ex/rangecheck'`));
  /* a range kept (as the range test keeps it) */
  await page.eval(`localStorage.setItem('rp.range', JSON.stringify({ lo: 47, hi: 71, at: '2026-12-03', by: 'test' }))`);
  await go('/home/start', `!!document.querySelector('#start-goals')`);
  await sleep(700);
  await page.tap('#start-next');
  await waitOr(`!!document.querySelector('#start-experience')`, 'the experience question did not follow the goals');
  const choices = await page.eval(`[...document.querySelectorAll('#start-experience .choice')].map((b) => [b.children[0].textContent, b.children[1].textContent])`);
  check('welcome-three-choices', JSON.stringify(choices.map((c) => c[0])) === JSON.stringify(['Beginner', 'Some experience', 'Experienced']) && choices.every((c) => c[1].length > 10), JSON.stringify(choices));
  await page.tap('#exp-1');
  await sleep(700);
  await page.tap('#start-next');
  check('welcome-then-often', await page.waitFor(`!!document.querySelector('#start-often')`));
  /* signed out, the answer is kept on this phone, and nothing is said to have failed */
  const keptExp = await page.eval(`JSON.parse(localStorage.getItem('rp.start.out') || '{}').exp`);
  check('welcome-kept-on-phone', keptExp === 1 && !(await page.eval(`!!document.querySelector('.problem')`)), `kept on the phone: ${keptExp}`);
  await page.eval(`localStorage.setItem('rp.start.out', JSON.stringify({ done: true })); localStorage.removeItem('rp.setup')`);

  /* set-up: walkthrough */
  await go('/profile/setup', `!!document.querySelector('#setup-goals')`);
  check('walk-starts-goals', JSON.stringify(await ringed()) === '["setup-goals"]', JSON.stringify(await ringed()));
  check('voice-suggested', (await text('#voice-suggested')) === fill(copy.setup.voiceSuggested, { voice: 'Tenor' }), await text('#voice-suggested'));
  await page.tap('#goal-high');
  await page.tap('#goal-steady');
  check('walk-moves-on', await page.waitFor(`document.querySelector('.next-box')?.id === 'setup-voice'`));
  await page.tap('#skip-voice');
  check('walk-skip', await page.waitFor(`document.querySelector('.next-box')?.id === 'setup-birthday'`));
  await page.tap('#often-few');
  await go('/profile/setup', `!!document.querySelector('#setup-goals')`);
  const kept = await page.eval(`({ high: document.querySelector('#goal-high').checked, steady: document.querySelector('#goal-steady').checked, few: document.querySelector('#often-few').getAttribute('aria-checked') })`);
  check('setup-kept-on-reload', kept.high && kept.steady && kept.few === 'true', JSON.stringify(kept));
  /* Big build 9: four goals to pick from (pick all that apply), and goals picked before read as the four they were merged into */
  const goalBoxes = await page.eval(`[...document.querySelectorAll('#setup-goals input[type=checkbox]')].map((b) => b.id)`);
  check('goals-four', goalBoxes.join() === 'goal-high,goal-loud,goal-steady,goal-runs', goalBoxes.join(', '));
  await page.eval(`(() => { const s = JSON.parse(localStorage.getItem('rp.setup') || '{}'); s.goals = ['whistle', 'scream', 'air', 'vibrato']; localStorage.setItem('rp.setup', JSON.stringify(s)); })()`);
  await go('/profile/setup', `!!document.querySelector('#setup-goals')`);
  const oldRead = await page.eval(`['high', 'loud', 'steady', 'runs'].map((g) => document.querySelector('#goal-' + g).checked)`);
  check('goals-old-picks', oldRead.join() === 'true,true,true,true', `old picks whistle, scream, air, vibrato show as ${oldRead.join(', ')}`);
  /* tips off in Profile: the ring goes */
  await go('/profile/settings', `!!document.querySelector('#tips')`);
  check('profile-has-setup', await page.eval(`!!document.querySelector('#go-setup')`));
  await page.tap('#tips');
  await go('/profile/setup', `!!document.querySelector('#setup-goals')`);
  check('tips-off-no-ring', (await ringed()).length === 0, JSON.stringify(await ringed()));
  await go('/profile/settings', `!!document.querySelector('#tips')`);
  await page.tap('#tips');
  await go('/profile/setup', `!!document.querySelector('#setup-goals')`);
  check('tips-back-on', (await ringed()).length === 1);
  /* the streak (Part 7; from the account since 4 Dec): signed out, results kept on this phone show none */
  const ago = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d.toISOString(); };
  await page.eval(`localStorage.setItem('rp.results', ${JSON.stringify(JSON.stringify([0, 1, 3, 4].map((n) => ({ kind: 'practice', label: 'Mum', app_ex_id: 'mum', created_at: ago(n), online: false }))))})`);
  await go('/home', `!!document.querySelector('h1')`);
  await sleep(800);
  check('streak-none', !(await page.eval(`!!document.querySelector('#streak')`)));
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
