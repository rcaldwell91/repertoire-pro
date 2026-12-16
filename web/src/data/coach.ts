import { EXERCISES } from '../core/exercises';
import { onUser, supabase, user } from './auth';
import { readSavedBy } from './results';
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
  /** done: a one-off once ticked; an every-day one ticked today (Build 16, Part 7) */
  readonly done: boolean;
}
export interface CoachWork {
  readonly coach: Coach;
  /** the linked-since date, when the account gives one */
  readonly since: string | null;
  /** still to do: every-day ones not done today, and one-off ones not done yet */
  readonly open: readonly Assignment[];
  /** this week's: every-day ones, one-off ones not done, and one-off ones done in the last 7 days (Build 16, Part 7: "1 of 3 done") */
  readonly items: readonly Assignment[];
  /** everything this coach assigned that carries a note from them, newest first (done or not) */
  readonly noted: readonly Assignment[];
}

const known = new Set(EXERCISES.map((e) => e.id as string));
const WEEK = 7 * 24 * 3600 * 1000;

/* Ticks (Build 16, Part 7): the singer ticks an assignment done, or the app ticks it when the singer finishes that
   exercise. The account keeps it (assignments.done_at, which the singer may set on their own assignments and on
   nothing else). With no signal, the tick waits on this phone and goes when it can; until then it shows as ticked. */
const TICKS = () => 'rp.coach.ticks.' + (user()?.id ?? 'out');
type Tick = { readonly id: string; readonly at: string | null };
function waitingTicks(): Tick[] {
  try {
    const v = JSON.parse(localStorage.getItem(TICKS()) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function keepTicks(list: Tick[]): void {
  try {
    if (list.length) localStorage.setItem(TICKS(), JSON.stringify(list));
    else localStorage.removeItem(TICKS());
  } catch {
    /* shown on screen only */
  }
}
const isDone = (daily: boolean, at: string | null): boolean =>
  !!at && (!daily || new Date(at).toDateString() === new Date().toDateString());

/** each coach of this singer, with what they assigned that is still to do; null when signed out or unreachable */
export async function coachWork(): Promise<CoachWork[] | null> {
  const me = user()?.id;
  if (!me) return null;
  try {
    const coaches = await myCoaches();
    if (!coaches) return null;
    if (!coaches.length) return [];
    void sendTicks();
    const [rows, links] = await Promise.all([
      supabase.from('assignments').select('id, coach_id, title, note, app_ex_id, cadence, done_at, created_at').eq('student_id', me).order('created_at', { ascending: false }),
      supabase.from('coach_students').select('coach_id, created_at').eq('student_id', me),
    ]);
    if (rows.error) return null;
    const since = new Map<string, string>(((links.error ? [] : links.data) ?? []).map((r) => [r.coach_id as string, r.created_at as string]));
    const waiting = new Map(waitingTicks().map((t) => [t.id, t.at]));
    const now = Date.now();
    const all = (rows.data ?? []).map((r) => {
      const id = String(r.id);
      const daily = r.cadence === 'daily';
      const at = waiting.has(id) ? waiting.get(id)! : (r.done_at as string | null);
      const a: Assignment = { id, coach_id: r.coach_id as string, title: (r.title as string) || '', note: ((r.note as string) || '').trim(),
        ex: known.has(r.app_ex_id as string) ? (r.app_ex_id as string) : null, daily, created_at: r.created_at as string, done: isDone(daily, at) };
      return { a, current: daily || !at || now - new Date(at).getTime() < WEEK };
    });
    return coaches.map((c) => {
      const items = all.filter((x) => x.current && x.a.coach_id === c.id).map((x) => x.a);
      return { coach: c, since: since.get(c.id) ?? null, items, open: items.filter((a) => !a.done),
        noted: all.filter((x) => x.a.note && x.a.coach_id === c.id).map((x) => x.a) };
    });
  } catch {
    return null;
  }
}

/** the same work, with the ticks still waiting on this phone shown as they will be (no signal needed) */
export function withTicks(work: readonly CoachWork[]): CoachWork[] {
  const waiting = new Map(waitingTicks().map((t) => [t.id, t.at]));
  return work.map((w) => {
    const items = w.items.map((a) => (waiting.has(a.id) ? { ...a, done: isDone(a.daily, waiting.get(a.id)!) } : a));
    return { ...w, items, open: items.filter((a) => !a.done) };
  });
}

/** tick one done (or not); says whether the account has it, else it waits on this phone */
export async function tickAssignment(id: string, done: boolean): Promise<'online' | 'phone'> {
  const at = done ? new Date().toISOString() : null;
  keepTicks([...waitingTicks().filter((t) => t.id !== id), { id, at }]);
  ticked();
  return (await sendTicks()) ? 'online' : 'phone';
}

let sendingTicks: Promise<boolean> | null = null;
const nextTick = (tried: ReadonlySet<string>) => waitingTicks().find((x) => !tried.has(x.id + '|' + x.at));
/** send the ticks waiting on this phone; true when none are left waiting */
export function sendTicks(): Promise<boolean> {
  if (sendingTicks) return sendingTicks;
  sendingTicks = (async () => {
    const me = user()?.id;
    if (!me) return false;
    /* a tick made while this one is sending is sent in the same go, not left waiting for the next */
    const tried = new Set<string>();
    for (let t = nextTick(tried); t; t = nextTick(tried)) {
      tried.add(t.id + '|' + t.at);
      try {
        const r = await supabase.from('assignments').update({ done_at: t.at }).eq('id', t.id).eq('student_id', me).select('id');
        if (r.error) continue;
        /* sent, or not this singer's any more: either way it stops waiting */
        const sent = t;
        keepTicks(waitingTicks().filter((x) => !(x.id === sent.id && x.at === sent.at)));
      } catch {
        /* no signal: it waits */
      }
    }
    return waitingTicks().length === 0;
  })().finally(() => {
    sendingTicks = null;
  });
  return sendingTicks;
}

const tickListeners = new Set<() => void>();
/** told when a tick changes, so Home's card and Your coaches show it at once */
export function onTicks(fn: () => void): () => void {
  tickListeners.add(fn);
  return () => {
    tickListeners.delete(fn);
  };
}
const ticked = () => tickListeners.forEach((f) => f());

/** the app ticks it: finishing an exercise ticks each of this singer's assignments that is that exercise and not done yet */
async function tickFromApp(exId: string): Promise<void> {
  if (!user() || !known.has(exId)) return;
  const work = await coachWork();
  for (const w of work ?? []) for (const a of w.open) if (a.ex === exId) await tickAssignment(a.id, true);
}

let startedCoach = false;
/** listen for finished exercises, and send waiting ticks when the signal comes back */
export function startCoach(): void {
  if (startedCoach) return;
  startedCoach = true;
  readSavedBy((row) => {
    if (row.app_ex_id) void tickFromApp(row.app_ex_id);
  });
  window.addEventListener('online', () => {
    void sendTicks().then(ticked);
    void refreshUnread();
  });
  onUser(() => void refreshUnread());
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && void refreshUnread());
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
  /** changed by its writer after it was sent */
  readonly edited: boolean;
}

/** the messages between this singer and one coach, oldest first; null when signed out or unreachable */
export async function messagesWith(coachId: string): Promise<Message[] | null> {
  const me = user()?.id;
  if (!me) return null;
  try {
    const r = await supabase.from('messages').select('id, from_id, to_id, body, created_at, read_at, edited_at')
      .or(`and(from_id.eq.${me},to_id.eq.${coachId}),and(from_id.eq.${coachId},to_id.eq.${me})`).order('created_at', { ascending: true }).limit(200);
    if (r.error) return null;
    return (r.data ?? []).map((m) => ({ id: String(m.id), mine: m.from_id === me, body: (m.body as string) || '', at: m.created_at as string, read: !!m.read_at, edited: !!m.edited_at }));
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
    void refreshUnread();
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

/** the newest unread message from each coach, with how many are unread (Home's card shows it as one line) */
export async function unreadNotes(): Promise<Map<string, { n: number; body: string }>> {
  const me = user()?.id;
  const out = new Map<string, { n: number; body: string }>();
  if (!me) return out;
  try {
    const r = await supabase.from('messages').select('from_id, body, created_at').eq('to_id', me).is('read_at', null).order('created_at', { ascending: false }).limit(200);
    for (const m of r.data ?? []) {
      const was = out.get(m.from_id as string);
      out.set(m.from_id as string, { n: (was?.n ?? 0) + 1, body: was?.body ?? ((m.body as string) || '') });
    }
  } catch {
    /* none shown */
  }
  return out;
}

/* The small blue dot on your picture in the corner (Build 16, Part 7): any message from a coach not read yet.
   Asked when the app opens, comes back, signs in, or a coach's page has been read. */
let unreadCount = 0;
const unreadListeners = new Set<() => void>();
export function onUnread(fn: () => void): () => void {
  unreadListeners.add(fn);
  return () => {
    unreadListeners.delete(fn);
  };
}
export const unreadTotal = (): number => unreadCount;
export async function refreshUnread(): Promise<void> {
  const n = user() ? [...(await unreadFrom()).values()].reduce((a, b) => a + b, 0) : 0;
  if (n === unreadCount) return;
  unreadCount = n;
  unreadListeners.forEach((f) => f());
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

/** join a coach by the code they give out (the old app's join_with_code: the code is theirs to share, so it links at once) */
export async function joinWithCode(code: string): Promise<{ ok: true; name: string } | { ok: false; why: string | null }> {
  if (!user()) return { ok: false, why: null };
  try {
    const r = await supabase.rpc('join_with_code', { p_code: code.trim().toUpperCase() });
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

/* Pause, Stop working together, and editing or deleting your own message (Build 16, Part 7; real since Build 18,
   the database change applied 15 Dec). The server decides all of it (scripts/db/2026-12-14-coach-student.sql): only
   the singer's own coach, only the singer's own message; while paused, nothing new either way. */
const rpcOk = async (fn: string, args: Record<string, unknown>): Promise<boolean> => {
  if (!user()) return false;
  try {
    const r = await supabase.rpc(fn, args);
    return !r.error;
  } catch {
    return false;
  }
};
export const pauseCoach = (coach: string, pause: boolean) => rpcOk('pause_coach', { p_coach: coach, p_pause: pause });
export const stopCoach = (coach: string) => rpcOk('stop_coach', { p_coach: coach });
export const editMessage = (id: string, body: string) => rpcOk('edit_my_message', { p_id: id, p_body: body.trim() });
export const deleteMessage = (id: string) => rpcOk('delete_my_message', { p_id: id });

/** whether this singer has paused this coach; null when not known */
export async function pausedWith(coachId: string): Promise<boolean | null> {
  const me = user()?.id;
  if (!me) return null;
  try {
    const r = await supabase.from('coach_students').select('paused_at').eq('coach_id', coachId).eq('student_id', me).maybeSingle();
    if (r.error) return null;
    return !!(r.data as { paused_at?: string | null } | null)?.paused_at;
  } catch {
    return null;
  }
}
