/* Billing: the ONE settings file (Robert, 8 and 9 Dec, Big builds 10 to 12).
   TEST MODE ONLY: Stripe's sandbox. No live key is used or stored anywhere;
   the server functions refuse any key that does not start sk_test_ / rk_test_.

   BILLING_ON: switched off. With it off no singer sees a price, a limit, a
   lock or an upgrade line. Only the owner and the test accounts can open the
   billing screens and preview each plan (the server decides who,
   billing_allowed()). LOCKS_ON (core/settings) is a second switch, also off.

   Every name, price and number below is a placeholder: Robert to decide
   (the 9 Dec numbers are Robert's own; the names Plan A, Plan B, Plan C are
   placeholders). Who has which plan is decided on the server only, from
   Stripe's signed webhook (supabase/functions/stripe-webhook) or a trial the
   server started; this file only says what a plan means once the server has
   said it. The database keeps a copy of the few numbers it enforces (the
   money-plan script); a unit test holds the two together. */

type Env = { env?: Record<string, string | undefined> };
const env = (import.meta as unknown as Env).env ?? {};
export const BILLING_ON: boolean = env.VITE_BILLING_ON === '1';

export type PlanId = 'planA' | 'planB' | 'planC';
export type Interval = 'month' | 'year';
export type Access = 'free' | PlanId;
export const PLAN_IDS: readonly PlanId[] = ['planA', 'planB', 'planC'];

/** names and prices in US dollars: placeholder names, Robert's prices (9 Dec) */
export const PLANS: Readonly<Record<PlanId, { name: string; month: number; year: number }>> = {
  planA: { name: 'Plan A', month: 9.99, year: 59.99 }, // name: placeholder, Robert to decide
  planB: { name: 'Plan B', month: 19.99, year: 119.99 }, // name: placeholder, Robert to decide
  planC: { name: 'Plan C', month: 29.99, year: 179.99 }, // name: placeholder, Robert to decide
};

/** days a failed card keeps the plan before the free plan applies (Robert, 8 Dec) */
export const GRACE_DAYS = 7;
/** days the paid data of someone who stopped paying is hidden and kept, then deleted for good (Robert, 9 Dec) */
export const KEEP_DAYS = 30;
/** days of warning before the deletion: placeholder, Robert to decide */
export const WARN_DAYS = 7;

/* ---------------- the trial: one trial, controlled by settings (Robert, 9 Dec, hasn't chosen the style) ---------------- */

/* Robert's choice, 10 Dec (Build 13): 14 days, no card, at sign-up, 5 new songs. Still off with billing. */
/** days of the trial: 7 or 14 */
export const TRIAL_DAYS: 7 | 14 = 14;
/** on: a card is added to start, and nothing is ever charged automatically; after the last day the singer chooses to
    start paying or go to free; no answer means free. off: no card (Robert, 10 Dec). */
export const TRIAL_NEEDS_CARD = false;
/** on: every new singer starts on Plan C for the trial days with no card, then picks a plan or drops to free (Robert, 10 Dec: on) */
export const TRIAL_AT_SIGNUP = true;
/** new songs allowed during a trial */
export const TRIAL_SPLITS = 5;
/** the plan a trial gives */
export const TRIAL_PLAN: PlanId = 'planC';

/* ---------------- stopping, pausing, offers (Robert, 9 Dec) ---------------- */

/** months a pause can be: placeholder, Robert to decide */
export const PAUSE_MONTHS: readonly number[] = [1, 2, 3];
/** the discount offered after a pause is declined, by how long they have been paying: placeholder, Robert decides.
    Each row: from this many days of paying, this percent off the next 3 months. */
export const CANCEL_DISCOUNTS: ReadonlyArray<{ fromDays: number; percentOff: number; months: number }> = [
  { fromDays: 0, percentOff: 0, months: 0 },
  { fromDays: 60, percentOff: 20, months: 3 },
  { fromDays: 180, percentOff: 30, months: 3 },
];

/* ---------------- duo and family (Robert, 9 Dec): multiples of the single price ---------------- */

export const GROUP_PRICE = {
  /** two singers signing up together: 1.5 times the single price */
  duoAtSignup: 1.5,
  /** adding a second singer to an existing paid account later: 1.8 times */
  duoAddLater: 1.8,
  /** a family of four: 2.5 times */
  family: 2.5,
} as const;
export type GroupKind = 'duo' | 'family';
export const GROUP_SIZE: Readonly<Record<GroupKind, number>> = { duo: 2, family: 4 };
/** the price of a group, per interval, from a single plan's price */
export function groupPrice(plan: PlanId, interval: Interval, kind: GroupKind, how: 'signup' | 'later' = 'signup'): number {
  const single = PLANS[plan][interval === 'year' ? 'year' : 'month'];
  const k = kind === 'family' ? GROUP_PRICE.family : how === 'later' ? GROUP_PRICE.duoAddLater : GROUP_PRICE.duoAtSignup;
  return Math.round(single * k * 100) / 100;
}

/* ---------------- the sale (Robert, 9 Dec) ---------------- */

/** the first this many paying singers get the sale price: the real count from the server, never a made-up one */
export const SALE_FIRST = 1000;
/** the share off */
export const SALE_OFF = 0.5;
/** months the sale price lasts for each of them */
export const SALE_MONTHS = 12;
/** days before the sale price ends that each of them is told: placeholder, Robert to decide */
export const SALE_TELL_DAYS = 30;

/* ---------------- song packs: extra new songs, sold in packs, not singles ---------------- */

/** placeholder sizes and prices, Robert to decide */
export const SONG_PACKS: ReadonlyArray<{ id: string; songs: number; price: number }> = [
  { id: 'pack5', songs: 5, price: 4.99 },
  { id: 'pack15', songs: 15, price: 12.99 },
  { id: 'pack40', songs: 40, price: 29.99 },
];

/* ---------------- when a plan is offered: each moment its own setting, all only with BILLING_ON ---------------- */

export const OFFER = {
  /** after the range test */
  afterRange: true,
  /** after a first passed level check */
  afterFirstCheck: true,
  /** on tapping a locked thing (needs LOCKS_ON too) */
  onLocked: true,
} as const;

/* ---------------- what each plan gives ---------------- */

/** how a singer gets levels */
export type LevelWay =
  /** free: placed at Beginner 1 or Intermediate 1 by the placement test; no leveling up */
  | 'placed'
  /** Plan A: Beginner and Intermediate by passing checks, plus Advanced 1 and 2 and Expert 1 and 2 for singers who test into them */
  | 'checks-capped'
  /** Plan B: all 16 by passing checks */
  | 'checks'
  /** Plan C: every level open, no checks */
  | 'open';

export interface Gives {
  readonly access: Access;
  readonly levelWay: LevelWay;
  /** the app remembers: scores, saved takes, leveling up, weekly wrap-ups, monthly measures */
  readonly remembers: boolean;
  /** free: the weekly set (2 exercises, 2 warm-ups, 2 lessons from the singer's band); paid: the plan's levels */
  readonly weeklySet: boolean;
  /** Coach me every day (paid) or once a week (free), built only from what they have open */
  readonly coachMeEveryDay: boolean;
  readonly coachMePerWeek: number | null;
  /** days of the 30-day program; null: the whole program */
  readonly programDays: number | null;
  /** the preset programs (15, 30 and 60 days) */
  readonly presetPrograms: boolean;
  /** the AI lesson plan, and how many changes to it a day */
  readonly aiPlan: boolean;
  readonly planChangesPerDay: number;
  readonly aiMessagesPerDay: number;
  /** Practice a part of a song (Plan B and C) */
  readonly practicePart: boolean;
  /** Prepare for a performance (Plan C) */
  readonly performancePrep: boolean;
  /** singing over saved takes in Free sing; free: takes can't be saved, loaded or sung over */
  readonly singOver: boolean;
  /** playlists (Build 16, Part 5): songs to listen to on every plan; takes playlists (Plan A and up); practice
      playlists, the singer's own routines (Plan B and up) */
  readonly takesPlaylists: boolean;
  readonly practicePlaylists: boolean;
  /** songs on the list, new songs a month, saved takes (null: no limit; 0: none) */
  readonly songsOnList: number;
  readonly newSongsPerMonth: number;
  readonly savedTakes: number | null;
  /** Voice care, the daily warm-up and the range test are always open; the streak is always kept */
  readonly alwaysOpen: true;
}

const FREE: Gives = {
  access: 'free', levelWay: 'placed', remembers: false, weeklySet: true, coachMeEveryDay: false, coachMePerWeek: 1, programDays: 3, presetPrograms: false,
  aiPlan: false, planChangesPerDay: 0, aiMessagesPerDay: 2, practicePart: false, performancePrep: false, singOver: false, takesPlaylists: false, practicePlaylists: false,
  songsOnList: 2, newSongsPerMonth: 2, savedTakes: 0, alwaysOpen: true,
};
const PAID: Readonly<Record<PlanId, Gives>> = {
  planA: { ...FREE, access: 'planA', levelWay: 'checks-capped', remembers: true, weeklySet: false, coachMeEveryDay: true, coachMePerWeek: null, programDays: null, presetPrograms: true,
    aiPlan: true, planChangesPerDay: 1, aiMessagesPerDay: 20, singOver: true, takesPlaylists: true, songsOnList: 5, newSongsPerMonth: 5, savedTakes: 25 },
  planB: { ...FREE, access: 'planB', levelWay: 'checks', remembers: true, weeklySet: false, coachMeEveryDay: true, coachMePerWeek: null, programDays: null, presetPrograms: true,
    aiPlan: true, planChangesPerDay: 3, aiMessagesPerDay: 50, practicePart: true, singOver: true, takesPlaylists: true, practicePlaylists: true, songsOnList: 10, newSongsPerMonth: 10, savedTakes: 50 },
  planC: { ...FREE, access: 'planC', levelWay: 'open', remembers: true, weeklySet: false, coachMeEveryDay: true, coachMePerWeek: null, programDays: null, presetPrograms: true,
    aiPlan: true, planChangesPerDay: 5, aiMessagesPerDay: 50, practicePart: true, performancePrep: true, singOver: true, takesPlaylists: true, practicePlaylists: true, songsOnList: 25, newSongsPerMonth: 25, savedTakes: null },
};
export function gives(access: Access): Gives {
  return access === 'free' ? FREE : PAID[access];
}

/** the levels a plan lets a singer reach by checks (Plan A: Beginner and Intermediate, 1 to 8; Plan A also lets a singer test
    into 9, 10, 13 and 14; Plan B: all 16; Plan C: every level is open) */
export const PLAN_A_TEST_INTO: readonly number[] = [9, 10, 13, 14];
export function levelReachable(access: Access, level: number): boolean {
  const g = gives(access);
  if (g.levelWay === 'open' || g.levelWay === 'checks') return level >= 1 && level <= 16;
  if (g.levelWay === 'checks-capped') return (level >= 1 && level <= 8) || PLAN_A_TEST_INTO.includes(level);
  return level === 1 || level === 5; // free: placed at Beginner 1 or Intermediate 1, no leveling up
}
/** a level check is offered when the plan lets the singer reach the level and the plan makes them pass checks for it */
export function checkOffered(access: Access, level: number): boolean {
  const g = gives(access);
  if (g.levelWay === 'open') return false;
  if (g.levelWay === 'placed') return level === 5; // the placement test into Intermediate 1
  return levelReachable(access, level);
}

/** the plan a feature is on: the first plan that has it, for the line "On {plan name}." (a draft line) */
export type Feature = 'practicePart' | 'performancePrep' | 'presetPrograms' | 'aiPlan' | 'singOver' | 'remembers' | 'coachMeEveryDay' | 'takesPlaylists' | 'practicePlaylists';
export function planWith(feature: Feature): PlanId {
  return PLAN_IDS.find((p) => gives(p)[feature]) as PlanId;
}

/* ---------------- songs: the list, new songs, saved takes ---------------- */

/** may another song go on the list */
export function songListHasRoom(access: Access, onList: number): boolean {
  return onList < gives(access).songsOnList;
}
/** new songs a month left, counted on the server per account; a trial has its own number */
export function newSongsLeft(access: Access, usedThisMonth: number, trial = false): number {
  const cap = trial ? TRIAL_SPLITS : gives(access).newSongsPerMonth;
  return Math.max(0, cap - usedThisMonth);
}
/** may another take be saved */
export function savedTakeHasRoom(access: Access, saved: number): boolean {
  const cap = gives(access).savedTakes;
  return cap === null || saved < cap;
}

/** The Stripe lookup key of each price; the webhook reads a plan back from it. */
export const priceKey = (plan: PlanId, interval: Interval): string => `${plan}_${interval === 'year' ? 'yearly' : 'monthly'}`;
export function fromPriceKey(key: string | null | undefined): { plan: PlanId; interval: Interval } | null {
  const m = /^(planA|planB|planC)_(monthly|yearly)$/.exec(key ?? '');
  return m ? { plan: m[1] as PlanId, interval: m[2] === 'yearly' ? 'year' : 'month' } : null;
}
/** cents, for Stripe */
export const priceCents = (plan: PlanId, interval: Interval): number => Math.round(PLANS[plan][interval === 'year' ? 'year' : 'month'] * 100);
/** a song pack's Stripe lookup key */
export const packKey = (id: string): string => `songpack_${id}`;

/* ---------------- who has what, from the account's row ---------------- */

/** the account's subscription row, as the server keeps it (stripe-webhook) */
export interface Subscription {
  readonly plan: PlanId;
  readonly interval: Interval;
  /** Stripe's status for it */
  readonly status: 'trialing' | 'active' | 'past_due' | 'unpaid' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'paused';
  /** end of the period paid for, ms since 1970 */
  readonly periodEnd: number | null;
  /** a failed card: the plan is kept until here, then the free plan */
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
    case 'paused':
      /* a paused account keeps everything (Robert, 9 Dec) */
      return sub.plan;
    default:
      return 'free';
  }
}

/** a trial the server started: it gives Plan C until it ends */
export interface Trial {
  readonly startedAt: number;
  readonly endsAt: number;
}
export const trialEnd = (startedAt: number, days: number = TRIAL_DAYS): number => startedAt + days * 86400e3;
/** access with a trial taken into account: a paid plan wins; otherwise a running trial gives Plan C; otherwise free */
export function accessWithTrial(sub: Subscription | null, trial: Trial | null, now: number): Access {
  const paid = accessOf(sub, now);
  if (paid !== 'free') return paid;
  return trial && now >= trial.startedAt && now <= trial.endsAt ? TRIAL_PLAN : 'free';
}
/** a trial is allowed once per account (and once per card when one is used) */
export function mayStartTrial(hadTrial: boolean, cardFingerprintSeenBefore: boolean, usesCard: boolean): boolean {
  return !hadTrial && !(usesCard && cardFingerprintSeenBefore);
}
/** after the last day of a trial with TRIAL_NEEDS_CARD on: nothing is charged by itself; the singer chooses, and no answer means free */
export function afterTrial(choice: 'pay' | 'free' | null): 'pay' | 'free' {
  return choice === 'pay' ? 'pay' : 'free';
}

/** a failed card: the day the grace ends (the first failure counts; later retries don't move it) */
export function graceEnd(failedAt: number, earlier: number | null): number {
  return earlier !== null && earlier > failedAt ? earlier : failedAt + GRACE_DAYS * 86400e3;
}

/* ---------------- stopping paying: hidden, kept 30 days, then deleted ---------------- */

/** what stopping paying does to a singer's paid data on a given day, counting from the day the plan ended */
export type DataState = 'shown' | 'hidden' | 'deleted';
export function dataState(stoppedAt: number | null, now: number): DataState {
  if (stoppedAt === null || now < stoppedAt) return 'shown';
  return now < stoppedAt + KEEP_DAYS * 86400e3 ? 'hidden' : 'deleted';
}
/** the day the deletion happens, and whether the warning is due */
export const deleteOn = (stoppedAt: number): number => stoppedAt + KEEP_DAYS * 86400e3;
export const warningDue = (stoppedAt: number, now: number): boolean => dataState(stoppedAt, now) === 'hidden' && now >= deleteOn(stoppedAt) - WARN_DAYS * 86400e3;

/** the offer on the cancel screen: a pause first, then a discount that depends on how long they've been paying */
export function cancelOffers(daysPaying: number): { pause: readonly number[]; discount: { percentOff: number; months: number } | null } {
  const row = [...CANCEL_DISCOUNTS].reverse().find((d) => daysPaying >= d.fromDays);
  return { pause: PAUSE_MONTHS, discount: row && row.percentOff > 0 ? { percentOff: row.percentOff, months: row.months } : null };
}

/* ---------------- the sale ---------------- */

/** the sale price: half off, for SALE_MONTHS, for the first SALE_FIRST paying singers (the count is the server's) */
export function salePrice(price: number): number {
  return Math.round(price * (1 - SALE_OFF) * 100) / 100;
}
/** is a sale slot open, from the real count of singers who have a slot */
export function saleOpen(slotsTaken: number): boolean {
  return slotsTaken < SALE_FIRST;
}
/** the day a singer's sale price ends, from the day they first paid */
export function saleEnds(firstPaidAt: number): number {
  const d = new Date(firstPaidAt);
  d.setUTCMonth(d.getUTCMonth() + SALE_MONTHS);
  return d.getTime();
}
export const saleTellFrom = (endsAt: number): number => endsAt - SALE_TELL_DAYS * 86400e3;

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

/* ---------------- locked things stay visible; when a plan is offered (Robert, 9 Dec; Build 13) ---------------- */

/** a feature above this access: the plan that has it, shown as "On {plan name}." (only with the locks on) */
export function lockedBy(access: Access | null, f: Feature, locksOn: boolean): PlanId | null {
  if (!locksOn || !access || gives(access)[f]) return null;
  return planWith(f);
}
export type OfferMoment = keyof typeof OFFER;
/** whether a plan is offered at this moment: billing on (the app and the server), a free singer, that moment's setting on.
    Never while singing: the moments are a finished range test, a first passed level check and a tap on a locked thing. */
export function offerShown(m: OfferMoment, o: { billingOn: boolean; serverOn: boolean; access: Access | null; locksOn: boolean }): boolean {
  if (!o.billingOn || !o.serverOn || o.access !== 'free' || !OFFER[m]) return false;
  return m === 'onLocked' ? o.locksOn : true;
}
