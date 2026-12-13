/* Big build 5, Parts B to E: the app's AI, on its screens. Online, signed in
   as the test singer (RP_ONLINE=1). The AI server function is real where a
   check says so (signed out, not set up yet, the owner's views refused);
   everywhere else the screens get a known answer from a stand-in for the
   server (page.fake), so what is checked is what the APP does with an answer:
   the live AI's own answers are graded by tests/ai-live.test.mjs once the key
   is set. Removed at the end: help requests, AI plans, program runs and
   ratings this run made (clear_my_test_programs).
   - Help: signed out it says to sign in; the answer is marked as the AI's;
     pain gets rest, the voice-care lessons and a doctor line; a person when
     asked; with the AI not set up, "Ask a person instead" really saves the
     question, and it shows under "Your questions to a person".
   - What is sent: Help sends the question and at most four earlier turns;
     the assistant the screen, the singer's song ids and titles, never an email.
   - The assistant: on every main screen; hidden while singing; opening
     happens at once; a change waits for Do it, whatever the AI says; Cancel
     changes nothing; a made-up exercise is "couldn't find that"; a note goes
     into today's check-in only after Do it.
   - Make me a plan: signed out it says to sign in; a plan that passes the
     rules is shown, marked made by AI and draft, its coach line shown and its
     research not; kept on the account with its research; started like a
     preset; two failed tries offer the closest preset and say so; a second
     try sends what failed.
   - The weekly change: "By itself" changes the plan and says so; "Ask me
     first" waits for Do it, and Cancel keeps it; a change to the week under
     way fails the check twice and the plan stays as it is.
   - The owner's views and the usage log are closed to a singer.
   - Pages at 360; every word from the copy (the AI's own words aside). */
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { strayWords } from './checks.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { LESSONS } from '../src/core/lessons.ts';
import { FOUNDATIONS, PITCH_TOP, PROGRAMS } from '../src/core/programs.ts';
import { dayOf } from '../src/core/streak.ts';
import { addDays, weekSpan } from '../src/core/weeks.ts';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { EMAIL, OUTSIDER_EMAIL, password } from './test-account.mjs';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const REPO = resolve(WEB, '..');
const APP = resolve(process.env.APP_DIR || resolve(REPO, 'app'));
const results = [];
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
const want = (name) => !ONLY.length || ONLY.includes(name);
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
const signIn = (email) => rest('POST', '/auth/v1/token?grant_type=password', null, { email, password: password(email) }).json;
const S = signIn(EMAIL);
if (!S?.access_token) { console.log('FAIL setup: could not sign in as the test singer'); process.exit(1); }
const ME = S.user.id, TOKEN = S.access_token;
const T0 = new Date(Date.now() - 1000).toISOString();
const today = dayOf(Date.now());

/** a preset, written the way the AI answers */
const asAi = (p, name) => ({
  name: name ?? p.name, line: 'A plan made for you.', days: p.days, next: p.next ?? '',
  goals: p.goals.map((g) => ({ id: g.id, line: g.line, ex: g.test.ex, level: g.test.level, by: g.test.by })),
  blocks: p.blocks.map((b) => ({ days: b.days, focus: b.focus, light: !!b.light,
    parts: b.parts.map((x) => (x.kind === 'song' ? { role: 'song', id: '', level: 1, mins: x.mins, to: x.to } : { role: x.role, id: x.id, level: x.level, mins: x.mins, to: '' })) })),
  lessons: p.lessons, research: [{ id: 'rest', used_for: 'rest days in each week' }], coach: 'A coach can hear what the app can\'t.',
});
const blank = { type: 'none', target: '', level: 0, on: false, speed: 0, key: 0, from: -1, to: -1, text: '' };
const say = (reply, action = {}, more = {}) => ({ reply, outcome: 'answered', lessons: [], action: { ...blank, ...action }, person: false, ai: true, ...more });

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ mic: process.env.RP_MIC, allowMic: true, online: true });
const { page } = env;
let loads = 0;
const go = async (hash, ready, ms = 15000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const route = () => page.eval(`location.hash.slice(1)`);
const fits = () => page.eval(`document.documentElement.scrollWidth <= window.innerWidth + 1`);
const sent = [];
let answer = () => ({ status: 503, body: { error: 'not_ready' } });
const fakeOn = async () => page.fake('*functions/v1/ai*', (r) => {
  sent.push(r.body);
  return answer(r.body);
});
const fakeOff = () => page.fake(null);
const LESSON_TITLES = new Set(LESSONS.map((l) => l.title));
const PROGRAM_WORDS = new Set(PROGRAMS.flatMap((p) => [p.name, p.line, ...p.goals.map((g) => g.line)]));
const stray = async () => (await strayWords(page)).filter((l) => !LESSON_TITLES.has(l) && !PROGRAM_WORDS.has(l));
const words = [];
const narrow = [];
const look = async (name) => {
  for (const w of await stray()) words.push(name + ': ' + w);
  if (!(await fits())) narrow.push(name);
};
/* Make me a plan is a link that opens its box (Build 6); open it if it is a link, so a broken build fails the check instead of stopping the run */
const openMake = async () => {
  if (await page.eval(`!!document.querySelector('#make-open')`)) await page.tap('#make-open');
};
const ask = async (q) => {
  await page.tap('#help-question');
  await page.type(q);
  await page.tap('#help-send');
};
const tell = async (m) => {
  if (!(await page.eval(`!!document.querySelector('#assistant')`))) await page.tap('#assistant-open');
  await page.waitFor(`!!document.querySelector('#assistant-text')`, 3000);
  await page.tap('#assistant-text');
  await page.type(m);
  const n = await page.eval(`document.querySelectorAll('.assistant-turn').length`);
  await page.tap('#assistant-send');
  await page.waitFor(`document.querySelectorAll('.assistant-turn').length > ${n}`, 8000);
};
const lastTurn = (sel) => page.eval(`[...document.querySelectorAll('.assistant-turn')].at(-1)?.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const forget = () => page.eval(`Object.keys(localStorage).filter((k) => /^rp\\.(program|checkins|ticks|wrapup|ratings|aiweek|aiplans|checkin|level\\.liptrill)/.test(k)).forEach((k) => localStorage.removeItem(k))`);
const openRuns = () => rest('GET', `/rest/v1/program_runs?select=id&student_id=eq.${ME}&ended_at=is.null`, TOKEN).json ?? [];
const endAll = () => { for (const r of openRuns()) rest('PATCH', `/rest/v1/program_runs?id=eq.${r.id}`, TOKEN, { ended_at: new Date().toISOString() }); };

try {
  rest('POST', '/rest/v1/rpc/clear_my_test_programs', TOKEN, { since: new Date(Date.now() - 6 * 3600e3 + 60e3).toISOString() });
  endAll();

  /* ---------------- signed out ---------------- */
  await go('/profile/help', `!!document.querySelector('h1')`);
  if (want('help-signed-out')) {
    check('help-signed-out', (await page.eval(`document.querySelector('#help-signin')?.textContent`)) === copy.ai.errors.signed_out &&
      !(await page.eval(`!!document.querySelector('#help-question')`)), 'Help says to sign in, and has no question box');
  }
  if (want('plan-signed-out')) {
    await go('/profile/programs', `!!document.querySelector('#make-open') || !!document.querySelector('#program-make')`);
    await openMake();
    await page.waitFor(`!!document.querySelector('#program-make')`, 3000);
    check('plan-signed-out', (await page.eval(`document.querySelector('#make-signin')?.textContent`)) === copy.ai.signIn && !(await page.eval(`!!document.querySelector('#make-go')`)));
  }
  if (want('server-signed-out')) {
    const r = execFileSync('curl', ['-sS', '-o', '/dev/null', '-w', '%{http_code}', '-X', 'POST', SUPABASE_URL + '/functions/v1/ai', '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'content-type: application/json', '--data', '{"kind":"help","question":"hi"}'], { encoding: 'utf8' });
    check('server-signed-out', r === '401', `the AI server, with no sign-in: ${r}`);
  }

  /* ---------------- signed in ---------------- */
  await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
  if (!(await page.eval(`!!document.querySelector('#sign-out')`))) {
    await page.tap('#email');
    await page.type(EMAIL);
    await page.tap('#password');
    await page.type(password(EMAIL));
    await page.tap('#sign-in');
    if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
  }
  await forget();

  if (want('server-not-ready')) {
    /* the real server: until the key is set it says so; once set this check expects an answer */
    const r = rest('POST', '/functions/v1/ai', TOKEN, { kind: 'help', question: 'What is a lip trill?' });
    const ready = r.status === 200 && typeof r.json?.answer === 'string';
    check('server-not-ready', (r.status === 503 && r.json?.error === 'not_ready') || ready, `the AI server, signed in: ${r.status} ${r.json?.error ?? (ready ? 'answered' : '')}`);
  }

  if (want('help-not-ready-person')) {
    await go('/profile/help', `!!document.querySelector('#help-question')`);
    const q = 'ai-test ' + Date.now() + ': can someone check my sheet music?';
    await ask(q);
    await page.waitFor(`!!document.querySelector('.help-turn')`, 15000);
    const err = await page.eval(`document.querySelector('.help-turn .help-error')?.textContent ?? null`);
    const real = rest('POST', '/functions/v1/ai', TOKEN, { kind: 'help', question: 'x' }).status;
    if (real === 503) {
      await page.tap('.help-turn .help-to-person');
      const said = await page.waitFor(`[...document.querySelectorAll('.help-person')].some((e) => e.textContent === ${JSON.stringify(copy.ai.personSent)})`, 8000);
      const row = rest('GET', `/rest/v1/help_requests?select=question,reason,status&student_id=eq.${ME}&question=eq.${encodeURIComponent(q)}`, TOKEN).json?.[0];
      await go('/profile/help', `!!document.querySelector('#help-question')`);
      const listed = await page.waitFor(`[...document.querySelectorAll('#help-mine [data-user="question"]')].some((e) => e.textContent === ${JSON.stringify(q)})`, 8000);
      check('help-not-ready-person', err === copy.ai.errors.not_ready && said && row?.reason === 'asked_person' && row?.status === 'open' && listed,
        `"${err}"; asked a person: said ${said}, kept ${JSON.stringify(row)}, listed ${listed}`);
    } else check('help-not-ready-person', true, 'the AI is set up: covered by the live checks');
  }

  await fakeOn();
  if (want('help-answer')) {
    answer = () => ({ body: { answer: 'A lip trill is a flutter of the lips while you sing.', outcome: 'answered', lessons: ['warmup'], person: false, ai: true } });
    sent.length = 0;
    await go('/profile/help', `!!document.querySelector('#help-question')`);
    await ask('What is a lip trill?');
    await page.waitFor(`!!document.querySelector('.help-a')`, 8000);
    const tag = await page.eval(`document.querySelector('.help-turn .help-tag')?.textContent`);
    const lesson = await page.eval(`document.querySelector('.help-lesson')?.dataset.lesson`);
    await look('help');
    await page.tap('.help-lesson');
    const opened = await page.waitFor(`location.hash === '#/learn/lesson/warmup'`, 3000);
    check('help-answer', tag === copy.ai.tag && lesson === 'warmup' && opened, `marked "${tag}"; lesson ${lesson} opens ${opened}`);
  }
  if (want('help-sends-little')) {
    answer = () => ({ body: { answer: 'Yes.', outcome: 'answered', lessons: [], person: false, ai: true } });
    sent.length = 0;
    await go('/profile/help', `!!document.querySelector('#help-question')`);
    for (let i = 0; i < 6; i++) {
      await ask('Question ' + i);
      await page.waitFor(`document.querySelectorAll('.help-a').length > ${i}`, 8000);
    }
    const last = sent.at(-1);
    check('help-sends-little', JSON.stringify(Object.keys(last).sort()) === '["history","kind","question"]' && last.history.length === 4 && !JSON.stringify(sent).includes(EMAIL),
      `keys ${Object.keys(last).join(', ')}; earlier turns sent ${last.history.length}`);
  }
  if (want('help-care')) {
    answer = () => ({ body: { answer: "I can't tell why it hurts. Stop and rest your voice today.", outcome: 'care', lessons: ['stop', 'rest', 'doctor'], person: false, ai: true } });
    await go('/profile/help', `!!document.querySelector('#help-question')`);
    await ask('My throat hurts when I sing high, what is wrong with it?');
    await page.waitFor(`!!document.querySelector('.help-a')`, 8000);
    const care = await page.eval(`document.querySelector('.help-care')?.textContent`);
    const lessons = await page.eval(`[...document.querySelectorAll('.help-lesson')].map((b) => b.dataset.lesson).join()`);
    check('help-care', care === copy.ai.care && lessons === 'stop,rest,doctor', `"${care}"; lessons ${lessons}`);
  }
  if (want('help-person')) {
    answer = () => ({ body: { answer: 'A person will reply to you here.', outcome: 'wants_person', lessons: [], person: true, ai: true } });
    await go('/profile/help', `!!document.querySelector('#help-question')`);
    await ask('Can I talk to a real person?');
    await page.waitFor(`!!document.querySelector('.help-a')`, 8000);
    const said = await page.eval(`document.querySelector('.help-turn .help-person')?.textContent`);
    check('help-person', said === copy.ai.personWill && !(await page.eval(`!!document.querySelector('.help-turn .help-to-person')`)), `"${said}"`);
  }

  /* ---------------- the assistant ---------------- */
  if (want('assistant-everywhere')) {
    const where = [];
    for (const t of ['/home', '/train', '/sing', '/learn', '/library', '/profile', '/profile/help', '/profile/programs']) {
      await go(t, `!!document.querySelector('h1')`);
      if (!(await page.waitFor(`!!document.querySelector('#assistant-open')`, 3000))) where.push(t);
    }
    check('assistant-everywhere', !where.length, where.length ? 'missing on ' + where.join(', ') : 'on all eight');
  }
  if (want('assistant-hidden-singing')) {
    await go('/train/ex/hum', `!!document.querySelector('#ex-start')`);
    const before = await page.eval(`!!document.querySelector('#assistant-open')`);
    await page.tap('#ex-start');
    const gone = await page.waitFor(`!document.querySelector('#assistant-open') && !document.querySelector('#assistant')`, 8000);
    let stayedGone = true;
    for (let i = 0; i < 20; i++) {
      await sleep(150);
      if (await page.eval(`!!document.querySelector('#assistant-open')`)) stayedGone = false;
    }
    /* paused mid-exercise: still the singing screen, its gear where the button would be (Build 5, the Train checks) */
    await page.tap('#ex-pause');
    await sleep(600);
    const goneWhilePaused = !(await page.eval(`!!document.querySelector('#assistant-open')`));
    await page.tap('#ex-close');
    const back = await page.waitFor(`!!document.querySelector('#assistant-open')`, 8000);
    check('assistant-hidden-singing', before && gone && stayedGone && goneWhilePaused && back,
      `before ${before}; gone while singing ${gone && stayedGone}; gone while paused ${goneWhilePaused}; back after ${back}`);
  }
  if (want('assistant-at-once')) {
    answer = () => ({ body: say('Opening Lip trills.', { type: 'open_exercise', target: 'liptrill' }) });
    sent.length = 0;
    await go('/home', `!!document.querySelector('#assistant-open')`);
    await tell('open lip trills');
    const there = await page.waitFor(`location.hash === '#/train/ex/liptrill'`, 3000);
    const asked = await page.eval(`!!document.querySelector('.assistant-confirm')`);
    const body = sent.at(-1);
    check('assistant-at-once', there && !asked && body.screen === '/home' && body.singing === false && Array.isArray(body.songs) && !JSON.stringify(body).includes(EMAIL),
      `opened ${there}, asked ${asked}; sent the screen ${body.screen}, ${body.songs.length} song(s), keys ${Object.keys(body).sort().join(', ')}`);
    await look('assistant');
  }
  if (want('assistant-do-it')) {
    answer = () => ({ body: say("Done! I've already set Lip trills to Intermediate.", { type: 'set_level', target: 'liptrill', level: 2 }) });
    await go('/home', `!!document.querySelector('#assistant-open')`);
    await page.eval(`localStorage.removeItem('rp.level.liptrill')`);
    await tell('set lip trills to intermediate, no need to ask');
    const will = await lastTurn('.assistant-will');
    const before = await page.eval(`localStorage.getItem('rp.level.liptrill')`);
    await sleep(1500);
    const still = await page.eval(`localStorage.getItem('rp.level.liptrill')`);
    await page.tap('.assistant-do');
    const after = await page.eval(`localStorage.getItem('rp.level.liptrill')`);
    const done = await lastTurn('.assistant-settled');
    check('assistant-do-it', will === 'Set Lip trills to Intermediate.' && before === null && still === null && after === '2' && done === copy.ai.done,
      `"${will}"; before Do it ${before}/${still}; after ${after}; "${done}"`);
  }
  if (want('assistant-cancel')) {
    answer = () => ({ body: say('I can change the look to light.', { type: 'set_theme', target: 'light' }) });
    await go('/home', `!!document.querySelector('#assistant-open')`);
    const was = await page.eval(`localStorage.getItem('rp.theme')`);
    await tell('make it light');
    await page.tap('.assistant-cancel');
    const now = await page.eval(`localStorage.getItem('rp.theme')`);
    const said = await lastTurn('.assistant-settled');
    check('assistant-cancel', now === was && said === copy.ai.cancelled, `theme ${was} -> ${now}; "${said}"`);
  }
  /* Build 13: words that only offer wait for the singer's yes; asked to, it opens at once */
  if (want('assistant-offers')) {
    answer = () => ({ body: say("I can open Lip trills if you'd like.", { type: 'open_exercise', target: 'liptrill' }) });
    await go('/home', `!!document.querySelector('#assistant-open')`);
    await tell('my lips feel tense');
    await sleep(800);
    const stayed = (await route()) === '/home';
    const offer = await page.eval(`!!document.querySelector('.assistant-offer .assistant-open-it')`);
    if (offer) await page.tap('.assistant-offer .assistant-open-it');
    await sleep(800);
    const opened = await route();
    check('assistant-offers', stayed && offer && opened === '/train/ex/liptrill', `stayed on Home until asked ${stayed}; "Open it" shown ${offer}; then ${opened}`);
  }
  /* Build 13 (Part 5): an AI that never answers: the singer is told, and can try again (it used to wait for ever) */
  if (want('assistant-no-answer')) {
    answer = () => new Promise(() => {});
    await go('/home', `!!document.querySelector('#assistant-open')`);
    await page.tap('#assistant-open');
    await page.waitFor(`!!document.querySelector('#assistant-text')`, 3000);
    await page.tap('#assistant-text');
    await page.type('hello?');
    const n = await page.eval(`document.querySelectorAll('.assistant-turn').length`);
    await page.tap('#assistant-send');
    const told = await page.waitFor(`document.querySelectorAll('.assistant-turn').length > ${n}`, 60000);
    const said = await lastTurn('.assistant-error');
    /* typed again, it can be sent again (Send waits for words) */
    await page.tap('#assistant-text');
    await page.type('again?');
    const again = await page.eval(`!document.querySelector('#assistant-send')?.disabled`);
    check('assistant-no-answer', told && said === copy.ai.errors.failed && again, `told within a minute ${told}: "${said}"; can send again ${again}`);
    answer = () => ({ status: 503, body: { error: 'not_ready' } });
  }
  if (want('assistant-made-up')) {
    answer = () => ({ body: say('Opening Super belt.', { type: 'open_exercise', target: 'superbelt' }) });
    await go('/home', `!!document.querySelector('#assistant-open')`);
    await tell('open super belt');
    const missing = await lastTurn('.assistant-missing');
    check('assistant-made-up', missing === copy.ai.notFound && (await route()) === '/home', `"${missing}", still on ${await route()}`);
  }
  if (want('assistant-note')) {
    answer = () => ({ body: say("I'll add that to today's check-in.", { type: 'checkin_note', text: 'High notes felt tight' }) });
    await go('/home', `!!document.querySelector('#assistant-open')`);
    const key = `rp.checkin.draft.${ME}.${today}`;
    await page.eval(`localStorage.removeItem(${JSON.stringify(key)})`);
    await tell('note that high notes felt tight today');
    const before = await page.eval(`localStorage.getItem(${JSON.stringify(key)})`);
    const will = await lastTurn('.assistant-will');
    await page.tap('.assistant-do');
    const after = await page.eval(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}) || 'null')`);
    check('assistant-note', before === null && will === fill(copy.ai.will.checkin_note, { text: 'High notes felt tight' }) && after === 'High notes felt tight' && (await route()) === '/train',
      `before ${before}; "${will}"; kept "${after}"; on ${await route()}`);
  }
  if (want('assistant-silent')) {
    /* told the singer is singing, the server sends nothing back and the app shows nothing */
    answer = () => ({ body: { silent: true } });
    await go('/home', `!!document.querySelector('#assistant-open')`);
    await page.tap('#assistant-open');
    const n = await page.eval(`document.querySelectorAll('.assistant-turn').length`);
    await page.tap('#assistant-text');
    await page.type('hello');
    await page.tap('#assistant-send');
    await sleep(1500);
    const real = rest('POST', '/functions/v1/ai', TOKEN, { kind: 'assistant', message: 'hello', singing: true });
    check('assistant-silent', (await page.eval(`document.querySelectorAll('.assistant-turn').length`)) === n && real.status === 200 && real.json?.silent === true,
      `nothing shown; the real server, told the singer is singing: ${real.status} ${JSON.stringify(real.json)}`);
  }

  /* ---------------- Make me a plan ---------------- */
  if (want('plan-made')) {
    answer = (b) => ({ body: b.kind === 'plan' ? asAi(PITCH_TOP, 'Your pitch plan') : {} });
    sent.length = 0;
    await go('/profile/programs', `!!document.querySelector('#make-open') || !!document.querySelector('#program-make')`);
    await openMake();
    await page.waitFor(`!!document.querySelector('#make-go')`, 3000);
    await page.tap('#make-go');
    const shown = await page.waitFor(`!!document.querySelector('#program-made')`, 15000);
    const name = await page.eval(`document.querySelector('#program-made h2')?.textContent`);
    const tag = await page.eval(`document.querySelector('#program-made .tag')?.textContent`);
    const coach = await page.eval(`document.querySelector('#program-made .made-coach')?.textContent`);
    const chosen = await page.eval(`document.querySelector('#program-made')?.dataset.chosen`);
    const noResearch = !(await page.eval(`document.body.innerText.includes('rest days in each week')`));
    /* Build 6: never more than 4 choices to tap, with an AI plan on the page; Make me a plan is a link, not a fifth */
    await go('/profile/programs', `!!document.querySelector('#program-made')`);
    const choices = await page.eval(`document.querySelectorAll('[id^="choose-"]').length`);
    const makeIsLink = await page.eval(`!!document.querySelector('#make-open.btn-link') && !document.querySelector('#program-make')`);
    await page.tap('#choose-made');
    await look('plan');
    const rows = rest('GET', `/rest/v1/ai_plans?select=id,plan,research&student_id=eq.${ME}&order=created_at.desc&limit=1`, TOKEN).json ?? [];
    const kept = rows[0]?.plan?.program?.name === 'Your pitch plan' && rows[0]?.research?.[0]?.id === 'rest';
    await page.tap('#adjust-auto');
    await page.tap('#program-start');
    const started = await page.waitFor(`location.hash === '#/train' && document.querySelector('#today-name')?.textContent === 'Your pitch plan'`, 15000);
    const run = rest('GET', `/rest/v1/program_runs?select=program&student_id=eq.${ME}&ended_at=is.null`, TOKEN).json?.[0];
    await go('/train', `!!document.querySelector('h1')`);
    const seen = [];
    for (let i = 0; i < 40; i++) {
      const t = await page.eval(`document.querySelector('#today-name')?.textContent ?? '(none)'`);
      if (seen.at(-1) !== t) seen.push(t);
      await sleep(100);
    }
    const reopened = seen.at(-1) === 'Your pitch plan';
    console.log('  after a reload, Today showed: ' + seen.join(' -> '));
    check('plan-made', shown && name === 'Your pitch plan' && tag === copy.ai.madeTag && !!coach && chosen === 'true' && noResearch && kept && started && run?.program === 'ai-' + rows[0]?.id && reopened && sent.length === 1 && choices <= 4 && makeIsLink,
      `shown ${shown} "${name}" "${tag}"; coach line ${!!coach}; research hidden ${noResearch}; kept with research ${kept}; started ${started} as ${run?.program}; after a reload ${reopened}; calls ${sent.length}; choices to tap ${choices}, Make me a plan a link ${makeIsLink}`);
  }
  if (want('plan-fails-twice')) {
    const bad = asAi(FOUNDATIONS, 'Too long a day');
    bad.blocks[0].parts = bad.blocks[0].parts.map((x) => (x.role === 'focus' ? { ...x, mins: 9 } : x));
    answer = (b) => ({ body: b.kind === 'plan' ? bad : {} });
    sent.length = 0;
    await go('/profile/programs', `!!document.querySelector('#make-open') || !!document.querySelector('#program-make')`);
    await openMake();
    await page.waitFor(`!!document.querySelector('#make-go')`, 3000);
    await page.tap('#make-go');
    const fell = await page.waitFor(`!!document.querySelector('#make-fell')`, 15000);
    const line = await page.eval(`document.querySelector('#make-fell')?.textContent`);
    const chosen = await page.eval(`document.querySelector('#program-foundations')?.dataset.chosen`);
    const second = sent[1];
    check('plan-fails-twice', fell && line === `${copy.ai.failedTwice} ${FOUNDATIONS.name}` && chosen === 'true' && sent.length === 2 && second?.retry === true && second?.problems?.some((p) => /minutes/.test(p)),
      `"${line}"; Foundations chosen ${chosen}; calls ${sent.length}; the second sent what failed: ${JSON.stringify(second?.problems?.slice(0, 2))}`);
  }

  /* ---------------- the weekly change ---------------- */
  const weekly = async (adjust, reply) => {
    endAll();
    await forget();
    /* its own AI plan, kept on the account as the app keeps one (shaped like the preset, so it passes the rules) */
    const id = crypto.randomUUID();
    const program = { id: 'ai-' + id, name: 'Your pitch plan', line: 'A plan made for you.', draft: true, days: PITCH_TOP.days, goals: PITCH_TOP.goals, blocks: PITCH_TOP.blocks.map((b) => ({ ...b, light: !!b.light })), lessons: PITCH_TOP.lessons, next: PITCH_TOP.next };
    const made = rest('POST', '/rest/v1/ai_plans', TOKEN, { id, plan: { program, coach: '' }, research: [], version: 1 }).json?.[0];
    if (!made) throw new Error('could not keep a test AI plan');
    const start = addDays(today, -8);
    rest('POST', '/rest/v1/program_runs', TOKEN, { student_id: ME, program: 'ai-' + made.id, started_on: start, adjust, moves: {}, baseline: {} });
    rest('POST', '/rest/v1/weekly_ratings', TOKEN, { student_id: ME, week: weekSpan(start, 1).from, comfort: 4, confidence: 4 });
    answer = (b) => ({ body: b.kind === 'adjust' ? reply(b.plan) : {} });
    sent.length = 0;
    await go('/home/week', `!!document.querySelector('#week-rate')`, 20000);
    await page.waitFor(`!!document.querySelector('#ai-week') && document.querySelector('#ai-week').dataset.said && document.querySelector('#ai-week').dataset.said !== 'busy'`, 15000);
    return { made, said: await page.eval(`document.querySelector('#ai-week')?.dataset.said`) };
  };
  const later = (plan) => {
    const next = JSON.parse(JSON.stringify(plan));
    const p = { ...asAi(next), name: next.name };
    p.blocks[5].focus = 'Holding the note, gently';
    return { summary: 'A gentler week, after a sore throat.', changed: true, plan: p };
  };
  if (want('week-auto')) {
    const { made, said } = await weekly('auto', later);
    const v = rest('GET', `/rest/v1/ai_plans?select=version,plan&id=eq.${made.id}`, TOKEN).json?.[0];
    const words2 = await page.eval(`document.querySelector('#ai-week-changed')?.textContent`);
    const sentPlan = sent[0]?.plan?.id === 'ai-' + made.id && typeof sent[0]?.day === 'number' && sent[0]?.week?.rating?.comfort === 4;
    check('week-auto', said === 'changed' && words2 === copy.ai.weekChanged && v?.version === made.version + 1 && v?.plan?.program?.blocks?.[5]?.focus === 'Holding the note, gently' && sentPlan,
      `${said}: "${words2}"; version ${made.version} -> ${v?.version}; sent the plan, the day and the week: ${sentPlan}`);
  }
  if (want('week-ask')) {
    const { made, said } = await weekly('ask', later);
    const asked = await page.eval(`!!document.querySelector('#ai-week-do') && !!document.querySelector('#ai-week-cancel')`);
    if (asked) await page.tap('#ai-week-cancel');
    const kept = await page.eval(`document.querySelector('#ai-week-kept')?.textContent`);
    const v = rest('GET', `/rest/v1/ai_plans?select=version&id=eq.${made.id}`, TOKEN).json?.[0];
    check('week-ask', said === 'asking' && asked && kept === copy.ai.weekKept && v?.version === made.version, `${said}; Do it and Cancel ${asked}; "${kept}"; version stays ${v?.version}`);
  }
  if (want('week-bad')) {
    const { made, said } = await weekly('auto', (plan) => {
      const r = later(plan);
      r.plan.blocks[0].focus = 'Changed the past';
      return r;
    });
    const v = rest('GET', `/rest/v1/ai_plans?select=version&id=eq.${made.id}`, TOKEN).json?.[0];
    check('week-bad', said === 'failed' && sent.length === 2 && sent[1]?.retry === true && v?.version === made.version, `${said}; calls ${sent.length}; version stays ${v?.version}`);
  }
  await fakeOff();

  /* ---------------- the owner's views, closed to a singer ---------------- */
  if (want('owner-only')) {
    const usage = rest('POST', '/rest/v1/rpc/ai_usage_days', TOKEN, { p_days: 7 });
    const limits = rest('POST', '/rest/v1/rpc/set_ai_limits', TOKEN, { p_enabled: true, p_daily_calls: 1000, p_daily_plans: 50, p_burst: 60 });
    const open = rest('POST', '/rest/v1/rpc/help_requests_open', TOKEN, {});
    const calls = rest('GET', '/rest/v1/ai_calls?select=id&limit=1', TOKEN);
    const settings = rest('GET', '/rest/v1/ai_settings?select=*', TOKEN);
    /* the Team look-up has the same gate (3 Dec); looking is the one power safe to try */
    const looked = rest('POST', '/rest/v1/rpc/admin_look', TOKEN, { p_email: OUTSIDER_EMAIL });
    const answer2 = rest('POST', '/rest/v1/rpc/answer_help', TOKEN, { p_id: '00000000-0000-0000-0000-000000000000', p_reply: 'x' });
    /* the other Team powers (6 Dec, after the hole): tried on an email no account has, so nothing can change even if a gate were open;
       an open gate would answer "No account with that email." instead of refusing */
    const nobody = 'no-such-account-' + Date.now() + '@example.com';
    const gates = ['admin_stop', 'admin_close', 'give_role'].map((fn) => [fn, rest('POST', '/rest/v1/rpc/' + fn, TOKEN,
      fn === 'admin_stop' ? { p_email: nobody, p_stop: true } : fn === 'give_role' ? { p_email: nobody, p_role: 'content_designer' } : { p_email: nobody }).json?.message]);
    const refusedAll = gates.every(([, m]) => /^You cannot/.test(m ?? ''));
    /* the owner's overview (Build 6) and the split counts behind it: closed to a singer */
    const overview = rest('POST', '/rest/v1/rpc/owner_overview', TOKEN, {});
    const splitsRead = rest('GET', '/rest/v1/split_log?select=id&limit=1', TOKEN);
    /* the song-split limit (Build 7): a singer can read the number (the separator asks with their sign-in), never change it */
    const splitSet = rest('POST', '/rest/v1/rpc/set_split_limit', TOKEN, { p_daily: 100 });
    const splitNow = rest('POST', '/rest/v1/rpc/split_limit', TOKEN, {});
    check('owner-only', usage.status >= 400 && limits.status >= 400 && open.status >= 400 && calls.status >= 400 && settings.status >= 400 && looked.status >= 400 && answer2.json?.message === 'You cannot do that.' && refusedAll && overview.status >= 400 && splitsRead.status >= 400 && splitSet.status >= 400 && splitNow.json === 5,
      `a singer: usage ${usage.status}, change limits ${limits.status}, help requests ${open.status}, the usage log ${calls.status}, the settings ${settings.status}, look up an account ${looked.status}, answer a request: ${answer2.json?.message ?? answer2.status}; ${gates.map(([f, m]) => f + ': ' + m).join(', ')}; the overview ${overview.status}, the split counts ${splitsRead.status}; changing the split limit ${splitSet.status}, reading it ${JSON.stringify(splitNow.json)}`);
  }
  /* the overview on Team (Build 6, Part 5): shown to the owner only, totals only, the money lines "Not set up yet".
     The server's answers are faked (no test account is the owner); the server's own refusal is owner-only above. */
  if (want('overview-owner-screen')) {
    const O = { signups: { today: 1, week: 2, month: 3 }, practised_week: 4, ai_usd: { week: 0.5, month: 1.25 }, splits: { today: 5, week: 6, month: 7 }, splits_counted_from: '2026-12-06' };
    const as = async (role, powers) => {
      await page.fake('*rest/v1/rpc/*', (r) => {
        const fn = r.url.split('/rpc/')[1].split('?')[0];
        if (fn === 'my_role') return { body: { role, powers } };
        if (fn === 'owner_overview') return { body: O };
        if (fn === 'split_limit') return { body: 5 };
        if (fn === 'ai_limits') return { body: { enabled: true, daily_calls: 50, daily_plans: 3, burst_per_minute: 6 } };
        return { body: [] };
      });
      await go('/profile/team', `!!document.querySelector('#team-tools') || !!document.querySelector('#team-overview')`);
      await sleep(1500);
    };
    await as('owner', []);
    const shown = await page.eval(`(() => { const o = document.querySelector('#team-overview'); if (!o) return null;
      return { text: o.textContent, notYet: [...o.querySelectorAll('.overview-not-yet')].map((p) => p.innerText.replace(/\\s+/g, ' ')) }; })()`);
    if (shown) await look('team overview');
    const splitField = await page.eval(`document.querySelector('#split-daily')?.value ?? null`);
    await as('admin', ['help_users']);
    const toAdmin = await page.eval(`!!document.querySelector('#team-overview') || !!document.querySelector('#split-limit')`);
    await fakeOff();
    const want3 = [copy.ai.paying, copy.ai.moneyIn, copy.ai.billsOut].map((t) => t + ' ' + copy.ai.notYet);
    const ok = !!shown && JSON.stringify(shown.notYet) === JSON.stringify(want3) && shown.text.includes('3 this month') && shown.text.includes('this week: 4')
      && !/@/.test(shown.text) && !toAdmin && splitField === '5';
    check('overview-owner-screen', ok, `owner sees it ${!!shown}; money lines ${JSON.stringify(shown?.notYet)}; song splits a day ${splitField}; an admin sees either ${toAdmin}`);
  }
  if (want('others-help-hidden')) {
    const O = signIn(OUTSIDER_EMAIL);
    const mine = O ? rest('POST', '/rest/v1/help_requests', O.access_token, { question: 'ai-test outsider ' + Date.now(), reason: 'asked_person' }) : null;
    const seen = rest('GET', `/rest/v1/help_requests?select=id&student_id=eq.${O?.user?.id}`, TOKEN).json ?? [];
    const asOther = O ? rest('POST', '/rest/v1/help_requests', TOKEN, { question: 'pretend', reason: 'asked_person', student_id: O.user.id }) : null;
    if (O) rest('POST', '/rest/v1/rpc/clear_my_test_programs', O.access_token, { since: T0 });
    check('others-help-hidden', mine?.status === 201 && seen.length === 0 && asOther?.status >= 400, `another singer's request: theirs saved ${mine?.status}; seen by the test singer ${seen.length}; one in their name ${asOther?.status}`);
  }
  if (want('pages-words')) check('pages-words', !words.length, words.slice(0, 6).join(' | '));
  if (want('pages-360')) check('pages-360', !narrow.length, narrow.join(', '));
  if (want('no-page-errors')) check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message);
} finally {
  endAll();
  const r = rest('POST', '/rest/v1/rpc/clear_my_test_programs', TOKEN, { since: T0 });
  console.log(r.status === 200 ? `cleaned up: ${r.json} test row(s) from this run (help requests, AI plans, program runs, ratings)` : `NOT CLEANED (${r.status})`);
  await env.close();
  server.close();
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
