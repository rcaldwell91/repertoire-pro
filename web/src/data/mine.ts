import { supabase, user, userKnown, onUser } from './auth';
import { copy } from '../core/copy';
import { setMineExercises, type Exercise } from '../core/exercises';
import type { Arrangement } from '../core/arrangement';

/* Your exercises (Build 19, Part 5): a person's own warm-ups and exercises, kept on the server in my_exercises,
   which only its owner can read, add to, change or delete (row security; signed out reads nothing). Only Robert's
   account has any for now, so only he sees the list: the server decides, not the phone. Each is built from its
   arrangements (core/arrangement) and runs in the app's own exercise player like any other. What was read from a
   video is kept as its elements only; the recording itself is never stored, played or shipped.
   When the table isn't there yet, or the server can't be reached, there's simply nothing to show. */
export interface MineRow {
  id: string;
  title: string;
  kind: 'warmup' | 'exercise';
  arrangements: unknown;
  source_label: string | null;
  source_link: string | null;
}
const listeners = new Set<() => void>();
let rows: readonly Exercise[] = [];
let loaded = false;
/* the server couldn't be reached (no signal): said so, with Try again, never "not found" */
let failed = false;
let asked: Promise<void> | null = null;

const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
/** an arrangement as the server holds it, checked: anything malformed is left out, never sung */
export function arrangementOf(x: unknown): Arrangement | null {
  const a = x as Arrangement;
  if (!a || typeof a !== 'object' || !a.pattern || !Array.isArray(a.pattern.steps) || !a.pattern.steps.length || !a.pattern.steps.every(num)) return null;
  if (!a.rhythm || !Array.isArray(a.rhythm.beats) || a.rhythm.beats.length !== a.pattern.steps.length || !a.rhythm.beats.every((b) => num(b) && b > 0)) return null;
  if (!num(a.rhythm.lead) || !num(a.rhythm.gap) || !num(a.tempo) || a.tempo < 20 || a.tempo > 300) return null;
  if (!a.sound || !Array.isArray(a.sound.syls) || !a.sound.syls.length || !a.sound.syls.every((s) => typeof s === 'string')) return null;
  if (!a.key || !a.climb || !num(a.climb.step)) return null;
  if (a.key.from === 'fixed' && (!num(a.key.note) || a.key.note < 24 || a.key.note > 96)) return null;
  return a;
}
/** a row as an exercise the player can run, its words added where the player looks for them */
export function exerciseOf(r: MineRow): Exercise | null {
  const list = Array.isArray(r.arrangements) ? r.arrangements.map(arrangementOf).filter((a): a is Arrangement => !!a) : [];
  if (!list.length || typeof r.title !== 'string' || !r.title.trim()) return null;
  const id = ('mine-' + r.id) as Exercise['id'];
  const first = list[0];
  const back = list.some((a) => a.climb.back);
  (copy.ex as Record<string, unknown>)[id] = {
    name: r.title.trim(), syl: first.sound.syls[0],
    goal: r.kind === 'warmup' ? copy.train.mineWarm : copy.train.mineEx,
    how: back ? copy.train.mineHowBack : copy.train.mineHow,
  };
  return {
    id, category: r.kind === 'warmup' ? 'warmup' : 'tone', level: 1, own: 1, quiet: true, sylsBy: 'note',
    engine: { kind: 'ladder', pattern: 'five', bpm: first.tempo }, arrangements: list,
    credit: r.source_label ? { label: r.source_label, link: r.source_link } : undefined,
  };
}
function set(list: readonly Exercise[], unreached = false) {
  failed = unreached;
  rows = list;
  setMineExercises(list);
  loaded = true;
  listeners.forEach((f) => f());
}
/** ask the server for this account's own exercises (none when signed out, or the table isn't there) */
export function loadMine(): Promise<void> {
  if (asked) return asked;
  asked = (async () => {
    /* who is signed in, asked of the saved sign-in itself, so a screen opened as the app starts doesn't wait on it */
    if (!userKnown()) {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return set([]);
    } else if (!user()) return set([]);
    try {
      const { data, error } = await supabase.from('my_exercises').select('id,title,kind,arrangements,source_label,source_link')
        .eq('hidden', false).order('created_at', { ascending: true });
      /* a missing table or a refusal answers with a code: nothing to show. No answer at all: no signal */
      if (error) return set([], !(error as { code?: string }).code);
      if (!Array.isArray(data)) return set([]);
      set((data as MineRow[]).map(exerciseOf).filter((e): e is Exercise => !!e));
    } catch {
      set([], true);
    }
  })().finally(() => {
    asked = null;
  });
  return asked;
}
export const mineList = (): readonly Exercise[] => rows;
export const mineLoaded = (): boolean => loaded;
export const mineFailed = (): boolean => failed;
export function onMine(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
/* a new account on this phone: its own list, never the last one's */
onUser(() => {
  rows = [];
  setMineExercises([]);
  loaded = false;
  failed = false;
  listeners.forEach((f) => f());
  void loadMine();
});
