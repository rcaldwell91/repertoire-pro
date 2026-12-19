import type { MyRole } from '../core/roles';
import { supabase } from './auth';

/* Asks the server (my_role) what this person is; null when signed out, when
   the server can't be reached, or before the roles are in the database. */
export async function myRole(): Promise<MyRole | null> {
  try {
    const { data: s } = await supabase.auth.getSession();
    if (!s.session) return null;
    const { data, error } = await supabase.rpc('my_role');
    if (error || !data) return null;
    return data as MyRole;
  } catch {
    return null;
  }
}

/** an error that only means the server was not reached */
export const noSignal = (e: { message?: string; code?: string } | null): boolean =>
  !!e && (!e.code || /failed to fetch|networkerror|load failed|fetch failed/i.test(e.message ?? ''));

/** one of the server's admin functions; says what came back, or the server's own refusal */
export async function adminCall<T>(fn: string, args: Record<string, unknown>): Promise<{ ok: true; data: T } | { ok: false; why: string }> {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    /* Build 21: no signal comes back as an error, not a throw ("TypeError: Failed to fetch"): that is said as no signal,
       never shown raw; only the server's own refusal (it has a code) is shown */
    if (error) return { ok: false, why: noSignal(error) ? '' : error.message };
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, why: '' };
  }
}
