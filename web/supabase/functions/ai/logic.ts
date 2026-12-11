/* The AI server function's rules, with no server code in them, so the app's
   unit tests check the very same lines the server runs (src/core/ai.test.ts).
   Big build 5, Part B: who may call, how often, what is sent, what comes back. */

import { gives, type Access } from '../../../src/core/billing.ts';

export const KINDS = ['help', 'assistant', 'plan', 'adjust'] as const;
export type Kind = (typeof KINDS)[number];

export interface Limits {
  readonly enabled: boolean;
  readonly daily_calls: number;
  readonly daily_plans: number;
  readonly burst_per_minute: number;
}
export interface Counts {
  /** this account's calls since midnight UTC, this one included */
  readonly today: number;
  /** of those, plans made or changed (plan, adjust; a plan's second try is not counted) */
  readonly plansToday: number;
  /** this account's calls in the last 60 seconds, this one included */
  readonly lastMinute: number;
}
export type Refusal = 'off' | 'daily' | 'plans' | 'burst';

/** whether this call may go ahead: the owner's switch, the burst limit, the day's calls, the day's plans */
export function refusal(l: Limits, c: Counts, kind: Kind, retry: boolean): Refusal | null {
  if (!l.enabled) return 'off';
  if (c.lastMinute > l.burst_per_minute) return 'burst';
  if (c.today > l.daily_calls) return 'daily';
  if ((kind === 'plan' || kind === 'adjust') && !retry && c.plansToday > l.daily_plans) return 'plans';
  return null;
}

/** the plan's daily caps (Big builds 10 and 12): the owner's number or the plan's, whichever is lower, for AI messages and for
    changes to the lesson plan (free: none; A 1; B 3; C 5). Only used when the server's billing flag is on. */
export function capFor(l: Limits, access: Access): Limits {
  const g = gives(access);
  return { ...l, daily_calls: Math.min(l.daily_calls, g.aiMessagesPerDay), daily_plans: Math.min(l.daily_plans, g.planChangesPerDay) };
}

/** what a call cost, in US dollars, from its usage and the owner's prices (per million tokens) */
export interface Usage {
  readonly input_tokens: number;
  readonly output_tokens: number;
  readonly cache_read_input_tokens?: number | null;
  readonly cache_creation_input_tokens?: number | null;
}
export interface Prices {
  readonly usd_per_m_input: number;
  readonly usd_per_m_output: number;
  readonly usd_per_m_cache_read: number;
  readonly usd_per_m_cache_write: number;
}
export function costOf(u: Usage, p: Prices): number {
  return (u.input_tokens * p.usd_per_m_input + u.output_tokens * p.usd_per_m_output +
    (u.cache_read_input_tokens ?? 0) * p.usd_per_m_cache_read + (u.cache_creation_input_tokens ?? 0) * p.usd_per_m_cache_write) / 1e6;
}

/* ---------------- what the phone may send ---------------- */

export const MAX = { question: 1000, message: 500, turn: 600, turns: 4, songs: 60, title: 80, plan: 40000, note: 500 } as const;

const str = (v: unknown, n: number): string => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

export interface Turn { readonly q: string; readonly a: string }
export interface HelpIn { readonly kind: 'help'; readonly question: string; readonly history: readonly Turn[] }
export interface AssistantIn {
  readonly kind: 'assistant';
  readonly message: string;
  readonly screen: string;
  readonly singing: boolean;
  readonly songs: ReadonlyArray<{ readonly id: string; readonly title: string }>;
  readonly history: readonly Turn[];
}
export interface PlanIn { readonly kind: 'plan'; readonly retry: boolean; readonly problems: readonly string[]; readonly wish: string }
export interface AdjustIn {
  readonly kind: 'adjust';
  readonly retry: boolean;
  readonly problems: readonly string[];
  /** the plan under way (the singer's own), the day it is on, and last week's signs */
  readonly plan: unknown;
  readonly day: number;
  readonly week: unknown;
}
export type In = HelpIn | AssistantIn | PlanIn | AdjustIn;

const turns = (v: unknown): Turn[] => list(v).slice(-MAX.turns).map((t) => ({ q: str((t as Turn)?.q, MAX.turn), a: str((t as Turn)?.a, MAX.turn) })).filter((t) => t.q);

/** the request, cut to size; null if it is not one the server takes */
export function readIn(body: unknown): In | null {
  const b = (body ?? {}) as Record<string, unknown>;
  switch (b.kind) {
    case 'help': {
      const question = str(b.question, MAX.question);
      return question ? { kind: 'help', question, history: turns(b.history) } : null;
    }
    case 'assistant': {
      const message = str(b.message, MAX.message);
      if (!message) return null;
      const songs = list(b.songs).slice(0, MAX.songs).map((s) => ({ id: str((s as { id?: unknown })?.id, 40), title: str((s as { title?: unknown })?.title, MAX.title) }))
        .filter((s) => /^[A-Za-z0-9-]+$/.test(s.id));
      return { kind: 'assistant', message, screen: str(b.screen, 80), singing: b.singing === true, songs, history: turns(b.history) };
    }
    case 'plan':
      return { kind: 'plan', retry: b.retry === true, problems: list(b.problems).slice(0, 20).map((p) => str(p, 200)).filter(Boolean), wish: str(b.wish, 300) };
    case 'adjust': {
      const plan = b.plan;
      if (!plan || typeof plan !== 'object' || JSON.stringify(plan).length > MAX.plan) return null;
      const day = Number(b.day);
      const week = b.week && typeof b.week === 'object' && JSON.stringify(b.week).length <= 4000 ? b.week : {};
      return { kind: 'adjust', retry: b.retry === true, problems: list(b.problems).slice(0, 20).map((p) => str(p, 200)).filter(Boolean), plan,
        day: Number.isFinite(day) ? Math.max(0, Math.min(90, Math.round(day))) : 0, week };
    }
    default:
      return null;
  }
}

/* ---------------- what a plan is built from (Big build 6, Part 10) ---------------- */

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const noteName = (m: number) => NOTE_NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
/** the only fields of a singer's profile the AI is ever sent, by name: never the birthday, an age, a name or an email */
export const PLAN_FIELDS = ['experience', 'range', 'goals', 'voice_type', 'how_often', 'when', 'where'] as const;
export function planProfile(row: { experience?: unknown; range_lo?: unknown; range_hi?: unknown } | null | undefined, setup: unknown,
  names: Record<string, Record<string, string>>): Record<(typeof PLAN_FIELDS)[number], unknown> {
  const s = (setup && typeof setup === 'object' ? setup : {}) as Record<string, unknown>;
  const name = (group: string, v: unknown) => (typeof v === 'string' || typeof v === 'number' ? names[group]?.[String(v)] ?? null : null);
  const clip = (v: unknown) => (typeof v === 'string' ? v.slice(0, 200) : null);
  return {
    experience: name('experience', row?.experience),
    range: typeof row?.range_lo === 'number' && typeof row?.range_hi === 'number' ? `${noteName(row.range_lo)} to ${noteName(row.range_hi)}` : null,
    /* an old goal and the goal it was merged into read the same: said once (Big build 9) */
    goals: Array.isArray(s.goals) ? [...new Set(s.goals.map((g) => name('goals', g)).filter(Boolean))] : [],
    voice_type: name('voice', s.voice),
    how_often: name('often', s.often),
    when: clip(s.when),
    where: clip(s.where),
  };
}

/* ---------------- what the AI must answer in (structured outputs) ---------------- */

export const OUTCOMES = ['answered', 'cannot_answer', 'wants_person', 'care'] as const;
export type Outcome = (typeof OUTCOMES)[number];

export const ACTIONS = ['none', 'open_exercise', 'start_exercise', 'open_lesson', 'open_today', 'open_song', 'open_part', 'set_part',
  'set_level', 'set_any_octave', 'set_theme', 'show_progress', 'show_week', 'show_months', 'checkin_note', 'open_help'] as const;
export type ActionType = (typeof ACTIONS)[number];

const obj = (properties: Record<string, unknown>) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });

export function helpSchema(lessons: readonly string[]) {
  return obj({
    answer: { type: 'string' },
    outcome: { type: 'string', enum: OUTCOMES },
    lessons: { type: 'array', items: { type: 'string', enum: lessons } },
  });
}

export function assistantSchema(lessons: readonly string[]) {
  return obj({
    reply: { type: 'string' },
    outcome: { type: 'string', enum: OUTCOMES },
    lessons: { type: 'array', items: { type: 'string', enum: lessons } },
    action: obj({
      type: { type: 'string', enum: ACTIONS },
      target: { type: 'string' },
      level: { type: 'integer', enum: [0, 1, 2, 3] },
      on: { type: 'boolean' },
      speed: { type: 'number' },
      key: { type: 'integer' },
      from: { type: 'number' },
      to: { type: 'number' },
      text: { type: 'string' },
    }),
  });
}

export function planSchema(exercises: readonly string[], lessons: readonly string[], presets: readonly string[], research: readonly string[]) {
  const ex = { type: 'string', enum: exercises };
  return obj({
    name: { type: 'string' },
    line: { type: 'string' },
    days: { type: 'integer', enum: [15, 30, 60] },
    next: { type: 'string', enum: ['', ...presets] },
    goals: { type: 'array', items: obj({ id: { type: 'string' }, line: { type: 'string' }, ex, level: { type: 'integer', enum: [1, 2, 3] }, by: { type: 'string', enum: ['pct', 'seconds', 'top'] } }) },
    blocks: {
      type: 'array',
      items: obj({
        days: { type: 'integer', enum: [4, 5, 6] },
        focus: { type: 'string' },
        light: { type: 'boolean' },
        parts: {
          type: 'array',
          items: obj({
            role: { type: 'string', enum: ['body', 'warmup', 'focus', 'song', 'cooldown'] },
            id: { type: 'string', enum: ['', ...exercises] },
            level: { type: 'integer', enum: [1, 2, 3] },
            mins: { type: 'number' },
            to: { type: 'string', enum: ['', 'line', 'part'] },
          }),
        },
      }),
    },
    lessons: { type: 'array', items: { type: 'string', enum: lessons } },
    research: { type: 'array', items: obj({ id: { type: 'string', enum: research }, used_for: { type: 'string' } }) },
    coach: { type: 'string' },
  });
}

export function adjustSchema(exercises: readonly string[], lessons: readonly string[], presets: readonly string[], research: readonly string[]) {
  return obj({ summary: { type: 'string' }, changed: { type: 'boolean' }, plan: planSchema(exercises, lessons, presets, research) });
}
