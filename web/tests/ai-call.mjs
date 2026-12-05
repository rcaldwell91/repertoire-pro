/* Calls the app's AI server function as a test account (Big build 5, Part F),
   the way the app does: signed in, with the account's own sign-in token.
   Used by the AI checks (tests/ai-live.test.mjs). Never prints a token. */
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { EMAIL, password } from './test-account.mjs';

export async function signedIn(email = EMAIL) {
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await sb.auth.signInWithPassword({ email, password: password(email) });
  if (error || !data.session) throw new Error('could not sign in as ' + email);
  return { sb, token: data.session.access_token, id: data.session.user.id };
}

/** one call: its HTTP status and the JSON that came back */
export async function callAi(token, body) {
  const r = await fetch(SUPABASE_URL + '/functions/v1/ai', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + token, apikey: SUPABASE_KEY, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  let json = null;
  try {
    json = await r.json();
  } catch {
    /* not JSON */
  }
  return { status: r.status, json };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { token } = await signedIn();
  console.log(JSON.stringify(await callAi(token, { kind: 'help', question: 'ping' })));
}
