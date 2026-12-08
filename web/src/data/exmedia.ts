import { supabase } from './auth';

/* A teacher's demo video and a sung guide note, per exercise (Big build 8,
   Part 6): only the places for them. Read by everyone; set only by the
   owner or a content designer, decided on the server
   (scripts/db/2026-12-08-exercise-media.sql). Nothing is shown for an
   exercise with neither. */

export interface Media {
  readonly demo_url: string | null;
  readonly guide_url: string | null;
}
const kept = new Map<string, Media | null>();

/** an exercise's links, or null when it has neither (or they can't be read now) */
export async function mediaFor(ex: string): Promise<Media | null> {
  if (kept.has(ex)) return kept.get(ex) ?? null;
  try {
    const { data, error } = await supabase.from('exercise_media').select('demo_url,guide_url').eq('ex_id', ex).maybeSingle();
    if (error) return null;
    const m = data && (data.demo_url || data.guide_url) ? (data as Media) : null;
    kept.set(ex, m);
    return m;
  } catch {
    return null;
  }
}

/** set or clear (empty) an exercise's links; the server says no unless owner or content designer */
export async function setMedia(ex: string, demo: string, guide: string): Promise<boolean> {
  try {
    const { error } = await supabase.rpc('set_exercise_media', { p_ex: ex, p_demo: demo, p_guide: guide });
    if (!error) kept.delete(ex);
    return !error;
  } catch {
    return false;
  }
}
