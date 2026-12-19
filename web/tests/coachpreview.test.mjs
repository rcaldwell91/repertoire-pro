/* The coach side, a preview on sample data (Robert, 14 Dec, Build 16, Part 8), in a real Chrome at phone size, signed
   in (answers given here) as a test account. Nothing in the preview reads or changes any account.
   - cp-who: Settings shows "Preview the coach side" to a test account; to anyone else it is not there, and its address
     goes back to Settings
   - cp-students: Your students lists six made-up students with real-sounding names, each with one line on what matters
     ("Sent a take · 2h ago" with "2 new"; "No practice in 5 days" with Check in; "Level 9 · up 2 this month";
     "x of y done this week"), an add-a-student button top right, and the "Sample data" tag
   - cp-add: Add a student: the coach's code and an email; Invite shows "Invited …" on screen, then resets; nothing sent
   - cp-overview: Maya Ortiz, Level 6 · Alto: one big "New takes to hear (2)", Message and Assign quieter; "3 of 5" done
     and "79%" average; Canta's read in plain words; "This week's work" as a drop-down. A student with no new takes gets
     Assign as the big button
   - cp-takes: Takes (2): first take vs latest (same song part, both scores), every take newest first under This week and
     Earlier, new ones marked; a take opens with Play (plays, tap again stops) and a note box
   - cp-note: on a take, "Write it for me" puts Canta's draft in the same box with "Written by Canta. Read it, then
     send." and Undo (which puts back what was there); Save shows "Saved." then resets; "What Maya sees" shows the
     note under the take, with Reply
   - cp-work: this week's checklist with the days each was done, Assign more, a note for the week, past weeks with their
     done counts, and private notes ("Only you see these.")
   - cp-stats: one chart switching Score, Work done and Practice days; a table by week; range and level gained; earnings
     last on the page
   - cp-assign: Warm-ups | Exercises | Lessons | Song parts, groups as in Train and Learn; ticks carry across, "5 picked
     across all"; Review lists every item with "Every day" or tapped days; a link, a note with Write it for me, Send
     shows "Sent to Maya." and resets; two quick taps on Send show it once
   - cp-canta-week: Build it with Canta fills the picks, the coach changes them before Review
   - cp-message: Message: Write it for me, Send shows it in the thread and "Sent to …", then resets; Check in on the
     list opens a message to that student with a check-in drafted
   - cp-tab-back: a student's tab stays as left after opening a take and coming back, and after a reload
   - cp-tag: every coach-side screen shows "Sample data"
   - cp-nothing-sent: across all of it, nothing was written to the server (no rpc but the reads, no insert, update
     or delete)
   - cp-fit: every coach-side screen fits at 390 and 360 wide
   - no-page-errors
   Prints one line per check; exits 1 if any fails. ONLY=name,name runs some. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { PROBE, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { SUPABASE_URL } from '../src/data/config.ts';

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
const S = copy.coachSide;
const CS = '/profile/coach-side';

const { server, URL_APP } = await serve(REPO, APP);
const env = await launch({ online: false });
const { page } = env;
await page.c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await page.addInitScript(PROBE);
let loads = 0;
const go = async (hash, ready, ms = 10000) => {
  await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
  if (!(await page.waitFor(ready, ms))) throw new Error('the screen did not open: ' + hash + ' :: ' + (await page.eval(`document.body.innerText.slice(0, 200)`)));
  await sleep(250);
};
const has = (sel) => page.eval(`!!document.querySelector(${JSON.stringify(sel)})`);
const text = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const texts = (sel) => page.eval(`[...document.querySelectorAll(${JSON.stringify(sel)})].map((e) => e.textContent)`);
const value = (sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.value ?? null`);
const hashNow = () => page.eval(`location.hash.slice(1)`);
const typeIn = async (sel, t) => {
  await page.tap(sel);
  await page.type(t);
  await sleep(100);
};
const narrow = [];
const fits = async (what) => {
  if (await page.eval(`document.documentElement.scrollWidth > window.innerWidth + 1`)) narrow.push(what);
};
const tagless = [];
const tagged = async (what) => {
  if (!(await page.eval(`document.querySelector('#sample-tag')?.textContent === ${JSON.stringify(S.sample)}`))) tagless.push(what);
};

let email = 'rp-test@example.com';
const auth = () => `localStorage.setItem('sb-' + new URL(${JSON.stringify(SUPABASE_URL)}).hostname.split('.')[0] + '-auth-token', JSON.stringify({ access_token: 'x', refresh_token: 'x',
  expires_at: Math.floor(Date.now() / 1000) + 3600, expires_in: 3600, token_type: 'bearer', user: { id: 'u-x', email: ${JSON.stringify(email)}, user_metadata: { display_name: 'X Person' } } }));`;
const fresh = () => page.eval(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('rp.hello', '1');
  localStorage.setItem('rp.range', JSON.stringify({ lo: 48, hi: 67, at: '2026-12-01T00:00:00Z', by: 'test' })); localStorage.setItem('rp.start.u-x', JSON.stringify({ done: true }));
  localStorage.setItem('rp.start.out', JSON.stringify({ done: true })); ${auth()}`);

/* the server, answered here: every write is recorded, so the preview can be shown to send nothing */
const READS = ['my_role', 'my_plan', 'my_xp', 'my_level', 'my_levels', 'my_month', 'singer_level'];
const writes = [];
const answer = (r) => {
  const u = r.url;
  if (u.includes('/auth/v1/user')) return { body: { id: 'u-x', email, user_metadata: { display_name: 'X Person' } } };
  if (u.includes('/rpc/')) {
    const fn = u.split('/rpc/')[1].split('?')[0];
    if (!READS.includes(fn)) writes.push('rpc ' + fn);
    return { body: null };
  }
  if (u.includes('/rest/v1/') && r.method !== 'GET' && r.method !== 'HEAD') writes.push(r.method + ' ' + u.split('/rest/v1/')[1].split('?')[0]);
  return { body: [] };
};
/* the preview's own writes are none; anything the rest of the app sends on its own (a practice day, a level) is not the preview's */
const previewWrites = () => writes.filter((w) => /assign|message|note|coach|student|invite|take/i.test(w));

try {
  await page.fake('*supabase.co/*', answer);
  await go('/home', `!!document.querySelector('h1')`);
  await fresh();

  if (want('cp-who')) {
    await go('/profile/settings', `!!document.querySelector('#go-coach-side')`, 12000);
    const row = await text('#go-coach-side');
    email = 'someone@example.com';
    await fresh();
    await go('/profile/settings', `!!document.querySelector('#tips')`, 12000);
    await sleep(800);
    const noRow = !(await has('#go-coach-side'));
    await go(CS, `!!document.querySelector('h1')`, 12000);
    await page.waitFor(`location.hash === '#/profile/settings'`, 6000);
    const sentBack = await hashNow();
    const leaked = await has('#cs-students');
    email = 'rp-test@example.com';
    await fresh();
    check('cp-who', row === S.go && noRow && sentBack === '/profile/settings' && !leaked,
      `test account sees "${row}"; anyone else: no row ${noRow}, the address goes to ${sentBack}, list shown ${leaked}`);
  }

  if (want('cp-students')) {
    await go(CS, `!!document.querySelector('.cs-row')`);
    await tagged('Your students');
    await fits('Your students');
    const rows = await page.eval(`[...document.querySelectorAll('.cs-row')].map((r) => ({ id: r.dataset.student, name: r.querySelector('[data-user=name]').textContent, line: r.querySelector('.cs-what').textContent, badge: r.querySelector('.cs-new')?.textContent ?? '', checkIn: !!r.querySelector('.cs-checkin') }))`);
    const by = Object.fromEntries(rows.map((r) => [r.id, r]));
    const add = await page.eval(`(() => { const b = document.querySelector('#cs-add').getBoundingClientRect(); const h = document.querySelector('.cs-head h1').getBoundingClientRect(); const p = document.querySelector('#go-profile')?.getBoundingClientRect(); /* Build 21, Part 2: just left of your picture */ return { right: !!p && b.right <= p.left + 1 && p.left - b.right < 60, top: Math.abs(b.top - h.top) < 30 }; })()`);
    const lines = rows.map((r) => r.line);
    check('cp-students', rows.length === 6 && rows.every((r) => /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(r.name))
      && by.maya.line === fill(S.sentTake, { ago: fill(S.hoursAgo, { n: 2 }) }) && by.maya.badge === fill(S.newN, { n: 2 })
      && by.luis.line === fill(S.idle, { n: 5 }) && by.luis.checkIn && by.devon.line === fill(S.up, { level: 9, n: 2 })
      && lines.some((l) => / of \d+ done this week$/.test(l)) && add.right && add.top,
      rows.map((r) => `${r.name}: "${r.line}"${r.badge ? ' [' + r.badge + ']' : ''}${r.checkIn ? ' [Check in]' : ''}`).join('; ') + `; add button top right ${add.right && add.top}`);
  }

  if (want('cp-add')) {
    await go(CS, `!!document.querySelector('#cs-add')`);
    await page.tap('#cs-add');
    await page.waitFor(`!!document.querySelector('#cs-email')`, 5000);
    await tagged('Add a student');
    await fits('Add a student');
    const code = await text('#cs-code');
    const off = await page.eval(`document.querySelector('#cs-invite').disabled`);
    await typeIn('#cs-email', 'new.singer@example.com');
    await page.tap('#cs-invite');
    await sleep(200);
    const said = await text('#cs-flash');
    await page.waitFor(`!document.querySelector('#cs-flash')`, 5000);
    const reset = await value('#cs-email');
    check('cp-add', /^[A-Z0-9]{6}$/.test(code) && off && said?.startsWith(fill(S.invited, { name: 'new.singer@example.com' })) && said.includes(S.nothingSent) && reset === '' && !previewWrites().length,
      `code ${code}; Invite off when empty ${off}; "${said}"; box empty after ${reset === ''}; sent ${previewWrites().length}`);
  }

  if (want('cp-overview')) {
    await go(CS, `!!document.querySelector('.cs-row[data-student="maya"]')`);
    await page.tap('.cs-row[data-student="maya"] .cs-open');
    await page.waitFor(`!!document.querySelector('#cs-overview')`, 5000);
    await tagged('Maya: Overview');
    await fits('Maya: Overview');
    const o = await page.eval(`({ h: document.querySelector('#cs-student h1').textContent, lv: document.querySelector('#cs-level').textContent,
      main: document.querySelector('.cs-main').textContent, mainBig: !document.querySelector('.cs-main').classList.contains('btn-quiet'),
      quiet: [...document.querySelectorAll('.cs-quiet-row button')].map((b) => b.textContent + (b.classList.contains('btn-quiet') || b.classList.contains('text-link') ? '' : '!')),
      done: document.querySelector('#cs-done').textContent, score: document.querySelector('#cs-score').textContent,
      read: [...document.querySelectorAll('#cs-read li')].map((l) => l.textContent), week: document.querySelector('#cs-week summary').textContent,
      closed: !document.querySelector('#cs-week').open, last: [...document.querySelectorAll('#cs-overview > *')].pop().id })`);
    await page.tap('#cs-week summary');
    await sleep(150);
    const opens = await page.eval(`document.querySelector('#cs-week').open && document.querySelectorAll('#cs-week .cs-work-row').length`);
    await go(CS + '/s/devon', `!!document.querySelector('#cs-overview')`);
    const devon = await page.eval(`({ main: document.querySelector('.cs-main').textContent, quiet: [...document.querySelectorAll('.cs-quiet-row button')].map((b) => b.textContent) })`);
    check('cp-overview', o.h === 'Maya Ortiz' && o.lv === fill(S.levelVoice, { level: 6, voice: 'Alto' }) && o.main === fill(S.toHear, { n: 2 }) && o.mainBig
      && JSON.stringify(o.quiet) === JSON.stringify([S.message, S.assign]) && o.done.startsWith('3 of 5') && o.score.startsWith('79%')
      && o.read[0] === 'Scores are up: 79% this week, 76% last week.' && o.read.includes('Exercises slipped: 72%, was 75%.') && o.week.startsWith(S.thisWeek) && o.closed && o.last === 'cs-week' && opens === 5
      && devon.main === S.assign && JSON.stringify(devon.quiet) === JSON.stringify([S.message]),
      `${o.h}, "${o.lv}"; big "${o.main}"; quieter ${o.quiet.join(', ')}; "${o.done}", "${o.score}"; Canta: ${o.read.join(' | ')}; "${o.week}" closed ${o.closed}, last ${o.last}, opens to ${opens}; Devon (none new): big "${devon.main}", quieter ${devon.quiet.join(', ')}`);
  }

  if (want('cp-takes') || want('cp-tab-back')) {
    await go(CS + '/s/maya', `!!document.querySelector('#cs-tabs')`);
    const tabLabel = await text('#cs-tabs-takes');
    await page.tap('#cs-tabs-takes');
    await page.waitFor(`!!document.querySelector('#cs-takes')`, 5000);
    await tagged('Maya: Takes');
    await fits('Maya: Takes');
    const t = await page.eval(`({ cmp: [...document.querySelectorAll('#cs-compare .cs-compare-row')].map((r) => r.dataset.which + ' ' + r.querySelector('strong').textContent),
      part: document.querySelector('#cs-compare .line').textContent, groups: [...document.querySelectorAll('.cs-take-group h2')].map((h) => h.textContent),
      week: [...document.querySelectorAll('.cs-take-group')][0]?.querySelectorAll('.cs-take').length, order: [...document.querySelectorAll('.cs-take')].map((x) => x.dataset.take),
      fresh: [...document.querySelectorAll('.cs-take[data-heard="0"]')].map((x) => x.dataset.take + ':' + (x.querySelector('.cs-new')?.textContent ?? '')) })`);
    const where = await hashNow();
    if (want('cp-takes')) {
      await page.tap('#cs-compare .cs-compare-row[data-which="first"] .cs-play');
      await page.waitFor(`document.querySelector('#cs-compare .cs-compare-row[data-which="first"] .cs-play').dataset.playing === '1'`, 4000);
      const playing = await text('#cs-compare .cs-compare-row[data-which="first"] .cs-play span');
      await page.tap('#cs-compare .cs-compare-row[data-which="first"] .cs-play');
      await sleep(300);
      const stopped = await page.eval(`document.querySelector('#cs-compare .cs-compare-row[data-which="first"] .cs-play').dataset.playing === '0'`);
      check('cp-takes', tabLabel === fill(S.takesN, { n: 2 }) && JSON.stringify(t.cmp) === JSON.stringify(['first 63%', 'latest 81%']) && t.part === 'Copper Sky: Bridge'
        && JSON.stringify(t.groups) === JSON.stringify([S.weekGroup, S.earlier]) && t.week === 4 && JSON.stringify(t.order) === JSON.stringify(['m1', 'm2', 'm3', 'm4', 'm5', 'm6'])
        && JSON.stringify(t.fresh) === JSON.stringify(['m1:' + S.unheard, 'm2:' + S.unheard]) && playing === S.stop && stopped && where === CS + '/s/maya/takes',
        `tab "${tabLabel}"; first vs latest of "${t.part}": ${t.cmp.join(', ')}; groups ${t.groups.join(', ')} (${t.week} this week); newest first ${t.order.join(',')}; new: ${t.fresh.join(', ')}; Play then "${playing}", stops ${stopped}; address ${where}`);
    }
    if (want('cp-tab-back')) {
      await page.tap('.cs-take[data-take="m3"] .cs-open');
      await page.waitFor(`!!document.querySelector('#cs-take')`, 5000);
      await page.tap('.back');
      await page.waitFor(`!!document.querySelector('#cs-student')`, 5000);
      const back = await page.eval(`document.querySelector('#cs-student').dataset.tab`);
      await page.tap('#cs-tabs-stats');
      await page.waitFor(`!!document.querySelector('#cs-stats')`, 4000);
      await page.goto(URL_APP + '?load=' + ++loads + '#' + (await hashNow()));
      await page.waitFor(`!!document.querySelector('#cs-student')`, 10000);
      const reloaded = await page.eval(`document.querySelector('#cs-student').dataset.tab`);
      check('cp-tab-back', back === 'takes' && reloaded === 'stats', `back from a take: ${back}; after a reload: ${reloaded}`);
    }
  }

  if (want('cp-note')) {
    await go(CS + '/s/maya/take/m1', `!!document.querySelector('#cs-take-note')`);
    await tagged('A take');
    await fits('A take');
    const before = await has('#cs-they-see');
    await typeIn('#cs-take-note', 'My words');
    await page.tap('#cs-take-note-write');
    await sleep(150);
    const draft = await value('#cs-take-note');
    const line = await text('#cs-take-note-written');
    await page.tap('#cs-take-note-undo');
    await sleep(150);
    const undone = await value('#cs-take-note');
    await page.tap('#cs-take-note-write');
    await sleep(100);
    await page.tap('#cs-take-save');
    await sleep(200);
    const saved = await text('#cs-flash');
    const sees = await page.eval(`({ h: document.querySelector('#cs-they-see .ex-label')?.textContent, note: document.querySelector('#cs-they-see .talk-body')?.textContent, reply: document.querySelector('#cs-reply')?.textContent })`);
    await page.waitFor(`!document.querySelector('#cs-flash')`, 5000);
    const reset = await value('#cs-take-note');
    check('cp-note', !before && draft.startsWith('Maya, ') && draft.includes('Copper Sky: Bridge') && line.startsWith(S.writtenBy) && undone === 'My words'
      && saved?.startsWith(S.saved) && sees.h === fill(S.theySee, { name: 'Maya' }) && sees.note === draft && sees.reply === S.reply && reset === '' && !previewWrites().length,
      `no note yet, nothing under it ${!before}; Write it for me: "${draft}" with "${line}"; Undo gives back "${undone}"; Save "${saved}"; ${sees.h}: "${sees.note}" + ${sees.reply}; resets to empty ${reset === ''}`);
  }

  if (want('cp-work')) {
    await go(CS + '/s/maya/work', `!!document.querySelector('#cs-work')`);
    await tagged('Maya: Work');
    await fits('Maya: Work');
    const w = await page.eval(`({ rows: [...document.querySelectorAll('#cs-work .cs-work-row')].map((r) => r.querySelector('.cs-work-name').textContent + ' ' + [...r.querySelectorAll('.cs-day[data-on="1"]')].length),
      more: document.querySelector('#cs-assign-more')?.textContent, past: [...document.querySelectorAll('.cs-past-row')].map((r) => r.textContent),
      only: [...document.querySelectorAll('#cs-work .hint')].map((h) => h.textContent).includes(${JSON.stringify(S.onlyYou)}) })`);
    await typeIn('#cs-private', 'Strong ear, shy on high notes.');
    await page.tap('#cs-private-save');
    await sleep(200);
    const saved = await text('#cs-flash');
    await page.waitFor(`!document.querySelector('#cs-flash')`, 5000);
    const reset = await value('#cs-private');
    check('cp-work', w.rows.length === 5 && w.rows[0] === copy.ex.liptrill.name + ' 3' && w.more === S.assignMore && w.past.length === 5 && w.past[0].startsWith(S.lastWeek) && w.only
      && saved?.startsWith(S.saved) && reset === '',
      `checklist: ${w.rows.join('; ')}; ${w.more}; past: ${w.past.join(' | ')}; private notes say only you ${w.only}; save "${saved}", resets ${reset === ''}`);
  }

  if (want('cp-stats')) {
    await go(CS + '/s/maya/stats', `!!document.querySelector('#cs-chart')`);
    await tagged('Maya: Stats');
    await fits('Maya: Stats');
    const bars = () => page.eval(`[...document.querySelectorAll('#cs-chart .cs-bar-value')].map((b) => b.textContent).join(',')`);
    const score = await bars();
    await page.tap('#cs-chart-by-work');
    await sleep(150);
    const work = await bars();
    await page.tap('#cs-chart-by-days');
    await sleep(150);
    const days = await bars();
    const s = await page.eval(`({ rows: document.querySelectorAll('#cs-table tbody tr').length, head: [...document.querySelectorAll('#cs-table th')].map((h) => h.textContent).join(','),
      range: document.querySelector('#cs-range-gained').textContent, level: document.querySelector('#cs-level-gained').textContent,
      last: [...document.querySelectorAll('#cs-stats > *')].pop().id, earn: document.querySelector('#cs-earn').textContent })`);
    check('cp-stats', score.split(',').length === 6 && score.endsWith('79%') && work !== score && work.endsWith('60%') && days === '3,3,4,6,5,4' && s.rows === 6
      && s.head === `${S.week},${S.cats.warm},${S.cats.ex},${S.cats.lesson}` && s.range.includes('F3 to C5') && s.range.includes('E3 to E5') && s.level === fill(S.levelGained, { from: 4, now: 6 }) && s.last === 'cs-earn',
      `score ${score}; work done ${work}; practice days ${days}; table ${s.rows} weeks (${s.head}); "${s.range}"; "${s.level}"; last on the page: ${s.last} "${s.earn}"`);
  }

  if (want('cp-assign')) {
    await go(CS + '/s/maya/assign', `!!document.querySelector('#cs-assign-by')`);
    await tagged('Assign');
    await fits('Assign');
    const sides = await texts('#cs-assign-by .seg-btn');
    const pick = async (side, n) => {
      await page.tap('#cs-assign-by-' + side);
      await sleep(100);
      await page.tap('.cs-group .cs-group-open');
      await sleep(100);
      const items = await page.eval(`[...document.querySelectorAll('.cs-pick')].map((b) => b.dataset.item)`);
      for (const i of items.slice(0, n)) await page.tap(`.cs-pick[data-item="${i}"]`);
      return items.slice(0, n);
    };
    const warmGroups = await page.eval(`[...document.querySelectorAll('.cs-group')].map((g) => g.querySelector('span').textContent)`);
    const p1 = await pick('warm', 2);
    const p2 = await pick('ex', 1);
    const lessonGroups = await page.eval(`[...document.querySelectorAll('#cs-assign-by-lesson')].length`);
    const p3 = await pick('lesson', 1);
    const p4 = await pick('part', 1);
    const count = await text('#cs-picked');
    /* untick one and tick it back: the count follows */
    await page.tap(`.cs-pick[data-item="${p4[0]}"]`);
    const less = await text('#cs-picked');
    await page.tap(`.cs-pick[data-item="${p4[0]}"]`);
    await page.tap('#cs-review');
    await page.waitFor(`!!document.querySelector('.cs-review')`, 4000);
    await tagged('Assign: Review');
    await fits('Assign: Review');
    const listed = await page.eval(`[...document.querySelectorAll('.cs-review-row')].map((r) => r.dataset.item)`);
    const every = await page.eval(`[...document.querySelectorAll('.cs-every')].every((b) => b.getAttribute('aria-pressed') === 'true')`);
    const row1 = `.cs-review-row[data-item="${p1[0]}"]`;
    for (const d of [0, 2, 4]) await page.tap(`${row1} .cs-day-btn[data-day="${d}"]`);
    const days = await page.eval(`({ on: [...document.querySelectorAll('${row1} .cs-day-btn[aria-pressed="true"]')].map((b) => b.getAttribute('aria-label')), every: document.querySelector('${row1} .cs-every').getAttribute('aria-pressed'),
      small: [...document.querySelectorAll('.cs-day-btn')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }).length })`);
    await typeIn('#cs-link', 'https://www.youtube.com/watch?v=abc');
    await page.tap('#cs-assign-note-write');
    await sleep(100);
    const note = await value('#cs-assign-note');
    /* two quick taps on Send: shown once */
    await page.eval(`(() => { const b = document.querySelector('#cs-send'); b.click(); b.click(); })()`);
    await sleep(200);
    const flashes = await page.eval(`document.querySelectorAll('#cs-flash').length`);
    const sent = await text('#cs-flash');
    await page.waitFor(`!document.querySelector('#cs-flash')`, 5000);
    await sleep(100);
    const after = await page.eval(`({ step: document.querySelector('#cs-assign-page').dataset.step, picked: document.querySelector('#cs-picked')?.textContent })`);
    check('cp-assign', JSON.stringify(sides) === JSON.stringify([S.assignBy.warm, S.assignBy.ex, S.assignBy.lesson, S.assignBy.part])
      && JSON.stringify(warmGroups) === JSON.stringify(Object.values(copy.train.warmGroups)) && lessonGroups === 1 && count === fill(S.picked, { n: 5 }) && less === fill(S.picked, { n: 4 })
      && JSON.stringify(listed) === JSON.stringify([...p1, ...p2, ...p3, ...p4]) && every && JSON.stringify(days.on) === JSON.stringify(['Monday', 'Wednesday', 'Friday']) && days.every === 'false' && days.small === 0
      && note.startsWith('Maya, ') && flashes === 1 && sent?.startsWith(fill(S.sent, { name: 'Maya' })) && after.step === 'pick' && after.picked === fill(S.picked, { n: 0 }) && !previewWrites().length,
      `switch ${sides.join(' | ')}; warm-up groups ${warmGroups.join(', ')}; "${count}" (untick: "${less}"); review ${listed.length} items, all Every day ${every}; first set to ${days.on.join(', ')} (${days.small} day buttons under 44); note "${note.slice(0, 40)}…"; two taps: ${flashes} "${sent}"; then back to ${after.step}, "${after.picked}"`);
  }

  if (want('cp-canta-week')) {
    await go(CS + '/s/maya/assign', `!!document.querySelector('#cs-build-canta')`);
    await page.tap('#cs-build-canta');
    await sleep(150);
    const built = await text('#cs-built');
    const n = await text('#cs-picked');
    await page.tap('#cs-assign-by-warm');
    /* the warm-up group holding Canta's pick shows its count */
    const g = await page.eval(`[...document.querySelectorAll('.cs-group')].find((x) => x.querySelector('.hint').textContent)?.dataset.group`);
    await page.tap(`.cs-group[data-group="${g}"] .cs-group-open`);
    const ticked = await page.eval(`[...document.querySelectorAll('.cs-pick[aria-checked="true"]')].map((b) => b.dataset.item)`);
    await page.tap(`.cs-pick[data-item="${ticked[0]}"]`);
    const changed = await text('#cs-picked');
    check('cp-canta-week', built === S.builtCanta && /^[1-9] picked/.test(n) && ticked.length === 1 && changed === fill(S.picked, { n: Number(n[0]) - 1 }),
      `"${built}"; Canta picked "${n}", warm-ups ticked ${ticked.join(', ')}; after unticking one: "${changed}"`);
  }

  if (want('cp-message')) {
    await go(CS + '/s/maya/message', `!!document.querySelector('#cs-text')`);
    await tagged('Message');
    await fits('Message');
    await page.tap('#cs-text-write');
    await sleep(100);
    const draft = await value('#cs-text');
    await page.tap('#cs-msg-send');
    await sleep(200);
    const shown = await text('#cs-just-sent .talk-body');
    const said = await text('#cs-flash');
    await page.waitFor(`!document.querySelector('#cs-just-sent')`, 5000);
    await go(CS, `!!document.querySelector('.cs-row[data-student="luis"] .cs-checkin')`);
    await page.tap('.cs-row[data-student="luis"] .cs-checkin');
    await page.waitFor(`!!document.querySelector('#cs-text')`, 5000);
    const checkIn = await value('#cs-text');
    const to = await text('#cs-message-page h1');
    check('cp-message', draft.startsWith('Maya, ') && shown === draft && said?.startsWith(fill(S.sent, { name: 'Maya' })) && checkIn.startsWith('Hi Luis,') && to === fill(S.messageTo, { name: 'Luis' }) && !previewWrites().length,
      `drafted "${draft.slice(0, 30)}…", shown in the thread ${shown === draft}, "${said}"; Check in on Luis: ${to}, "${checkIn}"`);
  }

  if (want('cp-tag')) {
    /* every coach-side screen, opened here too, so this check stands on its own */
    for (const h of [CS, CS + '/add', CS + '/s/maya', CS + '/s/maya/takes', CS + '/s/maya/work', CS + '/s/maya/stats', CS + '/s/maya/take/m1', CS + '/s/maya/assign', CS + '/s/maya/message']) {
      await go(h, `!!document.querySelector('h1')`);
      await page.waitFor(`!!document.querySelector('#sample-tag')`, 3000);
      await tagged(h);
    }
    check('cp-tag', tagless.length === 0, tagless.length ? 'no tag: ' + tagless.join(', ') : 'every coach-side screen shows "Sample data"');
  }
  if (want('cp-nothing-sent')) check('cp-nothing-sent', previewWrites().length === 0, previewWrites().length ? previewWrites().join(', ') : `nothing written by the preview (other writes seen: ${writes.length ? writes.join(', ') : 'none'})`);

  if (want('cp-fit')) {
    for (const w of [390, 360]) {
      await page.c.send('Emulation.setDeviceMetricsOverride', { width: w, height: 800, deviceScaleFactor: 1, mobile: true });
      for (const h of [CS, CS + '/add', CS + '/s/maya', CS + '/s/maya/takes', CS + '/s/maya/work', CS + '/s/maya/stats', CS + '/s/maya/take/m1', CS + '/s/maya/assign', CS + '/s/maya/message']) {
        await go(h, `!!document.querySelector('#sample-tag')`);
        await fits(h + ' at ' + w);
      }
    }
    check('cp-fit', narrow.length === 0, narrow.length ? 'too wide: ' + narrow.join(', ') : 'every coach-side screen fits at 390 and 360');
  }
  if (want('no-page-errors')) check('no-page-errors', !page.errors.length, page.errors.slice(0, 3).join(' | '));
} catch (e) {
  check('setup', false, e.message);
}
await env.close();
server.close();
const ALL = ['cp-who', 'cp-students', 'cp-add', 'cp-overview', 'cp-takes', 'cp-note', 'cp-work', 'cp-stats', 'cp-assign', 'cp-canta-week', 'cp-message', 'cp-tab-back', 'cp-tag', 'cp-nothing-sent', 'cp-fit', 'no-page-errors'];
const missing = ALL.filter((n) => want(n) && !results.some((r) => r.name === n));
missing.forEach((n) => check(n, false, 'did not run'));
const bad = results.filter((r) => !r.ok);
console.log(bad.length ? `${bad.length} checks FAILED` : `all ${results.length} checks passed`);
process.exit(bad.length ? 1 : 0);
