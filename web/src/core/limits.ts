/* The separator's own limits (services/separator/jobs.py), checked on the
   phone first so nobody waits for an upload that will be refused. */
export const MAX_BYTES = 40_000_000;
export const MAX_SECONDS = 900;
/** the separator keeps a job this long; after it, a split must start again */
export const JOB_KEEP_MS = 45 * 60 * 1000;
export const FIRST_SECONDS = 30;

/** Build 22 (Robert, 21 Dec): a song turned down as too long or too big under an older cap (10 minutes, before Build
    20) is weighed again against today's caps whenever it is opened. True when it fits now; null when its length is not
    known yet (then the file is measured). */
export function fitsCapsNow(bytes: number, seconds: number | null | undefined): boolean | null {
  if (bytes > MAX_BYTES) return false;
  if (seconds == null || !Number.isFinite(seconds)) return null;
  return seconds <= MAX_SECONDS + 0.5;
}
