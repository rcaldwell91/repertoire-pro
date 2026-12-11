/* Billing: Checkout and the customer portal (Big build 10, Part 4, TEST MODE ONLY).
   POST { action: 'checkout', plan, interval } -> { url }  Stripe Checkout on Stripe's own page
        { action: 'pack', pack }               -> { url }  a song pack, one payment (Big build 12)
        { action: 'trial' }                    -> { url }  the trial that needs a card: save a card, nothing bought (Big build 12)
        { action: 'pause', months } | { action: 'keep' } | { action: 'cancel' } | { action: 'resume' }  the cancel screen (Build 13)
        { action: 'portal' }                   -> { url }  the customer portal (cancel, card, invoices)
        { action: 'setup' }                    -> the owner only: makes the products and prices (once) and the portal's settings
   - The key is the Supabase secret STRIPE_SECRET_KEY: never in the app, the repo, a report or a log. A key
     that is not a test-mode key (sk_test_ / rk_test_) is refused: this build is the sandbox only.
   - Only a signed-in account the server lets open the billing screens (billing_allowed(): the owner and
     the test accounts while BILLING_ON is off). What plan anyone has is never set here: only the signed webhook does that.
   Deployed with verify_jwt on. Source: web/supabase/functions/billing. */
import { createClient } from 'npm:@supabase/supabase-js@2.117.2';
import { cancelOffers, fromPriceKey, packKey, PAUSE_MONTHS, priceKey, SONG_PACKS, type Interval, type PlanId } from '../../../src/core/billing.ts';
import { testKey } from '../stripe-webhook/logic.ts';
import { APP, SALE_COUPON, saleCouponBody, applyCouponBody, cancelBody, checkoutBody, keepCouponBody, keepCouponId, packBodies, packCheckoutBody, pauseBody, portalConfigBody, priceBodies, resumeBody, trialCardBody, webhookBody } from './logic.ts';

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const URL_ = Deno.env.get('SUPABASE_URL')!;
const db = createClient(URL_, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });

async function stripe(path: string, key: string, body?: string, method = body ? 'POST' : 'GET') {
  const r = await fetch('https://api.stripe.com' + path, { method, headers: { Authorization: 'Bearer ' + key, ...(body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) }, body });
  const j = await r.json().catch(() => null);
  return { ok: r.ok, status: r.status, json: j as Record<string, any> | null };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return reply(405, { error: 'bad_request' });

  const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: got } = await db.auth.getUser(jwt);
  const user = got?.user;
  if (!user) return reply(401, { error: 'signed_out' });
  if (!user.email_confirmed_at) return reply(403, { error: 'not_confirmed' });

  /* who may: asked as this person (billing_allowed only answers for the caller) */
  const me = createClient(URL_, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: 'Bearer ' + jwt } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data: allowed } = await me.rpc('billing_allowed');
  if (allowed !== true) return reply(403, { error: 'not_allowed' });

  const key = Deno.env.get('STRIPE_SECRET_KEY') ?? '';
  if (!key) return reply(503, { error: 'not_ready' });
  if (!testKey(key)) return reply(503, { error: 'live_key_refused' });

  let body: { action?: string; plan?: string; interval?: string };
  try {
    body = JSON.parse(await req.text());
  } catch {
    return reply(400, { error: 'bad_request' });
  }

  if (body.action === 'setup') {
    const { data: role } = await me.rpc('my_role');
    if ((role as { role?: string } | null)?.role !== 'owner') return reply(403, { error: 'owner_only' });
    const made: string[] = [];
    for (const p of priceBodies()) {
      const have = await stripe(`/v1/prices?lookup_keys[]=${priceKey(p.plan, p.interval)}&active=true`, key);
      if (have.ok && (have.json?.data?.length ?? 0) > 0) continue;
      const r = await stripe('/v1/prices', key, p.body);
      if (!r.ok) return reply(502, { error: 'stripe_failed', status: r.status });
      made.push(priceKey(p.plan, p.interval));
    }
    for (const p of packBodies()) {
      const have = await stripe(`/v1/prices?lookup_keys[]=${packKey(p.id)}&active=true`, key);
      if (have.ok && (have.json?.data?.length ?? 0) > 0) continue;
      const r = await stripe('/v1/prices', key, p.body);
      if (!r.ok) return reply(502, { error: 'stripe_failed', status: r.status });
      made.push(packKey(p.id));
    }
    /* the sale's coupon (Build 13), made once */
    const sc = await stripe(`/v1/coupons/${SALE_COUPON}`, key);
    if (!sc.ok) {
      const r = await stripe('/v1/coupons', key, saleCouponBody());
      if (!r.ok) return reply(502, { error: 'stripe_failed', status: r.status });
      made.push('sale coupon');
    }
    const confs = await stripe('/v1/billing_portal/configurations?active=true&limit=20', key);
    const mine = (confs.json?.data ?? []).find((c: any) => c.metadata?.app === 'repertoire-pro');
    if (!mine) {
      const r = await stripe('/v1/billing_portal/configurations', key, portalConfigBody());
      if (!r.ok) return reply(502, { error: 'stripe_failed', status: r.status });
      made.push('portal');
    }
    /* the webhook endpoint: made once; Stripe shows its signing secret only now, so it goes straight into Vault (never to the phone, a log or a reply) */
    const hookUrl = URL_ + '/functions/v1/stripe-webhook';
    const kept = (await db.rpc('read_webhook_secret')).data as string | null;
    const eps = await stripe('/v1/webhook_endpoints?limit=100', key);
    const have = (eps.json?.data ?? []).some((e: any) => e.url === hookUrl && e.status === 'enabled');
    if (!have || !kept) {
      const r = await stripe('/v1/webhook_endpoints', key, webhookBody(hookUrl));
      if (!r.ok || !r.json?.secret) return reply(502, { error: 'stripe_failed', status: r.status });
      const { error } = await db.rpc('store_webhook_secret', { p: r.json.secret });
      if (error) return reply(502, { error: 'not_ready' });
      made.push('webhook');
    }
    return reply(200, { ok: true, made });
  }

  if (body.action === 'checkout') {
    const plan = body.plan as PlanId, interval = body.interval as Interval;
    if (!['planA', 'planB', 'planC'].includes(plan) || !['month', 'year'].includes(interval)) return reply(400, { error: 'bad_request' });
    const found = await stripe(`/v1/prices?lookup_keys[]=${priceKey(plan, interval)}&active=true`, key);
    const price = found.json?.data?.[0]?.id as string | undefined;
    if (!found.ok || !price || !fromPriceKey(found.json?.data?.[0]?.lookup_key)) return reply(503, { error: 'not_ready' });
    const { data: c } = await db.from('billing_customers').select('stripe_customer_id').eq('user_id', user.id).maybeSingle();
    /* the sale: half off for the first 1,000 paying singers, while the server's real count is under it */
    const { data: open } = await db.rpc('sale_open');
    const { data: had } = await db.from('sale_slots').select('user_id').eq('user_id', user.id).maybeSingle();
    const coupon = open === true || had ? SALE_COUPON : null;
    const r = await stripe('/v1/checkout/sessions', key, checkoutBody({ price, user: user.id, email: user.email ?? null, customer: (c?.stripe_customer_id as string | undefined) ?? null, coupon }));
    if (!r.ok || !r.json?.url) return reply(502, { error: 'stripe_failed', status: r.status });
    return reply(200, { url: r.json.url });
  }

  if (body.action === 'trial') {
    /* the trial that needs a card (TRIAL_NEEDS_CARD on, the server's copy): save a card on Stripe's page, nothing bought */
    const { data: b } = await db.from('billing_settings').select('trial_needs_card').eq('id', 1).maybeSingle();
    if (!b?.trial_needs_card) return reply(400, { error: 'bad_request' });
    const { data: had } = await db.from('trials').select('user_id').eq('user_id', user.id).maybeSingle();
    if (had) return reply(409, { error: 'had_trial' });
    const { data: c } = await db.from('billing_customers').select('stripe_customer_id').eq('user_id', user.id).maybeSingle();
    const r = await stripe('/v1/checkout/sessions', key, trialCardBody({ user: user.id, email: user.email ?? null, customer: (c?.stripe_customer_id as string | undefined) ?? null }));
    if (!r.ok || !r.json?.url) return reply(502, { error: 'stripe_failed', status: r.status });
    return reply(200, { url: r.json.url });
  }

  if (body.action === 'pack') {
    /* a song pack: one payment on Stripe's page; the webhook adds the songs once it is paid */
    const pack = SONG_PACKS.find((p) => p.id === (body as { pack?: string }).pack);
    if (!pack) return reply(400, { error: 'bad_request' });
    const found = await stripe(`/v1/prices?lookup_keys[]=${packKey(pack.id)}&active=true`, key);
    const price = found.json?.data?.[0]?.id as string | undefined;
    if (!found.ok || !price) return reply(503, { error: 'not_ready' });
    const { data: c } = await db.from('billing_customers').select('stripe_customer_id').eq('user_id', user.id).maybeSingle();
    const r = await stripe('/v1/checkout/sessions', key, packCheckoutBody({ price, user: user.id, email: user.email ?? null, customer: (c?.stripe_customer_id as string | undefined) ?? null, pack: pack.id }));
    if (!r.ok || !r.json?.url) return reply(502, { error: 'stripe_failed', status: r.status });
    return reply(200, { url: r.json.url });
  }

  /* the cancel screen (Build 13): pause, the discount to stay, cancel, and coming back from a pause. Each acts on this
     account's own subscription only; what the plan becomes is still written only by the signed webhook. */
  if (body.action === 'pause' || body.action === 'keep' || body.action === 'cancel' || body.action === 'resume') {
    const { data: sub } = await db.from('subscriptions').select('stripe_subscription_id, paying_since, status').eq('user_id', user.id).maybeSingle();
    const sid = sub?.stripe_subscription_id as string | undefined;
    if (!sid) return reply(404, { error: 'no_customer' });
    let r;
    if (body.action === 'pause') {
      const months = Number((body as { months?: unknown }).months);
      if (!PAUSE_MONTHS.includes(months)) return reply(400, { error: 'bad_request' });
      r = await stripe(`/v1/subscriptions/${encodeURIComponent(sid)}`, key, pauseBody(months, Date.now()));
    } else if (body.action === 'resume') {
      r = await stripe(`/v1/subscriptions/${encodeURIComponent(sid)}`, key, resumeBody());
    } else if (body.action === 'cancel') {
      r = await stripe(`/v1/subscriptions/${encodeURIComponent(sid)}`, key, cancelBody());
    } else {
      /* the discount is the server's own reading of how long they have paid, never a number the phone sends */
      const days = sub?.paying_since ? Math.floor((Date.now() - Date.parse(sub.paying_since as string)) / 86400e3) : 0;
      const offer = cancelOffers(days).discount;
      if (!offer) return reply(400, { error: 'bad_request' });
      const id = keepCouponId(offer.percentOff, offer.months);
      const have = await stripe(`/v1/coupons/${id}`, key);
      if (!have.ok) {
        const made = await stripe('/v1/coupons', key, keepCouponBody(offer.percentOff, offer.months));
        if (!made.ok) return reply(502, { error: 'stripe_failed', status: made.status });
      }
      r = await stripe(`/v1/subscriptions/${encodeURIComponent(sid)}`, key, applyCouponBody(id));
    }
    if (!r.ok) return reply(502, { error: 'stripe_failed', status: r.status });
    return reply(200, { ok: true });
  }

  if (body.action === 'portal') {
    const { data: c } = await db.from('billing_customers').select('stripe_customer_id').eq('user_id', user.id).maybeSingle();
    const { data: s } = await db.from('subscriptions').select('stripe_customer_id').eq('user_id', user.id).maybeSingle();
    const customer = (c?.stripe_customer_id ?? s?.stripe_customer_id) as string | undefined;
    if (!customer) return reply(404, { error: 'no_customer' });
    const confs = await stripe('/v1/billing_portal/configurations?active=true&limit=20', key);
    const mine = (confs.json?.data ?? []).find((x: any) => x.metadata?.app === 'repertoire-pro');
    const r = await stripe('/v1/billing_portal/sessions', key, `customer=${encodeURIComponent(customer)}&return_url=${encodeURIComponent(APP)}${mine ? '&configuration=' + encodeURIComponent(mine.id) : ''}`);
    if (!r.ok || !r.json?.url) return reply(502, { error: 'stripe_failed', status: r.status });
    return reply(200, { url: r.json.url });
  }
  return reply(400, { error: 'bad_request' });
});
