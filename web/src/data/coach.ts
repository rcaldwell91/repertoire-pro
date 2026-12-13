import { EXERCISES } from '../core/exercises';
import { supabase, user } from './auth';
import { myCoaches, type Coach } from './takes';

/* What a real coach gave this singer (Build 15, Part 4): the assignments the coach made in the coach's own screens
   (the "assignments" table, which the singer can read for themselves and nobody else's), by coach. Read only: the
   server decides whose they are. Nothing here is made up: with no coach, or nothing assigned, there is nothing. */
export interface Assignment {
  readonly id: string;
  readonly coach_id: string;
  readonly title: string;
  /** the app exercise it is, when it is one of the app's */
  readonly ex: string | null;
  /** 'daily': every day; anything else: once, until done */
  readonly daily: boolean;
  readonly created_at: string;
}
export interface CoachWork {
  readonly coach: Coach;
  /** the linked-since date, when the account gives one */
  readonly since: string | null;
  /** still to do: every-day ones, and one-off ones not done yet */
  readonly open: readonly Assignment[];
}

const known = new Set(EXERCISES.map((e) => e.id as string));

/** each coach of this singer, with what they assigned that is still to do; null when signed out or unreachable */
export async function coachWork(): Promise<CoachWork[] | null> {
  const me = user()?.id;
  if (!me) return null;
  try {
    const coaches = await myCoaches();
    if (!coaches) return null;
    if (!coaches.length) return [];
    const [rows, links] = await Promise.all([
      supabase.from('assignments').select('id, coach_id, title, app_ex_id, cadence, done_at, created_at').eq('student_id', me).order('created_at', { ascending: false }),
      supabase.from('coach_students').select('coach_id, created_at').eq('student_id', me),
    ]);
    if (rows.error) return null;
    const since = new Map<string, string>(((links.error ? [] : links.data) ?? []).map((r) => [r.coach_id as string, r.created_at as string]));
    const open: Assignment[] = (rows.data ?? [])
      .filter((r) => r.cadence === 'daily' || !r.done_at)
      .map((r) => ({ id: String(r.id), coach_id: r.coach_id as string, title: (r.title as string) || '', ex: known.has(r.app_ex_id as string) ? (r.app_ex_id as string) : null,
        daily: r.cadence === 'daily', created_at: r.created_at as string }));
    return coaches.map((c) => ({ coach: c, since: since.get(c.id) ?? null, open: open.filter((a) => a.coach_id === c.id) }));
  } catch {
    return null;
  }
}
