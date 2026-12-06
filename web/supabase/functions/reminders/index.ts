/* Reminders (Big build 6, Part 4): free web push, sent from here.
   - GET: the public half of the server's push key, which the phone needs to
     sign up (made the first time, kept in push_keys; the private half never
     leaves the server).
   - POST from the database's scheduler every 15 minutes, with the
     scheduler's token (push_cron): for each phone signed up, in the singer's
     own time zone, a reminder at their picked time, at most once a day, and
     none on a day they have already practised. Phones whose sign-up has gone
     (the push service says so) are switched off, not deleted.
   Nothing about a singer is logged; the answer is counts only.
   Deployed with verify_jwt off (the scheduler has no sign-in); the token
   decides. Source: web/supabase/functions/reminders. */
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.117.2';
import { decide, localNow, REMINDER } from './logic.ts';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
/* the contact the push services ask for: the app's own address, no person's */
const SUBJECT = 'https://rcaldwell91.github.io/repertoire-pro/app/';

async function keys(): Promise<{ public_key: string; private_key: string }> {
  const { data } = await db.from('push_keys').select('public_key,private_key').eq('id', 1).maybeSingle();
  if (data) return data;
  const v = webpush.generateVAPIDKeys();
  await db.from('push_keys').insert({ id: 1, public_key: v.publicKey, private_key: v.privateKey });
  const { data: again } = await db.from('push_keys').select('public_key,private_key').eq('id', 1).single();
  return again!;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method === 'GET') return json(200, { key: (await keys()).public_key });
  if (req.method !== 'POST') return json(405, { error: 'bad_request' });

  const { data: cron } = await db.from('push_cron').select('token').eq('id', 1).single();
  if (!cron?.token || req.headers.get('x-cron-token') !== cron.token) return json(401, { error: 'not_the_scheduler' });

  const k = await keys();
  const now = new Date();
  const { data: subs } = await db.from('push_subs').select('id,student_id,endpoint,p256dh,auth,times,tz,enabled,last_sent_day').eq('enabled', true).limit(5000);
  const counts = { checked: 0, sent: 0, not_needed: 0, gone: 0, failed: 0 };
  const practised = new Map<string, string[]>();
  for (const s of subs ?? []) {
    counts.checked++;
    /* the singer's results from the last day and a half, as their own dates */
    if (!practised.has(s.student_id + s.tz)) {
      const { data: rows } = await db.from('results').select('created_at').eq('student_id', s.student_id).gte('created_at', new Date(now.getTime() - 36 * 3600e3).toISOString()).limit(500);
      practised.set(s.student_id + s.tz, (rows ?? []).map((r) => localNow(new Date(r.created_at), s.tz).day));
    }
    const d = decide(s, now, (day) => practised.get(s.student_id + s.tz)!.includes(day));
    if (d.kind === 'wait') continue;
    if (d.kind === 'skip') {
      counts.not_needed++;
      await db.from('push_subs').update({ last_sent_day: d.day }).eq('id', s.id);
      continue;
    }
    try {
      const r = webpush.generateRequestDetails({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify({ title: REMINDER.title, body: REMINDER.body, url: './#/train' }),
        { vapidDetails: { subject: SUBJECT, publicKey: k.public_key, privateKey: k.private_key }, TTL: 4 * 3600, urgency: 'normal' });
      const res = await fetch(r.endpoint, { method: 'POST', headers: r.headers as Record<string, string>, body: r.body });
      if (res.status === 404 || res.status === 410) {
        counts.gone++;
        await db.from('push_subs').update({ enabled: false }).eq('id', s.id);
      } else if (res.ok) {
        counts.sent++;
        await db.from('push_subs').update({ last_sent_day: d.day }).eq('id', s.id);
      } else counts.failed++;
    } catch {
      counts.failed++;
    }
  }
  return json(200, counts);
});
