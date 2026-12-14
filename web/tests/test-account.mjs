/* The permanent test accounts (RULEBOOK 1d): the singer, rp-test, and the
   coach linked to it, rp-coach. Their passwords are worked out from a
   secret the test machine already holds, the same way as
   services/separator/test_account.py; they are never written down. */
import { createHmac } from 'node:crypto';
import { execFileSync } from 'node:child_process';

export const EMAIL = 'rp-test@example.com';

export const COACH_EMAIL = 'rp-coach@example.com';

/* a third test account (3 Dec): an outsider, linked to no one, for proving
   that nobody can link to an account without its yes */
export const OUTSIDER_EMAIL = 'rp-test2@example.com';

export function password(email = EMAIL) {
  const secret = process.env.MODAL_TOKEN_SECRET;
  if (!secret) throw new Error('MODAL_TOKEN_SECRET is needed to sign in as a test account');
  return createHmac('sha256', secret).update('repertoire test account ' + email).digest('base64url').slice(0, 24);
}

/* 3 Dec (Robert: every check that saves a result removes it afterwards):
   remove the results this run saved, through clear_my_test_results
   (scripts/db/2026-12-02-test-results-cleanup.sql). Until that function is in
   the database the results stay, and this says so; it is never a pass. */
export function clearTestResults(url, key, token, since) {
  const out = execFileSync('curl', ['-sS', '-w', '\n%{http_code}', '-X', 'POST', url + '/rest/v1/rpc/clear_my_test_results',
    '-H', 'apikey: ' + key, '-H', 'authorization: Bearer ' + token, '-H', 'content-type: application/json',
    '--data', JSON.stringify({ since })], { encoding: 'utf8' });
  const code = Number(out.slice(out.lastIndexOf('\n') + 1));
  const body = out.slice(0, out.lastIndexOf('\n'));
  /* the XP those results earned goes with them (14 Dec: XP is kept on the account since Build 15), the same way:
     the test account's own rows, the last six hours only (clear_my_test_xp) */
  try {
    execFileSync('curl', ['-sS', '-X', 'POST', url + '/rest/v1/rpc/clear_my_test_xp', '-H', 'apikey: ' + key, '-H', 'authorization: Bearer ' + token, '-H', 'content-type: application/json',
      '--data', JSON.stringify({ since })], { encoding: 'utf8' });
  } catch { /* the results' own line below says how the clean-up went */ }
  if (code === 200) return { removed: Number(body), line: `cleaned up: ${Number(body)} test result(s) from this run` };
  return { removed: -1, line: `NOT CLEANED: this run's test results stay; the clean-up function is not in the database yet (held, ${code})` };
}
