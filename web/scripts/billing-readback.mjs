/* Big build 11, Part 3: read the applied billing tables and functions back through the real API, as each
   kind of person: signed out, a test singer, the other test singer, the coach. Prints one line each.
   Run: NODE_USE_ENV_PROXY=1 node scripts/billing-readback.mjs */
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { COACH_EMAIL, EMAIL, OUTSIDER_EMAIL, password } from '../tests/test-account.mjs';
const H = (t) => ({ apikey: SUPABASE_KEY, 'content-type': 'application/json', ...(t ? { authorization: 'Bearer ' + t } : {}) });
const call = async (method, path, t, body) => {
  const r = await fetch(SUPABASE_URL + path, { method, headers: H(t), body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let j = null; try { j = JSON.parse(text); } catch { /* */ }
  return { status: r.status, j, text: text.slice(0, 120) };
};
const login = async (email) => (await call('POST', '/auth/v1/token?grant_type=password', null, { email, password: password(email) })).j.access_token;
const rpc = (fn, t, b = {}) => call('POST', '/rest/v1/rpc/' + fn, t, b);
const out = (k, v) => console.log(k.padEnd(46), v);
for (const [who, email] of [['rp-test', EMAIL], ['rp-test2', OUTSIDER_EMAIL], ['rp-coach', COACH_EMAIL]]) {
  const t = await login(email);
  const p = (await rpc('my_plan', t)).j;
  out(`${who} my_plan`, JSON.stringify({ billing_on: p?.billing_on, can_open: p?.can_open, access: p?.access }));
  for (const tb of ['subscriptions', 'billing_customers', 'stripe_events', 'billing_settings']) {
    const r = await call('GET', `/rest/v1/${tb}?select=*`, t);
    out(`${who} read ${tb}`, `${r.status} ${r.status === 200 ? 'rows ' + (r.j?.length ?? '?') : r.j?.message ?? ''}`);
  }
  const w = await call('POST', '/rest/v1/subscriptions', t, { user_id: '00000000-0000-0000-0000-000000000001', plan: 'plan2', status: 'active' });
  out(`${who} write subscriptions`, `${w.status} ${w.j?.message ?? ''}`);
  const u = await call('PATCH', '/rest/v1/billing_settings?id=eq.1', t, { billing_on: true });
  out(`${who} switch billing on`, `${u.status} ${u.j?.message ?? ''}`);
  out(`${who} billing_overview`, `${(await rpc('billing_overview', t)).status} ${(await rpc('billing_overview', t)).j?.message ?? ''}`);
  out(`${who} store_webhook_secret`, `${(await rpc('store_webhook_secret', t, { p: 'x' })).status}`);
  out(`${who} read_webhook_secret`, `${(await rpc('read_webhook_secret', t)).status}`);
  out(`${who} split_allowance`, JSON.stringify((await rpc('split_allowance', t)).j));
}
const a = await rpc('my_plan', null);
out('signed out my_plan', `${a.status} ${a.j?.message ?? a.text}`);
out('signed out read subscriptions', `${(await call('GET', '/rest/v1/subscriptions?select=*', null)).status}`);
out('signed out split_allowance', `${(await rpc('split_allowance', null)).status}`);
