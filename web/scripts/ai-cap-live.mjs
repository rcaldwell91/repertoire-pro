/* Big build 11, Part 2: prove the LIVE AI refuses a person past their daily cap.
   Signs in as a test account (the outsider, rp-test2) and asks the cheapest question again and again,
   slowly enough to stay under the per-minute burst limit, until the server says "daily".
   Prints each refusal and how many answers came back before it; adds up the cost from each call's
   own token counts at Haiku 5.5's prices and stops at $2.
   Run: RP_ONLINE=1 node --import ./scripts/ai/ts-register.mjs scripts/ai-cap-live.mjs */
import { costOf } from '../supabase/functions/ai/logic.ts';
import { callAi, signedIn } from '../tests/ai-call.mjs';
import { OUTSIDER_EMAIL } from '../tests/test-account.mjs';

const PRICES = { usd_per_m_input: 0.1, usd_per_m_output: 0.5, usd_per_m_cache_read: 0.01, usd_per_m_cache_write: 0.125 };
const { token } = await signedIn(OUTSIDER_EMAIL);
let answered = 0, burst = 0, spent = 0;
for (let i = 1; i <= 80; i++) {
  if (spent > 2) { console.log(JSON.stringify({ stopped: 'passed $2', spent })); break; }
  const r = await callAi(token, { kind: 'help', question: 'What is a lip trill?' });
  if (r.status === 200 && r.json?.usage) {
    answered++;
    const u = r.json.usage;
    spent += costOf({ input_tokens: u.input_tokens, output_tokens: u.output_tokens, cache_read_input_tokens: u.cache_read_tokens, cache_creation_input_tokens: u.cache_write_tokens }, PRICES);
    continue;
  }
  const why = r.json?.error ?? null;
  console.log(JSON.stringify({ try: i, status: r.status, error: why, answered_before: answered }));
  if (why === 'daily') break;
  if (why === 'burst') { burst++; await new Promise((ok) => setTimeout(ok, 15000)); i--; continue; }
  break;
}
console.log(JSON.stringify({ account: 'rp-test2@…', answered, burst_waits: burst, spent_usd: Number(spent.toFixed(4)) }));
