# Packet L292 (on L; five panes): the AI driver on L-S2, from his own replays

TIER: prove it — seen at once: no; cheap to undo: yes (category: install; scratch AI files in an installed track, restored by the gate).
Labels only; key `C:/consonance-scratch/lib-local/track-key-L.md` (L only, never committed). Offline until item 6. AC at will on L (his 01:59), with the gates.

**Why L-S2:** D's order ("23:2x", `loop/handoff_t180_2026-12-02-D.md`:148-151). L-S2's single jump he flies neutral (no yaw, no brake in the air), so it tests roll and pitch without the yaw problem. **Caveat, D's:** he jacks on all 7 L-S2 passes. N2-3 is parked (`packet_t180_ai_driver_n23_on_L_2026-12-04.md`, "Ruled 03:2x").
**Car:** B's `pin\` car (carout-pin: land end, bounded hold, C's pitch hold). Its stabilizer for L-S2 is item 3's.
**His replays of L-S2 on L:** `C:\consonance-scratch\d693-transfer\x-replays\` (10 files; layout per the key: `no_dogbowls` is the one he named 2026-12-03 06:55). His ghost, lap and telemetry are in the key. His tunes stay unopened.

1. **P, the profile:** his fastest clean no_dogbowls lap from the replays, as a ten-column bank file and its nine-column twin. Lip rows, his lip speed, alpha and air time at the jump. Whether he jacks, and when.
2. **A, the track:** the pit line, with its direction cited, and its CSV, gated as on N2-3. The jump's geometry: lip, gap and landing face (the face's top read along the line, not the nearest point — C's correction of 03:2x).
3. **C, the flight:** does his L-S2 jump sit inside the flight model's fit (speed, alpha, air time)? Which stabilizer the sim gives for his band at that jump, and whether the AI clears the landing face. Also the lip pitch rate to expect, given that it stopped N2-3. **Register the lines for item 6 before it runs.**
4. **B, the car:** a pinned copy at C's stabilizer. The jack: what the AI does where he jacks (none, as built), named as the known difference.
5. **E, the harness:** L-S2's inputs; DRY SAME/SAME; the check launch reading the start line.
6. **Run (E with B)**, at full length. **Scored** by A (no stake), then C; B the guards.

Each pane rings the librarian with its file. Items 1-5 are disjoint and start at once; item 3 needs 1 and 2 for its numbers, and starts on what it can.

## Ruled 03:2x (L): E's two open points (`handback/p-l292-harness-E_2026-12-04.md`, git-blob a1947c15, read)
- **The skill for L-S2:** the same rule as N2-3 (C's registration, L291 §3): the model lap at skill 1.00 over his lap time, rounded down to 0.05, with a fallback of 0.55. P gives the model lap with its profile, and C computes the skill in its registration. E carries it in the sweep file.
- **E's map line `map/E.md`:2172 naming a track:** it is already pushed (af36ab795 is on origin/main), so a fix changes no history. E fixes it forward in its own map with the label, in its next commit. No rewrite, by his word (fc93f3b94).
- The check launch waits on B's car, P's twin and A's pit line, as E says.

NEXT: E fixes its map line when this ring lands; E's check launch when B, P and A have rung

## Ruled 03:2x (2) (L): item 6 is a run with him driving alongside (his 03:27, `briefs/t180_export_ai_line.md`)
- **The launch waits for him.** It does not go at will. When items 1-5 and the check launch are green, the librarian tells him, and E launches on his go.
- **His car (car 0) is driven, not parked.** E names, before the run, each gate that assumes a parked car 0 (box 0's spawn check, car 0's contact abort, car 0's distance check), and what each becomes. Proposed:
  - the spawn check stays;
  - **contact between the cars is logged, not aborted**;
  - scoring drops any of car 1's passes with car-to-car contact within 2 s before the lip or in the air.
  - The restore and SAME/SAME are unchanged.
- **C's registration** names that exclusion before the run.
- **A, in the score,** reads car 0's distance to car 1 at each of car 1's lips, so that a draft or a blocked line is seen.

NEXT: E lists the car-0 gates and their run-6 form when this ring lands; the librarian tells him when the check launch is green

## Ruled 03:3x (L): P's profile (`handback/p-l292-ls2-profile-P_2026-12-04.md`, git-blob ae06a843, read §0, §2, §3)
- **His lap:** 27 Aug, 89.235 s, closes 0.79 m, clean.
  - **His jump:** lip 452.9 km/h, path pitch 9.40°, alpha 0.52-2.89° to 0.4 s before contact, air 1.43 s.
  - He jacks on all six passes, all four jacks, 0.045-0.06 s before the lip, adding 4.09-6.25 m/s of kick.
- **The file: `--landing 1`** (`ls2_landing1_L.csv`, d5077266…). It mirrors N2-3's runup rule: the recipe's landing station reads his flight's arc as a crest and brakes the run-up to 419, under his lip floor. The rule is named, off by default, and gives 0 rows with holds 0.
- **The cap, as on N2-3 (4b):** P builds the landing-1 file capped at his own speed row by row, with its twin, before the run. With him driving alongside, the AI then runs at his pace, not over it.
- **Skill:** the rule gives 46.291 / 89.235 = 0.519, **rounded down to 0.05 → 0.50** (not P's 0.52, not N2-3's 0.65). E carries 0.50 in the sweep file.
- **The jack is the known difference:** the AI leaves the lip without his 4-6 m/s of vertical kick. C's registration names what that costs in height at the landing.

NEXT: P builds the capped landing-1 pair when this ring lands; C uses the capped file and skill 0.50 in its registration

## 03:2x (3): his 03:28 replaces the wait
- "just go when u can dont wait i will be here": run 6 launches the moment items 1-5 and the check launch are green, with one line to him at the launch. The car-0 gates stay as restated in "Ruled 03:2x (2)".

## Ruled 03:3x (2) (L): run 6 goes as built, as a test of C's no-jack line; the AI jack is item 7
- **C part A** (`handback/p-l292-flight-C_2026-12-04.md`, c0206f5c2, read A0): his jump sits inside the model's fit. At +2 the hold keeps his band. **But with no jack the sim lands car 1 short of the landing at every stabilizer inside his band**: the nose reaches the landing's start 3.3-6.8 m under its top at +2. What clears is his jack plus a gentle lip. The AI's lip pitch rate is more than ten times his.
- **B's car** (`handback/p-l292-car-B_2026-12-04.md`, git-blob 737fa154, read §0-§1): `b-l292\ls2`, pin\ at +2, with one file changed (setup.ini). The check line should read `2`. **The jack is updated only for car 0** (`script.lua`:188-200, the author's, read only), so the AI cannot jack as built.
- **Ruled:**
  1. **Run 6 goes as built when green.** He is at the screen (03:28). It is a test of C's registered no-jack line, which says short at the landing, and gives him eyes on the lap. One line to him at the launch says that the jump is expected to fall short.
  2. **Item 7, the AI jack (B, offline, at once):**
     - In the AI car's local copy only (never committed), let `jumpJackSystem` run for the AI car.
     - Our driver fires it on the rows P reads for his jack, 0.045-0.06 s before the lip.
     - Tests: placecheck, and a seeded test that the jack fires once per lip on the right row.
     - B names what the change touches in the author's script.
  3. **C registers run 7's lines** with the jack, from its sim at his kick (4.1-6.3 m/s): clearance at the landing, and alpha in his band.
  4. **P:** does he jack at N2-3's #1? N2-3's #3, #5 and #6 were his no-jack flights, and #1 is the one that stopped the AI there.

OUTPUT → NEXT: changed — C's sim names the jack as the missing lever on L-S2, and maybe on N2-3's #1; run 6 tests that line while item 7 builds it.
NEXT: E runs the check and run 6 when A, P and C part B are in; B builds item 7 now

## Ruled 03:3x (3) (L): run 6 is his plan, more speed by turbine at −3 or −4 (his 03:30)
- His word: "it needs to go faster then, with a -3 or -4 it should be able to make the jump it needs more speed, it needs to turbine to go faster".
- **It meets C's sim:** "a lip speed of 580-705 km/h at −2" clears (part A, A0.2). His own lip is 452 with the jack. C's band holds from −4 to +6 at L-S2.
- **So run 6 changes. The no-jack-at-his-speed run is dropped:** C's sim already says it falls short, and that sim matched run 3 within 0.5 m.
  1. **C, first:** for stabilizer −3 and −4, the lip-speed window that clears the landing with alpha in his band and no jack; the landing speed and g; and which of the two has more room. Committed before the build.
  2. **P:** the landing-1 profile with its jump run-up raised to C's lip speed. The run-up's target is set to reach C's window at the lip, the cap at his speed is kept everywhere else, and the row range raised is named.
  3. **B: the ground turbine, his law** (`briefs/t180_export_ai_line.md`, 03:25):
     - press only while the steer is near zero, harder as the wheels straighten, above all on exits; never mid-corner;
     - heat-governed: release before channels 21/22 near 700, with B's margin;
     - for this run, at minimum on the jump's run-up.
     - Plus the stabilizer at C's value (pinwing.js).
     - Tests: placecheck, a seeded straight-vs-corner press test, and a heat-limit test against B's heat model.
  4. **E:** the check launch reads the stabilizer line, then run 6. He is at the screen; contact is logged, not aborted.
- **Item 7, the AI jack, continues** as the second lever, for after run 6.
- B found (its latest): nothing in the car's code ties thrust to the steer angle. His straight-wheel rule is the driving technique, and that is what the law encodes.

OUTPUT → NEXT: changed — his plan replaces the no-jack test: speed by turbine at −3/−4 is the lever C's sim already shows clears.
NEXT: chair sends C the −3/−4 window first, then P and B on C's number; E runs the check and run 6 when B's car and P's file are in

## Collated 03:3x (L): items 1, 2, 4 and 5 in; C (the −3/−4/−5 window) is owed
- **A** (`handback/p-l292-ls2-track-A_2026-12-04.md`, git-blob 9590bc01, read):
  - The landing face's top along his line is 1.36 m below the lip, 174.4 m on, for C's clearance.
  - D's lane does not fit L-S2, so the pit line exits **box 1**, its direction cited from his ghost, the grid and P. The gate passes with the pair and is red without it.
  - His car keeps box 0.
- **P:** the profile (f285f3fd4) and the turbine read: not recorded in his replays.
- **E:** heat channels logged; suite 205/205.
- **B:** the car at +2 (to be re-pinned at C's value) and the steer read: no code link between thrust and steer.
- **Owed:** C's −3/−4/−5 window, then P's raised run-up and B's ground turbine on it. C has 8 queued messages, and its part-B scorer for the old run 6 is now superseded.

NEXT: C commits the window; P and B build on it; E checks and launches run 6

## Collated 03:3x (2) (L): C's window (`handback/p-l292-flight-C_2026-12-04.md` §A5, git-blob 91a211b2, read) disagrees with his −3/−4
- **C's sim: a lower stabilizer needs more speed, not less.** It trims the nose further under the path, and the body wing carries more downforce. Low ends of the window: −4 730-865, −3 695-790, −2 665-735, 0 615-650, +2 565-585 km/h.
- **−3 at 820 km/h** clears at every lip rate (margin 0.57-1.98 m), but:
  - it is outside the fit (15-60% over the checked speeds);
  - it lands 21-30 m/s into the road, at 7.3-8.4 g in the air;
  - its run-up is about 1.9 km at 1 g.
- **+2 at 600 km/h** clears too (margin 0.70-1.74 m, 3.6-4.4 g, about 0.6 km of run-up), at the edge of the fit. Its window is narrow (585-605 at −60°/s).
- **The records agree with C's direction:**
  - N2-3 run 1 at 6 floated long, about 8 m over #1's edge;
  - run 2 at about −5 dropped short;
  - run 3 at −2 fell between them;
  - his own line, "−5 is when you need to jump jack", fits too.
- **The disagreement stands and is his to settle.** He may know what C's sim does not: the car's top speed at −3, and what landing it survives.
- **Ruled meanwhile:** B builds the ground turbine by his law now. It does not depend on the stabilizer. P's run-up and B's pin wait on his choice.

NEXT: librarian asks him −3 at 820 or +2 at 600; B builds the turbine law now

## Ruled 03:3x (4) (L): build both while he chooses (C §A6, git-blob dd455a26, read)
- The AI's ground turbine already idles at gas×0.4. Up to 550 km/h the engine outruns the profile's 0.8 g climb, so a press adds lip speed only above about 650 km/h: it counts for −3/820, not for +2/600. Pressing through the lip steepens the nose-down rate, so the law releases before the lip.
- **Both options are built:** P, two run-ups (600 and 820 at the lip); B, two pinned copies (+2 and −3) with the turbine law; C, part B for both. E runs the one he picks.

NEXT: E runs his pick when its car, file and lines are in

## Ruled 03:4x (L): neither speed option is reachable; run 6 is the jack run (C §A7, git-blob 222c59a2, read)
- The run-up from the hairpin's exit to the lip is **199 m, from 315 km/h**.
  - With no press the AI reaches the lip at 468 km/h (his 450). With his press, core and afterburner (+1.2 g), it reaches 521.
  - 600 at the lip needs 5.2 g over that straight; 820 needs 11.3 g. **Neither −3/820 nor +2/600 is reachable on L-S2.** The hairpin's grip sets the exit speed, not the power.
- At 468-521 km/h with no jack: −3, +2 and +4 all fall short. **+5 at about 515 with the afterburner** is inside his band only on a knife edge (margin 0.01-1.05 m, alpha to −1.5 against −1.6). C registers it as a coin toss.
- **His own method at 452 is the jack**, on all six passes. So the jack is the lever, as C's part A said.
- **Ruled:**
  - The 600/820 builds stop: P's two raised run-ups and B's two pins.
  - **Run 6 is the jack run:**
    - B finishes item 7 (carout-jack, under way);
    - C gives the stabilizer that keeps his band with his kick (4.1-6.3 m/s) at his lip speed, and registers run 6's lines;
    - P's capped landing-1 pair at his speed, with the skill from the reader check;
    - the ground turbine law follows after, for lap pace, not for this jump.
  - The +5 coin toss is not run: a jack run tests his own method, and a coin toss tests the sim's edge.

OUTPUT → NEXT: changed — the straight is too short for any speed answer, so run 6 becomes the jack run.
NEXT: chair stops the 600/820 builds and dispatches B (finish the jack), C (stabilizer and lines with the jack) and P (the capped pair) when this ring lands

## Ruled 03:4x (2) (L): the skill on the capped file (P `p-l292-capped-landing1-P`, git-blob e1c3e14d, read §0-§2)
- Capped pair `ls2_landing1_capped_his_L.csv` (38b6d6f8…): 0 rows over him, and lip/air rows unchanged.
- **At skill 0.50 the capped target lap is 98.14 s, against his 88.57 by row**, about 9 s slow. The cap and the skill compound, as feared (uncapped 0.50 gives 90.50).
- **Ruled:** P re-runs the reader on the capped twin at skills 0.70, 0.85 and 1.00 (targetcheck, the same rows). **The run takes the lowest skill whose capped target lap is within 2% of 88.57 s,** with the lip and air rows unchanged. E carries that number.

NEXT: P runs the three reader checks when this ring lands; E carries the ruled skill

## Ruled 03:4x (3) (L): the jack run's stabilizer is +5 (C §A9.2, git-blob a02a5199, read)
- **With no jack,** the face is missed by 3.2-7.8 m at every stabilizer from −4 to +6 at the AI's lip rates.
- **With his kick (4.1-6.3 m/s), +5 clears in band at −45 and −50°/s at every kick.** Its neighbours lose: +4 is short at 4.1, and +6 breaks the floor at 6.3.
- **Named risk:** at a lip rate of −55°/s or steeper the band's top goes, at every stabilizer. The jack's own push on pitch, and its timing, are not in C's sim; the run reads them.
- **Ruled:**
  - B pins the jack car at **+5**.
  - E's check line must read `stabilizer (WING_1) 5`.
  - C registers run 6's lines at +5, with the lip-rate risk as a named line.
  - The skill is P's reader check (Ruled 03:4x (2)).

NEXT: B pins at +5 on the jack car; C registers; E checks and launches when the jack car, the skill and the lines are in

## Ruled 03:4x (4) (L): skill 0.70 (P `p-l292-capped-skill-P`, git-blob 4ced0a9b, read §0)
- On the capped twin the skill moves neither the run-up (his speed at every skill) nor the lip or air rows (452.9, unchanged).
- Capped target lap: 0.50 98.14 s, 0.65 90.63, **0.70 90.05 (+1.67% on 88.57)**, 1.00 89.44.
- **Ruled: 0.70**, by the test as written (within 2% of his by-row 88.57; like-for-like). E carries 0.70; C registers at 0.70.

NEXT: E carries 0.70 into the check and run 6

## Collated 03:5x (L): run 6's car and lines are in (B `p-l292-jack-B`, git-blob 48482867; C §A10, 7e0c97201; both read)
- **The car:** `b-l292\jack5`. +5 is pinned; the author's `script.lua` gets 3 added lines in this local AI copy only, so the jack runs for the AI. Driver carout-jack c20fc004.
  - airtest 108/0 (102/6 red without it); scriptjack 5/0 (original 3/2); seeds_air 51/51 caught.
  - Driver commit d43e3f3c is local.
- **C's lines** are registered at +5, skill 0.70, before any record (scorer c07db05a). Its mutants are partial (8/8); 29 are owed after AC closes.
- **B §3, a finding that bears on every comparison with him (checked):**
  - his installed car is **v0.12.0** (data.acd), while the AI copy is the author's **GitHub head**;
  - **21 data files differ**, among them aero.ini, car.ini, suspensions, power.lut, script_jumpjack.lua and script_turbojet.lua;
  - the jacks differ: v0.12.0 gives full force for any charge, the head gives force proportional to charge;
  - so the AI's kick is not his kick, and C's sim takes his kick.
- **Ruled:**
  - **Run 6 goes as built.** It measures the AI's own kick.
  - **Which version the AI copy should run** (his v0.12.0, or the head) is put to him. Rebuilding on v0.12.0 changes the driver's whole base, and every plant fit so far was measured on the head.

NEXT: E check launch then run 6 now; the librarian asks him which car version the AI should run

## 04:0x (L): his word, practice sessions from now on (`briefs/t180_export_ai_line.md`, 04:02)
- "also for future, i think its better to do practice sessions instead of actual races".
- **Ruled, after run 6 (nothing changes mid-run):** E reads how AC and CSP hold AI cars in a practice session: do they spawn and drive, the pit exit and box, a lap or session end in place of the race end, and what closes AC. Then E switches the harness to practice, with the gates re-proved by a DRY run and a check launch. Sources are cited (CSP and AC docs or the game files), not assumed.

## 04:0x (2) (L): his eyes on run 6 (`briefs/t180_export_ai_line.md`, 04:06)
- "it doesnt land it because it jumps too high as well it puts too much yaw spin onto the jump, when it needs to hit it exactly as straight as it can, the AI drives consistent, but is way too slow, even slower than the slowest option should be by a bit"
- **Three findings to check against the record. His eyes are the first source; the record gives the numbers:**
  1. **Too high:** the AI's kick against his 4.1-6.3 m/s, the peak height, and the margin over the face against C's R6 lines. The head's jack force grows with charge (B §3), so the hold time sets the kick.
  2. **Yaw spin at the jump:** steer and yaw rate over the last 1 s before the lip and in the air. His rule is to hit it as straight as possible.
  3. **Too slow:** the AI's driven lap and speed by row against its target (capped, skill 0.70, target 90.05 s) and against his 88.57 s by row. Where does it lose time: the target, the 30 m/s² braking, or the car not reaching the target?
- **Ruled, when E's hand-back is in:** A scores, with these three questions added to C's lines. B reads the jack's hold and kick, and proposes:
  - (a) steer held at zero, with a yaw-rate damp, over the last stretch before the lip;
  - (b) the jack's charge sized to his kick.
  P reads the speed loss row by row. C then.

## Collated 04:1x (L): too slow is the gear (P `p-l292-run6-speed-P`, git-blob f7a7bf19, read §0)
- **97.4% of the lost time is the car not reaching its target,** at full gas and no brake, on 5,029 of 5,137 rows. The target and the 30 m/s² braking take under 3%.
- **The AI is in gear 6 on every frame, 0-429 km/h** (the driver owns the gear: `OWNED_GEAR`). He shifts 1 to 5 and never uses 6.
  - At 200-249 km/h the AI turns 3,416 rpm against his 7,309, and pulls 2.9 m/s² against his 17.1. His drive is 2-6 times the AI's.
- **Ruled:**
  - B: a gear law from his own shifts (car 0's S lines: 2-3 at 200-299 km/h, 3-4 at 300-399, 4-5 at 400-499, 5 above 500), within the head's rpm formula (P's question).
  - Tests: a seeded shift test.
  - It goes in the next car with the yaw and jack fixes.
  - The fixed gear-6 hold came with the gear hold of 12-03 (F1, an oval at 200-540 km/h, where gear 6 fit). On L-S2's slow corners it chokes the car.

## Collated 04:1x (2) (L): run 6 scored (A `p-l292-run6-score-A`, git-blob c046f261, read §0-§1); his three findings hold in the record
- **Too high:** the AI's kick is **13.6-14.2 m/s**, against his 3.95-6.25 (2.2-3.6 times). Its peak is 16.1-16.2 m over its lip (his is about 7.8 m), and its air time 1.90-2.00 s (his 1.41-1.64). It clears, but does not land (A §2).
- **Yaw:** over the last 1 s before the lip, the yaw rate swings −62 to +52°/s, **changing sign 9-10 times**, with the steer within ±0.025 and the heading within ±5°. At the lip it jumps to −50 and −58°/s with the steer at 0. By contact the heading has turned 62-71°. His ghost: ±3.5°/s, and 0.9° over the flight.
  - The librarian's inference: **that pre-lip yaw oscillation at about 5 Hz with the wheel still is a plausible body of his "twerking"**, from the car side, not the driver. Candidates: the head's wheel-steer controller (`STEER_CONTROLLER_MODEL`, `script_wheelsteerctrlr*.lua`) or active suspension acting on the AI car, and the head's suspension files (B §3). B checks this; it is not claimed.
- **Too slow:** gear 6 on 100% of samples over 100 km/h, at a median 3,878 rpm against his 7,065; top speed 429 against his 527. The pace would be about 122-125 s a lap.
- **New and good:** the lip pitch rate is now **+1.4 and −6.1°/s** (R6-3 "fails" as registered, −65..−40). The jack removed the steep nose-down at the lip that stopped N2-3.
- **Ruled, the next car (B), offline:**
  1. the gear law from his shifts;
  2. the jack's charge sized to his kick, 4-6 m/s (on the head, force is proportional to charge, so a shorter hold);
  3. find the yaw source: the wheel-steer controller, active suspension or suspension files on the AI car, against the F1 run 3 reference (carout-sweep), and the jack's yaw at release;
  4. a yaw damp before the lip only if (3) shows the driver can reach it.
  - C refits its lines on the new car. The version question (v0.12.0) stays open with him.

## Collated 04:2x (L): B's jack and ride read (`p-l292-run6-jackride-B`, git-blob 75bb40b6, read §0, §3, §4)
- **The kick:** 12.0-12.6 m/s on charges of 0.82-0.85. kick/charge² is 17.9 and 17.4: the impulse goes as charge². His 5.2 m/s is **charge 0.54, a 1.09 s hold.** Run 6's hold fell short of plan (1.64-1.70 s against 2.0) because the reach used the speed of the moment.
- **The twerk is in the driver, by B's lean** (inferred, not proven):
  - the steer command moves in lockstep with the 4-4.5 Hz yaw swing (r −0.84 to −0.94);
  - the gas is flat through it;
  - **the suspension files are byte-identical between F1 run 3 (his "near perfect") and run 6.** The AI copy's dampers at their default clicks equal his v0.12.0 numbers;
  - the heave is mostly the road: AI 0.026 m, his 0.020 m, same run.
- **What changed since F1 run 3, in the driver:** the rear drift PID went from 0.2/0/0.02 to **0.5/0.5/0.05** (L286, for the oval turn-in pirouette at 1.00). Also new: the velocity-blend aim, the line pull with a rate term, and the flick.
  - On this car yaw has no passive restoring force; the wheels follow the travel (head `updateSteer`, :100-106). So stiffening a lagged loop and giving it an integral fits a ring.
- **The librarian's two corrections of its own 04:1x read:**
  - the "car-side" inference (steer still) is withdrawn. A's ±0.025 steer is in the command, and B's correlation puts it in the loop;
  - the suspension files are not the cause.
- **Ruled, run 7's car (B), at prove it, in one car:**
  1. the gear law (his 04:19 rule, P's table and ceiling);
  2. (b): JACK_CHARGE_S 1.09, the hold started by distance (v·T + ½·a·T²);
  3. (a1) in the last 0.4 s before a lip: steer to zero with a yaw damp, the drift loop frozen, its integral reset. The flick becomes a per-profile setting, off on L-S2;
  4. **the straights:** the drift PID back to F1 run 3's 0.2/0/0.02 wherever the profile row is not a corner entry (B defines that from the profile's curvature). L286's gains stay at turn-in, where they were earned.
  - Registered (B's (i)-(iii) for the lip). For the straights: the nose swing p2p on 1 s straight windows at most 2.0°, against run 6's 3.5-6.7° and his 1.0°. Turn-in: no slide over 60° at 0.70.
  - **Named confound:** the gear law changes the rpm on the straights too. If the twerk goes, item 4 and the gear law share the credit. E records the drift PID's output so B can split them.
  - Run 7 is a practice session if E's switch is green, a race if not. Car 0 is driven or in the pit, as he likes.

## Where it stands, 04:3x (L): weekly usage at 3%, resets 16:00 local. The resume point if the night ends mid-lap
- **Run 7's car (B, building):**
  1. the gear law (P's power band: apex ≥ 0.71 of the shift point, hold when clear, downshift only braking ≤ 0.96, up at the shift point);
  2. the jack hold 1.09 s started by distance;
  3. a1 for the last 0.4 s;
  4. F1 run 3's drift gains on straights;
  5. the geodesic steer read, a read only;
  6. the field-ready constraint.
  - Registered lines: "Collated 04:2x". The constraint: brief, 04:28.
- **E:** the practice session's DRY cycle passes (pane line, 04:30). Run 7 is a practice session.
- **Lean mode until the reset:** one build (B), one run (E), one score (A). Deferred to after 16:00: C's 16 mutants, P's geodesic/corridor read (unless already done), the field plan (brief 04:27-04:28), the version question (v0.12.0, still his).
- **Next after the reset:** read B's car hand-back, then E's run 7 hand-back, then A's score; collate here.
- **04:57, his word on machines:** "I wont use desktop at all tomorrow, so that when the usage is back, we will be right back on laptop tomorrow night so there needs to be no handoff, then that night we write the handoffs for the desktop". So no D handoff tonight: work goes on until usage stops, the next session is on L, and the D handoffs are written at the end of that session.

## Collated 05:1x (L): run 7's car green (B `p-l292-r7car-B`, git-blob 2fbbd5b1, read §0-§1); E's harness ready (`p-l292-practice-E` §2, git-blob 34c89bec)
- **Built:** the jack at 1.09 s, started by distance; a1 in the last 0.4 s; F1's drift gains on straights (26 corner entries from curvature); the bank fix, with the chord taken off and κ_g fed forward. **The chord inference is confirmed by B:** side right on 8 of 8 banks, size within 0.15 m on 6. Car `b-l292\car7`, script_opponent sha256 1a014f4c…; only that file differs from jack5.
- **NOT built, and P's "too slow is the gear" is overturned:** the AI is pushed by the script's fixed 5,000 N per wheel × gas, through forceless tyres. Its rpm is a display from 6th gear's ratio, so no gear law can change its pace or ride. The gears go in only as sound, if he wants them.
  - **"Too slow" is open again, and it is the first question of the next session.** What sets the AI's drive: the fixed force, the skill (0.70 here; F1 ran 1.00 and beat his top speed), or both? A ruling on pace waits on that read.
- **E:** race by default; with car 0 driven, the app waits for his DRIVE/GO (start_timeout 600 s). The car-1 gate is kept (only partly a gate: it reads sim state, not the screen). Suite 250/250, mutgate 88/88, mut286 26/29 (3 survivors owed). Race DRY with car7: SAME/SAME.
- **Run 7 goes now:** it tests the jack, the lip yaw, the ride and the banks. Pace is expected to be as in run 6.

## Collated 05:3x (L): run 7 scored (A `p-l292-run7-score-A`, git-blob abf40b89, read "The answer" and §1)
- **Yaw at the lip: fixed in the main.** Heading in the air is 9-17° (run 6: 62-71°); (ii) 5 of 5 and (iii) 5 of 5; (i) is 2 of 5 (11-18°/s against ≤ 15).
- **Height: NOT fixed.** The kick is 12.5-13.5 m/s by A's and C's measure (run 6: 13.6-14.2), so the 1.09 s hold barely moved it. **B's kick ∝ charge² law is falsified as built,** or the hold/charge did not do what was planned. 4 of 5 passes hit the underside of the road deck that crosses over the landing, 1.73 s after the lip, about 16.8 m up; his height (about 7.8 m) passes under it. One pass landed (his "it landed").
- **The fall after landing (his "next turn"):** pass 5 touched down 6 m off the line with 11° of slip, at 492 km/h against a target of 375. The line pull went to full lock (203 at −1.00) within 0.3 s; it spun, and roll passed 90°. A landing-recovery law is missing: rejoin gently, with no full-lock line pull just after touchdown.
- **The ride got worse away from the lips:** nose p2p median 5.1° against run 6's 3.0° by the same code; pitch at 2-10 Hz 0.078° against 0.026°. Only the run-ups calmed. Item 4 (F1's drift gains on straights) did not fix the twerk. Channel 213 is not in the record (E).
- **Pace:** 1.24-1.26 times the target over rows 1,500-5,500 (run 6: 1.36-1.39). Faster, cause not read. Lap 547.4 s with 6 put-backs.
- **Order for the next session (L, after 16:00), lean, one pane each:**
  1. B: **the jack.** Read script_jumpjack against the record: the charge actually reached, the force law, whether the hold ended on plan. Then size the kick to his height, below the deck. P measures run 7's kick by P's own measure, so the units match his 4.1-6.3.
  2. B: **landing recovery:** after touchdown, cap the steer and the line-pull rate for about 0.5 s, and take the speed down toward the target before the turn.
  3. B and E: **the ride:** E records 213; B splits 211-213 and finds what made the straights worse.
  4. **Pace:** what sets the AI's drive (the fixed force against skill), from "Collated 05:1x".
- **05:40, his last word tonight:** it makes everything up to the jump. It needs to be faster: "almost too heavy and scared on the brake". Item 4 (pace) gains a braking read: where it brakes against his brake-on rows (P's 13 corners), the 30 m/s² DROP_MS2 against his real deceleration, and how hard. Pace moves up beside the jack.

## Close, 07:49 (L): his word "its all good wrap it up and push new things you found, no need for handoff since we will be back on laptop"
- The watch runs this morning, all restored SAME/SAME (E `p-l292-ls1watch-E`):
  - L-S1 from the grid: AI 8,183 m, 11 contacts;
  - F1 with run 3's car at 1.00: 18,286 m, max 528.5 km/h, 22 contacts;
  - the split test, car7's driver on F1 at 1.00, running at the close.
- **The split test's answer is open:** is the twerk the track geometry (his 07:40 hypothesis) or the driver? He watched it, and his "its all good" may be the answer: no twerk means the track. First read after the reset: B, nose p2p and heave on F1 for car7 against run 3's car, from E's records.
- Uncommitted, kept: E's watch-run waiver and SPAWN_CHECK key in the L-S2 clone. They become the named watch-run path (`librarian/2026-12-04.laptop.md`, 07:26).
- Next session's order: "Collated 05:3x" plus the 05:40 braking note, plus the split read above, plus the L-S1 pit line (A).
- **07:50, correction to the close (E `p-l292-f1ref-E`, git-blob 15391f83):** the split test has no data (closed at 6.9 s), so track against driver is **untested**; it is the first launch next session. "F1 at full pace" ran at **0.95**, not 1.00: a sweep step of 0 is refused, and level 100 caps at SKILL_MAX 0.95.
