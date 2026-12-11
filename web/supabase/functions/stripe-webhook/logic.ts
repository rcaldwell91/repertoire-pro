/* The webhook's rules, with no network and no database, so a test can run them.
   1. A Stripe event is believed only if its signature checks out (Stripe-Signature:
      t=..., v1=HMAC-SHA256(secret, "t.payload")), made recently.
   2. An event becomes the change to one account's subscription row.
   Nothing here reads a key; the signing secret comes in as an argument. */
import { fromPriceKey, graceEnd, SONG_PACKS, type Interval, type PlanId } from '../../../src/core/billing.ts';

const enc = new TextEncoder();
const hex = (b: ArrayBuffer): string => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

export async function hmacHex(secret: string, text: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}

/** compare two strings in the same time wherever they differ */
export function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export const TOLERANCE_S = 300;

/** true only for a header that Stripe signed with this secret, no more than 5 minutes ago (or ahead) */
export async function signatureOk(payload: string, header: string | null, secret: string, nowMs: number): Promise<boolean> {
  if (!header || !secret) return false;
  const parts = header.split(',').map((p) => p.trim().split('='));
  const t = parts.find((p) => p[0] === 't')?.[1];
  const sigs = parts.filter((p) => p[0] === 'v1').map((p) => p[1] ?? '');
  if (!t || !/^\d+$/.test(t) || !sigs.length) return false;
  if (Math.abs(nowMs / 1000 - Number(t)) > TOLERANCE_S) return false;
  const want = await hmacHex(secret, `${t}.${payload}`);
  return sigs.some((s) => sameText(s, want));
}

/** a key from Stripe's test mode only: this build never uses a live one */
export const testKey = (key: string | undefined | null): boolean => /^(sk|rk)_test_/.test(key ?? '');

/* ---------------- an event, and what it changes ---------------- */

export interface StripeEvent {
  readonly id: string;
  readonly type: string;
  readonly created: number;
  readonly livemode?: boolean;
  readonly data: { readonly object: Record<string, unknown> };
}

/** the row as it is kept, in the database's own words (times as ISO text) */
export interface Row {
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan: PlanId | null;
  interval: Interval | null;
  status: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  grace_until: string | null;
  /** a pause the singer chose (Build 13): Stripe keeps the subscription with its bills voided until then */
  paused_until: string | null;
}

export type Change =
  | { readonly kind: 'link'; readonly user: string; readonly customer: string }
  | { readonly kind: 'row'; readonly customer: string; readonly user: string | null; readonly patch: Partial<Omit<Row, 'user_id'>>; readonly sale?: boolean }
  | { readonly kind: 'pack'; readonly user: string; readonly songs: number; readonly ref: string }
  | { readonly kind: 'trial_card'; readonly user: string; readonly setupIntent: string; readonly customer: string | null }
  | { readonly kind: 'none'; readonly why: string };

const str = (v: unknown): string | null => (typeof v === 'string' && v ? v : null);
const idOf = (v: unknown): string | null => str(v) ?? str((v as { id?: unknown } | null)?.id);
const iso = (sec: unknown): string | null => (typeof sec === 'number' ? new Date(sec * 1000).toISOString() : null);

/** the subscription object's plan, interval and period end (the period end is on the item in newer API versions, on the subscription in older ones) */
function fromSubscription(o: Record<string, unknown>) {
  const item = ((o.items as { data?: Record<string, unknown>[] } | undefined)?.data ?? [])[0] ?? {};
  const price = (item.price ?? {}) as { lookup_key?: string; recurring?: { interval?: string } };
  const key = fromPriceKey(price.lookup_key);
  return {
    plan: key?.plan ?? null,
    interval: key?.interval ?? (price.recurring?.interval === 'year' ? 'year' : price.recurring?.interval === 'month' ? 'month' : null),
    end: iso(item.current_period_end) ?? iso(o.current_period_end),
  };
}

/** what one event does to one account's row; `earlierGrace` is the grace already running, if any */
export function change(ev: StripeEvent, earlierGrace: string | null): Change {
  const o = ev.data.object;
  const at = ev.created * 1000;
  const earlier = earlierGrace ? Date.parse(earlierGrace) : null;
  switch (ev.type) {
    case 'checkout.session.completed': {
      const user = str(o.client_reference_id);
      /* a card saved for the trial (setup mode: nothing bought, nothing ever charged); the trial starts once per account and per card */
      if (o.mode === 'setup') {
        const si = idOf(o.setup_intent);
        if (!user || !si || (o.metadata as Record<string, unknown> | undefined)?.trial !== '1') return { kind: 'none', why: 'a saved card that is not for the trial' };
        return { kind: 'trial_card', user, setupIntent: si, customer: idOf(o.customer) };
      }
      /* a song pack (one payment, not a plan): how many songs comes from the settings file, never from the event */
      if (o.mode === 'payment') {
        const pack = SONG_PACKS.find((p) => p.id === str((o.metadata as Record<string, unknown> | undefined)?.pack));
        const ref = str(o.id);
        if (!user || !pack || !ref) return { kind: 'none', why: 'a payment that is not a song pack' };
        if (o.payment_status !== 'paid') return { kind: 'none', why: 'a pack not paid yet' };
        return { kind: 'pack', user, songs: pack.songs, ref };
      }
      const customer = idOf(o.customer);
      return user && customer ? { kind: 'link', user, customer } : { kind: 'none', why: 'checkout without an account or a customer' };
    }
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const customer = idOf(o.customer);
      if (!customer) return { kind: 'none', why: 'subscription without a customer' };
      const f = fromSubscription(o);
      const deleted = ev.type === 'customer.subscription.deleted';
      const pause = (o.pause_collection ?? null) as { resumes_at?: number | null } | null;
      /* a pause (the cancel screen's first offer) keeps the plan: our own status 'paused', until the day it ends */
      const status = deleted ? 'canceled' : pause && str(o.status) === 'active' ? 'paused' : str(o.status);
      const failing = status === 'past_due' || status === 'unpaid';
      const patch: Partial<Omit<Row, 'user_id'>> = {
        stripe_customer_id: customer,
        stripe_subscription_id: str(o.id),
        status,
        cancel_at_period_end: deleted ? false : o.cancel_at_period_end === true,
        /* a failing card starts the grace once (the first failure counts); anything else ends it */
        grace_until: failing ? new Date(graceEnd(at, earlier)).toISOString() : null,
        paused_until: pause && !deleted ? iso(pause.resumes_at) : null,
      };
      if (f.plan) patch.plan = f.plan;
      if (f.interval) patch.interval = f.interval;
      if (f.end) patch.current_period_end = f.end;
      return { kind: 'row', customer, user: str((o.metadata as Record<string, unknown> | undefined)?.user_id), patch };
    }
    case 'invoice.payment_failed': {
      const customer = idOf(o.customer);
      if (!customer) return { kind: 'none', why: 'invoice without a customer' };
      return { kind: 'row', customer, user: null, patch: { status: 'past_due', grace_until: new Date(graceEnd(at, earlier)).toISOString() } };
    }
    case 'invoice.paid':
    case 'invoice.payment_succeeded': {
      const customer = idOf(o.customer);
      if (!customer) return { kind: 'none', why: 'invoice without a customer' };
      /* a bill paid at the sale's half price takes one of the first 1,000 places (the server counts real places) */
      const ds = [o.discount, ...(((o.discounts as unknown[]) ?? []))].map((d) => (d as { coupon?: { id?: string } } | null)?.coupon?.id ?? (d as { discount?: { coupon?: { id?: string } } } | null)?.discount?.coupon?.id);
      const sale = ds.includes('repertoire_sale_half_off') && Number(o.amount_paid ?? 0) > 0;
      return { kind: 'row', customer, user: null, patch: { status: 'active', grace_until: null }, sale };
    }
    default:
      return { kind: 'none', why: 'not an event this app reads' };
  }
}
