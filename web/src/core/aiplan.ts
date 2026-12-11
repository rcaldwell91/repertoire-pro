import type { Level } from './exercises';
import { programProblems, type Block, type Goal, type Part, type Program } from './program-rules';
import { PROGRAMS } from './programs';

/* Plans the app's AI makes (Big build 5, Part E). The AI's answer becomes a
   program the same shape as the presets, and goes through the very same
   rules check (programProblems) before the singer sees it. Nothing the AI
   says is trusted: ids are checked by the rules, levels and days kept in
   range, and its research list kept apart (stored, never shown). */

export interface AiPart {
  readonly role: Part['role'];
  readonly id: string;
  readonly level: number;
  readonly mins: number;
  readonly to: string;
}
export interface AiPlan {
  readonly name: string;
  readonly line: string;
  readonly days: number;
  readonly next: string;
  readonly goals: ReadonlyArray<{ readonly id: string; readonly line: string; readonly ex: string; readonly level: number; readonly by: string }>;
  readonly blocks: ReadonlyArray<{ readonly days: number; readonly focus: string; readonly light: boolean; readonly parts: readonly AiPart[] }>;
  readonly lessons: readonly string[];
  readonly research: ReadonlyArray<{ readonly id: string; readonly used_for: string }>;
  readonly coach: string;
}

/** a program the app's AI made: its id starts "ai-" */
export const isAiProgram = (id: string | null | undefined): boolean => !!id && id.startsWith('ai-');

const lvl = (n: unknown): Level => (n === 2 || n === 3 ? n : 1);
const clip = (s: unknown, n: number) => (typeof s === 'string' ? s.trim().slice(0, n) : '');

/** the AI's answer as a program (draft, for Robert and his singers), under the given id */
export function toProgram(a: AiPlan, id: string): Program {
  const seen = new Set<string>();
  const goals: Goal[] = (a.goals ?? []).map((g, i) => {
    let gid = clip(g.id, 20).replace(/[^a-z0-9]/gi, '').toLowerCase() || 'goal' + (i + 1);
    if (seen.has(gid)) gid += i + 1;
    seen.add(gid);
    const by = g.by === 'seconds' || g.by === 'top' ? g.by : 'pct';
    return { id: gid, line: clip(g.line, 200), test: { ex: clip(g.ex, 40), level: lvl(g.level), by } };
  });
  const blocks: Block[] = (a.blocks ?? []).map((b) => ({
    days: Math.round(Number(b.days) || 0),
    focus: clip(b.focus, 60),
    light: b.light === true,
    parts: (b.parts ?? []).map((p): Part =>
      p.role === 'song'
        ? { kind: 'song', role: 'song', to: p.to === 'part' ? 'part' : 'line', mins: Number(p.mins) || 0 }
        : { kind: 'ex', role: p.role, id: clip(p.id, 40), level: lvl(p.level), mins: Number(p.mins) || 0 }),
  }));
  const days = a.days === 15 || a.days === 60 ? a.days : 30;
  return {
    id, name: clip(a.name, 40) || 'Your plan', line: clip(a.line, 160), draft: true, days, goals, blocks,
    lessons: (a.lessons ?? []).map((l) => clip(l, 40)),
    ...(a.next ? { next: clip(a.next, 40) } : {}),
  };
}

/** what is wrong with an AI plan: the presets' own rules check */
export const aiPlanProblems = (p: Program): string[] => programProblems(p);

/** the exercises a program uses */
const usesOf = (p: Program) => new Set([...p.goals.map((g) => g.test.ex), ...p.blocks.flatMap((b) => b.parts.flatMap((x) => (x.kind === 'ex' && x.role === 'focus' ? [x.id] : [])))]);

/** the preset closest to a plan: the most focus and goal exercises in common, then the nearest length */
export function closestPreset(p: Program | null): Program {
  if (!p) return PROGRAMS.find((x) => x.id === 'pitchtop') ?? PROGRAMS[0];
  const mine = usesOf(p);
  return [...PROGRAMS].sort((a, b) => {
    const ca = [...usesOf(a)].filter((x) => mine.has(x)).length;
    const cb = [...usesOf(b)].filter((x) => mine.has(x)).length;
    return cb - ca || Math.abs(a.days - p.days) - Math.abs(b.days - p.days);
  })[0];
}

/** the same, whatever order the fields come in (the account keeps a plan with its fields reordered) */
const canon = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v as object).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, canon(x)])) : v;
const same = (a: unknown, b: unknown) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

/** the weekly change keeps the days already sung: every block up to and including the one `day` (0-based) falls in, the same length overall */
export function keepsThePast(was: Program, next: Program, day: number): string[] {
  const out: string[] = [];
  if (next.days !== was.days) out.push(`the plan is ${next.days} days, not ${was.days}`);
  let start = 0;
  for (let i = 0; i < was.blocks.length; i++) {
    if (start > day) break;
    if (!same(was.blocks[i], next.blocks[i])) out.push(`block ${i + 1} was already under way and must not change`);
    start += was.blocks[i].days;
  }
  if (!same(was.goals, next.goals)) out.push('the goals must not change during the plan');
  return out;
}
