# Packet (on L; five panes): the AI driver on N2-3, its no-jack flights first

TIER: prove it (an AC run on an installed track with his car in the pit) — seen at once: no (a wrong profile or pit line shows only in a run); cheap to undo: yes for the offline parts, no for a run that touches his car or his settings

The lap id is lap-row.js's, given when the chair opens the lap. The librarian does not coin it.

**His words, 00:3x (L):** "yep, ready when ever you are to keep testing". Before that, at 00:28, he downloaded N2-3 and said "u can install it".
**Why N2-3 first:** his catch on D, 23:25 ("why didnt you test it on [TH] or [N2-3]?"). The plan is `loop/handoff_t180_2026-12-02-D.md`, "2026-12-03 23:2x (D), FOR L", its "Added 23:2x". C's flight model was fitted on N2-3's no-jack flights #3, #5 and #6 (`handback/p-d692-p5-B_2026-12-03.md`, B's Part 5 §4), so an AI with no jack should match them.

## What L has (checked by the librarian, 00:2x-00:3x)
- **N2-3:** installed in AC's tracks folder; byte-equal to his archive; 11 files; 12 pit boxes; **its ai folder is empty**. The folder name is in `C:\consonance-scratch\lib-local\track-key-L.md` only.
- **His four N2-3 replays:** in `C:\consonance-scratch\d693-transfer\x-replays\`. Only the 21 Aug one holds a clean lap (`p-d692-p5-B` line 225).
- **The car:** D's `final141air` (script b6926231, `carout-air`) is in `C:\consonance-scratch\d693-transfer\x-aicar\b-d693\final141air\`.
- **D's run records and scratch data:** `x-runs`, `x-scratch` beside it.
- **The code:** private clone `C:\Consonance\t180-ai-driver` at d1f972f. It holds `driver/` to carout-air, `harness/` with the spawn gate, the settings snapshot and the abort on contact, and `scratch-tools/` (D693's scripts; paths point at D's scratch).
- **C's flight model:** builder branch `d693-flight-model-c` f0a7276, on origin.

## The work, in parallel, all OFFLINE until item 6
1. **P, the profile.** Build N2-3's profile and AI line from his 21 Aug replay, by D's recipe (`handback/p-d693-p1ls4-P_2026-12-03.md` §3 and §4; scripts in the clone's `scratch-tools/P/ls4/`).
   - Include **the bank column** by §7's method, not the wheels' up vector (§7.2 says why).
   - Include the lip speed of each flight, with #3, #5 and #6 marked.
   - Check it against a second source as §1 did.
2. **A, the pit line.** N2-3 has 12 pit boxes and no pit line. Make a test pit line by D's method (`scratch-tools/A/pitline693*.js`, `handback/p-d693-p2b-A_2026-12-03.md`), with its direction cited. His car spawns in a box off the AI's path.
3. **B, the car.**
   - Stage `final141air` on L as D built it: sha256 of the script against b6926231…, `placecheck.js` on it, and the guards present: still-car settle, tow sanity, tow force at the origin.
   - Then read the stall: a hold whose game reset never comes (Ruled 21:5x item 4).
4. **E, the harness.** Stage the clone's `harness/` on L for N2-3, with:
   - the spawn gate (his car in a pit box, or no run);
   - the settings snapshot and restore;
   - the abort on contact with car 0;
   - the gate on scratch lines.
   Run a dry cycle only.
5. **C, the registration.** Before any run, register, in the words of the line, how car 1 flies #3, #5 and #6 at his lip speeds with no jack, against his own figures in `p-d692-p5-B`. Then write and register the timing design from your stop note (`handback/p-d693-p4-airrun-C_2026-12-03.md`, last section): re-predict the landing through the flight. The design is not built in this packet.
6. **The run (E with B), only when items 1-5 are green and rung:**
   - on N2-3, one car, skill as C registers, his car in the pit;
   - AC is closed before, and his settings restored after;
   - he watches if he is at the screen.
   It is scored against C's lines and B's guards. Nothing else runs in AC meanwhile.

## Rules (carried)
- Labels only (N2-3, L-S4, TH) in every committed file. No author files in any repo. His tunes stay unopened.
- The tasklist check gates each AC launch in the same command.
- A pane copies D's scratch paths to L's own; nothing writes under `d693-transfer\` (it is the as-received copy).
- Every hand-back says what was checked and what was inferred, and ends with `NEXT:`.

NEXT: chair dispatches items 1-5 to P, A, B, E and C at once; the librarian collates each ring; item 6 waits on all five

## Ruled 00:4x (L): the run uses P's runup-1 profile (`handback/p-l291-n23-profile-P_2026-12-04.md`, git-blob 352eab68, read)
- **The file:** `C:\consonance-scratch\p-l291\n23\n23_driven_lips_bank_runup1_L.csv` (sha256 5848418e…), with the AI line `n23_ai_line_L.csv` (sha256 edc64aca…).
- **Why:**
  - On the recipe's file (fc705ee2…), the AI reaches #3 at 525.8 km/h and #5 at 444.4. C's windows are 534-590 and 571-631 (`handback/p-l291-n23-registration-C_2026-12-04.md` §1). By C's §3 VOID rule, both passes would be void and the run would score #6 alone.
  - With runup 1, the rows before the lips read 561.9 and 601.0, and the other six lips are unchanged.
  - P measured #5's ramp mesh straight; the brake was the profile reading his car running off the ramp's end as a crest.
- **Kept knowingly:** #8 still brakes on a real crest (about 327 km/h at its lip against his 406). #8 is not one of the scored flights.
- **C's registration stands** as written (§3, N1-N4, VOID rules). Its risk note for E and B is carried to item 6: a PAST pass on #3 or #6 may crash and tow.

OUTPUT → NEXT: changed — the recipe's own file would void two of the three scored flights, so the run takes the runup-1 file.
NEXT: chair passes this ruling to A and E when their rings land, and item 6 waits on A, B and E

## Collated 00:4x (L): all five in
- **P, the profile** (`handback/p-l291-n23-profile-P_2026-12-04.md`, git-blob 352eab68): ruled above. The runup-1 file is the run's file.
- **A, the pit line** (`handback/p-l291-n23-pitline-A_2026-12-04.md`, git-blob 622439e1, read): `C:\consonance-scratch\a-n23\out\pit_lane.ai` and the driver's 1 m CSV `t180_pit_N23.local.csv`. His ai/ folder is untouched (0 files). E's gate PASSES with the pair and is red without it. With one AI car only box 1 is used; more cars were not tested.
- **B, the car** (`handback/p-l291-car-B_2026-12-04.md`, git-blob 900ed192, read): `final141air` staged in `b-l291\staged\`. Script b6926231, rebuilt byte-equal on L; 140 of 141 files rebuild byte-equal, the one other differing only in its compile-time text; placecheck and the three guards green. The stall test (H-A against H-B) and the app teleport are registered, not built; E's 30 s stall end covers this run.
- **E, the harness** (`handback/p-l291-harness-E_2026-12-04.md`, git-blob bb85c80c, read): 171/171; all four guards shown firing on copies; his live files 0 of 487 changed; `n23-run.cmd` runs DRY end to end.
- **C, the registration** (`handback/p-l291-n23-registration-C_2026-12-04.md`, git-blob a5bcb841, read): N1-N4 with VOID rules and the degenerating conditions; C's lean is that N1 fails model-early and N3 holds (car 1 does not fly them as he does).

## Ruled 00:4x (2): item 6, the run
1. **The profile file is the runup-1 file without its bank column.**
   - A found (§4) that carout-air's reader refuses the ten-column header. The car's air script does not read the bank yet (P's D693 §7.5, "Not done"), so the column carries nothing for this run.
   - E writes the nine-column twin of `n23_driven_lips_bank_runup1_L.csv` (sha256 5848418e…) by dropping column 10. E checks the first nine columns equal the source's on every row, and gives the twin's sha256.
   - The reader that takes the bank column is next lap's, with the timing and the yaw.
2. **The skill is 0.65.** That is C's §4 rule (his 266.502 s over the model's 177.238 s at skill 1.00 = 0.665, rounded down), from P's §2 figure.
3. **The car** is B's `b-l291\staged\` copy, placed by E's script. **The pit pair** is A's. **The gate** runs on the twin, A's pair and the car before the launch, and its red stops the run.
4. **One car, his car in box 0, AC closed before.** The tasklist check gates the launch in the same command. Restore and the SAME/SAME read come after.
5. **His eyes:** he is at the screen and said "ready when ever you are". E rings the chair one line before the launch so he can watch.
6. **Scored by:** C on N1-N4; B on the guards and stops; E on the files and the restore. C's risk note stands: a PAST pass on #3 or #6 may crash and tow.

OUTPUT → NEXT: changed — the run's profile drops the bank column the car cannot read yet, and the skill is 0.65 by C's rule.
NEXT: chair sends item 6 to E (with B) now; E rings one line before the launch

## Collated 01:1x (L): the N2-3 run, scored (C `handback/p-l291-n23-score-C_2026-12-04.md`, git-blob 9e7808cc; B `handback/p-l291-n23-guards-B_2026-12-04.md`, git-blob 726c04c7; E "Item 6", git-blob 8d84cebe; all read)
- **His car: untouched.** 0 collisions, moved 0.00 m. Restore SAME/SAME; N2-3's folder byte-equal.
- **Car 1 reached #3 (twice), #5 and #6. It completed no lap; the furthest it got was row 23893, after #6.**
- **The flights: the AI flies long, nose up.**
  - From about 0.3 s after the lip, alpha goes to −9 to −15° (the nose over the path). He never has it 2° over on these three.
  - Air times: #6 2.99 s against his 1.57; #5 1.31 against 0.65; both #3 passes reached the 3 s cap, against his 1.64.
- **Scored: one pass of four valid (#6).**
  - N2, N3 and N4 HOLD (1 of 1).
  - N1 FAILS model-LATE, +0.184 s, against C's lean of early. N1′ fails.
  - The degenerating line "N1 misses both ways with no pattern" is open, not cleared.
- **The lips were slow on #3 and #5** (428, 445 and 469 km/h against windows from 534 and 571), even on the runup-1 file. C's §4 named the reason in advance as the risk: the climb from speed × skill at 8 m/s², and the car's drive above 350 km/h, unread. #6 was in its window, at 537.5.
- **The guards (B):** the settle held 3 of 3, the kick cure held, and the tow sanity check refused rightly. Two things are new:
  - **(i) The 3 s flight cap makes a false "stuck"** on a flight still 27-30 m up.
  - **(ii) A hold whose release cannot be met never ends:** the car came down 75-100 m under its road, and the game never reset it (stalls 5-6, about 75 s, at rows 14769-14779).
- **H-A/H-B:** NOT RUN as registered. Put-back 1 refutes H-A in its general form, and H-B fits every case.

## Ruled 01:1x (L): the next car, in parallel (offline first; one run after)
1. **C: air pitch.** Design the pitch hold for the flight: keep alpha within his band (−1.6 to +5.6° on #3, #5 and #6), by the stabilizer, the gas, or both. Register it before the build, with his band as the bar. **His stabilizer on N2-3 is asked of him** (his tune for it is unopened). C designs so that his answer changes the trim, not the design.
2. **B: the 3 s cap and the endless hold.**
   - A flight ends at contact or at the profile's landing row plus a margin, not at a fixed 3 s.
   - A hold whose release cannot be met ends within a bound.
   - The pedal test stays registered and unchanged.
3. **E: the app teleport** (B's option 1, `physics.teleportCarTo` to the pits), for a hold past its bound. Built in the app, offline-tested on copies.
4. **P: the slow lips.** From the record, read why car 1 reached #3 and #5 120-150 km/h under the profile's lip row: the run-up climb against the car's drive. Say whether the profile or the car holds it back.
5. **Then one run** on N2-3, the same gates, his eyes.

OUTPUT → NEXT: changed — the run shows the AI floats nose-up on every flight and reaches two lips slow; it is not a landing-timing problem first.
NEXT: chair dispatches C, B, E and P items 1-4 at once when this ring lands; item 5 waits on all four

## Collated 01:2x (L): the slow lips (P, `handback/p-l291-slow-lips-P_2026-12-04.md`, git-blob e8eafb8c, read)
- **The car loses it in the banked corner before each ramp, not on the climb.** On #3 (twice) and #5, it drops 160-240 km/h there, sliding 6-21° at 5-9 g with the gas at 0.6-1.0. On the ramp it then gains faster than he did (2.28 against 1.63 g at #3).
- **The profile adds to it at #3:** the corner target, model × 0.65, is 26% over his speed there (522 against 414).
- **At #5 the target was under his speed** (506 against 554) and the car slid anyway, with the steer command sawing every 0.15-0.3 s.

## Ruled 01:2x (L): item 4b, for the same run as item 5
- **P builds a profile whose target is capped at his own 21 Aug speed, row by row** (the target is the lower of the two). The flight rows and lip floors are unchanged, and labels only. It is offline, with the reader check and the twin.
- **Why:** P's own separating test. If car 1 still slides at his speed in the corners before #3 and #5, the cause is the car (grip or the line law), not the profile.
- **Not in this run:** the steer sawing at #5 is B's to read after the run, with the tyre slip if the harness can record it (P §0 item 2).

OUTPUT → NEXT: changed — the slow lips are the corners before the ramps, so item 5 runs on a his-speed-capped profile, to separate the car from the profile.
NEXT: chair sends P item 4b when the B, C and E rings are in

## Collated 01:4x (L): items 1-3 in (item 4 above)
- **C, air pitch** (`handback/p-l291-air-pitch-C_2026-12-04.md`, git-blob 99907249, read §0-§1): the float is a weathervane. Its fit is R² 0.949 on 12 flights, and its trim is −7.17° at stabilizer 6. The turbine alone cannot hold his band (99 of 486 sim cases). The stabilizer moves the trim about 0.76° a step (inferred from the aero tables). At **−2**, stabilizer plus turbine hold keep alpha in his band in 1,107 of 1,134 sim cases, lip to 0.4 s before contact. The part is in `c-l291\hold\` as a diff against b6926231, with `set_stabilizer.js`.
- **B, carout-land** (`handback/p-l291-land-B_2026-12-04.md`, git-blob 7bd2148d, read §0, §3, §6): script 21dbc577…
  - A flight ends at contact, or 400 m past the profile's landing row, not at 3 s.
  - A hold not released in 10 s publishes **209 = 8**.
  - landtest is red on carout-air and green here; seeds 15/15; the old guards' tests still pass.
  - It is on the private worktree branch `l291-land` (ad87828, not pushed).
- **E, the teleport** (`handback/p-l291-teleport-E_2026-12-04.md`, git-blob 73d9f6b7, read): 192/192. Its signal is a stub until B's.
  - The L-S4 pit point E found in the private repo is zeroed and pushed (c5d94cd), by the librarian.

## Ruled 01:4x (L): B's three choices, the merge, and the run
1. **B §6.1, body contact past the air rows: KEPT.** A car on its side on its road is not in flight.
2. **B §6.2, past the bound with no app: as built for now** (held at 209 = 8). No race of his runs this car without the harness yet. The second bound is decided before that changes. Open.
3. **B §6.3, after "past the landing": the ground law, as built.**
4. **The merge (B):** apply C's diff onto carout-land, and set the AI car copy's stabilizer with C's `set_stabilizer.js`: **−2, unless he answers first**. Then run placecheck, landtest, airtest and C's part tests on the merged script, and give its sha256. **C reads the merged script** before the run (its own §3 merge check).
5. **E:** set the app's constants to B's signal (`209, 8, 0`) and re-run the app's tests.
6. **P:** item 4b, the profile capped at his own speed row by row, with the nine-column twin.
7. **Then the run (E with B)**, with the same gates as run 1: the merged car, P's capped twin, A's pit pair, skill 0.65, his car in box 0, his eyes, and one line to him before the launch.
   - **Registered before it (C writes it):** the share of passes on #3, #5 and #6 with alpha inside his band to 0.4 s before contact, and the air time against his. Also whether the corners before #3 and #5 still slide at his speed (P's separating test).

OUTPUT → NEXT: changed — the lever is the stabilizer and the run is one car built from two parts, so it waits on the merge and C's read.
NEXT: chair dispatches B (merge), E (constants), P (4b) and C (the run's lines, then the read of the merge) when this ring lands

## Ruled 01:5x (L): #5 in run 2 (P's flag, `handback/p-l291-capped-profile-P_2026-12-04.md`, git-blob 2222773a, read)
- P's capped twin is `C:\consonance-scratch\p-l291\cap\n23_capped_his_L.csv`. Checked: 0 ground rows over his speed, and 0 lip or air rows changed.
- **#5's run-up is unchanged by the cap**: its target was already under his speed (506 against 554), and run 1 slid there anyway.
- **So #5 is not a test of the profile.** P's separating question for #5 is answered by run 1: the target was under his speed and the car slid, so that is the car (grip or the line law), not the profile. In run 2 the cap tests the corner before #3 only.
- **For C's run-2 lines:** register #5's lip as expected under its window again. Its flight is then VOID for the band lines by run 1's rule. Report its alpha anyway, unscored, as run 1 did for the void passes.
- **The steer sawing at #5** goes to B after run 2, with the tyre slip if the harness can record it.

OUTPUT → NEXT: changed — the cap can only separate the car from the profile at #3; #5 is already shown to be the car.
NEXT: chair passes this to C before C seals run 2's lines, when the merge is in

## Ruled 01:5x (2) (L): B's merge stop (`handback/p-l291-merge-B_2026-12-04.md`, git-blob db02cc20, read §0-§3)
- **The state:** the merged script (sha256 bae796e6…) passes placecheck, landtest, both of C's part tests and the compile. airtest is red: it cannot load C's module, and with the module handed in, 6 cases fail. All 6 were written for the rule C's part replaces ("no alpha hold"). B hand-checked each against C's law.
- **§3.1 YES:** airtest hands the module in when the parts carry it, guarded so that cars without it are unchanged. That is a harness line, not a rule.
- **§3.2 (a), B's lean:** A ×3, P ×2 and G are amended by name to assert C's law, with hand-written values. That keeps airtest the test of the whole driver.
  - It is not a weakening: the rule changed at Ruled 01:1x item 1, and each case now asserts the new rule's output.
  - Each amended case is named in the commit with its old and new expectation.
  - **C reads the amended cases** along with the merged script.
- **§3.3:** then airtest, seeds_air and seeds_land on carout-pitch, then the commit (CARS.md row, README, CHANGELOG).
- Run 2 waits on this, C's read, C's lines and E's constants.

OUTPUT → NEXT: changed — the merged car is green but for tests written for the rule it replaces; they are amended to the new rule by name, and C checks them.
NEXT: chair sends B §3.1-§3.3 and adds the amended cases to C's read, when C's and E's rings are in

## Collated 01:5x (L): C's run-2 lines and read (`handback/p-l291-run2-lines-C_2026-12-04.md`; part A f51ac209f, the lines, committed before part B 889d354cb, the read); E's constants (`p-l291-teleport-E`, "Ruled 01:4x item 5", git-blob 197d749b)
- **C's lines are registered before the run, with the scorer fixed by its sha.** The read of B's merged script is CLEAN for C's part. C has not yet read the amended airtest cases (B writes them next).
- **E:** the app now fires on 209 = 8. Teleport 21/21 with 10/10 seeds; suite 194/194.
- **C's own flag (A §140):** C built the hold, chose −2, and wrote the scorer. **Ruled:** A, which has no stake in the hold, runs C's `score2.js` at its fixed sha on run 2's record. A also reads the air times and alpha at 0.4 s before contact directly from the record with its own few lines. Where A's figures and C's differ, A's file says so.

## Ruled 01:5x (3) (L): the order to run 2
1. B: Ruled 01:5x (2) §3.1-§3.3 (airtest takes the module; A/P/G amended by name; airtest, seeds_air and seeds_land; commit carout-pitch).
2. C: reads the amended cases.
3. E with B: run 2, with the same gates as run 1, the merged car at stabilizer −2 (unless he answers), P's capped twin, A's pit pair, skill 0.65, his car in box 0, and one line to him before the launch.
4. A, then C: score it as above. B reads the guards, and the steer at #5 with the tyre slip if the harness can record it.

OUTPUT → NEXT: changed — the scoring gains a reader with no stake in the hold, at C's own flag.
NEXT: chair sends B its §3 now; C reads the amended cases when B rings; E launches run 2 when C's read is in

## Ruled 02:0x (L): B's second merge stop (`handback/p-l291-merge2-B_2026-12-04.md`, git-blob e4e55db4, read §0 and §3)
- **Done and green:**
  - airtest is 96/0 on carout-pitch, carout-land and carout-air. On land plus the module with no hold, exactly the six amended cases go red.
  - seeds_land 15/15; C's mutants on the merged car 21/21. The merged script is unchanged (bae796e6…).
- **§3.1 YES:** settletest and towtest take airtest's guarded module line. B's diagnostic copies with that one line read 29/0 and 24/0, so no case changes.
- **§3.2 YES:** seeds_air reports the 9 old-block seeds as RETIRED on a car carrying the module (counted and printed, as fxtest does). Their code now lives in C's module, which C's mutants cover. The five that still have a driver line get the new-form seeds B lists.
  - B's "airtest catches all five" is inferred by hand. **The run of seeds_air decides it.** Any survivor is a stop, not an amendment.
- **§3.3:** then seeds_air on carout-pitch (B expects 39/39 caught, 9 retired), then the commit.
- **C reads the six amended cases** (B §1) and the five new seeds, at the same time as B's run.

OUTPUT → NEXT: changed — two more tests needed only the module line, and the old seeds retire with the rule they tested; the run still waits on seeds_air and C's read.
NEXT: chair sends B §3.1-§3.3 and C the read of B §1 when this ring lands; E launches run 2 when both are green

## Collated 02:3x (L): run 2 (E `p-l291-run2-E` 6ddfcf7f; B `p-l291-stab-holds-B` 91068bcf; C `p-l291-stabilizer-fit-C` 0872ae26; A `p-l291-run2-score-A` abe3fe49; all read)
- **The wing did not fly at −2.** Two fits agree: C's, and A's own code, which reproduces C's run-1 trim to 0.15°. The trim moved +7.9 to +10.4° from run 1, which puts N at about −4.4 to −6.4 (A) or −5.2 to −8.5 (C). The car logged −5 (`ac.getSetupValue('WING_1')`), while aero.ini says −2. Where −5 comes from is not found without his tunes (B stopped there).
- **Run 2 never reached #3** (furthest row 4,299). On all six #1 flights the nose swung past +5.6 (+7.0 to +8.1° at ~0.3 s, the jet at 0). The car flew 4.5-5.2 m under its lip, nose-down 12-14°, and met #1's far edge about 1 m under its top at +0.8 s. Five of six flights ended in body contact. Run 1, at 6, floated long over the same gap.
  - So the stabilizer moves the flight a lot, both ways, and −2 sits between the two runs. The plan is not refuted; it is untested.
- **The teleport works as built:** 3 of 3 within 0.005 s, put back within 0.007 s, then spent. B's falsifier did not fire.
- **Registered lines:** H1-H3 have no valid pass. C's degenerating item 4 fires as worded ("no valid pass at all"). L0 FAILS: the wing was not at the registered value. The run did not test the hold at −2.

## Ruled 02:3x (L): run 3, with the wing pinned and checked before the run
1. **B pins the wing in the AI car's own copy** so no setup can move it: `setup.ini` [WING_1] MIN = MAX = DEFAULT = −2 (inferred to clamp; the check below decides). B also adds one log line at the car's start giving `ac.getSetupValue('WING_1')`. His car and his tunes are untouched and unopened.
2. **E, a check launch first:** open AC with run 3's exact inputs, read the start line, and quit. Go only if it reads −2. If not, stop and ring: the source of −5 is then the question, and it goes to him.
3. **Then run 3** with run 2's inputs and the pinned car. Same gates; AC at will (his 01:59); one line at the launch.
4. **C re-registers for run 3 before it:** run 2's lines, plus #1, which is not a registered jump but is where run 2 broke. The line for #1: the car clears #1's far edge, and alpha's peak after the lip is written down in advance from C's sim at −2, with the record's +1° larger swing (A §2, C §0.6) named.
5. **Scoring as before:** A first, at no stake; then C; B the guards.

OUTPUT → NEXT: changed — the wing flew the wrong value, so run 3 pins it and proves the pin before it counts.
NEXT: chair dispatches B (pin + start line) and C (run 3's lines) when this ring lands; E's check launch when B rings

## Collated 02:5x (L): B's pin (`handback/p-l291-pin-B_2026-12-04.md`, git-blob df7cb78a, read §0)
- Car `C:\consonance-scratch\b-l291\pin\b_d691_t180_ai\`. Exactly two files differ from run 2's car (whole-tree sha256 compare):
  - `setup.ini` [WING_1] MIN = MAX = DEFAULT = −2 (e3d2e86b…);
  - the script, with 14 added lines for the start line (f660b6d7…).
- Tests are green on the pinned car. Driver commit ab17b4a6 is local.
- **Whether the pin holds the wing is inferred.** E's check launch decides it: go only on the start line reading "-2 … (nil: false)".
- C's run-3 lines are not in yet. Ruled: **E's check launch goes now**, since it is a check, not a scored run. Run 3 waits on C's commit of its lines.

NEXT: E check launch with pin\ now; run 3 when C's lines are committed and the start line reads −2

## 03:0x (L): he ended run 3 by hand
- His words (`briefs/t180_export_ai_line.md`, 03:04): he closed AC about 8 min in; he doubts the AI can complete N2-3; he did not watch where it failed.
- **Ruled:**
  1. E confirms the restore after a manual close: his settings SAME/SAME, N2-3 byte-equal. If the harness did not restore, E restores from the snapshot first. Then E writes the hand-back on the record as it stands.
  2. A scores the partial record with score3.js e785328b, and reads where car 1 got to: the furthest row, each stall and teleport, and #1 cleared or not.
  3. C, then B, as before.
- **Then the librarian brings him where it broke and a call**: stay on N2-3, or go to TH per D's order (N2-3 → TH → L-S4 flick).

NEXT: chair sends E the restore check and hand-back now; A scores when E rings

## Collated 03:1x (L): run 3 (E `p-l291-run3-E` 63458934; A `p-l291-run3-score-A` 9e0fdd4d; both read)
- **The pin held:** WING_1 read −2 at the start and on every air line. Restored SAME/SAME by the harness after his manual close.
- **Car 1 never got past #1** (furthest row 3,774; no registered jump reached).
  - On all 6 passes it met #1's far face (a near-vertical road face) at 0.77-0.81 s, the face's top 0.3 m under the car's centre, nose about 10° down, losing 106-245 km/h.
  - At row 3,770 the car is 3.3-4.2 m under its lip: about 1 m higher than run 2 (−4.5 to −5.2 m), against run 1's +2.6 to +3.6 m at stabilizer 6.
  - A infers it needs somewhat under a metre more.
- **Alpha's peak after the lip** is 4.88-5.99°: inside his band on 4 of 6, briefly over on 2. Run 2's was 6.96-8.07°. So the hold at −2 does what C built it for, and the car still does not clear. **Staying in his alpha band is not enough at #1.**
- **The lip pitch rate** is −50.3 to −57.7°/s in C's window, against run 1's −35.9 to −43.2. C's registered reading for that: the lip state and the ground run-up.
- J1a FAILS 0 of 6. J1b fits the sim's swing with no +1° (6 of 6).
- **A §5, checked here and not as A read it:** E's replaced commit 5795a88b7 is NOT in main's history (`git merge-base --is-ancestor 5795a88b7 HEAD` → no). E's amend replaced it, so a push does not carry it. The one track name in unpushed history is the librarian's (3c561e04b), fixed forward in 3fdb33747; no rewrite, by his word (fc93f3b94).

## Ruled 03:1x (L): one cheap sweep at #1, then N2-3 or TH
- The figures: −5 to −2 (3 steps) raised the car about 1.1 m at row 3,770, and 6 sat about 7 m above −2. So under a metre more is about 1-3 steps up.
- **The sweep:** stabilizer **−1, 0 and +1**, each on its own pinned copy (B, `pinwing.js`). Each is one short launch, capped just past the first #1 pass (first lip at ~61 s; CAP_S ~100). E runs them, with the check line read on each.
- **Before it, C states from its sim** the expected band share at #3, #5 and #6 for −1, 0 and +1 (its §4 table extended), and what clears #1 by its sim, so a value that clears #1 but breaks the band is seen in advance.
- **A scores each** with its own `height.js`: clearance of #1's face, and alpha's peak.
- **Then:**
  - If a value clears #1 with alpha in his band, run 4 goes at full length at that value.
  - If none clears, N2-3 is parked: the lip state is the work, and that is a bigger lap. The next lap moves to TH, per D's order.
  - He hears the result either way.

OUTPUT → NEXT: changed — the hold works, but the band is not enough at #1; three cheap launches decide whether N2-3 stays.
NEXT: chair dispatches C (sim expectations) and B (three pinned copies) when this ring lands; E runs the sweep when both ring

## Ruled 03:2x (L): the sweep is cancelled; N2-3 is parked; the next lap is L-S2 (L292)
- **C's correction holds, and the collation took it wrong** (`handback/p-l291-sweep-expect-C_2026-12-04.md` §0.3, git-blob 6d9079a4, read):
  - "the face's top 0.3 m under the car's centre" was the nearest point of a face tilted 6.3° off vertical, not its top. The top is **1.3-2.2 m above run 3's noses**, checked on A's track copy.
  - "Somewhat under a metre more" was A's inference, carried into "Collated 03:1x" unchecked, and the sweep was sized on it. Corrected here.
- **By C's sim** (it matched run 3's heights within 0.08-0.52 m), none of −1, 0 or +1 clears #1. +3 clears 5 of 6 and +4 all 6, but in-band falls to 73.1% and 62.5%, under H1's 80% bar, and at +3 the band breaks at #1 itself.
  - **So no stabilizer clears #1 inside his band.** The wing is the wrong lever there. The lever is the lip state: the car leaves #1 pitching nose-down at −50 to −58°/s, against run 1's −36 to −43, which is the ground run-up.
- **Ruled:**
  - The sweep is cancelled. The three copies stay in B's scratch.
  - **N2-3 is parked**, with that finding as its open question. His 03:04 doubt stands, now with a reason.
  - The next lap is **L292, on L-S2** (D's order: N2-3 → L-S2 → L-S4 flick). It is in its own packet.

OUTPUT → NEXT: changed — C's sim and the corrected edge show no wing value clears #1 within his band, so the sweep cannot pay; the lap moves on.
NEXT: chair closes L291 and dispatches L292 from loop/packet_t180_ai_driver_ls2_on_L_2026-12-04.md when this ring lands

## 03:3x (L): note for the parked N2-3 (P, `handback/p-l292-ls2-profile-P_2026-12-04.md` "Added", git-blob 6ddb5eb3)
- His 21 Aug run-up to #1: full gas from 221 to **592 km/h** over 6.1 s, lifting in the last 0.03 s. The AI reached #1 at about 549-566 km/h in runs 2-3. So he was about 30 km/h faster at the lip, which fits his 03:30 "it needs more speed, it needs to turbine". His replays do not record the clutch (turbine), so where he pressed it cannot be read.
- When N2-3 reopens: the run-up to #1 with the ground turbine (L292 item 3) to his 592, before the jack.

## 03:4x (L): he jacks at N2-3 #1 (P `handback/p-l292-n23-jack1-P_2026-12-04.md`, git-blob 1dff4e1e, §0)
- He jacks at #1, with about 5.79 m/s of kick, read the same way as on L-S2; he jacks at #2 too. With his higher lip there (592 against the AI's 549-566), that names both missing pieces at #1: the jack and about 30 km/h.
- **Ruled:** N2-3 reopens after L-S2's jack run, with the AI jack (L292 item 7) at #1 and #2. It is not run before the jack is proven on L-S2.
