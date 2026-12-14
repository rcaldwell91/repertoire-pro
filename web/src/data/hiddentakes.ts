import { user } from './auth';

/* Hide a take (Build 16, Part 6): out of its folder, and back with Show from "Hidden (n)" at the bottom of Takes.
   Nothing is deleted or changed: the take stays where it is kept, and only this list of hidden ones changes. Kept on
   this phone for the account using it (as playlists are); a pair from Speak it, then sing it is hidden by its id. */
const key = () => 'rp.takes.hidden.' + (user()?.id ?? 'out');
const EVENT = 'rp-hidden-takes';

export function hiddenTakes(): ReadonlySet<string> {
  try {
    const v = JSON.parse(localStorage.getItem(key()) || '[]') as unknown;
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}
function keep(ids: ReadonlySet<string>): void {
  try {
    localStorage.setItem(key(), JSON.stringify([...ids]));
  } catch {
    /* not kept: the take stays shown */
  }
  window.dispatchEvent(new Event(EVENT));
}
export function hideTake(id: string): void {
  const s = new Set(hiddenTakes());
  s.add(id);
  keep(s);
}
export function showTake(id: string): void {
  const s = new Set(hiddenTakes());
  s.delete(id);
  keep(s);
}
export function onHidden(fn: () => void): () => void {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener('storage', fn);
  };
}
