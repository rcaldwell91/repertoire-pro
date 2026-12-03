import { dayOf } from '../core/streak';
import { inStore } from './db';
import { keptResults } from './results';
import type { StoredTake } from './takes';

/* The days practised, from this phone: any exercise finished (its result is
   kept on the phone, signed in or not) and any take kept. */
export async function practisedDays(): Promise<Set<string>> {
  const out = new Set<string>(keptResults().map((r) => dayOf(r.created_at)));
  try {
    const takes = await inStore<StoredTake[]>('takes', 'readonly', (s) => s.getAll() as IDBRequest<StoredTake[]>);
    for (const t of takes) out.add(dayOf(t.created));
  } catch {
    /* no takes kept here */
  }
  return out;
}
