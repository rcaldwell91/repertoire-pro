import { useEffect, useState } from 'react';
import { readEveryLevelOpenFrom, readFreeSetFrom } from '../core/levels';
import { bandOfSingerLevel, inWeeklySet } from '../core/weekly';
import { readLevelCapFrom, singerLevel } from './levels';
import { BILLING_ON, gives, lockedBy, offerShown, weekKey, type Access, type Feature, type Gives, type Interval, type OfferMoment, type PlanId } from '../core/billing';
import { LOCKS_ON } from '../core/settings';
import { SUPABASE_KEY, SUPABASE_URL } from './config';
import { accessToken, onUser, supabase, user } from './auth';

/* Billing, TEST MODE ONLY (Big build 10, Part 4). Who has which plan is what
   the server says (my_plan, from Stripe's signed webhook); the phone only
   asks and shows it. With BILLING_ON off nobody sees a pay screen or a limit;
   the owner and the test accounts (the server's call) can open the billing
   screen, and may switch "try the limits" on for themselves to test them. */

export interface MyPlan {
  readonly billing_on: boolean;
  readonly can_open: boolean;
  readonly access: Access;
  readonly plan: PlanId | null;
  readonly interval: Interval | null;
  readonly status: string | null;
  readonly renews_at: string | null;
  readonly ends_at: string | null;
  readonly grace_until: string | null;
  readonly has_customer: boolean;
  /** a paused subscription keeps everything until then (Big build 12) */
  readonly paused_until?: string | null;
  /** when they first paid (the cancel screen's discount depends on how long; Build 13) */
  readonly paying_since?: string | null;
  /** their paid data after a plan ends: shown, hidden (kept until delete_on; warn in the last week), or deleted (Build 13) */
  /** their sale place, if they have one (Build 13): ends a year after, and they are told a month before */
  readonly sale?: { readonly n: number; readonly ends_at: string; readonly tell: boolean } | null;
  /** whether they are in a duo or family (Build 13) */
  readonly group?: boolean;
  readonly data?: { readonly state: 'shown' | 'hidden' | 'deleted'; readonly delete_on?: string; readonly warn?: boolean } | null;
  /** this account's one trial, if it had one (Big build 12) */
  readonly trial?: { readonly started_at: string; readonly ends_at: string; readonly running: boolean; readonly choice: 'pay' | 'free' | null } | null;
}

let mine: MyPlan | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

/* The owner and the test accounts can preview each plan on their own phone: the app then behaves as that plan.
   Only the app's own limits and screens follow it; what the server enforces (new songs, AI messages, saved takes)
   still follows the account's real plan. */
const PREVIEW = 'rp.billing.preview';
export type PreviewAs = Access | null;
export function previewAs(): PreviewAs {
  try {
    const v = localStorage.getItem(PREVIEW);
    return v === 'free' || v === '1' ? 'free' : v === 'planA' || v === 'planB' || v === 'planC' ? v : null;
  } catch {
    return null;
  }
}
export const previewOn = (): boolean => previewAs() !== null;
export function setPreviewAs(a: PreviewAs): void {
  try {
    if (a) localStorage.setItem(PREVIEW, a);
    else localStorage.removeItem(PREVIEW);
  } catch {
    /* nothing to keep it in */
  }
  tell();
}

/** ask the server what this account has; null when signed out or the server can't say (then nothing is limited) */
export async function loadPlan(): Promise<MyPlan | null> {
  try {
    const { data: s } = await supabase.auth.getSession();
    if (!s.session) mine = null;
    else {
      /* with billing on, the server starts a new singer's trial first when TRIAL_AT_SIGNUP is on (its own copy decides), then answers as my_plan */
      const { data, error } = await supabase.rpc(BILLING_ON ? 'ensure_signup_trial' : 'my_plan');
      mine = error || !data ? null : (data as MyPlan);
    }
  } catch {
    mine = null;
  }
  tell();
  return mine;
}
export const planNow = (): MyPlan | null => mine;

/** whether limits apply to this person at all: the build has billing on (and the server too), or this owner/test account switched "try the limits" on */
export function limitsActive(): boolean {
  if (!mine) return false;
  if (BILLING_ON && mine.billing_on) return true;
  return mine.can_open && previewOn();
}
/** the access that applies to this person now: the one they are previewing (owner and test accounts), else the server's; null when no limit applies */
export function accessNow(): Access | null {
  if (!limitsActive() || !mine) return null;
  return mine.can_open && !(BILLING_ON && mine.billing_on) ? previewAs() ?? mine.access : mine.access;
}
/** what this person gets now; everything, when no limit applies to them */
export function givesNow(): Gives | null {
  const a = accessNow();
  return a ? gives(a) : null;
}

/* levels above the free placement are hidden while scores aren't kept (Build 13) */
readLevelCapFrom(() => accessNow() === 'free');
/* Plan C opens every level, when limits apply to this person and the server says Plan C */
readEveryLevelOpenFrom(() => accessNow() === 'planC');
/* The free plan: only this week's set (2 exercises, 2 warm-ups, 2 lessons from the singer's band) is open, with what is always open (Robert, 9 Dec) */
readFreeSetFrom((kind, id) => {
  if (accessNow() !== 'free') return true;
  const band = bandOfSingerLevel(singerLevel());
  return inWeeklySet(kind, id, band, weekKey(Date.now())) ? (band === 'beginner' ? 4 : 8) : false;
});

/** a trial that ended with no answer yet: the singer is asked once, pay or free; no answer means free (Big build 12).
    Only where billing reaches this person: billing on, or an owner or test account testing it. */
export function trialToAnswer(p: MyPlan | null = mine): boolean {
  if (!p?.trial || p.trial.running || p.trial.choice) return false;
  if (p.access !== 'free') return false;
  return (BILLING_ON && p.billing_on) || p.can_open;
}
/** a feature above this person's plan, with the locks on: the plan that has it (Build 13) */
export const lockedNow = (f: Feature): PlanId | null => lockedBy(accessNow(), f, LOCKS_ON);
/** whether a plan is offered to this person at this moment (Build 13) */
export const offerNow = (m: OfferMoment): boolean => offerShown(m, { billingOn: BILLING_ON, serverOn: !!mine?.billing_on, access: mine?.access ?? null, locksOn: LOCKS_ON });

/** a plan that ended with data held (Build 13): told, with the day it goes and a download. Only where billing reaches
    this person (billing on, or an owner or test account testing it). */
/** their sale's half price ends soon (Build 13): told a month before, where billing reaches them */
export function saleEnding(p: MyPlan | null = mine): string | null {
  if (!p?.sale?.tell) return null;
  if (!((BILLING_ON && p.billing_on) || p.can_open)) return null;
  return p.sale.ends_at;
}
export function planEnded(p: MyPlan | null = mine): { deleteOn: string; warn: boolean } | null {
  if (!p?.data || p.data.state !== 'hidden' || !p.data.delete_on) return null;
  if (!((BILLING_ON && p.billing_on) || p.can_open)) return null;
  return { deleteOn: p.data.delete_on, warn: !!p.data.warn };
}

/** start this account's one trial without a card (the server refuses a second, or when a card is needed) */
export async function startTrial(): Promise<boolean> {
  const { data, error } = await supabase.rpc('start_trial');
  if (error || !data) return false;
  mine = data as MyPlan;
  tell();
  return true;
}
/** the singer's answer at a trial's end */
export async function answerTrial(choice: 'pay' | 'free'): Promise<boolean> {
  const { error } = await supabase.rpc('trial_choose', { p_choice: choice });
  if (!error) await loadPlan();
  return !error;
}

/** told whenever the plan (or the plan being previewed) changes */
export function onPlan(f: () => void): () => void {
  listeners.add(f);
  return () => void listeners.delete(f);
}
export function usePlan(): MyPlan | null {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    listeners.add(f);
    return () => void listeners.delete(f);
  }, []);
  return mine;
}

/** keep the plan fresh: at start and whenever someone signs in or out */
export function startBilling(): void {
  const go = () => {
    if (!user()) {
      mine = null;
      tell();
    } else void loadPlan(); /* one small question at start: a trial that ended is asked about on Home (Big build 12) */
  };
  go();
  onUser(go);
}

/* ---------------- the functions that talk to Stripe (the server holds the key) ---------------- */

export type BillingError = 'signed_out' | 'not_allowed' | 'not_ready' | 'no_customer' | 'live_key_refused' | 'owner_only' | 'had_trial' | 'bad_request' | 'failed' | 'offline';
export async function askBilling(body: Record<string, unknown>): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; why: BillingError }> {
  const token = user() ? await accessToken() : null;
  if (!token) return { ok: false, why: 'signed_out' };
  try {
    const r = await fetch(SUPABASE_URL + '/functions/v1/billing', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token, apikey: SUPABASE_KEY, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const j = (await r.json().catch(() => null)) as Record<string, unknown> | null;
    if (r.ok && j && !j.error) return { ok: true, data: j };
    const why = String(j?.error ?? '') as BillingError;
    return { ok: false, why: ['not_allowed', 'not_ready', 'no_customer', 'live_key_refused', 'owner_only', 'had_trial', 'bad_request', 'signed_out'].includes(why) ? why : 'failed' };
  } catch {
    return { ok: false, why: 'offline' };
  }
}

/** the owner's counts for the Team overview; null when the server won't say (not the owner, or not set up yet) */
export async function billingOverview(): Promise<{ planA: number; planB: number; planC: number; in_grace: number; billing_on: boolean; sale?: number; sale_limit?: number } | null> {
  try {
    const { data, error } = await supabase.rpc('billing_overview');
    const d = data as { planA?: unknown; planB?: unknown; planC?: unknown; in_grace?: unknown } | null;
    return error || !d || typeof d.planA !== 'number' || typeof d.planB !== 'number' || typeof d.planC !== 'number' || typeof d.in_grace !== 'number' ? null : (data as { planA: number; planB: number; planC: number; in_grace: number; billing_on: boolean });
  } catch {
    return null;
  }
}
