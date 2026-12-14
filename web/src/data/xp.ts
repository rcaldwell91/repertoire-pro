import { useEffect, useState } from 'react';
import { EXERCISES, type Level } from '../core/exercises';
import { dayOf } from '../core/streak';
import { addEvent, barOf, mergeEvents, readXpSettings, XP_DEFAULT, xpFor, xpItem, xpKindOf, type XpDone, type XpEvent, type XpSettings } from '../core/xp';
import { onUser, supabase, user } from './auth';
import { givesNow, onPlan } from './billing';
import { levelSince, missedToday, onLevel, paidHeld, singerLevel } from './levels';
import type { ResultRow } from '../core/results';
import { readSavedBy } from './results';

/* XP (Robert, 13 Dec, Build 15, Part 9): kept on the phone the moment it is earned, and on the account (the
   xp_events table, through add_xp) now or when the phone is next online: counted once, sent later, as scores are.
   Each account's XP is its own on a shared phone; XP earned signed out stays on the phone. The free plan does not
   level (only where limits apply: billing on); while locks are off, everyone levels. */

interface Kept extends XpEvent {
  /** on the account */
  readonly sent?: boolean;
}
const KEY = (me: string | null) => 'rp.xp.' + (me ?? 'out');
function read(me: string | null): Kept[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY(me)) || '[]');
    return Array.isArray(v) ? v.filter((e) => e && typeof e.day === 'string' && typeof e.item === 'string' && typeof e.xp === 'number') : [];
  } catch {
    return [];
  }
}
function write(me: string | null, list: readonly Kept[]): void {
  try {
    localStorage.setItem(KEY(me), JSON.stringify(list));
  } catch {
    /* nothing to keep it in */
  }
}
const listeners = new Set<() => void>();
const told = () => listeners.forEach((f) => f());
export function onXp(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/* ---------------- the numbers (public/xp.json) ---------------- */
let settings: XpSettings = XP_DEFAULT;
export const xpSettings = (): XpSettings => settings;
let loaded = false;
export async function loadXpSettings(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    const r = await fetch(new URL('xp.json', document.baseURI).href, { cache: 'no-cache' });
    const v = readXpSettings(await r.json());
    if (v) {
      settings = v;
      told();
    }
  } catch {
    /* the numbers built in */
  }
}

/* ---------------- earning ---------------- */
/** no leveling on the free plan (only where limits apply) */
const levels = (): boolean => givesNow()?.remembers !== false;

/** Something was done: its XP for today, kept at once. Says how much was added (0 when it had already counted). */
export function earn(d: XpDone): number {
  if (!levels()) return 0;
  const me = user()?.id ?? null;
  const now = new Date();
  const e: XpEvent = { day: dayOf(now), item: xpItem(d), xp: xpFor(d, settings), at: now.toISOString() };
  if (e.xp <= 0) return 0;
  const before = read(me);
  const was = before.find((x) => x.day === e.day && x.item === e.item)?.xp ?? 0;
  const { list, changed } = addEvent(before, e);
  if (!changed) return 0;
  /* changed: to be sent (again, if it was) */
  write(me, (list as Kept[]).map((x) => (x.day === e.day && x.item === e.item ? { ...x, sent: false } : x)));
  told();
  void sendXp();
  return e.xp - was;
}

/** a saved result is something done: an exercise or a warm-up (its score and setting), or a lesson's quick check */
export function doneFrom(row: Pick<ResultRow, 'app_ex_id' | 'level' | 'score' | 'out_of' | 'pct'>): XpDone | null {
  const id = row.app_ex_id ?? '';
  if (id.startsWith('lesson-')) return { kind: 'lesson', id: id.slice(7), passed: !!row.out_of && row.score === row.out_of };
  const e = EXERCISES.find((x) => x.id === id);
  /* finding your range is set-up, not practice */
  if (!e || e.engine.kind === 'range') return null;
  const pct = row.pct != null ? row.pct : row.out_of && row.score != null ? Math.round((row.score / row.out_of) * 100) : null;
  return { kind: xpKindOf(id), id, difficulty: ((row.level as Level | null | undefined) ?? e.own) as Level, pct };
}

/* ---------------- the account ---------------- */
let sending: Promise<void> | null = null;
/** Send what the account does not have yet. The account keeps one a day per item, the better go: sent twice, it is
    still counted once. */
export function sendXp(): Promise<void> {
  if (sending) return sending;
  sending = (async () => {
    const me = user()?.id ?? null;
    if (!me || !navigator.onLine) return;
    for (const e of read(me).filter((x) => !x.sent)) {
      try {
        const { error } = await supabase.rpc('add_xp', { p_day: e.day, p_item: e.item, p_xp: e.xp, p_at: e.at });
        if (error) return;                               /* refused or unreachable: next time */
      } catch {
        return;
      }
      /* marked only if it is still that go (a better one since goes up next time) */
      write(me, read(me).map((x) => (x.day === e.day && x.item === e.item && x.xp === e.xp ? { ...x, sent: true } : x)));
    }
  })().finally(() => {
    sending = null;
  });
  return sending;
}
/** The account's XP, brought to this phone (a new phone, or one that lost its data), joined with what is here. */
export async function pullXp(): Promise<void> {
  const me = user()?.id ?? null;
  if (!me) return;
  try {
    const { data, error } = await supabase.from('xp_events').select('day,item,xp,at').eq('student_id', me).limit(10000);
    if (error || !data) return;
    const here = read(me);
    const theirs: Kept[] = (data as XpEvent[]).map((e) => ({ day: e.day, item: e.item, xp: e.xp, at: new Date(e.at).toISOString(), sent: true }));
    /* a go already on the account that the account no longer has was removed there (paid data deleted 30 days after
       paying stopped, or a test clean-up): it goes here too, so it never comes back */
    const kept = here.filter((x) => !x.sent || theirs.some((t) => t.day === x.day && t.item === x.item));
    const merged = mergeEvents(theirs, kept).map((e) => {
      const acct = theirs.find((x) => x.day === e.day && x.item === e.item);
      const mine = kept.find((x) => x.day === e.day && x.item === e.item);
      /* when it was earned: this phone's own time if it has one (the bar counts from the level's start) */
      return { ...e, at: mine?.at ?? acct?.at ?? e.at, sent: !!acct && acct.xp >= e.xp };
    });
    if (user()?.id !== me) return;
    write(me, merged);
    told();
  } catch {
    /* offline: what this phone has */
  }
}

let started = false;
export function startXp(): void {
  if (started) return;
  started = true;
  void loadXpSettings();
  readSavedBy((row) => {
    const d = doneFrom(row);
    if (d) earn(d);
  });
  onUser((u) => {
    told();
    if (u) void pullXp().then(() => sendXp());
  });
  window.addEventListener('online', () => void sendXp());
  onLevel(told);
  if (user()) void pullXp().then(() => sendXp());
}

/* ---------------- the bar ---------------- */
export interface Bar {
  readonly level: number;
  readonly have: number;
  /** null at the top level */
  readonly need: number | null;
  readonly full: boolean;
  readonly share: number;
  /** the Level-up test was missed today: try again tomorrow (the bar stays full) */
  readonly wait: boolean;
  /** the free plan does not level (only where limits apply) */
  readonly locked: boolean;
}
export function barNow(): Bar {
  const level = singerLevel();
  /* XP is paid data (Robert, 14 Dec, Build 16): while it is held (the plan ended, or the free plan), none shows; it is
     kept, and back if they pay again within 30 days */
  const b = barOf(paidHeld() ? [] : read(user()?.id ?? null), levelSince(), level, settings);
  return { level, ...b, wait: b.full && missedToday(), locked: !levels() };
}
export function useBar(): Bar {
  const [v, setV] = useState(barNow);
  useEffect(() => {
    const f = () => setV(barNow());
    /* the plan too: the account's answer arrives a moment after the screen opens, and the lock follows it */
    const offs = [onXp(f), onLevel(f), onUser(f), onPlan(f)];
    f();
    return () => offs.forEach((off) => off());
  }, []);
  return v;
}
