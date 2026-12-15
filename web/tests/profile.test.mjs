/* The profile page, Settings and Your coaches (Robert, 13 Dec, Build 15, Part 8), in the built app at phone size.
   Signed out, on a phone with a range (G2 to A4):
   - profile-page: opened from your picture: the picture, then the level card (its name, the bar, the numbers, "How XP
     works"), your range with its closest voice type, then the rows in order; no plan, no Plan and billing, no Team
   - profile-voice: the closest voice type follows the range (six ranges, six types)
   - profile-no-range: no range yet: "Not measured yet" and a button that opens Find your range
   - profile-rows: each row opens its page, and Back comes back to the profile
   - settings-page: what the profile's list held (Account, Your set-up, Look, Sound check, the two switches), in order;
     each row opens; a switch stays as set after the app is closed and opened again
   - help-voice: Help's "Good to know" says that range alone is a guide; the profile itself does not
   - coaches-signed-out: Your coaches says to sign in to add a coach, with the way to do it; no cards
   - coach-unknown: the address of a coach who isn't yours says so, with the way back
   With RP_ONLINE=1, signed in as the test singer (whose coach is the test coach):
   - profile-signed-in: the name and username from the account; the plan only while a plan is being previewed;
     Plan and billing for a test account; no Team for an account with no role
   - coaches-card (the account's assignments answered here): a blue card for the coach: who, "Coaching you since",
     what is still to do, Start (opens the exercise) and Message; their notes under "Notes from your coach"
   - coach-message: Message opens the messages with that coach; sent with two quick taps, one message reaches the
     coach; the coach's reply shows as new on the card, then on the page, and is marked read; nobody else can read them
   - message-leave: words written and not sent are still there after leaving, after the app is closed and opened
     again, and after the phone sleeps
   - message-no-signal: with no signal, Send says it was not sent and keeps the words; back online it sends, once
   - coach-add: not an email: said, nothing asked; the server's own plain answer for a coach who already teaches
     you and for an email with no account; asked with two quick taps, one ask; a coach's invite is answered Yes once
   - pages-360 / pages-words: every page fits at 390 and 360 wide with buttons at least 44 high and wide; every word
     is from the copy
   Messages this run sent are removed at the end through clear_my_test_messages (test accounts only).
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. RP_SHOTS=folder keeps pictures. */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { COACH_EMAIL, EMAIL, OUTSIDER_EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...names) => !ONLY.length || names.some((n) => ONLY.includes(n));
const ONLINE = process.env.RP_ONLINE === '1';
const ALL = ['profile-page', 'profile-voice', 'profile-no-range', 'profile-rows', 'settings-page', 'help-voice', 'coaches-signed-out', 'coach-unknown',
  ...(ONLINE ? ['profile-signed-in', 'coaches-card', 'coach-message', 'message-leave', 'message-no-signal', 'coach-add'] : []),
  'pages-360', 'pages-words', 'no-page-errors'];
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
function rest(method, path, token, body, prefer) {
  const args = ['-sS', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + (token || SUPABASE_KEY),
    '-H', 'content-type: application/json', '-w', '\n%{http_code}'];
  if (prefer) args.push('-H', 'prefer: ' + prefer);
  if (body) args.push('--data', JSON.stringify(body));
  const out = execFileSync('curl', args, { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not JSON */ }
  return { status: Number(out.slice(i + 1)), json };
}

const T0 = new Date().toISOString();
const { server, URL_APP } = await serve(REPO, APP);
/* locks:true only means the test browser does not fill in the top level: a new singer is at Level 1 */
const env = await launch({ locks: true, online: ONLINE });
const { page } = env;
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const has = (sel) => page.eval(`!!document.querySelector(${JSON.stringify(sel)})`);
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const H1 = `document.querySelector('main h1')?.textContent`;
const RANGE = { lo: 43, hi: 69, at: '2026-12-01T00:00:00Z', by: 'test' };
const phone = (range = RANGE) => page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1');
  ${range ? `localStorage.setItem('rp.range', ${JSON.stringify(JSON.stringify(range))});` : ''} localStorage.setItem('rp.start.out', JSON.stringify({ done: true }))`);
const shot = async (name) => {
  if (!process.env.RP_SHOTS) return;
  const s = await page.c.send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(process.env.RP_SHOTS, name + '.png'), Buffer.from(s.data, 'base64'));
};
let S = null, C = null, O = null;      /* the test singer, their coach, and an outsider (online only) */
const cleanUp = () => {
  if (!S) return 0;
  const a = rest('POST', '/rest/v1/rpc/clear_my_test_messages', S.access_token, { since: T0 }).json;
  const b = rest('POST', '/rest/v1/rpc/clear_my_test_messages', C.access_token, { since: T0 }).json;
  return (Number(a) || 0) + (Number(b) || 0);
};

try {
  await go('/home', `!!document.querySelector('main h1')`);
  await phone();

  if (want('profile-page')) {
    await go('/home', `!!document.querySelector('#go-profile')`);
    await page.tap('#go-profile');
    const opened = await page.waitFor(`location.hash === '#/profile' && !!document.querySelector('#profile-range-line')`, 5000);
    const p = await page.eval(`(() => { const ids = [...document.querySelectorAll('main > *, main section > *')].map((e) => e.id).filter(Boolean);
      const card = document.querySelector('#level-card');
      return { order: [...document.querySelectorAll('main > *')].map((e) => e.id || e.className.split(' ')[0] || e.tagName.toLowerCase()),
        rows: [...document.querySelectorAll('main > .btn-row')].map((b) => [b.id, b.textContent]),
        face: !!document.querySelector('#profile-head .avatar'), signIn: document.querySelector('#profile-sign-in')?.textContent ?? null, plan: !!document.querySelector('#profile-plan'),
        level: document.querySelector('#level-card-name')?.textContent, bar: !!document.querySelector('#xp-bar'), numbers: document.querySelector('#xp-numbers')?.textContent, how: document.querySelector('#go-xp')?.textContent,
        where: card?.dataset.where, range: document.querySelector('#profile-range-line')?.textContent, label: document.querySelector('#profile-voice-label')?.textContent,
        rangeTitle: document.querySelector('#profile-range .ex-label')?.textContent, old: ['#tips', '#fix-setting', '#go-account', '#go-setup', '#go-look', '#go-sound-check'].filter((s) => document.querySelector(s)),
        tab: !!document.querySelector('.tab[aria-current="page"]'), ids: ids.length }; })()`);
    const wantRows = [['go-coaches', copy.profile.coaches], ['go-library', copy.pages.library], ['go-progress', copy.profile.progress], ['go-programs', copy.program.door],
      ['go-settings', copy.profile.settings], ['go-help', copy.profile.help]];
    await shot('profile-signed-out');
    check('profile-page', opened && p.face && p.signIn === copy.account.signIn && !p.plan && p.level === 'Level 1 · Breath support' && p.bar && p.numbers === '0 / 500 XP' && p.how === copy.xp.how
      && p.where === 'profile' && p.rangeTitle === copy.train.range && p.range === 'G2 to A4 · Baritone' && p.label === copy.profile.closestVoice
      && JSON.stringify(p.rows) === JSON.stringify(wantRows) && p.old.length === 0 && !p.tab
      && p.order.indexOf('profile-head') < p.order.indexOf('level-card') && p.order.indexOf('level-card') < p.order.indexOf('profile-range') && p.order.indexOf('profile-range') < p.order.indexOf('go-coaches'),
      `opened from the picture ${opened}; signed out: "${p.signIn}", a plan shown ${p.plan}; level card "${p.level}", bar ${p.bar}, "${p.numbers}", "${p.how}"; "${p.rangeTitle}": "${p.range}", "${p.label}"; ` +
      `rows ${p.rows.map((r) => r[1]).join(', ')}; the old list's rows still here: ${p.old.join(', ') || 'none'}; top to bottom: ${p.order.join(' > ')}`);
  }

  if (want('profile-voice')) {
    const got = [];
    for (const [lo, hi] of [[40, 64], [45, 69], [48, 72], [53, 77], [57, 81], [60, 84]]) {
      await page.eval(`localStorage.setItem('rp.range', ${JSON.stringify(JSON.stringify({ ...RANGE, lo, hi }))})`);
      await go('/profile', `!!document.querySelector('#profile-range-line')`);
      got.push(await text('#profile-range-line'));
    }
    await page.eval(`localStorage.setItem('rp.range', ${JSON.stringify(JSON.stringify(RANGE))})`);
    const wantLines = ['E2 to E4 · Bass', 'A2 to A4 · Baritone', 'C3 to C5 · Tenor', 'F3 to F5 · Alto', 'A3 to A5 · Mezzo-soprano', 'C4 to C6 · Soprano'];
    check('profile-voice', JSON.stringify(got) === JSON.stringify(wantLines), got.join('; '));
  }

  if (want('profile-no-range')) {
    await phone(null);
    await go('/profile', `!!document.querySelector('#profile-range')`);
    const none = await text('#profile-range-none'), btn = await text('#profile-find-range'), line = await has('#profile-range-line');
    await page.tap('#profile-find-range');
    const opened = await page.waitFor(`location.hash === '#/train/ex/rangecheck'`, 5000);
    await phone();
    check('profile-no-range', none === copy.train.notMeasured && btn === copy.ex.rangecheck.name && !line && opened, `"${none}", button "${btn}", a voice type shown ${line}; the button opens Find your range ${opened}`);
  }

  if (want('profile-rows')) {
    const rows = [['go-coaches', '/profile/coaches', copy.profile.coaches], ['go-library', '/library', copy.pages.library], ['go-progress', '/profile/progress', copy.month.title],
      ['go-programs', '/profile/programs', copy.program.pick], ['go-settings', '/profile/settings', copy.profile.settings], ['go-help', '/profile/help', copy.profile.help]];
    const bad = [];
    await go('/home', `!!document.querySelector('#go-profile')`);
    await page.tap('#go-profile');
    await page.waitFor(`location.hash === '#/profile'`, 4000);
    for (const [id, to, title] of rows) {
      await page.waitFor(`!!document.querySelector('#${id}')`, 4000);
      await page.tap('#' + id);
      const there = await page.waitFor(`location.hash === '#${to}' && ${H1} === ${JSON.stringify(title)}`, 5000);
      if (!there) bad.push(`${id} did not open ${to} titled "${title}" (at ${await page.eval('location.hash')}, "${await page.eval(H1)}")`);
      await page.tap('main .back');
      if (!(await page.waitFor(`location.hash === '#/profile' && !!document.querySelector('#go-coaches')`, 4000))) {
        bad.push(`Back from ${to} went to ${await page.eval('location.hash')}`);
        await go('/profile', `!!document.querySelector('#go-coaches')`);
      }
    }
    /* Back from the profile itself: where the singer was */
    await page.tap('main .back');
    const home = await page.waitFor(`location.hash === '#/home'`, 4000);
    check('profile-rows', bad.length === 0 && home, bad.length ? bad.join('; ') : `the six rows each open their page and Back returns to the profile; Back from the profile goes Home ${home}`);
  }

  if (want('settings-page')) {
    await go('/profile', `!!document.querySelector('#go-settings')`);
    await page.tap('#go-settings');
    await page.waitFor(`location.hash === '#/profile/settings' && !!document.querySelector('#tips')`, 5000);
    const rows = await page.eval(`[...document.querySelectorAll('main .btn-row')].map((b) => [b.id, b.textContent])`);
    const wantRows = [['go-account', copy.profile.account], ['go-setup', copy.profile.setup], ['go-look', copy.profile.look], ['go-sound-check', copy.profile.soundCheck],
      ['tips', copy.profile.tipsOn], ['fix-setting', copy.profile.fixOn]];
    const opens = [];
    for (const [id, to] of [['go-account', '/profile/account'], ['go-setup', '/profile/setup'], ['go-look', '/profile/look'], ['go-sound-check', '/profile/sound-check']]) {
      await page.tap('#' + id);
      const there = await page.waitFor(`location.hash === '#${to}' && !!document.querySelector('main h1')`, 8000);
      await sleep(400);          /* the page settles before a finger gets to Back */
      await page.tap('main .back');
      const back = await page.waitFor(`location.hash === '#/profile/settings' && !!document.querySelector('#tips')`, 5000);
      opens.push([id, there && back]);
      if (!back) await go('/profile/settings', `!!document.querySelector('#tips')`);
    }
    /* opened straight at its address (no history): each one's own Back still lands on Settings */
    await go('/profile/look', `!!document.querySelector('main .back')`);
    await page.tap('main .back');
    const direct = await page.waitFor(`location.hash === '#/profile/settings'`, 4000);
    await page.waitFor(`!!document.querySelector('#tips')`, 4000);
    await page.tap('#tips');
    await page.tap('#fix-setting');
    const off = [await text('#tips'), await text('#fix-setting')];
    await go('/profile/settings', `!!document.querySelector('#tips')`);
    const kept = [await text('#tips'), await text('#fix-setting')];
    await page.tap('#tips');
    await page.tap('#fix-setting');
    await page.tap('main .back');
    const up = await page.waitFor(`location.hash === '#/profile'`, 4000);
    check('settings-page', JSON.stringify(rows) === JSON.stringify(wantRows) && opens.every((o) => o[1]) && direct && off[0] === copy.profile.tipsOff && off[1] === copy.profile.fixOff
      && kept[0] === copy.profile.tipsOff && kept[1] === copy.profile.fixOff && up,
      `rows ${rows.map((r) => r[1]).join(', ')}; each opens and comes back ${JSON.stringify(opens)}; Look opened at its own address goes back to Settings ${direct}; ` +
      `switched off: ${off.join(', ')}; after closing and opening the app: ${kept.join(', ')}; Back goes to the profile ${up}`);
  }

  if (want('help-voice')) {
    await go('/profile/help', `!!document.querySelector('#help-know')`);
    await page.eval(`document.querySelector('#help-know').open = true`);
    const lines = await page.eval(`[...(document.querySelector('#help-know .know[data-where=${JSON.stringify(copy.train.range)}]')?.querySelectorAll('li, p') ?? [])].map((e) => e.textContent)`);
    const tour = await has('#help-tour') || await page.eval(`document.body.innerText.includes(${JSON.stringify(copy.tour?.replay ?? 'Replay the tour')})`);
    await go('/profile', `!!document.querySelector('#profile-range-line')`);
    const onProfile = await page.eval(`document.querySelector('main').innerText.includes(${JSON.stringify(copy.profile.voiceGuide)})`);
    const wantLines = [copy.profile.voiceGuide, copy.profile.voiceReal, copy.profile.voiceSits, copy.profile.voiceSounds];
    check('help-voice', wantLines.every((l) => lines.includes(l)) && !onProfile && tour, `Help's "Good to know", ${copy.train.range}: ${lines.join(' ')}; the same on the profile itself ${onProfile}; Help offers to replay the tour ${tour}`);
  }

  if (want('coaches-signed-out')) {
    await go('/profile/coaches', `!!document.querySelector('#coach-add')`);
    await sleep(600);
    const c = await page.eval(`({ h1: ${H1}, line: document.querySelector('#coach-sign-in')?.textContent, btn: document.querySelector('#coach-sign-in-go')?.textContent,
      cards: document.querySelectorAll('.coach-card').length, box: !!document.querySelector('#coach-email'), heads: [...document.querySelectorAll('main h2')].map((h) => h.textContent) })`);
    await shot('coaches-signed-out');
    await page.tap('#coach-sign-in-go');
    const account = await page.waitFor(`location.hash === '#/profile/account'`, 4000);
    check('coaches-signed-out', c.h1 === copy.profile.coaches && c.line === copy.coaches.signIn && c.btn === copy.coaches.signInButton && c.cards === 0 && !c.box
      && JSON.stringify(c.heads) === JSON.stringify([copy.coaches.add]) && account,
      `"${c.h1}": "${c.line}" with "${c.btn}" (opens the account page ${account}); cards ${c.cards}; an email box ${c.box}; headings ${c.heads.join(', ')}`);
  }

  if (want('coach-unknown')) {
    await go('/profile/coach/not-a-coach', `!!document.querySelector('#coach-talk')`);
    const said = await text('#no-coach'), box = await has('#talk-text');
    await page.tap('main .back');
    const back = await page.waitFor(`location.hash === '#/profile/coaches'`, 4000);
    check('coach-unknown', said === copy.coaches.noCoach && !box && back, `"${said}", a message box ${box}; Back goes to Your coaches ${back}`);
  }

  if (ONLINE && want('profile-signed-in', 'coaches-card', 'coach-message', 'message-leave', 'message-no-signal', 'coach-add', 'pages-360', 'pages-words')) {
    const token = (email) => rest('POST', '/auth/v1/token?grant_type=password', null, { email, password: password(email) }).json;
    S = token(EMAIL); C = token(COACH_EMAIL); O = token(OUTSIDER_EMAIL);
    if (!S?.access_token || !C?.access_token || !O?.access_token) throw new Error('the test accounts could not sign in');
    const linked = (rest('GET', `/rest/v1/coach_students?select=coach_id&student_id=eq.${S.user.id}&coach_id=eq.${C.user.id}`, S.access_token).json ?? []).length === 1;
    if (!linked) throw new Error('the test singer is not linked to the test coach');
    await phone();
    await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
    if (await has('#email')) {
      await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
      if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 20000))) throw new Error('could not sign in as the test singer');
    }
    await page.eval(`localStorage.setItem('rp.start.' + ${JSON.stringify(S.user.id)}, JSON.stringify({ done: true }))`);
    const coachPage = '/profile/coach/' + C.user.id;
    const between = (t) => {
      const r = rest('GET', `/rest/v1/messages?select=id,from_id,to_id,body,read_at,created_at&created_at=gte.${encodeURIComponent(T0)}&or=(and(from_id.eq.${S.user.id},to_id.eq.${C.user.id}),and(from_id.eq.${C.user.id},to_id.eq.${S.user.id}))&order=created_at.asc`, t).json;
      return Array.isArray(r) ? r : [];          /* a refusal reads nothing */
    };

    if (want('profile-signed-in')) {
      /* the name and username the account was given at sign-up */
      const prof = S.user.user_metadata ?? {};
      await go('/profile', `!!document.querySelector('#go-settings')`);
      await page.waitFor(`!!document.querySelector('#go-billing')`, 8000);
      await sleep(600);
      const a = await page.eval(`({ name: document.querySelector('#profile-name')?.textContent ?? null, user: document.querySelector('#profile-username')?.textContent ?? null, plan: document.querySelector('#profile-plan')?.textContent ?? null,
        signIn: !!document.querySelector('#profile-sign-in'), billing: document.querySelector('#go-billing')?.textContent ?? null, team: !!document.querySelector('#go-team'),
        rows: [...document.querySelectorAll('main > .btn-row')].map((b) => b.id), face: document.querySelector('#profile-head .avatar')?.textContent,
        streak: document.querySelector('#streak .streak-n, #streak-none')?.textContent ?? null, addName: !!document.querySelector('#profile-add-name') })`);
      /* the streak shows on the profile (Robert, 14 Dec, Build 16): the days, or how to start one */
      const streakOk = !!a.streak && (a.streak === copy.streak.none || /\d/.test(a.streak));
      /* previewing a plan (only the owner and the test accounts can): the plan is named */
      await page.eval(`localStorage.setItem('rp.billing.preview', 'planB')`);
      await go('/profile', `!!document.querySelector('#go-settings')`);
      const named = await page.waitFor(`document.querySelector('#profile-plan')?.textContent === 'Plan B'`, 8000);
      await shot('profile-signed-in');
      await page.eval(`localStorage.setItem('rp.billing.preview', 'free')`);
      await go('/profile', `!!document.querySelector('#go-settings')`);
      const free = await page.waitFor(`document.querySelector('#profile-plan')?.textContent === ${JSON.stringify(copy.billing.previewFree)}`, 8000);
      await page.eval(`localStorage.removeItem('rp.billing.preview')`);
      check('profile-signed-in', !!prof.display_name && a.name === prof.display_name && !!prof.username && a.user === '@' + prof.username && a.plan === null && !a.signIn && a.billing?.startsWith(copy.profile.plan) && !a.team
        && JSON.stringify(a.rows) === JSON.stringify(['go-coaches', 'go-library', 'go-progress', 'go-programs', 'go-billing', 'go-settings', 'go-help']) && named && free
        && streakOk && a.addName === (prof.display_name === S.user.email.split('@')[0]),
        `name "${a.name}" (the account's: "${prof.display_name}"), username "${a.user}" (the account's: "${prof.username}"), picture "${a.face}"; with no plan being previewed, a plan shown: ${a.plan}; ` +
        `previewing Plan B it says so ${named}, previewing free it says "${copy.billing.previewFree}" ${free}; streak "${a.streak}"; "${copy.profile.addName}" shown ${a.addName}; rows ${a.rows.join(', ')}; Team for an account with no role ${a.team}`);
    }

    if (want('coaches-card')) {
      /* the account's assignments, answered here (a coach makes them in the coach's own screens): two still to do,
         one with a note; one done, with a note */
      const work = [
        { id: 21, coach_id: C.user.id, title: 'Lip trills, slow', note: 'Keep the air steady.', app_ex_id: 'liptrill', cadence: 'daily', done_at: null, created_at: '2026-12-10T10:00:00Z' },
        { id: 22, coach_id: C.user.id, title: 'Record verse one', note: '', app_ex_id: null, cadence: 'once', done_at: null, created_at: '2026-12-09T10:00:00Z' },
        { id: 23, coach_id: C.user.id, title: 'Sirens', note: 'Lighter at the top.', app_ex_id: 'siren', cadence: 'once', done_at: new Date(Date.now() - 2 * 864e5).toISOString(), created_at: '2026-12-07T10:00:00Z' },
      ];
      await page.fake('*supabase.co/rest/v1/assignments*', (r) => (r.method === 'GET' ? { status: 200, body: work } : { pass: true }));
      await go('/profile/coaches', `!!document.querySelector('.coach-card')`, 15000);
      await sleep(500);
      const since = rest('GET', `/rest/v1/coach_students?select=created_at&student_id=eq.${S.user.id}&coach_id=eq.${C.user.id}`, S.access_token).json?.[0]?.created_at;
      const c = await page.eval(`(() => { const el = document.querySelector('.coach-card'); const cs = getComputedStyle(el);
        return { n: document.querySelectorAll('.coach-card').length, who: el.querySelector('.coach-who strong')?.textContent, face: el.querySelector('.coach-face')?.textContent, since: el.querySelector('.coach-since')?.textContent,
          work: [...el.querySelectorAll('.coach-work li')].map((x) => x.textContent), done: el.querySelector('.coach-done')?.textContent, start: el.querySelector('[data-go="coach-start"]')?.textContent ?? null, message: el.querySelector('[data-go="coach-message"]')?.textContent ?? null,
          gold: cs.borderTopColor, faceColour: getComputedStyle(el.querySelector('.coach-face')).backgroundColor, startColour: getComputedStyle(el.querySelector('[data-go="coach-start"]')).backgroundColor,
          notes: [...document.querySelectorAll('#coach-notes .coach-note')].map((n) => n.innerText.replace(/\\s+/g, ' ').trim()), heads: [...document.querySelectorAll('main h2')].map((h) => h.textContent) }; })()`);
      const day = since ? new Date(since).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null;
      await shot('coaches');
      await page.tap('.coach-card [data-go="coach-start"]');
      const opened = await page.waitFor(`location.hash === '#/train/ex/liptrill'`, 5000);
      await page.fake(null);
      check('coaches-card', c.n === 1 && c.who === 'Test Coach' && c.face === 'TC' && !!day && c.since === fill(copy.coaches.since, { date: day }) && JSON.stringify(c.work) === JSON.stringify(['Lip trills, slow', 'Record verse one', 'Sirens']) && c.done === fill(copy.coaches.doneOf, { done: 1, all: 3 })
        && c.start === copy.coaches.start && c.message?.startsWith(copy.coaches.message) && c.gold === 'rgb(39, 38, 51)' /* Build 17: a card's edge is neutral */ && c.faceColour === 'rgb(77, 163, 255)' && c.startColour === 'rgb(77, 163, 255)'
        && c.notes.length === 2 && c.notes[0].includes('Lip trills, slow') && c.notes[0].includes('Keep the air steady.') && c.notes[1].includes('Lighter at the top.')
        && c.heads.includes(copy.coaches.notes) && c.heads.includes(copy.coaches.add) && opened,
        `one blue card (${c.gold}): "${c.who}" (${c.face}), "${c.since}", this week: ${c.work.join(', ')} ("${c.done}"); "${c.start}" opened the exercise ${opened}; "${c.message}"; notes: ${c.notes.join(' | ')}; headings ${c.heads.join(', ')}`);
    }

    if (want('coach-message')) {
      const body = 'Check message ' + Date.now();
      await go('/profile/coaches', `!!document.querySelector('.coach-card [data-go="coach-message"]')`, 15000);
      await page.tap('.coach-card [data-go="coach-message"]');
      const there = await page.waitFor(`location.hash === '#${coachPage}' && !!document.querySelector('#talk-text')`, 8000);
      const title = await page.waitFor(`${H1}?.includes('Test Coach')`, 8000);
      const offEmpty = await page.eval(`document.querySelector('#talk-send').disabled`);
      await page.tap('#talk-text');
      await page.type(body);
      /* two quick taps */
      await page.eval(`(() => { const b = document.querySelector('#talk-send'); b.click(); b.click(); })()`);
      const shown = await page.waitFor(`[...document.querySelectorAll('.talk-msg[data-mine="1"]')].some((m) => m.textContent === ${JSON.stringify(body)})`, 10000);
      const cleared = (await page.eval(`document.querySelector('#talk-text').value`)) === '';
      await sleep(800);
      const atCoach = between(C.access_token).filter((m) => m.body === body);
      /* the coach answers, in the coach's own screens (here: as the coach, through the same table) */
      const reply = 'Coach reply ' + Date.now();
      const sent = rest('POST', '/rest/v1/messages', C.access_token, { from_id: C.user.id, to_id: S.user.id, body: reply });
      await go('/profile/coaches', `!!document.querySelector('.coach-card [data-go="coach-message"]')`, 15000);
      const isNew = await page.waitFor(`document.querySelector('.coach-card [data-go="coach-message"]')?.dataset.unread === '1'`, 8000);
      const newSays = await text('.coach-card .coach-unread');
      await page.tap('.coach-card [data-go="coach-message"]');
      const got = await page.waitFor(`[...document.querySelectorAll('.talk-msg[data-mine="0"]')].some((m) => m.textContent === ${JSON.stringify(reply)})`, 10000);
      await shot('coach-talk');
      const sides = await page.eval(`(() => { const mine = document.querySelector('.talk-msg[data-mine="1"]').getBoundingClientRect(), theirs = [...document.querySelectorAll('.talk-msg[data-mine="0"]')].at(-1).getBoundingClientRect();
        return { mineRight: Math.round(innerWidth - mine.right), theirsLeft: Math.round(theirs.left), theirsGold: getComputedStyle([...document.querySelectorAll('.talk-msg[data-mine="0"]')].at(-1)).borderTopColor }; })()`);
      let read = false;
      for (let i = 0; i < 16 && !read; i++) {
        read = !!between(S.access_token).find((m) => m.body === reply)?.read_at;
        if (!read) await sleep(500);
      }
      await go('/profile/coaches', `!!document.querySelector('.coach-card [data-go="coach-message"]')`, 15000);
      await sleep(1200);
      const stillNew = await page.eval(`document.querySelector('.coach-card [data-go="coach-message"]')?.dataset.unread`);
      /* nobody else: an outsider, and someone signed out, read none of them */
      const outsider = between(O.access_token).length, anon = between(null).length;
      check('coach-message', there && title && offEmpty === true && shown && cleared && atCoach.length === 1 && sent.status === 201 && isNew && newSays === fill(copy.coaches.unread, { n: 1 }) && got
        && sides.mineRight < sides.theirsLeft + 40 && sides.theirsGold === 'rgb(39, 38, 51)' /* Build 17: a message's edge is neutral; whose it is shows by its side */ && read && stillNew === '0' && outsider === 0 && anon === 0,
        `Message opens the page ${there}, titled with the coach ${title}; Send waits for words ${offEmpty}; sent with two quick taps: shown ${shown}, the box emptied ${cleared}, the coach has ${atCoach.length}; ` +
        `the coach's reply (${sent.status}): "${newSays}" on the card ${isNew}, on the page ${got} (blue, on the left: ${JSON.stringify(sides)}), marked read ${read}, then no longer new (${stillNew}); ` +
        `an outsider reads ${outsider}, signed out ${anon}`);
    }

    if (want('message-leave')) {
      const draft = 'Half a message ' + Date.now();
      await go(coachPage, `!!document.querySelector('#talk-text')`, 15000);
      await page.tap('#talk-text');
      await page.type(draft);
      /* leaves partway: another screen, then back */
      await page.tap('main .back');
      await page.waitFor(`location.hash === '#/profile/coaches'`, 4000);
      await page.waitFor(`!!document.querySelector('.coach-card [data-go="coach-message"]')`, 15000);
      await page.tap('.coach-card [data-go="coach-message"]');
      await page.waitFor(`!!document.querySelector('#talk-text')`, 8000);
      const afterLeave = await page.eval(`document.querySelector('#talk-text').value`);
      /* the app closed and opened again, later */
      await go('/home', `!!document.querySelector('main h1')`);
      await go(coachPage, `!!document.querySelector('#talk-text')`, 15000);
      const afterClose = await page.eval(`document.querySelector('#talk-text').value`);
      /* the phone sleeps with the page open */
      const show = await env.hide();
      await sleep(1500);
      await show();
      await sleep(800);
      const afterSleep = await page.eval(`document.querySelector('#talk-text')?.value`);
      const sentNothing = between(C.access_token).filter((m) => m.body === draft).length;
      await page.eval(`(() => { const t = document.querySelector('#talk-text'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(t, ''); t.dispatchEvent(new Event('input', { bubbles: true })); })()`);
      await sleep(200);
      const gone = await page.eval(`Object.keys(localStorage).filter((k) => k.startsWith('rp.coach-draft.')).length`);
      check('message-leave', afterLeave === draft && afterClose === draft && afterSleep === draft && sentNothing === 0 && gone === 0,
        `words written and not sent: after leaving "${afterLeave === draft}", after closing and opening the app ${afterClose === draft}, after the phone slept ${afterSleep === draft}; sent meanwhile: ${sentNothing}; ` +
        `emptied, nothing is kept on the phone (${gone})`);
    }

    if (want('message-no-signal')) {
      const body = 'No signal message ' + Date.now();
      await go(coachPage, `!!document.querySelector('#talk-text')`, 15000);
      await page.cutOff('*supabase.co*');
      await page.tap('#talk-text');
      await page.type(body);
      await page.tap('#talk-send');
      const said = await page.waitFor(`document.querySelector('#talk-failed')?.textContent === ${JSON.stringify(copy.coaches.notSent)}`, 10000);
      const keptWords = (await page.eval(`document.querySelector('#talk-text').value`)) === body;
      const shownAsSent = await page.eval(`[...document.querySelectorAll('.talk-msg')].some((m) => m.textContent === ${JSON.stringify(body)})`);
      await page.cutOff(null);
      await page.eval(`(() => { const b = document.querySelector('#talk-send'); b.click(); b.click(); })()`);
      const shown = await page.waitFor(`[...document.querySelectorAll('.talk-msg[data-mine="1"]')].some((m) => m.textContent === ${JSON.stringify(body)})`, 10000);
      const failedGone = !(await has('#talk-failed'));
      await sleep(800);
      const n = between(C.access_token).filter((m) => m.body === body).length;
      check('message-no-signal', said && keptWords && !shownAsSent && shown && failedGone && n === 1,
        `with no signal: "${copy.coaches.notSent}" ${said}, the words stay in the box ${keptWords}, shown as sent ${shownAsSent}; back online, sent with two quick taps: shown ${shown}, the line gone ${failedGone}, the coach has ${n}`);
    }

    if (want('coach-add')) {
      const rpc = [];
      /* Build 16, Part 7: Add a coach is its own screen (the email way here; the code way in the coachside suite) */
      await go('/profile/coaches/add', `!!document.querySelector('#coach-email')`, 15000);
      const ask = async (v, twice) => {
        await page.eval(`(() => { const t = document.querySelector('#coach-email'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(t, ${JSON.stringify(v)}); t.dispatchEvent(new Event('input', { bubbles: true })); })()`);
        await sleep(150);
        await page.eval(`(() => { const b = document.querySelector('#coach-connect'); b.click(); ${twice ? 'b.click();' : ''} })()`);
      };
      const offEmpty = await page.eval(`document.querySelector('#coach-connect').disabled`);
      /* one set of answers for this whole check: first every call is counted and let through to the real server;
         then (real = false) the asking and the invite are answered here, so no request is left on the test accounts */
      const asks = [], answers = [];
      let waiting = [], real = true;
      await page.fake('*supabase.co/rest/v1/*', (r) => {
        if (r.url.includes('/rpc/')) rpc.push(r.url.split('/rpc/')[1]);
        if (real) return { pass: true };
        if (r.url.includes('/rpc/request_coach_by_email')) { asks.push(r.body); waiting = [{ id: 'req-1', coach_id: 'c9', from_coach: false, status: 'pending', created_at: '2026-12-13T10:00:00Z' }]; return { status: 200, body: 'Dana Coach' }; }
        if (r.url.includes('/rpc/answer_invite')) { answers.push(r.body); waiting = []; return { status: 200, body: 'Ines Coach' }; }
        if (r.url.includes('/coach_requests') && r.method === 'GET') return { status: 200, body: waiting };
        if (r.url.includes('/profiles') && r.url.includes('display_name') && (r.url.includes('c9') || r.url.includes('c8'))) return { status: 200, body: [{ id: 'c9', display_name: 'Dana Coach' }, { id: 'c8', display_name: 'Ines Coach' }] };
        return { pass: true };
      });
      await ask('not an email');
      const notEmail = await page.waitFor(`document.querySelector('#coach-said')?.textContent === ${JSON.stringify(copy.coaches.notEmail)}`, 4000);
      const askedNone = rpc.filter((x) => x.startsWith('request_coach_by_email')).length;
      /* the server's own plain answers */
      await ask(COACH_EMAIL);
      const already = await page.waitFor(`document.querySelector('#coach-said')?.textContent === 'Test Coach already teaches you.'`, 10000);
      await ask('nobody-' + Date.now() + '@example.com');
      const noAccount = await page.waitFor(`document.querySelector('#coach-said')?.textContent === 'No account with that email. They need to sign up first.'`, 10000);
      const requestsMade = (rest('GET', `/rest/v1/coach_requests?select=id&student_id=eq.${S.user.id}&created_at=gte.${encodeURIComponent(T0)}`, S.access_token).json ?? []).length;
      /* a yes from the server, answered here: asked with two quick taps, once */
      real = false;
      await ask('dana@example.com', true);
      const asked = await page.waitFor(`document.querySelector('#coach-said')?.textContent === ${JSON.stringify(fill(copy.coaches.asked, { name: 'Dana Coach' }))}`, 8000);
      const boxEmpty = (await page.eval(`document.querySelector('#coach-email').value`)) === '';
      await go('/profile/coaches', `!!document.querySelector('#go-add-coach')`, 15000);
      const waits = await page.waitFor(`document.querySelector('.coach-waiting')?.textContent === ${JSON.stringify(fill(copy.coaches.waiting, { name: 'Dana Coach' }))}`, 8000);
      /* a coach's invite: answered Yes, once */
      waiting = [{ id: 'inv-1', coach_id: 'c8', from_coach: true, status: 'pending', created_at: '2026-12-13T11:00:00Z' }];
      await go('/profile/coaches', `!!document.querySelector('.coach-invite')`, 15000);
      const invite = await text('.coach-invite .line');
      await shot('coach-invite');
      await page.eval(`(() => { const b = document.querySelector('.coach-invite [data-go="invite-yes"]'); b.click(); b.click(); })()`);
      await page.waitFor(`!document.querySelector('.coach-invite')`, 10000);
      await sleep(1500);
      await page.fake(null);
      check('coach-add', offEmpty === true && notEmail && askedNone === 0 && already && noAccount && requestsMade === 0 && asked && waits && boxEmpty && asks.length === 1 && asks[0].p_email === 'dana@example.com'
        && invite === fill(copy.coaches.invite, { name: 'Ines Coach' }) && answers.length === 1 && answers[0].p_id === 'inv-1' && answers[0].p_yes === true,
        `Ask waits for an email ${offEmpty}; not an email: said ${notEmail}, asked ${askedNone}; the coach you have: "Test Coach already teaches you." ${already}; an email with no account: said ${noAccount}; requests left on the test account: ${requestsMade}; ` +
        `a yes (answered here), with two quick taps: "${fill(copy.coaches.asked, { name: 'Dana Coach' })}" ${asked}, then waiting ${waits}, the box emptied ${boxEmpty}, asked ${asks.length} time(s); ` +
        `an invite "${invite}": Yes sent ${answers.length} time(s) ${JSON.stringify(answers[0])}`);
    }
  }

  if (want('pages-360', 'pages-words')) {
    const out = [], stray = [];
    const views = [['/profile', '#go-settings'], ['/profile/settings', '#tips'], ['/profile/coaches', '#coach-add'], ['/profile/progress', 'main h1'], ['/profile/xp', 'main h1'],
      ...(S ? [['/profile/coach/' + C.user.id, '#talk-text']] : [['/profile/coach/none', '#no-coach']])];
    for (const [w, h] of [[390, 844], [360, 740]]) {
      await page.c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      for (const [hash, ready] of views) {
        await go(hash, `!!document.querySelector(${JSON.stringify(ready)})`, 15000);
        await sleep(S ? 1500 : 400);
        const r = await page.eval(`(() => { const small = [...document.querySelectorAll('main button, main input, main textarea')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.height < 44 || b.width < 44); });
          return { scroll: document.documentElement.scrollWidth > innerWidth, small: small.map((e) => e.id || e.className || e.textContent).slice(0, 4) }; })()`);
        out.push({ w, hash, ...r });
        if (w === 390) stray.push(...(await strayWords(page)).map((l) => hash + ': ' + l));
      }
    }
    await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    const bad = out.filter((o) => o.scroll || o.small.length);
    if (want('pages-360')) check('pages-360', bad.length === 0, bad.length ? bad.map((o) => `${o.hash} at ${o.w}: ${o.scroll ? 'scrolls sideways' : 'fits'}${o.small.length ? ', small: ' + o.small.join(', ') : ''}`).join('; ')
      : `the profile, Settings, Your coaches, a coach's messages, Your progress and How XP works fit at 390 and 360 wide, every button at least 44 high and wide (${out.length} views, ${S ? 'signed in' : 'signed out'})`);
    if (want('pages-words')) check('pages-words', stray.length === 0, stray.length ? 'words not from the copy: ' + [...new Set(stray)].join(' | ') : 'every word on the profile and its pages is from the copy');
  }

  check('no-page-errors', page.errors.length === 0, page.errors.join(' | '));
} catch (e) {
  const why = 'the test stopped: ' + String(e.message || e).split('\n')[0];
  const said = new Set(results.map((r) => r.name));
  for (const name of ALL) if (want(name) && !said.has(name)) check(name, false, why);
} finally {
  await page.fake(null).catch(() => null);
  await page.cutOff(null).catch(() => null);
  if (S) {
    const n = cleanUp();
    console.log(`cleaned up: ${n} test messages removed (clear_my_test_messages)`);
  }
  await env.close();
  server.close();
}
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} checks FAILED` : `all ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
