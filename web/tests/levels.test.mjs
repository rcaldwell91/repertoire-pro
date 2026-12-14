/* Big build 8, Parts 3, 4, 6 and 9 on the built app, signed out (a phone's
   own singer): locks, a level check, Coach me, the media slot and the
   harmony drafts.
   - lock-line: a locked exercise stays in its list with "Opens at …".
   - lock-screen: opened, it shows that line in place of Start, and no way
     into a test (Build 15: the Level-up test opens from a full XP bar).
   - sessions-lock: "More sessions" lists each session with its own opening level.
   - daily-open: the daily warm-up plays every step, even one from a higher level.
   - kept-open: an exercise the singer already has a result for stays open.
   - check-pass: Beginner 2's check (its takes, handed back at 90%, and its
     lesson check answered all right) passes,
     gives the level, and Profile shows "Singer level: Beginner 2".
   - coach-two-taps: Coach me: two taps, then a warm-up first, never a
     locked step.
   - no-media: an exercise with no demo or guide note shows neither.
   - harmony-draft: the harmony drafts are marked as drafts.
   Big build 10 (Part 1): the lock checks above run on the app built with its
   LOCKS_ON setting switched on (the app itself has it off). Then, on the
   app as it ships (LOCKS_ON off):
   - nothing-locked-list: no exercise row says "Opens at", and each shows its
     level as a plain label.
   - nothing-locked-exercise: an exercise shows Start (no lock, no check button)
     and its level label.
   - nothing-locked-lesson: a lesson opens, with its level label.
   - ladder-labels: Robert's ladder shows: Mum, Noo, Bratty Nay, the sessions and a lesson each say their level.
   - nothing-locked-coach: Coach me runs, and its steps start.
   - levels-still-work: the profile shows your level, How XP works marks it, and a
     level's test page still opens.
   Prints one line per check; exits 1 if any fails. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { buildLocksOn, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { LESSONS } from '../src/core/lessons.ts';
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
const APP_ON = buildLocksOn();
const { server, URL_APP } = await serve(REPO, APP_ON);
const env = await launch({ locks: true });
const { page } = env;
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  return page.waitFor(ready, ms);
};
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);

try {
  await go('/train', `!!document.querySelector('main h1')`);
  await page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }))`);

  if (want('lock-line')) {
    await go('/train/cat/tone', `!!document.querySelector('#ex-nay')`);
    const line = await page.eval(`document.querySelector('#ex-nay .ex-locked')?.textContent ?? null`);
    /* Build 15, Part 5: a locked row has a lock and "Level N" and no Start; the ones the singer can do come first, harder ones below by level */
    const tone = await page.eval(`[...document.querySelectorAll('.ex-row')].map((r) => ({ id: r.id.replace('ex-', ''), harder: r.dataset.harder === '1', level: Number(r.querySelector('.ex-level')?.dataset.level ?? 0),
      lock: !!r.querySelector('.ex-locked svg'), go: !!r.querySelector('.ex-go') }))`);
    const firstHarder = tone.findIndex((r) => r.harder);
    const ordered = tone.every((r, k) => (firstHarder < 0 || k < firstHarder ? !r.harder : r.harder)) && tone.filter((r) => r.harder).every((r, k, a) => k === 0 || a[k - 1].level <= r.level);
    const locks = tone.filter((r) => r.harder).every((r) => r.lock && !r.go && r.level > 1) && tone.filter((r) => !r.harder).every((r) => !r.lock && r.go);
    await go('/train/cat/breath', `!!document.querySelector('#ex-hiss')`);
    const hiss = await page.eval(`({ locked: !!document.querySelector('#ex-hiss .ex-locked'), go: document.querySelector('#ex-hiss .ex-go')?.textContent ?? null, first: document.querySelector('.ex-row')?.dataset.harder })`);
    check('lock-line', line === 'Level 10' && !hiss.locked && hiss.go === 'Start' && hiss.first === '0' && ordered && locks,
      `Bratty Nay says "${line}"; Steady hiss (Level 1) locked ${hiss.locked}, with "${hiss.go}"; Tone in order (can-do first, harder below by level) ${ordered}: ${tone.map((r) => r.id + (r.harder ? ':' + r.level : '')).join(' ')}; harder rows locked with no Start ${locks}`);
  }
  if (want('lesson-lock-row')) {
    /* Build 15, Part 6: a topic's lessons, each with Start, or a lock with "Level N"; Voice care open on every plan */
    const rowsOf = async (area) => {
      await go('/learn/' + area, `document.querySelectorAll('#learn-${area} .ex-row').length > 0`);
      return page.eval(`[...document.querySelectorAll('.ex-row')].map((r) => ({ id: r.id.replace('lesson-', ''), lock: !!r.querySelector('.ex-locked svg'), level: r.querySelector('.ex-level')?.textContent ?? null, go: r.querySelector('.ex-go')?.textContent ?? null }))`);
    };
    const theory = await rowsOf('theory'), care = await rowsOf('care');
    const locked = theory.filter((r) => r.lock), open = theory.filter((r) => !r.lock);
    /* the ones the singer can do first; the locked ones below, by level */
    const firstLocked = theory.findIndex((r) => r.lock);
    const inOrder = theory.slice(firstLocked).every((r) => r.lock) && locked.every((r, k) => k === 0 || Number(locked[k - 1].level.replace('Level ', '')) <= Number(r.level.replace('Level ', '')));
    check('lesson-lock-row', locked.length > 0 && inOrder && locked.every((r) => /^Level \d+$/.test(r.level ?? '') && r.go === null) && open.every((r) => r.go === 'Start' && r.level === null) &&
      care.length > 0 && care.every((r) => !r.lock && r.level === null && r.go === 'Start'),
      `Music theory at Level 1: ${locked.length} locked (${locked.slice(0, 3).map((r) => r.id + ' ' + r.level).join(', ')}...), ${open.length} with Start; Voice care: ${care.length} lessons, locked ${care.filter((r) => r.lock).length}`);
  }
  if (want('lock-screen')) {
    await page.eval(`localStorage.setItem('rp.level.nay', '1')`);
    await go('/train/ex/nay', `!!document.querySelector('#ex-locked') || !!document.querySelector('#ex-start')`);
    const start = await page.eval(`!!document.querySelector('#ex-start')`);
    const line = await text('#ex-locked-line');
    const way = await page.eval(`!!document.querySelector('#ex-locked-check')`);
    check('lock-screen', !start && line === 'Level 10 · Upper range' && !way, `Start shown ${start}; "${line}"; a button into a test ${way}`);
  }
  if (want('sessions-lock')) {
    await go('/home/sessions', `!!document.querySelector('#routine-quiet')`);
    const rows = await page.eval(`Object.fromEntries([...document.querySelectorAll('.btn-row[id^="routine-"]')].map((r) => [r.id.replace('routine-', ''), r.querySelector('.ex-locked')?.textContent ?? null]))`);
    const want2 = { quiet: 'Level 2', cooldown: 'Level 3', intermediate: 'Level 7', advanced: 'Level 11' };
    const ok = Object.entries(want2).every(([k, lv]) => rows[k] === lv);
    await page.tap('#routine-quiet');
    const opened = await page.waitFor(`location.hash === '#/profile/level/2' && !!document.querySelector('#level-check')`, 5000);
    check('sessions-lock', ok && opened, `${JSON.stringify(rows)}; tapping Quiet opens Beginner 2's check ${opened}`);
  }
  if (want('daily-open')) {
    /* the daily warm-up: every step plays for everyone, even a step from a higher level (step 5, Descending five-tone, opens at Intermediate 1) */
    await page.eval(`sessionStorage.clear()`);
    const ok = await go('/train/routine/daily/5', `!!document.querySelector('#ex-start') || !!document.querySelector('#ex-locked')`);
    const info = await page.eval(`({ start: !!document.querySelector('#ex-start'), locked: !!document.querySelector('#ex-locked'), name: document.querySelector('main h1')?.textContent ?? null })`);
    check('daily-open', ok && info.start && !info.locked, `${info.name} inside the daily warm-up: Start ${info.start}; lock ${info.locked}`);
  }
  if (want('kept-open')) {
    await page.eval(`localStorage.setItem('rp.results', JSON.stringify([{ kind: 'practice', label: 'Bratty Nay', app_ex_id: 'nay', level: 1, pct: 70, created_at: new Date().toISOString(), online: false }]))`);
    await go('/train', `!!document.querySelector('main h1')`);
    await sleep(800);
    const ok = await go('/train/ex/nay', `!!document.querySelector('#ex-start')`);
    check('kept-open', ok, `Bratty Nay, sung before: Start ${ok}`);
    await page.eval(`localStorage.removeItem('rp.results'); localStorage.removeItem('rp.singer.out')`);
  }
  if (want('check-pass')) {
    /* the test opens once the XP bar is full (Build 15, Part 9): 500 XP earned on the days before */
    await page.eval(`localStorage.setItem('rp.xp.out', JSON.stringify([1, 2, 3].map((k) => ({ day: '2026-12-0' + k, item: 'ex:mum', xp: 200, at: '2026-12-0' + k + 'T10:00:00.000Z' }))))`);
    await go('/profile/level/2', `document.querySelectorAll('.level-step').length > 0`);
    const lessonStep = await page.eval(`document.querySelector('#level-lesson')?.dataset.lesson ?? null`);
    const takes = await page.eval(`document.querySelectorAll('.level-step[data-ex]').length`);
    const L = LESSONS.find((l) => l.id === lessonStep);
    let passed = false, level = null;
    /* its takes, as the exercise screen hands them back after each one is sung: 90% right each */
    const steps = await page.eval(`[...document.querySelectorAll('.level-step[data-ex]')].map((el, i) => ({ i, ex: el.dataset.ex, d: Number(el.dataset.d) }))`);
    if (steps.length) {
      await page.eval(`(() => { const c = JSON.parse(localStorage.getItem('rp.check.now.out'));
        for (const s of ${JSON.stringify(steps)}) c.takes[s.i] = { ex: s.ex, difficulty: s.d, pct: 90 };
        localStorage.setItem('rp.check.now.out', JSON.stringify(c)); })()`);
      await go('/profile/level/2', `!!document.querySelector('#level-check')`);
    }
    if (L) {
      await page.tap('#level-open-lesson');
      await page.waitFor(`!!document.querySelector('#check-q')`, 5000);
      for (const q of L.check) {
        await page.tap(`.lesson-options .choice[data-i="${q.answer}"]`);
        if (await page.waitFor(`!!document.querySelector('#check-next')`, 1500)) await page.tap('#check-next');
      }
      await page.waitFor(`!!document.querySelector('#check-back-level')`, 5000);
      await page.tap('#check-back-level');
      passed = await page.waitFor(`!!document.querySelector('#level-passed')`, 5000);
      await sleep(800);
      await go('/profile', `!!document.querySelector('#level-card-name')`);
      await sleep(500);
      level = await text('#level-card-name');
    }
    check('check-pass', !!L && passed && level === 'Level 2 · Onset',
      `the check's lesson ${lessonStep}, takes ${takes}; passed ${passed}; Profile says "${level}"`);
  }
  if (want('placement')) {
    /* Build 13: the placement check into Intermediate 1 is one judged exercise from each Beginner level (no tongue
       twisters); "lots of experience" can test into Advanced 1 and Expert 1 the same way */
    await page.eval(`localStorage.setItem('rp.check.now.out', JSON.stringify({ to: 5, takes: {}, place: true }))`);
    await go('/profile/level/5', `document.querySelectorAll('.level-step[data-ex]').length > 0`);
    const five = await page.eval(`[...document.querySelectorAll('.level-step[data-ex]')].map((b) => b.dataset.ex).join(',')`);
    await page.eval(`localStorage.setItem('rp.check.now.out', JSON.stringify({ to: 13, takes: {}, place: true }))`);
    await go('/profile/level/13', `document.querySelectorAll('.level-step[data-ex]').length > 0`);
    const thirteen = await page.eval(`[...document.querySelectorAll('.level-step[data-ex]')].map((b) => b.dataset.ex).join(',')`);
    await page.eval(`localStorage.removeItem('rp.check.now.out')`);
    await go('/profile/level/5', `document.querySelectorAll('.level-step[data-ex]').length > 0`);
    const normal = await page.eval(`[...document.querySelectorAll('.level-step[data-ex]')].map((b) => b.dataset.ex).join(',')`);
    check('placement', five === 'sustain,match,loo,lipstongue' && thirteen === 'run5,nay,messa,octleap' && normal !== five,
      `into Intermediate 1: ${five}; into Expert 1: ${thirteen}; the ordinary check into Intermediate 1: ${normal}`);
  }
  if (want('coach-two-taps')) {
    await page.eval(`localStorage.removeItem('rp.coach.now.out'); localStorage.removeItem('rp.singer.out'); localStorage.removeItem('rp.results')`);
    await go('/home', `!!document.querySelector('#go-coach')`);
    await page.tap('#go-coach');
    await page.waitFor(`!!document.querySelector('#coach-mins')`, 5000);
    await page.tap('#coach-mins [data-mins="20"]');
    await page.waitFor(`!!document.querySelector('#coach-feel')`, 3000);
    await page.tap('#coach-feel [data-feel="good"]');
    await page.waitFor(`!!document.querySelector('#coach-step')`, 3000);
    const now = await page.eval(`JSON.parse(localStorage.getItem('rp.coach.now.out') || 'null')`);
    const first = now?.queue?.[0];
    const steps = (now?.queue ?? []).filter((x) => x.kind === 'ex' && x.ex !== 'interval');
    await page.tap('#coach-stop');
    const ended = await page.waitFor(`!!document.querySelector('#coach-wins')`, 3000);
    /* every step the session holds opens: its exercise page at that difficulty shows Start, never a lock */
    const locked = [];
    for (const x of steps) {
      await page.eval(`localStorage.setItem('rp.level.${x.ex}', '${x.difficulty}')`);
      await go('/train/ex/' + x.ex, `!!document.querySelector('#ex-start') || !!document.querySelector('#ex-locked')`);
      if (!(await page.eval(`!!document.querySelector('#ex-start')`))) locked.push(x.ex + ' ' + x.difficulty);
    }
    check('coach-two-taps', first?.kind === 'ex' && first.role === 'warmup' && !locked.length && ended,
      `first step ${first?.ex} (${first?.role}); ${now?.queue?.length} steps; locked ${locked.join(', ') || 'none'}; Stop ends it ${ended}`);
  }
  if (want('no-media')) {
    await go('/train/ex/mum', `!!document.querySelector('#ex-start')`);
    await sleep(1500);
    check('no-media', !(await page.eval(`!!document.querySelector('#ex-media')`)), 'Mum has no demo or guide note: nothing shown');
  }
  if (want('harmony-draft')) {
    await page.eval(`localStorage.setItem('rp.singer.out', JSON.stringify({ level: 16, ex: {}, lessons: [] }))`);
    /* Build 15 (Robert, 13 Dec): the Draft tag is gone from exercises, as it went from lessons; the draft exercise still opens */
    const ok = await go('/train/ex/harm3', `!!document.querySelector('#ex-start')`);
    const tag = await page.eval(`document.querySelector('#ex-draft-tag')?.textContent ?? null`);
    const words = await page.eval(`document.querySelector('main').innerText.includes('Draft')`);
    check('harmony-draft', ok && tag === null && !words, `the exercise opens ${ok}; a Draft tag: ${tag}; the word Draft on the page: ${words}`);
  }
  check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message);
} finally {
  await env.close();
  server.close();
}

/* the app as it ships: LOCKS_ON off, a singer at Beginner 1 (locks:true here only means the test doesn't open everything) */
{
  const off = await serve(REPO, APP);
  const e2 = await launch({ locks: true });
  const pg = e2.page;
  let n = 0;
  const to = async (hash, ready, ms = 10000) => {
    await pg.goto(off.URL_APP + '?load=' + ++n + '#' + hash);
    return pg.waitFor(ready, ms);
  };
  const names = JSON.parse(readFileSync(resolve(WEB, 'public/levels.json'), 'utf8')).names;
  const text2 = (sel) => pg.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
  /* a level as shown (Build 15): "Level N" in a list, "Level N · Name" on a page */
  const plain = (t) => /^Level \d+ · \S/.test(t ?? '');
  const short = (t) => /^Level \d+$/.test(t ?? '');
  try {
    await to('/train', `!!document.querySelector('main h1')`);
    await pg.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' }))`);

    if (want('nothing-locked-list')) {
      await to('/train/cat/tone', `!!document.querySelector('#ex-nay')`);
      /* Build 15, Part 5: nothing locked, so every row has Start; the harder ones (above the singer's level) sit below with "Level N" as a plain label */
      const info = await pg.eval(`({ locked: document.querySelectorAll('.ex-locked').length, opensText: /Opens at/.test(document.body.innerText),
        rows: [...document.querySelectorAll('.ex-row')].filter((r) => (r.dataset.harder === '1') === !!r.querySelector('.ex-level')).length, all: document.querySelectorAll('.ex-row').length,
        starts: document.querySelectorAll('.ex-row .ex-go').length, harder: document.querySelectorAll('.ex-row[data-harder="1"]').length,
        nay: document.querySelector('#ex-nay .ex-level')?.textContent ?? null, nayLevel: Number(document.querySelector('#ex-nay .ex-level')?.dataset.level) })`);
      check('nothing-locked-list', info.locked === 0 && !info.opensText && info.rows === info.all && info.starts === info.all && info.harder > 0 && short(info.nay) && info.nay === 'Level ' + info.nayLevel && info.nayLevel === 10,
        `locks shown ${info.locked}; "Opens at" ${info.opensText}; rows labelled as they should be ${info.rows} of ${info.all}, ${info.harder} harder; with Start ${info.starts}; Bratty Nay: "${info.nay}"`);
    }
    if (want('nothing-locked-lessons')) {
      await to('/learn/theory', `document.querySelectorAll('#learn-theory .ex-row').length > 0`);
      const rows = await pg.eval(`[...document.querySelectorAll('.ex-row')].map((r) => ({ lock: !!r.querySelector('.ex-locked'), harder: r.dataset.harder === '1', level: r.querySelector('.ex-level')?.textContent ?? null, go: r.querySelector('.ex-go')?.textContent ?? null }))`);
      check('nothing-locked-lessons', rows.length > 0 && rows.every((r) => !r.lock && r.go === 'Start' && (r.harder ? short(r.level) : r.level === null)) && rows.some((r) => r.harder),
        `Music theory, nothing locked: ${rows.length} lessons, with Start ${rows.filter((r) => r.go).length}, harder ones labelled ${rows.filter((r) => r.harder && r.level).length}, locks ${rows.filter((r) => r.lock).length}`);
    }
    if (want('nothing-locked-exercise')) {
      const ok = await to('/train/ex/nay', `!!document.querySelector('#ex-start') || !!document.querySelector('#ex-locked')`);
      const info = await pg.eval(`({ start: !!document.querySelector('#ex-start'), locked: !!document.querySelector('#ex-locked'), check: !!document.querySelector('#ex-locked-check'), label: document.querySelector('#ex-level-label')?.textContent ?? null })`);
      check('nothing-locked-exercise', ok && info.start && !info.locked && !info.check && plain(info.label), `Start ${info.start}; lock ${info.locked}; label "${info.label}"`);
    }
    if (want('nothing-locked-lesson')) {
      await to('/learn/lesson/nashville', `!!document.querySelector('#lesson-body') || !!document.querySelector('#lesson-locked')`);
      const info = await pg.eval(`({ body: !!document.querySelector('#lesson-body'), locked: !!document.querySelector('#lesson-locked'), label: document.querySelector('#lesson-level')?.textContent ?? null })`);
      check('nothing-locked-lesson', info.body && !info.locked && plain(info.label), `lesson shown ${info.body}; lock ${info.locked}; label "${info.label}"`);
    }
    if (want('ladder-labels') || want('level-tag-plain')) {
      await to('/train/cat/tone', `!!document.querySelector('#ex-mum')`);
      const tone = await pg.eval(`Object.fromEntries([...document.querySelectorAll('.ex-row')].map((r) => [r.id.replace('ex-', ''), r.querySelector('.ex-level')?.textContent ?? null]))`);
      await to('/home/sessions', `!!document.querySelector('#routine-quiet')`);
      const rs = await pg.eval(`Object.fromEntries([...document.querySelectorAll('.btn-row[id^="routine-"]')].map((r) => [r.id.replace('routine-', ''), r.querySelector('.ex-level')?.textContent ?? null]))`);
      await to('/learn/lesson/major', `!!document.querySelector('#lesson-level')`);
      const lesson = await text2('#lesson-level');
      const ok = tone.mum === 'Level 2' && tone.gee === 'Level 2' && tone.noo === 'Level 5' && tone.nay === 'Level 10' && tone.mee === 'Level 6'
        && rs.quiet === 'Level 2' && rs.cooldown === 'Level 3' && rs.intermediate === 'Level 7' && rs.advanced === 'Level 11' && lesson === 'Level 3 · ' + names[2];
      /* the plain line, shown when the label is tapped, and put away when tapped again (Robert, 13 Dec) */
      await pg.tap('#lesson-level');
      const shown = await text2('#lesson-level-plain');
      await pg.tap('#lesson-level');
      const away = !(await pg.eval(`!!document.querySelector('#lesson-level-plain')`));
      check('level-tag-plain', shown === 'Move between notes in tune.' && away, `tapped: "${shown}"; tapped again, put away ${away}`);
      check('ladder-labels', ok, `Mum ${tone.mum}, Noo ${tone.noo}, Bratty Nay ${tone.nay}; Quiet ${rs.quiet}, Cool-down ${rs.cooldown}, Intermediate ${rs.intermediate}, Advanced ${rs.advanced}; The major scale ${lesson}`);
    }
    if (want('nothing-locked-coach')) {
      await pg.eval(`localStorage.removeItem('rp.coach.now.out')`);
      await to('/home', `!!document.querySelector('#go-coach')`);
      await pg.tap('#go-coach');
      await pg.waitFor(`!!document.querySelector('#coach-mins')`, 5000);
      await pg.tap('#coach-mins [data-mins="30"]');
      await pg.waitFor(`!!document.querySelector('#coach-feel')`, 3000);
      await pg.tap('#coach-feel [data-feel="good"]');
      const started = await pg.waitFor(`!!document.querySelector('#coach-step')`, 3000);
      const now = await pg.eval(`JSON.parse(localStorage.getItem('rp.coach.now.out') || 'null')`);
      await pg.tap('#coach-stop');
      check('nothing-locked-coach', started && (now?.queue?.length ?? 0) > 1, `${now?.queue?.length} steps, first ${now?.queue?.[0]?.ex}`);
    }
    if (want('levels-still-work')) {
      await to('/profile', `!!document.querySelector('#level-card-name')`);
      const yours = await pg.eval(`document.querySelector('#level-card-name')?.textContent ?? null`);
      const page1 = await to('/profile/xp', `!!document.querySelector('#xp-need')`);
      const now = await pg.eval(`document.querySelector('.xp-level[data-mine="1"] .level-tag-go')?.textContent ?? null`);
      const chk = await to('/profile/level/2', `!!document.querySelector('#level-check')`);
      check('levels-still-work', yours === 'Level 1 · Breath support' && page1 && now === yours && chk, `Profile "${yours}"; How XP works ${page1}, your level marked "${now}"; Level 2's test page opens ${chk}`);
    }
    check('no-page-errors-off', !pg.errors.length, pg.errors.slice(0, 3).join(' | '));
  } catch (e) {
    check('setup-off', false, e.message);
  } finally {
    await e2.close();
    off.server.close();
  }
}
await sleep(10);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks FAILED` : `\nall ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
