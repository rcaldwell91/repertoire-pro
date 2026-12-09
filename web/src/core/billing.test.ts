import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { accessOf, BILLING_ON, fromPriceKey, FREE_LIMITS, gives, GRACE_DAYS, graceEnd, PLANS, priceCents, priceKey, weekKey, type Subscription } from './billing';
import { checkoutBody, form, portalConfigBody, priceBodies, WEBHOOK_EVENTS, webhookBody } from '../../supabase/functions/billing/logic';
import { capFor } from '../../supabase/functions/ai/logic';
import { change, signatureOk, testKey, type StripeEvent } from '../../supabase/functions/stripe-webhook/logic';

const DAY = 86400e3;
const T0 = Date.UTC(2026, 11, 9, 12);
const sub = (o: Partial<Subscription>): Subscription => ({ plan: 'plan1', interval: 'month', status: 'active', periodEnd: T0 + 10 * DAY, graceUntil: null, cancelsAtEnd: false, ...o });

describe('billing (Big build 10, Part 4): test mode only, switched off', () => {
  it('BILLING_ON is one setting, switched off in the shipped app', () => {
    expect(BILLING_ON).toBe(false);
    const sql = readFileSync(new URL('../../scripts/db/2026-12-09-billing.sql', import.meta.url), 'utf8');
    expect(sql).toMatch(/billing_on boolean not null default false/);
  });

  it('the plans are Plan 1 and Plan 2 at $1, $2, $10, $20, with 7 days of grace: placeholders, in the one settings file', () => {
    expect(PLANS.plan1).toEqual({ name: 'Plan 1', month: 1, year: 10 });
    expect(PLANS.plan2).toEqual({ name: 'Plan 2', month: 2, year: 20 });
    expect(GRACE_DAYS).toBe(7);
    const file = readFileSync(new URL('./billing.ts', import.meta.url), 'utf8');
    expect((file.match(/placeholder, Robert to decide/g) ?? []).length).toBeGreaterThanOrEqual(3);
    /* the numbers live nowhere else in the app's code */
    for (const f of ['../data/billing.ts', '../screens/Billing.tsx']) {
      const text = (() => { try { return readFileSync(new URL(f, import.meta.url), 'utf8'); } catch { return ''; } })();
      expect(text).not.toMatch(/\$\s?\d|unit_amount|GRACE_DAYS\s*=/);
    }
  });

  it('the free limits are the ones Robert named; Plan 1 has none of them and keeps the skill wall; Plan 2 has no wall', () => {
    expect(FREE_LIMITS).toEqual({ coachSessionsPerWeek: 1, programDays: 7, splitsPerMonth: 1, aiMessagesPerDay: 10, freeSingTakes: false });
    const f = gives('free'), p1 = gives('plan1'), p2 = gives('plan2');
    expect([f.coachSessionsPerWeek, f.programDays, f.splitsPerMonth, f.aiMessagesPerDay, f.freeSingTakes, f.voiceCare]).toEqual([1, 7, 1, 10, false, true]);
    expect([p1.coachSessionsPerWeek, p1.programDays, p1.splitsPerMonth, p1.aiMessagesPerDay, p1.freeSingTakes, p1.wall]).toEqual([null, null, null, null, true, true]);
    expect([p2.coachSessionsPerWeek, p2.freeSingTakes, p2.wall]).toEqual([null, true, false]);
  });

  it('a price key says which plan and interval it is, and back', () => {
    for (const plan of ['plan1', 'plan2'] as const) for (const interval of ['month', 'year'] as const) expect(fromPriceKey(priceKey(plan, interval))).toEqual({ plan, interval });
    expect(fromPriceKey('plan3_monthly')).toBeNull();
    expect(fromPriceKey(undefined)).toBeNull();
    expect(priceCents('plan1', 'month')).toBe(100);
    expect(priceCents('plan2', 'year')).toBe(2000);
  });

  it('who has what: paid until the period ends; a failed card keeps the plan for the grace, then free; cancelled keeps what was paid; nothing is ever deleted', () => {
    expect(accessOf(null, T0)).toBe('free');
    expect(accessOf(sub({}), T0)).toBe('plan1');
    expect(accessOf(sub({ plan: 'plan2', status: 'trialing' }), T0)).toBe('plan2');
    expect(accessOf(sub({ cancelsAtEnd: true }), T0 + 9 * DAY)).toBe('plan1');
    expect(accessOf(sub({}), T0 + 10 * DAY + 1)).toBe('free'); // the period is over and no renewal came
    const failing = sub({ status: 'past_due', graceUntil: T0 + 7 * DAY });
    expect(accessOf(failing, T0 + 6 * DAY)).toBe('plan1');
    expect(accessOf(failing, T0 + 7 * DAY)).toBe('plan1');
    expect(accessOf(failing, T0 + 7 * DAY + 1)).toBe('free');
    expect(accessOf(sub({ status: 'unpaid', graceUntil: null }), T0)).toBe('free');
    expect(accessOf(sub({ status: 'canceled' }), T0 + 5 * DAY)).toBe('plan1');
    expect(accessOf(sub({ status: 'canceled' }), T0 + 11 * DAY)).toBe('free');
    for (const status of ['incomplete', 'incomplete_expired', 'paused'] as const) expect(accessOf(sub({ status }), T0)).toBe('free');
  });

  it("the grace is 7 days from the first failure; a later retry doesn't move it", () => {
    expect(graceEnd(T0, null)).toBe(T0 + 7 * DAY);
    expect(graceEnd(T0 + 3 * DAY, T0 + 7 * DAY)).toBe(T0 + 7 * DAY);
    expect(graceEnd(T0 + 9 * DAY, T0 + 7 * DAY)).toBe(T0 + 16 * DAY); // an old, spent grace starts again
  });

  it("a week runs Monday to Sunday on the phone's calendar", () => {
    const monday = weekKey(new Date(2026, 11, 7, 9).getTime());
    expect(monday).toBe('2026-12-07');
    expect(weekKey(new Date(2026, 11, 13, 23).getTime())).toBe('2026-12-07');
    expect(weekKey(new Date(2026, 11, 14, 0, 5).getTime())).toBe('2026-12-14');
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
    items: { data: [{ current_period_end: Math.floor((T0 + 30 * DAY) / 1000), price: { lookup_key: 'plan2_yearly' } }] }, ...o,
  });

  it('Checkout finishing links the Stripe customer to the account named in the session', () => {
    expect(change(ev('checkout.session.completed', { client_reference_id: 'u1', customer: 'cus_1' }), null)).toEqual({ kind: 'link', user: 'u1', customer: 'cus_1' });
    expect(change(ev('checkout.session.completed', { customer: 'cus_1' }), null).kind).toBe('none');
  });
  it('a subscription gives the plan, the interval, the period end and the status, read from its price', () => {
    const c = change(ev('customer.subscription.created', subscription()), null);
    expect(c).toMatchObject({ kind: 'row', customer: 'cus_1', user: 'u1', patch: { plan: 'plan2', interval: 'year', status: 'active', cancel_at_period_end: false, grace_until: null } });
    if (c.kind === 'row') expect(c.patch.current_period_end).toBe(new Date(T0 + 30 * DAY).toISOString());
  });
  it("the period end is read from the subscription too, in the older API shape", () => {
    const c = change(ev('customer.subscription.updated', subscription({ items: { data: [{ price: { lookup_key: 'plan1_monthly' } }] }, current_period_end: Math.floor((T0 + 5 * DAY) / 1000) })), null);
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
      return { plan: p.plan ?? 'plan2', interval: p.interval ?? 'year', status: p.status as Subscription['status'], periodEnd: p.current_period_end ? Date.parse(p.current_period_end) : T0 + 30 * DAY, graceUntil: p.grace_until ? Date.parse(p.grace_until) : null, cancelsAtEnd: !!p.cancel_at_period_end };
    };
    const subscribed = rowOf(change(ev('customer.subscription.created', subscription()), null));
    expect(accessOf(subscribed, T0)).toBe('plan2');
    const failed = { ...subscribed, ...rowOf(change(ev('invoice.payment_failed', { customer: 'cus_1' }), null)), periodEnd: T0 - DAY };
    expect(accessOf(failed, T0 + 6 * DAY)).toBe('plan2');
    expect(accessOf(failed, T0 + 8 * DAY)).toBe('free');
    const back = { ...failed, ...rowOf(change(ev('invoice.paid', { customer: 'cus_1' }), null)), periodEnd: T0 + 40 * DAY };
    expect(accessOf(back, T0 + 8 * DAY)).toBe('plan2');
  });
});

describe("what the billing function asks Stripe for (Big build 10, Part 4)", () => {
  it('form-encodes nested values the way Stripe reads them', () => {
    expect(form({ a: { b: [{ c: 1 }] }, d: 'x y' }).join('&')).toBe('a%5Bb%5D%5B0%5D%5Bc%5D=1&d=x%20y');
  });
  it('the four prices are the placeholders, monthly and yearly, each with its lookup key', () => {
    const p = priceBodies();
    expect(p.map((x) => `${x.plan}/${x.interval}`)).toEqual(['plan1/month', 'plan1/year', 'plan2/month', 'plan2/year']);
    const decoded = p.map((x) => decodeURIComponent(x.body));
    expect(decoded.map((b) => /unit_amount=(\d+)/.exec(b)?.[1])).toEqual(['100', '1000', '200', '2000']);
    expect(decoded.map((b) => /lookup_key=(\w+)/.exec(b)?.[1])).toEqual(['plan1_monthly', 'plan1_yearly', 'plan2_monthly', 'plan2_yearly']);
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

describe('the free plan\'s AI cap (Big build 10, Part 4)', () => {
  const l = { enabled: true, daily_calls: 50, daily_plans: 3, burst_per_minute: 10 };
  it('free gets the lower of the owner\'s number and 10; a plan keeps the owner\'s number', () => {
    expect(capFor(l, 'free', FREE_LIMITS.aiMessagesPerDay).daily_calls).toBe(10);
    expect(capFor({ ...l, daily_calls: 5 }, 'free', 10).daily_calls).toBe(5);
    expect(capFor(l, 'plan1', 10).daily_calls).toBe(50);
    expect(capFor(l, 'plan2', 10).daily_calls).toBe(50);
  });
});
