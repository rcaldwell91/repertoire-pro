# Report, 3 Dec 2026, commit 8b3057a

The big build, Parts 1 to 10.

## Short version

- **Built and checked:**
  - sign-up and set-up;
  - take downloads;
  - the delete-my-account screen;
  - exercise take drafts;
  - effects on any take;
  - exercise versions on results;
  - the wireless note;
  - plainer mic messages;
  - the streak;
  - Practise a part of a song (slower, other key, your lyrics);
  - the Team screen;
  - a daily song-split limit (left off).
- **Held: every database change.** The database tool asked for your yes twice today and no answer came, so I didn't apply anything and didn't work around it. That holds four things:
  - the security fixes (Part 1);
  - the clean-up function for test results;
  - the account-delete function;
  - roles.

  Each is written and waiting. Apply them in one go and those parts work.
- **The security holes are real and still open.** Until the Part 1 script is in, a coach can still link to someone without their yes. I proved it on the test accounts only.
- **Done in the database with your 3 Dec yes:** I deleted 842 old test results from the test singer. I counted them, did a dry run, deleted, and read back 0.
- **One mistake of mine:** a new check made one real account (`nobody@example.invalid`). I deleted it and read back 0. Details under Mistakes.

**Checks:** every check suite of the new app passes, except the security check, which fails as it should until the held fixes go in (details at the end). Today's 31 new broken builds were all caught (3 more in the separator, all caught). I didn't rerun the older 435 today.

**Live:** merged to main and checked: the live site's files match this build (see the last line of the checks table).

## What works

Each part below says what works now in its own "What works now". In one line each:
- sign-up (Part 4);
- set-up and its walkthrough (Part 4);
- downloads (Part 5);
- the delete screen (Part 5; deleting itself held);
- exercise drafts, effects on any take, exercise versions, the wireless note and mic messages (Part 6);
- the streak (Part 7);
- Practise a part (Part 8);
- the Team screen (Part 9; roles held);
- the daily split limit, built and off (Part 2).

## What was measured

Each part's "What was measured". The headlines:
- every security hole proven open on test accounts (Part 1);
- 842 test results counted, deleted, read back 0 (Part 3);
- slowing and key change on a real voice, to within 4 cents (Part 8);
- email confirmation measured as off (Part 2).

## Not tried on a real phone

None of today's work has been tried on a real phone:
- above all, how long a part takes to make in Practise a part;
- downloads on iPhone;
- the wireless note with real Bluetooth headphones;
- sign-up end to end with a real email.

## Your taps

Each part's "Taps you can do". Start with:
- Sing, then Practise a part;
- Profile, then Account, then Make an account (with a spare email);
- Library, then Your takes, then … on a take.

---

## Held: waiting on your yes (nothing below is applied)

| What | Where it is written | What it unlocks |
|---|---|---|
| Security fixes | web/scripts/db/2026-12-03-security.sql | Part 1: no link without a yes; lookups by sign-in email; each person changes only their parts; signed-out sees nothing |
| Test-results clean-up | web/scripts/db/2026-12-02-test-results-cleanup.sql | Part 3: checks remove their own results (they already call it) |
| Delete my account | web/scripts/db/2026-12-03-delete-account.sql | Part 5: the Delete button starts working |
| Roles | web/scripts/db/2026-12-03-roles.sql | Part 9: owner, content designer, admin powers, the log (makes your account owner) |
| Dry run of account delete on the test outsider | — | The database asked for a yes; none came |

Tap to apply them (one message to a Code chat):
```
Apply these four database scripts in order, on the live project, then run tests/security.test.mjs and tests/account.test.mjs with RP_ONLINE=1 and report: web/scripts/db/2026-12-03-security.sql, 2026-12-02-test-results-cleanup.sql, 2026-12-03-delete-account.sql, 2026-12-03-roles.sql
```

---

## Part 1. Close the security holes: HELD

**What works now**
- Nothing has changed in the database yet.
- A check now proves each hole, using the three test accounts only.

**What was measured** (before the fix; 10 of 11 checks fail, which proves the holes are open)
- **Linking without a yes.** The outsider test account made itself a coach and linked to the test singer without the singer's yes. It then saw the singer's profile and results. Adding a link directly was also let in.
- **Lookup by the editable email.** The singer changed the email on their profile to a made-up one. A coach's lookup by that made-up email then found the singer.
- **Changing other people's parts of shared rows.** Each of these was accepted:
  - a message's recipient changed its text and its sender;
  - a singer changed an assignment's title and coach;
  - a coach changed a request's note and singer;
  - a coach moved a link to another singer.
- **Signed out.** A signed-out visitor could ask who is linked, and could read the results, takes, messages, links, assignments, requests and exercises tables. Those tables answered without error; their rules may still return no rows. *Not proven* whether any rows came back.

**The fix (written, held)**
- A coach can only send a request; the singer says yes in the app.
- The old app's "Add a student by email" now explains instead. It is frozen, so it can't say "request sent".
- Lookups use the account's sign-in email.
- Each person may change only their own columns:
  - read-receipts on messages;
  - "done" on assignments;
  - their own profile fields;
  - a coach's level notes.
- Signed-out visitors get nothing.

**Not done:** the check of the old app's coach screens for a properly linked test coach and singer. It only matters once the fix is in.

**Leaked-password protection:** your plan (Pro) allows it. In the Supabase dashboard, go to Authentication, then Sign In / Providers, then Email, then turn on "Prevent use of leaked passwords".

**Decisions**
- The old app's "Add a student by email" will show an error after the fix. Keep that, or hide the button? Hiding it would mean editing the frozen file.

**Draft words**
- "Students now join you themselves: give them your pairing code, or ask them to send you a request."
- "Request sent. If that email has an account, they will see it in the app. Nothing is shared until they say yes."

**Where to accept an invite** in the new app: there is no screen for it yet (the Coach tab is empty). Proposal: a "Coach requests" card on Home. Keep or drop.

---

## Part 2. Bots

**What works now**
- **A per-person daily limit on song splits,** as a setting left off. Robert sets it on Modal; 0 means no limit, which is how it ships.
- When a limit is set and reached, Learn a song will say "You've split today's songs. Try again tomorrow." instead of "busy".
- The separator counts songs per person per day and for everyone. Its 10-minute sweep flags a spike over a second setting, also off.

**What was measured**
- **Email confirmation is off today.** The newest test account was confirmed 0.05 seconds after it was made, with no email sent.
- **Your plan is Pro.**
- **Separator checks:**
  - the separator's own checks pass (31 here);
  - all 21 broken rules were caught, including the 3 new ones;
  - the worker checks can't run on this machine because a library is missing. They fail the same way without today's change. *Not proven* either way.

**Blocked: each needs a step only you can take**
1. **Email confirmation before the account works.**
   - Supabase's built-in email sends only to your own team's addresses.
   - So switching it on now would block every real sign-up.
   - It first needs an email-sending account (your own).
   - Then: Authentication, then Emails, then SMTP Settings; then Authentication, then Sign In / Providers, then Email, then "Confirm email".
   - The new sign-up already says "Open the link in your email to finish." when confirmation is on.
2. **Rate limits for sign-up and sign-in:** Authentication, then Rate Limits.
   - Today's defaults (Supabase docs): sign-in 1,800 an hour per address, in bursts of 30; one sign-up confirmation a minute; verification 360 an hour.
   - Proposal: sign-in down to 60 an hour per address.
3. **A bot check at sign-up** needs an hCaptcha or Cloudflare Turnstile account (free tiers exist; the account is yours).
   - Then: Authentication, then Bot and Abuse Protection, then "Enable CAPTCHA protection".
   - Paste the secret key there, and give me the site key for the app.

**Proposed daily limit: 10 songs per person per day.**
- One song costs $0.018 to $0.032 on the A10 (the separator's own measurements, 4 Oct).
- At 10 a day, one account's worst case is about $0.32 a day, or about $10 a month if it hit the limit every day.
- A person learning songs rarely splits more than a few a day.

**Spike alerts (proposal; not built):**
- **Built:** the sweep already writes a "spike" line in Modal's log.
- **The free way to tell you:** a daily scheduled GitHub job reads the sign-up and split counts and opens a GitHub issue when they jump. GitHub emails you about it.
- **What it needs:**
  - a read-only key you add to GitHub's secrets;
  - one small database function (which would be held like the others).

**Not deployed:** the separator change is in the code but not sent to Modal. Live splitting is unchanged.

**Draft words**
- "You've split today's songs. Try again tomorrow."

---

## Part 3. Test data: DONE (the clean-up function is held)

**What was done**
- **Counted** (by exercise and month): 842 results on the test singer, the same as 2 Dec. The test coach and outsider had none. The table is in REPORTS/2026-12-03-build/test-results-count.md.
- **Dry run:** predicted 842, rolled back, then read back 842.
- **Real delete:** deleted 842, read back 0 on all three test accounts.
- **Checks wired:** the two checks that save results now call the clean-up at the end. Until its function is in, they print plainly that this run's results stay.

---

## Part 4. Sign-up and set-up in the new app

**What works now**
- **Account has "Make an account".** It asks for name, username, email, phone and password. Each box is checked where it is typed.
- **Then Welcome, in this order:**
  1. "Find my range" (the range test).
  2. "How much singing have you done?" with three choices, each with a plain line. This saves to the same place the old app keeps experience.
  3. "Go to Train".
- **Home shows the next step:**
  - "Finish setting up" until those are done;
  - after the first exercise, a "A few questions" card, once, with "Not now".
- **"Your set-up" in Profile.** Every question can be skipped there and changed later:
  - goals: the old app's 9, pick any;
  - voice type: suggested from your range, changeable;
  - birthday;
  - how often;
  - two reminder times;
  - when;
  - where.
- **Walkthrough:** a ring shows the next box to fill. "Tips: on/off" in Profile.
- **The song library belongs to whoever is signed in.**
  - A song added while signed in is theirs alone on that phone.
  - Songs added before today have no owner, so they still show for anyone, and nothing was moved.

**What was measured**
- Browser check: 22 pass. The sign-in service was cut off and the cut proved first.
- 6 of 6 broken builds caught.
- Unit checks for the choices, the order, the voice suggestion and the walkthrough.

**Not tried on a real phone:** all of it.

**Not built**
- **Google sign-in** needs a Google Cloud OAuth client (yours).
- **Apple sign-in** needs an Apple Developer account ($99 a year).
- **A unique username** needs a database rule (held).
- **The phone number isn't verified,** because a text service costs money.
- **Reminders aren't sent** (see Part 10). The screen says so.

**Song files online, the cost**
- All of Me (4:30) is 5.8 MB as picked, plus 21.6 MB for its voice and music, plus 2.4 MB for the first 30 seconds: about 30 MB a song.
- 20 songs a person is about 0.6 GB.
- Pro includes 100 GB, then $0.021 per GB a month (Supabase docs): about $0.013 a person a month beyond that.
- Downloading them again to a new phone uses about 0.6 GB of the 250 GB included, then $0.09 per GB.

**Copyright (flag)**
- Storing people's song files online means we host copies of commercial recordings.
- Even private to them, that needs a takedown process and terms. Ask a lawyer before doing it.
- Files stay on the phone, as now.

**Decisions**
- Voice-type ranges are textbook ones (Bass E2 to E4 up to Soprano C4 to C6). Keep or change.

**Draft words**
- Welcome, First, find your range. About a minute., Find my range, How much singing have you done?, Beginner, You're new to singing, or only sing on your own., Some experience, You sing a lot, or you've had a few lessons., Experienced, You've trained, and you keep at it., You're set. Try your first exercise., Go to Train, Couldn't save that to your account. Try again.
- New here?, Make an account, I have an account, Your name, Username, Phone, Password (8 or more characters), Making your account…, Open the link in your email to finish., That email has an account. Sign in., Couldn't make the account. Check each box., Type your name., 3 to 24 letters, numbers, dots or underscores., Type a whole email address., Type your phone number., Use 8 or more characters.
- Your set-up, Skip, What do you want to work on?, Your voice type, Your range suggests {voice}., suggested, Birthday, How often will you practise?, Every day, Most days, A few times a week, Once a week, Reminder times, First reminder, Second reminder, Reminders aren't sent yet., When will you practise?, After work, Where will you practise?, In the car, Done, Saved., Saved on this phone., A few questions, Your goals and practice times. Skip any., Answer them, Not now, Finish setting up, Tips: on, Tips: off.

**Taps you can do**
- Profile, then Account, then "Make an account" (use a spare email of yours).
- Then the range test, then pick a level, then Go to Train.
- Do one exercise, then Home, then "Answer them".

---

## Part 5. Account

**What works now**
- **Download in Library.** Each take's menu (the … button) has "Download". It saves the recording exactly as kept, byte for byte, named by its name and the day.
- **Delete my account.** It is in Account, away from Sign out. The screen:
  - lists what goes (account and profile, recordings online with the count, results with the count, coaches/students/messages, songs and settings on this phone);
  - offers "Download my takes" first;
  - asks "Delete everything? This can't be undone." with "Keep my account" and "Yes, delete it".
- **The delete order:** the server counts what goes, then the recordings go, then the account (every row with it), then this phone's copies.
- **Held:** while the server function is held, the screen says "Deleting accounts isn't switched on yet." and the button can't be tapped. I checked this signed in as the test outsider.

**What was measured**
- 11 checks pass, the online part as the test outsider.
- 6 of 6 broken builds caught, counting the 2 for Team.

**Held:** the dry run on the test outsider (the database asked for a yes).

**Not tried on a real phone:** downloads on iPhone. Safari may open the file rather than save it.

**Draft words**
- Delete my account, This deletes, for good:, Your account and profile, Your {n} recordings saved online, Your {n} exercise results, Your coaches, students and messages, Your songs and settings on this phone, Want your takes? Download them first., Download my takes, Delete everything? This can't be undone., Keep my account, Yes, delete it, Deleting…, Your account is deleted., Deleting accounts isn't switched on yet., Can't reach your account. Try again soon., Some recordings didn't delete. Try again.
- Download, Couldn't download that take. Try again.

**Taps you can do:** Library, then Your takes, then a folder, then …, then Download.

---

## Part 6. Takes and exercises

**What works now**
1. **Exercise take drafts.**
   - An exercise take not saved stays on the phone.
   - Next time the exercise opens: "Your last take here wasn't saved." with Save take or "Throw it away".
   - **A crash mid-take is not protected.** The take exists only inside the sound engine until the singing stops. Keeping it while singing would mean a second reader on the live mic and writing to the phone while singing. That touches the sound set-up and can't be proved safe for timing without a real phone.
2. **Effects on any take.**
   - Song and exercise takes have "Hear with effects" in Library's menu. Free sing's were already heard through them.
   - The take is never changed.
   - A song's take is heard alone in this mode: the engine's effects would otherwise go on the music too.
3. **Every result records the exercise's version.**
   - It is an 8-character fingerprint of the exercise as listed (its notes, levels and scoring; not its words), so any change makes a new version by itself.
   - Practise a line carries "line-1".
   - It sits in the results' existing details box, so no database change was needed.
4. **Wireless headphones.** When the phone names Bluetooth headphones, a note shows on exercises, Free sing and Sound check: "Wireless headphones add delay. Wired ones are better." How the mic is picked is unchanged. It is **not on Learn a song**, which stays as it is.
5. **Blocked or cut-off mic.**
   - The app already notices when another app takes the mic (the mic muted or ended).
   - The words now say how to fix it:
     - blocked: "Mic blocked. Allow it in Chrome's site settings." (was "No microphone. The song still plays.");
     - taken: "Another app has the mic. Close it. Tap Start to try again.";
     - failed: "The mic didn't start. Reload the app."
   - **These lines are shared with Learn a song,** so its mic line changed too. Keep or drop.

**What was measured**
- Exercise check, the 7 new checks: draft kept, saved, thrown away, version on the result, effects on an exercise take, wireless note shown only when named, no page errors. All pass.
- 6 of 6 broken builds caught.

**Not tried on a real phone:** the wireless note with real Bluetooth headphones (the check fakes the phone's device list).

**Draft words**
- Your last take here wasn't saved., Throw it away, Take saved., Take thrown away., Hear with effects, Wireless headphones add delay. Wired ones are better., Mic blocked. Allow it in Chrome's site settings., Another app has the mic. Close it., The mic didn't start. Reload the app.

**Taps you can do**
- Sing an exercise, close it without saving, then open it again.
- Library, then Exercises, then …, then Hear with effects.

---

## Part 7. Streak

**What works now**
- Home shows "N days of practice" and "Missed a day? That counts as rest."
- Days count from this phone's exercise results and kept takes, using the phone's own days. Today never counts as missed while it is still today.
- One missed day keeps the streak. Two in a row end it quietly: the next practice is day 1, and nothing says it was lost.
- No minutes, no badges. Nothing shows at 0.

**What was measured**
- 6 unit checks and 3 browser checks.
- 3 of 3 broken builds caught: a rest day ending it, two missed not ending it, a zero showing.

**Decision**
- It counts this phone only. A second phone has its own.
- Counting from the account instead needs reading results online. Keep or change.

**Draft words**
- 1 day of practice, {n} days of practice, Missed a day? That counts as rest.

---

## Part 8. Practise a part of a song (new screen; Learn a song unchanged)

**Where:** Sing, then "Practise a part", then a split song.

**What works now**
1. **Loop a part.**
   - The first part is Learn a song's "Repeat this part" (ten seconds).
   - Start and End sliders, in half seconds.
   - "Start here" and "End here" while the whole song plays.
   - A bar under the note map shows the part and where you are.
   - Loops until Stop.
2. **Slower without the pitch changing:** 100, 90, 80, 70, 60 or 50%. The part is made at that speed on the phone, then played normally.
3. **Change key:** up to 6 half steps up or down, shown as "2 up", "Original key" and so on. The note map moves with it.
4. **Your lyrics.**
   - Type or paste them in "Your lyrics". They are saved as typed, marked as yours, and say "Lyrics typed by you."
   - Nothing is fetched from the internet (checked).
   - They show on the same screen while it plays, but not line by line in time with the song: the app doesn't know where each line falls.
5. **"Sing the whole song":** start to finish, at its own speed and key.

**Reused from Learn a song:** the split voice and music and their level, the Voice and Music sliders, the note map with the singer's line, "Repeat this part" (the first part), and the player's loop (as Practise a line uses it).

**What was measured** (on a real voice: the separator's voice output for one song, 12 seconds; read by a separate pitch reader)

| Speed and key | Pitch moved (wanted) | Length |
|---|---|---|
| 75%, same key | +1 cent (0) | exact |
| 50%, same key | −2 cents (0) | exact |
| Same speed, 2 up | +196 cents (+200) | same |
| Same speed, 3 down | −299 cents (−300) | same |
| 80%, 4 up | +401 cents (+400) | exact |

- Buzz from the joins: under 2% of readings.
- Time to make 12 s of one part on this machine: 0.4 to 1.1 s. A part is two files (voice and music).
- **My first try buzzed.** It used 40 ms windows and a 10 ms search. The measuring caught it, and 100 ms windows with a 15 ms search fixed it.
- **Browser check:** 9 pass:
  - the door;
  - the first part;
  - the loop, checked at 30 to 40 s;
  - half speed makes a 20 s part played at normal rate;
  - 2 up keeps 10 s;
  - the whole song runs start to finish with no loop;
  - lyrics are kept and marked as yours;
  - no outside fetch.
- 7 of 7 broken builds caught, 3 of them on the real voice.

**Limits**
- A slowed or re-keyed part plays in mono.
- There is no mic on this screen: nothing is recorded or scored.

**Not tried on a real phone:** how long making a part takes there.

**Decisions**
- Lyrics timed to the song would need you to tap each line as it comes, once. Keep it as it is or add that.
- Key and speed for the whole song: today they apply to the part only.

**Draft words**
- Practise a part, Loop one part, slower or in your key., Split a song in Learn a song first., Split this song in Learn a song first., The part: {from} to {to}, Start, End, Start here, End here, Speed, {n}%, Key, Original key, {n} up, {n} down, Key up, Key down, Play the part, Stop, Sing the whole song, Getting the part ready… {n}%, Couldn't get the part ready. Try again., Your lyrics, Type or paste the words, Lyrics typed by you.

**Taps you can do:** Sing, then Practise a part, then a song. Pick 70%, then Play the part. Then 2 up, then Play.

---

## Part 9. Roles: written, HELD

**The server side** (web/scripts/db/2026-12-03-roles.sql)
- **Roles:**
  - owner (your account);
  - content designer;
  - admin.
- **Admin powers,** each switched on by the owner one by one:
  - help users: look up one person's profile basics;
  - remove users: stop them signing in, data kept; can let them back in;
  - close accounts: delete;
  - bring on or let go a helper. A new helper starts with no powers.
- **Every admin action is logged:** who, when, what, to whom.
- **Prices and getting paid can never be powers.** Any other power name is refused.
- **The owner can't be stopped, closed or removed.**
- **Nobody reads the role tables directly,** only through functions that check who is asking.

**The app**
- Profile shows "Team" only when the server says owner or admin.
- The owner sees the team, a switch per power, and the log.
- An admin sees only the tools for powers that are on.
- "Close their account" asks first.

**What was measured**
- With no role (signed out, and signed in as the test outsider): no Team entry, and the screen offers nothing.
- 2 of 2 broken builds caught.
- Not tried with real roles (held).

**Decisions:** these readings are mine; tell me if any are wrong.
- "remove users" means stop signing in;
- "close accounts" means delete;
- "help users" means look up profile basics;
- a "helper" is an admin.

**Draft words**
- Team, Nothing here for your account., Owner, Content designer, Admin, Help users, Remove users, Close accounts, Bring on or let go a helper, Let go, Their account's email, Bring on as a helper, Make content designer, Look up to help, Stop them signing in, Close their account, Delete their account? This can't be undone., Keep it, Yes, close it, Done. It is in the log., Looked up. It is in the log., Can't reach the server. Try again soon., Log, No name.

---

## Part 10. Reminders: researched; possible and free; not built (blocked)

**What I found**
- **Android Chrome:** reminders at chosen times need web push. A scheduled server job sends them, and the app's service worker shows them.
  - Free here: Supabase Pro includes scheduled jobs and 2 million server-function calls a month, and the signing keys cost nothing.
- **iPhone:** web push works only once the app is added to the Home Screen, on iOS 16.4 or later. Not in a Safari tab.
- **Without a server:**
  - Chrome's "Notification Triggers" (scheduled reminders with no server) shows only past trials. *Not proven* it ships today.
  - Background sync runs when the phone decides, not at chosen times.

**Why it isn't built**
- It needs a database table for each phone's push address (held).
- It needs a deployed server function with a secret key: a change to a live service.
- At most once a day at the singer's chosen time fits this design.

**Sources**
- [WebKit: Web Push for Web Apps on iOS and iPadOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados)
- [Chrome: Notification Triggers API](https://developer.chrome.com/docs/web-platform/notification-triggers)
- [Supabase: Scheduling Edge Functions](https://supabase.com/docs/guides/functions/schedule-functions)

---

## Other bugs noticed (not fixed)

1. **On a shared phone, one person's results count toward the other's streak.** The phone's kept results (and so the streak) aren't per person.
2. **Take drafts aren't per person either.** Another account on the same phone would see a draft.
3. **A hidden trap for new screens.** The song-parts helper hands back a new object on every screen update. It made my first Practise a part timer never fire (fixed there); any screen that waits on it would hit the same.
4. **The old app's "Add a student by email"** will show an error once the security fix is in (it is frozen).
5. **A leftover message between test accounts** (its sender was changed while proving the hole) can't be removed until the security script runs. The script removes it.
6. **The separator's worker checks can't run on this machine** (a missing library). This is old; not new today.
7. **The checks folder isn't linted.** The linter covers only the app's own code. An unused lint note remains in the exercise screen.

## Mistakes (logged)

- **Mine: a check that wasn't offline.**
  - The new sign-up check assumed its browser was offline. It wasn't, and it made one real account, `nobody@example.invalid`, at 19:14 UTC.
  - I found it because the screen said "That email has an account" on a rerun.
  - Deleted: dry run 1, deleted 1, read back 0.
  - The check now cuts off the sign-in service itself and proves the cut first. Since 19:00 there are 0 accounts from checks.
  - Rule: a check that must not touch a live service blocks it and proves the block.
- **Mine: four checks that could never fail.** They treated a timed-out wait as a pass. The broken-build run caught it, and I fixed them.
- **Mine: a card that moved Start under a finger.** The exercise draft card sat above Start and arrived a moment late, so a tap meant for Start could land on the card. That breaks our rule that nothing moves under a finger. The full exercise suite caught it twice; each check alone passed. It now sits under Start.
- **Mine: a measure biased by filtering only one side.** My first pitch measure for Practise a part filtered the after-readings and not the before-readings. I caught it before trusting it.

## All checks

| Check | Result |
|---|---|
| Quick checks (types, lint, 461 unit checks) | Pass (1 old lint note). The report-format check passes once this report is in the log. |
| Main browser | 15 of 15 |
| Android | 28 of 28 |
| Library | 7 of 7 |
| Note map | 14 of 14 |
| Learn a song | 19 of 19 |
| Takes | 21 of 21 |
| Volume | 13 of 13 |
| Loudness | 16 of 16 |
| Sign-up, set-up, streak (new) | 22 of 22 |
| Account, downloads, Team (new) | 11 of 11 |
| Practise a part (new) | 9 of 9 |
| Practise a part on a real voice (new) | 6 of 6 |
| Exercises | 95 of 95, on the second run. The first two full runs stopped at the draft card bug, now fixed. |
| Free sing | 22 of 22, on the second run. The first stopped once in the effects check: *not proven* why. |
| Practise a line | 29 of 29 |
| Your takes | 17 of 17, after updating the menus it expects (Download, Hear with effects) |
| Security (new) | Fails, as it must until the Part 1 fixes are applied. It proves the holes. |
| Separator | 31 of 31 here. Its worker checks can't run on this machine. |
| Old app | 187 of 187 |
| Live site | 29 files, 0 differ from this build (22:24 UTC) |
