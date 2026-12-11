/* Speak it, then sing it (Robert's song feature, approved 16 Nov): the two
   recordings of the line being worked on - the singer speaking the words,
   then singing them the way they spoke them - kept on this phone the moment
   each is made (RULEBOOK 3: anything the user adds is saved straight away),
   so leaving and coming back, or the phone throwing the page away, loses
   neither. One pair a song, for the line it was made on; a new recording
   replaces the one before it. They are not takes: nothing is scored, they
   are not put online or sent, and they are not in Your takes.

   Its own small store, apart from the songs and takes (data/db), so that
   store is never upgraded for it.

   Whose a pair is (Robert, 11 Dec): each is kept for the account that made
   it, so on a shared phone a new recording never replaces someone else's.
   One made signed out, or before 11 Dec, has no owner: it shows only while
   no one is signed in. Pairs are never sent to an account. */
import { onUser, supabase, user } from './auth';

const DB = 'repertoire-speak';
/* version 2 (11 Dec): kept by owner and song; the first store's pairs were copied over, with no owner */
const OLD = 'pairs';
const STORE = 'pairs2';

export interface Said {
  readonly rate: number;
  readonly samples: Int16Array;
  readonly seconds: number;
  /** when it was recorded (from 2 Dec, for Library's list; older ones have none) */
  readonly made?: number;
}

export interface Pair {
  /** the owner's id and the song, joined: one pair for each */
  readonly key: string;
  /** the account that made it; none when made signed out, or before 11 Dec */
  readonly owner?: string;
  readonly songId: string;
  /** the stretch of the song it was made on, in seconds */
  readonly start: number;
  readonly end: number;
  readonly spoken?: Said;
  readonly sung?: Said;
}

let opening: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (!opening) {
    opening = new Promise<IDBDatabase>((ok, no) => {
      const late = setTimeout(() => no(new Error('storage did not answer')), 3000);
      const r = indexedDB.open(DB, 2);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains(STORE)) {
          const to = d.createObjectStore(STORE, { keyPath: 'key' });
          /* the pairs kept before: copied across with no owner (the first store is left as it was) */
          if (d.objectStoreNames.contains(OLD)) {
            const q = r.transaction!.objectStore(OLD).openCursor();
            q.onsuccess = () => {
              const c = q.result;
              if (!c) return;
              const p = c.value as Omit<Pair, 'key'>;
              to.put({ ...p, key: '|' + p.songId });
              c.continue();
            };
          }
        }
      };
      r.onsuccess = () => {
        clearTimeout(late);
        ok(r.result);
      };
      r.onerror = () => {
        clearTimeout(late);
        no(r.error);
      };
    });
    opening.catch(() => {
      opening = null;
    });
  }
  return opening;
}
function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return db().then((d) => new Promise<T>((ok, no) => {
    const tx = d.transaction(STORE, mode);
    const q = f(tx.objectStore(STORE));
    tx.oncomplete = () => ok(q.result);
    tx.onerror = () => no(tx.error);
  }));
}

/** who is signed in on this phone now ('' for no one) */
async function me(): Promise<string> {
  return user()?.id ?? (await supabase.auth.getSession()).data.session?.user.id ?? '';
}
const keyOf = (owner: string, songId: string) => owner + '|' + songId;

/** the pair kept for this song by whoever is signed in, if it was made on this stretch */
export async function pairFor(songId: string, start: number, end: number): Promise<Pair | null> {
  const who = await me();
  return run('readonly', (s) => s.get(keyOf(who, songId)) as IDBRequest<Pair | undefined>)
    .then((p) => (p && Math.abs(p.start - start) < 0.01 && Math.abs(p.end - end) < 0.01 ? p : null), () => null);
}

/** keep one recording of the pair; one made on another stretch starts a new pair */
export async function keepSaid(songId: string, start: number, end: number, which: 'spoken' | 'sung', said: Said): Promise<Pair> {
  const was = await pairFor(songId, start, end);
  const who = await me();
  const p: Pair = { ...(was ?? { key: keyOf(who, songId), songId, start, end, ...(who ? { owner: who } : {}) }), [which]: { ...said, made: said.made ?? Date.now() } };
  await run('readwrite', (s) => s.put(p)).catch(() => undefined);
  return p;
}

/** a recording from the conductor's chunks, as one run of samples */
export function said(chunks: readonly Int16Array[], rate: number, seconds: number): Said {
  let n = 0;
  chunks.forEach((c) => (n += c.length));
  const samples = new Int16Array(n);
  let k = 0;
  for (const c of chunks) {
    samples.set(c, k);
    k += c.length;
  }
  return { rate, samples, seconds };
}

/* Library's "Your takes" (Robert, 2 Dec): every pair kept on this phone,
   and deleting one (asked first, on the Library's list) */
const pairListeners = new Set<() => void>();
let userWatched = false;
export function onPairs(fn: () => void): () => void {
  if (!userWatched) {
    userWatched = true;
    onUser(() => pairListeners.forEach((f) => f()));
  }
  pairListeners.add(fn);
  return () => {
    pairListeners.delete(fn);
  };
}

/** a pair this person may see: their own; one with no owner only while no one is signed in (Robert, 11 Dec) */
export const pairToSee = (p: Pick<Pair, 'owner'>, who: string): boolean => (p.owner ? p.owner === who : !who);

/** every song's pair this person may see, newest first (by when its latest recording was made) */
export async function allPairs(): Promise<Pair[]> {
  const latest = (p: Pair) => Math.max(p.spoken?.made ?? 0, p.sung?.made ?? 0);
  const who = await me();
  return run('readonly', (s) => s.getAll() as IDBRequest<Pair[]>)
    .then((ps) => ps.filter((p) => (p.spoken || p.sung) && pairToSee(p, who)).sort((a, b) => latest(b) - latest(a)), () => []);
}

/** delete, for good, the song's pair of whoever is signed in (the only one they are shown) */
export async function dropPair(songId: string): Promise<void> {
  const who = await me();
  await run('readwrite', (s) => s.delete(keyOf(who, songId)));
  pairListeners.forEach((f) => f());
}
