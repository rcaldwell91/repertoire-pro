/* The app's switches, in one place (Robert, 8 Dec, Big build 10).
   LOCKS_ON: switched off. With it off, nothing is ever locked for anyone:
   every exercise, difficulty, lesson, program step and Coach me step is
   open, and each one shows its level as a plain label (e.g. "Beginner 2").
   Singer levels, level checks, placement and "Singer level" in Profile
   all still work. With it on, the lock rules of Big build 8 apply as built.
   To switch it on, build with VITE_LOCKS_ON=1 (the tests build both ways). */
type Env = { env?: Record<string, string | undefined> };
const env = (import.meta as unknown as Env).env ?? {};
export const LOCKS_ON: boolean = env.VITE_LOCKS_ON === '1';

/** The free tier's check into Intermediate 1: each take this share right (Robert, 8 Dec: 90 is a guess until measured; one setting). */
export const FREE_CHECK_PASS = 0.9;

