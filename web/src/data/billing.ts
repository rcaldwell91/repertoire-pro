import { useEffect, useState } from 'react';
import { readEveryLevelOpenFrom, readFreeSetFrom } from '../core/levels';
import { bandOfSingerLevel, inWeeklySet } from '../core/weekly';
import { singerLevel } from './levels';
import { BILLING_ON, gives, weekKey, type Access, type Gives, type Interval, type PlanId } from '../core/billing';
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
      const { data, error } = await supabase.rpc('my_plan');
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

/* Plan C opens every level, when limits apply to this person and the server says Plan C */
readEveryLevelOpenFrom(() => accessNow() === 'planC');
/* The free plan: only this week's set (2 exercises, 2 warm-ups, 2 lessons from the singer's band) is open, with what is always open (Robert, 9 Dec) */
readFreeSetFrom((kind, id) => {
  if (accessNow() !== 'free') return true;
  const band = bandOfSingerLevel(singerLevel());
  return inWeeklySet(kind, id, band, weekKey(Date.now())) ? (band === 'beginner' ? 4 : 8) : false;
});

export function usePlan(): MyPlan | null {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((n) => n + 1);
    listeners.add(f);
    return () => void listeners.delete(f);
  }, []);
  return mine;
}

/** keep the plan fresh: at start and whenever someone signs in or out, but only where it can matter */
export function startBilling(): void {
  const go = () => {
    if (!user()) {
      mine = null;
      tell();
    } else if (BILLING_ON || previewOn()) void loadPlan();
  };
  go();
  onUser(go);
}

/* ---------------- the functions that talk to Stripe (the server holds the key) ---------------- */

export type BillingError = 'signed_out' | 'not_allowed' | 'not_ready' | 'no_customer' | 'live_key_refused' | 'owner_only' | 'failed' | 'offline';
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
    return { ok: false, why: ['not_allowed', 'not_ready', 'no_customer', 'live_key_refused', 'owner_only', 'signed_out'].includes(why) ? why : 'failed' };
  } catch {
    return { ok: false, why: 'offline' };
  }
}

/** the owner's counts for the Team overview; null when the server won't say (not the owner, or not set up yet) */
export async function billingOverview(): Promise<{ planA: number; planB: number; planC: number; in_grace: number; billing_on: boolean } | null> {
  try {
    const { data, error } = await supabase.rpc('billing_overview');
    const d = data as { planA?: unknown; planB?: unknown; planC?: unknown; in_grace?: unknown } | null;
    return error || !d || typeof d.planA !== 'number' || typeof d.planB !== 'number' || typeof d.planC !== 'number' || typeof d.in_grace !== 'number' ? null : (data as { planA: number; planB: number; planC: number; in_grace: number; billing_on: boolean });
  } catch {
    return null;
  }
}
