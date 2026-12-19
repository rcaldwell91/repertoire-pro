import type { LeaveReason } from '../audio/conductor/conductor';

/* The app's own screens, and the phone's back button walking them
   (RULEBOOK 4, Screens). Every screen has an address after the #, so each
   move is one step in the browser's history and Back goes one step back.
   GitHub Pages has no fallback page, so the # keeps every address on the
   one file. */

/* The bottom bar (Robert, 13 Dec, Build 15): Home, Train, Learn, Sing. Four tabs only. The Coach tab is gone
   (coaches never get a tab); Library and the profile left the bar: Library is reached from Sing and the profile,
   the profile from your picture in the top corner of each tab screen. */
export const TABS = ['home', 'train', 'learn', 'sing'] as const;
export type Tab = (typeof TABS)[number];
/** an address that moved: where it lives now. Old links, and anything kept by a phone, land in the new place. */
export const MOVED: Readonly<Record<string, string>> = {
  '/coach': '/profile/coaches',
  /* the levels list became "How XP works" (Build 15, Part 9) */
  '/profile/levels': '/profile/xp',
  /* Home follows the plan (Build 15, Part 4): Today's session, its change page, the sessions and the week's wrap-up
     live under Home; programs and progress under the profile; the welcome steps became the start */
  '/train/coach': '/home/session',
  /* the ready-made sessions came off (Robert, 14 Dec, Build 16): their addresses land on Home */
  '/train/routines': '/home',
  '/home/sessions': '/home',
  '/train/week': '/home/week',
  '/train/programs': '/profile/programs',
  '/train/program': '/profile/program',
  '/train/months': '/profile/progress',
  '/profile/welcome': '/home/start',
  /* Train's warm-ups are three groups now (Build 15, Part 5): the old one list opens Train, on Warm-ups */
  '/train/cat/warmup': '/train',
};

/* Every screen's address. A song's screen carries the song's id. */
export const ROUTES = [
  ...TABS.map((t) => '/' + t),
  /* pages that were tabs until Build 15 */
  '/profile', '/library',
  '/profile/sound-check', '/profile/account', '/profile/look',
  '/sing/learn', '/sing/learn/add',
  /* Free sing (Robert, 1 Dec) */
  '/sing/free',
  /* Library's "Your takes" (Robert, 2 Dec) */
  '/library/takes',
  /* sign-up and set-up (Robert, 3 Dec) */
  '/home/start', '/profile/setup', '/profile/account/delete',
  /* the first screen for a brand-new visitor, and making an account straight from it (Robert, 10 Dec, Build 13) */
  '/home/hello', '/profile/account/new',
  /* Practise a part of a song (Robert, 3 Dec) */
  '/sing/part',
  /* roles (Robert, 3 Dec) */
  '/profile/team',
  /* programs (Robert, Big build 3) */
  '/profile/programs', '/profile/program',
  /* the weekly wrap-up (Big build 4) */
  '/home/week',
  /* month by month (Big build 4) */
  '/profile/progress', '/profile/progress/weeks',
  /* Help: the AI answers first (Big build 5) */
  '/profile/help',
  /* singer levels (Big build 8, Part 3) */
  '/profile/xp',
  /* Coach me (Big build 8, Part 4) */
  '/home/session', '/home/change', '/home/perform',
  /* Find your range from Home, under Home (Build 18, Part 2, item 5) */
  '/home/range',
  /* demos and guide notes, for the owner and content designers (Big build 8, Part 6) */
  '/profile/content',
  /* billing, test mode only (Big build 10, Part 4) */
  '/profile/billing',
  '/profile/billing/cancel',
  '/profile/group',
  /* the profile's own pages (Build 15, Part 8) */
  '/profile/settings', '/profile/coaches',
  /* adding a coach, its own screen (Build 16, Part 7) */
  '/profile/coaches/add',
  /* the coach side, a preview on sample data (Build 16, Part 8) */
  '/profile/coach-side', '/profile/coach-side/add',
  /* Your exercises: putting the list in order (Build 20, Part 1.3) */
  '/train/mine/list',
] as const;
export type Route = string;
export const SONG_ROUTE = /^\/sing\/learn\/song\/([A-Za-z0-9-]+)$/;
/** an exercise's own screen: its preview, then singing it, then its result */
/* one of Your exercises is 'mine-' and its row's id (Build 19, Part 5) */
export const EX_ROUTE = /^\/train\/ex\/([a-z0-9]+|mine-[0-9a-f-]{36})$/;
/** an exercise's takes (Robert, 28 Oct) */
export const EX_TAKES_ROUTE = /^\/train\/ex\/([a-z0-9]+|mine-[0-9a-f-]{36})\/takes$/;
/** one group of exercises (Warm-up, Breath...), its list */
export const CAT_ROUTE = /^\/train\/cat\/([a-z]+)$/;
/** a step of a routine, on the same screen */
export const ROUTINE_ROUTE = /^\/train\/routine\/([a-z]+)\/(\d+)$/;
/** Practise a line, and Speak it, then sing it, on a song (Robert's song features, 27 Nov) */
export const LINE_ROUTE = /^\/sing\/learn\/song\/([A-Za-z0-9-]+)\/line$/;
export const SPEAK_ROUTE = /^\/sing\/learn\/song\/([A-Za-z0-9-]+)\/speak$/;
/** one kind's takes, in Library's "Your takes" */
export const KIND_ROUTE = /^\/library\/takes\/(free|learn|train|speak)$/;
export function kindRoute(kind: string): Route {
  return '/library/takes/' + kind;
}
/** one playlist (Build 15, Part 7) */
export const PLAYLIST_ROUTE = /^\/library\/playlist\/([A-Za-z0-9-]+)$/;
export function playlistRoute(id: string): Route {
  return '/library/playlist/' + id;
}
/** Play all on a practice playlist (Build 16, Part 5): one item after the next */
export const PLAYLIST_PLAY_ROUTE = /^\/library\/playlist\/([A-Za-z0-9-]+)\/play$/;
export function playlistPlayRoute(id: string): Route {
  return '/library/playlist/' + id + '/play';
}
/** sending any kept take to a coach, from Library (Build 15, Part 7: Free sing and exercise takes too) */
export const LIB_SEND_ROUTE = /^\/library\/send\/([A-Za-z0-9-]+)$/;
export function libSendRoute(takeId: string): Route {
  return '/library/send/' + takeId;
}
/** sending a song's take to a coach */
export const SEND_ROUTE = /^\/sing\/learn\/song\/([A-Za-z0-9-]+)\/send(?:\/([A-Za-z0-9-]+))?$/;

/** Practise a part of a song (3 Dec): its own screen, apart from Learn a song */
export const PART_ROUTE = /^\/sing\/part\/([A-Za-z0-9-]+)$/;
/* a song's parts (Build 16): editing them, and practicing one */
export const PART_EDIT_ROUTE = /^\/sing\/part\/([A-Za-z0-9-]+)\/edit$/;
export const PART_PRACTICE_ROUTE = /^\/sing\/part\/([A-Za-z0-9-]+)\/p\/([A-Za-z0-9-]+)$/;
export function partEditRoute(id: string): Route {
  return '/sing/part/' + id + '/edit';
}
export function partPracticeRoute(id: string, part: string): Route {
  return '/sing/part/' + id + '/p/' + part;
}
export function partRoute(id: string): Route {
  return '/sing/part/' + id;
}

/** the Learn tab (Robert, 3 Dec, Part C): an area's lessons, and one lesson */
export const LEARN_AREA_ROUTE = /^\/learn\/(ear|theory|voice|care|mind|practice)$/;
export const LESSON_ROUTE = /^\/learn\/lesson\/([a-z0-9]+)$/;
export function learnAreaRoute(id: string): Route {
  return '/learn/' + id;
}
export function lessonRoute(id: string): Route {
  return '/learn/lesson/' + id;
}

/** a singer level's check (Big build 8, Part 3) */
export const LEVEL_ROUTE = /^\/profile\/level\/(\d+)$/;
export function levelRoute(n: number): Route {
  return '/profile/level/' + n;
}

/** messages with one of your coaches (Build 15, Part 8) */
export const COACH_ROUTE = /^\/profile\/coach\/([A-Za-z0-9-]+)$/;
export function coachRoute(id: string): Route {
  return '/profile/coach/' + id;
}
/** Pause, or Stop working together: each its own confirm screen (Build 16, Part 7) */
export const COACH_ACT_ROUTE = /^\/profile\/coach\/([A-Za-z0-9-]+)\/(pause|stop)$/;
/** the coach-side preview (Build 16, Part 8): a student's page and its tab, a take, Assign, a message */
export const CS_STUDENT = /^\/profile\/coach-side\/s\/([a-z]+)(?:\/(takes|work|stats))?$/;
export const CS_TAKE = /^\/profile\/coach-side\/s\/([a-z]+)\/take\/([a-z0-9]+)$/;
export const CS_ASSIGN = /^\/profile\/coach-side\/s\/([a-z]+)\/assign$/;
export const CS_MESSAGE = /^\/profile\/coach-side\/s\/([a-z]+)\/message$/;
export function coachActRoute(id: string, act: 'pause' | 'stop'): Route {
  return '/profile/coach/' + id + '/' + act;
}

/** changing one of Your exercises (Build 20, Part 1.3) */
export const MINE_EDIT_ROUTE = /^\/train\/mine\/([0-9a-f-]{36})\/edit$/;
export function mineEditRoute(rowId: string): Route {
  return '/train/mine/' + rowId + '/edit';
}

export function isRoute(r: string): boolean {
  return (ROUTES as readonly string[]).includes(r) || MINE_EDIT_ROUTE.test(r) || SONG_ROUTE.test(r) || SEND_ROUTE.test(r) || EX_ROUTE.test(r) || EX_TAKES_ROUTE.test(r) || ROUTINE_ROUTE.test(r) ||
    PLAYLIST_ROUTE.test(r) || PLAYLIST_PLAY_ROUTE.test(r) || LIB_SEND_ROUTE.test(r) || COACH_ROUTE.test(r) || COACH_ACT_ROUTE.test(r) || CS_STUDENT.test(r) || CS_TAKE.test(r) || CS_ASSIGN.test(r) || CS_MESSAGE.test(r) || CAT_ROUTE.test(r) || LINE_ROUTE.test(r) || SPEAK_ROUTE.test(r) || KIND_ROUTE.test(r) || PART_ROUTE.test(r) || PART_EDIT_ROUTE.test(r) || PART_PRACTICE_ROUTE.test(r) || LEARN_AREA_ROUTE.test(r) || LESSON_ROUTE.test(r) || LEVEL_ROUTE.test(r);
}

export function exRoute(id: string): Route {
  return '/train/ex/' + id;
}

export function exTakesRoute(id: string): Route {
  return exRoute(id) + '/takes';
}

export function catRoute(id: string): Route {
  return '/train/cat/' + id;
}

export function routineRoute(key: string, step: number): Route {
  return '/train/routine/' + key + '/' + step;
}

/** exercise screens hide the tab bar (1b) */
export function isExercise(route: Route): boolean {
  return EX_ROUTE.test(route) || EX_TAKES_ROUTE.test(route) || ROUTINE_ROUTE.test(route);
}

export function songRoute(id: string): Route {
  return '/sing/learn/song/' + id;
}

export function lineRoute(id: string): Route {
  return songRoute(id) + '/line';
}

export function speakRoute(id: string): Route {
  return songRoute(id) + '/speak';
}

/** send the take just made, or a kept one */
export function sendRoute(id: string, takeId?: string): Route {
  return songRoute(id) + '/send' + (takeId ? '/' + takeId : '');
}

/** the tab a screen sits under, or null for one under no tab (the profile, Library) */
export function tabOf(route: Route): Tab | null {
  const t = route.split('/')[1];
  return (TABS as readonly string[]).includes(t) ? (t as Tab) : null;
}
/** a tab's own first screen */
export const isTabRoot = (route: Route): boolean => (TABS as readonly string[]).some((t) => route === '/' + t);

function read(): Route | null {
  /* a query after the address is ignored (Stripe sends the singer back to #/profile/billing?paid=1) */
  const h = location.hash.replace(/^#/, '').split('?')[0];
  const to = MOVED[h] ?? h;
  /* an address that moved: the new one takes its place in the history, so Back does not land on the old one */
  if (to !== h && isRoute(to)) history.replaceState(null, '', '#' + to);
  return isRoute(to) ? to : null;
}

type Listener = (to: Route, why: LeaveReason) => void;
const listeners = new Set<Listener>();
let pendingWhy: LeaveReason | null = null;
let depth = 0;

export function current(): Route {
  return read() ?? (firstVisit() ? '/home/hello' : '/home');
}

const HELLO_SEEN = 'rp.hello';
let first: boolean | null = null;
/** read once, at the very start, before anything else keeps a thing on this phone (main.tsx) */
export function noteFirstVisit(): void {
  first = freshPhone();
}
/** a brand-new visitor: nothing chosen on the first screen yet, and never signed in on this phone */
export function firstVisit(): boolean {
  return first ?? freshPhone();
}
function freshPhone(): boolean {
  try {
    if (localStorage.getItem(HELLO_SEEN)) return false;
    /* signs a person used the app on this phone: a sign-in, a range, results or set-up answers (not the app's own housekeeping) */
    return !Object.keys(localStorage).some((k) => k.startsWith('sb-') || ['rp.range', 'rp_range', 'rp.results', 'rp.setup'].includes(k));
  } catch {
    return false;
  }
}
/** the first screen was answered (an account made or signed in, or "Try it first") */
export function helloSeen(): void {
  first = false;
  try {
    localStorage.setItem(HELLO_SEEN, '1');
  } catch {
    /* nothing to keep it in: the first screen may show again */
  }
}

/** Go to a screen. `why` is how the screen being left is left. */
export function navigate(to: Route, why: 'tab' | 'screen'): void {
  if (to === current()) return;
  pendingWhy = why;
  depth++;
  location.hash = to;
}

/** One step back through the app's own screens, or to `fallback` if this is
    where the app was opened. */
/** the address changes in place, with no new step in the history and no redraw: a switch inside one screen (the coach preview's tabs), so Back returns to it as left */
export function swapRoute(to: Route): void {
  if (isRoute(to)) history.replaceState(null, '', '#' + to);
}

export function back(fallback: Route): void {
  if (depth > 0) history.back();
  else navigate(fallback, 'screen');
}

export function onRoute(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function startRouter(): void {
  if (!read()) history.replaceState(null, '', '#' + current());
  window.addEventListener('hashchange', () => {
    const why = pendingWhy ?? 'back';
    if (pendingWhy === null) depth = Math.max(0, depth - 1);
    pendingWhy = null;
    const to = current();
    listeners.forEach((f) => f(to, why));
  });
}
