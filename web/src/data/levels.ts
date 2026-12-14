import { useEffect, useState } from 'react';
import { exercise, type Level } from '../core/exercises';
import { lessonResultId } from '../core/lessons';
import { exerciseOpen, lessonOpen, LEVEL_NAMES, levelFrom, type Kept, type SingerLevel } from '../core/levels';
import { BINS } from '../core/bins';
import { copy, fill } from '../core/copy';
import { dayOf } from '../core/streak';
import { lessonById } from '../core/lessons';
import { onUser, supabase, user } from './auth';
import { keptResults, myResults, onResults, saveResult } from './results';

/* The singer's level and what is already theirs (Big build 8, Part 3),
   worked out from saved results only:
   - the level: the highest level check passed (results "levelcheck");
   - kept: every exercise difficulty and lesson they have a result for, so
     nothing they had is lost when locks come in.
   Kept on the phone per person so screens can draw at once, and read again
   from the account at sign-in and after each save. */

export const LEVEL_CHECK_ID = 'levelcheck';
const KEY = (me: string | null) => 'rp.singer.' + (me ?? 'out');

interface Saved {
  readonly level: SingerLevel;
  readonly ex: Record<string, number[]>;
  readonly lessons: string[];
  /** when this level was reached: the time of the last Level-up test passed (the XP bar counts from here) */
  readonly since?: string;
  /** the last Level-up test missed: which level it was for, and when (try again tomorrow) */
  readonly missed?: { readonly to: number; readonly at: string };
}
const EMPTY: Saved = { level: 1, ex: {}, lessons: [] };

function read(me: string | null): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY(me)) || 'null') as Saved | null;
    return v && typeof v.level === 'number' ? v : EMPTY;
  } catch {
    return EMPTY;
  }
}
function write(me: string | null, v: Saved): void {
  try {
    localStorage.setItem(KEY(me), JSON.stringify(v));
  } catch {
    /* nothing to keep it in */
  }
}

const listeners = new Set<() => void>();
const told = () => listeners.forEach((f) => f());
/** told when the level, or what is known about it, changes (the XP bar reads it: data/xp) */
export function onLevel(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
/** when the level they are on began: the XP bar counts what was earned since (Build 15, Part 9) */
export const levelSince = (): string | null => read(user()?.id ?? null).since ?? null;
/** the Level-up test for the next level was missed today: it can be tried again tomorrow (Robert, 13 Dec) */
export function missedToday(): boolean {
  const s = read(user()?.id ?? null);
  return !!s.missed && s.missed.to === s.level + 1 && dayOf(s.missed.at) === dayOf(Date.now());
}

/** the singer's level now (1 until a check is passed) */
/* While someone's paid data is held (the free plan, or a plan that ended), levels above the free placement are
   hidden, not lost: the free plan places at Beginner 1 or Intermediate 1 (Robert, 9 Dec; Build 13). The billing layer
   says whether it applies (data/billing registers it; no import cycle). */
let capFrom: () => boolean = () => false;
export function readLevelCapFrom(f: () => boolean): void {
  capFrom = f;
}
/** the free plan's placement for a level: Intermediate 1 from Intermediate up, else Beginner 1 */
export const freePlacement = (n: SingerLevel): SingerLevel => (n >= 5 ? 5 : 1) as SingerLevel;
/** paid data is held now (levels above the free placement, and XP, are hidden, not lost) */
export const paidHeld = (): boolean => capFrom();
export function singerLevel(): SingerLevel {
  const n = read(user()?.id ?? null).level;
  return capFrom() ? freePlacement(n) : n;
}
/** what is already theirs */
export function keptOpen(): Kept {
  const s = read(user()?.id ?? null);
  return { ex: new Map(Object.entries(s.ex).map(([k, v]) => [k, new Set(v)])), lessons: new Set(s.lessons) };
}

type Row = { app_ex_id?: string | null; level?: number | null; details?: unknown; created_at?: string | null };
const later = (a: string | undefined, b: string | undefined): string | undefined => (!a ? b : !b ? a : new Date(a) >= new Date(b) ? a : b);
function fold(rows: readonly Row[]): Saved {
  const ex: Record<string, Set<number>> = {};
  const lessons = new Set<string>();
  const passed: number[] = [];
  let since: string | undefined;
  let missed: Saved['missed'];
  for (const r of rows) {
    const id = r.app_ex_id ?? '';
    if (id === LEVEL_CHECK_ID) {
      const d = r.details as { to?: number; passed?: boolean } | null;
      const at = r.created_at ? new Date(r.created_at).toISOString() : undefined;
      if (d?.passed && typeof d.to === 'number') {
        passed.push(d.to);
        since = later(since, at);
      } else if (d && d.passed === false && typeof d.to === 'number' && at && (!missed || new Date(at) > new Date(missed.at))) missed = { to: d.to, at };
    } else if (id.startsWith('lesson-')) lessons.add(id.slice(7));
    else if (exercise(id)) (ex[id] ??= new Set()).add(r.level ?? exercise(id)!.level);
  }
  return { level: levelFrom(passed), ex: Object.fromEntries(Object.entries(ex).map(([k, v]) => [k, [...v]])), lessons: [...lessons], ...(since ? { since } : {}), ...(missed ? { missed } : {}) };
}

/** Read it again: this phone's own results, and the account's when signed in. */
export async function refreshLevel(): Promise<void> {
  const me = user()?.id ?? null;
  const phone = keptResults().filter((r) => (r.by ?? null) === me);
  let rows: Row[] = phone;
  if (me) {
    try {
      const { data, error } = await supabase.from('results').select('app_ex_id,level,details,created_at').eq('student_id', me).limit(10000);
      if (!error && data) rows = [...(data as Row[]), ...phone];
    } catch {
      /* offline: this phone's */
    }
  }
  const was = read(me);
  const now = fold(rows);
  /* never lower than known: an account that can't be reached loses nothing */
  const keep: Saved = { level: Math.max(was.level, now.level) as SingerLevel,
    ex: Object.fromEntries([...new Set([...Object.keys(was.ex), ...Object.keys(now.ex)])].map((k) => [k, [...new Set([...(was.ex[k] ?? []), ...(now.ex[k] ?? [])])]])),
    lessons: [...new Set([...was.lessons, ...now.lessons])],
    ...(later(was.since, now.since) ? { since: later(was.since, now.since) } : {}),
    ...(was.missed || now.missed ? { missed: !was.missed ? now.missed : !now.missed ? was.missed : new Date(now.missed.at) >= new Date(was.missed.at) ? now.missed : was.missed } : {}) };
  write(me, keep);
  told();
}

let started = false;
export function startLevels(): void {
  if (started) return;
  started = true;
  onUser(() => void refreshLevel());
  onResults(() => void refreshLevel());
  void refreshLevel();
}

/** the level and what is theirs, kept up to date on screen */
export function useSingerLevel(): { level: SingerLevel; kept: Kept } {
  const [v, setV] = useState(() => ({ level: singerLevel(), kept: keptOpen() }));
  useEffect(() => {
    const f = () => setV({ level: singerLevel(), kept: keptOpen() });
    listeners.add(f);
    const off = onUser(f);
    return () => {
      listeners.delete(f);
      off();
    };
  }, []);
  return v;
}

/* ---------------- the names (public/levels.json) ---------------- */

let names: readonly string[] = LEVEL_NAMES;
let loaded = false;
/** a level's name: from levels.json beside the app, so it can be renamed without a rebuild */
export function levelName(n: SingerLevel): string {
  return names[n - 1] ?? LEVEL_NAMES[n - 1];
}
/** a level as it is shown (Robert, 13 Dec): "Level 2 · Onset" */
export const levelLabel = (n: SingerLevel): string => fill(copy.singer.label, { n, name: levelName(n) });
/** and short, where there is no room for the name (a locked row): "Level 2" */
export const levelShort = (n: SingerLevel): string => fill(copy.singer.short, { n });
export async function loadLevelNames(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    const r = await fetch(new URL('levels.json', document.baseURI).href, { cache: 'no-cache' });
    const v = (await r.json()) as { names?: unknown };
    if (Array.isArray(v.names) && v.names.length === LEVEL_NAMES.length && v.names.every((x) => typeof x === 'string' && x.trim())) {
      names = v.names.map((x: string) => x.trim());
      told();
    }
  } catch {
    /* the fallback names */
  }
}

/* ---------------- a check in progress (this visit) ---------------- */

export interface CheckTake {
  readonly ex: string;
  readonly difficulty: Level;
  /** the share right, or null when the take wasn't scored (too noisy, too short): taken again, never counted against you */
  readonly pct: number | null;
}
const CHECK_KEY = 'rp.check.now';
export interface CheckNow {
  readonly to: SingerLevel;
  readonly takes: Record<number, CheckTake>;
  readonly lesson?: { right: number; of: number };
  /** the step being sung now */
  readonly at?: number;
  /** its outcome, once saved (so a visit back doesn't save it again) */
  readonly saved?: 'passed' | 'not';
  /** a placement check (Build 13): one judged exercise from each level of the band before */
  readonly place?: true;
}
/* kept on the phone, for each account (Robert, 11 Dec): closing the app partway, the check picks up at the same step,
   with the takes already sung; it was kept for this visit only (sessionStorage) */
const checkKey = () => CHECK_KEY + '.' + (user()?.id ?? 'out');
export function checkNow(): CheckNow | null {
  try {
    const old = sessionStorage.getItem(CHECK_KEY);
    if (old) {
      /* one under way when this was built: moved to the phone's keeping */
      localStorage.setItem(checkKey(), old);
      sessionStorage.removeItem(CHECK_KEY);
    }
    const v = JSON.parse(localStorage.getItem(checkKey()) || 'null') as CheckNow | null;
    return v && typeof v.to === 'number' ? v : null;
  } catch {
    return null;
  }
}
export function setCheckNow(v: CheckNow | null, quiet = false): void {
  try {
    if (v) localStorage.setItem(checkKey(), JSON.stringify(v));
    else localStorage.removeItem(checkKey());
  } catch {
    /* nothing to keep it in */
  }
  if (!quiet) told();
}
/** a level check begun and not finished, to carry on from Home */
export function checkUnderWay(): CheckNow | null {
  const v = checkNow();
  return v && !v.saved && (Object.keys(v.takes).length > 0 || !!v.lesson || v.at != null) ? v : null;
}
/** an exercise's result, if a level check is waiting on it at this difficulty */
export function checkHeard(ex: string, difficulty: Level, pct: number | null): boolean {
  const c = checkNow();
  if (!c || c.at == null) return false;
  setCheckNow({ ...c, takes: { ...c.takes, [c.at]: { ex, difficulty, pct } } });
  return true;
}
/** a lesson's check, if a level check is waiting on it */
export function checkLessonHeard(id: string, right: number, of: number, want: string | undefined): boolean {
  const c = checkNow();
  if (!c || !want || want !== id) return false;
  setCheckNow({ ...c, lesson: { right, of } });
  return true;
}

/** Save a level check's outcome as a result (passed or not; not passing costs nothing). */
export async function saveLevelCheck(to: SingerLevel, passed: boolean, takes: readonly CheckTake[], lesson: CheckNow['lesson']): Promise<'online' | 'phone'> {
  const right = takes.filter((t) => t.pct != null && t.pct >= 0).length;
  const where = await saveResult({ kind: 'practice', label: 'Level-up test: ' + levelLabel(to), app_ex_id: LEVEL_CHECK_ID, score: right, out_of: takes.length,
    details: { v: 'levelcheck-1', to, passed, takes: takes.map((t) => ({ ex: t.ex, d: t.difficulty, pct: t.pct })), ...(lesson ? { lesson } : {}) } });
  await refreshLevel();
  return where;
}

/** a lesson finished: its result id (re-exported for the Learn screen) */
export const lessonId = lessonResultId;
/** whether myResults has any passed level check (used by tests) */
export async function passedChecks(): Promise<number[]> {
  return (await myResults(LEVEL_CHECK_ID)).flatMap((r) => {
    const d = (r as { details?: { to?: number; passed?: boolean } }).details;
    return d?.passed && typeof d.to === 'number' ? [d.to] : [];
  });
}

/** for a program's or Coach me's plan: what is open to this singer now, and an exercise's own group (core/bins) */
export function openCtx(level: SingerLevel = singerLevel(), kept: Kept = keptOpen()) {
  return {
    open: (id: string, d: Level) => exerciseOpen(id, d, level, kept),
    lessonOpen: (id: string) => {
      const l = lessonById(id);
      return !l || lessonOpen(l, level, kept);
    },
    sameGroup: (id: string) => {
      const b = BINS[id];
      return b ? Object.keys(BINS).filter((k) => BINS[k].sub === b.sub && BINS[k].bin === b.bin) : [];
    },
  };
}
