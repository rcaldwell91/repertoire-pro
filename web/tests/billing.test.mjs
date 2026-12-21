/* Billing, test mode only (Big build 10, Part 4), on the built app, signed in
   as the test singer (RP_ONLINE=1). The server's own answers (my_plan,
   billing_overview, the billing function) are FAKED here: the database script
   is not applied yet, so what a real server says is not proven by this suite
   (the report says so). What is proven: what the app does with each answer.
   On the app as it ships (BILLING_ON off):
   - billing-hidden: a singer the server says may not open billing sees no Plan entry, no limit; the screen shows nothing.
   - billing-testers: an account the server says may open it sees "Plan (test)" in Profile; the screen says test mode.
   - off-means-off: even when the server says billing is on and the account is free, this app (BILLING_ON off) limits nothing and shows a singer no Plan entry.
   - no-limits-off: with limits not switched on, a "free" answer limits nothing (Free sing keeps its takes, Coach me starts).
   - preview-limits: showing the free plan on this phone gives the free limits to that account on that phone only, and names this week's free set (6 items):
     Free sing has no saved takes, Coach me stops after one session this week.
   - song-list-cap: showing free, two songs fill the list (Add is off); one moved off makes room; put back, full again; both songs kept.
   - trial-start: a tester with no trial starts one (the server's start_trial; no card while TRIAL_NEEDS_CARD is off); the screen says until when.
   - trial-ended: a trial ended with no answer: Home asks pay or free; free tells the server; answered, never asked again; never an ordinary singer.
   - cancel-screen: one screen: pauses 1-3 months, then the discount by days paying, the cancel button in view, cancelling at once.
   - plan-ended: a plan ended with data held: Home says until when, warns in the last week, offers downloads; never a singer billing doesn't reach.
   - data-hidden: while scores aren't kept, Month by month and the takes folders show one line instead of the data.
   - group-page: a tester makes a duo and a code; shares an exercise with the other member, once; sees what was shared with them; no song is offered.
   - sale-ending: a singer with a sale place is told on Home a month before the half price ends, not before.
   - checkout: a plan button asks the billing function for that plan and interval, and the answer's address is opened;
     the screen says the thanks line when it comes back.
   - portal-grace: with a customer there is "Manage or cancel"; a failed card shows the grace line.
   - owner-paying: the owner's Team overview shows paying singers by plan when the server counts them.
   On the app built with billing and the locks both on:
   - locked-visible: a free singer still sees Practice a part; a tap says "On Plan B." with See plans, and stays; on Plan B it opens.
   On the app built with BILLING_ON on:
   - on-free-limits: a free singer has the limits with no switch; Plan A, B and C singers do not.
   - on-no-pay-screen-for-others: billing_on with an ordinary singer: no Plan entry in Profile ... only the testers' (can_open) one.
   - no-page-errors.
   Prints one line per check; exits 1 if any fails. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { buildAllOn, buildBillingOn, serve } from './harness.mjs';
import { copy, fill } from '../src/core/copy.ts';
import { PLANS } from '../src/core/billing.ts';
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
if (process.env.RP_ONLINE !== '1') {
  console.log('FAIL setup: run with RP_ONLINE=1 (it signs in as the test singer)');
  process.exit(1);
}

const plan = (o = {}) => ({ billing_on: false, can_open: false, access: 'free', plan: null, interval: null, status: null, renews_at: null, ends_at: null, grace_until: null, has_customer: false, ...o });
let mine = plan();
let overview = null;
let group = null;
let groupShares = [];
const sent = [];
let checkoutUrl = null;
const fakeAll = (page) => page.fake('*supabase.co/*', (r) => {
  if (r.url.includes('/functions/v1/billing')) {
    sent.push(r.body);
    return { body: { url: checkoutUrl } };
  }
  if (r.url.includes('/rest/v1/rpc/')) {
    const fn = r.url.split('/rpc/')[1].split('?')[0];
    if (fn === 'my_plan' || fn === 'ensure_signup_trial') return { body: mine };
    if (fn === 'billing_overview') return overview ? { body: overview } : { status: 400, body: { message: 'Only the owner can see this.' } };
    if (fn === 'my_role') return { body: { role: overview ? 'owner' : null, powers: [] } };
    if (fn === 'owner_overview') return overview ? { body: { signups: { today: 0, week: 0, month: 0 }, practised_week: 0, ai_usd: { week: 0, month: 0 }, splits: { today: 0, week: 0, month: 0 }, splits_counted_from: '2026-12-06' } } : { status: 400, body: {} };
    if (fn === 'split_limit') return { body: 5 };
    if (fn === 'my_group') return { body: group };
    if (fn === 'make_group') { sent.push({ rpc: 'make_group', body: r.body }); group = { id: 'g1', kind: 'duo', payer: true, size: 2, members: [{ id: 'me', name: 'Me', me: true, payer: true }] }; return { body: group }; }
    if (fn === 'group_code') { sent.push({ rpc: 'group_code' }); return { body: 'AB12CD34' }; }
    if (fn === 'my_shares') return { body: groupShares };
    if (fn === 'share_item') { sent.push({ rpc: 'share_item', body: r.body }); return { body: 's9' }; }
    if (fn === 'leave_group') { sent.push({ rpc: 'leave_group', body: r.body }); return { body: group }; }
    if (fn === 'start_trial') { sent.push({ rpc: 'start_trial' }); mine = { ...mine, trial: { started_at: new Date().toISOString(), ends_at: new Date(Date.now() + 14 * 86400e3).toISOString(), running: true, choice: null } }; return { body: mine }; }
    if (fn === 'trial_choose') { sent.push({ rpc: 'trial_choose', body: r.body }); return { status: 204, body: '' }; }
    if (fn === 'ai_limits') return { body: { enabled: true, daily_calls: 50, daily_plans: 3, burst_per_minute: 6 } };
    return { pass: true };
  }
  return { pass: true };
});

async function session(appDir, fn) {
  const { server, URL_APP } = await serve(REPO, appDir);
  const env = await launch({ mic: process.env.RP_MIC, allowMic: true, online: true });
  const { page } = env;
  let loads = 0;
  const go = async (hash, ready, ms = 15000) => {
    await page.goto(URL_APP + '?load=' + ++loads + '#' + hash);
    return page.waitFor(ready, ms);
  };
  const errors = page.errors;
  try {
    await go('/profile/account', `!!document.querySelector('#email') || !!document.querySelector('#sign-out')`);
    if (await has(page, '#email')) {
      await page.tap('#email');
      await page.type(EMAIL);
      await page.tap('#password');
      await page.type(password(EMAIL));
      await page.tap('#sign-in');
      if (!(await page.waitFor(`!!document.querySelector('#sign-out')`, 15000))) throw new Error('could not sign in');
    }
    await fakeAll(page);
    await fn({ page, go, URL_APP, errors });
  } finally {
    await env.close();
    server.close();
  }
}
const has = (page, sel) => page.eval(`!!document.querySelector(${JSON.stringify(sel)})`);
const text = (page, sel) => page.eval(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? null`);
const clearPhone = (page) => page.eval(`Object.keys(localStorage).filter((k) => /^rp\\.(billing|coach\\.week)/.test(k)).forEach((k) => localStorage.removeItem(k)); sessionStorage.clear()`);

try {
  /* ---------- the app as it ships: BILLING_ON off ---------- */
  await session(APP, async ({ page, go }) => {
    if (want('billing-hidden')) {
      mine = plan({ can_open: false });
      await go('/profile', `!!document.querySelector('#level-card')`);
      await sleep(1200);
      const entry = await has(page, '#go-billing');
      await go('/profile/billing', `!!document.querySelector('main h1')`);
      await sleep(800);
      const none = await has(page, '#billing-test') || await has(page, '#buy-planA-month');
      check('billing-hidden', !entry && !none, `Plan entry ${entry}; pay buttons on the screen ${none}`);
    }
    if (want('billing-testers')) {
      mine = plan({ can_open: true });
      await go('/profile', `!!document.querySelector('#level-card')`);
      const shown = await page.waitFor(`!!document.querySelector('#go-billing')`, 6000);
      const label = await text(page, '#go-billing');
      if (shown) await page.tap('#go-billing');
      const opened = await page.waitFor(`!!document.querySelector('#billing-test')`, 6000);
      const line = await text(page, '#billing-test');
      const buttons = await page.eval(`[...document.querySelectorAll('[id^="buy-"]')].map((b) => b.textContent.trim())`);
      const wantBtns = ['planA', 'planB', 'planC'].flatMap((p) => ['month', 'year'].map((i) => fill(i === 'year' ? copy.billing.year : copy.billing.month, { plan: PLANS[p].name, price: '$' + PLANS[p][i] })));
      check('billing-testers', shown && opened && label?.includes(copy.profile.plan) && line === copy.billing.testMode && JSON.stringify(buttons) === JSON.stringify(wantBtns),
        `entry "${label}"; the screen says "${line}"; buttons ${JSON.stringify(buttons)}`);
    }
    if (want('no-limits-off')) {
      mine = plan({ can_open: true, access: 'free' });
      await clearPhone(page);
      /* the plan is loaded (Profile asks the server), then the screens are reached inside the same visit */
      await go('/profile', `!!document.querySelector('#go-billing')`);
      await page.eval(`location.hash = '#/sing/free'`);
      await page.waitFor(`!!document.querySelector('#free-open-sound')`, 8000);
      await sleep(800);
      const takes = await has(page, '#free-open-takes');
      await page.eval(`location.hash = '#/home/session'`);
      await page.waitFor(`!!document.querySelector('#coach-mins') || !!document.querySelector('#coach-limit')`, 8000);
      const choices = await has(page, '#coach-mins');
      check('no-limits-off', takes && choices, `Free sing keeps its takes button ${takes}; Coach me offers its times ${choices}`);
    }
    if (want('off-means-off')) {
      /* the server says billing is on and the account is free, but this app has BILLING_ON off: no limit, no pay screen for a singer */
      mine = plan({ billing_on: true, can_open: false, access: 'free' });
      await clearPhone(page);
      await go('/sing/free', `!!document.querySelector('#free-open-sound')`);
      await sleep(1200);
      const takes = await has(page, '#free-open-takes');
      await go('/profile/program', `!!document.querySelector('main h1')`);
      await go('/profile', `!!document.querySelector('#level-card')`);
      await sleep(1000);
      const entry = await has(page, '#go-billing');
      check('off-means-off', takes && !entry, `Free sing keeps its takes ${takes}; a Plan entry for a singer ${entry}`);
    }
    if (want('preview-limits')) {
      mine = plan({ can_open: true, access: 'free' });
      await clearPhone(page);
      await go('/profile/billing', `!!document.querySelector('#preview-free')`);
      await page.tap('#preview-free');
      await sleep(600);
      const on = await text(page, '#billing-preview-on');
      const list = await text(page, '#billing-limits');
      const week = await text(page, '#billing-week');
      await go('/sing/free', `!!document.querySelector('#free-open-sound')`);
      await sleep(1000);
      const noTakes = !(await has(page, '#free-open-takes'));
      /* Coach me: one session, then the limit line */
      await go('/home/session', `!!document.querySelector('#coach-mins')`);
      await page.eval(`document.querySelector('#coach-mins [data-mins]').click()`);
      await page.waitFor(`!!document.querySelector('#coach-feel')`, 4000);
      await page.eval(`document.querySelector('#coach-feel [data-feel]').click()`);
      await sleep(600);
      /* that session over (Build 14: a session is kept on the phone for its day, so it is cleared there too) */
      await page.eval(`(() => { sessionStorage.clear(); Object.keys(localStorage).filter((k) => k.startsWith('rp.coach.now')).forEach((k) => localStorage.removeItem(k)); })()`);
      await go('/home/session', `!!document.querySelector('#coach-limit')`, 8000);
      const limit = await text(page, '#coach-limit');
      const none = !(await has(page, '#coach-mins'));
      /* a plan with no limits: none of it (Plan A has Coach me every day) */
      await go('/profile/billing', `!!document.querySelector('#preview-planA')`);
      await page.tap('#preview-planA');
      await sleep(600);
      await go('/home/session', `!!document.querySelector('#coach-mins') || !!document.querySelector('#coach-limit')`);
      const freed = await has(page, '#coach-mins');
      check('preview-limits', on === fill(copy.billing.previewOn, { plan: copy.billing.previewFree }) && !!list && list.includes(fill(copy.billing.sumAi, { n: 2 })) && !!week && week.startsWith(copy.billing.thisWeek.split('{')[0]) && week.split(',').length === 6 && noTakes && limit === copy.billing.limitCoach + ' ' + fill(copy.billing.planPrice, { plan: PLANS.planA.name, price: PLANS.planA.month.toFixed(2) }) /* the plan and price on the line (Build 16) */ && none && freed,
        `switch says "${on}"; this week "${week}"; the list says "${list}"; Free sing without saved takes ${noTakes}; Coach me says "${limit}"; Plan A starts again ${freed}`);
      await page.eval(`localStorage.removeItem('rp.billing.preview')`);
      await clearPhone(page);
    }
    if (want('song-list-cap')) {
      /* free shown on this phone: a list of 2 is full; moving one off makes room, putting it back fills it again (nothing is split) */
      mine = plan({ can_open: true, access: 'free' });
      await go('/profile/billing', `!!document.querySelector('#preview-free')`);
      await page.tap('#preview-free');
      await sleep(400);
      await page.eval(`(async () => { const q = indexedDB.open('repertoire-app'); const d = await new Promise((ok) => (q.onsuccess = () => ok(q.result)));
        await new Promise((ok) => { const t = d.transaction('songs', 'readwrite'); const st = t.objectStore('songs');
          for (const id of ['cap-1', 'cap-2']) st.put({ id, title: 'Cap ' + id, created: Date.now(), fileName: 'x.mp3', file: new Blob(['x']), state: 'new' });
          t.oncomplete = ok; }); d.close(); })()`);
      await go('/sing/learn', `!!document.querySelector('#add-song')`);
      await page.waitFor(`!!document.querySelector('[data-song="cap-2"]')`, 6000);
      const fullBefore = await page.eval(`document.querySelector('#add-song').disabled`) && await has(page, '#song-list-full');
      /* Build 22: Move a song off the list is in the list's Options */
      await page.tap('#songs-options');
      await page.waitFor(`!!document.querySelector('#songs-sheet [data-act="off"]')`, 3000);
      await page.tap('#songs-sheet [data-act="off"]');
      await page.waitFor(`!!document.querySelector('#songs-sheet [data-pick="cap-1"]')`, 3000);
      await page.tap('#songs-sheet [data-pick="cap-1"]');
      await page.waitFor(`!document.querySelector('[data-song="cap-1"]')`, 4000);
      const room = !(await page.eval(`document.querySelector('#add-song').disabled`));
      await page.eval(`document.querySelector('#songs-off-list').open = true`);
      await page.tap('#put-back-cap-1');
      await page.waitFor(`!!document.querySelector('[data-song="cap-1"]')`, 4000);
      const fullAgain = await page.eval(`document.querySelector('#add-song').disabled`);
      const kept = await page.eval(`(async () => { const q = indexedDB.open('repertoire-app'); const d = await new Promise((ok) => (q.onsuccess = () => ok(q.result)));
        const all = await new Promise((ok) => { const r = d.transaction('songs').objectStore('songs').getAll(); r.onsuccess = () => ok(r.result); });
        d.close(); return all.filter((x) => x.id.startsWith('cap-')).map((x) => x.id + ':' + x.state).join(' '); })()`);
      check('song-list-cap', fullBefore && room && fullAgain && kept === 'cap-1:new cap-2:new',
        `2 songs fill the free list ${fullBefore}; one moved off makes room ${room}; put back fills it again ${fullAgain}; both kept, not split: ${kept}`);
      await page.eval(`(async () => { const q = indexedDB.open('repertoire-app'); const d = await new Promise((ok) => (q.onsuccess = () => ok(q.result)));
        await new Promise((ok) => { const t = d.transaction('songs', 'readwrite'); t.objectStore('songs').delete('cap-1'); t.objectStore('songs').delete('cap-2'); t.oncomplete = ok; }); d.close(); })()`);
      await page.eval(`localStorage.removeItem('rp.billing.preview')`);
    }
    if (want('trial-start')) {
      /* no trial yet: the tester's button asks the server to start one (no card while TRIAL_NEEDS_CARD is off); then it says until when */
      mine = plan({ can_open: true, trial: null });
      sent.length = 0;
      await go('/profile/billing', `!!document.querySelector('#billing-trial-start')`);
      await page.tap('#billing-trial-start');
      const shown = await page.waitFor(`!!document.querySelector('#billing-trial')`, 6000);
      const line = await text(page, '#billing-trial');
      check('trial-start', shown && sent.some((x) => x.rpc === 'start_trial') && !!line && line.startsWith(copy.billing.trialOn.split('{')[0]),
        `asked ${JSON.stringify(sent)}; the screen says "${line}"`);
    }
    if (want('trial-ended')) {
      /* a trial that ended with no answer: Home asks once, pay or free; free tells the server; no card, nothing charged */
      mine = plan({ can_open: true, access: 'free', trial: { started_at: '2026-11-01T00:00:00Z', ends_at: '2026-11-15T00:00:00Z', running: false, choice: null } });
      sent.length = 0;
      await go('/home', `!!document.querySelector('#trial-ended')`);
      const asked = await text(page, '#trial-ended .line');
      await page.tap('#trial-free');
      await sleep(800);
      const told = sent.find((x) => x.rpc === 'trial_choose');
      /* answered: not asked again; an ordinary singer (not let in while billing is off) is never asked */
      mine = plan({ can_open: true, access: 'free', trial: { started_at: '2026-11-01T00:00:00Z', ends_at: '2026-11-15T00:00:00Z', running: false, choice: 'free' } });
      await go('/home', `!!document.querySelector('main h1')`);
      await sleep(800);
      const again = await has(page, '#trial-ended');
      mine = plan({ can_open: false, access: 'free', trial: { started_at: '2026-11-01T00:00:00Z', ends_at: '2026-11-15T00:00:00Z', running: false, choice: null } });
      await go('/home', `!!document.querySelector('main h1')`);
      await sleep(800);
      const other = await has(page, '#trial-ended');
      check('trial-ended', asked === copy.billing.trialEnded && JSON.stringify(told?.body ?? '').includes('free') && !again && !other,
        `Home says "${asked}"; Stay on free told the server ${JSON.stringify(told)}; asked again ${again}; asked an ordinary singer ${other}`);
    }
    if (want('cancel-screen')) {
      /* Build 13: one screen; a pause first (1, 2, 3 months), then the discount (100 days paying: the 60-day row), and the
         cancel button always on it, in view without scrolling, cancelling at once with no second screen */
      mine = plan({ can_open: true, access: 'planA', plan: 'planA', interval: 'month', status: 'active', renews_at: '2027-01-11T00:00:00Z', has_customer: true,
        paying_since: new Date(Date.now() - 100 * 86400e3).toISOString() });
      checkoutUrl = null;
      sent.length = 0;
      await go('/profile/billing', `!!document.querySelector('#go-cancel')`);
      await page.tap('#go-cancel');
      const opened = await page.waitFor(`!!document.querySelector('#cancel-now')`, 6000);
      const pauses = await page.eval(`[...document.querySelectorAll('[id^="pause-"]')].map((b) => b.id).join(',')`);
      const keep = await text(page, '#cancel-keep');
      const inView = await page.eval(`(() => { const r = document.querySelector('#cancel-now').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.height >= 44; })()`);
      await page.tap('#pause-2');
      await sleep(800);
      const paused = sent.at(-1);
      await page.tap('#cancel-now');
      await sleep(800);
      const cancelled = sent.at(-1);
      const confirm = await has(page, '[role="dialog"]');
      check('cancel-screen', opened && pauses === 'pause-1,pause-2,pause-3' && keep === fill(copy.billing.keepOffer, { pct: 20, n: 3 }) && inView
        && paused?.action === 'pause' && paused?.months === 2 && cancelled?.action === 'cancel' && !confirm,
        `pauses ${pauses}; offer "${keep}"; cancel in view and 44 tall ${inView}; asked ${JSON.stringify(paused)} then ${JSON.stringify(cancelled)}; a second "are you sure" ${confirm}`);
    }
    if (want('plan-ended')) {
      /* Build 13: a plan that ended, data held: Home says until when, warns in the last week, offers the downloads and a plan */
      mine = plan({ can_open: true, access: 'free', data: { state: 'hidden', delete_on: new Date(Date.now() + 5 * 86400e3).toISOString(), warn: true } });
      await go('/home', `!!document.querySelector('#plan-ended')`, 8000);
      /* Build 21: in the last week the warning alone says the day (one situation, one message) */
      const kept = await text(page, '#plan-ended-warn');
      const warn = !(await has(page, '#plan-ended-kept'));
      const buttons = (await has(page, '#plan-ended-records')) && (await has(page, '#plan-ended-takes')) && (await has(page, '#plan-ended-pick'));
      mine = plan({ can_open: false, access: 'free', data: { state: 'hidden', delete_on: new Date(Date.now() + 5 * 86400e3).toISOString(), warn: true } });
      await go('/home', `!!document.querySelector('main h1')`);
      await sleep(800);
      const other = await has(page, '#plan-ended');
      check('plan-ended', !!kept && kept.startsWith(copy.billing.endedWarn.split('{')[0]) && warn && buttons && !other,
        `says "${kept}"; warning ${warn}; download and pick buttons ${buttons}; shown to a singer billing doesn't reach ${other}`);
    }
    if (want('plan-ended-stop')) {
      /* Build 13 (Part 5): saving every take shows real progress and can be stopped at any moment */
      mine = plan({ can_open: true, access: 'free', data: { state: 'hidden', delete_on: new Date(Date.now() + 5 * 86400e3).toISOString(), warn: false } });
      await page.eval(`(async () => {
        const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
        await new Promise((ok) => { const t = db.transaction('takes', 'readwrite');
          for (let i = 0; i < 6; i++) t.objectStore('takes').put({ id: 'dl-' + i, songId: 'free', songTitle: 'Take ' + i, created: Date.now() - i, audio: new Blob([new Uint8Array(64)], { type: 'audio/wav' }),
            seconds: 1, songAt: 0, line: { t: new Float32Array(0), m: new Float32Array(0) }, anyOctave: false, rightPct: null, sendTo: [], sent: [], free: true,
            /* the signed-in singer's own (Build 14: a take with no owner is hidden while anyone is signed in) */
            owner: (() => { const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token')); return k ? JSON.parse(localStorage.getItem(k)).user.id : undefined; })() });
          t.oncomplete = ok; });
        db.close(); })()`);
      await go('/home', `!!document.querySelector('#plan-ended-takes')`, 8000);
      await page.tap('#plan-ended-takes');
      const shown = await page.waitFor(`!!document.querySelector('#plan-ended-progress') && !!document.querySelector('#plan-ended-stop')`, 4000);
      await sleep(500);
      if (shown) await page.tap('#plan-ended-stop');
      const done = await page.waitFor(`!!document.querySelector('#plan-ended-said')`, 6000);
      const said = await text(page, '#plan-ended-said');
      const n = Number(/\d+/.exec(said ?? '')?.[0] ?? -1);
      await page.eval(`(async () => {
        const db = await new Promise((ok, no) => { const q = indexedDB.open('repertoire-app'); q.onsuccess = () => ok(q.result); q.onerror = no; });
        await new Promise((ok) => { const t = db.transaction('takes', 'readwrite'); for (let i = 0; i < 6; i++) t.objectStore('takes').delete('dl-' + i); t.oncomplete = ok; });
        db.close(); })()`);
      check('plan-ended-stop', shown && done && n >= 0 && n < 6, `progress and Stop shown ${shown}; after Stop: "${said}"`);
    }
    if (want('data-hidden')) {
      /* Build 13: while scores aren't kept, the month and week pages and the takes folders show one line, not the data */
      mine = plan({ can_open: true, access: 'free' });
      await go('/profile/billing', `!!document.querySelector('#preview-free')`);
      await page.tap('#preview-free');
      await sleep(400);
      await go('/profile/progress', `!!document.querySelector('#months')`);
      await page.waitFor(`!!document.querySelector('#not-kept')`, 8000);
      const months = (await has(page, '#not-kept')) && !(await has(page, '#months .month-row, #months [data-month]'));
      await go('/library/takes', `!!document.querySelector('main h1')`);
      await sleep(600);
      const takes = (await has(page, '#not-kept')) && !(await has(page, '#folder-learn'));
      await page.tap('#preview-off').catch(() => undefined);
      await go('/profile/billing', `!!document.querySelector('#preview-off')`);
      await page.tap('#preview-off');
      await sleep(400);
      await go('/library/takes', `!!document.querySelector('#folder-learn')`);
      const back = await has(page, '#folder-learn');
      check('data-hidden', months && takes && back, `months hidden ${months}; takes hidden ${takes}; back when not limited ${back}`);
      await page.eval(`localStorage.removeItem('rp.billing.preview')`);
    }
    if (want('group-page')) {
      /* Build 13: a tester makes a duo, makes a code for the other singer; with a member there, shares an exercise
         (one item, one person, this once); what was shared with them is listed; a song is never offered to share */
      mine = plan({ can_open: true });
      group = null;
      groupShares = [];
      sent.length = 0;
      await go('/profile/settings', `!!document.querySelector('#go-group')`);
      await page.tap('#go-group');
      await page.waitFor(`!!document.querySelector('#make-duo')`, 6000);
      await page.tap('#make-duo');
      await page.waitFor(`!!document.querySelector('#group-card')`, 6000);
      await page.tap('#group-make-code');
      await page.waitFor(`!!document.querySelector('#group-made-code')`, 4000);
      const code = await text(page, '#group-made-code');
      group = { id: 'g1', kind: 'duo', payer: true, size: 2, members: [{ id: 'me', name: 'Me', me: true, payer: true }, { id: 'p2', name: 'Partner', me: false, payer: false }] };
      groupShares = [{ id: 's1', kind: 'exercise', ref: 'hiss', title: 'Hiss', made_at: new Date().toISOString(), seen: false, from: 'Partner', mine: false }];
      await go('/profile/group', `!!document.querySelector('#share-ex-go')`);
      await page.eval(`(() => { const s = document.querySelector('#share-ex'); s.value = 'mum'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
      await sleep(200);
      await page.tap('#share-ex-go');
      await sleep(800);
      const asked = sent.find((x) => x.rpc === 'share_item')?.body;
      const received = await page.eval(`document.querySelectorAll('[data-share][data-kind="exercise"]').length`);
      const kinds = await page.eval(`[...document.querySelectorAll('#group-share select')].map((s) => s.id).join(',')`);
      check('group-page', sent.some((x) => x.rpc === 'make_group') && !!code && code.includes('AB12CD34') && asked?.p_kind === 'exercise' && asked?.p_to === 'p2' && asked?.p_ref === 'mum'
        && received === 1 && !/song/.test(kinds),
        `made a duo; code line "${code}"; shared ${JSON.stringify(asked)}; received listed ${received}; pickers ${kinds}`);
      group = null;
    }
    if (want('group-asks')) {
      /* Build 13 (Part 5): leaving, ending a group or removing someone asks first */
      group = { id: 'g1', kind: 'duo', payer: true, size: 2, members: [{ id: 'me', name: 'Me', me: true, payer: true }, { id: 'p2', name: 'Partner', me: false, payer: false }] };
      await go('/profile/group', `!!document.querySelector('#group-leave')`);
      const n0 = sent.filter((x) => x.rpc === 'leave_group').length;
      await page.tap('#group-leave');
      await sleep(300);
      const asked = await has(page, '#group-leave-sure');
      const none = sent.filter((x) => x.rpc === 'leave_group').length === n0;
      /* each tap only if its button is there, so a broken build fails this check rather than stopping the run */
      const tapIf = async (sel) => { if (await has(page, sel)) await page.tap(sel); };
      await tapIf('#group-leave-keep');
      await sleep(300);
      const kept = (await has(page, '#group-leave')) && sent.filter((x) => x.rpc === 'leave_group').length === n0;
      await tapIf('#remove-p2');
      await sleep(300);
      const asked2 = (await has(page, '#remove-sure-p2')) && sent.filter((x) => x.rpc === 'leave_group').length === n0;
      await tapIf('#remove-yes-p2');
      await sleep(800);
      const removed = sent.filter((x) => x.rpc === 'leave_group').length === n0 + 1;
      check('group-asks', asked && none && kept && asked2 && removed, `asked first ${asked}, nothing sent ${none}; Keep kept it ${kept}; removing asks ${asked2}; Yes sends ${removed}`);
      group = null;
    }
    if (want('sale-ending')) {
      /* Build 13: a singer with a sale place is told on Home a month before their half price ends */
      mine = plan({ can_open: true, access: 'planA', plan: 'planA', status: 'active', sale: { n: 12, ends_at: new Date(Date.now() + 20 * 86400e3).toISOString(), tell: true } });
      await go('/home', `!!document.querySelector('#sale-ending')`, 8000);
      const line = await text(page, '#sale-ending');
      mine = plan({ can_open: true, access: 'planA', plan: 'planA', status: 'active', sale: { n: 12, ends_at: new Date(Date.now() + 200 * 86400e3).toISOString(), tell: false } });
      await go('/home', `!!document.querySelector('main h1')`);
      await sleep(800);
      const early = await has(page, '#sale-ending');
      check('sale-ending', !!line && line.startsWith(copy.billing.saleEnds.split('{')[0]) && !early, `says "${line}"; told too early ${early}`);
    }
    if (want('checkout')) {
      mine = plan({ can_open: true });
      checkoutUrl = null;
      sent.length = 0;
      await go('/profile/billing', `!!document.querySelector('#buy-planC-year')`);
      checkoutUrl = 'about:blank#stripe-would-open-here';
      await page.tap('#buy-planC-year');
      await sleep(1200);
      const asked = sent.at(-1);
      await go('/profile/billing?paid=1', `!!document.querySelector('#billing-said')`);
      const thanks = await text(page, '#billing-said');
      check('checkout', asked?.action === 'checkout' && asked?.plan === 'planC' && asked?.interval === 'year' && thanks === copy.billing.paid,
        `asked ${JSON.stringify(asked)}; coming back says "${thanks}"`);
    }
    if (want('portal-grace') || want('plan-yours')) {
      const soon = new Date(Date.now() + 3 * 86400e3).toISOString();
      mine = plan({ can_open: true, access: 'planA', plan: 'planA', interval: 'month', status: 'past_due', grace_until: soon, has_customer: true });
      sent.length = 0;
      await go('/profile/billing', `!!document.querySelector('#billing-grace')`);
      const grace = await text(page, '#billing-grace');
      const manage = await has(page, '#billing-manage');
      /* Build 21: the plan you're on is marked "Your plan", never offered as a purchase; the other interval still is */
      const mineRow = await page.eval(`(() => { const e = document.querySelector('#buy-planA-month'); return e ? e.tagName + '|' + e.textContent : ''; })()`);
      const other = await page.eval(`document.querySelector('#buy-planA-year')?.tagName || ''`);
      check('plan-yours', mineRow.startsWith('P|') && mineRow.includes(copy.billing.yours) && other === 'BUTTON', `current row ${mineRow}; the yearly one is a ${other}`);
      checkoutUrl = 'about:blank#portal';
      await page.tap('#billing-manage');
      await sleep(1000);
      check('portal-grace', manage && !!grace && grace.includes(PLANS.planA.name) && sent.at(-1)?.action === 'portal',
        `grace "${grace}"; Manage ${manage}; asked ${JSON.stringify(sent.at(-1))}`);
    }
    if (want('owner-paying')) {
      mine = plan({ can_open: true });
      overview = { planA: 3, planB: 2, planC: 1, in_grace: 1, billing_on: false };
      await go('/profile/team', `!!document.querySelector('#overview-paying')`);
      const line = await page.eval(`document.querySelector('#overview-paying')?.innerText.replace(/\\s+/g, ' ') ?? null`);
      overview = null;
      check('owner-paying', line === `${copy.ai.paying} ` + fill(copy.ai.payingCounts, { p1: PLANS.planA.name, p2: PLANS.planB.name, p3: PLANS.planC.name, a: 3, b: 2, c: 1, g: 1 }), `shows "${line}"`);
    }
  });

  /* ---------- the app built with BILLING_ON on ---------- */
  if (want('on-free-limits') || want('on-no-pay-screen-for-others') || want('no-page-errors')) {
    const ON = buildBillingOn();
    await session(ON, async ({ page, go, errors }) => {
      if (want('on-free-limits')) {
        mine = plan({ billing_on: true, can_open: false, access: 'free' });
        await clearPhone(page);
        await go('/sing/free', `!!document.querySelector('#free-open-sound')`);
        await sleep(1000);
        const freeNoTakes = !(await has(page, '#free-open-takes')) && !(await has(page, '#free-keep'));
        mine = plan({ billing_on: true, can_open: false, access: 'planA', plan: 'planA', interval: 'month', status: 'active' });
        await go('/sing/free', `!!document.querySelector('#free-open-sound')`);
        await sleep(1000);
        const aTakes = await has(page, '#free-open-takes');
        mine = plan({ billing_on: true, can_open: false, access: 'planC', plan: 'planC', interval: 'year', status: 'active' });
        await go('/sing/free', `!!document.querySelector('#free-open-sound')`);
        await sleep(1000);
        const cTakes = await has(page, '#free-open-takes');
        check('on-free-limits', freeNoTakes && aTakes && cTakes, `free: no saved takes ${freeNoTakes}; Plan A keeps them ${aTakes}; Plan C keeps them ${cTakes}`);
      }
      if (want('on-no-pay-screen-for-others')) {
        mine = plan({ billing_on: true, can_open: false, access: 'free' });
        await go('/profile', `!!document.querySelector('#level-card')`);
        await sleep(1200);
        const entry = await has(page, '#go-billing');
        check('on-no-pay-screen-for-others', !entry, `a singer the server doesn't let in sees a Plan entry: ${entry} (the pay screen is still only for those it lets in while the server's flag is off)`);
      }
      if (want('no-page-errors')) check('no-page-errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    });
  }
  /* ---------- billing and the locks both on (Build 13): locked things stay visible and say which plan has them ---------- */
  if (want('locked-visible')) {
    const ALL = buildAllOn();
    await session(ALL, async ({ page, go }) => {
      mine = plan({ billing_on: true, can_open: false, access: 'free' });
      await go('/sing', `!!document.querySelector('#door-part')`);
      await sleep(800);
      const shown = await has(page, '#door-part');
      const lock = await has(page, '#door-part .lock-price');
      await page.tap('#door-part');
      await page.waitFor(`!!document.querySelector('#part-locked')`, 4000);
      const line = await text(page, '#part-locked');
      const plans = await has(page, '#part-locked-plans');
      const stayed = await page.eval(`location.hash`);
      mine = plan({ billing_on: true, can_open: false, access: 'planB', plan: 'planB', status: 'active' });
      await go('/sing', `!!document.querySelector('#door-part')`);
      await sleep(800);
      const lockB = await has(page, '#door-part .lock-price');
      await page.tap('#door-part');
      await sleep(800);
      const opened = await page.eval(`location.hash`);
      check('locked-visible', shown && lock && !lockB && !!line && line.startsWith(fill(copy.billing.lockedOn, { plan: fill(copy.billing.planPrice, { plan: PLANS.planB.name, price: PLANS.planB.month.toFixed(2) }) })) && plans && /#\/sing$/.test(stayed) && /\/sing\/part/.test(opened),
        `the door shows ${shown}, with a lock ${lock} (none on Plan B ${!lockB}); tapping says "${line}", plans offered ${plans}, stays on ${stayed}; on Plan B it opens ${opened}`);
    });
  }
} catch (e) {
  console.log('FAIL billing - ' + (e?.stack ?? e));
  results.push({ name: 'billing', ok: false });
}
const bad = results.filter((r) => !r.ok).length;
console.log(bad ? `${bad} of ${results.length} checks failed` : `all ${results.length} checks passed`);
process.exit(bad ? 1 : 0);
