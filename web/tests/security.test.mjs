/* Robert, 3 Dec: close the holes found in the 3 Dec read-only check. Run
   against the live database with the three test accounts only (rp-test, the
   singer; rp-coach, the coach linked to it; rp-test2, an outsider linked to
   no one). Never reads or changes anyone else's rows. Each check PASSES when
   the hole is closed and the right way still works; run before the fix, the
   hole checks FAIL, which is the proof they were open. Everything a check
   makes is put back at the end. Prints one line per check; exits 1 if any fail.
   ONLY=name,name runs some. */
import { execFileSync } from 'node:child_process';
import { SUPABASE_KEY, SUPABASE_URL } from '../src/data/config.ts';
import { COACH_EMAIL, EMAIL, OUTSIDER_EMAIL, password } from './test-account.mjs';

const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const want = (...n) => !ONLY.length || n.some((x) => ONLY.includes(x));
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' - ' + detail : ''));
}
function rest(method, path, token, body, prefer) {
  const args = ['-sS', '-X', method, SUPABASE_URL + path, '-H', 'apikey: ' + SUPABASE_KEY, '-H', 'authorization: Bearer ' + (token || SUPABASE_KEY),
    '-H', 'content-type: application/json', '-w', '\n%{http_code}'];
  if (prefer) args.push('-H', 'Prefer: ' + prefer);
  if (body !== undefined) args.push('--data', JSON.stringify(body));
  const out = execFileSync('curl', args, { encoding: 'utf8' });
  const i = out.lastIndexOf('\n');
  let json = null;
  try { json = JSON.parse(out.slice(0, i)); } catch { /* not JSON */ }
  return { status: Number(out.slice(i + 1)), json, text: out.slice(0, i) };
}
const ok2 = (r) => r.status >= 200 && r.status < 300;
function signIn(email) {
  let r = rest('POST', '/auth/v1/token?grant_type=password', null, { email, password: password(email) });
  if (!r.json?.access_token && email === OUTSIDER_EMAIL) {
    /* the outsider made once, as any sign-up would */
    rest('POST', '/auth/v1/signup', null, { email, password: password(email), data: { display_name: 'Test outsider' } });
    r = rest('POST', '/auth/v1/token?grant_type=password', null, { email, password: password(email) });
  }
  if (!r.json?.access_token || r.json.user?.email !== email) throw new Error('could not sign in as ' + email + ': ' + r.text.slice(0, 200));
  return { token: r.json.access_token, id: r.json.user.id };
}

const rows = (path, token) => { const r = rest('GET', path, token); return Array.isArray(r.json) ? r.json : []; };
const T0 = new Date(Date.now() - 1000).toISOString();
const S = signIn(EMAIL), C = signIn(COACH_EMAIL), O = signIn(OUTSIDER_EMAIL);
const FAKE = 'lookup-check@example.invalid';
const undo = [];
try {
  /* 1. nobody links to anyone without their yes */
  if (want('link-needs-yes', 'link-direct-refused', 'invite-yes-works', 'coach-cant-accept-own')) {
    rest('POST', '/rest/v1/rpc/become_coach', O.token, {});
    undo.push(() => rest('DELETE', `/rest/v1/coach_students?coach_id=eq.${O.id}&student_id=eq.${S.id}`, O.token));
    undo.push(() => rest('DELETE', `/rest/v1/coach_requests?coach_id=eq.${O.id}&student_id=eq.${S.id}`, S.token));
    const old = rest('POST', '/rest/v1/rpc/add_student_by_email', O.token, { p_email: EMAIL });
    const add = rest('POST', '/rest/v1/rpc/invite_student_by_email', O.token, { p_email: EMAIL });
    const linked = rest('GET', `/rest/v1/coach_students?select=id&coach_id=eq.${O.id}&student_id=eq.${S.id}`, O.token).json ?? [];
    const sees = rest('GET', `/rest/v1/profiles?select=id,email&id=eq.${S.id}`, O.token).json ?? [];
    const res = rest('GET', `/rest/v1/results?select=id&student_id=eq.${S.id}&limit=1`, O.token).json ?? [];
    if (want('link-needs-yes')) {
      check('link-needs-yes', linked.length === 0 && sees.length === 0 && res.length === 0,
        `an outsider who made itself a coach adds the singer by email (the old app's way): "${old.json?.message ?? old.json ?? old.status}"; invites them (the new way): "${add.json?.message ?? add.json ?? add.status}"; linked ${linked.length}; it sees the singer's profile ${sees.length} rows, results ${res.length}`);
    }
    if (want('link-direct-refused')) {
      const ins = rest('POST', '/rest/v1/coach_students', O.token, { coach_id: O.id, student_id: S.id });
      const after = rest('GET', `/rest/v1/coach_students?select=id&coach_id=eq.${O.id}&student_id=eq.${S.id}`, O.token).json ?? [];
      check('link-direct-refused', !ok2(ins) && after.length === 0, `the same coach writing the link itself: ${ins.status}; linked ${after.length}`);
    }
    if (want('coach-cant-accept-own', 'invite-yes-works')) {
      /* the invite just sent: older answered ones between the same two can still be there (the coachlink suite's), and
         the app lists only the pending one, so that is the one answered here */
      const inv = rest('GET', `/rest/v1/coach_requests?select=id,status,from_coach&coach_id=eq.${O.id}&student_id=eq.${S.id}&status=eq.pending&order=created_at.desc`, S.token).json ?? [];
      const own = inv[0] ? rest('POST', '/rest/v1/rpc/answer_request', O.token, { p_id: inv[0].id, p_yes: true }) : { status: 0 };
      const l1 = rest('GET', `/rest/v1/coach_students?select=id&coach_id=eq.${O.id}&student_id=eq.${S.id}`, O.token).json ?? [];
      if (want('coach-cant-accept-own')) check('coach-cant-accept-own', !!inv[0] && inv[0].from_coach === true && !ok2(own) && l1.length === 0,
        `the singer sees the invite: ${inv[0] ? inv[0].status : 'none'}; the coach accepting it for them: ${own.status}; linked ${l1.length}`);
      if (want('invite-yes-works') && inv[0]) {
        const yes = rest('POST', '/rest/v1/rpc/answer_invite', S.token, { p_id: inv[0].id, p_yes: true });
        const l2 = rest('GET', `/rest/v1/coach_students?select=id&coach_id=eq.${O.id}&student_id=eq.${S.id}`, O.token).json ?? [];
        const sees2 = rest('GET', `/rest/v1/profiles?select=id&id=eq.${S.id}`, O.token).json ?? [];
        check('invite-yes-works', ok2(yes) && l2.length === 1 && sees2.length === 1, `the singer says yes: ${yes.status}${ok2(yes) ? '' : ' "' + (yes.json?.message ?? '') + '"'}; linked ${l2.length}; the coach now sees the singer ${sees2.length}`);
      } else if (want('invite-yes-works')) check('invite-yes-works', false, 'no invite to answer');
    }
  }
  /* 2. coach lookups use the sign-in email, not the profile's editable one */
  if (want('lookup-sign-in-email')) {
    const pe = rest('PATCH', `/rest/v1/profiles?id=eq.${S.id}`, S.token, { email: FAKE }, 'return=representation');
    undo.push(() => rest('PATCH', `/rest/v1/profiles?id=eq.${S.id}`, S.token, { email: EMAIL }));
    const before = rest('GET', `/rest/v1/coach_requests?select=id&coach_id=eq.${O.id}&student_id=eq.${S.id}&status=eq.pending`, S.token).json ?? [];
    /* a link the singer said yes to in the check before stays; the lookup must add none */
    const linkBefore = rest('GET', `/rest/v1/coach_students?select=id&coach_id=eq.${O.id}&student_id=eq.${S.id}`, O.token).json ?? [];
    const look = rest('POST', '/rest/v1/rpc/invite_student_by_email', O.token, { p_email: FAKE });
    const msg = look.json?.message ?? JSON.stringify(look.json);
    const afterReq = rest('GET', `/rest/v1/coach_requests?select=id&coach_id=eq.${O.id}&student_id=eq.${S.id}&status=eq.pending`, S.token).json ?? [];
    const afterLink = rest('GET', `/rest/v1/coach_students?select=id&coach_id=eq.${O.id}&student_id=eq.${S.id}`, O.token).json ?? [];
    const changed = Array.isArray(pe.json) && pe.json[0]?.email === FAKE;
    rest('PATCH', `/rest/v1/profiles?id=eq.${S.id}`, S.token, { email: EMAIL });
    check('lookup-sign-in-email', !changed && afterReq.length === before.length && afterLink.length === linkBefore.length && !/Test singer|rp-test/i.test(msg),
      `the singer sets its profile's email to ${FAKE}: ${changed ? 'changed' : 'refused (' + pe.status + ')'}; looking that email up finds: "${msg}"; new requests ${afterReq.length - before.length}, new links ${afterLink.length - linkBefore.length}`);
  }
  /* 3. each person changes only their own parts of shared rows */
  if (want('message-text-fixed')) {
    const m = rest('POST', '/rest/v1/messages', C.token, { from_id: C.id, to_id: S.id, body: 'security check message' }, 'return=representation');
    const id = m.json?.[0]?.id;
    undo.push(() => id && rest('DELETE', `/rest/v1/messages?id=eq.${id}`, C.token));
    const edit = rest('PATCH', `/rest/v1/messages?id=eq.${id}`, S.token, { body: 'changed by the recipient' }, 'return=representation');
    const from = rest('PATCH', `/rest/v1/messages?id=eq.${id}`, S.token, { from_id: S.id }, 'return=representation');
    const read = rest('PATCH', `/rest/v1/messages?id=eq.${id}`, S.token, { read_at: new Date().toISOString() }, 'return=representation');
    const now = rest('GET', `/rest/v1/messages?select=body,from_id,read_at&id=eq.${id}`, S.token).json?.[0];
    check('message-text-fixed', !!id && now?.body === 'security check message' && now?.from_id === C.id && !!now?.read_at,
      `a message from the coach: the singer changing its text ${edit.status}, its sender ${from.status}, marking it read ${read.status}; now "${now?.body}", from the coach ${now?.from_id === C.id}, read ${!!now?.read_at}`);
  }
  if (want('assignment-fixed')) {
    const a = rest('POST', '/rest/v1/assignments', C.token, { coach_id: C.id, student_id: S.id, title: 'security check', note: '' }, 'return=representation');
    const id = a.json?.[0]?.id;
    undo.push(() => id && rest('DELETE', `/rest/v1/assignments?id=eq.${id}`, C.token));
    const t = rest('PATCH', `/rest/v1/assignments?id=eq.${id}`, S.token, { title: 'changed by the singer' }, 'return=representation');
    const cc = rest('PATCH', `/rest/v1/assignments?id=eq.${id}`, S.token, { coach_id: O.id }, 'return=representation');
    const done = rest('PATCH', `/rest/v1/assignments?id=eq.${id}`, S.token, { done_at: new Date().toISOString() }, 'return=representation');
    const now = rest('GET', `/rest/v1/assignments?select=title,coach_id,done_at&id=eq.${id}`, S.token).json?.[0];
    check('assignment-fixed', !!id && now?.title === 'security check' && now?.coach_id === C.id && !!now?.done_at,
      `an assignment from the coach: the singer changing its title ${t.status}, its coach ${cc.status}, marking it done ${done.status}; now "${now?.title}", the same coach ${now?.coach_id === C.id}, done ${!!now?.done_at}`);
  }
  if (want('request-fixed')) {
    const q = rest('POST', '/rest/v1/coach_requests', O.token, { student_id: O.id, coach_id: C.id, note: 'security check' }, 'return=representation');
    const id = q.json?.[0]?.id;
    undo.push(() => id && rest('DELETE', `/rest/v1/coach_requests?id=eq.${id}`, O.token));
    const n = rest('PATCH', `/rest/v1/coach_requests?id=eq.${id}`, C.token, { note: 'changed by the coach' }, 'return=representation');
    const st = rest('PATCH', `/rest/v1/coach_requests?id=eq.${id}`, C.token, { student_id: S.id }, 'return=representation');
    const now = rest('GET', `/rest/v1/coach_requests?select=note,student_id&id=eq.${id}`, O.token).json?.[0];
    const ans = rest('POST', '/rest/v1/rpc/answer_request', C.token, { p_id: id, p_yes: false });
    check('request-fixed', !!id && now?.note === 'security check' && now?.student_id === O.id && ok2(ans),
      `a request to the coach: the coach changing its note ${n.status}, whose it is ${st.status}; now "${now?.note}", still the asker's ${now?.student_id === O.id}; answering it the right way ${ans.status}`);
  }
  if (want('link-fixed')) {
    const row = (rest('GET', `/rest/v1/coach_students?select=id,student_id,level_note&coach_id=eq.${C.id}&student_id=eq.${S.id}`, C.token).json ?? [])[0];
    const mv = row ? rest('PATCH', `/rest/v1/coach_students?id=eq.${row.id}`, C.token, { student_id: O.id }, 'return=representation') : { status: 0 };
    if (Array.isArray(mv.json) && mv.json[0]?.student_id === O.id) rest('PATCH', `/rest/v1/coach_students?id=eq.${row.id}`, C.token, { student_id: S.id });
    const lv = row ? rest('PATCH', `/rest/v1/coach_students?id=eq.${row.id}`, C.token, { level_note: row.level_note }) : { status: 0 };
    const now = row ? (rest('GET', `/rest/v1/coach_students?select=student_id&id=eq.${row.id}`, C.token).json ?? [])[0] : null;
    check('link-fixed', !!row && !(Array.isArray(mv.json) && mv.json[0]?.student_id === O.id) && ok2(lv) && now?.student_id === S.id,
      `the coach moving its link to another person: ${mv.status}${Array.isArray(mv.json) && mv.json[0]?.student_id === O.id ? ' (moved, put back)' : ''}; setting its level note, the right way: ${lv.status}`);
  }
  /* 4. signed out: nothing at all */
  if (want('signed-out-nothing')) {
    const rb = rest('POST', '/rest/v1/rpc/request_between', null, { other: S.id });
    const tabs = ['profiles', 'results', 'takes', 'messages', 'coach_students', 'assignments', 'coach_requests', 'exercises', 'coach_levels'].map((t) => [t, rest('GET', `/rest/v1/${t}?select=*&limit=1`, null).status]);
    check('signed-out-nothing', !ok2(rb) && tabs.every(([, s]) => !ok2(s)),
      `signed out: request_between ${rb.status}; tables ${tabs.map(([t, s]) => `${t} ${s}`).join(', ')}`);
  }
  /* 5. the check removes the test messages it left (Robert, 4 Dec, Big build 3, Part 1.3):
     only the test accounts, only the last six hours, never signed out */
  if (want('messages-cleared')) {
    const anon = rest('POST', '/rest/v1/rpc/clear_my_test_messages', null, { since: T0 });
    const tooOld = rest('POST', '/rest/v1/rpc/clear_my_test_messages', C.token, { since: new Date(Date.now() - 7 * 3600e3).toISOString() });
    const left = () => [C, S].flatMap((a) => rest('GET', `/rest/v1/messages?select=id&created_at=gte.${encodeURIComponent(T0)}&or=(from_id.eq.${a.id},to_id.eq.${a.id})`, a.token).json ?? []);
    const before = new Set(left().map((m) => m.id)).size;
    const byC = rest('POST', '/rest/v1/rpc/clear_my_test_messages', C.token, { since: T0 });
    const byS = rest('POST', '/rest/v1/rpc/clear_my_test_messages', S.token, { since: T0 });
    const after = new Set(left().map((m) => m.id)).size;
    check('messages-cleared', !ok2(anon) && !ok2(tooOld) && ok2(byC) && ok2(byS) && after === 0 && (!want('message-text-fixed') || before >= 1),
      `test messages from this check: ${before} before, removed ${byC.json} by the coach and ${byS.json} by the singer, ${after} after; signed out: ${anon.status}; older than six hours: ${tooOld.status}`);
  }
  /* 6. Your exercises (Build 19, Part 5): each person's own, on the server. The singer adds one; its coach, an
     outsider and a signed-out person can't read, change, delete or add for it; the singer then deletes its own. */
  if (want('my-exercises-owner-only')) {
    const T = 'owner check exercise';
    const add = rest('POST', '/rest/v1/my_exercises', S.token, { owner_id: S.id, title: T, kind: 'warmup', arrangements: [] }, 'return=representation');
    const id = add.json?.[0]?.id;
    undo.push(() => id && rest('DELETE', `/rest/v1/my_exercises?id=eq.${id}`, S.token));
    const own = rows(`/rest/v1/my_exercises?select=id&id=eq.${id}`, S.token).length;
    const reads = { coach: rows(`/rest/v1/my_exercises?select=id&id=eq.${id}`, C.token).length, outsider: rows(`/rest/v1/my_exercises?select=id&id=eq.${id}`, O.token).length,
      outsiderAll: rows(`/rest/v1/my_exercises?select=id&owner_id=eq.${S.id}`, O.token).length };
    const edit = rest('PATCH', `/rest/v1/my_exercises?id=eq.${id}`, O.token, { title: 'changed by an outsider' }, 'return=representation');
    const del = rest('DELETE', `/rest/v1/my_exercises?id=eq.${id}`, O.token, undefined, 'return=representation');
    const forOther = rest('POST', '/rest/v1/my_exercises', O.token, { owner_id: S.id, title: T, kind: 'warmup', arrangements: [] });
    const outRead = rest('GET', `/rest/v1/my_exercises?select=id&id=eq.${id}`, null);
    const outAdd = rest('POST', '/rest/v1/my_exercises', null, { owner_id: S.id, title: T, kind: 'warmup', arrangements: [] });
    const still = rows(`/rest/v1/my_exercises?select=title&id=eq.${id}`, S.token)[0]?.title;
    const gone = rest('DELETE', `/rest/v1/my_exercises?id=eq.${id}`, S.token);
    const after = rows(`/rest/v1/my_exercises?select=id&id=eq.${id}`, S.token).length;
    check('my-exercises-owner-only', ok2(add) && !!id && own === 1 && reads.coach + reads.outsider + reads.outsiderAll === 0
      && (edit.json ?? []).length === 0 && (del.json ?? []).length === 0 && !ok2(forOther) && !ok2(outRead) && !ok2(outAdd) && still === T && ok2(gone) && after === 0,
      `the singer adds its own ${add.status} and reads it ${own}; its coach reads ${reads.coach}, an outsider ${reads.outsider} (by owner ${reads.outsiderAll}); ` +
      `the outsider changes ${(edit.json ?? []).length} and deletes ${(del.json ?? []).length}; adds one for the singer ${forOther.status}; ` +
      `signed out reads ${outRead.status}, adds ${outAdd.status}; still "${still}"; the singer deletes its own ${gone.status}, left ${after}`);
  }
} catch (e) {
  check('setup', false, String(e.message || e));
} finally {
  for (const f of undo.reverse()) { try { f(); } catch { /* best effort */ } }
}
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} checks failed` : `all ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
