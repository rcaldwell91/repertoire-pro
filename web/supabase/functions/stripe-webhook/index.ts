/* Stripe's webhook (Big build 10, Part 4, TEST MODE ONLY).
   The ONLY writer of who has which plan. A call is believed only if its
   Stripe-Signature checks out against the signing secret (a Supabase secret,
   STRIPE_WEBHOOK_SECRET: never in the app, the repo, a report or a log).
   Each event is handled once (stripe_events). An event from live mode is
   refused: this build is the sandbox only. Nothing is ever deleted: a lapsed
   plan changes the row's status, the row stays.
   Deployed with verify_jwt OFF (Stripe has no sign-in); the signature decides.
   Source: web/supabase/functions/stripe-webhook. */
import { createClient } from 'npm:@supabase/supabase-js@2.117.2';
import { change, signatureOk, testKey, type StripeEvent } from './logic.ts';

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'bad_request' });
  const payload = await req.text();
  if (payload.length > 1_000_000) return json(413, { error: 'bad_request' });
  /* the signing secret: a Supabase secret, or the one the billing function's setup put in Vault */
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? ((await db.rpc('read_webhook_secret')).data as string | null) ?? '';
  if (!(await signatureOk(payload, req.headers.get('stripe-signature'), secret, Date.now()))) return json(400, { error: 'bad_signature' });

  let ev: StripeEvent;
  try {
    ev = JSON.parse(payload) as StripeEvent;
  } catch {
    return json(400, { error: 'bad_request' });
  }
  if (!ev?.id || !ev.type || !ev.data?.object) return json(400, { error: 'bad_request' });
  if (ev.livemode === true) return json(400, { error: 'live_mode_refused' });

  /* once only: the same event again changes nothing (an event that could not be handled is not marked, so Stripe's retry is tried again) */
  await db.from('stripe_events').upsert({ id: ev.id, type: ev.type }, { onConflict: 'id', ignoreDuplicates: true });
  const { data: seen } = await db.from('stripe_events').select('handled').eq('id', ev.id).maybeSingle();
  if (seen?.handled) return json(200, { ok: true, again: true });

  const customerOf = (o: Record<string, unknown>) => (typeof o.customer === 'string' ? o.customer : (o.customer as { id?: string } | null)?.id ?? null);
  const cust = customerOf(ev.data.object);
  const { data: old } = cust ? await db.from('subscriptions').select('grace_until').eq('stripe_customer_id', cust).maybeSingle() : { data: null };
  const c = change(ev, (old?.grace_until as string | null) ?? null);

  if (c.kind === 'trial_card') {
    /* the card's fingerprint (the same card on another account gives the same one) comes from Stripe, asked with the test key */
    const key = Deno.env.get('STRIPE_SECRET_KEY') ?? '';
    if (!testKey(key)) return json(500, { error: 'try_again' });
    const r = await fetch(`https://api.stripe.com/v1/setup_intents/${encodeURIComponent(c.setupIntent)}?expand[]=payment_method`, { headers: { Authorization: 'Bearer ' + key } });
    const si = (await r.json().catch(() => null)) as { payment_method?: { card?: { fingerprint?: string } } } | null;
    const fp = si?.payment_method?.card?.fingerprint ?? null;
    if (!r.ok || !fp) return json(500, { error: 'try_again' });
    if (c.customer) await db.from('billing_customers').upsert({ user_id: c.user, stripe_customer_id: c.customer });
    const { error } = await db.rpc('start_trial_with_card', { p: c.user, p_fingerprint: fp });
    if (error) return json(500, { error: 'try_again' });
  } else if (c.kind === 'pack') {
    /* once per order: the same order again adds nothing (the server's add_song_credits) */
    const { error } = await db.rpc('add_song_credits', { p: c.user, p_songs: c.songs, p_ref: c.ref });
    if (error) return json(500, { error: 'try_again' });
  } else if (c.kind === 'link') {
    const { error } = await db.from('billing_customers').upsert({ user_id: c.user, stripe_customer_id: c.customer });
    if (error) return json(500, { error: 'try_again' });
  } else if (c.kind === 'row') {
    /* which account: the customer Checkout linked, else the account the subscription says it is for */
    let user: string | null = null;
    const { data: link } = await db.from('billing_customers').select('user_id').eq('stripe_customer_id', c.customer).maybeSingle();
    user = (link?.user_id as string | undefined) ?? c.user;
    if (!user) {
      const { data: row } = await db.from('subscriptions').select('user_id').eq('stripe_customer_id', c.customer).maybeSingle();
      user = (row?.user_id as string | undefined) ?? null;
    }
    if (!user) return json(500, { error: 'try_again' }); // an account not known yet: Stripe asks again
    const { error } = await db.from('subscriptions').upsert({ user_id: user, stripe_customer_id: c.customer, ...c.patch, updated_at: new Date().toISOString() });
    if (error) return json(500, { error: 'try_again' });
    /* the sale (Build 13): a paid bill at half price confirms their place, once; the count is the server's real one */
    if (c.sale) await db.rpc('sale_confirm', { p: user });
  }
  await db.from('stripe_events').update({ handled: true }).eq('id', ev.id);
  return json(200, { ok: true, handled: c.kind });
});
