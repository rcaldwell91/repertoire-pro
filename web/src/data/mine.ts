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
/* whether the server keeps the list's order yet (see mineCanOrder) */
let canOrder: boolean | null = null;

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
    /* a delete the app was closed in the middle of: finished now that its Undo has long passed */
    if (!removed) void finishRemoves();
    try {
      /* every column, so the list's own order comes with it once the server keeps one (position), and nothing is asked twice */
      const { data, error } = await supabase.from('my_exercises').select('*').eq('hidden', false).order('created_at', { ascending: true });
      /* a missing table or a refusal answers with a code: nothing to show. No answer at all: no signal */
      if (error) return set([], !(error as { code?: string }).code);
      if (!Array.isArray(data)) return set([]);
      const list = data as Array<MineRow & { position?: number | null }>;
      canOrder = list.length ? 'position' in list[0] : canOrder;
      const at = (r: { position?: number | null }) => (typeof r.position === 'number' ? r.position : Number.MAX_SAFE_INTEGER);
      set([...list].sort((a, b) => at(a) - at(b)).map(exerciseOf).filter((e): e is Exercise => !!e));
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
  canOrder = null;
  setMineExercises([]);
  loaded = false;
  failed = false;
  listeners.forEach((f) => f());
  void loadMine();
});

/* ---- Editing Your exercises (Build 20, Part 1.3) ----
   Only the owner can read, change or delete a row: the server's row rules decide (owner_id = the signed-in
   person), never this phone. A change is saved only over the version it was made from (updated_at), so two
   phones can't silently overwrite each other. Delete hides the row at once, with Undo; once Undo has passed,
   the owner's own delete removes it, so nothing is left behind. */
export const MINE_UNDO_MS = 8000;
export interface MineFull extends MineRow { updated_at: string; position?: number | null }
export type MineSave = 'saved' | 'offline' | 'changed' | 'refused';

/** one of the signed-in person's own exercises, whole, to edit; null when it isn't theirs or isn't there */
export async function readMine(rowId: string): Promise<MineFull | null | 'offline'> {
  try {
    const { data, error } = await supabase.from('my_exercises')
      .select('id,title,kind,arrangements,source_label,source_link,updated_at').eq('id', rowId).eq('hidden', false).maybeSingle();
    if (error) return (error as { code?: string }).code ? null : 'offline';
    return (data as MineFull | null) ?? null;
  } catch {
    return 'offline';
  }
}
const noSignal = (e: unknown) => !(e as { code?: string } | null)?.code;

/** save a change over the version it was made from; 'changed' when another phone saved first */
export async function saveMine(rowId: string, was: string, change: { title: string; arrangements: unknown[] }): Promise<{ r: MineSave; at?: string }> {
  const at = new Date(Math.max(Date.now(), Date.parse(was) + 1)).toISOString();
  try {
    const { data, error } = await supabase.from('my_exercises').update({ title: change.title.trim(), arrangements: change.arrangements, updated_at: at })
      .eq('id', rowId).eq('updated_at', was).select('id');
    if (error) return { r: noSignal(error) ? 'offline' : 'refused' };
    if (!data || !data.length) {
      /* nothing changed: either another phone saved first, or it isn't this person's (the server shows them nothing) */
      const now = await readMine(rowId);
      return { r: now && now !== 'offline' ? 'changed' : now === 'offline' ? 'offline' : 'refused' };
    }
    asked = null;
    await loadMine();
    return { r: 'saved', at };
  } catch {
    return { r: 'offline' };
  }
}

let removed: { id: string; title: string; timer: number } | null = null;
/* the server's request is only sent once awaited (a query is a promise-like that starts when asked for its answer) */
async function purge(rowId: string): Promise<void> {
  try {
    await supabase.from('my_exercises').delete().eq('id', rowId).eq('hidden', true);
  } catch {
    /* finished next time (finishRemoves) */
  }
}
/** delete: hidden at once (gone from every list), really removed once Undo has passed */
export async function removeMine(rowId: string, title: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.from('my_exercises').update({ hidden: true, updated_at: new Date().toISOString() }).eq('id', rowId).select('id');
    if (error || !data?.length) return false;
  } catch {
    return false;
  }
  if (removed) {
    window.clearTimeout(removed.timer);
    void purge(removed.id);
  }
  const timer = window.setTimeout(() => {
    void purge(rowId);
    removed = null;
    listeners.forEach((f) => f());
  }, MINE_UNDO_MS);
  removed = { id: rowId, title, timer };
  asked = null;
  await loadMine();
  return true;
}
export const mineRemoved = (): { id: string; title: string } | null => (removed ? { id: removed.id, title: removed.title } : null);
export async function undoRemoveMine(): Promise<boolean> {
  if (!removed) return false;
  const r = removed;
  window.clearTimeout(r.timer);
  removed = null;
  try {
    const { error } = await supabase.from('my_exercises').update({ hidden: false }).eq('id', r.id);
    if (error) return false;
  } catch {
    return false;
  }
  asked = null;
  await loadMine();
  return true;
}
/** a delete whose Undo the app never got to finish (closed in the moment after): finished the next time */
export async function finishRemoves(): Promise<void> {
  try {
    await supabase.from('my_exercises').delete().eq('hidden', true).lt('updated_at', new Date(Date.now() - MINE_UNDO_MS).toISOString());
  } catch {
    /* tried again next time */
  }
}

/* The list's order: kept on the server in my_exercises.position once that column is there
   (supabase/migrations/2026-12-18-my-exercises-position.sql, waiting to be applied). Until then the list
   can't be reordered, and the screen doesn't offer it. */
export async function mineCanOrder(): Promise<boolean> {
  if (canOrder != null) return canOrder;
  try {
    const { error } = await supabase.from('my_exercises').select('position').limit(1);
    canOrder = !error;
  } catch {
    return false;
  }
  return canOrder;
}
/** move one up (-1) or down (+1): every row's place written in turn */
export async function moveMine(rowId: string, by: -1 | 1): Promise<boolean> {
  const ids = rows.map((e) => e.id.replace(/^mine-/, ''));
  const i = ids.indexOf(rowId), j = i + by;
  if (i < 0 || j < 0 || j >= ids.length) return false;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  try {
    for (const [k, id] of ids.entries()) {
      const { error } = await supabase.from('my_exercises').update({ position: k }).eq('id', id);
      if (error) return false;
    }
  } catch {
    return false;
  }
  asked = null;
  await loadMine();
  return true;
}
