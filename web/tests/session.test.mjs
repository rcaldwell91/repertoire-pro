/* Today's session and every routine with steps, in the one step layout (Robert okayed the mockup, 15 Dec, Build 18,
   Part 1), in a real Chrome at phone size (390 by 844), signed out, with no microphone (the mic is refused here).
   - step-layout: "Today's session" on the left and an X in the top corner; the exercise name as the title; "Step N of M
     · [kind] · about N min"; a bar per step; "How to do it"; one big Start pinned above the tab bar, on the first
     screen, never under Ask Canta; under it "More about this" on the left and "Skip" on the right; nothing else (no
     "A question?" box, no Ask, no Back to Train)
   - how-to-first: "How to do it" is open the first time this account meets the exercise; after it has been sung once
     it starts folded, and opens with one tap
   - inside-session: Start sings it right there: the address stays Today's session, the Home tab stays lit, and Close
     comes back to the same step; leaving by a tab stops the sound and the mic
   - no-mic-done: a step sung through with no mic counts as done ("Done, not scored") and the session moves on; never
     "Sing it again"
   - next-finish: after a step: the title stays, "Step N of M done", one big "Next: [next step's name]" and a small
     "Try again"; after the last step the big button is "Finish", then "Done for today."; no "Back to Today's session"
   - message-cleared: the step's message goes when the step changes (Next or Skip)
   - stop-x: the X stops at once (no confirm): "Session stopped", "N of M steps done. Your takes are saved.", one big
     "Carry on" (the same step) and a small "Back to Home"; Home's card then offers Carry on, straight to that step;
     "Done for today." only once every step is done or skipped
   - routines: the daily warm-up, the quiet session, the cool-down and a program's day use the same layout (their name
     on the left, the X, the bars, Start pinned, "More about this" and "Skip" as small links, no End session button)
   - sing-controls: while singing, Pause is the one big control; Restart, Skip and the sound gear are small icon
     buttons, each with its name under it; Pause is never squeezed
   - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';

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

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: false });
const { page } = env;
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await page.addInitScript(PROBE);
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash + ' :: ' + (await page.eval(`document.body.innerText.slice(0, 200)`)));
  await sleep(300);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const has = (sel) => page.eval(`!!document.querySelector(${JSON.stringify(sel)})`);
const kept = () => page.eval(`JSON.parse(localStorage.getItem('rp.coach.now.out') || 'null')`);
const fresh = () => page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1');
  localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }));
  localStorage.setItem('rp.start.out', JSON.stringify({ done: true })); localStorage.setItem('rp.tour.out', '1');`);
/* a session planned here: its steps known, so each check knows what comes next */
const DAY = () => page.eval(`(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })()`);
const plan = async (queue, extra = {}) => {
  const day = await DAY();
  await page.eval(`localStorage.setItem('rp.coach.now.out', JSON.stringify(${JSON.stringify({ mins: 10, feel: 'good', queue, at: 0, takes: [] })}
    ? { ...${JSON.stringify({ mins: 10, feel: 'good', queue, at: 0, takes: [] })}, ...${JSON.stringify(extra)}, day: ${JSON.stringify(day)} } : null))`);
};
const HISS = { kind: 'ex', ex: 'hiss', difficulty: 1, role: 'focus' };
const TRILL = { kind: 'ex', ex: 'liptrill', difficulty: 1, role: 'warmup' };
const BUZZ = { kind: 'ex', ex: 'buzz', difficulty: 1, role: 'warmup' };
const name = (id) => copy.ex[id].name;

/* what a step looks like: where everything sits, at phone size */
const layout = () => page.eval(`(() => {
  const r = (q) => { const el = document.querySelector(q); if (!el) return null; const b = el.getBoundingClientRect(); return { l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top), b: Math.round(b.bottom), w: Math.round(b.width), text: el.textContent.trim() }; };
  const canta = r('#assistant-open'), tabs = document.querySelector('nav.tabs')?.getBoundingClientRect();
  const main = document.querySelector('main');
  const tappable = [...main.querySelectorAll('button, a[href], summary, input, select, textarea')].filter((el) => el.offsetParent !== null);
  return { label: r('#step-label'), end: r('#step-end'), h1: r('main h1'), of: r('#step-of'), bars: document.querySelectorAll('#step-bars > span').length,
    how: !!document.querySelector('#step-how'), howOpen: document.querySelector('#step-how')?.open ?? null, start: r('#ex-start') ?? r('#coach-lesson') ?? r('#coach-part'), more: r('#ex-more'), skip: r('#skip-step'),
    canta, tabsTop: tabs ? Math.round(tabs.top) : null, h: innerHeight, w: innerWidth,
    ids: tappable.map((el) => el.id || el.tagName.toLowerCase()), ask: !!document.querySelector('#coach-ask, #coach-q, #coach-ask-go'),
    tab: document.querySelector('nav.tabs [aria-current="page"]')?.textContent?.trim() ?? null,
    hash: location.hash };
})()`);
const ok = (b) => !!b;
/* the Start sits on the first screen, above Ask Canta and the tab bar, and is not under Ask Canta */
const pinned = (L) => ok(L.start) && L.start.b <= L.h && (!L.canta || L.start.b <= L.canta.t) && (L.tabsTop == null || L.start.b <= L.tabsTop) && L.start.w >= L.w - 40;

try {
  await go('/home', `!!document.querySelector('h1')`);
  await fresh();

  if (want('step-layout') || want('how-to-first')) {
    await plan([TRILL, BUZZ, HISS]);
    await go('/home/session', `!!document.querySelector('#ex-start')`);
    const L = await layout();
    const meta = fill(copy.step.meta, { n: 1, all: 3, kind: copy.cats.warmup, m: 0 }).replace(/about 0 min$/, '');
    /* Build 21: your picture is top right on every screen, and the X sits just left of it (at most 16 between them) */
    const pic = await page.eval(`(() => { const b = document.querySelector('#go-profile')?.getBoundingClientRect(); return b ? { l: b.left, r: b.right, t: b.top } : null; })()`);
    const corner = ok(L.end) && !!pic && pic.r >= L.w - 24 && L.end.r <= pic.l && pic.l - L.end.r <= 16 && L.end.t < 80 && ok(L.label) && L.label.l <= 24 && L.label.text === copy.coachMe.title;
    const order = ok(L.h1) && ok(L.of) && L.label.b <= L.h1.t + 4 && L.h1.b <= L.of.t + 4;
    const links = ok(L.more) && ok(L.skip) && L.more.text === copy.step.more && L.skip.text === copy.step.skip && L.more.l < L.w / 2 && L.skip.r > L.w / 2
      && L.more.t >= L.start.b && L.skip.t >= L.start.b;
    const only = JSON.stringify([...L.ids].sort()) === JSON.stringify(['ex-gear', 'ex-more', 'ex-start', 'skip-step', 'step-end', 'summary', 'go-profile'].sort());
    if (want('step-layout')) {
      check('step-layout', corner && order && L.h1.text === name('liptrill') && L.of.text.startsWith(meta) && /about \d+ min$/.test(L.of.text) && L.bars === 3 && L.how
        && L.start.text === copy.train.start && pinned(L) && links && only && !L.ask && L.hash === '#/home/session',
        `top: "${L.label?.text}" on the left, the X at ${L.end?.l}-${L.end?.r} of ${L.w} (corner, just left of your picture at ${pic?.l}: ${corner}); title "${L.h1?.text}", "${L.of?.text}"; ${L.bars} bars; How to do it ${L.how}; ` +
        `Start ${L.start?.t}-${L.start?.b}, ${L.start?.w} wide (Ask Canta from ${L.canta?.t}, tab bar from ${L.tabsTop}, screen ${L.h}): pinned ${pinned(L)}; ` +
        `links "${L.more?.text}" (left) and "${L.skip?.text}" (right) under Start ${links}; everything tappable: ${L.ids.join(', ')} (nothing else ${only}); a question box ${L.ask}`);
    }
    if (want('how-to-first')) {
      const first = L.howOpen;
      /* sung once on this phone, signed out: it starts folded */
      await page.eval(`(() => { const k = JSON.parse(localStorage.getItem('rp.results') || '[]'); k.unshift({ kind: 'exercise', label: 'Lip trills', app_ex_id: 'liptrill', created_at: new Date().toISOString(), online: false }); localStorage.setItem('rp.results', JSON.stringify(k)); })()`);
      await go('/home/session', `!!document.querySelector('#ex-start')`);
      const folded = await page.eval(`document.querySelector('#step-how')?.open`);
      const stepsHidden = await page.eval(`!document.querySelector('#ex-how')?.checkVisibility()`);
      await page.tap('#step-how > summary');
      await sleep(200);
      const opened = await page.eval(`document.querySelector('#step-how')?.open && document.querySelector('#ex-how').checkVisibility() && document.querySelector('#ex-how').getBoundingClientRect().height > 40`);
      const other = (await page.eval(`localStorage.getItem('rp.results')`)) ?? '';
      check('how-to-first', first === true && folded === false && stepsHidden && opened && other.includes('liptrill'),
        `never sung: open ${first}; sung once: open ${folded} (its steps hidden ${stepsHidden}); one tap opens it ${opened}`);
    }
    await page.eval(`localStorage.removeItem('rp.results')`);
  }

  if (want('inside-session')) {
    await plan([TRILL, BUZZ]);
    await go('/home/session', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    const ran = await page.waitFor(`!!document.querySelector('#ex-run')`, 8000);
    await sleep(600);
    const during = await layout();
    const sounding = await page.eval(`window.__probe.started`);
    await page.tap('#ex-close');
    const back = await page.waitFor(`!document.querySelector('#ex-run') && !!document.querySelector('#ex-start')`, 6000);
    const after = await layout();
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run')`, 8000);
    await sleep(600);
    await page.tap('#tab-train');
    await page.waitFor(`location.hash === '#/train'`, 5000);
    await sleep(600);
    const left = await page.eval(`({ live: window.__probe.live.size, mic: window.__probe.micLive(), run: !!document.querySelector('#ex-run') })`);
    check('inside-session', ran && during.hash === '#/home/session' && during.tab === copy.tabs.home && sounding > 0 && back && after.label?.text === copy.coachMe.title
      && after.of?.text.startsWith(fill(copy.step.meta, { n: 1, all: 2, kind: copy.cats.warmup, m: 0 }).replace(/about 0 min$/, '')) && left.live === 0 && left.mic === 0 && !left.run,
      `Start sang it here ${ran}: the address ${during.hash}, the lit tab "${during.tab}", sounding ${sounding}; Close came back to "${after.label?.text}", "${after.of?.text}" ${back}; ` +
      `left by the Train tab: sounds ${left.live}, mic ${left.mic}, singing screen ${left.run}`);
  }

  /* the hiss with no mic: Start, "Carry on without it", Done: sung through with no microphone */
  const singHissNoMic = async () => {
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run')`, 8000);
    await page.waitFor(`!!document.querySelector('#carry-on')`, 8000);
    await page.tap('#carry-on');
    await page.waitFor(`!!document.querySelector('#ex-done')`, 5000);
    await sleep(300);
    await page.tap('#ex-done');
    return page.waitFor(`!!document.querySelector('#ex-result')`, 8000);
  };

  if (want('no-mic-done') || want('next-finish') || want('message-cleared')) {
    await plan([HISS, TRILL]);
    await go('/home/session', `!!document.querySelector('#ex-start')`);
    const res = await singHissNoMic();
    await sleep(500);
    const r = await page.eval(`({ h1: document.querySelector('main h1')?.textContent, of: document.querySelector('#step-of')?.textContent, said: document.querySelector('#step-no-score')?.textContent ?? null,
      next: document.querySelector('#ex-next')?.textContent ?? null, nextBig: document.querySelector('#ex-next')?.classList.contains('btn-start') ?? false,
      again: document.querySelector('#ex-again')?.textContent ?? null, againSmall: document.querySelector('#ex-again')?.classList.contains('text-link') ?? false,
      singAgain: document.body.innerText.includes(${JSON.stringify(copy.singer.notScored)}), backTo: document.body.innerText.includes(${JSON.stringify(copy.coachMe.back)}),
      bigs: [...document.querySelectorAll('main .btn-start')].filter((b) => b.offsetParent !== null).length, done: [...document.querySelectorAll('#step-bars > span')].map((s) => s.dataset.done === 'true') })`);
    const k = await kept();
    if (want('no-mic-done')) {
      check('no-mic-done', res && r.said === copy.step.doneNoScore && !r.singAgain && k?.at === 1 && k?.takes?.length === 1 && k.takes[0].pct === null,
        `sung through with no mic: "${r.said}"; "Sing it again" shown ${r.singAgain}; the session moved on to step ${(k?.at ?? -1) + 1} (takes ${JSON.stringify(k?.takes)})`);
    }
    if (want('next-finish')) {
      const stepDone = r.h1 === name('hiss') && r.of === fill(copy.step.done, { n: 1, all: 2 }) && r.next === fill(copy.step.next, { name: name('liptrill') }) && r.nextBig
        && r.again === copy.step.tryAgain && r.againSmall && r.bigs === 1 && !r.backTo && JSON.stringify(r.done) === '[true,false]';
      await page.tap('#ex-next');
      await page.waitFor(`document.querySelector('main h1')?.textContent === ${JSON.stringify(name('liptrill'))} && !!document.querySelector('#ex-start')`, 5000);
      /* the last step: plan it as the hiss again, sung through, and Finish */
      await plan([TRILL, HISS], { at: 1 });
      await go('/home/session', `!!document.querySelector('#ex-start')`);
      await singHissNoMic();
      await sleep(400);
      const fin = await text('#ex-next');
      await page.tap('#ex-next');
      const end = await page.waitFor(`document.body.innerText.includes(${JSON.stringify(copy.coachMe.done)})`, 5000);
      check('next-finish', stepDone && fin === copy.step.finish && end,
        `after step 1: "${r.h1}", "${r.of}", one big "${r.next}" (${r.bigs} big), a small "${r.again}"; "Back to Today's session" ${r.backTo}; bars ${JSON.stringify(r.done)}; ` +
        `the last step's big button "${fin}", then "${copy.coachMe.done}" ${end}`);
    }
    if (want('message-cleared')) {
      /* a step's message, then Next: gone; and Skip from a step: nothing carried over */
      await plan([HISS, TRILL, BUZZ]);
      await go('/home/session', `!!document.querySelector('#ex-start')`);
      await singHissNoMic();
      const had = await has('#step-no-score');
      await page.tap('#ex-next');
      await page.waitFor(`!!document.querySelector('#ex-start')`, 5000);
      const afterNext = await page.eval(`!!document.querySelector('#step-no-score, #ex-unscored, #coach-again') || document.body.innerText.includes(${JSON.stringify(copy.singer.notScored)})`);
      await page.tap('#skip-step');
      await page.waitFor(`document.querySelector('main h1')?.textContent === ${JSON.stringify(name('buzz'))}`, 5000);
      const afterSkip = await page.eval(`!!document.querySelector('#step-no-score, #ex-unscored, #coach-again') || document.body.innerText.includes(${JSON.stringify(copy.singer.notScored)})`);
      check('message-cleared', had && !afterNext && !afterSkip, `step 1's "${copy.step.doneNoScore}" shown ${had}; on step 2 after Next ${afterNext}; on step 3 after Skip ${afterSkip}`);
    }
  }

  if (want('stop-x')) {
    await plan([TRILL, BUZZ, HISS], { at: 1 });
    await go('/home/session', `!!document.querySelector('#ex-start')`);
    await page.tap('#step-end');
    const stopped = await page.waitFor(`!!document.querySelector('#coach-stopped')`, 3000);
    const s = await page.eval(`({ h1: document.querySelector('main h1')?.textContent, line: document.querySelector('#stopped-line')?.textContent, carry: document.querySelector('#coach-carry-on')?.textContent,
      carryBig: document.querySelector('#coach-carry-on')?.classList.contains('btn-start'), home: document.querySelector('#coach-home')?.textContent, homeSmall: document.querySelector('#coach-home')?.classList.contains('text-link'),
      confirm: !!document.querySelector('[role=alertdialog], dialog[open]') })`);
    await page.tap('#coach-carry-on');
    const same = await page.waitFor(`document.querySelector('main h1')?.textContent === ${JSON.stringify(name('buzz'))} && !!document.querySelector('#ex-start')`, 4000);
    await page.tap('#step-end');
    await page.waitFor(`!!document.querySelector('#coach-home')`, 3000);
    await page.tap('#coach-home');
    await page.waitFor(`location.hash === '#/home' && !!document.querySelector('#go-coach')`, 5000);
    const home = await page.eval(`({ go: document.querySelector('#go-coach')?.textContent, so: document.querySelector('#session-so-far')?.textContent ?? null, done: !!document.querySelector('#session-done') })`);
    await page.tap('#go-coach');
    const straight = await page.waitFor(`location.hash === '#/home/session' && document.querySelector('main h1')?.textContent === ${JSON.stringify(name('buzz'))} && !!document.querySelector('#ex-start')`, 5000);
    /* every step done or skipped: only then "Done for today." */
    await plan([TRILL, BUZZ], { at: 2, over: true });
    await go('/home', `!!document.querySelector('#go-coach')`);
    const doneLine = await text('#session-done');
    check('stop-x', stopped && !s.confirm && s.h1 === copy.step.stopped && s.line === fill(copy.step.soFar, { n: 1, all: 3 }) && s.carry === copy.step.carryOn && s.carryBig
      && s.home === copy.step.backHome && s.homeSmall && same && home.go === copy.step.carryOn && home.so === fill(copy.step.soFar, { n: 1, all: 3 }) && !home.done && straight
      && doneLine === copy.coachMe.done,
      `the X: a confirm ${s.confirm}; "${s.h1}", "${s.line}", big "${s.carry}" ${s.carryBig}, small "${s.home}" ${s.homeSmall}; Carry on back to the same step ${same}; ` +
      `Home's card: "${home.go}", "${home.so}", "Done for today." ${home.done}; its Carry on straight to that step ${straight}; every step done: "${doneLine}"`);
  }

  /* Build 19, Part 1, item 1: each step shows the exercise's one plain line under the step line and the bars */
  if (want('step-plain')) {
    await plan([TRILL, HISS]);
    await go('/home/session', `!!document.querySelector('#ex-start')`);
    const r = await page.eval(`(() => { const g = document.querySelector('#ex-goal'), b = document.querySelector('#step-bars');
      return { goal: g?.textContent ?? null, under: !!g && !!b && g.getBoundingClientRect().top >= b.getBoundingClientRect().bottom }; })()`);
    await go('/train/routine/daily/0', `!!document.querySelector('#step-of')`);
    const daily = await page.eval(`({ goal: document.querySelector('#ex-goal')?.textContent ?? null, h1: document.querySelector('main h1')?.textContent })`);
    const dailyId = Object.keys(copy.ex).find((id) => copy.ex[id].name === daily.h1);
    check('step-plain', r.goal === copy.ex.liptrill.goal && r.goal === 'Add your voice to a lip flutter.' && r.under && !!dailyId && daily.goal === copy.ex[dailyId].goal,
      `Today's session, Lip trills: "${r.goal}" under the bars ${r.under}; the daily warm-up's first step (${daily.h1}): "${daily.goal}"`);
  }

  /* Build 19, Part 1, items 2 and 3: no mic is one line; "Session stopped" counts only steps sung, says skips apart,
     and says "Your takes are saved." only when this session kept a take; Home's Carry on card says the same */
  if (want('stopped-counts')) {
    await plan([HISS, TRILL, BUZZ]);
    await go('/home/session', `!!document.querySelector('#ex-start')`);
    await singHissNoMic();
    await sleep(400);
    const lines = await page.eval(`[...document.querySelectorAll('#ex-result p')].filter((p) => p.offsetParent !== null).map((p) => p.textContent)`);
    await page.tap('#ex-next');
    await page.waitFor(`document.querySelector('main h1')?.textContent === ${JSON.stringify(name('liptrill'))}`, 5000);
    await page.tap('#skip-step');
    await page.waitFor(`document.querySelector('main h1')?.textContent === ${JSON.stringify(name('buzz'))}`, 5000);
    await page.tap('#step-end');
    await page.waitFor(`!!document.querySelector('#stopped-line')`, 3000);
    const noTake = await text('#stopped-line');
    await page.tap('#coach-home');
    await page.waitFor(`!!document.querySelector('#session-so-far')`, 5000);
    const homeNoTake = await text('#session-so-far');
    /* a step sung with a mic kept a take: then, and only then, the takes line */
    await plan([TRILL, BUZZ, HISS], { at: 2, skipped: 1, takes: [{ ex: 'liptrill', difficulty: 1, pct: 80 }], stopped: true });
    await go('/home/session', `!!document.querySelector('#stopped-line')`);
    const withTake = await text('#stopped-line');
    await go('/home', `!!document.querySelector('#session-so-far')`);
    const homeWithTake = await text('#session-so-far');
    const want1 = fill(copy.step.soFarSkips, { n: 1, k: 1, all: 3 });
    const want2 = want1 + ' ' + copy.step.takesSaved;
    check('stopped-counts', JSON.stringify(lines) === JSON.stringify([copy.step.doneNoScore]) && lines[0] === 'Done, not scored: no microphone.'
      && noTake === want1 && homeNoTake === want1 && withTake === want2 && homeWithTake === want2 && want1 === '1 done, 1 skipped, of 3.',
      `no mic, the result's lines: ${JSON.stringify(lines)}; sung with no mic, one skipped, then the X: "${noTake}", Home "${homeNoTake}"; ` +
      `one take kept, one skipped: "${withTake}", Home "${homeWithTake}"`);
  }

  if (want('routines')) {
    const seen = [];
    /* a program's day: its steps set by the Today card */
    await page.eval(`localStorage.setItem('rp.routine.planned.today', JSON.stringify([{ id: 'liptrill', level: 1 }, { id: 'hiss', level: 1 }]))`);
    for (const [key, label] of [['daily', copy.routineNames.daily], ['quiet', copy.routineNames.quiet], ['cooldown', copy.routineNames.cooldown], ['today', copy.routineNames.today]]) {
      await go('/train/routine/' + key + '/0', `!!document.querySelector('#ex-start')`);
      const L = await layout();
      const old = await page.eval(`!!document.querySelector('#end-session, #routine-step')`);
      const good = L.label?.text === label && ok(L.end) && L.end.r >= L.w - 24 - 64 && L.bars >= 2 && L.of?.text.startsWith(`Step 1 of ${L.bars}`) && pinned(L)
        && L.skip?.text === copy.step.skip && (!L.more || L.more.text === copy.step.more) && !old
        && L.ids.every((id) => ['ex-gear', 'ex-more', 'ex-start', 'skip-step', 'step-end', 'summary', 'go-profile'].includes(id));
      seen.push({ key, good, label: L.label?.text, of: L.of?.text, ids: L.ids.join(' '), old });
    }
    await page.tap('#step-end');
    const ended = await page.waitFor(`location.hash === '#/home'`, 4000);
    check('routines', seen.every((x) => x.good) && ended, seen.map((x) => `${x.key}: "${x.label}", "${x.of}", [${x.ids}] ${x.good ? 'ok' : 'WRONG'}${x.old ? ' (End session still there)' : ''}`).join('; ') + `; a program's day's X goes Home ${ended}`);
  }

  if (want('sing-controls')) {
    await go('/train/routine/daily/0', `!!document.querySelector('#ex-start')`);
    await page.tap('#ex-start');
    await page.waitFor(`!!document.querySelector('#ex-run') && !!document.querySelector('#ex-skip-run')`, 8000);
    await sleep(500);
    const c = await page.eval(`(() => { const r = (q) => { const el = document.querySelector(q); if (!el) return null; const b = el.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height), big: el.classList.contains('btn'),
      name: el.querySelector('span')?.textContent ?? null, under: (() => { const i = el.querySelector('svg')?.getBoundingClientRect(), s = el.querySelector('span')?.getBoundingClientRect(); return !!i && !!s && s.top >= i.bottom - 1; })() }; };
      return { pause: r('#ex-pause'), restart: r('#ex-restart'), skip: r('#ex-skip-run'), gear: r('#ex-gear-run') }; })()`);
    const small = [c.restart, c.skip, c.gear].filter(Boolean);
    check('sing-controls', !!c.pause && c.pause.big && c.pause.w >= 140 && small.length === 3 && small.every((x) => !x.big && x.under && !!x.name && x.w < c.pause.w / 1.5 && x.h >= 44 && x.w >= 44),
      `Pause ${c.pause?.w} wide (big ${c.pause?.big}); ${['restart', 'skip', 'gear'].map((k) => `${k}: ${c[k]?.w}x${c[k]?.h}, "${c[k]?.name}" under its icon ${c[k]?.under}, small ${c[k] && !c[k].big}`).join('; ')}`);
    await page.tap('#ex-close');
  }
} catch (e) {
  check('setup', false, String(e.stack || e));
} finally {
  if (want('no-page-errors')) check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
  await env.close();
  server.close();
}
const ALL = ['step-layout', 'how-to-first', 'inside-session', 'no-mic-done', 'next-finish', 'message-cleared', 'stop-x', 'step-plain', 'stopped-counts', 'routines', 'sing-controls', 'no-page-errors'];
ALL.filter((n) => want(n) && !results.some((r) => r.name === n)).forEach((n) => check(n, false, 'did not run'));
const bad = results.filter((r) => !r.ok);
console.log(bad.length ? `${bad.length} checks FAILED` : `all ${results.length} checks passed`);
process.exit(bad.length ? 1 : 0);
