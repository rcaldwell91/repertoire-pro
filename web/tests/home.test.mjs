/* Home, the start and the tour (Robert, 13 Dec, Build 15, Part 4), in a real browser, on the built app.
   - home-first: a brand-new person's Home holds one card, "Find your range", its line and Start, and nothing else;
     Start opens the range check
   - start-flow: after the range, the start's questions in order (goals; experience, with the placement test offered
     to someone not a beginner; how often and reminders), each answer kept, then Home with the tour
   - start-twice: a double tap on Next moves one question, not two
   - start-leave: the app closed partway: Home offers "Pick up where you left off", which opens the same question,
     with the answers already given kept; the app hidden and shown again stays on the question
   - tour: the tour points at the four tabs, your picture and Canta, in order; nothing under it can be tapped; a
     double tap moves one step; closed partway it opens on the same step; Skip ends it; Help replays it
   - home-normal: everyone else's Home, top to bottom: the level card, Today's session (built by Canta, one Start,
     "Change today's session"); no card that does not apply; Start asks how much time
   - home-program: in a program, Today's session is the program's day ("Day 1 of 30"); "Let Canta pick" makes today
     Canta's, the program is back with one tap, and tomorrow by itself; dropping the program is one page away
   - home-sessions: the ready-made sessions live under "Change today's session", the daily warm-up first
   - home-pickup: a Level-up test left partway and the start left partway each have their row; with neither, no card
   - home-moved: every address that moved lands on its new one
   - home-coach (online, the account's answers given here): a gold card per real coach who gave something still to
     do: "From your coach", who, what, and Start, which opens the exercise; nothing for a coach with nothing to do
   - home-no-signal (online): signed in with no signal, Home still shows Today's session and the start still moves on
   - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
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
const ONLINE = process.env.RP_ONLINE === '1';
const ALL = ['home-first', 'start-flow', 'start-twice', 'start-leave', 'tour', 'home-normal', 'home-program', 'home-sessions', 'home-pickup', 'home-moved',
  ...(ONLINE ? ['home-coach', 'home-no-signal'] : []), 'no-page-errors'];

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ locks: true, online: ONLINE });
const { page } = env;
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
  /* the page settles in its first moments (it shifts as it first paints): a tap is aimed after that */
  await sleep(200);
};
const has = (sel) => page.eval(`!!document.querySelector(${JSON.stringify(sel)})`);
const hash = () => page.eval(`location.hash`);
const kept = (k) => page.eval(`JSON.parse(localStorage.getItem(${JSON.stringify(k)}) || 'null')`);
const RANGE = `localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }));`;
const DONE = `localStorage.setItem('rp.start.out', JSON.stringify({ done: true }));`;
/* the phone as a new visitor's who chose "Try it first" (plus whatever a check needs kept) */
const fresh = (extra = '') => page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1'); ${extra}`);
/* closing the app: this tab's memory goes, what the phone keeps stays; then it is opened again */
const reopen = async (at, ready) => {
  await page.eval(`sessionStorage.clear()`);
  await go(at, ready);
};
/* the questions answer a second tap only after a moment (a double tap moves one question) */
const next = async (then) => {
  await sleep(700);
  await page.tap('#start-next');
  return page.waitFor(then, 5000);
};

try {
  await go('/home', `!!document.querySelector('main h1')`);

  if (want('home-first')) {
    await fresh();
    await go('/home', `!!document.querySelector('#home-first')`);
    const f = await page.eval(`({ ids: [...document.querySelector('main').children].map((e) => e.id || e.tagName.toLowerCase()), words: document.querySelector('#home-first').innerText,
      cards: document.querySelectorAll('main .card').length, tabs: document.querySelectorAll('[id^="tab-"]').length })`);
    await page.tap('#home-find-range');
    const opened = await page.waitFor(`location.hash === '#/train/ex/rangecheck'`, 5000);
    check('home-first', JSON.stringify(f.ids) === JSON.stringify(['go-profile', 'h1', 'home-first']) && f.cards === 1 && f.tabs === 4
      && f.words.includes(copy.home.rangeTitle) && f.words.includes(copy.home.rangeLine) && f.words.includes(copy.home.rangeGo) && opened,
      `on Home: ${f.ids.join(', ')}; ${f.cards} card: ${JSON.stringify(f.words)}; Start opened the range check ${opened}`);
  }

  if (want('start-flow')) {
    await fresh(RANGE);
    await go('/home/start', `!!document.querySelector('#start-goals')`);
    const first = await page.eval(`document.querySelector('#start h1')?.textContent`);
    await page.tap('#goal-high');
    const atExp = await next(`!!document.querySelector('#start-experience')`);
    const placeBefore = await has('#welcome-place');
    await page.tap('#exp-2');
    const placeAfter = await page.waitFor(`!!document.querySelector('#welcome-place')`, 3000);
    const placeWords = await page.eval(`document.querySelector('#welcome-place')?.textContent ?? null`);
    const atOften = await next(`!!document.querySelector('#start-often')`);
    const reminders = await page.eval(`!!document.querySelector('#reminder-0') && !!document.querySelector('#reminder-1')`);
    await page.tap('#often-most');
    const last = await page.eval(`document.querySelector('#start-next')?.textContent`);
    const home = await next(`location.hash === '#/home' && !!document.querySelector('#tour')`);
    const setup = await kept('rp.setup');
    const start = await kept('rp.start.out');
    await page.tap('#tour-skip');
    await sleep(300);
    const normal = await has('#home-session') && !(await has('#home-pickup'));
    check('start-flow', first === copy.setup.goals && atExp && !placeBefore && placeAfter && atOften && reminders && last === copy.home.done && home
      && JSON.stringify(setup?.goals) === '["high"]' && setup?.often === 'most' && setup?.done === true && start?.done === true && start?.exp === 2 && normal,
      `goals first ("${first}"); then experience ${atExp} (the placement test offered before an answer ${placeBefore}, after "Some experience": ${placeAfter} "${placeWords}"); then how often ${atOften} with the reminder times ${reminders}; `
      + `"${last}" ended on Home with the tour ${home}; kept ${JSON.stringify({ goals: setup?.goals, often: setup?.often, done: setup?.done })}, ${JSON.stringify(start)}; then the normal Home, nothing to pick up ${normal}`);
  }

  if (want('start-twice')) {
    await fresh(RANGE);
    await go('/home/start', `!!document.querySelector('#start-goals')`);
    await sleep(700);
    await page.tap('#start-next');
    await page.tap('#start-next');
    await sleep(900);
    const at = await page.eval(`document.querySelector('#start')?.dataset.step`);
    check('start-twice', at === 'experience', `two taps on Next from the goals: now at "${at}"`);
  }

  if (want('start-leave')) {
    await fresh(RANGE);
    await go('/home/start', `!!document.querySelector('#start-goals')`);
    await page.tap('#goal-runs');
    await next(`!!document.querySelector('#start-experience')`);
    /* the app hidden (the phone sleeps), then shown again */
    const show = await env.hide();
    await sleep(800);
    await show();
    await sleep(500);
    const afterSleep = await page.eval(`document.querySelector('#start')?.dataset.step`);
    /* the app closed, opened again later */
    await reopen('/home', `!!document.querySelector('#home-session')`);
    const offered = await page.waitFor(`!!document.querySelector('#home-pickup #go-start')`, 3000);
    const title = await page.eval(`document.querySelector('#home-pickup h2')?.textContent ?? null`);
    if (offered) await page.tap('#go-start');
    const back = await page.waitFor(`document.querySelector('#start')?.dataset.step === 'experience'`, 5000);
    const goals = (await kept('rp.setup'))?.goals;
    check('start-leave', afterSleep === 'experience' && offered && title === copy.home.pickUp && back && JSON.stringify(goals) === '["runs"]',
      `hidden and shown: still at "${afterSleep}"; closed and opened: Home offers "${title}" ${offered}; it opens the experience question ${back}; the goal picked before is kept ${JSON.stringify(goals)}`);
  }

  if (want('tour')) {
    await fresh(RANGE + DONE + `localStorage.setItem('rp.tour', '0');`);
    await go('/home', `!!document.querySelector('#tour')`);
    const seen = [];
    const ringOn = () => page.eval(`(() => { const t = document.querySelector('#tour'); const step = t?.dataset.step;
      const sel = { home: '#tab-home', train: '#tab-train', learn: '#tab-learn', sing: '#tab-sing', you: '#go-profile', canta: '#assistant-open' }[step];
      const a = document.querySelector(sel)?.getBoundingClientRect(); const r = document.querySelector('#tour-ring')?.getBoundingClientRect();
      const inside = !!a && !!r && r.left <= a.left && r.top <= a.top && r.right >= a.right && r.bottom >= a.bottom;
      const card = document.querySelector('.tour-card')?.getBoundingClientRect();
      const clear = !!card && !!a && (card.bottom <= a.top || card.top >= a.bottom);
      return { step, line: document.querySelector('#tour-line')?.textContent, inside, clear, onScreen: !!card && card.top >= 0 && card.bottom <= innerHeight && card.left >= 0 && card.right <= innerWidth }; })()`);
    seen.push(await ringOn());
    /* nothing under the tour can be tapped */
    await page.tap('#tab-train');
    await sleep(400);
    const stayed = (await hash()) === '#/home';
    /* a double tap moves one step */
    await sleep(400);
    await page.tap('#tour-next');
    await page.tap('#tour-next');
    await sleep(800);
    seen.push(await ringOn());
    await page.tap('#tour-next');
    await sleep(800);
    seen.push(await ringOn());
    /* closed partway: the same step when it is opened again */
    await reopen('/home', `!!document.querySelector('#tour')`);
    const resumed = (await ringOn()).step;
    for (let i = 0; i < 3; i++) {
      await sleep(700);
      await page.tap('#tour-next');
      await sleep(300);
      seen.push(await ringOn());
    }
    const lastWords = await page.eval(`document.querySelector('#tour-next')?.textContent`);
    const skipOnLast = await has('#tour-skip');
    await sleep(700);
    await page.tap('#tour-next');
    await sleep(400);
    const over = !(await has('#tour')) && (await page.eval(`localStorage.getItem('rp.tour')`)) === null;
    /* Help replays it */
    await go('/profile/help', `!!document.querySelector('#help-tour')`);
    const replayWords = await page.eval(`document.querySelector('#help-tour').textContent`);
    await page.tap('#help-tour');
    const again = await page.waitFor(`location.hash === '#/home' && document.querySelector('#tour')?.dataset.step === 'home'`, 5000);
    const skip = await has('#tour-skip');
    if (skip) await page.tap('#tour-skip');
    await sleep(400);
    const skipped = !(await has('#tour'));
    await page.tap('#tab-train');
    const free = await page.waitFor(`location.hash === '#/train'`, 3000);
    const order = seen.map((s) => s.step);
    const lines = seen.every((s) => s.line === copy.tour[s.step]);
    check('tour', JSON.stringify(order) === JSON.stringify(['home', 'train', 'learn', 'sing', 'you', 'canta']) && seen.every((s) => s.inside && s.clear && s.onScreen) && lines && stayed && resumed === 'learn'
      && lastWords === copy.tour.done && !skipOnLast && over && replayWords === copy.tour.replay && again && skip && skipped && free,
      `steps ${order.join(', ')}, each ringed and its words clear of it ${seen.every((s) => s.inside && s.clear && s.onScreen)}, the words as written ${lines}; a tab tapped under it went nowhere ${stayed}; a double tap moved one step ${order[1] === 'train'}; `
      + `closed at learn, opened at "${resumed}"; the last step says "${lastWords}" and ends it ${over}; Help's "${replayWords}" starts it again ${again}; Skip ends it ${skipped}, and the tabs work again ${free}`);
  }

  if (want('home-normal')) {
    await fresh(RANGE + DONE);
    await go('/home', `!!document.querySelector('#home-session')`);
    await sleep(600);
    const h = await page.eval(`({ cards: [...document.querySelector('.home-cards').children].map((e) => e.id || e.className), by: document.querySelector('#home-session').dataset.by,
      words: [...document.querySelectorAll('#home-session h2, #home-session p, #home-session button')].map((e) => e.textContent), numbers: !!document.querySelector('#xp-numbers'), bar: !!document.querySelector('#xp-bar'),
      starts: document.querySelectorAll('#home-session .btn-start').length })`);
    await page.tap('#go-coach');
    const asks = await page.waitFor(`location.hash === '#/home/session' && !!document.querySelector('#coach-mins')`, 5000);
    check('home-normal', JSON.stringify(h.cards) === JSON.stringify(['level-card', 'home-session']) && h.by === 'canta' && h.bar && !h.numbers && h.starts === 1
      && JSON.stringify(h.words) === JSON.stringify([copy.home.session, copy.home.byCanta, copy.home.start, copy.home.change]) && asks,
      `Home's cards: ${h.cards.join(', ')}; the XP bar ${h.bar}, numbers ${h.numbers}; Today's session: ${JSON.stringify(h.words)}; one Start ${h.starts === 1}, which asks how much time ${asks}`);
  }

  if (want('home-program')) {
    await fresh(RANGE + DONE);
    await go('/profile/programs', `!!document.querySelector('#choose-pitchtop')`);
    await page.tap('#choose-pitchtop');
    await page.waitFor(`!!document.querySelector('#adjust-ask')`, 3000);
    await page.tap('#adjust-ask');
    await page.tap('#program-start');
    const landed = await page.waitFor(`location.hash === '#/home' && document.querySelector('#home-session')?.dataset.by === 'program'`, 8000);
    const p = await page.eval(`({ label: document.querySelector('#today .ex-label')?.textContent, day: document.querySelector('#program-day')?.textContent, start: !!document.querySelector('#today-start'),
      change: !!document.querySelector('#today #session-change'), canta: !!document.querySelector('#go-coach') })`);
    await page.tap('#session-change');
    await page.waitFor(`location.hash === '#/home/change' && !!document.querySelector('#change-session')`, 5000);
    const rows = await page.eval(`[...document.querySelectorAll('#change-session .btn-row')].map((b) => b.id)`);
    const sub = await page.eval(`document.querySelector('#change-programs .hint')?.textContent ?? null`);
    await page.tap('#change-canta');
    const canta = await page.waitFor(`location.hash === '#/home' && document.querySelector('#home-session')?.dataset.by === 'canta' && !!document.querySelector('#go-coach')`, 5000);
    /* back to the program with one tap */
    await page.tap('#session-change');
    await page.waitFor(`!!document.querySelector('#change-program')`, 5000);
    const rows2 = await page.eval(`[...document.querySelectorAll('#change-session .btn-row')].map((b) => b.id)`);
    const useWords = await page.eval(`document.querySelector('#change-program strong')?.textContent`);
    await page.tap('#change-program');
    const program = await page.waitFor(`location.hash === '#/home' && document.querySelector('#home-session')?.dataset.by === 'program'`, 5000);
    /* Canta's pick is for the day it was made: the next day the program's day is back by itself */
    await page.eval(`localStorage.setItem('rp.session.canta.out', '2026-01-01')`);
    await reopen('/home', `!!document.querySelector('#home-session')`);
    const nextDay = await page.eval(`document.querySelector('#home-session').dataset.by`);
    /* dropping the program: Programs, its progress, End */
    await go('/home/change', `!!document.querySelector('#change-programs')`);
    await page.tap('#change-programs');
    if (!(await page.waitFor(`location.hash === '#/profile/programs' && !!document.querySelector('#program-on #go-progress')`, 5000))) {
      throw new Error('Programs did not show the program under way: at ' + (await hash()) + ', ' + (await page.eval(`[...document.querySelectorAll('main [id]')].map((e) => e.id).join(',')`)));
    }
    await page.tap('#program-on #go-progress');
    await page.waitFor(`!!document.querySelector('#program-end')`, 5000);
    await page.tap('#program-end');
    await page.waitFor(`!!document.querySelector('#program-end-yes')`, 3000);
    await page.tap('#program-end-yes');
    const dropped = await page.waitFor(`location.hash === '#/home' && document.querySelector('#home-session')?.dataset.by === 'canta'`, 8000);
    check('home-program', landed && p.label === copy.home.session && p.day === fill(copy.program.dayOf, { n: 1, all: 30 }) && p.start && p.change && !p.canta
      && JSON.stringify(rows) === JSON.stringify(['change-canta', 'change-programs', 'change-sessions']) && sub?.includes(fill(copy.program.dayOf, { n: 1, all: 30 })) && canta
      && JSON.stringify(rows2) === JSON.stringify(['change-program', 'change-programs', 'change-sessions']) && useWords === fill(copy.home.useProgram, { name: 'Pitch and top range' }) && program && nextDay === 'program' && dropped,
      `a program started lands on Home ${landed}: "${p.label}", "${p.day}", Start ${p.start}, the change link ${p.change}; the change page: ${rows.join(', ')} ("${sub}"); Let Canta pick: built by Canta ${canta}; `
      + `then ${rows2.join(', ')}, "${useWords}" brings the program back ${program}; the next day it is the "${nextDay}"'s day by itself; ended from its progress page: Home is Canta's again ${dropped}`);
  }

  if (want('home-sessions')) {
    await fresh(RANGE + DONE);
    await go('/home/change', `!!document.querySelector('#change-sessions')`);
    const rows = await page.eval(`[...document.querySelectorAll('#change-session .btn-row')].map((b) => b.id)`);
    await page.tap('#change-sessions');
    await page.waitFor(`location.hash === '#/home/sessions' && !!document.querySelector('#more-routines-list')`, 5000);
    const list = await page.eval(`[...document.querySelectorAll('#more-routines-list .btn-row')].map((b) => b.id)`);
    const title = await page.eval(`document.querySelector('main h1')?.textContent`);
    await page.tap('#routine-daily');
    const opened = await page.waitFor(`location.hash === '#/train/routine/daily/0'`, 5000);
    check('home-sessions', JSON.stringify(rows) === JSON.stringify(['change-programs', 'change-sessions']) && title === copy.home.sessions && list[0] === 'routine-daily' && list.includes('routine-quiet') && list.includes('routine-cooldown') && opened,
      `not in a program, the change page: ${rows.join(', ')}; "${title}": ${list.join(', ')}; the daily warm-up opens at its first step ${opened}`);
  }

  if (want('home-pickup')) {
    /* a Level-up test left partway, and the start never finished */
    await fresh(RANGE + `localStorage.setItem('rp.check.now.out', JSON.stringify({ to: 2, takes: { 0: { ex: 'hiss', difficulty: 1, pct: 85 } } }));`);
    await go('/home', `!!document.querySelector('#home-pickup')`);
    const both = await page.eval(`[...document.querySelectorAll('#home-pickup button')].map((b) => [b.id, b.textContent])`);
    await page.tap('#go-check');
    const test = await page.waitFor(`location.hash === '#/profile/level/2'`, 5000);
    await fresh(RANGE + DONE);
    await go('/home', `!!document.querySelector('#home-session')`);
    await sleep(500);
    const none = !(await has('#home-pickup'));
    check('home-pickup', JSON.stringify(both) === JSON.stringify([['go-check', copy.home.pickTest], ['go-start', copy.home.pickSetup]]) && test && none,
      `with a test and the start left partway: ${JSON.stringify(both)}; the test's row opens the test ${test}; with neither, no card ${none}`);
  }

  if (want('home-moved')) {
    await fresh(RANGE + DONE);
    const moved = { '/train/coach': '/home/session', '/train/routines': '/home/sessions', '/train/week': '/home/week', '/train/programs': '/profile/programs', '/train/program': '/profile/program',
      '/train/months': '/profile/progress', '/coach': '/profile/coaches', '/profile/levels': '/profile/xp' };
    const got = {};
    for (const [from, to] of Object.entries(moved)) {
      await go(from, `location.hash !== '#${from}' || !!document.querySelector('main h1')`);
      await sleep(250);
      got[from] = await hash();
      if (got[from] !== '#' + to) break;
    }
    /* the welcome steps became the start; with nothing left to ask, that is Home */
    await go('/profile/welcome', `!!document.querySelector('main h1')`);
    await sleep(600);
    const welcome = await hash();
    const ok = Object.entries(moved).every(([from, to]) => got[from] === '#' + to);
    check('home-moved', ok && welcome === '#/home', `${Object.entries(got).map(([a, b]) => a + ' → ' + b.slice(1)).join('; ')}; /profile/welcome, nothing left to ask → ${welcome.slice(1)}`);
  }

  if (ONLINE && (want('home-coach') || want('home-no-signal'))) {
    await fresh(RANGE);
    await go('/profile/account', `!!document.querySelector('#email')`);
    await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
    if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
    const me = await page.eval(`(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return JSON.parse(localStorage.getItem(k)).user.id; })()`);
    await page.eval(`localStorage.setItem('rp.start.' + ${JSON.stringify(me)}, JSON.stringify({ done: true }))`);

    if (want('home-coach')) {
      /* the account's answers, given here: one coach, who assigned three things, one of them done */
      let work = [
        { id: 11, coach_id: 'c1', title: 'Lip trills, slow', app_ex_id: 'liptrill', cadence: 'daily', done_at: null, created_at: '2026-12-10T10:00:00Z' },
        { id: 12, coach_id: 'c1', title: 'Record verse one', app_ex_id: null, cadence: 'once', done_at: null, created_at: '2026-12-09T10:00:00Z' },
        { id: 13, coach_id: 'c1', title: 'Old one', app_ex_id: 'mum', cadence: 'once', done_at: '2026-12-08T10:00:00Z', created_at: '2026-12-07T10:00:00Z' },
      ];
      await page.fake('*supabase.co/rest/v1/*', (r) => {
        if (r.method !== 'GET') return { pass: true };
        if (r.url.includes('/coach_students')) return { status: 200, body: [{ coach_id: 'c1', created_at: '2026-11-01T00:00:00Z' }] };
        if (r.url.includes('/profiles') && r.url.includes('display_name')) return { status: 200, body: [{ id: 'c1', display_name: 'Dana Coach' }] };
        if (r.url.includes('/assignments')) return { status: 200, body: work };
        return { pass: true };
      });
      await go('/home', `!!document.querySelector('#home-session')`);
      const shown = await page.waitFor(`!!document.querySelector('.coach-card')`, 8000);
      const c = await page.eval(`(() => { const el = document.querySelector('.coach-card'); if (!el) return null; const cs = getComputedStyle(el);
        return { n: document.querySelectorAll('.coach-card').length, label: el.querySelector('.coach-label')?.textContent, who: el.querySelector('.coach-who strong')?.textContent, face: el.querySelector('.coach-face')?.textContent,
          work: [...el.querySelectorAll('.coach-work li')].map((x) => x.textContent), start: el.querySelector('[data-go="coach-start"]')?.textContent ?? null,
          gold: cs.borderTopColor, faceColour: getComputedStyle(el.querySelector('.coach-face')).backgroundColor, after: el.previousElementSibling?.id }; })()`);
      if (shown) await page.tap('.coach-card [data-go="coach-start"]');
      const opened = await page.waitFor(`location.hash === '#/train/ex/liptrill'`, 5000);
      /* everything done: no card */
      work = work.map((w) => ({ ...w, cadence: 'once', done_at: '2026-12-12T10:00:00Z' }));
      await go('/home', `!!document.querySelector('#home-session')`);
      await sleep(2500);
      const none = !(await has('.coach-card'));
      await page.fake(null);
      check('home-coach', shown && c?.n === 1 && c.label === copy.home.fromCoach && c.who === 'Dana Coach' && c.face === 'DC' && JSON.stringify(c.work) === JSON.stringify(['Lip trills, slow', 'Record verse one'])
        && c.start === copy.home.start && c.gold === 'rgb(245, 176, 65)' && c.faceColour === 'rgb(245, 176, 65)' && c.after === 'home-session' && opened && none,
        `a coach with two things still to do: ${JSON.stringify(c)}; Start opened the exercise ${opened}; with everything done, no card ${none}`);
    }

    if (want('home-no-signal')) {
      await page.eval(`localStorage.setItem('rp.start.' + ${JSON.stringify(me)}, JSON.stringify({ step: 'goals' }))`);
      await page.cutOff('*supabase.co*');
      await go('/home', `!!document.querySelector('#home-session')`);
      await sleep(1500);
      const home = await page.eval(`({ session: !!document.querySelector('#go-coach'), level: !!document.querySelector('#level-card'), pick: !!document.querySelector('#go-start') })`);
      await go('/home/start', `!!document.querySelector('#start-goals')`);
      await page.tap('#goal-steady');
      const moved = await next(`!!document.querySelector('#start-experience')`);
      const goals = (await kept('rp.setup.' + me))?.goals;
      await page.cutOff(null);
      await page.eval(`localStorage.removeItem('rp.setup.' + ${JSON.stringify(me)}); localStorage.setItem('rp.start.' + ${JSON.stringify(me)}, JSON.stringify({ done: true }))`);
      check('home-no-signal', home.session && home.level && home.pick && moved && goals?.includes('steady'),
        `signed in, no signal: Home shows Today's session ${home.session}, the level card ${home.level}, the start to pick up ${home.pick}; the start moved on to the next question ${moved}, the goal kept on the phone ${JSON.stringify(goals)}`);
    }
    await go('/profile/account', `!!document.querySelector('#sign-out')`);
    await page.tap('#sign-out');
    await page.waitFor(`!!document.querySelector('#email')`, 8000);
  }

  check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  for (const n of ALL) if (want(n) && !results.some((r) => r.name === n)) check(n, false, 'the test stopped: ' + e.message);
}
await env.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `\n${failed.length} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
