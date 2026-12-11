import { dayOf } from '../core/streak';
import { supabase } from './auth';
import { keptResults } from './results';

/* The days practised (Robert, 3 Dec: the streak counts from the signed-in
   account, not the phone): the account's own results and takes online, and
   any result of theirs this phone kept that never reached the account.
   Signed out: none, so no streak is shown. Null when the account can't be
   reached (nothing is shown rather than a wrong number). */
export async function practisedDays(): Promise<Set<string> | null> {
  try {
    const { data: s } = await supabase.auth.getSession();
    const me = s.session?.user?.id;
    if (!me) return new Set();
    const since = new Date(Date.now() - 400 * 86400e3).toISOString();
    const [r, t, d] = await Promise.all([
      supabase.from('results').select('created_at').eq('student_id', me).gte('created_at', since).order('created_at', { ascending: false }).limit(5000),
      supabase.from('takes').select('created_at').eq('student_id', me).gte('created_at', since).order('created_at', { ascending: false }).limit(5000),
      /* the days only (Build 13): a free-plan singer's practice, and the days kept when paid scores were removed */
      supabase.rpc('my_practice_days'),
    ]);
    if (r.error || t.error) return null;
    const out = new Set<string>([...(r.data ?? []), ...(t.data ?? [])].map((x) => dayOf(x.created_at as string)));
    for (const k of keptResults()) if (k.by === me && !k.online) out.add(dayOf(k.created_at));
    if (!d.error && Array.isArray(d.data)) for (const day of d.data as string[]) out.add(String(day).slice(0, 10));
    return out;
  } catch {
    return null;
  }
}
