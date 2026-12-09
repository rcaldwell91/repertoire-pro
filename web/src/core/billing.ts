/* Billing: the ONE settings file (Robert, 8 Dec, Big build 10, Part 4).
   TEST MODE ONLY: Stripe's sandbox. No live key is used or stored anywhere;
   the server functions refuse any key that does not start sk_test_ / rk_test_.

   BILLING_ON: switched off. With it off no singer sees a pay screen or a
   limit. Only the owner and the test accounts can open the billing screens
   (the server decides who, billing_allowed()), to test them.

   Every name, price and number below is a placeholder: Robert to decide.
   Who has which plan is decided on the server only, from Stripe's signed
   webhook (supabase/functions/stripe-webhook); this file only says what a
   plan means once the server has said it. */

type Env = { env?: Record<string, string | undefined> };
const env = (import.meta as unknown as Env).env ?? {};
export const BILLING_ON: boolean = env.VITE_BILLING_ON === '1';

export type PlanId = 'plan1' | 'plan2';
export type Interval = 'month' | 'year';
export type Access = 'free' | PlanId;

/** names and prices in US dollars: placeholder, Robert to decide */
export const PLANS: Readonly<Record<PlanId, { name: string; month: number; year: number }>> = {
  plan1: { name: 'Plan 1', month: 1, year: 10 }, // placeholder, Robert to decide
  plan2: { name: 'Plan 2', month: 2, year: 20 }, // placeholder, Robert to decide
};

/** days a failed card keeps the plan before the free limits apply: placeholder, Robert to decide */
export const GRACE_DAYS = 7;

/** the free tier's limits (Robert, 8 Dec): placeholders for the numbers, decided for the list */
export const FREE_LIMITS = {
  /** Coach me sessions a week */
  coachSessionsPerWeek: 1,
  /** days of the 30-day program a free singer gets */
  programDays: 7,
  /** songs split a month */
  splitsPerMonth: 1,
  /** AI messages a day */
  aiMessagesPerDay: 10,
  /** Free sing: usable, but takes can't be saved, loaded or sung over */
  freeSingTakes: false,
} as const;

/** The Stripe lookup key of each price; the webhook reads a plan back from it. */
export const priceKey = (plan: PlanId, interval: Interval): string => `${plan}_${interval === 'year' ? 'yearly' : 'monthly'}`;
export function fromPriceKey(key: string | null | undefined): { plan: PlanId; interval: Interval } | null {
  const m = /^(plan1|plan2)_(monthly|yearly)$/.exec(key ?? '');
  return m ? { plan: m[1] as PlanId, interval: m[2] === 'yearly' ? 'year' : 'month' } : null;
}
/** cents, for Stripe */
export const priceCents = (plan: PlanId, interval: Interval): number => Math.round(PLANS[plan][interval === 'year' ? 'year' : 'month'] * 100);

/* ---------------- what a plan gives ---------------- */

/** What a singer's access gives. Plan 1: today's caps (the owner's numbers on Team: AI, splits), and the skill wall stays.
    Plan 2: everything open (no skill wall). Free: the limits above. */
export interface Gives {
  readonly access: Access;
  /** the skill wall (levels open by passing checks) applies, when LOCKS_ON is on */
  readonly wall: boolean;
  readonly coachSessionsPerWeek: number | null;
  readonly programDays: number | null;
  readonly splitsPerMonth: number | null;
  readonly aiMessagesPerDay: number | null;
  readonly freeSingTakes: boolean;
  /** Voice care is always free; streak and singer level are remembered on every plan */
  readonly voiceCare: true;
}
export function gives(access: Access): Gives {
  if (access === 'free') {
    return { access, wall: true, coachSessionsPerWeek: FREE_LIMITS.coachSessionsPerWeek, programDays: FREE_LIMITS.programDays, splitsPerMonth: FREE_LIMITS.splitsPerMonth, aiMessagesPerDay: FREE_LIMITS.aiMessagesPerDay, freeSingTakes: FREE_LIMITS.freeSingTakes, voiceCare: true };
  }
  return { access, wall: access === 'plan1', coachSessionsPerWeek: null, programDays: null, splitsPerMonth: null, aiMessagesPerDay: null, freeSingTakes: true, voiceCare: true };
}

/* ---------------- who has what, from the account's row ---------------- */

/** the account's subscription row, as the server keeps it (stripe-webhook) */
export interface Subscription {
  readonly plan: PlanId;
  readonly interval: Interval;
  /** Stripe's status for it */
  readonly status: 'trialing' | 'active' | 'past_due' | 'unpaid' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'paused';
  /** end of the period paid for, ms since 1970 */
  readonly periodEnd: number | null;
  /** a failed card: the plan is kept until here, then the free limits */
  readonly graceUntil: number | null;
  /** cancelled, but paid until the period ends */
  readonly cancelsAtEnd: boolean;
}

/** which access a row gives at a moment; the server's plan_access() says the same (a test holds them together) */
export function accessOf(sub: Subscription | null, now: number): Access {
  if (!sub) return 'free';
  const paidTo = sub.periodEnd ?? 0;
  switch (sub.status) {
    case 'active':
    case 'trialing':
      /* paid until the period ends; a renewal moves it on (the webhook), a missed one falls to free after the grace */
      return now <= paidTo || (sub.graceUntil !== null && now <= sub.graceUntil) ? sub.plan : 'free';
    case 'past_due':
    case 'unpaid':
      return sub.graceUntil !== null && now <= sub.graceUntil ? sub.plan : 'free';
    case 'canceled':
      /* ended; what was paid for still stands until the period's end */
      return now <= paidTo ? sub.plan : 'free';
    default:
      return 'free';
  }
}

/** a failed card: the day the grace ends (the first failure counts; later retries don't move it) */
export function graceEnd(failedAt: number, earlier: number | null): number {
  return earlier !== null && earlier > failedAt ? earlier : failedAt + GRACE_DAYS * 86400e3;
}

/* ---------------- who may open the billing screens ---------------- */

/** the test accounts that may open the billing screens with BILLING_ON off (the server holds the same list, billing_allowed()) */
export const TEST_ACCOUNTS = ['rp-test@example.com', 'rp-test2@example.com', 'rp-coach@example.com'] as const;

/** the weeks and months the limits count in: Monday to Sunday on the phone's calendar, and calendar months */
export function weekKey(ms: number): string {
  const d = new Date(ms);
  const day = (d.getDay() + 6) % 7;
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day, 12);
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
}
