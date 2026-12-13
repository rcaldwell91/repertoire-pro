# Today's session (draft; was "Coach me" until Build 15, when Robert kept "coach" for real people only)

Big build 8, Part 4. Decided by Robert, 7 Dec. One guided live session. Every number is a draft.

- **Where:** one button on Today. Then two taps: how much time today, and how the voice feels.
- **What picks the steps:** the app's own rules (`src/core/coach.ts`), from:
  - the program under way;
  - yesterday's check-in;
  - recent results;
  - the singer level.

  There is no AI call per take.
- **No program:** the rules in `docs/programs.md` still hold. Warm-up first, nothing locked, easier after a bad day, no big leaps or belting when eased.
- **After each take:** the exercise screen shows its score and the fix line as always. Then "Back to Today's session", and the next step adapts.
- **The AI:** Haiku, through the existing service and its daily limits. It is used only for:
  - a question typed between takes;
  - the short closing note.

  Without the AI, the session works the same, with no note.
- **Questions:** typed or tapped, and only between takes. Never while singing, and never by voice.
- **Stopping:** one tap ends it. Every take already sung stays saved, and nothing is lost.

## The rules

Written from the app's own rules by `scripts/coach-doc.mjs`, and checked to match by `src/core/coach.test.ts`.

<!-- rules -->

| What it sees | What it does next |
|---|---|
| Today's session started from Home | Asks two things: how much time today (10, 20 or 30 minutes), and how the voice feels (good, okay, tired, sore). |
| Any session | Starts with a warm-up: one in 10 minutes, two in 20 or 30. |
| A program under way | Today's program focus, in its order, at its levels. |
| No program | The singer's open exercises at their level, weakest recent scores first. |
| Yesterday's check-in was bad, or the throat was sore | Each focus one difficulty easier; no big leaps or belting. |
| The voice feels tired today | Quiet exercises only, one difficulty easier, gentle warm-ups. |
| The voice feels sore today | Gentle, quiet exercises only, 10 minutes at most, and an End button on every step. Never pushes through pain; never diagnoses. |
| A locked exercise or difficulty | Never in the session. |
| A take under 60% right | The same exercise one difficulty easier, or the same again; after two tries, the next exercise. |
| A take 60% to 84% right | The next exercise. |
| A take 85% right or more | One difficulty up if it is open; otherwise the next exercise. |
| A take too noisy or too short to score | Not scored and not counted; the same step is offered again. |
| A session of 20 or 30 minutes | One short lesson after the exercises, if an open one is not yet done. |
| A session of 20 or 30 minutes, and a song split into parts | Near the end, offers one line of it in Practice a part of a song, with that day's sound. |
| Time picked | Steps are added until the time is used; minutes are never counted as a win. |
| Stop tapped | Ends at once; every take already sung stays saved. |
| The end | Wins first (each exercise's best take today), then the check-in, then the streak. Finishing counts as the practice day. |
| Close to the next level: every take its check uses reached the pass mark today | Says so, and offers that level's check. |
| A question typed between takes | Canta answers it (the existing service, its daily limits). Never while singing; never by voice. |
| The end, Canta available | One short closing note from Canta, after the wins. Without Canta the session is the same, with no note. |

<!-- /rules -->

## The numbers (drafts)

- A take under **60%** right counts as a struggle; **85%** or more counts as done well.
- An exercise is tried at most **two** times while struggling.
- A sore throat: **10 minutes** at most.
- A lesson and a song line come only in sessions of **20 minutes** or more.
