/* Prepare for a performance (Build 16, Part 4): the date and the set, kept on this phone with the songs (songs stay
   on the phone that added them), per person; today's time and voice, and what is done today. */
import { useEffect, useState } from 'react';
import { dayOf } from '../core/streak';
import { NAILED, type PerfSong, type Performance } from '../core/performance';
import type { Feel } from '../core/coach';
import { keptParts, onParts } from './songparts';
import { onTakes, takesFor } from './takes';
import { listSongs, onSongs } from './songs';
import { user } from './auth';

const who = () => user()?.id ?? 'out';
const KEY = () => 'rp.perf.' + who();
const FIT = () => 'rp.perf.fit.' + who();
const DONE = () => 'rp.perf.done.' + who();
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());
export function onPerformance(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') as T | null;
  } catch {
    return null;
  }
}
function write(key: string, v: unknown): void {
  try {
    if (v == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* nothing to keep it in */
  }
  tell();
}

export function keptPerformance(): Performance | null {
  const p = read<Performance>(KEY());
  return p && typeof p.date === 'string' && Array.isArray(p.songs) && typeof p.built === 'string' ? p : null;
}
export function keepPerformance(p: Performance | null): void {
  write(KEY(), p);
}
export function usePerformance(): Performance | null {
  const [p, setP] = useState(keptPerformance);
  useEffect(() => onPerformance(() => setP(keptPerformance())), []);
  return p;
}

/** today's time and voice, asked at Start: kept for the day */
export interface PerfFit {
  readonly day: string;
  readonly mins: number;
  readonly feel: Feel;
}
export function keptFit(): PerfFit | null {
  const f = read<PerfFit>(FIT());
  return f && f.day === dayOf(Date.now()) ? f : null;
}
export function keepFit(mins: number, feel: Feel): void {
  write(FIT(), { day: dayOf(Date.now()), mins, feel });
}
export function clearFit(): void {
  write(FIT(), null);
}

/** what was done today from the plan (a key per work item) */
export function doneToday(): string[] {
  const d = read<{ day: string; keys: string[] }>(DONE());
  return d && d.day === dayOf(Date.now()) ? d.keys : [];
}
export function markDoneToday(key: string): void {
  const keys = doneToday();
  if (!keys.includes(key)) write(DONE(), { day: dayOf(Date.now()), keys: [...keys, key] });
}

/** the set as the plan reads it: each song's parts with their best score and done mark (from this phone) */
export function usePerfSet(ids: readonly string[] | null): PerfSong[] | null {
  const [set, setSet] = useState<PerfSong[] | null>(null);
  const key = ids?.join(',') ?? '';
  useEffect(() => {
    if (!ids) return;
    let live = true;
    const make = async () => {
      const songs = await listSongs();
      const out: PerfSong[] = [];
      for (const id of ids) {
        const s = songs.find((x) => x.id === id);
        if (!s) continue;
        const kept = keptParts(id);
        const takes = await takesFor(id);
        out.push({ id, title: s.title, seconds: s.seconds ?? 180, parts: (kept?.parts ?? []).map((p) => {
          const best = takes.filter((t) => t.part?.id === p.id && t.rightPct != null).reduce<number | null>((b, t) => (b == null || t.rightPct! > b ? t.rightPct! : b), null);
          return { id: p.id, name: p.name, best, done: kept!.done.includes(p.id) || (best != null && best >= NAILED) };
        }) });
      }
      if (live) setSet(out);
    };
    void make();
    const offs = [onParts(() => void make()), onTakes(() => void make()), onSongs(() => void make())];
    return () => {
      live = false;
      offs.forEach((f) => f());
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return set;
}
