# Repertoire — Research Report (v10 deep dive)

*10 Sep 2026\. Six parallel deep dives: vocal pedagogy, exercise catalogue, ear training, music theory scope, honest audio measurement, program/coaching design. \~350 sources. This doc is the durable record — the full reports lived only in a sandbox and this is the distillation that survives.*

**Read this before building anything in Train, Learn or Coach.**

---

## ⚡ THE SEVEN FINDINGS THAT CHANGE THE PRODUCT

**1\. Use a SUNG voice as the pitch reference, not the piano.** 18 participants, five stimulus conditions. Mean pitch-matching error: **live voice 46 cents · recorded voice 116 cents · piano \~188 cents.** "Even individuals categorized as out-of-tune singers achieved accurate results with live voice models," and those worst with piano improved most with voice. **Repertoire currently uses `playPiano` for everything.** This is roughly a 4× accuracy difference and is the cheapest large win in the entire report. *(J Voice, PMID 23528675\)*

**2\. Robert was RIGHT about tone-first, and the evidence backs him.** No pedagogue found argues pitch-first as doctrine. Classical pedagogy never teaches pitch at all (Miller's 17 chapters have none). Every coach whose sequence could be verified — Mishan, Tamplin, LoVetri, HVT — puts tone and mechanics first and song/pitch-in-context last. And:

- Poor-pitch singing is **sensorimotor, not perceptual** — "perceptual deficits are not a sine qua non for poor pitch singing" (Pfordresher et al.).  
- A **registration-only** intervention (chest/head work, no pitch training) improved pitch accuracy by **157 cents vs 46 for controls**; the worst singers gained most (**310 vs 100 cents**). Tone work fixed pitch. *(Yuba Method, ERIC EJ844476)*  
- **Perceived pitch is contaminated by tone.** 10 expert teachers rated 75 scales; when scales were pitch-corrected to perfect tuning they *still* rated many as poorly intoned; singers with vibrato scored better despite worse measured error. NATS published an argument to **drop intonation as an assessment category entirely.** *(Michael & Gilman, JOS 2021\)*  
- Motivation: intrinsic motivation vs dropout **r \= −0.50**; autonomy including "choice in learning approaches" is protective. *(Frontiers Psych 2024\)* **Honest limit:** no controlled trial of tone-first vs pitch-first for adult beginners exists. Convergent indirect evidence, not proof.

**3\. Ear training must be FUNCTIONAL (scale degrees), not intervals — and it must include SING-BACK or it won't work.**

- **ABRSM never tests isolated interval identification at any grade, 1 to 8\.** Every pitch task is contextual. Gordon puts intervals in the *last* sub-level. Berklee opens with movable-do.  
- **Identify-only training does not improve singing.** RCT, 20 non-musicians, 6 sessions: discrimination improved significantly, **vocal accuracy did not**, and no brain change in singing regions. *(PLOS ONE)*  
- Poor-pitch singers' discrimination vs their note errors: **r \= −.02.** Hearing and singing are different skills. *(Pfordresher & Brown)*  
- **Real-time visual pitch feedback works and retains:** \~20 cents error with a visual trace vs \~145 cents with audio feedback, and **only the visual group kept the gain** after feedback was removed. *(Frontiers Psych 2021\)*  
- **Nobody combines functional ear training with sing-back.** Functional Ear Trainer and Toned Ear have the pedagogy but no mic; Vanido, Yousician, Sing Sharp have the mic but drill technique and songs. **That gap is our product.**

**4\. The AM Vocal "30 days" is really SIX BLOCKS of \~5 days.** Public Thinkific curriculum tree, verified. Within each block you repeat the *same small set* daily. Blocks: 1–4 alignment/tension → 5–9 cord closure → 10–14 release/recovery (a deliberate deload) → 15–19 range/dynamics → 20–24 vowel modification → 25–30 song application. Each block has a **Checklist** and a **Check-in** gate. \$99 lifetime. **Song application is the final sixth** — exactly the convention Robert rebelled against. **Their async product is the spec for our Coach tab:** weekly 30-min Zoom \+ student records their **15-minute daily practice** \+ one-tap submit \+ coach returns feedback **timestamped to the exact second within 24 hours**.

**5\. Track practice DAYS and error-handling. Never practice MINUTES.** Duke, Simmons & Cash (2009): 17 piano majors, sessions 8.5–57 min. **Neither total practice time nor number of correct repetitions predicted next-day performance.** What predicted it was error handling — pre-empting, locating and immediately correcting errors. Top practicers: **3 errors vs 13.56.** And a real piano teacher named **enforced minute targets** as why she quit Tonara: *"Forced time requirements — I'm so relieved I don't have to do that anymore."*

**6\. The assertiveness dial is "WHO CHOOSES", not "how much structure".** Ryan & Deci: the best teaching is **high in BOTH autonomy support AND structure** — they are not opposite ends of one slider. Structure stays maxed at every setting; the dial moves who chooses, how many options, and how much rationale.

- Choice effects peak at **2–4 options**; more is worse.  
- Choice raises **perceived competence d=0.59**, motivation d=0.30–0.36, but **learning only d=0.10, n.s.** So give surface choice away freely.  
- **Sequence control is the ONE kind of learner control that reliably doesn't harm outcomes** (Karim & Behrend). Robert wanted to *reorder* tone before pitch, not to skip pitch. Hand over sequence; guard skip.  
- **The dial must auto-fade** as competence rises (expertise reversal), and say so when it does.  
- Default to **Directive** — choice effects are weaker for adults, and novices need guidance.

**7\. There is NO acoustic measure that licenses "this sounds good."** The best-validated tone measure (CPP vs perceived breathiness on a sustained vowel) tops out at **r \= −0.6 to −0.8** — a third of the variance unexplained. And the human ratings it's validated against are reproduced **by their own raters only 38.6% of the time**; pairs of expert listeners agree exactly on **26.7%** of ratings and differ by 3+ points on a 7-point scale **15.6%** of the time. For mid-range voices only **\~30% of rating variance comes from the voice at all** — 60–78% is listener-side. **So: we measure the sound, not the singing. We report numbers. We never judge.**

---

## PART A — TRAIN: the category structure

### The consensus list (what every method agrees a singer must develop)

Marked **U**niversal / **S**trong / **C**ontested.

| \# | Dimension | Plain English | Status |
| :---- | :---- | :---- | :---- |
| 1 | Breath management / support | Let air out slowly and steadily | S — *Estill dissents entirely* |
| 2 | Onset / offset | How you start and stop a note | **U** — Miller's Ch.1, Estill's Figure 1 |
| 3 | Registration (chest/head/mix, passaggio) | Your voice has gears | U as phenomenon, **C** as model |
| 4 | Resonance / vocal tract shaping / twang | Change the colour without changing the note | **U** |
| 5 | Vowels and vowel modification | Vowels need bending on high notes | **U** |
| 6 | Articulation — jaw/tongue/lip independence | Tongue moves without dragging the throat | **U** |
| 7 | Pitch accuracy | Hitting the note you meant | U in practice, **under-theorised** |
| 8 | Ear / audiation | Hear it before you sing it | S |
| 9 | Dynamics / messa di voce | Louder and softer on purpose | S |
| 10 | Agility (runs, riffs, melisma) | Moving fast and clean | **U** |
| 11 | Vibrato | The gentle wobble | S — *emergent vs drilled disputed* |
| 12 | Range extension | More usable notes, top and bottom | **U** |
| 13 | Sostenuto / stamina | Hold steady; still have a voice at the end | S |
| 14 | Vocal health / load management | Not wrecking it | **U** |
| 15 | Rhythm, groove, timing | Being in the pocket | S — CCM-led, absent in classical |
| 16 | Style / interpretation | Sounds like a song, not an exercise | **U** |
| 17 | Performance presence | Doing it with someone watching | S |

### Recommended Train pillars (Robert's "pitch and tone" was the right instinct — this is the full set)

**Pitch · Tone · Ear · Breath · Agility · Range** — with **Rhythm** shared between Train and Learn, and **Health/Rest** as a cross-cutting guardrail.

### Where the methods genuinely disagree — do not smooth these over

1. **Does "mix voice" exist?** Voice science: no — there are two laryngeal mechanisms M1/M2 with "no M1.5". SLS, Tamplin and Mishan all sell mix as a thing you find. Both are true: pedagogically useful, physiologically not a separate gear.  
2. **Is breath foundational or emergent?** CVT/bel canto: Principle \#1. Estill: *no breathing Figure at all*. LoVetri: explicitly *dependent* on registration. Three incompatible positions.  
3. **Is belting safe?** Yes with training — injury prevalence \~46% across *all* genres, so technique not style predicts injury.  
4. **Placement: metaphor or fiction?** Sound cannot be aimed. Manternach's middle way: build a *personalised* sensory language per student; shifting attention to sensations that already exist produces real acoustic change, while instructing someone to *place* sound produces facial tension.  
5. **Is intonation a valid assessment category at all?** NATS says drop it. ⚠️ **If we ship a pitch score, this is the strongest argument against it.**

### Levels and readiness (synthesised from Trinity Rock & Pop and Eastman)

- **Beginner → Intermediate:** stable posture/breath · clean onset on demand · can hold a pulse · can find chest and head deliberately · has an actual practice habit · sings a simple song end-to-end.  
- **Intermediate → Advanced:** intonation *controlled* not lucky · registers connect without a crunch · vowels hold through the passaggio · dynamics deliberate · sings from interpretation · can perform for someone.  
- **Advanced:** **self-diagnosis** — can identify their own technical problems and design their own practice. (Eastman's marker, and the best one.) Trinity's baked-in order: **rhythm/pulse security first, intonation control \~Grade 3, interpretation Grade 4+, personality Grade 8\.**

### Practice frequency and rest — what's actually safe

- **No safe vocal dose threshold has ever been established** (NCVS). Anyone quoting a hard daily limit is making it up.  
- Recovery after a *heavy* 2-hour load: 50% in 4–6h, 90% in 12–18h, full \~2.3 days. **A 15-minute SOVT session is nowhere near this load.**  
- Titze's one committed practical rule: **use a soft high note as your barometer.** If a quiet high note is still hard the next morning, you haven't recovered.  
- Practitioner consensus: **5–6 days/week, one rest day**, 10–20 min beginner. The "10/50 rule" — 10 min silence per 50 min voice use.  
- **Verdict on Robert's "multiple times a day, every day":** safe *if* sessions are short, SOVT-weighted, and avoid repeated high-intensity belting. Not safe as multiple long full-voice sessions with no rest day.

---

## PART B — THE EXERCISE LIBRARY

Melodic shapes (scale degrees), all normally transposed by semitone: `1-2-3-2-1` three-tone · `1-2-3-4-5-4-3-2-1` **five-tone (the workhorse)** · `5-4-3-2-1` descending five-tone (easiest onset shape) · `1-3-5-3-1` fifth/triad · `1-3-5-8-5-3-1` octave arpeggio · `1-3-5-8-8-8-8-5-3-1` **octave repeat** (stamina test) · `1-3-5-8-10-12-11-9-7-5-4-2-1` octave-and-a-half "Rossini" · `1-2-…-9-…-2-1` nine-tone (agility \+ crosses the break) · `1-5-3-8-5-3-1` skips · glide \= siren.

### Robert's own syllables, decoded

| His word | What it actually is | Trains |
| :---- | :---- | :---- |
| **mum** | Soft/balanced onset. M is a hum — you physically *cannot* slam into it. Closing back to M checks the resonance survived the vowel. | onset, resonance |
| **mee** | EE engages the cricothyroid and keeps the glottis nearly closed — the most reliably bright/stretched setup. Hardest vowel for a clean onset. | onset, registration, resonance |
| **noo** | N \= gentle nasal start; OO is the "throat opener" — larynx forward/down, relaxes the thyroarytenoid. A **de-weighting** exercise. | registration, resonance |
| **loo / lah** | L uses the tongue **tip only** — a continuous test of tongue-vs-jaw independence, sung legato. AH gets the most complete closure. | articulation, agility, legato |
| **ah** | Open vowel, most chest-connected. | tone, resonance |
| **nay** ✅ | Bratty/nasal. Two mechanisms: N gets folds vibrating forward; the brat recruits **twang** — aryepiglottic narrowing clustering formants at 2.5–5 kHz, so the voice gets **much louder to a listener with no extra effort**. That's why it crosses the break without shouting. | **mix, closure, safe belting** |
| **wah** ✅ | W is a glide not a stop, so tone can only begin softly. Descending `3-2-1` enters from the lighter register and carries lightness down. "Baby cry" — small, focused, quiet. | mix, onset |
| **"bhay"** ⚠️ | **Almost certainly bratty "Bae"/"Bay"** (/bæ/, vowel as in *bat*), octave repeat. Same twang mechanism as nay, but B is a plosive giving back pressure — the **lower-tension alternative to nay for belting**. Ship "Blah" separately as a floppy-tongue release drill; ambiguity noted in copy. | mix, belting |
| **tongue-out "ah"** ✅ | The tongue attaches to the hyoid which attaches to the larynx — a bunched tongue root **pulls on the larynx**. Sticking it out and *down* prevents that so you hear your voice without the interference. ⚠️ The **crescendo variant is a coherent combination, not a canonical named exercise** — describe it honestly. | articulation, mix |
| **"loga loga"** ✅ | **Slack-jaw "La-Ga."** The whole point in one sentence: **L uses the tongue TIP, G uses the tongue BACK** — alternating them fast demands front/back independence, and if the jaw is doing the work it physically cannot keep up. Jaw hangs still, two fingers' opening, down and back. | **articulation — tongue independent of jaw** |

### The rest of the library (what to build, grouped)

**Breath:** hissing /s/ and /z/ (timed, build 10s→20-30s) · Farinelli equal-count cycle (in-4/suspend-4/out-4 → 10-10-10; ⚠️ *suspend*, don't *hold* — a click in the throat means a closed glottis) · appoggio · panting (awareness only).

**Onset/closure:** mum · staccato "bah"/"hoo" · **"gee"/"gug"** ⚠️*contested — Heather Lyle warns it produces pressed phonation and recommends **"kee"** instead; gate it behind "my tone is breathy" and surface the caution* · vocal fry onset (⚠️ cap \~2 min, follow with falsetto glides) · coup de glotte (advanced, diagnostic only).

**SOVT — the best-supported family in the whole catalogue:** lip trills · tongue trills · humming M/N/NG · **straw phonation** · blowfish/puffy cheeks. *Mechanism, stated correctly:* narrowing the front of the tract raises pressure **above** the folds and increases inertance → **lower phonation threshold pressure, reduced subglottic pressure, reduced collision force**. ⚠️ Coaches often say lip trills create "negative pressure" — **that is backwards.** *Titze's straw protocol:* thin straw → glide low→high→low → progressively larger pitch/loudness "hills" → hum a song through it → **2–5 min, several times a day**. Named errors: air escaping around the straw, air escaping through the nose, "throat accents" instead of "belly accents". Research dose: **2.5–3.0 mm diameter × 20–40 cm**; diameter matters far more than length; water immersion adds pressure linearly with depth in cm.

**Registration:** sirens/glides (*the single best diagnostic in the set*) · nay · bae · wah · noo · mee · vowel modification through the passaggio · skips · octave leaps (⚠️ *the most common place people injure themselves in a warm-up — never first*).

**Resonance:** NG drill · twang (witch cackle/seagull). ⚠️ **Twang ≠ nasal:** twang is the aryepiglottic sphincter, nasality is the velum. Test: pinch your nose — if the sound changes drastically you're nasal. · yawn-sigh (measured: 7 of 8 subjects showed real pharyngeal widening and laryngeal descent; ⚠️ over-yawning retracts the tongue root and gives a woofy tone).

**Articulation:** tongue-out (3 graded versions) · **slack-jaw La-Ga** · tongue stretches · front/back vowel alternation with a still jaw (`eh-ah`, `ee-oh`) · tongue twisters (*after* the voice is free, not before).

**Dynamics:** **messa di voce** — one pitch, soft→loud→soft, *only volume changes*; pitch, timbre and vibrato must stay constant. The diminuendo is the hard half. Documented by Caccini 1602; Farinelli was famed for it. · light crescendo/diminuendo across the passaggio (a good stepping stone).

**Agility:** nine-tone scale · staccato · fast arpeggios and Rossini scales (⚠️ always on lip trill or NG before an open vowel).

**Range/stamina:** octave-and-a-half lip trill (*the canonical safe range-extension drill* — SOVT lets you reach pitches you can't yet reach open, so coordination is learned before exposure) · **descending work, top-down** (counter-intuitive and under-used: starting high and light trains the undertrained CT rather than dragging chest up) · octave repeat · **Vocal Function Exercises (Stemple)** — the strongest research base of anything here: 4 exercises, soft voice, 2× each, twice daily, \~6 weeks.

**Vibrato:** the honest answer is **indirect** — messa di voce, sustained notes and releasing tension are the real vibrato exercises, because vibrato emerges when the voice is balanced. Typical: **4.5–6.5 Hz, 50–120 cents peak-to-peak.** ⚠️ Three fakes to name and avoid: jaw shaking, diaphragm pulsing, larynx manipulation.

### ⚠️ SEVEN POPULAR CLAIMS OUR APP MUST NOT REPEAT

| Claim | Truth |
| :---- | :---- |
| "Place the sound in the mask" | Sound is a pressure wave, not an object with a location. Sensation language only. |
| "Sing from the diaphragm" | The diaphragm is **passive during exhalation** and can't be consciously graduated. |
| "Lip trills create negative pressure" | **Backwards** — SOVT *raises* supraglottal pressure. |
| "Warming up heats your cords" | Fold temperature has never been measured; one study found 0.2 °C oesophageal change. |
| "Humming increases blood flow to the cords" | Not established. Say "a gentle, low-impact way to start phonating." |
| "Vibrato is muscle fatigue" | It's a neurologically-timed oscillation (\~5 Hz reflex resonance), not fatigue. |
| "Warm-ups objectively improve singing" | Weakly supported — singers *feel* better; listeners couldn't tell. Still sensible, near-zero risk. Don't overclaim. |

### Warm-up order — the logic every source converges on

Body before voice · breath before tone · **semi-occluded before open** · middle before extremes · **down before up** · legato before staccato · slow before fast · quiet before loud · **coordination before load (belting and octave leaps last)** · articulation last · **end by applying it to a real song.** Timing \~15–20 min, starting \<30 min before you sing. Stacey Menton argues for **9 minutes** on the grounds that a routine people actually do beats a longer one they skip — a good default for us. **Cool-down:** within \~5 min of finishing, 2–3 min. ⚠️ Singers reliably *report* it helps; Ragan's objective data were **statistically insignificant** and expert listeners identified cool-down recordings at **chance (46%)**. Include it; say honestly that the evidence is subjective.

---

## PART C — LEARN: the theory scope ("what's THE MORE?")

**Robert's challenge was right.** "Keys, scales, intervals" is about **one third** of what a singer uses. The missing two thirds:

1. **Rhythm and time** — a singer's most common failure in a lesson is not pitch, it's not knowing where beat 1 is. Berklee puts rhythm at Lesson 2, *before* scales.  
2. **Harmony as FUNCTION, not construction** — a singer never *builds* a chord, they sing *over* one. Tonic/subdominant/dominant and "which note of the chord am I on" are high-payoff; voice-leading and figured bass are near-zero.  
3. **The vocal-specific layer no general course teaches at all** — tessitura, passaggio, fach, choosing a key, transposition, chart formats, counting in, following a click. **Berklee's own vocalist course has none of it.** This is our differentiator.  
4. **A fourth bucket that is pure translation: the coach-speak decoder.** Not in any syllabus, and *it is the actual thing Robert asked for.*

### The coach-speak decoder — build this as the spine

**"This is in D minor"** needs exactly 6 concepts, **no notation**: note names → half/whole step → scale as a step pattern → tonic → major vs minor is the **third** → key \= tonic \+ scale type. *→ We can deliver full comprehension of that sentence in \~6 short lessons. That is a strong onboarding promise.*

**"Sing the third"** is genuinely ambiguous and **the ambiguity is exactly what confuses Robert.** Three meanings: (a) the third *of the chord* (coach at the piano), (b) scale degree 3 *of the key* (coach talking about the key), (c) a **harmony line a third above the melody** (coach teaching a backing part — and in practice this is the most common intent).

Others to decode explicitly: "come in on the and of 4" · "it's a IV chord there" · "take it from the pre-chorus" · "take it down a whole step" · "that's the V, it wants to resolve" · "you're flat on the leading tone" · "sing it in your mix" · "two bars of vamp then in".

### The tiers

- **Tier 1 ESSENTIAL** (\~15–18 lessons) — the "follow your coach" survival kit. Pitch/note names · half & whole steps · sharps/flats · octave & register · pulse & tempo · bars & 4/4 · durations · subdivision & "the and of" · count-in · what a scale is · major scale · tonic · degrees 1–7 · what "key" means · major vs minor is the third · natural minor · intervals by number · triad & quality · verse/chorus/bridge · **range vs tessitura** · **what key suits your voice**.  
- **Tier 2 USEFUL** (\~20) — key signatures & circle of fifths · relative/parallel minor · harmonic & melodic minor · interval quality · diatonic chords & Roman numerals · **harmonic function** · cadences · progressions · 7th chords · chord symbols · compound time · syncopation · dynamics · articulation · phrasing & breath marks · the staff & clefs · road map · sheet music vs lead sheet vs chord chart · 12-bar blues · AABA · pentatonic/blues · **transposition** · **passaggio** · **voice type** · solfège.  
- **Tier 3 ADVANCED** (\~12) — modes · modal interchange · extensions · inversions & slash chords · secondary dominants · modulation · odd meter · sight-singing · **harmony singing (3rds and 6ths)** · **building a setlist by key and tessitura** · **arranging a chart for your key**.  
- **Tier 4 SPECIALIST** (\~10) — **Nashville Number System** · fast chart reading · **following a click, punching in** · stacking harmonies to pitch · studio etiquette. *What a session singer needs that a hobbyist doesn't:* speed of acquisition ("mastery in only minutes"), hearing and singing a full harmony arrangement unaided, micro-accurate pitching for stacking, blend (tone, phrasing, diction **and vibrato**), cold sight-reading, click precision. **Note the ranking: ear and speed outrank notation-reading.**

**Lowest payoff for singers — build last or never:** figured bass, four-part voice leading, species counterpoint, Neapolitan and augmented-sixth chords, C clefs, transposing-instrument score reading, orchestration. *These dominate ABRSM grades 6–8 and are nearly irrelevant to a singer's working life.*

**If we must scale back:** Units 1–4 plus "verse/chorus/bridge", "range vs tessitura" and "choosing your key" \= **23 lessons**, a complete self-contained product delivering exactly "understand what your coach is saying."

### Vocal-specific theory (the part nobody else has)

- **Range vs tessitura** — range is what you can produce; tessitura is where the voice "functions best for extended singing." **This is THE practical concept** and the reason "I can hit that note" is the wrong test for a song.  
- **Choosing a key, 5 steps:** find where the *majority* of the melody sits, not the highest note → check the highest **sustained/repeated** note → check whether the busiest zone lands on your passaggio → check the low notes still support → move in half steps and re-test. ⚠️ **Check the post-modulation final chorus, not the first one** — the "truck driver's gear change" raises demands right when you're most fatigued.  
- **Passaggio** — Miller's tables are the standard reference but are operatic, disputed for male voices by Stark, and contradicted by looser popular figures. **Present as a personal zone the singer discovers, with the table as a starting estimate, never as fact.**  
- ⚠️ **Naming collision:** "modes" means Ionian/Dorian in theory but Neutral/Curbing/Overdrive/Edge in CVT. If Ja Ronn is CVT-trained, a lesson called "Modes" will confuse. Name it **"Modes (scale types)"**.

### How to teach an intimidated adult

- **Ear-first, function-first, relative-not-absolute.** Hooktheory and the Nashville Number System both arrived here independently. **Never gate on notation** — notation-first is the \#1 reason adults quit theory.  
- **Working memory holds \~4 chunks.** A lesson introducing five new terms fails. **Target 4–6 minutes per lesson.**  
- **Worked examples beat unguided problem-solving for novices, d \= 0.52** — show a fully-worked "here's how we find the key of this song" before asking for one. Then **fade the scaffolding** (expertise reversal).  
- **Open every lesson with the coach-speak it unlocks.** Not "Lesson 4: Minor Scales" but *"Your coach said 'this is in D minor.' Here's what that means."* That is the andragogy principle and our differentiator in one move.  
- ⚠️ **The critical caveat on desirable difficulties:** spacing and interleaving only work if the learner *can already succeed at the item*. "If the learner does not have the background knowledge to respond successfully, they become **undesirable** difficulties." **Weeks 1–3: block, don't interleave.** Never interleave a concept the user hasn't yet succeeded at in isolation. And warn them that spaced review *feels* harder — otherwise it reads as "I'm getting worse."  
- **Recommendation: movable do / scale-degree numbers**, not fixed do. ⚠️ Honest flag: the one quantitative study favours *fixed*\-do with very large effect sizes — but it's ex post facto on 85 college music majors with a severe selection confound and doesn't generalise to adult beginners. Numbers over syllables for a non-literate adult: fewer new symbols, and they map straight onto Roman numerals and Nashville numbers later. **A judgement call, not a settled finding.**  
- ⚠️ **No causal evidence that theory instruction improves singing.** Frame the Learn tab on **reducing communication friction with your coach** — a comprehension problem, not a performance one. Don't claim vocal improvement.

---

## PART D — EAR TRAINING: the corrected progression

Robert's proposed order had two things in the wrong place. Corrected:

**S0 Voice calibration \+ pulse** *(unlocks everything)* — range test; clap the beat; 2- vs 3-time. **Rhythm starts on day one, in parallel — not late.** **S1 Single-pitch matching** — hear one note, sing it back. Neutral syllable ("bum") *before* any labels (Gordon's aural/oral level). **S2 High/low and contour.** **S3 Tonic-finding** — "does this sound finished?", sing the tonic. *Routinely skipped by every app, and it's what makes everything downstream possible.* **S4 Scale degrees / movable-do** — **the spine.** Cadence establishes key, then name/sing the degree. Ladder: lower tetrachord → upper tetrachord → full octave → random keys → chromatics → minor. **S5 Melodic patterns, echo sing-back.** **S6 Melodic dictation** (enter as scale degrees, not notation). **S7 Intervals — IN CONTEXT, as a vocabulary layer, never acontextual.** **S8 Chord quality → S9 cadences and progressions → S10 modulation.**

**Teach bass line first for harmony:** **88% of participants** named bass lines as the key to identifying chords — more than 10 points ahead of any other strategy. So **"Sing the Bass"** is both the expert channel *and* a sing-back drill.

### Adaptive difficulty

The famous **85% rule** is real (optimal error 15.87%, *Nature Communications*) ⚠️ **but it is derived for BINARY classification** and the authors explicitly leave multi-category extension open. Our drills are 7–12 alternatives. Use it as a heuristic, never as marketing copy.

IN-SESSION:  target 80–85% for 2–4 choice drills  
             target 70–75% for 7–12 choice drills  
             3 consecutive correct → up;  1 error → down  
ADVANCEMENT: ≥90% across 3 sessions on ≥2 SEPARATE DAYS   ← forces spacing  
ITEMS:       \~70% weakest, \~30% review; blocked when new, interleaved once passed  
⚠️ Counterweight: a **pre-registered** study found difficulty-skill balance does **not** affect engagement and enjoyment. So justify adaptive difficulty on *learning* grounds, not "it keeps users in flow."

**Session: 7–12 min daily, three \~3-minute blocks** (sing-back / functional ID / rhythm), ending on a deliberate win. **Cap total sung minutes** — vocal fatigue is a constraint our non-singing competitors don't have.

**Gamification to adopt:** 3-stars-to-unlock-next-chapter (Complete Ear Trainer's proven loop) · XP tied to note *quality* not completion (Vanido) · fixed-duration named programs ("10-Day Ear Training", Sing Sharp) as commitment devices. **To avoid: lives/hearts.** They punish exactly the errors that *should* be happening, and they're especially wrong for sing-back where a "miss" is often a 30-cent slip.

---

## PART E — WHAT WE MAY HONESTLY SAY (the no-lying spec)

### 🟢 GREEN — state as fact

Pitch error in cents vs target · time inside a stated cents band · note hold duration · phrase and gap durations · pitch drift (slope) · pitch spread **after vibrato-cycle handling** · time-to-target **(only if we cut the analysis hop below \~30 ms — vocal onsets can be 36 ms and our current hop is 220 ms)** · scoop magnitude **and whether it exceeds the glissando threshold** · overshoot · vibrato rate and extent as measured numbers · whether the recording passed our own noise gate.

### 🟡 AMBER — only with an explicit hedge, and only within-user/device/room

CPP in **our own units** as a trend, never as dB or a norm comparison · relative loudness envelope (only after verifying AGC is genuinely off) · sustain vs the user's own history · vibrato vs published typical ranges (hedge the ranges too) · 2–4 kHz spectral share, same-session only · a register **transition event** described but never named · any cross-session comparison, only when the condition check passed both times.

### 🔴 RED — never claim

"Sounds good / beautiful / resonant / supported" · **"in tune" / "out of tune" as a verdict** · any dB SPL number *(NIOSH: only **4 of 62 Android apps** met the standard — SPL is unmeasurable on Android)* · jitter or shimmer as an indicator of anything *(shimmer changes \~40% in an ordinary bedroom; 30× divergence between software packages)* · comparing our CPP to clinical norms · **naming a register** ("you flipped into head voice") · breath support, airflow, laryngeal tension, fold closure · onset type (breathy/hard — needs EGG or high-speed video) · vowel or formant claims above \~C4 *(formant error ≈ F0/4 → ±125 Hz for a soprano)* · **anything health-adjacent** (hoarseness, strain, damage, "you should rest") · voice type/fach classification · expressivity or musicality scores.

### Honest wording — the pattern

**Name the computation, give the number, state the scope, let the user judge.**

| Instead of | Say |
| :---- | :---- |
| "That was out of tune." | "You averaged 23 cents sharp. Most listeners start to notice around 20–30." |
| "Great pitch\!" | "You stayed within 10 cents of the target for 84% of that note." |
| "You're flat." | "Six of eight notes landed below target, average 18 cents. That's a consistent direction — usually the reference, not random error." |
| "You scooped that." | "You slid up 140 cents over 180 ms before settling." *(and stay silent when below the glissando threshold — a scoop below it is inaudible and must not be flagged)* |
| "Your tone is breathy." | "The harmonic structure in this take is less prominent above the noise floor than in your last five takes in this room. In voice research that pattern tracks with what listeners call breathiness — moderately, not perfectly. Worth listening back yourself." |
| "Your tone sounds good." | *(no equivalent — say nothing)* |
| "Your breath support is weak." | "You held that for 14.2 s. We can time the note; we can't see your breathing, so we can't tell you why." |
| "You flipped into head voice." | "There was an abrupt jump of 4 semitones and a sudden change in tone colour at 0:12, around F♯4. That's inside the range where many voices change gear. We can't tell from a recording which mechanism you used." |

**Stock disclaimer for every AMBER measure:**

> *We measure the sound, not the singing. This number describes the recording; it doesn't tell you whether it sounded good. That part is still yours.*

**Ship the failure message loudly:**

> "Too much background noise to measure tone quality on this take. Pitch and timing are still reliable — here they are."

### Engineering notes

- **Pitch thresholds:** ±7 cents to be *reliably* heard as in tune; **20–30 cents** is where listeners start to notice. ⚠️ But one tone **55 cents off went unnoticed by any rater** in musical context. Report the number, don't adjudicate.  
- **Vibrato contaminates every pitch statistic.** A naive mean or SD over a vibrato note measures vibrato, not intonation. Must detect and handle whole cycles. *This is a correctness bug waiting to happen.*  
- ⚠️ **The Android trap:** `getUserMedia` applies AGC, noise suppression and echo cancellation by default — AGC destroys the amplitude envelope, noise suppression alters exactly the harmonic-to-noise balance CPP measures. Request `{echoCancellation:false, noiseSuppression:false, autoGainControl:false}` — **but these are not guaranteed to be honoured on Android.** *This is the highest-priority open question; it is answerable in a day with a speaker and a known stimulus, and if the answer is no, every AMBER measure collapses to RED.*  
- **Room matters more than microphone** (compatibility index 5.3 across rooms vs 0.8 across mics). Enforce SNR ≥ 30 dB and refuse to report when it fails. **A "we couldn't measure that reliably in this room" message is the single highest-integrity feature we can ship, and it's cheap.**  
- **CPU:** CREPE at 70 ms/220 ms hop is already \~32% of a core. **Write CPP ourselves** (\~60 lines: window → FFT → log power spectrum → FFT → regression → peak minus trend); two FFTs per frame is \<1 ms in WASM, a rounding error. **Skip MFCC** (29% of real time for zero honest claims), jitter, shimmer, HNR, formants. Spend the saved budget on the **condition monitor** instead — that's what turns AMBER into defensible.  
- **No Praat equivalent runs in a browser.** Any CPP we compute is *ours* and can never be compared to a published threshold. The only defensible architecture is **self-referential**: every AMBER measure is a change against the user's own baseline, gated on matched conditions.

---

## PART F — THE COACH

### Progression: calendar spine, mastery content, never hard-gate

Mastery learning: overall **d ≈ 0.52**, but **d \= 0.50 on teacher-made tests vs d \= 0.08 on standardized** ones, and a large modern RCT (\>5,000 students) found **d \= 0.06, n.s.** Worse: **"self-paced mastery programs often reduce completion rates"**, and slower students need **200–600% more time** — in an app with no teacher forcing the pace, that's churn. Meanwhile **distributed practice on simple motor tasks — which is exactly what a lip trill or a Nay scale is — gives d \= 0.97.** That's the strongest quantitative result in the whole report. ⚠️ Honest caveat: that d=0.97 came from *shorter* inter-session intervals (\<1 min: d=0.71; \>1 day: d=0.16). It is evidence for **breaking a session into spaced reps**, not for "practise daily across weeks." Apply it *within* session and week.

**The design that falls out:**

1. **Calendar for rhythm, blocks for content** — a visible day counter over blocks of 4–6 days that each repeat one small routine.  
2. **Mastery decides what's IN the block, not whether you may ENTER it.** If a criterion isn't met the next block **re-includes** that exercise. The learner always moves forward; the content regresses underneath them. Captures mastery's benefit for weaker learners (d=0.61) without the completion penalty.  
3. **Advancement is an offer, not a gate** — "you've nailed this: move up early, or keep consolidating?" (a 2-option choice, inside the optimum).  
4. **Measure error-handling, not minutes.**  
5. **One technical target per session**, then apply it to a song **the same session** — not in week 4\. *Coaches do this daily; courses defer it. Follow the coaches. It's also what Robert wanted.*

### The canonical session

| Segment | Share | 15-min | 30-min |
| :---- | :---- | :---- | :---- |
| Body \+ breath prep | \~10% | 2 | 3 |
| Vocal warm-up (SOVT) | \~20% | 3 | 6 |
| **Technical focus — ONE skill** | \~30% | 4 | 9 |
| *Silent rest* | — | — | 2 |
| **Song application of that skill** | \~30% | 4 | 8 |
| Cool-down | \~10% | 2 | 2 |

**Ship 15 minutes as the default.** Beginners 15–20 min, 4–5 days/week.

### The assertiveness dial

|  | Directive (default) | Collaborative | Consultative |
| :---- | :---- | :---- | :---- |
| Today's session | Fully prescribed as *the* plan | Prescribed \+ **2–3 named alternates** | Learner assembles; AI proposes, flags omissions |
| Choice count | 0–1 | **2–4** | Open, with a recommended default |
| Choices offered | Surface only (song, backing track) | Surface \+ **sequence within the block** | Sequence, emphasis, pacing; skip needs confirming |
| Rationale | **Always, and first** | On request \+ at block boundaries | Brief, on demand |
| Feedback | Prescriptive: "at 1:42 the onset is breathy — do X" | Observation \+ suggested fix \+ option to defer | Data; learner diagnoses; AI challenges |
| Advancement | Auto-advance, announce it | **Offer** 2 options | Learner-initiated; AI shows readiness |
| Language | Non-controlling imperatives ("let's", never "you must") | "You could… I'd suggest…" | "Here's what the data shows." |

**Five hard rules:** never exceed 4 options · **never fake the choice** (a choice where one option is obviously right is worse than none) · give surface choice away generously at *every* setting (it raises retention and *lowers* cognitive load) · **hand over sequence before skip** · **the dial must auto-fade and say so.**

### Meeting people where they are — the seven rules

1. **Ask first, and ask properly** — capture what they want to sound like and why, not just a level. Teachers *seeking* student input predicted engagement at **β \= .28**, stronger than choice-among-options.  
2. **Never refuse the stated goal.** "I want to sound less thin" is never answered with "do pitch first."  
3. **Show the trade-off once, without moralising:** *"Most coaches would start with pitch because it transfers faster. You've asked for tone. Here's a tone-led route; pitch work is folded in from week 2 at lower intensity. You can flip this any time."*  
4. **Reorder, don't remove.** ← *the single most important recommendation.*  
5. **Pick the version of the "wrong" work that still builds the "right" skill** — SOVT tone work improves closure and efficiency, which plausibly improves pitch stability. ⚠️ *Mechanistically plausible, NOT demonstrated. Do not claim it.*  
6. **Re-offer at a natural boundary:** "You've got a sound you like now. Ready to point it at pitch?" *That is exactly what happened to Robert organically. The app should engineer it.*  
7. **Log the deviation for the human coach** so they support it rather than contradict it in the live session.

> **The principle:** the expert order optimises *skill acquisition rate conditional on practising*. The learner's order optimises *probability of practising at all*. For adult beginners alone in a bedroom, **the second term dominates.** *(Demorest et al. 2018: inaccurate singers become "less inclined to participate in elective singing experiences, thus limiting their opportunities for improvement" — the vicious circle, from the pitch researchers themselves.)*

### Adherence

- **Habit takes a median 66 days (range 18–254)** — so a 30-day program **ends before the habit forms**. And **"a single missed day has almost no effect on the long-term trajectory."** Our streak logic must not punish one miss, because the science says it didn't matter and the UI would be lying.  
- **Implementation intentions are the strongest cheap lever:** d \= 0.65. Specifying **day, time and place** took exercise adherence from **35% → 91%**. Onboarding must extract a *when-where-how* plan, not a goal. *"I will do my 15 minutes at 8pm in the spare room with the door shut."* **That one screen is likely worth more than any other retention feature.**  
- ⚠️ **Streaks bite.** Users who break a streak are significantly more likely to abandon the platform, and quantification can drain enjoyment from something people already enjoy — a real hazard for singing. **Design:** count **practice days per week (4 of 6\)**, not consecutive days · **auto-forgive one miss weekly, silently** · **make the rest day part of the streak** (unique to voice — we can own it) · never sell streak repair · **foreground audible progress over numbers** — hearing yourself improve is intrinsic, a number is extrinsic.

### The embarrassment barrier — a first-class product problem

Under-served by every product examined, and it is Robert's own barrier. The fear is **exposure, not noise complaints**: *"Yeah but then they'll know I'm singing."*

1. **A "quiet mode" as a real, first-class session type** — hum, lip trill, straw, breath and silent-score work, with pitch-detection sensitivity adapted to low-volume input. **Not a compromised session:** SOVT is the backbone of AM Vocal's first three blocks anyway.  
2. **Ask at onboarding: "Where will you practise? Can others hear you?"** Nobody does this.  
3. **Graded exposure as an explicit ladder:** silent → quiet (hum/trill) → conversational volume → full voice alone → full voice with someone home → recorded and sent to a coach → sung to a person.  
4. **Frame the first coach submission as the exposure step it is.** Sending a recording to a human is a bigger emotional event than any exercise in the curriculum. Also worth shipping in-app: "conversational singing volume" is enough to work pitch, breath, vowels and phrasing; the **blanket hack** (\~90% volume reduction).

### Coach dashboard (for Ja Ronn's build)

**The core complaint about existing tools:** *"You can buy a dozen apps to schedule lessons and collect payments. Not one of them makes a student practise more."* Teachers spend "the first five minutes reconstructing the week from a vague 'it went okay.'" With 20 students the dashboard's job is **minutes per client, not hours**.

**Tier 1 — the triage view:** attention queue **ranked by who needs action**, not alphabetical · practice-**days** heatmap (7/28-day), *not* a minutes total · traffic light (on track / drifting / stalled / silent) · **"avoided" flag** for assigned exercises with zero engagement · unreviewed submissions with an **SLA clock** · last student note verbatim · days since last coach contact. **Tier 2 — per-student review:** **timestamped player with pinned comments** · record a 2–4 min video reply in-thread · structured self-reflection shown beside the recording · **A/B recording comparison, this week vs 4 weeks ago** *(the most-praised feature in any competitor)* · objective trend strip · problem-point log · assign/retire exercises with instant sync · export. **Tier 3 — leverage:** batch feedback (one explanation to several students with the same fault) · **AI pre-read: the AI drafts timestamped observations, the human coach edits and signs.** ← *the highest-value AI insertion point in the whole product — it multiplies a coach's capacity without replacing the relationship students say they want.* **And: never make practice-minute targets mandatory.** A direct, cheap win against a named competitor's named failure.

---

## PART G — WHAT WE COULD NOT VERIFY

- **No controlled comparison of tone-first vs pitch-first** for adult beginners exists. If we run cohorts, **we are positioned to generate the missing evidence.**  
- **No RCT on interval-first vs functional-first** ear training either. The functional case is convergent consensus, not proof.  
- **No study of functional sing-back training improving singing accuracy.** We know identify-only doesn't work and visual-feedback pitch-matching does. The middle case is untested — **building it would be the first real experiment.**  
- **No causal evidence theory instruction improves singing.**  
- **Whether Android honours `autoGainControl:false`** — the highest-priority engineering unknown.  
- **The inside of every paid program.** For AM Vocal we have the public block skeleton and exercise names but **not** the checklists, rep counts, ranges, durations or check-in questions. ⚠️ **Robert has bought it — his own account is a better source than anything on the open web.** Those Checklists and Check-ins are exactly the artifacts to model.  
- **Roger Love, Cheryl Porter and Chris Liepe program structures** — not determinable from public pages. Not guessed at.  
- **Retention/churn numbers** for any coaching platform — all qualitative.

---

*Full source lists (\~350 URLs) were in the six sandbox reports. The load-bearing citations are inline above. Where a number appears here without a hedge, it came from a primary source that was actually fetched and read.*

