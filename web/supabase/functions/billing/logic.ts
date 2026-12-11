/* What the billing function asks Stripe for, with no network, so a test can read it.
   Stripe's API takes form-encoded bodies with bracketed names. */
import { GROUP_SIZE, groupPrice, packKey, PLAN_IDS, priceCents, PLANS, priceKey, SALE_MONTHS, SALE_OFF, SONG_PACKS, type GroupKind, type Interval, type PlanId } from '../../../src/core/billing.ts';

export const APP = 'https://rcaldwell91.github.io/repertoire-pro/app/#/profile/billing';

/** nested values as Stripe's form encoding: a[b][0]=c */
export function form(o: Record<string, unknown>, prefix = ''): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null) continue;
    const name = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === 'object') out.push(...form(v as Record<string, unknown>, name));
    else out.push(`${encodeURIComponent(name)}=${encodeURIComponent(String(v))}`);
  }
  return out;
}

/** the products' prices, each with the lookup key the webhook reads the plan back from */
export function priceBodies(): { plan: PlanId; interval: Interval; body: string }[] {
  const out: { plan: PlanId; interval: Interval; body: string }[] = [];
  for (const plan of PLAN_IDS) {
    for (const interval of ['month', 'year'] as Interval[]) {
      out.push({
        plan, interval,
        body: form({
          currency: 'usd',
          unit_amount: priceCents(plan, interval),
          lookup_key: priceKey(plan, interval),
          recurring: { interval },
          product_data: { name: `Repertoire ${PLANS[plan].name} (test, placeholder name)` },
          metadata: { app: 'repertoire-pro', plan },
        }).join('&'),
      });
    }
  }
  return out;
}

/** the song packs: one-time prices, each with its own lookup key (placeholder sizes and prices) */
export function packBodies(): { id: string; body: string }[] {
  return SONG_PACKS.map((p) => ({
    id: p.id,
    body: form({
      currency: 'usd', unit_amount: Math.round(p.price * 100), lookup_key: packKey(p.id),
      product_data: { name: `Repertoire song pack: ${p.songs} new songs (test, placeholder)` },
      metadata: { app: 'repertoire-pro', pack: p.id, songs: p.songs },
    }).join('&'),
  }));
}

/** a group's price (duo or family) as a one-off Stripe price: the single price times the multiple, per interval */
export function groupPriceBody(plan: PlanId, interval: Interval, kind: GroupKind, how: 'signup' | 'later'): string {
  return form({
    currency: 'usd', unit_amount: Math.round(groupPrice(plan, interval, kind, how) * 100), recurring: { interval },
    lookup_key: `${plan}_${kind}${kind === 'duo' ? '_' + how : ''}_${interval === 'year' ? 'yearly' : 'monthly'}`,
    product_data: { name: `Repertoire ${PLANS[plan].name}, ${kind} of ${GROUP_SIZE[kind]} (test)` },
    metadata: { app: 'repertoire-pro', plan, group: kind, how },
  }).join('&');
}

/** the sale: half off for SALE_MONTHS months (a coupon), made once; whether a singer gets it is the server's count, not Stripe's */
export const SALE_COUPON = 'repertoire_sale_half_off';
export function saleCouponBody(): string {
  return form({ id: SALE_COUPON, percent_off: SALE_OFF * 100, duration: 'repeating', duration_in_months: SALE_MONTHS, name: 'Launch sale (test)' }).join('&');
}

export function checkoutBody(o: { price: string; user: string; email: string | null; customer: string | null; coupon?: string | null }): string {
  return form({
    mode: 'subscription',
    'line_items': [{ price: o.price, quantity: 1 }],
    success_url: APP + '?paid=1',
    cancel_url: APP + '?paid=0',
    client_reference_id: o.user,
    customer: o.customer ?? undefined,
    customer_email: o.customer ? undefined : o.email ?? undefined,
    /* never a Stripe trial: our trial is the server's own (trials table), so nothing is ever charged when it ends */
    subscription_data: { metadata: { user_id: o.user } },
    discounts: o.coupon ? [{ coupon: o.coupon }] : undefined,
    payment_method_collection: 'always',
  }).join('&');
}

/** the trial with a card (TRIAL_NEEDS_CARD on): Checkout in setup mode only saves the card. Nothing is bought, so nothing
    can be charged when the trial ends; the webhook starts the trial once the card is saved (once per account and per card). */
export function trialCardBody(o: { user: string; email: string | null; customer: string | null }): string {
  return form({
    mode: 'setup',
    currency: 'usd',
    payment_method_types: ['card'],
    success_url: APP + '?trial=1',
    cancel_url: APP + '?trial=0',
    client_reference_id: o.user,
    customer: o.customer ?? undefined,
    customer_creation: o.customer ? undefined : 'always',
    customer_email: o.customer ? undefined : o.email ?? undefined,
    metadata: { trial: '1', user_id: o.user },
  }).join('&');
}

/** the customer portal: cancel at the period's end in one tap, update the card, see invoices */
export function portalConfigBody(): string {
  return form({
    business_profile: { headline: 'Repertoire (test mode)' },
    features: {
      subscription_cancel: { enabled: true, mode: 'at_period_end', proration_behavior: 'none' },
      payment_method_update: { enabled: true },
      invoice_history: { enabled: true },
    },
    metadata: { app: 'repertoire-pro' },
  }).join('&');
}

/** the events the app reads (stripe-webhook/logic.ts change()) */
export const WEBHOOK_EVENTS = ['checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted', 'invoice.paid', 'invoice.payment_failed'] as const;
export function webhookBody(url: string): string {
  return form({ url, enabled_events: [...WEBHOOK_EVENTS], description: 'Repertoire (test mode)', metadata: { app: 'repertoire-pro' } }).join('&');
}

/** a song pack bought once (not a subscription) */
export function packCheckoutBody(o: { price: string; user: string; email: string | null; customer: string | null; pack: string }): string {
  return form({
    mode: 'payment',
    line_items: [{ price: o.price, quantity: 1 }],
    success_url: APP + '?paid=1',
    cancel_url: APP + '?paid=0',
    client_reference_id: o.user,
    customer: o.customer ?? undefined,
    customer_email: o.customer ? undefined : o.email ?? undefined,
    metadata: { pack: o.pack, user_id: o.user },
  }).join('&');
}

/* ---------------- the cancel screen (Robert, 9 Dec; Build 13): a pause first, then a discount, cancel always there ---------------- */

/** the day a pause of `months` ends, as Stripe's seconds: the same day that many months on */
export function pauseEnd(months: number, now: number): number {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() + months);
  return Math.floor(d.getTime() / 1000);
}
/** pause: nothing is charged until it ends (Stripe voids the bills meanwhile); the plan and everything are kept */
export function pauseBody(months: number, now: number): string {
  return form({ pause_collection: { behavior: 'void', resumes_at: pauseEnd(months, now) } }).join('&');
}
/** come back early from a pause */
export const resumeBody = (): string => 'pause_collection=';
/** the discount offered to stay: one coupon per amount and length, made once (placeholder amounts, Robert decides) */
export const keepCouponId = (percentOff: number, months: number): string => `repertoire_keep_${percentOff}_${months}`;
export function keepCouponBody(percentOff: number, months: number): string {
  return form({ id: keepCouponId(percentOff, months), percent_off: percentOff, duration: 'repeating', duration_in_months: months, name: `Stay: ${percentOff}% off for ${months} months (test)` }).join('&');
}
export const applyCouponBody = (coupon: string): string => form({ discounts: { 0: { coupon } } }).join('&');
/** cancel: at the end of what was paid for, at once, no more steps; nothing refunded (no refunds on our own product) */
export const cancelBody = (): string => 'cancel_at_period_end=true';
