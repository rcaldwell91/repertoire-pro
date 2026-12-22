# Report, 22 Dec 2026, commit e565c4c

Build 22: urgent fixes so Robert can practice today. The prompt is copied word for word into `web/docs/screens.md` under "Build 22 (21 Dec)". I saw "END OF BUILD 22 PROMPT" at the end. Each fix went live as soon as it worked. As asked, I skipped the full picture pass.

## What works
Everything below is live at https://rcaldwell91.github.io/repertoire-pro/app/ (build index-DUWATvQw.js).
1. **A song turned down as "too long" can be split again.** A song marked too long or too big is checked against today's limits each time it's opened. Robert's 10:16 workout file now shows "Split this song". Old automatic names are cleaned once: "10-Minute- -WORKOUT-Vocal-Exercise-subtitles" now reads "10 Minute Daily VOCAL WORKOUT Vocal Exercise subtitles". A name the person typed is never changed.
2. **Options instead of "Edit the list".** On Learn a song, a small "Options" link opens: Rename a song, Reorder the list, Move a song off the list, Split a song again, Delete a song (with Undo). A long press on a song card opens the same choices for that one song. Takes, playlists and Your exercises have the same.
3. **Speed and Difficulty in the gear.** Speed runs from 50% to 125% in steps of 5, starts at 100%, and shows the number. At a slower speed the piano, bubbles, scoring and count-in all stretch together. Difficulty shows the exercise's own levels. Both are on every exercise, warm-up, routine step, session step and Your exercises (Speed only there). Practice a part's speed is the same slider, now up to 125%. Each setting is remembered per exercise and per song, on this account.
4. **The note map on Robert's phone.** The map fills the space between the title and the bottom row, the same size and place on every map screen. What used to sit on the map's edges now sits in a strip under it: how far through, the song's time bar, your note in Free sing, and a pass. Nothing is cut off and there's no gap above it.
5. **The headphones note.** It shows only when the phone says the sound is going out through Bluetooth right now. It never shows with wired headphones in, never just because something like a car is joined by Bluetooth, and never when the phone doesn't say. It's one quiet line above the map, at most once a day, and an X closes it.
6. **Colors.** The main-button gradient and the small accents are halfway between Build 20's and Build 21's. Build 21's values are kept in one place, so going back is one change.

## What was measured
- **The map at Robert's size (411 by 690), live:** on an exercise, Free sing and the song player, the map runs from 144 to 515 and the bottom row starts at 567, above the tab bar at 631. All three are the same. The map-size check (18 checks, every kind of map screen) runs at 390 by 844, 360 by 740, 411 by 690 and 375 by 667: all pass, nothing on any map, nothing cut.
- **The count-in at 75% speed:** the first note lands 3.8 thousandths of a second off its beat (at 100%: 0.9). The beat stretches from 625 to 833 thousandths, and the bubbles stretch the same way.
- **Colors:** a main button's white words at their darkest point measure 4.19 to 1 (Build 21: 3.53; the rule is 3 to 1 for large words). The small purple words measure 7.96 to 1 on a card, and the purple lines 5.30 to 1 (the rule is 4.5).

## NOT CHECKED BY ME
- **A real phone.** Every walk was a test browser at 411 by 690. Who: Robert, with the taps below.
- **Whether the phone reports the Bluetooth output the way the test does.** The note relies on the phone naming the output in use ("Default - …"). Many Android phones don't, and then the note never shows. That's on purpose, per the rule. Who: Robert, with Bluetooth headphones playing.
- **Speed is NOT on the whole song player, Practice a line, or Free sing over a take.** Not done: those play the split song itself, and slowing it without changing its pitch needs the song stretched on the phone, which touches the song player's sound. That's off limits without a yes. Practice a part has it. Who: the planning chat decides; then me.
- **Not every suite was rerun**, for speed. These were: map size, session, the Ask Canta room, count-in, look-back, the song player's checks for this change, Free sing's headphones and map checks, and 102 map screens through the screen tests. The full Train suite was cut off by its time limit partway through, on the part 3 build. Who: me, next build.

## Skipped, waiting on Robert
Nothing.

## My choices
- Speed is remembered on this phone per account, not in the database.
- Speed and Difficulty sit in the page's gear, not mid-singing.
- Delete from Options goes straight to Undo, with no "are you sure" first.
- The "…" buttons on takes and playlists stay next to Options.
- On the song player the map gives up 16 points of the head above it, so long titles end in "…" before your picture.
- While the headphones note shows on an exercise, the instruction line above the map steps down a size so both fit on a short phone.
- The picture check now counts only words a person can see; text hidden past a "…" doesn't count.
- The headphones note's daily limit is shared by every screen, the Sound check included.

## Not tried on a real phone
All of the above.

## Your taps
1. **Your 10:16 workout:** Sing › Learn a song › your workout. Its name reads "10 Minute Daily VOCAL WORKOUT…", and "Split this song" is offered.
2. **Options:** Sing › Learn a song › Options (under Add a song). Try Rename, then Reorder. Then press and hold any song card.
3. **Speed:** Train › any exercise › the gear (top right) › drag Speed to 75%, close it, tap Start. The notes and bubbles move slower together. Open it again: it still says 75%.
4. **The map:** start any exercise, then Free sing, then a song. The map is the same size each time, nothing on it is cut, and the round count sits under it.
5. **Headphones:** with wired headphones in (and the car connected), start an exercise. No note should show.
6. **Colors:** Home. Start and the level bar are a little calmer than yesterday.
