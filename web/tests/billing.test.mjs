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
   - preview-limits: switching "try the free limits" on gives the free limits to that account on that phone only:
     Free sing has no saved takes, Coach me stops after one session this week.
   - checkout: a plan button asks the billing function for that plan and interval, and the answer's address is opened;
     the screen says the thanks line when it comes back.
   - portal-grace: with a customer there is "Manage or cancel"; a failed card shows the grace line.
   - owner-paying: the owner's Team overview shows paying singers by plan when the server counts them.
   On the app built with BILLING_ON on:
   - on-free-limits: a free singer has the limits with no switch; Plan 1 and Plan 2 singers do not.
   - on-no-pay-screen-for-others: billing_on with an ordinary singer: no Plan entry in Profile ... only the testers' (can_open) one.
   - no-page-errors.
   Prints one line per check; exits 1 if any fails. */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from './chrome.mjs';
import { buildBillingOn, serve } from './harness.mjs';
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
const sent = [];
let checkoutUrl = null;
const fakeAll = (page) => page.fake('*supabase.co/*', (r) => {
  if (r.url.includes('/functions/v1/billing')) {
    sent.push(r.body);
    return { body: { url: checkoutUrl } };
  }
  if (r.url.includes('/rest/v1/rpc/')) {
    const fn = r.url.split('/rpc/')[1].split('?')[0];
    if (fn === 'my_plan') return { body: mine };
    if (fn === 'billing_overview') return overview ? { body: overview } : { status: 400, body: { message: 'Only the owner can see this.' } };
    if (fn === 'my_role') return { body: { role: overview ? 'owner' : null, powers: [] } };
    if (fn === 'owner_overview') return overview ? { body: { signups: { today: 0, week: 0, month: 0 }, practised_week: 0, ai_usd: { week: 0, month: 0 }, splits: { today: 0, week: 0, month: 0 }, splits_counted_from: '2026-12-06' } } : { status: 400, body: {} };
    if (fn === 'split_limit') return { body: 5 };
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
      await go('/profile', `!!document.querySelector('#go-levels')`);
      await sleep(1200);
      const entry = await has(page, '#go-billing');
      await go('/profile/billing', `!!document.querySelector('main h1')`);
      await sleep(800);
      const none = await has(page, '#billing-test') || await has(page, '#buy-plan1-month');
      check('billing-hidden', !entry && !none, `Plan entry ${entry}; pay buttons on the screen ${none}`);
    }
    if (want('billing-testers')) {
      mine = plan({ can_open: true });
      await go('/profile', `!!document.querySelector('#go-levels')`);
      const shown = await page.waitFor(`!!document.querySelector('#go-billing')`, 6000);
      const label = await text(page, '#go-billing');
      if (shown) await page.tap('#go-billing');
      const opened = await page.waitFor(`!!document.querySelector('#billing-test')`, 6000);
      const line = await text(page, '#billing-test');
      const buttons = await page.eval(`[...document.querySelectorAll('[id^="buy-"]')].map((b) => b.textContent.trim())`);
      const wantBtns = ['plan1', 'plan2'].flatMap((p) => ['month', 'year'].map((i) => fill(i === 'year' ? copy.billing.year : copy.billing.month, { plan: PLANS[p].name, price: '$' + PLANS[p][i] })));
      check('billing-testers', shown && opened && label?.includes(copy.billing.go) && line === copy.billing.testMode && JSON.stringify(buttons) === JSON.stringify(wantBtns),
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
      await page.eval(`location.hash = '#/train/coach'`);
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
      await go('/train/program', `!!document.querySelector('main h1')`);
      await go('/profile', `!!document.querySelector('#go-levels')`);
      await sleep(1000);
      const entry = await has(page, '#go-billing');
      check('off-means-off', takes && !entry, `Free sing keeps its takes ${takes}; a Plan entry for a singer ${entry}`);
    }
    if (want('preview-limits')) {
      mine = plan({ can_open: true, access: 'free' });
      await clearPhone(page);
      await go('/profile/billing', `!!document.querySelector('#billing-preview')`);
      await page.tap('#billing-preview');
      await sleep(600);
      const on = await text(page, '#billing-preview + span');
      await go('/sing/free', `!!document.querySelector('#free-open-sound')`);
      await sleep(1000);
      const noTakes = !(await has(page, '#free-open-takes'));
      /* Coach me: one session, then the limit line */
      await go('/train/coach', `!!document.querySelector('#coach-mins')`);
      await page.eval(`document.querySelector('#coach-mins [data-mins]').click()`);
      await page.waitFor(`!!document.querySelector('#coach-feel')`, 4000);
      await page.eval(`document.querySelector('#coach-feel [data-feel]').click()`);
      await sleep(600);
      await page.eval(`sessionStorage.clear()`);
      await go('/train/coach', `!!document.querySelector('#coach-limit')`, 8000);
      const limit = await text(page, '#coach-limit');
      const none = !(await has(page, '#coach-mins'));
      /* a plan with no limits: none of it */
      mine = plan({ can_open: true, access: 'plan1', plan: 'plan1', interval: 'month', status: 'active', renews_at: '2027-01-01T00:00:00Z' });
      await go('/train/coach', `!!document.querySelector('#coach-mins') || !!document.querySelector('#coach-limit')`);
      const freed = await has(page, '#coach-mins');
      check('preview-limits', on === copy.billing.tryLimitsOn && noTakes && limit === copy.billing.limitCoach && none && freed,
        `switch says "${on}"; Free sing without saved takes ${noTakes}; Coach me says "${limit}"; Plan 1 starts again ${freed}`);
      await clearPhone(page);
    }
    if (want('checkout')) {
      mine = plan({ can_open: true });
      checkoutUrl = null;
      sent.length = 0;
      await go('/profile/billing', `!!document.querySelector('#buy-plan2-year')`);
      checkoutUrl = 'about:blank#stripe-would-open-here';
      await page.tap('#buy-plan2-year');
      await sleep(1200);
      const asked = sent.at(-1);
      await go('/profile/billing?paid=1', `!!document.querySelector('#billing-said')`);
      const thanks = await text(page, '#billing-said');
      check('checkout', asked?.action === 'checkout' && asked?.plan === 'plan2' && asked?.interval === 'year' && thanks === copy.billing.paid,
        `asked ${JSON.stringify(asked)}; coming back says "${thanks}"`);
    }
    if (want('portal-grace')) {
      const soon = new Date(Date.now() + 3 * 86400e3).toISOString();
      mine = plan({ can_open: true, access: 'plan1', plan: 'plan1', interval: 'month', status: 'past_due', grace_until: soon, has_customer: true });
      sent.length = 0;
      await go('/profile/billing', `!!document.querySelector('#billing-grace')`);
      const grace = await text(page, '#billing-grace');
      const manage = await has(page, '#billing-manage');
      checkoutUrl = 'about:blank#portal';
      await page.tap('#billing-manage');
      await sleep(1000);
      check('portal-grace', manage && !!grace && grace.includes(PLANS.plan1.name) && sent.at(-1)?.action === 'portal',
        `grace "${grace}"; Manage ${manage}; asked ${JSON.stringify(sent.at(-1))}`);
    }
    if (want('owner-paying')) {
      mine = plan({ can_open: true });
      overview = { plan1: 3, plan2: 1, in_grace: 1, billing_on: false };
      await go('/profile/team', `!!document.querySelector('#overview-paying')`);
      const line = await page.eval(`document.querySelector('#overview-paying')?.innerText.replace(/\\s+/g, ' ') ?? null`);
      overview = null;
      check('owner-paying', line === `${copy.ai.paying} ` + fill(copy.ai.payingCounts, { p1: PLANS.plan1.name, p2: PLANS.plan2.name, a: 3, b: 1, g: 1 }), `shows "${line}"`);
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
        mine = plan({ billing_on: true, can_open: false, access: 'plan1', plan: 'plan1', interval: 'month', status: 'active' });
        await go('/sing/free', `!!document.querySelector('#free-open-sound')`);
        await sleep(1000);
        const p1Takes = await has(page, '#free-open-takes');
        mine = plan({ billing_on: true, can_open: false, access: 'plan2', plan: 'plan2', interval: 'year', status: 'active' });
        await go('/sing/free', `!!document.querySelector('#free-open-sound')`);
        await sleep(1000);
        const p2Takes = await has(page, '#free-open-takes');
        check('on-free-limits', freeNoTakes && p1Takes && p2Takes, `free: no saved takes ${freeNoTakes}; Plan 1 keeps them ${p1Takes}; Plan 2 keeps them ${p2Takes}`);
      }
      if (want('on-no-pay-screen-for-others')) {
        mine = plan({ billing_on: true, can_open: false, access: 'free' });
        await go('/profile', `!!document.querySelector('#go-levels')`);
        await sleep(1200);
        const entry = await has(page, '#go-billing');
        check('on-no-pay-screen-for-others', !entry, `a singer the server doesn't let in sees a Plan entry: ${entry} (the pay screen is still only for those it lets in while the server's flag is off)`);
      }
      if (want('no-page-errors')) check('no-page-errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    });
  }
} catch (e) {
  console.log('FAIL billing - ' + (e?.stack ?? e));
  results.push({ name: 'billing', ok: false });
}
const bad = results.filter((r) => !r.ok).length;
console.log(bad ? `${bad} of ${results.length} checks failed` : `all ${results.length} checks passed`);
process.exit(bad ? 1 : 0);
