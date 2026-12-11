import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  accessOf, accessWithTrial, afterTrial, BILLING_ON, cancelOffers, CANCEL_DISCOUNTS, checkOffered, dataState, deleteOn, fromPriceKey, gives, GRACE_DAYS, graceEnd, groupPrice,
  KEEP_DAYS, levelReachable, mayStartTrial, newSongsLeft, OFFER, PAUSE_MONTHS, PLAN_IDS, planWith, PLANS, priceCents, priceKey, saleEnds, saleOpen, SALE_FIRST, SALE_MONTHS, SALE_OFF,
  salePrice, saleTellFrom, savedTakeHasRoom, SONG_PACKS, songListHasRoom, TRIAL_AT_SIGNUP, TRIAL_DAYS, TRIAL_NEEDS_CARD, TRIAL_PLAN, TRIAL_SPLITS, trialEnd, warningDue, weekKey,
  lockedBy, offerShown, type Subscription,
} from './billing';
import { capFor } from '../../supabase/functions/ai/logic';
import { applyCouponBody, cancelBody, checkoutBody, form, keepCouponBody, keepCouponId, packBodies, pauseBody, pauseEnd, portalConfigBody, priceBodies, resumeBody, saleCouponBody, trialCardBody, WEBHOOK_EVENTS, webhookBody } from '../../supabase/functions/billing/logic';
import { change, signatureOk, testKey, type StripeEvent } from '../../supabase/functions/stripe-webhook/logic';

const DAY = 86400e3;
const T0 = Date.UTC(2026, 11, 9, 12);
const sub = (o: Partial<Subscription>): Subscription => ({ plan: 'planA', interval: 'month', status: 'active', periodEnd: T0 + 10 * DAY, graceUntil: null, cancelsAtEnd: false, ...o });
const sql = (f: string) => readFileSync(new URL('../../scripts/db/' + f, import.meta.url), 'utf8');

describe('the money plan (Robert, 9 Dec, Big build 12): test mode only, switched off', () => {
  it('BILLING_ON is one setting, switched off in the shipped app, and so is the server\'s copy', () => {
    expect(BILLING_ON).toBe(false);
    expect(sql('2026-12-09-billing.sql')).toMatch(/billing_on boolean not null default false/);
  });

  it("three paid plans at Robert's prices, named Plan A, Plan B, Plan C (names are placeholders), all in the one settings file", () => {
    expect(PLAN_IDS).toEqual(['planA', 'planB', 'planC']);
    expect(PLANS.planA).toEqual({ name: 'Plan A', month: 9.99, year: 59.99 });
    expect(PLANS.planB).toEqual({ name: 'Plan B', month: 19.99, year: 119.99 });
    expect(PLANS.planC).toEqual({ name: 'Plan C', month: 29.99, year: 179.99 });
    const file = readFileSync(new URL('./billing.ts', import.meta.url), 'utf8');
    expect((file.match(/placeholder, Robert to decide/g) ?? []).length).toBeGreaterThanOrEqual(5);
    for (const f of ['../data/billing.ts', '../screens/Billing.tsx']) {
      const text = (() => { try { return readFileSync(new URL(f, import.meta.url), 'utf8'); } catch { return ''; } })();
      expect(text).not.toMatch(/\$\s?\d|unit_amount|GRACE_DAYS\s*=|TRIAL_DAYS\s*=/);
    }
  });

  it('what each plan gives is Robert\'s list', () => {
    const f = gives('free'), a = gives('planA'), b = gives('planB'), c = gives('planC');
    expect([f.aiMessagesPerDay, a.aiMessagesPerDay, b.aiMessagesPerDay, c.aiMessagesPerDay]).toEqual([2, 20, 50, 50]);
    expect([f.planChangesPerDay, a.planChangesPerDay, b.planChangesPerDay, c.planChangesPerDay]).toEqual([0, 1, 3, 5]);
    expect([f.songsOnList, a.songsOnList, b.songsOnList, c.songsOnList]).toEqual([2, 5, 10, 25]);
    expect([f.newSongsPerMonth, a.newSongsPerMonth, b.newSongsPerMonth, c.newSongsPerMonth]).toEqual([2, 5, 10, 25]);
    expect([f.savedTakes, a.savedTakes, b.savedTakes, c.savedTakes]).toEqual([0, 25, 50, null]);
    expect([f.remembers, a.remembers, b.remembers, c.remembers]).toEqual([false, true, true, true]);
    expect([f.coachMeEveryDay, a.coachMeEveryDay, b.coachMeEveryDay, c.coachMeEveryDay]).toEqual([false, true, true, true]);
    expect(f.coachMePerWeek).toBe(1);
    expect([f.programDays, a.programDays]).toEqual([3, null]);
    expect([f.presetPrograms, a.presetPrograms]).toEqual([false, true]);
    expect([f.aiPlan, a.aiPlan]).toEqual([false, true]);
    expect([f.practicePart, a.practicePart, b.practicePart, c.practicePart]).toEqual([false, false, true, true]);
    expect([f.performancePrep, b.performancePrep, c.performancePrep]).toEqual([false, false, true]);
    expect([f.singOver, a.singOver, b.singOver, c.singOver]).toEqual([false, true, true, true]);
    expect([f.levelWay, a.levelWay, b.levelWay, c.levelWay]).toEqual(['placed', 'checks-capped', 'checks', 'open']);
    expect(f.alwaysOpen).toBe(true);
  });

  it('the first plan that has a feature is the one a locked thing names', () => {
    expect(planWith('practicePart')).toBe('planB');
    expect(planWith('performancePrep')).toBe('planC');
    expect(planWith('presetPrograms')).toBe('planA');
    expect(planWith('singOver')).toBe('planA');
  });

  it('levels: free is placed at Beginner 1 or Intermediate 1 with no leveling up; A reaches 1 to 8 by checks and may test into 9, 10, 13, 14; B all 16 by checks; C all open with no checks', () => {
    expect([1, 2, 5, 6, 9].map((n) => levelReachable('free', n))).toEqual([true, false, true, false, false]);
    expect([8, 9, 10, 11, 12, 13, 14, 15, 16].map((n) => levelReachable('planA', n))).toEqual([true, true, true, false, false, true, true, false, false]);
    expect(Array.from({ length: 16 }, (_, i) => levelReachable('planB', i + 1)).every(Boolean)).toBe(true);
    expect(Array.from({ length: 16 }, (_, i) => levelReachable('planC', i + 1)).every(Boolean)).toBe(true);
    expect(checkOffered('free', 5)).toBe(true);
    expect(checkOffered('free', 2)).toBe(false);
    expect(checkOffered('planA', 11)).toBe(false);
    expect(checkOffered('planB', 11)).toBe(true);
    expect(checkOffered('planC', 11)).toBe(false);
  });

  it('songs: the list has room up to the plan\'s number; new songs a month are the plan\'s, a trial has its own; saved takes by plan', () => {
    expect(songListHasRoom('free', 1)).toBe(true);
    expect(songListHasRoom('free', 2)).toBe(false);
    expect(songListHasRoom('planC', 24)).toBe(true);
    expect(newSongsLeft('planA', 3)).toBe(2);
    expect(newSongsLeft('planA', 9)).toBe(0);
    expect(newSongsLeft('planC', 2, true)).toBe(TRIAL_SPLITS - 2);
    expect(savedTakeHasRoom('free', 0)).toBe(false);
    expect(savedTakeHasRoom('planA', 24)).toBe(true);
    expect(savedTakeHasRoom('planA', 25)).toBe(false);
    expect(savedTakeHasRoom('planC', 100000)).toBe(true);
  });

  it('song packs are sold in packs, not singles, with placeholder sizes and prices', () => {
    expect(SONG_PACKS.length).toBeGreaterThanOrEqual(2);
    for (const p of SONG_PACKS) expect(p.songs).toBeGreaterThan(1);
    const bodies = packBodies().map((x) => decodeURIComponent(x.body));
    expect(bodies.length).toBe(SONG_PACKS.length);
    expect(bodies[0]).toContain('lookup_key=songpack_' + SONG_PACKS[0].id);
    expect(bodies[0]).toContain('unit_amount=' + Math.round(SONG_PACKS[0].price * 100));
    expect(bodies[0]).not.toContain('recurring');
  });

  it('a price key says which plan and interval it is, and back', () => {
    for (const plan of PLAN_IDS) for (const interval of ['month', 'year'] as const) expect(fromPriceKey(priceKey(plan, interval))).toEqual({ plan, interval });
    expect(fromPriceKey('plan1_monthly')).toBeNull();
    expect(fromPriceKey(undefined)).toBeNull();
    expect(priceCents('planA', 'month')).toBe(999);
    expect(priceCents('planC', 'year')).toBe(17999);
  });

  it('who has what: paid until the period ends; a failed card keeps the plan for the grace, then free; cancelled keeps what was paid for; a paused account keeps everything', () => {
    expect(accessOf(null, T0)).toBe('free');
    expect(accessOf(sub({}), T0)).toBe('planA');
    expect(accessOf(sub({ plan: 'planC', status: 'trialing' }), T0)).toBe('planC');
    expect(accessOf(sub({ cancelsAtEnd: true }), T0 + 9 * DAY)).toBe('planA');
    expect(accessOf(sub({}), T0 + 10 * DAY + 1)).toBe('free');
    const failing = sub({ status: 'past_due', graceUntil: T0 + 7 * DAY });
    expect(accessOf(failing, T0 + 6 * DAY)).toBe('planA');
    expect(accessOf(failing, T0 + 7 * DAY)).toBe('planA');
    expect(accessOf(failing, T0 + 7 * DAY + 1)).toBe('free');
    expect(accessOf(sub({ status: 'unpaid', graceUntil: null }), T0)).toBe('free');
    expect(accessOf(sub({ status: 'canceled' }), T0 + 5 * DAY)).toBe('planA');
    expect(accessOf(sub({ status: 'canceled' }), T0 + 11 * DAY)).toBe('free');
    expect(accessOf(sub({ status: 'paused', periodEnd: T0 - 100 * DAY }), T0)).toBe('planA');
    for (const status of ['incomplete', 'incomplete_expired'] as const) expect(accessOf(sub({ status }), T0)).toBe('free');
  });

  it("the grace is 7 days from the first failure; a later retry doesn't move it", () => {
    expect(GRACE_DAYS).toBe(7);
    expect(graceEnd(T0, null)).toBe(T0 + 7 * DAY);
    expect(graceEnd(T0 + 3 * DAY, T0 + 7 * DAY)).toBe(T0 + 7 * DAY);
    expect(graceEnd(T0 + 9 * DAY, T0 + 7 * DAY)).toBe(T0 + 16 * DAY);
  });

  it("a week runs Monday to Sunday on the phone's calendar", () => {
    expect(weekKey(new Date(2026, 11, 7, 9).getTime())).toBe('2026-12-07');
    expect(weekKey(new Date(2026, 11, 13, 23).getTime())).toBe('2026-12-07');
    expect(weekKey(new Date(2026, 11, 14, 0, 5).getTime())).toBe('2026-12-14');
  });
});

describe('the trial is one thing the settings control (Robert, 9 Dec, Big build 12)', () => {
  it('the settings (Robert, 10 Dec): 14 days, no card needed, at sign-up, 5 new songs; the plan it gives is Plan C', () => {
    expect([TRIAL_DAYS, TRIAL_NEEDS_CARD, TRIAL_AT_SIGNUP, TRIAL_SPLITS, TRIAL_PLAN]).toEqual([14, false, true, 5, 'planC']);
  });
  it('the database keeps the same trial settings and the same limits as the app', () => {
    const t = sql('2026-12-10-money-plan.sql');
    expect(t).toMatch(new RegExp(`trial_days integer not null default ${TRIAL_DAYS}`));
    expect(t).toMatch(/trial_needs_card boolean not null default false/);
    /* Robert, 10 Dec: on at sign-up, set on the server by 2026-12-11-trial-decided.sql */
    expect(TRIAL_AT_SIGNUP).toBe(true);
    const d = sql('2026-12-11-trial-decided.sql');
    expect(d).toMatch(/alter column trial_at_signup set default true/);
    expect(d).toMatch(new RegExp(`trial_days = ${TRIAL_DAYS}, trial_needs_card = ${TRIAL_NEEDS_CARD}, trial_at_signup = ${TRIAL_AT_SIGNUP}, trial_splits = ${TRIAL_SPLITS} where id = 1`));
    expect(t).toMatch(new RegExp(`trial_splits integer not null default ${TRIAL_SPLITS}`));
    for (const a of ['free', ...PLAN_IDS] as const) {
      const g = gives(a);
      const row = `('${a}', ${g.newSongsPerMonth}, ${g.savedTakes === null ? 'null' : g.savedTakes}, ${g.aiMessagesPerDay}, ${g.planChangesPerDay})`;
      expect(t).toContain(row);
    }
  });
  it('a trial gives Plan C until it ends; a paid plan wins; after it, free', () => {
    const tr = { startedAt: T0, endsAt: trialEnd(T0) };
    expect(trialEnd(T0)).toBe(T0 + 14 * DAY);
    expect(trialEnd(T0, 7)).toBe(T0 + 7 * DAY);
    expect(accessWithTrial(null, tr, T0 + DAY)).toBe('planC');
    expect(accessWithTrial(null, tr, T0 + 14 * DAY + 1)).toBe('free');
    expect(accessWithTrial(sub({ plan: 'planB' }), tr, T0 + DAY)).toBe('planB');
    expect(accessWithTrial(null, null, T0)).toBe('free');
  });
  it('one trial per account, and per card when a card is used', () => {
    expect(mayStartTrial(false, false, false)).toBe(true);
    expect(mayStartTrial(true, false, false)).toBe(false);
    expect(mayStartTrial(false, true, true)).toBe(false);
    expect(mayStartTrial(false, true, false)).toBe(true);
  });
  it('after a card trial nothing is charged by itself: no answer means free', () => {
    expect(afterTrial(null)).toBe('free');
    expect(afterTrial('free')).toBe('free');
    expect(afterTrial('pay')).toBe('pay');
  });
});

describe('stopping and pausing (Robert, 9 Dec, Big build 12)', () => {
  it('paid data is shown while paying, hidden for 30 days after stopping, then deleted; the warning comes before', () => {
    expect(KEEP_DAYS).toBe(30);
    expect(dataState(null, T0)).toBe('shown');
    expect(dataState(T0, T0 + 1)).toBe('hidden');
    expect(dataState(T0, T0 + 29 * DAY)).toBe('hidden');
    expect(dataState(T0, T0 + 30 * DAY)).toBe('deleted');
    expect(deleteOn(T0)).toBe(T0 + 30 * DAY);
    expect(warningDue(T0, T0 + 10 * DAY)).toBe(false);
    expect(warningDue(T0, T0 + 24 * DAY)).toBe(true);
    expect(warningDue(T0, T0 + 31 * DAY)).toBe(false);
  });
  it('the cancel screen offers a pause of 1, 2 or 3 months, then a discount that depends on how long they have been paying', () => {
    expect(PAUSE_MONTHS).toEqual([1, 2, 3]);
    expect(cancelOffers(10).discount).toBeNull();
    expect(cancelOffers(100).discount).toEqual({ percentOff: CANCEL_DISCOUNTS[1].percentOff, months: 3 });
    expect(cancelOffers(400).discount?.percentOff).toBe(CANCEL_DISCOUNTS[2].percentOff);
    expect(cancelOffers(10).pause).toEqual([1, 2, 3]);
  });
});

describe('duo, family and the sale (Robert, 9 Dec, Big build 12)', () => {
  it('a duo is 1.5 times the single price at sign-up, 1.8 times when added later; a family of four 2.5 times', () => {
    expect(groupPrice('planA', 'month', 'duo')).toBe(14.99);
    expect(groupPrice('planA', 'month', 'duo', 'later')).toBe(17.98);
    expect(groupPrice('planB', 'year', 'family')).toBe(299.97);
  });
  it('the first 1,000 paying singers get half off for a year, from the real count', () => {
    expect([SALE_FIRST, SALE_OFF, SALE_MONTHS]).toEqual([1000, 0.5, 12]);
    expect(salePrice(9.99)).toBe(5);
    expect(saleOpen(999)).toBe(true);
    expect(saleOpen(1000)).toBe(false);
    expect(saleOpen(0)).toBe(true);
    const ends = saleEnds(Date.UTC(2026, 11, 9));
    expect(new Date(ends).toISOString().slice(0, 10)).toBe('2027-12-09');
    expect(saleTellFrom(ends)).toBeLessThan(ends);
    const coupon = decodeURIComponent(saleCouponBody());
    expect(coupon).toContain('percent_off=50');
    expect(coupon).toContain('duration_in_months=12');
  });
  it('each offer moment is its own setting', () => {
    expect(Object.keys(OFFER).sort()).toEqual(['afterFirstCheck', 'afterRange', 'onLocked']);
  });
});

describe("Stripe's signed webhook (Big build 10, Part 4)", () => {
  const secret = 'whsec_test_not_a_real_secret';
  const payload = '{"id":"evt_1","type":"invoice.paid"}';
  const sign = (p: string, t: number, s = secret) => `t=${t},v1=${createHmac('sha256', s).update(`${t}.${p}`).digest('hex')}`;
  const now = Date.UTC(2026, 11, 9, 12);
  const t = Math.floor(now / 1000);

  it('an event signed with the secret, a moment ago, is believed', async () => {
    expect(await signatureOk(payload, sign(payload, t), secret, now)).toBe(true);
    expect(await signatureOk(payload, sign(payload, t - 200), secret, now)).toBe(true);
  });
  it('a changed body, another secret, an old or missing signature is refused', async () => {
    expect(await signatureOk(payload + ' ', sign(payload, t), secret, now)).toBe(false);
    expect(await signatureOk(payload, sign(payload, t, 'whsec_other'), secret, now)).toBe(false);
    expect(await signatureOk(payload, sign(payload, t - 301), secret, now)).toBe(false);
    expect(await signatureOk(payload, sign(payload, t + 301), secret, now)).toBe(false);
    expect(await signatureOk(payload, null, secret, now)).toBe(false);
    expect(await signatureOk(payload, 'garbage', secret, now)).toBe(false);
    expect(await signatureOk(payload, `t=${t}`, secret, now)).toBe(false);
    expect(await signatureOk(payload, sign(payload, t), '', now)).toBe(false);
  });
  it('one good signature among several is enough (Stripe signs with the old and the new secret while one is rolled)', async () => {
    const good = sign(payload, t);
    expect(await signatureOk(payload, `${good},v1=${'0'.repeat(64)}`, secret, now)).toBe(true);
  });
  it('only a test-mode key is ever used', () => {
    expect(testKey('sk_test_abc')).toBe(true);
    expect(testKey('rk_test_abc')).toBe(true);
    expect(testKey('sk_live_abc')).toBe(false);
    expect(testKey('rk_live_abc')).toBe(false);
    expect(testKey('')).toBe(false);
    expect(testKey(undefined)).toBe(false);
  });
});

describe('an event becomes the change to one account (Big build 10, Part 4)', () => {
  const ev = (type: string, object: Record<string, unknown>, created = Math.floor(T0 / 1000)): StripeEvent => ({ id: 'evt_' + type, type, created, data: { object } });
  const subscription = (o: Record<string, unknown> = {}) => ({
    id: 'sub_1', customer: 'cus_1', status: 'active', cancel_at_period_end: false, metadata: { user_id: 'u1' },
    items: { data: [{ current_period_end: Math.floor((T0 + 30 * DAY) / 1000), price: { lookup_key: 'planC_yearly' } }] }, ...o,
  });

  it('Checkout finishing links the Stripe customer to the account named in the session', () => {
    expect(change(ev('checkout.session.completed', { client_reference_id: 'u1', customer: 'cus_1' }), null)).toEqual({ kind: 'link', user: 'u1', customer: 'cus_1' });
    expect(change(ev('checkout.session.completed', { customer: 'cus_1' }), null).kind).toBe('none');
  });
  it('a subscription gives the plan, the interval, the period end and the status, read from its price', () => {
    const c = change(ev('customer.subscription.created', subscription()), null);
    expect(c).toMatchObject({ kind: 'row', customer: 'cus_1', user: 'u1', patch: { plan: 'planC', interval: 'year', status: 'active', cancel_at_period_end: false, grace_until: null } });
    if (c.kind === 'row') expect(c.patch.current_period_end).toBe(new Date(T0 + 30 * DAY).toISOString());
  });
  it("the period end is read from the subscription too, in the older API shape", () => {
    const c = change(ev('customer.subscription.updated', subscription({ items: { data: [{ price: { lookup_key: 'planA_monthly' } }] }, current_period_end: Math.floor((T0 + 5 * DAY) / 1000) })), null);
    if (c.kind === 'row') expect(c.patch.current_period_end).toBe(new Date(T0 + 5 * DAY).toISOString());
  });
  it('cancelling in the portal keeps the plan to the period end and shows it', () => {
    const c = change(ev('customer.subscription.updated', subscription({ cancel_at_period_end: true })), null);
    expect(c).toMatchObject({ kind: 'row', patch: { status: 'active', cancel_at_period_end: true } });
  });
  it('the subscription ending marks it cancelled and keeps the row', () => {
    expect(change(ev('customer.subscription.deleted', subscription({ status: 'canceled' })), null)).toMatchObject({ kind: 'row', patch: { status: 'canceled', cancel_at_period_end: false } });
  });
  it('a failed card starts 7 days of grace once; a later failure does not move it; paying ends it', () => {
    const first = change(ev('invoice.payment_failed', { customer: 'cus_1' }), null);
    expect(first).toMatchObject({ kind: 'row', patch: { status: 'past_due', grace_until: new Date(T0 + 7 * DAY).toISOString() } });
    const later = change(ev('invoice.payment_failed', { customer: 'cus_1' }, Math.floor((T0 + 3 * DAY) / 1000)), new Date(T0 + 7 * DAY).toISOString());
    expect(later).toMatchObject({ patch: { grace_until: new Date(T0 + 7 * DAY).toISOString() } });
    const viaUpdate = change(ev('customer.subscription.updated', subscription({ status: 'past_due' })), null);
    expect(viaUpdate).toMatchObject({ patch: { status: 'past_due', grace_until: new Date(T0 + 7 * DAY).toISOString() } });
    expect(change(ev('invoice.paid', { customer: 'cus_1' }), new Date(T0 + 7 * DAY).toISOString())).toMatchObject({ patch: { status: 'active', grace_until: null } });
    expect(change(ev('customer.subscription.updated', subscription({ status: 'active' })), new Date(T0 + 7 * DAY).toISOString())).toMatchObject({ patch: { grace_until: null } });
  });
  it('any other event changes nothing', () => {
    expect(change(ev('charge.succeeded', { customer: 'cus_1' }), null).kind).toBe('none');
  });
  it('the rows the events make give the access the rules say (a card that fails, then the free limits, then back)', () => {
    const rowOf = (c: ReturnType<typeof change>): Subscription => {
      if (c.kind !== 'row') throw new Error('no row');
      const p = c.patch;
      return { plan: p.plan ?? 'planC', interval: p.interval ?? 'year', status: p.status as Subscription['status'], periodEnd: p.current_period_end ? Date.parse(p.current_period_end) : T0 + 30 * DAY, graceUntil: p.grace_until ? Date.parse(p.grace_until) : null, cancelsAtEnd: !!p.cancel_at_period_end };
    };
    const subscribed = rowOf(change(ev('customer.subscription.created', subscription()), null));
    expect(accessOf(subscribed, T0)).toBe('planC');
    const failed = { ...subscribed, ...rowOf(change(ev('invoice.payment_failed', { customer: 'cus_1' }), null)), periodEnd: T0 - DAY };
    expect(accessOf(failed, T0 + 6 * DAY)).toBe('planC');
    expect(accessOf(failed, T0 + 8 * DAY)).toBe('free');
    const back = { ...failed, ...rowOf(change(ev('invoice.paid', { customer: 'cus_1' }), null)), periodEnd: T0 + 40 * DAY };
    expect(accessOf(back, T0 + 8 * DAY)).toBe('planC');
  });
});

describe("what the billing function asks Stripe for (Big build 10, Part 4)", () => {
  it('form-encodes nested values the way Stripe reads them', () => {
    expect(form({ a: { b: [{ c: 1 }] }, d: 'x y' }).join('&')).toBe('a%5Bb%5D%5B0%5D%5Bc%5D=1&d=x%20y');
  });
  it('the four prices are the placeholders, monthly and yearly, each with its lookup key', () => {
    const p = priceBodies();
    expect(p.map((x) => `${x.plan}/${x.interval}`)).toEqual(['planA/month', 'planA/year', 'planB/month', 'planB/year', 'planC/month', 'planC/year']);
    const decoded = p.map((x) => decodeURIComponent(x.body));
    expect(decoded.map((b) => /unit_amount=(\d+)/.exec(b)?.[1])).toEqual(['999', '5999', '1999', '11999', '2999', '17999']);
    expect(decoded.map((b) => /lookup_key=(\w+)/.exec(b)?.[1])).toEqual(['planA_monthly', 'planA_yearly', 'planB_monthly', 'planB_yearly', 'planC_monthly', 'planC_yearly']);
  });
  it('Checkout is a subscription for the signed-in account, with no card before it (this is the only place a card is asked)', () => {
    const b = decodeURIComponent(checkoutBody({ price: 'price_1', user: 'u1', email: 'a@b.c', customer: null }));
    expect(b).toContain('mode=subscription');
    expect(b).toContain('client_reference_id=u1');
    expect(b).toContain('subscription_data[metadata][user_id]=u1');
    expect(b).toContain('customer_email=a@b.c');
    const again = decodeURIComponent(checkoutBody({ price: 'price_1', user: 'u1', email: 'a@b.c', customer: 'cus_1' }));
    expect(again).toContain('customer=cus_1');
    expect(again).not.toContain('customer_email');
  });
  it('the webhook is asked for exactly the events the app reads', () => {
    const b = decodeURIComponent(webhookBody('https://x.supabase.co/functions/v1/stripe-webhook'));
    for (const e of WEBHOOK_EVENTS) expect(b).toContain(e);
    const read = ['checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted', 'invoice.paid', 'invoice.payment_failed'];
    expect([...WEBHOOK_EVENTS].sort()).toEqual(read.sort());
  });
  it("the portal cancels in one tap, at the period's end, with no refund asked for", () => {
    const b = decodeURIComponent(portalConfigBody());
    expect(b).toContain('features[subscription_cancel][enabled]=true');
    expect(b).toContain('features[subscription_cancel][mode]=at_period_end');
    expect(b).toContain('features[subscription_cancel][proration_behavior]=none');
  });
});

describe("the billing tables' rules (Big build 10, Part 4)", () => {
  const sql = readFileSync(new URL('../../scripts/db/2026-12-09-billing.sql', import.meta.url), 'utf8');
  it('every billing table has row security on and no grant to a signed-out or signed-in person', () => {
    for (const t of ['billing_settings', 'subscriptions', 'billing_customers', 'stripe_events']) {
      expect(sql).toContain(`alter table public.${t} enable row level security`);
      expect(sql).toMatch(new RegExp(`revoke all on [^;]*public\\.${t}[^;]* from public, anon, authenticated`));
    }
    expect(sql).not.toMatch(/grant\s+(insert|update|delete|all)[^;]*to\s+(anon|authenticated)/i);
    expect(sql).not.toMatch(/create policy/i);
  });
  it('no function lets a person set a plan, a customer, a status or a date; nothing is deleted', () => {
    const fns = [...sql.matchAll(/create or replace function public\.(\w+)/g)].map((m) => m[1]);
    expect(fns.sort()).toEqual(['billing_allowed', 'billing_overview', 'my_plan', 'plan_access', 'read_webhook_secret', 'split_allowance', 'store_webhook_secret']);
    expect(sql).not.toMatch(/\b(insert into|update|delete from)\s+public\.(subscriptions|billing_customers|stripe_events)/i);
    expect(sql).not.toMatch(/delete from/i);
    /* the webhook secret can only be stored or read by the server's own key */
    expect(sql).toMatch(/revoke all on function public\.store_webhook_secret\(text\), public\.read_webhook_secret\(\) from public, anon, authenticated/);
    expect(sql).toMatch(/grant execute on function public\.store_webhook_secret\(text\), public\.read_webhook_secret\(\) to service_role/);
  });
  it("the list of who may open the billing screens is the owner and the test accounts, the same list as the app's", () => {
    for (const e of ['rp-test@example.com', 'rp-test2@example.com', 'rp-coach@example.com']) expect(sql).toContain(`'${e}'`);
  });
});

describe("the AI's daily caps follow the plan (Big build 12)", () => {
  const l = { enabled: true, daily_calls: 100, daily_plans: 10, burst_per_minute: 10 };
  it('each plan gets the lower of the owner\'s number and its own; a plan change counts for plans', () => {
    expect([capFor(l, 'free'), capFor(l, 'planA'), capFor(l, 'planB'), capFor(l, 'planC')].map((x) => x.daily_calls)).toEqual([2, 20, 50, 50]);
    expect([capFor(l, 'free'), capFor(l, 'planA'), capFor(l, 'planB'), capFor(l, 'planC')].map((x) => x.daily_plans)).toEqual([0, 1, 3, 5]);
    expect(capFor({ ...l, daily_calls: 5 }, 'planC').daily_calls).toBe(5);
  });
});

describe('a song pack bought (Big build 12)', () => {
  const ev = (o: Record<string, unknown>): StripeEvent => ({ id: 'evt_p', type: 'checkout.session.completed', created: 1765000000, data: { object: { id: 'cs_1', mode: 'payment', client_reference_id: 'u1', payment_status: 'paid', ...o } } });
  it('adds the pack\'s songs from the settings file, never a number the event carries', () => {
    expect(change(ev({ metadata: { pack: 'pack5', songs: 999 } }), null)).toEqual({ kind: 'pack', user: 'u1', songs: SONG_PACKS[0].songs, ref: 'cs_1' });
  });
  it('an unknown pack, an unpaid one, or no account adds nothing', () => {
    expect(change(ev({ metadata: { pack: 'pack1000' } }), null).kind).toBe('none');
    expect(change(ev({ metadata: { pack: 'pack5' }, payment_status: 'unpaid' }), null).kind).toBe('none');
    expect(change(ev({ metadata: { pack: 'pack5' }, client_reference_id: null }), null).kind).toBe('none');
  });
  it('a plan bought through Checkout still links the customer', () => {
    expect(change(ev({ mode: 'subscription', customer: 'cus_1' }), null)).toEqual({ kind: 'link', user: 'u1', customer: 'cus_1' });
  });
});

describe('the trial in Stripe (Big build 12): nothing is ever charged by itself', () => {
  it('a plan bought through Checkout never carries a Stripe trial (ours is the server\'s own, so no automatic charge when it ends)', () => {
    const b = decodeURIComponent(checkoutBody({ price: 'price_1', user: 'u1', email: 'a@b.c', customer: null }));
    expect(b).not.toContain('trial_period_days');
    expect(b).not.toContain('trial_end');
  });
  it('the card trial only saves a card: setup mode, nothing bought', () => {
    const b = decodeURIComponent(trialCardBody({ user: 'u1', email: 'a@b.c', customer: null }));
    expect(b).toContain('mode=setup');
    expect(b).not.toContain('line_items');
    expect(b).not.toContain('mode=subscription');
    expect(b).toContain('metadata[trial]=1');
    expect(b).toContain('client_reference_id=u1');
  });
  it('a saved card for the trial becomes one trial start (the server checks once per account and per card)', () => {
    const ev: StripeEvent = { id: 'evt_t', type: 'checkout.session.completed', created: 1765000000, data: { object: { id: 'cs_t', mode: 'setup', client_reference_id: 'u1', setup_intent: 'seti_1', customer: 'cus_1', metadata: { trial: '1' } } } };
    expect(change(ev, null)).toEqual({ kind: 'trial_card', user: 'u1', setupIntent: 'seti_1', customer: 'cus_1' });
    const other: StripeEvent = { ...ev, data: { object: { ...ev.data.object, metadata: {} } } };
    expect(change(other, null).kind).toBe('none');
  });
});

describe('the cancel screen in Stripe (Build 13)', () => {
  it('a pause of 1, 2 or 3 months voids the bills until the same day that many months on; resuming clears it', () => {
    const now = Date.UTC(2026, 11, 11, 12);
    expect(new Date(pauseEnd(2, now) * 1000).toISOString().slice(0, 10)).toBe('2027-02-11');
    const b = decodeURIComponent(pauseBody(1, now));
    expect(b).toContain('pause_collection[behavior]=void');
    expect(b).toContain('pause_collection[resumes_at]=' + pauseEnd(1, now));
    expect(resumeBody()).toBe('pause_collection=');
  });
  it('the discount is one coupon per amount and length; cancel ends at the period end, nothing refunded', () => {
    expect(keepCouponId(20, 3)).toBe('repertoire_keep_20_3');
    const c = decodeURIComponent(keepCouponBody(20, 3));
    expect(c).toContain('percent_off=20');
    expect(c).toContain('duration_in_months=3');
    expect(decodeURIComponent(applyCouponBody('repertoire_keep_20_3'))).toContain('discounts[0][coupon]=repertoire_keep_20_3');
    expect(cancelBody()).toBe('cancel_at_period_end=true');
  });
  it('a paused subscription is recorded as paused, with the day it ends; a plain one is not', () => {
    const base = { id: 'evt_p', type: 'customer.subscription.updated', created: 1765000000 };
    const sub = (o: Record<string, unknown>) => ({ ...base, data: { object: { id: 'sub_1', customer: 'cus_1', status: 'active', items: { data: [{ price: { lookup_key: 'planA_monthly' }, current_period_end: 1767000000 }] }, ...o } } });
    const p = change(sub({ pause_collection: { behavior: 'void', resumes_at: 1770000000 } }) as StripeEvent, null);
    expect(p.kind === 'row' && p.patch.status).toBe('paused');
    expect(p.kind === 'row' && p.patch.paused_until).toBe(new Date(1770000000 * 1000).toISOString());
    const a = change(sub({ pause_collection: null }) as StripeEvent, null);
    expect(a.kind === 'row' && a.patch.status).toBe('active');
    expect(a.kind === 'row' && a.patch.paused_until).toBeNull();
  });
});

describe('the sale in Stripe (Build 13)', () => {
  it('a paid bill at the sale price takes a place; a bill without it, or for nothing, does not', () => {
    const inv = (o: Record<string, unknown>): StripeEvent => ({ id: 'evt_i', type: 'invoice.paid', created: 1765000000, data: { object: { customer: 'cus_1', amount_paid: 500, ...o } } });
    const a = change(inv({ discount: { coupon: { id: 'repertoire_sale_half_off' } } }), null);
    expect(a.kind === 'row' && a.sale).toBe(true);
    const b = change(inv({ discounts: [{ discount: { coupon: { id: 'repertoire_sale_half_off' } } }] }), null);
    expect(b.kind === 'row' && b.sale).toBe(true);
    expect((c => c.kind === 'row' && c.sale)(change(inv({}), null))).toBe(false);
    expect((c => c.kind === 'row' && c.sale)(change(inv({ amount_paid: 0, discount: { coupon: { id: 'repertoire_sale_half_off' } } }), null))).toBe(false);
  });
  it('Checkout carries the sale coupon only when the server says a place is open', () => {
    expect(decodeURIComponent(checkoutBody({ price: 'p', user: 'u', email: null, customer: null, coupon: 'repertoire_sale_half_off' }))).toContain('discounts[0][coupon]=repertoire_sale_half_off');
    expect(decodeURIComponent(checkoutBody({ price: 'p', user: 'u', email: null, customer: null, coupon: null }))).not.toContain('discounts');
  });
  it("the server's sale and group settings match the app's", () => {
    const t = sql('2026-12-11-groups-sale.sql');
    expect(t).toContain(`sale_first integer not null default ${SALE_FIRST}`);
    expect(t).toContain(`sale_months integer not null default ${SALE_MONTHS}`);
    expect(t).toMatch(/size := case g\.kind when 'duo' then 2 else 4 end/);
    expect(t).toMatch(/kind text not null check \(kind in \('exercise', 'take'\)\)/);
  });
});

describe('locked things stay visible; when a plan is offered (Build 13)', () => {
  it('a feature above the plan names the plan that has it, only with the locks on', () => {
    expect(lockedBy('free', 'practicePart', true)).toBe('planB');
    expect(lockedBy('planA', 'performancePrep', true)).toBe('planC');
    expect(lockedBy('planB', 'practicePart', true)).toBeNull();
    expect(lockedBy('free', 'practicePart', false)).toBeNull();
    expect(lockedBy(null, 'practicePart', true)).toBeNull();
  });
  it('a plan is offered only with billing on in the app and on the server, to a free singer, at each moment by its own setting', () => {
    const on = { billingOn: true, serverOn: true, access: 'free' as const, locksOn: true };
    expect(offerShown('afterRange', on)).toBe(true);
    expect(offerShown('afterFirstCheck', on)).toBe(true);
    expect(offerShown('onLocked', on)).toBe(true);
    expect(offerShown('onLocked', { ...on, locksOn: false })).toBe(false);
    expect(offerShown('afterRange', { ...on, billingOn: false })).toBe(false);
    expect(offerShown('afterRange', { ...on, serverOn: false })).toBe(false);
    expect(offerShown('afterRange', { ...on, access: 'planA' })).toBe(false);
  });
});
