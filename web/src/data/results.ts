import type { ResultRow } from '../core/results';
import { givesNow } from './billing';
import { onUser, supabase, user } from './auth';

/* What each exercise left behind, saved straight away (RULEBOOK 3), as the
   old app kept it (rp-cloud.js 870-905): always on the phone, the newest
   200; and online, in the results table, when signed in. Its security
   rules are the old app's, unchanged: you write only your own; a coach
   who teaches you reads them. */

const KEY = 'rp.results';
const KEEP = 200;

export interface KeptResult extends ResultRow {
  /** its own id, made on the phone (Big build 8, Part 2): the account row
      has the same one, so a result sent again is never saved twice */
  readonly id?: string;
  readonly created_at: string;
  /** whether it reached the account too */
  readonly online: boolean;
  /** the account signed in when it was saved (4 Dec), if any */
  readonly by?: string;
  /** sung on the free plan (Build 13): the score shows and stays on this phone only, and is never sent to the
      account, not even later; only the day goes up, for the streak (Robert, 9 and 11 Dec) */
  readonly free?: true;
  /** that day has reached the account (mark_practised) */
  readonly dayMarked?: true;
}

export function keptResults(): KeptResult[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

const listeners = new Set<() => void>();
/** told after each result is saved or sent (the singer level reads them: data/levels) */
export function onResults(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
const told = () => listeners.forEach((f) => f());
/* each result as it is saved (XP and a coach's ticks read it: data/xp and data/coach register here; no import cycle) */
const afterSaves = new Set<(row: ResultRow) => void>();
export function readSavedBy(f: (row: ResultRow) => void): void {
  afterSaves.add(f);
}
const afterSave = (row: ResultRow) => afterSaves.forEach((f) => {
  try {
    f(row);
  } catch {
    /* one reader failing never stops the others */
  }
});

function write(all: KeptResult[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* nothing to keep it in */
  }
}
/** the newest KEEP, and every one not yet on its account however old
    (Big build 8, Part 2: an unsent result is never dropped) */
function keep(r: KeptResult): void {
  const all = [r, ...keptResults()];
  write([...all.slice(0, KEEP), ...all.slice(KEEP).filter((x) => !x.online && x.by && !x.free)]);
}
const newId = (): string => crypto.randomUUID();

/** Save a result: online if signed in, and on the phone either way.
    Says where it went. */
export async function saveResult(row: ResultRow): Promise<'online' | 'phone'> {
  let online = false;
  let free = false;
  let by: string | undefined;
  const rid = newId();
  try {
    const { data } = await supabase.auth.getSession();
    const id = data.session?.user?.id;
    by = id;
    /* the free plan: scores show but are not kept online; only the day goes to the account, so the streak is kept (Robert, 9 Dec) */
    free = givesNow()?.remembers === false;
    if (id && !free) {
      /* the level in its own column (Robert, 22 Nov) */
      const { error } = await supabase.from('results').insert({ id: rid, student_id: id, ...row });
      online = !error;
    }
  } catch {
    /* offline: kept on the phone */
  }
  keep({ ...row, id: rid, created_at: new Date().toISOString(), online, ...(by ? { by } : {}), ...(free ? { free: true as const } : {}) });
  told();
  afterSave(row);
  if (free && by) void sendResults();
  /* one that missed the account goes when it can (sendResults) */
  return online ? 'online' : 'phone';
}

/** the parts of a kept result that go to the account */
const PHONE_ONLY = new Set(['online', 'by', 'id', 'created_at']);
function rowOf(k: KeptResult): ResultRow {
  return Object.fromEntries(Object.entries(k).filter(([key]) => !PHONE_ONLY.has(key))) as unknown as ResultRow;
}

let sending: Promise<number> | null = null;
/** Send this singer's results that missed the account (offline, or the
    send failed), with the day and time they were sung (Big build 8,
    Part 2: before this they stayed on the phone for good). Each keeps its
    own id, so one the account already has (its answer was lost on the
    way) is left as it is and never saved twice. Says how many went. */
export function sendResults(): Promise<number> {
  if (sending) return sending;
  sending = (async () => {
    const me = user()?.id;
    if (!me) return 0;
    /* give an old one (from before ids) its id first, kept, so a second try uses the same */
    const all = keptResults().map((k) => (k.by === me && !k.online && !k.id ? { ...k, id: newId() } : k));
    write(all);
    /* a free-plan result: only its day goes up, never the score (Build 13); and while this person's scores are not kept
       (the free plan, or a plan that ended), nothing older is sent either: it goes when they pay again */
    const days = [...new Set(all.filter((k) => k.by === me && k.free && !k.dayMarked).map((k) => k.created_at))];
    if (days.length) await markDays(me, days);
    if (givesNow()?.remembers === false) return 0;
    const todo = all.filter((k) => k.by === me && !k.online && k.id && !k.free);
    if (!todo.length) return 0;
    try {
      const { error } = await supabase.from('results').upsert(todo.map((k) => ({ id: k.id, student_id: me, created_at: k.created_at, ...rowOf(k) })),
        { onConflict: 'id', ignoreDuplicates: true });
      if (error) return 0;
    } catch {
      return 0;
    }
    const sent = new Set(todo.map((k) => k.id));
    write(keptResults().map((k) => (k.id && sent.has(k.id) ? { ...k, online: true } : k)));
    return todo.length;
  })().finally(() => {
    sending = null;
  });
  return sending;
}
/** the days of free-plan results reach the account (dates only); a day the server no longer takes (older than
    yesterday) stays on this phone for the streak and is not tried again */
async function markDays(me: string, stamps: readonly string[]): Promise<void> {
  const done = new Set<string>();
  for (const at of stamps) {
    const d = new Date(at);
    const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    try {
      const { error } = await supabase.rpc('mark_practised', { p_day: day });
      if (!error || /Today only/.test(error.message)) done.add(at);
    } catch {
      return; /* offline: tried again later */
    }
  }
  if (done.size) write(keptResults().map((k) => (k.by === me && k.free && done.has(k.created_at) ? { ...k, dayMarked: true as const } : k)));
}

let syncing = false;
/** at sign-in, when the phone comes back online, and at start */
export function startResultSync(): void {
  if (syncing) return;
  syncing = true;
  onUser(() => void sendResults());
  window.addEventListener('online', () => void sendResults());
  void sendResults();
}

/** the singer's own kept results that the account doesn't have: unsent, and not among `have` (the account's ids) */
export function unsentMine(me: string, have: ReadonlySet<string>): KeptResult[] {
  return keptResults().filter((k) => k.by === me && !k.online && !(k.id && have.has(k.id)));
}

/** Your own saved results for one exercise, newest first: from your account
    when signed in (a singer may read their own: rs_read), with any on this
    phone that never reached it; otherwise this phone's. Read only, to show
    your own numbers back (your best hiss, your goal, how you landed last
    time: Robert, 4 Nov). */
export async function myResults(id: string): Promise<Array<ResultRow & { created_at: string }>> {
  /* only this singer's: the one signed in, or the ones kept signed out (Big build 8, Part 2: as the streak and the weeks count) */
  const meNow = user()?.id ?? null;
  const phone = keptResults().filter((r) => r.app_ex_id === id && (r.by ?? null) === meNow);
  try {
    const { data: s } = await supabase.auth.getSession();
    const me = s.session?.user?.id;
    if (me) {
      const { data, error } = await supabase.from('results').select('id,kind,label,app_ex_id,score,out_of,pct,seconds,cents,settle_cents,level,wobble_rate,wobble_width,details,created_at')
        .eq('student_id', me).eq('app_ex_id', id).order('created_at', { ascending: false }).limit(200);
      if (!error && data) {
        const clean = (r: Record<string, unknown>) => Object.fromEntries(Object.entries(r).filter(([, v]) => v != null));
        const rows = (data as Array<Record<string, unknown>>).map(clean) as unknown as Array<ResultRow & { id: string; created_at: string }>;
        const have = new Set(rows.map((r) => r.id));
        return [...unsentMine(me, have).filter((r) => r.app_ex_id === id), ...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
      }
    }
  } catch {
    /* offline: this phone's */
  }
  return phone;
}

/** Your own results for one exercise on the account, newest first: 'out'
    when no one is signed in, 'unreached' when the account can't be reached.
    Only the account's, nothing from this phone (Vibrato's last time:
    Robert, 25 Nov). */
export async function accountResults(id: string): Promise<'out' | 'unreached' | Array<ResultRow & { created_at: string }>> {
  try {
    const { data: s } = await supabase.auth.getSession();
    const me = s.session?.user?.id;
    if (!me) return 'out';
    const { data, error } = await supabase.from('results').select('kind,label,app_ex_id,score,out_of,pct,seconds,cents,settle_cents,level,wobble_rate,wobble_width,created_at')
      .eq('student_id', me).eq('app_ex_id', id).order('created_at', { ascending: false }).limit(50);
    return error || !data ? 'unreached' : (data as Array<ResultRow & { created_at: string }>);
  } catch {
    return 'unreached';
  }
}

/** your best Steady hiss so far, in seconds; null if never timed */
export async function bestHiss(): Promise<number | null> {
  const s = (await myResults('hiss')).map((r) => r.seconds).filter((x): x is number => typeof x === 'number' && x > 0);
  return s.length ? Math.max(...s) : null;
}
