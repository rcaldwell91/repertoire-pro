/* XP and the Level-up test (Robert, 13 Dec, Build 15, Part 9), in the built app, as a singer at Level 1 with nothing
   earned (locks:true only means the test doesn't fill in the top level).
   - xp-start-zero: a new singer: the level card on Home, Train and Learn says "Level 1" with an empty bar and no
     numbers; the profile says "Level 1 · Breath support" and "0 / 500 XP"
   - xp-warmup: a warm-up done (the Posture check) earns 10, at once; done again the same day, still 10
   - xp-lesson: a lesson's quick check passed earns 30 + 10; again the same day, nothing more; kept after a reload
   - xp-how: "How XP works" lists what each thing is worth and what each level needs, each level's plain line on a tap
   - xp-tuned: a number changed in xp.json holds from the next open, with no rebuild (a warm-up worth 25)
   - xp-not-yet: the Level-up test can't be taken before the bar is full: the page says so and shows the bar
   - xp-full: a full bar: the level card on Home, Train and Learn becomes "Take your Level-up test", which opens
     the test for the next level; tapped twice, one test
   - xp-pass: passed: up one level, the bar back to 0
   - xp-miss: missed: the bar stays full, nothing lost, "try again tomorrow" and no way into the test today; the next
     day the test is offered again, fresh
   - xp-leave: the test left partway (the app closed and reopened): Home offers to carry on, the bar still full, the
     take already sung kept
   - xp-session: Today's session taken to its end earns 50, once; one stopped early earns none
   - xp-sent-later (RP_ONLINE=1, signed in as the test singer; the account's answers given here): earned with no
     signal, XP waits on the phone; back online each item is sent once, with the day and time it was earned; sent
     twice it is still marked once; another account on the phone has its own XP
   - xp-account (RP_ONLINE=1, the real account, since the table went in on 14 Dec): a warm-up done signed in is kept
     on the account as one row for that day and item, 10 XP; done again, still one row; another account can't read
     it; on a phone without it, it comes down; the run's rows are removed through clear_my_test_xp
   - xp-held (RP_ONLINE=1): previewing free after a plan, no XP shows and it is kept; back on a plan it shows; once the
     account's copy is deleted, the phone's goes too
   - xp-free-locked (RP_ONLINE=1): previewing the free plan, the bar shows with a lock and one line, and nothing is earned
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { LESSONS } from '../src/core/lessons.ts';
import { execFileSync } from 'node:child_process';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { EMAIL, OUTSIDER_EMAIL, password } from './test-account.mjs';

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

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ locks: true, online: ONLINE });
const { page } = env;
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const today = () => page.eval(`(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })()`);
const xp = (who = 'out') => page.eval(`JSON.parse(localStorage.getItem('rp.xp.${who}') || '[]')`);
const card = () => page.eval(`(() => { const c = document.querySelector('#level-card'); if (!c) return null;
  return { level: Number(c.dataset.level), have: Number(c.dataset.have), need: Number(c.dataset.need), full: c.dataset.full === '1', name: document.querySelector('#level-card-name')?.textContent ?? null,
    bar: !!document.querySelector('#xp-bar'), wide: document.querySelector('#xp-bar span')?.style.width ?? null, numbers: document.querySelector('#xp-numbers')?.textContent ?? null,
    go: !!document.querySelector('#level-up-go'), wait: document.querySelector('#level-wait')?.textContent ?? null, locked: document.querySelector('#level-locked')?.textContent ?? null,
    words: c.innerText }; })()`);
/* the phone as a new singer's, with a range (so Home is the normal Home) */
const fresh = async () => {
  await page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1');
    localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }))`);
};
/* XP as if earned on the days before today (the bar counts it; today's items are still to be earned) */
const seedXp = (total, who = 'out') => page.eval(`(() => { const out = []; let left = ${total}, k = 1;
  while (left > 0) { const d = new Date(Date.now() - k * 86400000); const day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    out.push({ day, item: 'ex:mum', xp: Math.min(200, left), at: d.toISOString() }); left -= 200; k++; }
  localStorage.setItem('rp.xp.${who}', JSON.stringify(out)); })()`);
const lessonCheck = async (id, right = true) => {
  const L = LESSONS.find((l) => l.id === id);
  await go('/learn/lesson/' + id, `!!document.querySelector('#check-q')`);
  for (const q of L.check) {
    const pick = right ? q.answer : (q.answer + 1) % q.options.length;
    await page.tap(`.lesson-options .choice[data-i="${pick}"]`);
    if (await page.waitFor(`!!document.querySelector('#check-next:not(:disabled)')`, 1500)) await page.tap('#check-next');
  }
  await page.waitFor(`!!document.querySelector('#check-saved') || !!document.querySelector('#check-result')`, 6000);
  await sleep(500);
};

try {
  await go('/home', `!!document.querySelector('main h1')`);
  await fresh();

  if (want('xp-start-zero')) {
    const seen = {};
    for (const tab of ['home', 'train', 'learn']) {
      await go('/' + tab, `!!document.querySelector('#level-card')`);
      seen[tab] = await card();
    }
    await go('/profile', `!!document.querySelector('#level-card')`);
    const prof = await card();
    const tabsOk = ['home', 'train', 'learn'].every((t) => seen[t].level === 1 && seen[t].name === 'Level 1' && seen[t].bar && seen[t].have === 0 && seen[t].need === 500
      && seen[t].wide === '0%' && seen[t].numbers === null && !/XP/.test(seen[t].words) && !seen[t].go);
    check('xp-start-zero', tabsOk && prof.name === 'Level 1 · Breath support' && prof.numbers === '0 / 500 XP' && prof.bar,
      `Home, Train, Learn: ${JSON.stringify(Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v.words.replace(/\n+/g, ' / ') + ' (bar ' + v.wide + ')'])))}; the profile: "${prof.name}", "${prof.numbers}"`);
  }

  if (want('xp-warmup')) {
    await fresh();
    await go('/train/ex/posture', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await sleep(1500);
    await page.tap('#ex-done');
    await page.waitFor(`!!document.querySelector('#ex-result') || !!document.querySelector('#ex-unscored')`, 5000);
    await sleep(600);
    const first = await xp();
    /* again, the same day */
    await go('/train/ex/posture', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await sleep(1500);
    await page.tap('#ex-done');
    await sleep(1200);
    const again = await xp();
    await go('/home', `!!document.querySelector('#level-card')`);
    const c = await card();
    const day = await today();
    check('xp-warmup', first.length === 1 && first[0].item === 'ex:posture' && first[0].xp === 10 && first[0].day === day && again.length === 1 && again[0].xp === 10 && c.have === 10 && c.wide === '2%',
      `after the Posture check: ${JSON.stringify(first.map((e) => [e.item, e.xp]))}; done again the same day: ${JSON.stringify(again.map((e) => [e.item, e.xp]))}; Home's bar at ${c.have} of ${c.need} (${c.wide})`);
  }

  if (want('xp-lesson')) {
    await fresh();
    await lessonCheck('howsound', true);
    const first = await xp();
    await lessonCheck('howsound', true);
    const again = await xp();
    /* another lesson, an answer wrong: no bonus */
    await lessonCheck('support', false);
    const two = await xp();
    await go('/learn', `!!document.querySelector('#level-card')`);
    const c = await card();
    check('xp-lesson', first.length === 1 && first[0].item === 'lesson:howsound' && first[0].xp === 40 && again.length === 1 && again[0].xp === 40
      && two.length === 2 && two[1].item === 'lesson:support' && two[1].xp === 30 && c.have === 70,
      `a quick check passed: ${JSON.stringify(first.map((e) => [e.item, e.xp]))}; again the same day: ${again.length} item, ${again[0]?.xp}; another lesson with an answer wrong: ${two[1]?.xp}; after a reload, Learn's bar at ${c.have}`);
  }

  if (want('xp-how')) {
    await fresh();
    await go('/profile', `!!document.querySelector('#go-xp')`);
    await page.tap('#go-xp');
    await page.waitFor(`!!document.querySelector('#xp-page')`, 4000);
    const rows = await page.eval(`Object.fromEntries([...document.querySelectorAll('#xp-earn .xp-row')].map((r) => [r.dataset.what, r.querySelector('strong').textContent]))`);
    const bands = await page.eval(`[...document.querySelectorAll('#xp-times .xp-row[data-band]')].map((r) => r.innerText.replace(/\\n+/g, ' '))`);
    const levels = await page.eval(`[...document.querySelectorAll('#xp-need .xp-level')].map((r) => r.innerText.replace(/\\n+/g, ' '))`);
    await page.tap('#xp-level-2');
    const plain = await text('#xp-level-2-plain');
    const old = await (async () => { await page.eval(`location.hash = '/profile/levels'`); return page.waitFor(`location.hash === '#/profile/xp'`, 3000); })();
    check('xp-how', rows.warmup === '10 XP' && rows.exercise === '20 XP' && rows.exerciseBonus === '+10 XP' && rows.lesson === '30 XP' && rows.lessonBonus === '+10 XP' && rows.session === '50 XP'
      && bands.join('|') === 'Beginner levels ×1|Intermediate levels ×1.5|Advanced levels ×2|Expert levels ×2.5'
      && levels.length === 16 && levels[0] === 'Level 1 · Breath support 500 XP' && levels[4] === 'Level 5 · Mixed voice 1,500 XP' && levels[8] === 'Level 9 · Runs 3,000 XP'
      && levels[12] === 'Level 13 · Advanced runs 5,000 XP' && levels[15] === 'Level 16 · Vibrato' && plain === 'Start a note cleanly and land on it.' && old,
      `what earns: ${JSON.stringify(rows)}; ${bands.join(', ')}; levels: ${levels[0]}, ${levels[4]}, ${levels[8]}, ${levels[12]}, ${levels[15]}; Level 2 tapped: "${plain}"; the old levels address lands here: ${old}`);
  }

  if (want('xp-tuned')) {
    await fresh();
    /* the numbers file as the owner might change it: a warm-up worth 25, a Beginner level needing 100 */
    await page.fake('*/xp.json*', () => ({ body: { warmup: 25, exercise: 20, exerciseBonus: 10, bonusAtPct: 80, lesson: 30, lessonBonus: 10, session: 50,
      band: { beginner: 1, intermediate: 1.5, advanced: 2, expert: 2.5 }, harder: 0.5, need: { beginner: 100, intermediate: 1500, advanced: 3000, expert: 5000 } } }));
    await go('/train/ex/posture', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await sleep(1500);
    await page.tap('#ex-done');
    await sleep(1200);
    const got = await xp();
    await go('/profile/xp', `!!document.querySelector('#xp-page')`);
    await sleep(600);
    const said = await page.eval(`document.querySelector('#xp-earn .xp-row[data-what="warmup"] strong')?.textContent`);
    await go('/profile', `!!document.querySelector('#xp-numbers')`);
    await sleep(500);
    const numbers = await text('#xp-numbers');
    await page.fake(null);
    check('xp-tuned', got.length === 1 && got[0].xp === 25 && said === '25 XP' && numbers === '25 / 100 XP', `with the file changed: a warm-up earned ${got[0]?.xp}; How XP works says "${said}"; the profile says "${numbers}"`);
  }

  if (want('xp-not-yet')) {
    await fresh();
    await seedXp(300);
    await go('/profile/level/2', `!!document.querySelector('#level-check')`);
    const two = await page.eval(`({ line: document.querySelector('#level-not-yet')?.textContent ?? null, steps: document.querySelectorAll('.level-step').length, bar: !!document.querySelector('#xp-bar'), have: Number(document.querySelector('#level-card')?.dataset.have) })`);
    await go('/profile/level/9', `!!document.querySelector('#level-check')`);
    const nine = await page.eval(`({ line: document.querySelector('#level-not-yet')?.textContent ?? null, steps: document.querySelectorAll('.level-step').length })`);
    check('xp-not-yet', two.line === copy.xp.notYet && two.steps === 0 && two.bar && two.have === 300 && nine.line === copy.xp.notYet && nine.steps === 0,
      `Level 2's test with 300 of 500: "${two.line}", steps shown ${two.steps}, the bar shown at ${two.have}; Level 9's: "${nine.line}", steps ${nine.steps}`);
  }

  /* the Level-up test's takes, as the exercise screen hands them back, and its lesson check answered */
  const fillTest = async (n, pct) => {
    const steps = await page.eval(`[...document.querySelectorAll('.level-step[data-ex]')].map((el, i) => ({ i, ex: el.dataset.ex, d: Number(el.dataset.d) }))`);
    const lesson = await page.eval(`document.querySelector('#level-lesson')?.dataset.lesson ?? null`);
    if (steps.length) {
      await page.eval(`(() => { const c = JSON.parse(localStorage.getItem('rp.check.now.out'));
        for (const s of ${JSON.stringify(steps)}) c.takes[s.i] = { ex: s.ex, difficulty: s.d, pct: ${pct} };
        localStorage.setItem('rp.check.now.out', JSON.stringify(c)); })()`);
      await go('/profile/level/' + n, `!!document.querySelector('#level-check')`);
    }
    if (lesson) {
      const L = LESSONS.find((l) => l.id === lesson);
      await page.tap('#level-open-lesson');
      await page.waitFor(`!!document.querySelector('#check-q')`, 5000);
      for (const q of L.check) {
        await page.tap(`.lesson-options .choice[data-i="${q.answer}"]`);
        if (await page.waitFor(`!!document.querySelector('#check-next:not(:disabled)')`, 1500)) await page.tap('#check-next');
      }
      await page.waitFor(`!!document.querySelector('#check-back-level')`, 5000);
      await page.tap('#check-back-level');
    }
    await page.waitFor(`!!document.querySelector('#level-passed') || !!document.querySelector('#level-not')`, 6000);
    await sleep(900);
    return { steps: steps.length, lesson };
  };

  if (want('xp-full')) {
    await fresh();
    await seedXp(520);
    const seen = {};
    for (const tab of ['home', 'train', 'learn']) {
      await go('/' + tab, `!!document.querySelector('#level-card')`);
      seen[tab] = await card();
      seen[tab].button = await text('#level-up-go');
    }
    await go('/home', `!!document.querySelector('#level-up-go')`);
    /* tapped twice, quickly: one test */
    await page.eval(`(() => { const b = document.querySelector('#level-up-go'); b.click(); b.click(); })()`);
    const opened = await page.waitFor(`location.hash === '#/profile/level/2' && document.querySelectorAll('.level-step').length > 0`, 5000);
    const h1 = await text('main h1');
    const one = await page.eval(`({ steps: document.querySelectorAll('.level-step').length, check: JSON.parse(localStorage.getItem('rp.check.now.out') || 'null')?.to })`);
    await page.back();
    const backHome = await page.waitFor(`location.hash === '#/home'`, 3000);
    check('xp-full', ['home', 'train', 'learn'].every((t) => seen[t].full && seen[t].have === 500 && seen[t].wide === '100%' && seen[t].button === copy.xp.take && seen[t].numbers === null)
      && opened && h1 === 'Level 2 · Onset' && one.check === 2 && backHome,
      `with 520 earned, the card on Home, Train, Learn: ${JSON.stringify(Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v.button + ' (bar ' + v.wide + ')'])))}; `
      + `tapped twice it opened "${h1}" with ${one.steps} steps, one test under way (for level ${one.check}); Back goes Home ${backHome}`);
  }

  if (want('xp-pass')) {
    await fresh();
    await seedXp(500);
    await go('/home', `!!document.querySelector('#level-up-go')`);
    await page.tap('#level-up-go');
    await page.waitFor(`document.querySelectorAll('.level-step').length > 0`, 5000);
    const did = await fillTest(2, 90);
    const passed = await page.eval(`!!document.querySelector('#level-passed')`);
    const said = await page.eval(`document.querySelector('#level-passed .line')?.textContent ?? null`);
    await go('/home', `!!document.querySelector('#level-card')`);
    await sleep(600);
    const after = await card();
    await go('/profile', `!!document.querySelector('#xp-numbers')`);
    const prof = await card();
    /* the next test is not on offer: the new level's bar is empty */
    await go('/profile/level/3', `!!document.querySelector('#level-check')`);
    const next = await text('#level-not-yet');
    check('xp-pass', passed && said === fill(copy.singer.passed, { name: 'Level 2 · Onset' }) && after.level === 2 && after.name === 'Level 2' && after.have === 0 && after.wide === '0%' && !after.go
      && prof.name === 'Level 2 · Onset' && prof.numbers === '0 / 500 XP' && next === copy.xp.notYet,
      `${did.steps} takes at 90% and its lesson check: "${said}"; Home then: ${after.name}, bar ${after.wide}, the test offered ${after.go}; the profile: "${prof.name}", "${prof.numbers}"; Level 3's test: "${next}"`);
  }

  if (want('xp-miss')) {
    await fresh();
    await seedXp(500);
    await go('/home', `!!document.querySelector('#level-up-go')`);
    await page.tap('#level-up-go');
    await page.waitFor(`document.querySelectorAll('.level-step').length > 0`, 5000);
    await fillTest(2, 10);
    const missed = await page.eval(`({ not: !!document.querySelector('#level-not'), tomorrow: document.querySelector('#level-tomorrow')?.textContent ?? null, again: !!document.querySelector('#level-again') })`);
    await go('/home', `!!document.querySelector('#level-card')`);
    await sleep(600);
    const c = await card();
    const kept = (await xp()).reduce((n, e) => n + e.xp, 0);
    /* the test's own address today: no way in */
    await go('/profile/level/2', `!!document.querySelector('#level-check')`);
    const today2 = await page.eval(`({ sing: !!document.querySelector('[id^="level-sing-"]'), tomorrow: document.querySelector('#level-tomorrow')?.textContent ?? null })`);
    /* the next day: the miss is a day old (as the phone keeps it: the result's time and the level's own note of it) */
    await page.eval(`(() => { const back = (iso) => new Date(new Date(iso).getTime() - 26 * 3600000).toISOString();
      const s = JSON.parse(localStorage.getItem('rp.singer.out')); s.missed.at = back(s.missed.at); localStorage.setItem('rp.singer.out', JSON.stringify(s));
      const r = JSON.parse(localStorage.getItem('rp.results')); for (const x of r) if (x.app_ex_id === 'levelcheck') x.created_at = back(x.created_at); localStorage.setItem('rp.results', JSON.stringify(r)); })()`);
    await go('/home', `!!document.querySelector('#level-card')`);
    await sleep(600);
    const nextDay = await card();
    if (nextDay.go) await page.tap('#level-up-go');
    await page.waitFor(`document.querySelectorAll('.level-step').length > 0`, 5000);
    const freshTest = await page.eval(`({ sing: document.querySelectorAll('[id^="level-sing-"]').length, said: document.querySelectorAll('[id^="level-step-said-"]').length, not: !!document.querySelector('#level-not') })`);
    check('xp-miss', missed.not && missed.tomorrow === copy.xp.tomorrow && !missed.again && c.level === 1 && c.full && c.have === 500 && !c.go && c.wait === copy.xp.tomorrow && kept >= 500
      && !today2.sing && today2.tomorrow === copy.xp.tomorrow && nextDay.go && nextDay.wait === null && freshTest.sing > 0 && freshTest.said === 0 && !freshTest.not,
      `missed: "${missed.tomorrow}", a Try again button ${missed.again}; Home: still Level ${c.level}, the bar full ${c.full} at ${c.have}, "${c.wait}", the test offered ${c.go}; XP kept ${kept}; `
      + `its address today lets you sing ${today2.sing}; the next day: offered ${nextDay.go}, a fresh test with ${freshTest.sing} steps to sing and ${freshTest.said} old results`);
  }

  if (want('xp-leave')) {
    await fresh();
    await seedXp(500);
    await go('/home', `!!document.querySelector('#level-up-go')`);
    await page.tap('#level-up-go');
    await page.waitFor(`document.querySelectorAll('.level-step').length > 0`, 5000);
    /* one take sung, then the app closed and opened again (a new load; nothing else kept) */
    await page.eval(`(() => { const c = JSON.parse(localStorage.getItem('rp.check.now.out')); const el = document.querySelector('.level-step[data-ex]');
      if (el) c.takes[0] = { ex: el.dataset.ex, difficulty: Number(el.dataset.d), pct: 88 }; else c.at = 0; localStorage.setItem('rp.check.now.out', JSON.stringify(c)); })()`);
    await page.eval(`sessionStorage.clear()`);
    await go('/home', `!!document.querySelector('#level-card')`);
    const carry = await text('#go-check');
    const c = await card();
    if (carry) await page.tap('#go-check');
    const back = await page.waitFor(`location.hash === '#/profile/level/2' && document.querySelectorAll('.level-step').length > 0`, 5000);
    const keptTake = await page.eval(`document.querySelector('.level-step[data-ex]')?.dataset.pct ?? null`);
    const hadTake = await page.eval(`!!document.querySelector('.level-step[data-ex]')`);
    check('xp-leave', carry === copy.home.pickTest && c.full && c.have === 500 && back && (!hadTake || keptTake === '88'),
      `reopened: Home offers "${carry}", the bar still full ${c.full}; it opens the test at Level 2 ${back}, the take already sung kept at ${keptTake}%`);
  }

  if (want('xp-session')) {
    await fresh();
    const day = await today();
    /* a session at its last step, one take sung (as the session keeps it) */
    const seedSession = () => page.eval(`localStorage.setItem('rp.coach.now.out', JSON.stringify({ mins: 10, feel: 'good', queue: [{ kind: 'lesson', id: 'howsound' }], at: 0,
      takes: [{ ex: 'mum', difficulty: 1, pct: 82 }], day: ${JSON.stringify(day)} }))`);
    await seedSession();
    await go('/home/session', `!!document.querySelector('#coach-step')`);
    await page.tap('#skip-step');
    await page.waitFor(`!!document.querySelector('#coach-wins')`, 4000);
    await sleep(600);
    const done = await xp();
    /* a second session the same day, finished too: still once */
    await seedSession();
    await go('/home/session', `!!document.querySelector('#coach-step')`);
    await page.tap('#skip-step');
    await sleep(900);
    const twice = await xp();
    /* stopped early: none (on a phone with nothing earned) */
    await page.eval(`localStorage.removeItem('rp.xp.out')`);
    await page.eval(`localStorage.setItem('rp.coach.now.out', JSON.stringify({ mins: 10, feel: 'good', queue: [{ kind: 'lesson', id: 'howsound' }, { kind: 'lesson', id: 'support' }], at: 0,
      takes: [{ ex: 'mum', difficulty: 1, pct: 82 }], day: ${JSON.stringify(day)} }))`);
    await go('/home/session', `!!document.querySelector('#coach-step')`);
    await page.tap('#step-end');
    await page.waitFor(`!!document.querySelector('#coach-stopped')`, 4000);
    await sleep(600);
    const stopped = await xp();
    check('xp-session', done.length === 1 && done[0].item === 'session' && done[0].xp === 50 && twice.length === 1 && twice[0].xp === 50 && stopped.length === 0,
      `taken to its end: ${JSON.stringify(done.map((e) => [e.item, e.xp]))}; a second the same day: ${twice.length} item, ${twice[0]?.xp}; stopped early: ${stopped.length} items`);
  }

  if (ONLINE && want('xp-sent-later')) {
    await fresh();
    /* the account's side, answered here (the database change waits on Robert's yes: scripts/db/2026-12-13-xp.sql):
       add_xp keeps one a day per item, the better go; the table is read back as the account has it */
    const account = new Map();
    const calls = [];
    let down = false;
    /* results are not put on the account by this check (only XP is looked at) */
    await page.fake('*supabase.co/rest/v1/*', (r) => {
      if (r.url.includes('/rpc/add_xp')) {
        if (down) return { status: 503, body: { message: 'no signal' } };
        calls.push(r.body);
        const k = r.body.p_day + '|' + r.body.p_item;
        account.set(k, { day: r.body.p_day, item: r.body.p_item, xp: Math.max(account.get(k)?.xp ?? 0, r.body.p_xp), at: r.body.p_at });
        return { status: 200, body: account.get(k).xp };
      }
      if (r.url.includes('/xp_events')) return down ? { status: 503, body: { message: 'no signal' } } : { status: 200, body: [...account.values()] };
      if (r.url.includes('/rest/v1/results') && r.method === 'POST') return { status: 503, body: { message: 'not kept by this check' } };
      if (r.url.includes('/rest/v1/practice_days') && r.method === 'POST') return { status: 503, body: { message: 'not kept by this check' } };
      return { pass: true };
    });
    await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
    await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
    if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
    const me = await page.eval(`(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return JSON.parse(localStorage.getItem(k)).user.id; })()`);
    await page.eval(`localStorage.removeItem('rp.xp.' + ${JSON.stringify(me)})`);
    down = true;
    await go('/train/ex/posture', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await sleep(1500);
    await page.tap('#ex-done');
    await sleep(1500);
    const waiting = await xp(me);
    const sentWhileDown = calls.length;
    /* back online: sent once; and again, nothing more */
    down = false;
    await page.eval(`window.dispatchEvent(new Event('online'))`);
    await page.waitFor(`(JSON.parse(localStorage.getItem('rp.xp.' + ${JSON.stringify(me)}) || '[]')[0] || {}).sent === true`, 8000);
    const marked = await xp(me);
    await page.eval(`window.dispatchEvent(new Event('online'))`);
    await sleep(1500);
    const callsAfter = calls.length;
    /* a new phone for the same account: the account's XP comes down (this phone's copy removed, then the app opened again) */
    await page.eval(`localStorage.removeItem('rp.xp.' + ${JSON.stringify(me)})`);
    await go('/home', `!!document.querySelector('#level-card')`);
    await page.waitFor(`JSON.parse(localStorage.getItem('rp.xp.' + ${JSON.stringify(me)}) || '[]').length === 1`, 8000);
    const pulled = await xp(me);
    const signedOutXp = await xp('out');
    await page.fake(null);
    await page.eval(`localStorage.removeItem('rp.xp.' + ${JSON.stringify(me)}); localStorage.removeItem('rp.results')`);
    const day = await today();
    check('xp-sent-later', waiting.length === 1 && waiting[0].xp === 10 && !waiting[0].sent && sentWhileDown === 0 && marked[0]?.sent === true && callsAfter === 1
      && calls[0].p_item === 'ex:posture' && calls[0].p_xp === 10 && calls[0].p_day === day && calls[0].p_at === waiting[0].at
      && pulled.length === 1 && pulled[0].xp === 10 && pulled[0].sent === true && signedOutXp.length === 0,
      `earned with no signal: kept on the phone ${JSON.stringify(waiting.map((e) => [e.item, e.xp, !!e.sent]))}, sent ${sentWhileDown}; back online: sent ${callsAfter} time(s) (${JSON.stringify(calls[0])}), marked sent ${marked[0]?.sent}; `
      + `on a phone without it, the account's came down: ${JSON.stringify(pulled.map((e) => [e.item, e.xp]))}; the signed-out XP on this phone: ${signedOutXp.length}`);
  }

  if (ONLINE && want('xp-account')) {
    /* the real account's table (scripts/db/2026-12-13-xp.sql, applied 14 Dec). Results and practice days are not
       put on the account by this check; everything else goes to the real server. */
    const rest = (method, path, token, body) => {
      const args = ['-sS', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + (token || SUPABASE_KEY), '-H', 'content-type: application/json', '-w', '\n%{http_code}'];
      if (body) args.push('--data', JSON.stringify(body));
      const out = execFileSync('curl', args, { encoding: 'utf8' });
      const i = out.lastIndexOf('\n');
      let json = null;
      try { json = JSON.parse(out.slice(0, i)); } catch { /* not JSON */ }
      return { status: Number(out.slice(i + 1)), json };
    };
    const T = new Date(Date.now() - 60e3).toISOString();
    const S = rest('POST', '/auth/v1/token?grant_type=password', null, { email: EMAIL, password: password(EMAIL) }).json;
    const O = rest('POST', '/auth/v1/token?grant_type=password', null, { email: OUTSIDER_EMAIL, password: password(OUTSIDER_EMAIL) }).json;
    const day = await today();
    const rows = (t) => { const r = rest('GET', `/rest/v1/xp_events?select=day,item,xp,at&student_id=eq.${S.user.id}&day=eq.${day}&item=eq.ex:posture`, t).json; return Array.isArray(r) ? r : null; };
    /* a known start: nothing of today's from this account's earlier checks (their own, the last six hours) */
    rest('POST', '/rest/v1/rpc/clear_my_test_xp', S.access_token, { since: new Date(Date.now() - 5.9 * 3600e3).toISOString() });
    const before = rows(S.access_token)?.length;
    await page.fake('*supabase.co/rest/v1/*', (r) => {
      if (r.url.includes('/rest/v1/results') && r.method === 'POST') return { status: 503, body: { message: 'not kept by this check' } };
      if (r.url.includes('/rest/v1/practice_days') && r.method === 'POST') return { status: 503, body: { message: 'not kept by this check' } };
      return { pass: true };
    });
    await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
    if (await page.eval(`!!document.querySelector('#email')`)) {
      await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
      if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
    }
    const me = S.user.id;
    await page.eval(`localStorage.removeItem('rp.xp.' + ${JSON.stringify(me)}); localStorage.removeItem('rp.billing.preview')`);
    const warmUp = async () => {
      await go('/train/ex/posture', `!!document.querySelector('#ex-start')`);
      await page.tap('#ex-start');
      await sleep(1500);
      await page.tap('#ex-done');
      await sleep(1500);
    };
    await warmUp();
    const sent = await page.waitFor(`(JSON.parse(localStorage.getItem('rp.xp.' + ${JSON.stringify(me)}) || '[]')[0] || {}).sent === true`, 12000);
    const first = rows(S.access_token);
    await warmUp();
    await sleep(2500);
    const again = rows(S.access_token);
    const outsider = rows(O.access_token), anon = rows(null);
    /* a phone without it: the account's comes down */
    await page.eval(`localStorage.removeItem('rp.xp.' + ${JSON.stringify(me)})`);
    await go('/home', `!!document.querySelector('#level-card')`);
    const down = await page.waitFor(`JSON.parse(localStorage.getItem('rp.xp.' + ${JSON.stringify(me)}) || '[]').some((e) => e.item === 'ex:posture' && e.xp === 10)`, 12000);
    await page.fake(null);
    await page.eval(`localStorage.removeItem('rp.xp.' + ${JSON.stringify(me)}); localStorage.removeItem('rp.results')`);
    const cleared = rest('POST', '/rest/v1/rpc/clear_my_test_xp', S.access_token, { since: T }).json;
    const after = rows(S.access_token)?.length;
    const notTheirs = rest('POST', '/rest/v1/rpc/add_xp', null, { p_day: day, p_item: 'ex:posture', p_xp: 10, p_at: new Date().toISOString() }).status;
    check('xp-account', before === 0 && sent && first?.length === 1 && first[0].xp === 10 && first[0].day === day && again?.length === 1 && again[0].xp === 10 && (outsider?.length ?? 0) === 0 && (anon?.length ?? 0) === 0
      && down && Number(cleared) >= 1 && after === 0 && notTheirs >= 400,
      `a warm-up signed in: marked sent on the phone ${sent}; the account has ${first?.length} row (${JSON.stringify(first?.[0])}); done again: ${again?.length} row, ${again?.[0]?.xp} XP; ` +
      `another account reads ${outsider?.length ?? 'refused'}, signed out ${anon?.length ?? 'refused'}; on a phone without it, it comes down ${down}; signed out, sending is refused (${notTheirs}); ` +
      `cleaned up: ${cleared} row(s) removed (clear_my_test_xp), ${after} left`);
  }

  if (ONLINE && want('xp-free-locked')) {
    /* signed in from the check above, or now */
    await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
    if (await page.eval(`!!document.querySelector('#email')`)) {
      await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
      await page.waitFor(`!!document.querySelector('#sign-out')`, 15000);
    }
    const me = await page.eval(`(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return JSON.parse(localStorage.getItem(k)).user.id; })()`);
    await page.fake('*supabase.co/rest/v1/*', (r) => {
      if (r.url.includes('/rpc/add_xp')) return { status: 200, body: 0 };
      if (r.url.includes('/xp_events')) return { status: 200, body: [] };
      if (r.url.includes('/rest/v1/results') && r.method === 'POST') return { status: 503, body: {} };
      if (r.url.includes('/rest/v1/practice_days') && r.method === 'POST') return { status: 503, body: {} };
      return { pass: true };
    });
    await page.eval(`localStorage.removeItem('rp.xp.' + ${JSON.stringify(me)}); localStorage.setItem('rp.billing.preview', 'free')`);
    await go('/home', `!!document.querySelector('#level-card')`);
    await page.waitFor(`!!document.querySelector('#level-locked')`, 8000);
    const c = await card();
    await go('/train/ex/posture', `!!document.querySelector('#ex-start') || !!document.querySelector('#ex-locked')`);
    if (await page.eval(`!!document.querySelector('#ex-start')`)) {
      await page.tap('#ex-start');
      await sleep(1500);
      await page.tap('#ex-done');
      await sleep(1200);
    }
    const earned = await xp(me);
    await page.eval(`localStorage.removeItem('rp.billing.preview'); localStorage.removeItem('rp.results')`);
    await page.fake(null);
    check('xp-free-locked', c.locked?.startsWith(copy.xp.locked) && c.bar && !c.go && earned.length === 0, `previewing the free plan: "${c.locked}", the bar shown ${c.bar}; XP earned from a warm-up: ${earned.length} items`);
  }

  if (ONLINE && want('xp-held')) {
    /* XP is paid data (Robert, 14 Dec, Build 16): while it is held (the plan ended: the free plan) none shows, and it is
       kept; paying again shows it again; once the account's copy is deleted (30 days on), the phone's goes too */
    await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
    if (await page.eval(`!!document.querySelector('#email')`)) {
      await page.tap('#email'); await page.type(EMAIL); await page.tap('#password'); await page.type(password(EMAIL)); await page.tap('#sign-in');
      await page.waitFor(`!!document.querySelector('#sign-out')`, 15000);
    }
    const me = await page.eval(`(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return JSON.parse(localStorage.getItem(k)).user.id; })()`);
    const at = new Date().toISOString();
    const day = await today();
    const held = [{ day, item: 'warm:posture', xp: 10, at }, { day, item: 'lesson:onset', xp: 30, at }];
    let account = held;
    await page.fake('*supabase.co/rest/v1/*', (r) => {
      if (r.url.includes('/rpc/add_xp')) return { status: 200, body: 0 };
      if (r.url.includes('/xp_events')) return { status: 200, body: account };
      if (r.url.includes('/rest/v1/results') && r.method === 'POST') return { status: 503, body: {} };
      if (r.url.includes('/rest/v1/practice_days') && r.method === 'POST') return { status: 503, body: {} };
      return { pass: true };
    });
    await page.eval(`localStorage.setItem('rp.xp.' + ${JSON.stringify(me)}, ${JSON.stringify(JSON.stringify(held.map((e) => ({ ...e, sent: true }))))})`);
    const haveOn = async (plan) => {
      await page.eval(`localStorage.setItem('rp.billing.preview', ${JSON.stringify(plan)})`);
      await go('/profile', `!!document.querySelector('#level-card')`);
      await page.waitFor(plan === 'free' ? `!!document.querySelector('#level-locked')` : `!document.querySelector('#level-locked') && !!document.querySelector('#go-billing')`, 8000);
      await sleep(600);
      return card();
    };
    const paid = await haveOn('planB');
    const stopped = await haveOn('free');
    const keptOnPhone = (await xp(me)).length;
    const back = await haveOn('planB');
    /* 30 days on: the account's copy was deleted (purge_paid_data); the next time the phone reads the account, its own goes */
    account = [];
    await page.eval(`localStorage.removeItem('rp.billing.preview')`);
    await go('/home', `!!document.querySelector('#level-card')`);
    const gone = await page.waitFor(`JSON.parse(localStorage.getItem('rp.xp.' + ${JSON.stringify(me)}) || '[]').length === 0`, 12000);
    await page.fake(null);
    await page.eval(`localStorage.removeItem('rp.xp.' + ${JSON.stringify(me)}); localStorage.removeItem('rp.results')`);
    check('xp-held', paid?.have === 40 && stopped?.have === 0 && !!stopped?.locked && keptOnPhone === 2 && back?.have === 40 && gone,
      `paying: ${paid?.have} XP shown; stopped (free): ${stopped?.have} shown ("${stopped?.numbers}"), ${keptOnPhone} kept on the phone; paying again: ${back?.have} shown; ` +
      `after the account's copy is deleted, the phone's goes too ${gone}`);
  }

  check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  const ALL = ['xp-start-zero', 'xp-warmup', 'xp-lesson', 'xp-how', 'xp-tuned', 'xp-not-yet', 'xp-full', 'xp-pass', 'xp-miss', 'xp-leave', 'xp-session', ...(ONLINE ? ['xp-sent-later', 'xp-account', 'xp-free-locked', 'xp-held'] : []), 'no-page-errors'];
  for (const n of ALL) if (want(n) && !results.some((r) => r.name === n)) check(n, false, 'the test stopped: ' + e.message);
}
await env.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `\n${failed.length} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
