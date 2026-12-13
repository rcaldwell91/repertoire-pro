import type { Range } from './notemap';

/* Sign-up and set-up (Robert, 3 Dec), as data: the choices, the order, and
   the small rules behind them. No browser: tested in setup.test.ts.
   Every line of words here is a draft; Robert writes the final words at
   screen design. */

/** the three experience choices, with the old app's own scale
    (profiles.experience: 1 new, 2 some, 3 lots) */
export const EXPERIENCE = [
  { value: 1, name: 'Beginner', line: "You're new to singing, or only sing on your own." },
  { value: 2, name: 'Some experience', line: "You sing a lot, or you've had a few lessons." },
  { value: 3, name: 'Experienced', line: "You've trained, and you keep at it." },
] as const;
export type Experience = (typeof EXPERIENCE)[number]['value'];

/** the goals, four (Big build 9: the four-choices rule; draft words). The old
    app's nine (next.html, RPGoals) are merged into them, none lost; pick any. */
export const GOALS = [
  { id: 'high', name: 'Sing higher without it hurting' },
  { id: 'loud', name: 'Sing loud, or growl, without hurting' },
  { id: 'steady', name: 'Stay in tune, steady, with enough air' },
  { id: 'runs', name: 'Sing runs, riffs and vibrato' },
] as const;
export type GoalId = (typeof GOALS)[number]['id'];

/** the nine goals people picked before Big build 9 (and the account still holds), each now one of the four */
export const OLD_GOALS: Readonly<Record<string, GoalId>> = {
  high: 'high', whistle: 'high',
  belt: 'loud', scream: 'loud',
  flat: 'steady', steady: 'steady', air: 'steady',
  runs: 'runs', vibrato: 'runs',
};

/** what a kept list of goals means now: an old goal as the one it was merged into, a new one as itself, none twice, anything unknown dropped */
export function goalIds(kept: readonly string[] | undefined): GoalId[] {
  const out: GoalId[] = [];
  for (const g of kept ?? []) {
    const now = OLD_GOALS[g] ?? GOALS.find((x) => x.id === g)?.id;
    if (now && !out.includes(now)) out.push(now);
  }
  return out;
}

/** the usual voice types and the notes each usually sings (MIDI: C4 = 60) */
export const VOICES = [
  { id: 'bass', name: 'Bass', lo: 40, hi: 64 },          // E2-E4
  { id: 'baritone', name: 'Baritone', lo: 45, hi: 69 },  // A2-A4
  { id: 'tenor', name: 'Tenor', lo: 48, hi: 72 },        // C3-C5
  { id: 'alto', name: 'Alto', lo: 53, hi: 77 },          // F3-F5
  { id: 'mezzo', name: 'Mezzo-soprano', lo: 57, hi: 81 }, // A3-A5
  { id: 'soprano', name: 'Soprano', lo: 60, hi: 84 },    // C4-C6
] as const;
export type Voice = (typeof VOICES)[number]['id'];

/** The voice type a found range suggests: the one whose usual notes the
    range covers most of; on a tie, the one whose middle is nearest. Only a
    suggestion: the singer can change it. */
export function suggestVoice(r: Range): Voice {
  const mid = (r.lo + r.hi) / 2;
  let best: (typeof VOICES)[number] = VOICES[0];
  let bestCover = -1;
  let bestGap = Infinity;
  for (const v of VOICES) {
    const cover = Math.max(0, Math.min(r.hi, v.hi) - Math.max(r.lo, v.lo));
    const gap = Math.abs(mid - (v.lo + v.hi) / 2);
    if (cover > bestCover || (cover === bestCover && gap < bestGap)) {
      best = v;
      bestCover = cover;
      bestGap = gap;
    }
  }
  return best.id;
}

export const OFTEN = [
  { id: 'daily', name: 'Every day' },
  { id: 'most', name: 'Most days' },
  { id: 'few', name: 'A few times a week' },
  { id: 'weekly', name: 'Once a week' },
] as const;
export type Often = (typeof OFTEN)[number]['id'];

/** What the singer told the set-up. Every part can be skipped and changed
    later; nothing is required. */
export interface SetUp {
  readonly goals?: readonly string[];
  readonly voice?: Voice;
  /** YYYY-MM-DD */
  readonly birthday?: string;
  readonly often?: Often;
  /** HH:MM, at most two */
  readonly reminders?: readonly string[];
  /** when and where, in their own words */
  readonly when?: string;
  readonly where?: string;
  /** questions they chose to skip (so the walkthrough moves past them) */
  readonly skipped?: readonly Question[];
  /** they finished or closed the questions */
  readonly done?: boolean;
}

export const QUESTIONS = ['goals', 'voice', 'birthday', 'often', 'reminders', 'when', 'where'] as const;
export type Question = (typeof QUESTIONS)[number];

function answered(s: SetUp, q: Question): boolean {
  switch (q) {
    case 'goals':
      return !!s.goals?.length;
    case 'reminders':
      return !!s.reminders?.length;
    default:
      return !!s[q];
  }
}

/** The walkthrough: the next box to fill, or null when none is left. */
export function nextQuestion(s: SetUp): Question | null {
  return QUESTIONS.find((q) => !answered(s, q) && !s.skipped?.includes(q)) ?? null;
}

/** The experience answer a new account really gave. The database fills 2 ("Some experience") for every new
    account, so until the person answers it in the welcome steps (the account's "exp_open" mark, set at sign-up,
    cleared by the answer) it counts as not answered: otherwise the question is never asked (Big build 11). */
export function experienceGiven(stored: number | null | undefined, open: boolean): 1 | 2 | 3 | null {
  if (open) return null;
  return stored === 1 || stored === 2 || stored === 3 ? stored : null;
}

/* The start (Robert, 13 Dec, Build 15, Part 4). Right after the range, the same flow carries on to the set-up, with
   no trip back to Home: goals; experience, with the placement test; how often and reminders. Then a short tour,
   then the normal Home. */
export const START_STEPS = ['goals', 'experience', 'often'] as const;
export type StartStep = (typeof START_STEPS)[number];
/** what this phone keeps of the start: the step it is at, and whether it was finished */
export interface Started {
  readonly step?: StartStep;
  readonly done?: boolean;
  /** the experience picked while signed out (an account keeps its own) */
  readonly exp?: Experience;
}
/** Where the start stands: the step to show, or null when it is finished or was never theirs to do (someone who
    already answered the set-up, or already practiced, is not sent through it). `experience` is the account's
    answer (null: not given yet; undefined: not known, the account could not be asked); signed out, the phone's own. */
export function startStep(k: Started, signedIn: boolean, experience: number | null | undefined, setUpDone: boolean, practiced: boolean): StartStep | null {
  if (k.done) return null;
  if (k.step) return k.step;
  /* an account that was never asked its experience is asked, whatever else it did */
  if (signedIn && experience === null) return setUpDone ? 'experience' : 'goals';
  if (setUpDone || practiced) return null;
  return 'goals';
}
/** the step after this one, or null after the last */
export function nextStartStep(s: StartStep): StartStep | null {
  return START_STEPS[START_STEPS.indexOf(s) + 1] ?? null;
}

/** Where "Next" goes after the range check: on to the start's questions while they are not finished, otherwise
    Train. Never on to the next exercise in Range, which for a new singer is Level 12. */
export function afterRangeRoute(start: StartStep | null): '/home/start' | '/train' {
  return start ? '/home/start' : '/train';
}

/** Sign-up's boxes, checked where they are typed (standard 21). */
export interface SignUpForm {
  readonly name: string;
  readonly username: string;
  readonly email: string;
  readonly password: string;
}
/* no phone number (Robert, 10 Dec, Build 13): sign-up and set-up never ask for one; a number already saved is left alone */
export type SignUpProblem = 'name' | 'username' | 'email' | 'password';

/** A new name and username, signed in (Robert, 11 Dec): the same checks as at sign-up. */
export function namesProblem(f: Pick<SignUpForm, 'name' | 'username'>): 'name' | 'username' | null {
  if (!f.name.trim()) return 'name';
  if (!/^[a-z0-9_.]{3,24}$/i.test(f.username.trim())) return 'username';
  return null;
}

export function signUpProblem(f: SignUpForm): SignUpProblem | null {
  if (!f.name.trim()) return 'name';
  if (!/^[a-z0-9_.]{3,24}$/i.test(f.username.trim())) return 'username';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return 'email';
  if (f.password.length < 8) return 'password';
  return null;
}
