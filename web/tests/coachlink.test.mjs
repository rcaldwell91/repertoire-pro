/* Pause, Stop working together, and editing or deleting your own message, for real (Build 18, Part 0, 16 Dec).
   The coach database change (scripts/db/2026-12-14-coach-student.sql) is applied (15 Dec), so this runs against the
   live database with the three test accounts only: rp-test (the singer), rp-coach (its coach), rp-test2 (an outsider
   who becomes a second coach for the Stop check). Never reads or changes anyone else's rows. Everything a check makes
   is put back with the app's own ways (the coach deletes its assignment, the singer deletes its take, the test
   message clean-up); nothing is deleted raw.
   - pause-refuses-assignment: Robert's "not proven yet": with the pair NOT paused the coach's assignment goes through;
     the singer pauses; the SAME assignment is refused while the coach is still a coach who teaches this singer
     (i_am_coach and teaches stay true; only pair_paused turned true), and messages both ways are refused too; the
     singer resumes; the same assignment goes through again
   - pause-only-mine: an outsider can't pause someone else's coach; a coach can't pause themselves for the singer
   - message-edit-own: the singer edits its own message (the words change, marked edited); the coach can't edit or
     delete the singer's message; the singer deletes it, and it is gone for both
   - stop-loses-access: a second coach (the outsider) linked by invite, with a message, an assignment and a sent take;
     the singer stops working together; that coach then reads none of it (messages, assignments, takes, the singer's
     profile) and can't send; the singer still has all of it; reconnecting (a new invite, yes) gives access again
   Prints one line per check; exits 1 if any fail. ONLY=name,name runs some. */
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
const rpc = (fn, token, args = {}) => rest('POST', '/rest/v1/rpc/' + fn, token, args);
function signIn(email) {
  const r = rest('POST', '/auth/v1/token?grant_type=password', null, { email, password: password(email) });
  if (!r.json?.access_token || r.json.user?.email !== email) throw new Error('could not sign in as ' + email + ': ' + r.text.slice(0, 200));
  return { token: r.json.access_token, id: r.json.user.id };
}
const rows = (path, token) => {
  const r = rest('GET', path, token);
  return Array.isArray(r.json) ? r.json : [];
};

const T0 = new Date(Date.now() - 1000).toISOString();
const S = signIn(EMAIL), C = signIn(COACH_EMAIL), O = signIn(OUTSIDER_EMAIL);
const undo = [];
const paused = () => rows(`/rest/v1/coach_students?select=paused_at&coach_id=eq.${C.id}&student_id=eq.${S.id}`, S.token)[0]?.paused_at ?? null;
try {
  if (!rows(`/rest/v1/coach_students?select=coach_id&coach_id=eq.${C.id}&student_id=eq.${S.id}`, S.token).length) throw new Error('the test coach is not linked to the test singer');
  /* never leave the test pair paused, whatever happens below */
  undo.push(() => paused() && rpc('pause_coach', S.token, { p_coach: C.id, p_pause: false }));

  if (want('pause-refuses-assignment')) {
    const assign = (title) => rest('POST', '/rest/v1/assignments', C.token, { coach_id: C.id, student_id: S.id, title, note: '' }, 'return=representation');
    const drop = (r) => { const id = r.json?.[0]?.id; if (id) rest('DELETE', `/rest/v1/assignments?id=eq.${id}`, C.token); };
    const TITLE = 'pause check assignment';
    const before = assign(TITLE);
    drop(before);
    const p = rpc('pause_coach', S.token, { p_coach: C.id, p_pause: true });
    const isPaused = !!paused();
    const stillCoach = rpc('i_am_coach', C.token).json, stillTeaches = rpc('teaches', C.token, { s: S.id });
    const pp = rpc('pair_paused', C.token, { a: C.id, b: S.id }).json;
    const during = assign(TITLE);
    drop(during);
    const msgC = rest('POST', '/rest/v1/messages', C.token, { from_id: C.id, to_id: S.id, body: 'pause check message' });
    const msgS = rest('POST', '/rest/v1/messages', S.token, { from_id: S.id, to_id: C.id, body: 'pause check message' });
    const r = rpc('pause_coach', S.token, { p_coach: C.id, p_pause: false });
    const isResumed = !paused();
    const after = assign(TITLE);
    drop(after);
    const left = rows(`/rest/v1/assignments?select=id&coach_id=eq.${C.id}&student_id=eq.${S.id}&title=eq.${encodeURIComponent(TITLE)}`, C.token).length;
    const teaches = stillTeaches.json;
    check('pause-refuses-assignment', ok2(before) && ok2(p) && isPaused && stillCoach === true && stillTeaches.json === true && pp === true && during.status === 403 && /row-level security/.test(during.json?.message ?? '')
      && msgC.status === 403 && msgS.status === 403 && ok2(r) && isResumed && ok2(after) && left === 0,
      `not paused: the coach's assignment ${before.status}; the singer pauses ${p.status} (paused ${isPaused}); still a coach ${stillCoach}, teaches ${teaches}, pair_paused ${pp}; ` +
      `the same assignment ${during.status} "${during.json?.message ?? ''}"; a message from the coach ${msgC.status}, to the coach ${msgS.status}; resumed ${r.status} (${isResumed}); the same assignment ${after.status}; left behind ${left}`);
  }

  if (want('pause-only-mine')) {
    const o = rpc('pause_coach', O.token, { p_coach: C.id, p_pause: true });
    const c = rpc('pause_coach', C.token, { p_coach: C.id, p_pause: true });
    const still = paused();
    check('pause-only-mine', !ok2(o) && !ok2(c) && !still,
      `an outsider pausing the singer's coach: ${o.status} "${o.json?.message ?? ''}"; the coach pausing itself: ${c.status} "${c.json?.message ?? ''}"; the pair paused now ${!!still}`);
  }

  if (want('message-edit-own')) {
    const m = rest('POST', '/rest/v1/messages', S.token, { from_id: S.id, to_id: C.id, body: 'edit check message' }, 'return=representation');
    const id = m.json?.[0]?.id;
    const e = rpc('edit_my_message', S.token, { p_id: id, p_body: 'edit check message, changed' });
    const seen = rows(`/rest/v1/messages?select=body,edited_at&id=eq.${id}`, C.token)[0];
    const ce = rpc('edit_my_message', C.token, { p_id: id, p_body: 'changed by the coach' });
    const cd = rpc('delete_my_message', C.token, { p_id: id });
    const blank = rpc('edit_my_message', S.token, { p_id: id, p_body: '   ' });
    const kept = rows(`/rest/v1/messages?select=body&id=eq.${id}`, S.token)[0]?.body;
    const d = rpc('delete_my_message', S.token, { p_id: id });
    const goneS = rows(`/rest/v1/messages?select=id&id=eq.${id}`, S.token).length, goneC = rows(`/rest/v1/messages?select=id&id=eq.${id}`, C.token).length;
    check('message-edit-own', !!id && ok2(e) && seen?.body === 'edit check message, changed' && !!seen?.edited_at && !ok2(ce) && !ok2(cd) && !ok2(blank) && kept === 'edit check message, changed'
      && ok2(d) && goneS === 0 && goneC === 0,
      `the singer edits its message ${e.status}: the coach sees "${seen?.body}", edited ${!!seen?.edited_at}; the coach editing it ${ce.status}, deleting it ${cd.status}; an empty edit ${blank.status}, still "${kept}"; ` +
      `the singer deletes it ${d.status}: left for the singer ${goneS}, for the coach ${goneC}`);
  }

  if (want('stop-loses-access')) {
    const link = () => {
      rpc('become_coach', O.token);
      rpc('invite_student_by_email', O.token, { p_email: EMAIL });
      const inv = rows(`/rest/v1/coach_requests?select=id&coach_id=eq.${O.id}&student_id=eq.${S.id}&status=eq.pending`, S.token);
      if (inv[0]) rpc('answer_invite', S.token, { p_id: inv[0].id, p_yes: true });
      return rows(`/rest/v1/coach_students?select=coach_id&coach_id=eq.${O.id}&student_id=eq.${S.id}`, S.token).length === 1;
    };
    const linked = link();
    if (!linked) throw new Error('could not link the second coach for the Stop check');
    undo.push(() => rows(`/rest/v1/coach_students?select=coach_id&coach_id=eq.${O.id}&student_id=eq.${S.id}`, S.token).length && rpc('stop_coach', S.token, { p_coach: O.id }));
    const msg = rest('POST', '/rest/v1/messages', O.token, { from_id: O.id, to_id: S.id, body: 'stop check message' }, 'return=representation').json?.[0]?.id;
    const asg = rest('POST', '/rest/v1/assignments', O.token, { coach_id: O.id, student_id: S.id, title: 'stop check assignment', note: '' }, 'return=representation').json?.[0]?.id;
    const tk = rest('POST', '/rest/v1/takes', S.token, { student_id: S.id, coach_id: O.id, title: 'stop check take', kind: 'practice' }, 'return=representation').json?.[0]?.id;
    undo.push(() => tk && rest('DELETE', `/rest/v1/takes?id=eq.${tk}`, S.token));
    const sees = (t) => ({
      msg: rows(`/rest/v1/messages?select=id&id=eq.${msg}`, t).length, asg: rows(`/rest/v1/assignments?select=id&id=eq.${asg}`, t).length,
      take: rows(`/rest/v1/takes?select=id&id=eq.${tk}`, t).length, profile: rows(`/rest/v1/profiles?select=id&id=eq.${S.id}`, t).length });
    const beforeO = sees(O.token);
    const st = rpc('stop_coach', S.token, { p_coach: O.id });
    const afterO = sees(O.token), afterS = sees(S.token);
    const ended = rows(`/rest/v1/coach_ended?select=coach_id&coach_id=eq.${O.id}&student_id=eq.${S.id}`, S.token).length;
    const send = rest('POST', '/rest/v1/messages', O.token, { from_id: O.id, to_id: S.id, body: 'after stop' });
    const assignAfter = rest('POST', '/rest/v1/assignments', O.token, { coach_id: O.id, student_id: S.id, title: 'after stop', note: '' });
    const again = link();
    const reO = sees(O.token);
    if (asg) rest('DELETE', `/rest/v1/assignments?id=eq.${asg}`, O.token);
    const asgLeft = rows(`/rest/v1/assignments?select=id&id=eq.${asg}`, S.token).length;
    check('stop-loses-access', !!msg && !!asg && !!tk && beforeO.msg + beforeO.asg + beforeO.take === 3 && ok2(st) && ended === 1
      && afterO.msg + afterO.asg + afterO.take + afterO.profile === 0 && afterS.msg + afterS.asg + afterS.take === 3 && !ok2(send) && !ok2(assignAfter)
      && again && reO.msg + reO.asg + reO.take === 3 && asgLeft === 0,
      `a second coach linked, with a message, an assignment and a sent take; it reads ${JSON.stringify(beforeO)}; the singer stops ${st.status}; ` +
      `that coach now reads ${JSON.stringify(afterO)} and can't send (${send.status}) or assign (${assignAfter.status}); the singer still has ${JSON.stringify(afterS)}; ` +
      `reconnected ${again}: it reads ${JSON.stringify(reO)}; its assignment taken back ${asgLeft === 0}`);
  }
} catch (e) {
  check('setup', false, String(e.message || e));
} finally {
  for (const f of undo.reverse()) { try { f(); } catch { /* best effort */ } }
  for (const a of [C, S, O]) { try { rpc('clear_my_test_messages', a.token, { since: T0 }); } catch { /* best effort */ } }
  const p = paused();
  if (p) check('left-clean', false, 'the test pair was left paused');
}
const failed = results.filter((r) => !r.ok);
console.log(failed.length ? `${failed.length} of ${results.length} checks failed` : `all ${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
