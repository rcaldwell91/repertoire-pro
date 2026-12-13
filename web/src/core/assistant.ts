import { copy, fill } from './copy';
import { EXERCISES, exercise, levelsOf, type Level } from './exercises';
import { lessonById } from './lessons';
import { KEY_LIMIT, SPEEDS } from './stretch';
import { clock } from './time';

/* The assistant's actions (Big build 5, Part D), decided by the app, never
   by the AI: the AI only proposes one. Opening or playing something happens
   at once; anything that changes or saves something is shown first, in the
   app's own words built from the checked values, with Do it and Cancel.
   Every id is checked against the app's real exercises, lessons and the
   singer's own songs; anything else is "couldn't find that". */

export const AT_ONCE = ['open_exercise', 'start_exercise', 'open_lesson', 'open_today', 'open_song', 'open_part', 'show_progress', 'show_week', 'show_months', 'open_help'] as const;
export const ASK_FIRST = ['set_part', 'set_level', 'set_any_octave', 'set_theme', 'checkin_note'] as const;

export interface Proposed {
  readonly type: string;
  readonly target: string;
  readonly level: number;
  readonly on: boolean;
  readonly speed: number;
  readonly key: number;
  readonly from: number;
  readonly to: number;
  readonly text: string;
}
export interface Song {
  readonly id: string;
  readonly title: string;
}
export interface PartSettings {
  readonly speed: number | null;
  readonly key: number | null;
  readonly from: number | null;
  readonly to: number | null;
}

/** what the app will do with a proposal */
export type Step =
  | { readonly kind: 'none' }
  | { readonly kind: 'missing'; readonly say: string }
  | { readonly kind: 'go'; readonly to: string; readonly say?: string }
  /* Build 13: the AI only offered ("if you'd like", "I can"): the app asks before opening */
  | { readonly kind: 'offer'; readonly to: string; readonly say?: string }
  | { readonly kind: 'confirm'; readonly say: string; readonly change: Change };
export type Change =
  | { readonly kind: 'level'; readonly ex: string; readonly level: Level }
  | { readonly kind: 'anyOctave'; readonly ex: string; readonly on: boolean }
  | { readonly kind: 'theme'; readonly theme: 'dark' | 'light' | 'phone' }
  | { readonly kind: 'part'; readonly song: string; readonly settings: PartSettings }
  | { readonly kind: 'note'; readonly text: string };

const LEVEL_WORD: Record<Level, string> = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' };
const THEMES = { dark: copy.look.dark, light: copy.look.light, phone: copy.look.phone } as const;

const exName = (id: string) => copy.ex[id as keyof typeof copy.ex]?.name ?? id;

const plain = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '');

/** an exercise by its id; failing that, by its name as the app shows it ("lip trills" is Lip trills).
    Build 13: the AI once gave the name, not the id (Build 11's live proof). The app still acts only
    on a real exercise's checked id */
export function findExercise(t: string): ReturnType<typeof exercise> {
  const byId = exercise(t);
  if (byId || !t) return byId;
  const want = plain(t);
  if (!want) return undefined;
  const hits = EXERCISES.filter((e) => {
    const w = copy.ex[e.id as keyof typeof copy.ex] as { name?: string; plain?: string } | undefined;
    return [w?.name, w?.plain].some((n) => n && (plain(n) === want || plain(n) === want.replace(/s$/, '') || plain(n) + 's' === want));
  });
  return hits.length === 1 ? hits[0] : undefined;
}

/** words that offer rather than do (Robert, Build 13): then the app asks before opening anything */
export const OFFER_WORDS = /\b(if you'?d like|if you want|i can|i could|would you like|do you want|want me to|shall i|should i)\b/i;
export const onlyOffers = (reply: string | null | undefined): boolean => OFFER_WORDS.test((reply ?? '').replace(/[\u2018\u2019]/g, "'"));

/** the step for the AI's answer: as stepFor, but an opening the AI only offered waits for the singer's yes */
export function stepForReply(a: Proposed | null | undefined, reply: string | null | undefined, songs: readonly Song[], checkinSaved: boolean): Step {
  const step = stepFor(a, songs, checkinSaved);
  return step.kind === 'go' && onlyOffers(reply) ? { kind: 'offer', to: step.to, ...(step.say ? { say: step.say } : {}) } : step;
}

/** the nearest of Practice a part's speeds, or null if unchanged */
export function nearestSpeed(v: number): number | null {
  if (!Number.isFinite(v) || v <= 0) return null;
  return [...SPEEDS].sort((a, b) => Math.abs(a - v) - Math.abs(b - v))[0];
}

/** the app's step for a proposal: checked ids only; changes asked first */
export function stepFor(a: Proposed | null | undefined, songs: readonly Song[], checkinSaved: boolean): Step {
  if (!a || a.type === 'none') return { kind: 'none' };
  const missing: Step = { kind: 'missing', say: copy.ai.notFound };
  const ex = findExercise(a.target);
  const song = songs.find((s) => s.id === a.target);
  switch (a.type) {
    case 'open_exercise':
      return ex ? { kind: 'go', to: '/train/ex/' + ex.id } : missing;
    case 'start_exercise':
      return ex ? { kind: 'go', to: '/train/ex/' + ex.id, say: copy.ai.tapStart } : missing;
    case 'open_lesson':
      return lessonById(a.target) ? { kind: 'go', to: '/learn/lesson/' + a.target } : missing;
    case 'open_today':
      return { kind: 'go', to: '/train' };
    /* Build 6: Help stays in Profile; the assistant can open it */
    case 'open_help':
      return { kind: 'go', to: '/profile/help' };
    case 'show_progress':
      return { kind: 'go', to: '/profile/program' };
    case 'show_week':
      return { kind: 'go', to: '/home/week' };
    case 'show_months':
      return { kind: 'go', to: '/profile/progress' };
    case 'open_song':
      return song ? { kind: 'go', to: '/sing/learn/song/' + song.id } : missing;
    case 'open_part':
      return song ? { kind: 'go', to: '/sing/part/' + song.id } : missing;
    case 'set_level': {
      if (!ex) return missing;
      const lv = a.level as Level;
      if (!levelsOf(ex).some((x) => x.level === lv) || levelsOf(ex).length < 2) return { kind: 'missing', say: copy.ai.noLevel };
      return { kind: 'confirm', say: fill(copy.ai.will.set_level, { ex: exName(ex.id), level: LEVEL_WORD[lv] }), change: { kind: 'level', ex: ex.id, level: lv } };
    }
    case 'set_any_octave':
      if (!ex) return missing;
      return { kind: 'confirm', say: fill(a.on ? copy.ai.will.any_on : copy.ai.will.any_off, { ex: exName(ex.id) }), change: { kind: 'anyOctave', ex: ex.id, on: a.on } };
    case 'set_theme': {
      const t = a.target as keyof typeof THEMES;
      if (!(t in THEMES)) return missing;
      return { kind: 'confirm', say: fill(copy.ai.will.set_theme, { theme: THEMES[t] }), change: { kind: 'theme', theme: t } };
    }
    case 'set_part': {
      if (!song) return missing;
      const speed = nearestSpeed(a.speed);
      const key = Number.isInteger(a.key) && a.key !== 0 ? Math.max(-KEY_LIMIT, Math.min(KEY_LIMIT, a.key)) : null;
      const from = Number.isFinite(a.from) && a.from >= 0 ? a.from : null;
      const to = Number.isFinite(a.to) && a.to >= 0 && (from == null || a.to > from) ? a.to : null;
      const what = [
        speed != null && speed !== 1 ? fill(copy.ai.will.speed, { v: Math.round(speed * 100) }) : null,
        key != null ? fill(copy.ai.will.key, { v: key > 0 ? '+' + key : key }) : null,
        from != null && to != null ? fill(copy.ai.will.loop, { from: clock(from), to: clock(to) }) : null,
      ].filter(Boolean);
      if (!what.length) return { kind: 'go', to: '/sing/part/' + song.id };
      return { kind: 'confirm', say: fill(copy.ai.will.set_part, { song: song.title, what: what.join(', ') }),
        change: { kind: 'part', song: song.id, settings: { speed, key, from: from != null && to != null ? from : null, to: from != null && to != null ? to : null } } };
    }
    case 'checkin_note': {
      const text = a.text.trim().slice(0, 500);
      if (!text) return { kind: 'none' };
      if (checkinSaved) return { kind: 'missing', say: copy.ai.checkinSaved };
      return { kind: 'confirm', say: fill(copy.ai.will.checkin_note, { text }), change: { kind: 'note', text } };
    }
    default:
      return { kind: 'none' };
  }
}
