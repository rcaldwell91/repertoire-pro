import { lessonResultId } from '../core/lessons';
import { user } from './auth';
import { keptResults, onResults } from './results';

/* Mark not done (Build 16, Part 6): a lesson's More menu. Its quick-check results are kept as they are (nothing is
   deleted); this phone notes when it was marked not done, and only a result after that counts it done again. Per
   account, on this phone. */
const key = () => 'rp.lessons.undone.' + (user()?.id ?? 'out');
const EVENT = 'rp-lesson-done';

function undone(): Record<string, string> {
  try {
    const v = JSON.parse(localStorage.getItem(key()) || '{}') as unknown;
    return v && typeof v === 'object' ? (v as Record<string, string>) : {};
  } catch {
    return {};
  }
}
/** done: a result for it, by this account, after any "Mark not done" */
export function lessonDone(id: string, me: string | null = user()?.id ?? null): boolean {
  const since = undone()[id] ?? '';
  return keptResults().some((r) => r.app_ex_id === lessonResultId(id) && (r.by ?? null) === me && r.created_at > since);
}
export function markNotDone(id: string): void {
  try {
    localStorage.setItem(key(), JSON.stringify({ ...undone(), [id]: new Date().toISOString() }));
  } catch {
    /* not kept: it stays done */
  }
  window.dispatchEvent(new Event(EVENT));
}
export function onLessonDone(fn: () => void): () => void {
  window.addEventListener(EVENT, fn);
  const off = onResults(fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    off();
  };
}
