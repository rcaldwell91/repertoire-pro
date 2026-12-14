import { gives, savedTakeHasRoom } from '../core/billing';
import { accessNow } from './billing';
import { inStore } from './db';
import { FREE_KEY } from '../core/freesing';
import type { Fx } from '../core/effects';
import { onUser, supabase, user } from './auth';
import { SUPABASE_URL, SUPABASE_KEY } from './config';

/* Takes: kept on the phone the moment they are saved (RULEBOOK 3: saved
   straight away), then put online in the background, with real progress,
   into the old app's private takes store - a folder per person - and its
   takes table: one row with no coach (the singer's alone: phones can wipe
   a website's data, so a take kept only there is not safe), and one more
   row for each coach it is sent to. A coach can open a recording only if
   it was sent to them (database rule, 5 Oct). Offline, a take waits on the
   phone and goes up when the phone is back online; on a new phone, the
   singer's takes come back down. Nobody waits for any of it. */

export interface Coach {
  readonly id: string;
  readonly name: string;
}

export interface StoredTake {
  readonly id: string;
  readonly songId: string;
  readonly songTitle: string;
  readonly created: number;
  /** the recording, on this phone; null for a take kept online only */
  readonly audio: Blob | null;
  readonly seconds: number;
  /** where in the song it begins */
  readonly songAt: number;
  /** your line, in song time */
  readonly line: { t: Float32Array; m: Float32Array };
  readonly anyOctave: boolean;
  /** right notes, % (null when too little was sung to say) */
  readonly rightPct: number | null;
  /** online: where it is, or how far it has got */
  readonly path?: string;
  /** its own row (no coach) is in the takes table */
  readonly kept?: boolean;
  readonly progress?: number;
  /** coaches it is to be sent to, and those it has been sent to */
  readonly sendTo: readonly Coach[];
  readonly sent: readonly Coach[];
  /** a take of an exercise (Robert, 28 Oct): which, and the piano notes it
      was sung over ([note, time, length]), to hear it over them again */
  readonly exercise?: { readonly id: string; readonly notes: ReadonlyArray<readonly [number, number, number]> };
  /** the delays the phone reported while it was sung, seconds (13 Nov) */
  readonly delays?: { readonly out: number; readonly mic: number };
  /** a take of Free sing (1 Dec): kept under FREE_KEY, named by the singer
      (songTitle); no song, and nothing to score it against */
  readonly free?: true;
  /** Free sing's effects as they were set when it was kept (2 Dec): the take
      is kept dry, and played back through the effects as they are set now */
  readonly fx?: Fx;
  /** the account that sang it (Build 13): only they see it on this phone, and it only ever goes up to their account.
      None: kept before 11 Dec, or sung signed out; shown to whoever uses the phone, as before */
  readonly owner?: string;
  /** a name the singer gave it (Robert, 11 Dec: renamed as songs are). Build 15: it holds on every phone: the
      account keeps it as the take's title, and nameDue marks a name this phone has not yet sent up */
  readonly name?: string;
  readonly nameDue?: true;
  /** a take of one part of the song (Build 16, Practice a part): kept on this phone with the song's parts */
  readonly part?: { readonly id: string; readonly name: string };
}

/** whose a take is: its own mark, or, for one sent before the mark was kept (before 11 Dec), the account its
    recording went up to (the recording is kept online under that account's id) */
export const ownerOf = (t: Pick<StoredTake, 'owner' | 'path'>): string | undefined => t.owner ?? (t.path ? t.path.split('/')[0] || undefined : undefined);
/** a take this person may see: their own; one with no owner (made signed out, or before 11 Dec and never sent)
    only while no one is signed in on this phone (Robert, 11 Dec) */
export const mineToSee = (t: Pick<StoredTake, 'owner' | 'path'>, me: string | null | undefined): boolean => {
  const o = ownerOf(t);
  return o ? o === me : !me;
};

/** an exercise's takes are kept under this, beside the songs' */
export const exerciseKey = (id: string) => 'ex:' + id;

const listeners = new Set<() => void>();
function changed(): void {
  listeners.forEach((f) => f());
}
/* who can see which take changes with who is signed in (Robert, 11 Dec): every list looks again */
let userWatched = false;
export function onTakes(fn: () => void): () => void {
  if (!userWatched) {
    userWatched = true;
    onUser(() => changed());
  }
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/* takes being deleted, still undoable: hidden from lists until then */
const going = new Map<string, ReturnType<typeof setTimeout>>();
export const UNDO_MS = 6000;

/** A song's takes, newest first: by the song, or by its title (the same
    song added again, on a new phone). No song: every song's take (an
    exercise's takes are listed on the exercise, by its key). */
export async function takesFor(songId: string | null, title?: string): Promise<StoredTake[]> {
  const all = await inStore<StoredTake[]>('takes', 'readonly', (s) => s.getAll() as IDBRequest<StoredTake[]>);
  /* a Free sing take is listed in Free sing only, whatever it is named */
  const me = user()?.id;
  return all.filter((t) => !going.has(t.id) && mineToSee(t, me) && (songId === FREE_KEY ? !!t.free
    : !t.free && (songId == null ? !t.exercise : t.songId === songId || (!!title && t.songTitle === title && !t.exercise))))
    .sort((a, b) => b.created - a.created);
}

/** The kinds of take the singer keeps, for Library's "Your takes" (Robert,
    2 Dec): a Free sing take, a song's (Learn a song) and an exercise's.
    (Practise a line keeps no recordings; Speak it, then sing it keeps its
    own, on the phone: data/speak.) */
export type TakeKind = 'free' | 'learn' | 'train';
export function kindOf(t: Pick<StoredTake, 'free' | 'exercise'>): TakeKind {
  return t.free ? 'free' : t.exercise ? 'train' : 'learn';
}

/** Every take kept of one kind, newest first (Library: a second way in to
    the same takes, which stay where they are) */
export async function takesOfKind(kind: TakeKind): Promise<StoredTake[]> {
  const all = await inStore<StoredTake[]>('takes', 'readonly', (s) => s.getAll() as IDBRequest<StoredTake[]>);
  const me = user()?.id;
  return all.filter((t) => !going.has(t.id) && mineToSee(t, me) && kindOf(t) === kind).sort((a, b) => b.created - a.created);
}

/** somewhere a take can be heard from: its recording on this phone, or a
    signed link to it online that lasts an hour */
export async function takeUrl(t: StoredTake): Promise<string | null> {
  if (t.audio) return URL.createObjectURL(t.audio);
  if (!t.path) return null;
  const r = await supabase.storage.from('takes').createSignedUrl(t.path, 3600);
  return r.error ? null : r.data.signedUrl;
}

function get(id: string): Promise<StoredTake | undefined> {
  return inStore<StoredTake | undefined>('takes', 'readonly', (s) => s.get(id) as IDBRequest<StoredTake | undefined>);
}
/** Rename a take (Robert, 11 Dec). An empty name puts the first one back. Kept on this phone at once; a take the
    account has gets its new name there too, now or when the phone is next online (Build 15: on every phone). */
export async function renameTake(id: string, name: string): Promise<void> {
  const v = name.trim().slice(0, 120);
  const t = await patch(id, { name: v || undefined, nameDue: true });
  if (t) void syncTakes();
}
/** the singer's own name for a take, as the account keeps it: its title, when that is not just the song's */
export const nameOnAccount = (title: string | null | undefined, songTitle: string | undefined): string | undefined =>
  title && title !== songTitle ? title : undefined;
/** what a take is called: the name the singer gave it, or the song's (or Free sing's) */
export const takeName = (t: Pick<StoredTake, 'name' | 'songTitle'>): string => t.name || t.songTitle;

async function patch(id: string, p: Partial<StoredTake>): Promise<StoredTake | undefined> {
  const t = await get(id);
  if (!t) return undefined;
  const next = { ...t, ...p };
  await inStore('takes', 'readwrite', (s) => s.put(next));
  changed();
  return next;
}

/** Keep a take: on the phone now, online when it can. */
export async function saveTake(t: Omit<StoredTake, 'sendTo' | 'sent'>, sendTo: readonly Coach[] = []): Promise<boolean> {
  /* the plan's room for saved takes (Robert, 9 Dec; only where limits apply): free keeps none, A 25, B 50, C no limit */
  const a = accessNow();
  if (a) {
    const mine = user()?.id;
    const have = (await inStore<StoredTake[]>('takes', 'readonly', (s) => s.getAll() as IDBRequest<StoredTake[]>)).filter((x) => ownerOf(x) === mine).length;
    if (!savedTakeHasRoom(a, have)) {
      window.dispatchEvent(new CustomEvent('rp-take-full', { detail: { cap: gives(a).savedTakes } }));
      return false;
    }
  }
  const me = user()?.id ?? (await supabase.auth.getSession()).data.session?.user.id;
  await inStore('takes', 'readwrite', (s) => s.put({ ...t, sendTo, sent: [], ...(me ? { owner: me } : {}) }));
  changed();
  void syncTakes();
  return true;
}

/** Send a kept take to these coaches as well. */
export async function sendTake(id: string, coaches: readonly Coach[]): Promise<void> {
  const t = await get(id);
  if (!t) return;
  const more = coaches.filter((c) => !t.sendTo.some((x) => x.id === c.id) && !t.sent.some((x) => x.id === c.id));
  await patch(id, { sendTo: [...t.sendTo, ...more] });
  void syncTakes();
}

/** Delete, after a moment in which it can be undone. */
export function deleteTake(id: string): void {
  if (going.has(id)) return;
  going.set(id, setTimeout(() => {
    going.delete(id);
    void removeForGood(id);
  }, UNDO_MS));
  changed();
}

export function undoDelete(id: string): void {
  const timer = going.get(id);
  if (!timer) return;
  clearTimeout(timer);
  going.delete(id);
  changed();
}

/* takes deleted on this phone whose online copy is still to go (Build 13: deleted with no signal, the online copy
   stayed and the next sync brought the take back): kept by path until the account's copy is gone */
const REMOVED = 'rp.takes.removed';
export function removedPaths(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(REMOVED) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
function setRemoved(paths: readonly string[]): void {
  try {
    localStorage.setItem(REMOVED, JSON.stringify([...new Set(paths)]));
  } catch {
    /* nothing to keep it in */
  }
}
/** remove online whatever was deleted here; a path stays listed until both its rows and its recording are gone */
async function removeOnline(): Promise<void> {
  const left: string[] = [];
  const me = (await supabase.auth.getSession()).data.session?.user.id;
  for (const path of removedPaths()) {
    if (!me || !path.startsWith(me + '/')) {
      left.push(path);
      continue;
    }
    try {
      const a = await supabase.from('takes').delete().eq('student_id', me).eq('audio_path', path);
      const b = await supabase.storage.from('takes').remove([path]);
      if (a.error || b.error) left.push(path);
    } catch {
      left.push(path);
    }
  }
  setRemoved(left);
}

async function removeForGood(id: string): Promise<void> {
  const t = await get(id);
  if (!t) return;
  await inStore('takes', 'readwrite', (s) => s.delete(id));
  changed();
  if (!t.path) return;
  /* online too: the rows sent to coaches, and the recording; with no signal, as soon as there is */
  setRemoved([...removedPaths(), t.path]);
  await removeOnline();
}

/** The coaches this singer is linked to (any number of them). */
export async function myCoaches(): Promise<Coach[] | null> {
  const me = (await supabase.auth.getSession()).data.session?.user.id;
  if (!me) return null;
  const links = await supabase.from('coach_students').select('coach_id').eq('student_id', me);
  if (links.error) throw links.error;
  const ids = (links.data ?? []).map((r) => r.coach_id as string);
  if (!ids.length) return [];
  const people = await supabase.from('profiles').select('id, display_name').in('id', ids);
  if (people.error) throw people.error;
  return (people.data ?? []).map((p) => ({ id: p.id as string, name: (p.display_name as string) || '' }));
}

/* ---------------------------------------------------------------- */

function put(path: string, body: Blob, token: string, onProgress: (f: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('POST', `${SUPABASE_URL}/storage/v1/object/takes/${path}`);
    x.setRequestHeader('Authorization', 'Bearer ' + token);
    x.setRequestHeader('apikey', SUPABASE_KEY);
    x.setRequestHeader('x-upsert', 'true');
    x.setRequestHeader('content-type', body.type || 'audio/wav');
    x.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total);
    };
    x.onload = () => (x.status >= 200 && x.status < 300 ? resolve() : reject(new Error('upload ' + x.status)));
    x.onerror = () => reject(new Error('offline'));
    x.send(body);
  });
}

/* Is the whole recording already stored? An upload whose answer was lost
   (the signal went just as it ended) is stored all the same, and sending
   it again is refused, since a take can't be overwritten (23 Nov: one such
   take was stuck for good, and every take after it with it). */
async function stored(path: string, size: number, token: string): Promise<boolean> {
  try {
    const r = await fetch(`${SUPABASE_URL}/storage/v1/object/info/authenticated/takes/${path}`, {
      headers: { authorization: 'Bearer ' + token, apikey: SUPABASE_KEY },
    });
    if (!r.ok) return false;
    const info = (await r.json()) as { size?: number };
    return info.size === size;
  } catch {
    return false;
  }
}

/* the last take sent to every coach chosen for it, for "Sent to …" */
let sentNote: { songId: string; names: string; at: number } | null = null;
export function lastSent(): { songId: string; names: string; at: number } | null {
  return sentNote;
}

let running: Promise<void> | null = null;
let again = false;

/** Put every waiting take online, and send what is to be sent. Safe to
    call any time; runs one at a time. */
export function syncTakes(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = sync().finally(() => {
    running = null;
    if (again) {
      again = false;
      void syncTakes();
    }
  });
  return running;
}

async function sync(): Promise<void> {
  if (!navigator.onLine) return;                   /* kept on the phone until it is back online */
  const session = (await supabase.auth.getSession()).data.session;
  if (!session) return;                            /* kept on the phone until someone signs in */
  const me = session.user.id;
  if (removedPaths().length) await removeOnline();
  const all = await inStore<StoredTake[]>('takes', 'readonly', (s) => s.getAll() as IDBRequest<StoredTake[]>);
  for (const t of all.sort((a, b) => a.created - b.created)) {
    if (going.has(t.id)) continue;
    /* only this account's own takes go up to it: never someone else's on this phone (Build 13), nor one with no
       owner, made signed out or before 11 Dec (Robert, 11 Dec) */
    if (ownerOf(t) !== me) continue;
    try {
      let path = t.path;
      if (!path && t.audio) {
        const p = `${me}/${t.id}.wav`;
        let shown = -1;
        try {
          await put(p, t.audio, session.access_token, (f) => {
            if (f - shown < 0.02) return;            /* real progress, without a write per byte */
            shown = f;
            void patch(t.id, { progress: f });
          });
        } catch (e) {
          if (!(await stored(p, t.audio.size, session.access_token))) throw e;
        }
        await patch(t.id, { path: p, progress: 1, owner: me });
        path = p;
      }
      if (!path) continue;
      /* a new name, for a take the account already has (Build 15): its title there, on every row of this recording
         (its own and each coach's). The database lets a singer change only the title, and only on their own takes. */
      if (t.nameDue && t.kept) {
        const r = await supabase.from('takes').update({ title: takeName(t) }).eq('student_id', me).eq('audio_path', path).select('id');
        if (r.error) throw r.error;
        /* cleared only if that is still its name: one changed again meanwhile goes up next time */
        const now = await get(t.id);
        if (now && takeName(now) === takeName(t)) await patch(t.id, { nameDue: undefined });
      }
      /* an exercise's take: the same row, its kind and the exercise in it (no new column) */
      const details = { app: t.free ? 'free' : t.exercise ? 'train' : 'learn', songId: t.songId, songTitle: t.songTitle, songAt: t.songAt, created: t.created,
        rightPct: t.rightPct, anyOctave: t.anyOctave, t: Array.from(t.line.t, round2), m: Array.from(t.line.m, round2),
        ...(t.exercise ? { exercise: t.exercise.id, piano: t.exercise.notes } : {}), ...(t.delays ? { delays: t.delays } : {}), ...(t.fx ? { fx: t.fx } : {}) };
      const row = (coach: string | null) => ({ student_id: me, coach_id: coach, title: takeName(t), note: '', audio_path: path,
        duration: Math.round(t.seconds * 10) / 10, kind: t.free ? 'free' : t.exercise ? 'exercise' : 'song', notes: details });
      /* a row already there is not written again: the page can be closed or opened
         again between a row going online and the phone noting it (2 Dec: found
         written twice, and more, when the page was reopened part way) */
      const there = async (coach: string | null): Promise<boolean> => {
        const q = supabase.from('takes').select('id').eq('student_id', me).eq('audio_path', path);
        const r = await (coach ? q.eq('coach_id', coach) : q.is('coach_id', null)).limit(1);
        if (r.error) throw r.error;
        return (r.data ?? []).length > 0;
      };
      if (!t.kept) {
        /* its own row: the singer's alone, so it is safe online and comes back on a new phone */
        if (!(await there(null))) {
          const r = await supabase.from('takes').insert(row(null));
          if (r.error) throw r.error;
        }
        await patch(t.id, { kept: true });
      }
      for (const c of t.sendTo) {
        /* the same recording, now shared with this coach: nothing uploaded again */
        if (!(await there(c.id))) {
          const r = await supabase.from('takes').insert(row(c.id));
          if (r.error) throw r.error;
        }
        const now = await get(t.id);
        if (!now) continue;
        const left = now.sendTo.filter((x) => x.id !== c.id), sent = [...now.sent, c];
        if (!left.length) sentNote = { songId: t.songId, names: sent.map((x) => x.name).join(', '), at: Date.now() };
        await patch(t.id, { sendTo: left, sent });
      }
    } catch {
      await patch(t.id, { progress: undefined });
      return;                                      /* offline or refused: try again later */
    }
  }
  await pull(me);
}

const round2 = (v: number) => (Number.isFinite(v) ? Math.round(v * 100) / 100 : null);
const num = (v: number | null) => (v == null ? NaN : v);

/* the singer's takes kept online that this phone does not have (a new
   phone, or one that lost its data): brought back, ready to hear */
async function pull(me: string): Promise<void> {
  const r = await supabase.from('takes').select('audio_path, coach_id, created_at, duration, notes, title')
    .eq('student_id', me).not('audio_path', 'is', null);
  if (r.error || !r.data) return;
  const rows = r.data.filter((x) => ['learn', 'train', 'free'].includes((x.notes as { app?: string } | null)?.app ?? ''));
  const coachIds = [...new Set(rows.map((x) => x.coach_id as string | null).filter((x): x is string => !!x))];
  const names = new Map<string, string>();
  if (coachIds.length) {
    const p = await supabase.from('profiles').select('id, display_name').in('id', coachIds);
    (p.data ?? []).forEach((x) => names.set(x.id as string, (x.display_name as string) || ''));
  }
  /* what is on the phone now (not before this sync's uploads): a take
     here is never replaced by its online copy */
  const local = await inStore<StoredTake[]>('takes', 'readonly', (s) => s.getAll() as IDBRequest<StoredTake[]>);
  const have = new Set<string | undefined>([...local.map((t) => t.path), ...local.map((t) => `${me}/${t.id}.wav`)]);
  const added = new Set<string>();
  /* a take renamed on another phone takes its new name here (Build 15), unless this phone has a newer one to send */
  let renamed = false;
  for (const x of rows) {
    if (x.coach_id) continue;
    const mine = local.find((t) => t.path === x.audio_path && ownerOf(t) === me);
    if (!mine || mine.nameDue) continue;
    const theirs = nameOnAccount(x.title as string | null, (x.notes as { songTitle?: string } | null)?.songTitle);
    if (theirs !== mine.name) {
      await inStore('takes', 'readwrite', (s) => s.put({ ...mine, name: theirs }));
      renamed = true;
    }
  }
  for (const x of rows) {
    const path = x.audio_path as string;
    if (have.has(path) || added.has(path) || x.coach_id || removedPaths().includes(path)) continue;
    added.add(path);
    const d = x.notes as { app?: string; songId: string; songTitle: string; songAt: number; created: number; rightPct: number | null;
      anyOctave: boolean; t: (number | null)[]; m: (number | null)[]; exercise?: string; piano?: Array<[number, number, number]>;
      delays?: { out: number; mic: number }; fx?: Fx };
    const id = path.split('/').pop()!.replace(/\.wav$/, '');
    const sent = rows.filter((y) => y.audio_path === path && y.coach_id)
      .map((y) => ({ id: y.coach_id as string, name: names.get(y.coach_id as string) ?? '' }));
    const take: StoredTake = { id, songId: d.songId, songTitle: d.songTitle, created: d.created, audio: null,
      seconds: Number(x.duration) || 0, songAt: d.songAt, line: { t: Float32Array.from(d.t, num), m: Float32Array.from(d.m, num) },
      anyOctave: d.anyOctave, rightPct: d.rightPct, path, kept: true, sendTo: [], sent, owner: me,
      ...(nameOnAccount(x.title as string | null, d.songTitle) ? { name: nameOnAccount(x.title as string | null, d.songTitle) } : {}),
      ...(d.exercise ? { exercise: { id: d.exercise, notes: d.piano ?? [] } } : {}), ...(d.delays ? { delays: d.delays } : {}),
      ...(d.app === 'free' ? { free: true as const } : {}), ...(d.fx ? { fx: d.fx } : {}) };
    await inStore('takes', 'readwrite', (s) => s.put(take));
  }
  if (added.size || renamed) changed();
}

let started = false;
/** Once at start: retry when the phone is back online, and now and then. */
export function startTakeSync(): void {
  if (started) return;
  started = true;
  window.addEventListener('online', () => void syncTakes());
  supabase.auth.onAuthStateChange(() => void syncTakes());
  setInterval(() => void syncTakes(), 20000);
  void syncTakes();
}
