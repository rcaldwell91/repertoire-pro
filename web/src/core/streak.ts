/* The streak (Robert, 3 Dec, Part 7). Daily. A missed day is a rest day and
   keeps it; two missed days in a row end it, and the next practice starts it
   fresh, with nothing said about it (no ping, no guilt, no "streak lost").
   It counts days practised, never minutes sung, and gives no badges. Today
   is never counted as missed while it is still today. Days are the phone's
   own days. */

/** a day on the phone's own calendar, YYYY-MM-DD */
export function dayOf(t: Date | number | string): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function dayBefore(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return dayOf(new Date(y, m - 1, d - 1, 12));
}

/** Days practised in the current streak (0 if none). */
export function streakDays(practised: ReadonlySet<string>, today: string): number {
  let day = practised.has(today) ? today : dayBefore(today);
  let count = 0;
  let missed = 0;
  for (let i = 0; i < 3660; i++) {
    if (practised.has(day)) {
      count++;
      missed = 0;
    } else if (++missed >= 2) {
      break;
    }
    day = dayBefore(day);
  }
  return count;
}
