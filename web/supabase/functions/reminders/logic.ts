/* Reminders (Big build 6, Part 4; decided by Robert 4 Dec): when one is due,
   with no server code in it, so the app's unit tests check the lines the
   server runs. At the times the singer picked in set-up, in their own time
   zone, at most once a day, and only when they haven't practised yet that
   day (an alert only when someone has to act). The words never mention a
   missed day or a streak. */

/** the server wakes every 15 minutes; a time is due for this long after it (room for a late wake) */
export const WINDOW_MIN = 30;

/** draft words (6 Dec): the reminder itself; never a missed day, never the streak */
export const REMINDER = { title: 'Repertoire', body: 'Ready for a few minutes of singing?' } as const;

/** a reminder time as the set-up keeps it: HH:MM, 24-hour */
export const isTime = (t: unknown): t is string => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);

/** the singer's own date (YYYY-MM-DD) and minute of the day, in their time zone */
export function localNow(now: Date, tz: string): { day: string; minute: number } {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  } catch {
    parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  }
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  return { day: `${get('year')}-${get('month')}-${get('day')}`, minute: Number(get('hour')) * 60 + Number(get('minute')) };
}

export interface Sub {
  readonly times: readonly string[];
  readonly tz: string;
  readonly enabled: boolean;
  /** the singer's own day a reminder was last decided (sent, or not needed) */
  readonly last_sent_day: string | null;
}

export type Decision = { readonly kind: 'wait' } | { readonly kind: 'skip'; readonly day: string } | { readonly kind: 'send'; readonly day: string };

/** what to do now for one device: wait, decide "not needed today" (already practised), or send */
export function decide(s: Sub, now: Date, practisedToday: (day: string) => boolean): Decision {
  if (!s.enabled) return { kind: 'wait' };
  const times = s.times.filter(isTime).slice(0, 2);
  if (!times.length) return { kind: 'wait' };
  const { day, minute } = localNow(now, s.tz);
  if (s.last_sent_day === day) return { kind: 'wait' };
  const due = times.some((t) => {
    const at = Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
    return minute >= at && minute < at + WINDOW_MIN;
  });
  if (!due) return { kind: 'wait' };
  return practisedToday(day) ? { kind: 'skip', day } : { kind: 'send', day };
}
