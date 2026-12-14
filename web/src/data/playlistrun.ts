import { user } from './auth';

/* Play all on a practice playlist (Build 16, Part 5): where the run is, kept on this phone so it survives leaving,
   a reload or closing the app. `out` is set while an item's own screen is open: coming back to the run moves on to
   the next item. A run left from an earlier day starts again from the top. */
export interface PlaylistRun {
  readonly id: string;
  readonly n: number;
  readonly out: boolean;
  readonly day: string;
}
const key = () => 'rp.playlist.run.' + (user()?.id ?? 'out');
const today = () => new Date().toDateString();

export function keptRun(id: string): PlaylistRun | null {
  try {
    const r = JSON.parse(localStorage.getItem(key()) || 'null') as PlaylistRun | null;
    return r && r.id === id && typeof r.n === 'number' && r.day === today() ? r : null;
  } catch {
    return null;
  }
}
export function keepRun(id: string, n: number, out: boolean): void {
  try {
    localStorage.setItem(key(), JSON.stringify({ id, n, out, day: today() }));
  } catch {
    /* not kept: the run starts from the top next time */
  }
}
export function endRun(): void {
  try {
    localStorage.removeItem(key());
  } catch {
    /* nothing kept */
  }
}
