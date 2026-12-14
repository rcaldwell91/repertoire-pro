import { EXERCISES } from '../core/exercises';
import { supabase, user } from './auth';
import { myCoaches, type Coach } from './takes';

/* What a real coach gave this singer (Build 15, Part 4): the assignments the coach made in the coach's own screens
   (the "assignments" table, which the singer can read for themselves and nobody else's), by coach. Read only: the
   server decides whose they are. Nothing here is made up: with no coach, or nothing assigned, there is nothing. */
export interface Assignment {
  readonly id: string;
  readonly coach_id: string;
  readonly title: string;
  /** what the coach wrote with it, when they wrote something */
  readonly note: string;
  /** the app exercise it is, when it is one of the app's */
  readonly ex: string | null;
  /** 'daily': every day; anything else: once, until done */
  readonly daily: boolean;
  readonly created_at: string;
}
export interface CoachWork {
  readonly coach: Coach;
  /** the linked-since date, when the account gives one */
  readonly since: string | null;
  /** still to do: every-day ones, and one-off ones not done yet */
  readonly open: readonly Assignment[];
  /** everything this coach assigned that carries a note from them, newest first (done or not) */
  readonly noted: readonly Assignment[];
}

const known = new Set(EXERCISES.map((e) => e.id as string));

/** each coach of this singer, with what they assigned that is still to do; null when signed out or unreachable */
export async function coachWork(): Promise<CoachWork[] | null> {
  const me = user()?.id;
  if (!me) return null;
  try {
    const coaches = await myCoaches();
    if (!coaches) return null;
    if (!coaches.length) return [];
    const [rows, links] = await Promise.all([
      supabase.from('assignments').select('id, coach_id, title, note, app_ex_id, cadence, done_at, created_at').eq('student_id', me).order('created_at', { ascending: false }),
      supabase.from('coach_students').select('coach_id, created_at').eq('student_id', me),
    ]);
    if (rows.error) return null;
    const since = new Map<string, string>(((links.error ? [] : links.data) ?? []).map((r) => [r.coach_id as string, r.created_at as string]));
    const all = (rows.data ?? []).map((r) => ({ a: { id: String(r.id), coach_id: r.coach_id as string, title: (r.title as string) || '', note: ((r.note as string) || '').trim(),
      ex: known.has(r.app_ex_id as string) ? (r.app_ex_id as string) : null, daily: r.cadence === 'daily', created_at: r.created_at as string } as Assignment,
      open: r.cadence === 'daily' || !r.done_at }));
    return coaches.map((c) => ({ coach: c, since: since.get(c.id) ?? null, open: all.filter((x) => x.open && x.a.coach_id === c.id).map((x) => x.a),
      noted: all.filter((x) => x.a.note && x.a.coach_id === c.id).map((x) => x.a) }));
  } catch {
    return null;
  }
}

/* Messages with a coach (Build 15, Part 8): the "messages" table the coach's own screens already read and write.
   The server decides who sees a message (its sender and the one it is to, nobody else); nothing is ever changed
   but "read", and nothing is deleted. */
export interface Message {
  readonly id: string;
  readonly mine: boolean;
  readonly body: string;
  readonly at: string;
  readonly read: boolean;
}

/** the messages between this singer and one coach, oldest first; null when signed out or unreachable */
export async function messagesWith(coachId: string): Promise<Message[] | null> {
  const me = user()?.id;
  if (!me) return null;
  try {
    const r = await supabase.from('messages').select('id, from_id, to_id, body, created_at, read_at')
      .or(`and(from_id.eq.${me},to_id.eq.${coachId}),and(from_id.eq.${coachId},to_id.eq.${me})`).order('created_at', { ascending: true }).limit(200);
    if (r.error) return null;
    return (r.data ?? []).map((m) => ({ id: String(m.id), mine: m.from_id === me, body: (m.body as string) || '', at: m.created_at as string, read: !!m.read_at }));
  } catch {
    return null;
  }
}

/** send one; true only when the server took it */
export async function sendMessage(coachId: string, body: string): Promise<boolean> {
  const me = user()?.id;
  const text = body.trim();
  if (!me || !text) return false;
  try {
    const r = await supabase.from('messages').insert({ from_id: me, to_id: coachId, body: text });
    return !r.error;
  } catch {
    return false;
  }
}

/** the coach's messages to this singer are read once their page has shown them */
export async function markRead(coachId: string): Promise<void> {
  const me = user()?.id;
  if (!me) return;
  try {
    await supabase.from('messages').update({ read_at: new Date().toISOString() }).eq('to_id', me).eq('from_id', coachId).is('read_at', null);
  } catch {
    /* tried again the next time the page opens */
  }
}

/** how many messages from each coach this singer has not read yet */
export async function unreadFrom(): Promise<Map<string, number>> {
  const me = user()?.id;
  const out = new Map<string, number>();
  if (!me) return out;
  try {
    const r = await supabase.from('messages').select('from_id').eq('to_id', me).is('read_at', null).limit(200);
    for (const m of r.data ?? []) out.set(m.from_id as string, (out.get(m.from_id as string) ?? 0) + 1);
  } catch {
    /* none shown */
  }
  return out;
}

/* Adding a coach (Build 15, Part 8): the two ways the database already has. A singer asks a coach by the coach's
   email (request_coach_by_email); a coach invites a singer, who answers here (answer_invite). Nobody is linked
   without the other's yes; the server decides all of it. */
export interface CoachAsk {
  readonly id: string;
  readonly coach: string;
  readonly name: string;
  /** the coach invited the singer (to answer here); otherwise the singer asked and waits */
  readonly invite: boolean;
}

/** requests still waiting, both ways; null when signed out or unreachable */
export async function coachAsks(): Promise<CoachAsk[] | null> {
  const me = user()?.id;
  if (!me) return null;
  try {
    const r = await supabase.from('coach_requests').select('id, coach_id, from_coach, status, created_at').eq('student_id', me).eq('status', 'pending').order('created_at', { ascending: false });
    if (r.error) return null;
    const ids = [...new Set((r.data ?? []).map((x) => x.coach_id as string))];
    const names = new Map<string, string>();
    if (ids.length) {
      const p = await supabase.from('profiles').select('id, display_name').in('id', ids);
      (p.data ?? []).forEach((x) => names.set(x.id as string, (x.display_name as string) || ''));
    }
    return (r.data ?? []).map((x) => ({ id: String(x.id), coach: x.coach_id as string, name: names.get(x.coach_id as string) ?? '', invite: !!x.from_coach }));
  } catch {
    return null;
  }
}

/** ask a coach by their email. The server answers with the coach's name, or says in plain words why not. */
export async function askCoach(email: string): Promise<{ ok: true; name: string } | { ok: false; why: string | null }> {
  if (!user()) return { ok: false, why: null };
  try {
    const r = await supabase.rpc('request_coach_by_email', { p_email: email.trim(), p_note: '' });
    if (r.error) return { ok: false, why: r.error.code === 'P0001' ? r.error.message : null };
    return { ok: true, name: (r.data as string) || '' };
  } catch {
    return { ok: false, why: null };
  }
}

/** answer a coach's invite; true only when the server took the answer */
export async function answerInvite(id: string, yes: boolean): Promise<boolean> {
  try {
    const r = await supabase.rpc('answer_invite', { p_id: id, p_yes: yes });
    return !r.error;
  } catch {
    return false;
  }
}
