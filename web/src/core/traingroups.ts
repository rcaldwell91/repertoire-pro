import { EXERCISES, ROUTINES, type CategoryId, type Colour, type Exercise } from './exercises';

/* Train's groups (Robert, 13 Dec, Build 15, Part 5), in one place.
   Warm-ups: three groups, each warm-up in exactly one, in Robert's order. Their names (copy.train.warmGroups)
   are placeholders. Exercises: the six skill groups, in Robert's order. */
export type WarmGroupId = 'body' | 'lips' | 'hum';
export const WARM_GROUPS: ReadonlyArray<{ readonly id: WarmGroupId; readonly items: ReadonlyArray<Exercise['id']> }> = [
  { id: 'body', items: ['posture', 'neckrelease', 'tensioncheck'] },
  { id: 'lips', items: ['liptrill', 'tonguetrill', 'buzz', 'raspberry', 'cheekpuffs', 'tonguefwd'] },
  { id: 'hum', items: ['restnote', 'hum', 'chewhum', 'straw', 'siren'] },
];
export const EXERCISE_GROUPS: ReadonlyArray<Exclude<CategoryId, 'warmup'>> = ['breath', 'tone', 'pitch', 'range', 'agility', 'words'];

/* 'mine': Your exercises (Build 19, Part 5), shown only to an account that has some */
export type TrainSide = 'warm' | 'ex' | 'mine';
export type TrainGroupId = WarmGroupId | Exclude<CategoryId, 'warmup'>;
export interface TrainGroup {
  readonly id: TrainGroupId;
  readonly side: TrainSide;
  readonly colour: Colour;
  readonly items: readonly Exercise[];
}
const byId = new Map(EXERCISES.map((e) => [e.id, e]));
const COLOUR: Record<Exclude<CategoryId, 'warmup'>, Colour> = { breath: 'breath', tone: 'tone', pitch: 'pitch', range: 'pitch', agility: 'pitch', words: 'words' };

export const TRAIN_GROUPS: readonly TrainGroup[] = [
  ...WARM_GROUPS.map((g): TrainGroup => ({ id: g.id, side: 'warm', colour: 'warmup', items: g.items.map((id) => byId.get(id)!).filter(Boolean) })),
  ...EXERCISE_GROUPS.map((id): TrainGroup => ({ id, side: 'ex', colour: COLOUR[id], items: EXERCISES.filter((e) => e.category === id) })),
];
export const trainGroup = (id: string): TrainGroup | null => TRAIN_GROUPS.find((g) => g.id === id) ?? null;
export const groupsOn = (side: TrainSide): TrainGroup[] => TRAIN_GROUPS.filter((g) => g.side === side);
/** the group an exercise lives in (its Back goes there) */
export const groupOf = (id: string): TrainGroup | null => TRAIN_GROUPS.find((g) => g.items.some((e) => e.id === id)) ?? null;

/** Quiet: the ones in the quiet session, and any already marked quiet (Robert, 13 Dec) */
const IN_QUIET_SESSION = new Set<string>(ROUTINES.quiet.steps.map((s) => s.id));
export const isQuiet = (e: Pick<Exercise, 'id' | 'quiet'>): boolean => e.quiet || IN_QUIET_SESSION.has(e.id);

/** A group's rows in order: the ones the singer can do first (in the group's own order), harder ones below, by the level that opens them. */
export function inOrder<T>(items: readonly T[], opens: (x: T) => number | null, level: number): Array<{ item: T; opens: number | null; harder: boolean }> {
  const rows = items.map((item) => {
    const o = opens(item);
    return { item, opens: o, harder: o != null && o > level };
  });
  const can = rows.filter((r) => !r.harder);
  const later = rows.filter((r) => r.harder).sort((a, b) => (a.opens ?? 0) - (b.opens ?? 0));
  return [...can, ...later];
}
