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
  out(`${who} my_plan`, JSON.stringify({ billing_on: p?.billing_on, can_open: p?.can_open, access: p?.access, data: p?.data, paying_since: p?.paying_since }));
  for (const tb of ['subscriptions', 'billing_customers', 'stripe_events', 'billing_settings', 'plan_limits', 'trials', 'song_credits', 'paid_data', 'practice_days']) {
    const r = await call('GET', `/rest/v1/${tb}?select=*`, t);
    out(`${who} read ${tb}`, `${r.status} ${r.status === 200 ? 'rows ' + (r.j?.length ?? '?') : r.j?.message ?? ''}`);
  }
  const w = await call('POST', '/rest/v1/subscriptions', t, { user_id: '00000000-0000-0000-0000-000000000001', plan: 'planC', status: 'active' });
  out(`${who} write subscriptions`, `${w.status} ${w.j?.message ?? ''}`);
  const u = await call('PATCH', '/rest/v1/billing_settings?id=eq.1', t, { billing_on: true });
  out(`${who} switch billing on`, `${u.status} ${u.j?.message ?? ''}`);
  out(`${who} billing_overview`, `${(await rpc('billing_overview', t)).status} ${(await rpc('billing_overview', t)).j?.message ?? ''}`);
  out(`${who} store_webhook_secret`, `${(await rpc('store_webhook_secret', t, { p: 'x' })).status}`);
  out(`${who} read_webhook_secret`, `${(await rpc('read_webhook_secret', t)).status}`);
  out(`${who} split_allowance`, JSON.stringify((await rpc('split_allowance', t)).j));
  /* Big build 12: the server-only doors stay shut to a person */
  out(`${who} access_of`, `${(await rpc('access_of', t, { p: '00000000-0000-0000-0000-000000000001' })).status}`);
  out(`${who} start_trial_with_card`, `${(await rpc('start_trial_with_card', t, { p: '00000000-0000-0000-0000-000000000001', p_fingerprint: 'x' })).status}`);
  out(`${who} add_song_credits`, `${(await rpc('add_song_credits', t, { p: '00000000-0000-0000-0000-000000000001', p_songs: 99, p_ref: 'x' })).status}`);
  /* Build 13: the stopping doors stay shut to a person */
  for (const [fn, b] of [['purge_paid_data', { p: '00000000-0000-0000-0000-000000000001', p_check: true }], ['billing_sweep', { p_force: true }], ['data_state_of', { p: '00000000-0000-0000-0000-000000000001' }], ['paid_ended_at', { p: '00000000-0000-0000-0000-000000000001' }]])
    out(`${who} ${fn}`, `${(await rpc(fn, t, b)).status}`);
  out(`${who} my_practice_days`, `${(await rpc('my_practice_days', t)).status} ${JSON.stringify((await rpc('my_practice_days', t)).j)}`);
  const w2 = await call('POST', '/rest/v1/song_credits', t, { user_id: '00000000-0000-0000-0000-000000000001', songs: 99 });
  out(`${who} write song_credits`, `${w2.status} ${w2.j?.message ?? ''}`);
  const w3 = await call('PATCH', '/rest/v1/plan_limits?access=eq.free', t, { new_songs_a_month: 99 });
  out(`${who} change plan_limits`, `${w3.status} ${w3.j?.message ?? ''}`);
}
for (const fn of ['start_trial', 'ensure_signup_trial', 'access_of', 'add_song_credits', 'mark_practised', 'my_practice_days', 'purge_paid_data']) out(`signed out ${fn}`, `${(await rpc(fn, null)).status}`);
const a = await rpc('my_plan', null);
out('signed out my_plan', `${a.status} ${a.j?.message ?? a.text}`);
out('signed out read subscriptions', `${(await call('GET', '/rest/v1/subscriptions?select=*', null)).status}`);
out('signed out split_allowance', `${(await rpc('split_allowance', null)).status}`);
