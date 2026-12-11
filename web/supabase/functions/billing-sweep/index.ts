/* The daily sweep for stopped plans (Build 13, Part 1; Robert, 9 Dec). TEST MODE ONLY, and it does nothing while the
   server's billing flag is off (billing_sweep answers { billing_on: false }). Meant to be called once a day by a
   schedule; no schedule is set while billing is off.
   1. billing_sweep(): marks who stopped paying (hidden, kept 30 days), clears anyone who paid again, marks the warning
      a week before, and lists who is due.
   2. For each one due: their recordings (storage 'takes', in their own folder) are removed through Storage's own API,
      then purge_paid_data() removes the rest of their paid data through the one logged function. Never a raw delete.
   Called only with the service key (verify_jwt on, and the caller must be the service role).
   Source: web/supabase/functions/billing-sweep. */
import { createClient } from 'npm:@supabase/supabase-js@2.117.2';

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const db = createClient(Deno.env.get('SUPABASE_URL')!, KEY, { auth: { persistSession: false, autoRefreshToken: false } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'bad_request' });
  if ((req.headers.get('Authorization') ?? '') !== 'Bearer ' + KEY) return json(403, { error: 'service_only' });
  const { data: sweep, error } = await db.rpc('billing_sweep', { p_force: false });
  if (error) return json(500, { error: 'sweep_failed' });
  const s = sweep as { billing_on?: boolean; due?: string[] };
  if (s.billing_on === false) return json(200, { ok: true, billing_on: false });
  const done: Record<string, unknown> = {};
  for (const who of s.due ?? []) {
    /* their recordings first, by Storage's own remove (as the account delete does) */
    for (;;) {
      const { data: files, error: le } = await db.storage.from('takes').list(who, { limit: 100 });
      if (le) { done[who] = 'files_unreadable'; break; }
      if (!files?.length) break;
      const { error: re } = await db.storage.from('takes').remove(files.map((f) => `${who}/${f.name}`));
      if (re) { done[who] = 'files_not_removed'; break; }
    }
    if (done[who]) continue;
    const { data: out, error: pe } = await db.rpc('purge_paid_data', { p: who, p_check: false });
    done[who] = pe ? 'not_removed: ' + pe.message.slice(0, 80) : out;
  }
  return json(200, { ok: true, sweep: s, done });
});
