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

/** Build 16, Part 7: Pause, Stop working together, and editing or deleting your own message need four small additions
    to the database (web/scripts/db/2026-12-14-coach-student.sql). Its dry run waited on Robert's tap, so it is not
    applied yet; until it is, those screens are a labelled preview that changes nothing. Switch on once it is applied. */
export const COACH_LINK_TOOLS_LIVE = false;
