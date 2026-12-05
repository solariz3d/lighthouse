# Plan: the solo AI's lines, a new line each lap, and the difficulty slider (pane A, machine L, 2026-12-05)

The chair's L298 order, 11:25:31Z. TIER: check it. Paper only: nothing built, no AC. BASE: room main 5d9e71bb6. The track is named L-S2 only; the section names are the map maker's (P's row map). No track geometry: only profile rows, metres across the road, seconds, km/h and angles.

Every claim carries its source as path:line or as a section of a source. "checked" means I read it this turn; "inferred" means it is reasoned and not measured; "proposed" means a number this plan sets, to be tested.

## 0. Where we are, in one paragraph (his 05:24: "I am confused as to where we are and we are going")

**The solo AI now:**
- It drives L-S2 on one line, his capped profile (P, `handback/p-l296-sections-P_2026-12-05.md`:47-50), on the scripted driver: car7's lineage, tyres made forceless and the car pushed by script (brief `exo_memory/briefs/t180_export_ai_line.md`:357).
- It runs under a pace cap of 0.70 (brief :333).
- Run 11 laps 3-6 took 99.52-99.78 s. Its section times repeat to within 0.03-0.14 s lap to lap (P §6, `p-l296-sections-P`:214-232). That is his "close to the exact same line every time" (brief :337), measured.

**His side:**
- His best is 88.5 s (brief :333).
- His four August laps span 89.24-92.45 s (C, `handback/p-l296-drift-C_2026-12-05.md`:45-50).
- At the Bus Stop alone his times are 2.44-2.64 s, against the AI's 2.713-2.762 s (C :33; P :217).

**What is open:**
- (a) the jump and its landing (brief :354-357);
- (b) pace: 11 s, about 12%, behind him (brief :351);
- (c) a different line each lap (brief :274-275, :337);
- (d) difficulty as pace AND line together (brief :334);
- (e) sideways where it pays (brief :348; C §0).

**Under all of it, which driver?** B and C are scoping an input-driven AI on v0.12.0, the player car's own physics with the AI writing a driver's inputs (brief :357). **This plan is for (c), (d) and (e).** It is written so that it does not care which driver is underneath, and §5 says where that promise breaks.

## 1. The one idea: a level is data, the driver only follows it

**What a level is:** every lap, the level produces a **lap plan**, a table by profile row with four columns:

| column | what it is |
|---|---|
| `v_target` | the speed asked at that row |
| `offset` | metres across the road from his line |
| `drift_target` | the body's slip angle asked, in degrees |
| `events` | a short list of seeded mistakes, each a bounded change to the three columns above over a few rows |

**What the driver does:** it only follows the table. Neither driver is asked to know what a level is.

**Where this comes from:**
- **GameAIPro ch. 38 §38.3** (Tomlinson and Melder, *Game AI Pro*, 2013, pp. 471-479, read in full this turn, text in `C:\consonance-scratch\a-l298\ch38.txt`).
  - It splits racing AI into a persona layer ("responsible for the individual driver's skill levels"), strategic and tactical layers that set "steering and speed goals", and a control layer that calculates "the controller inputs (steering, brake, and throttle)".
  - **Agree:** the lap plan is the persona and strategic output, and the driver is the control layer. Swapping the scripted driver for an input-driven one swaps only the control layer.
  - **One difference:** their strategic layer reasons about the track live. Here the per-section choices are baked offline from his laps, as §38.9 recommends: "a successful racing AI is the careful balance of real-time control and carefully thought-out data".

**The seed:** each lap's plan is drawn from a seed. **Seed 0 is today's car exactly:**
- `offset` 0;
- `drift_target` the driver's own;
- no events;
- `v_target` = the profile × the cap.

So the solo test lap stays the gate every change must pass unchanged (the captain's ruling, brief :268).

## 2. The line per section: two ends, and where each level sits between them

**The two ends**, for each of P's 22 sections (row map, `p-l296-sections-P`:51-76):

- **The grip end:**
  - the least-steer line where C built one: rows 5717-6040, 6841-7058, 8771-9213 (`handback/p-l293-least-steer-C_2026-12-05.md`:37);
  - elsewhere, his line;
  - in both cases `drift_target` is near his straight-line floor, 0-5° (C :82, :137).
- **The angle end:** his own line with his own median drift in that section (C §2 table, :94-118). For example:
  - the Bus Stop 50.6°;
  - the Chicane 39.0°;
  - Cup Corner 29.1°;
  - the Spiral 22.1°.

**C's three kinds of section** (C §3, :134-142) say what the two ends mean there:

| kind | sections | the ends |
|---|---|---|
| **grip, under 5°** | the straights, Corkscrew, the Dreadnought Jump, the Landing Strip | the two ends coincide; nothing to choose |
| **steady, 20-30°** | the Spiral, Eagle, Cup Corner, Parabola, Switchback, Rising Hook, Taper Turns | the angle end is how his car turns at that speed (C :140, :203-204); the jet does not engage below about 36° (C :25-30) |
| **deep, over 35°, with held spells past 60°** | the Bus Stop, the Chicane, and parts of Bridge Turns, Crowd Pleaser and Follow Through | the only kind where angle buys jet; the helper beats the gas on 67% and 44% of ground frames at the first two (C :29) |

**His 04:54** (brief :348) is exactly this split: "some niche parts of tracks want you to find the middle ground between going sideways and gripping up".

**Each section gets λ in [0, 1]:**
- 0 is the grip end and 1 is the angle end. Line and drift blend together: the offset and the drift target are both λ of the way.
- **At the top level, λ is his own choice:** 1 in the steady and deep sections, and moot in the grip ones.
- **Not known, and the plan does not pretend:** whether more angle is faster within a section. C :32-35: four laps cannot say. At the Bus Stop his least angled pass was his fastest.
- So λ = his choice is **the best line by his record, not proven best.** The first test of it is §6's T2.

**Why "one end at least-steer" and not least-steer everywhere** (the chair's order): C :37-39 shows that the three stretches where the least-steer line moves are stretches where he slides, at 19.6°, 30.1° and 21.0° median. Least-steer is one end of the choice, not the rule.

## 3. A new line each lap, the same calibre (his 00:35, brief :274-275; his 04:47, :337)

**Line wander:**
- `offset(row) = A_s × w_seed(row)`;
- `w` is smooth seeded noise in [−1, 1], with a correlation length of at least the section's own length, so the line drifts across the corridor and never twitches (brief :275);
- `A_s` is **his own lap-to-lap lateral spread in section s**.
- **Not measured yet**, and it is the first thing owed (§7, step 0). No file on disk gives his lateral spread per section. checked: grep of the 12-03 to 12-05 hand-backs for spread, corridor and lateral finds only the jump's kick spread (`p-l296-instruments-P`:190-226).

**Angle wander:** `drift_target` moves within his own lap-to-lap angle range in that section (C :94-118, the "lap medians" column), for example:
- Cup Corner 28.0-30.0°;
- Eagle 22.6-25.6°;
- the Bus Stop 39.5-65.6°.

**Pace wander, not a new pace every lap: a slow biorhythm.**
- **GameAIPro §38.4:** "a biorhythm can be applied to the driver's skill. The skill factor will vary slowly with time, for example using a sine wave with a period of 100 seconds". The square wave "near the upper limit for 90% of the time" is also offered.
- **Agree:** a 100 s period is about one lap here, so each lap gets a slightly different pace shape, which is his "not a carbon copy, but the same calibre".
- proposed: an amplitude of ±0.5% of `v_target`.

**Traffic's third line (his 04:47, :337-338) is NOT in this plan, by his own order** ("the single one perfect first", brief :267). Only the hook is left:
- in a field, the corridor is where a second car's line lands;
- the iterated-best-response research and the "only the car behind moves" disagreement stay where the brief put them (:339-344).

## 4. The levels: what each one sets

**His four names** (brief :217, 12-03): easy, amateur, fast ("as fast as me"), speed racer ("99.5 perfect line").

**His 04:45** (:334): "the difficulty will also dictate the line and pace at the same time since they are intertwined".

**One slider u in [0, 1].** The four names are points on it. Every column is **linear in u, continuous, with no thresholds.**
- **Pure §5 "Skills… Again!"** (Jimenez, "The Pure Advantage: Advanced Racing Game AI", gamedeveloper.com, 2009-02-03; read in full by a fetch agent, its section account and verbatim quotes in this turn's transcript; I could not fetch it myself) requires that skills be broad, responsive ("ideally continuous") and linear: "The progression should also be linear."
- Its example of a threshold skill that does nothing between 0.3 and 0.45 is the failure this avoids.
- **Agree.**

| column (all proposed) | easy (u 0.25) | amateur (0.5) | fast (0.75) | speed racer (1.0) |
|---|---|---|---|---|
| **pace:** the lap time aimed at, against his 88.5 s | 1.20× (106 s) | 1.10× (97 s) | 1.00× (88.5 s) | 0.98× (86.7 s) |
| **lane width:** the corridor the wander may use, × his `A_s` | 1.0 | 0.75 | 0.5 | 0.25 |
| **line error:** a seeded steady offset per section, × `A_s` | ±1.0 | ±0.6 | ±0.3 | 0 |
| **drift-target error:** × his lap-to-lap angle range, biased toward the grip end | 2.0 | 1.5 | 1.0 | 0.5 |
| **λ** in steady and deep sections | 0.5 | 0.7 | 0.9 | 1.0 (his choice) |
| **mistake rate:** seeded events per lap | 1.0 | 0.5 | 0.2 | 0.05 |

**What the columns mean:**
- **Pace is set as a lap time, not a multiplier.**
  - The multiplier for each level comes from the planned pace sweep (0.70 to 1.00 in 0.05 steps, brief :333), which maps the multiplier to lap time and to where the car starts to crash.
  - **GameAIPro §38.4:** skill multiplies "the actual available grip in calculations of cornering speed and braking distances", mapped into a narrow band ("98–99%"), because "a 1% variation accumulated over several laps can have a surprisingly large effect".
  - **Agree on the mechanism and the warning.** The level gaps are 8-10% because his levels are meant to feel different, not to keep a field together.
  - **Disagree** that skill as a speed multiplier is enough. His 04:45 asks for line quality to fall with the level too. That is why lane width, line error, drift error and λ are columns beside pace. §38.4's secondary traits (aggression, control, mistakes) point the same way, but it ties none of them to the line.
- **"Speed racer" at 0.98× his best:** this is his "99.5 perfect line" read as near-perfect line choice with pace at his level or just past it. inferred: it is not reachable on today's car, which runs about 12% off him (brief :351). It is a target, not a promise.
- **Mistakes are bounded events, not randomness everywhere.** Each is drawn from a short list:
  - entry speed +3 to +6% into one corner;
  - a brake point 5 to 15 m late;
  - a drift target overshoot of +10° for half a section.
  - Each is sized to cost about 0.3-1.0 s and to be recoverable.
  - **GameAIPro §38.4:** "a high mistake characteristic might lead to random errors in corner speed calculation".
  - **Pure §3:** a skill per behaviour (its "jump effectiveness" governs "how often they fail").
  - **Agree with both.** L-S2's jump gets its own skill, as Pure's does: the jack timing error in the jump's events, inside his measured 0.045-0.06 s (`p-l292-ls2-profile-P`:83).

**What the two sources say that this plan does NOT take:**
- **Rubber-banding.** GameAIPro §38.8 describes it. Pure §2 rejected it as obvious and unfair, and §4's Dynamic Competition Balancing replaced it.
  - The solo car has no one to band to. Parked until a field races him.
  - Pure §4's warning stays on file for that day: a fixed skill range per level "was usually too hard or too easy" and the player raced alone.
- **The race script and the choreographer** (Pure §6-§7; GameAIPro §38.6): parked for the same reason.
- **Utility-scored behaviours** (GameAIPro §38.5): the solo car needs only 38.5.1 Normal Driving ("stay reasonably close to the optimum racing line") and 38.5.5 Recover.
  - Recover's advice applies now: integrate the trigger over seconds, not one update. Run 7 had six put-backs (`p-l292-run7-score-A`).

## 5. Either driver underneath, and where that breaks (the part I refuse to promise)

| column | the scripted driver (today) | input-driven on v0.12.0 (being scoped) |
|---|---|---|
| `v_target` | the target it is pushed to, profile × skill (p204, my run-7 score) | a request to a throttle and brake controller, capped by real grip |
| `offset` | the line it aims at | the steering target |
| `drift_target` | the drift loop's slip target: car7 drives the body's slip toward steer × 1 rad (`p-l293-least-steer-C`:42) | a slip held with steer and gas on real tyres |
| `events` | applied to the three targets | applied to the same targets |

**GameAIPro §38.7:** "The main interface between the AI and the vehicle should be the same as that between the human controller and the car, so that the AI and a human are interchangeable."
- **Agree.** It is his 05:21 ("the player car. but driven by ai in the exact way a driver does it", brief :357).
- §38.8 names the other case: "the AI uses a 'cut-down' version of the physics, which may not produce the same outcomes as the human's vehicle". That is today's scripted driver.
- The lap plan is the same for both. The outcomes are not, in four places:

1. **The drift target is not independent of the driver.** The scripted driver forces slip, so it will hold whatever angle it is asked. inferred: an input-driven controller holds 40-60° only if it can (brief :357: "holding a T-180 at 20-60° of drift on real tyres is a control problem").
   - **Rule:** the driver reports the angle band it can hold.
   - The plan clips each section's λ to that band and logs every clip.
   - Until the input-driven driver holds the deep sections, "speed racer" on it is not "speed racer" on the scripted one at the Bus Stop and the Chicane.
2. **Pace is not either.** The scripted driver meets `v_target` by force until it crashes. A real-grip driver cannot go past grip; past it, it only makes mistakes (GameAIPro §38.8: "If the AI is pushed past the 100% grip limit it will make mistakes, slide, and ultimately its performance will suffer").
   - So each level's multiplier is calibrated **per driver**, by its own pace sweep. The level's lap time is the fixed thing, not the multiplier.
3. **The mistake rate is the injected rate plus the driver's own.** Today the driver's own rate is high: run 7 had four jump falls, and run 11 lap 2 a rollover (P :209).
   - A level's budget means something only when the driver's own rate at injection 0 is under the easy level's 1.0 per lap.
   - Until then the column is set but cannot be met. Say so, don't hide it.
4. **The jump's jack and override.** On the scripted car they are script calls. On v0.12.0 the buttons are read as the local player's bindings (`ac.ControlButton`, brief :357), so an AI needs its own path to press them. The jump skill's column waits for that path.

## 6. The first test on L-S2, registered before anything is built

**T1: a new line each lap, on today's car, at today's level.** It needs only §3's wander, not the levels.

**The run:**
- the scripted driver as of run 11 (car11), cap 0.70;
- 10 laps with seeds 1-10, `A_s` = his measured spread (§7 step 0), angle wander on, pace wander ±0.5%, no events;
- against the same car's laps 3-6 of run 11 as the control (P §6, :214-232).

**Predicted** (numbers from P §6 and C §0.3, before anything is built):
1. **Per-section time range across laps rises** from the control's 0.03-0.14 s (P :214-232: the Spiral 0.031, Underpass 0.114, Eagle 0.140) to between 0.5× and 1.5× his own where his is known. For example, the Bus Stop: his 0.20 s across four laps (C :33, 2.44-2.64 s), against the control's 0.049 s.
2. **The lap-time range rises** from the control's 0.264 s (99.519-99.783) to 0.5-2.0 s. His four August laps span 3.21 s (C :45-50).
3. **The mean lap time stays within +1.0 s** of the control's 99.6 s. The wander is his own spread, so it should cost little.
4. **The line wanders, it does not weave.** The added curvature from `offset` is under 10% of the profile's own curvature at every row (a check on the lap plan before it runs).
5. **No new put-backs outside the Dreadnought Jump and the Landing Strip** over the 10 laps, against the control.

**Unwelcome outcome, named:**
- "**the wandering laps are more than 1 s slower on mean, or the car is put back outside the jump: a corridor the width of his own spread is not drivable by this driver.**"
- The second one is his eye: "**it weaves**". If he says it, the correlation length or `A_s` is wrong, whatever the numbers say.
- Either means the corridor is set from the driver's measured spread, not his, until the driver improves.

**T2, after the pace sweep** (not first): two levels, easy and fast, 5 laps each.
- Predicted: the mean lap times are at least 6% apart, ordered as named.
- Predicted: in the Bus Stop and the Chicane, the fast level's median drift is at least 15° more than easy's (λ 0.9 against 0.5).
- **Unwelcome:** "the two levels differ only in lap time, and his eye cannot tell their lines apart". That is the thing his 04:45 asks the slider not to be.

## 7. The order of work (nothing here is built by this plan)

0. **Read, no build:** his lap-to-lap lateral spread per section, `A_s`, from his four August laps on P's row map, and the AI's from run 11 laps 3-6.
   - C's frames already carry the row mapping (C :59, :66, `frames.json`). The read is one table away, as C §5 says of the AI's drift (:152).
1. **Build:** the lap-plan writer (seeded, offline, per lap) and the driver's reader of three columns. Seed 0 is byte-equal to today.
2. **T1** (§6).
3. **The pace sweep** (brief :333), per driver.
4. The levels' columns set from 0-3, then **T2**.
5. The field (traffic's third line, his 04:47) only after the solo car passes T1 and T2 (his 04:28, brief :267).

## 8. Sources

**In the room:**
- the brief, `exo_memory/briefs/t180_export_ai_line.md`: :217 (12-03 levels), :258-268 (04:27 field plan, 04:28 ruling), :274-275 (00:35), :333 (04:43), :334 (04:45), :337-344 (04:47), :348 (04:54), :351, :354, :357 (05:21);
- C, `exo_memory/handback/p-l296-drift-C_2026-12-05.md` §0 (:12-39), §2 (:85-132), §3 (:134-142), §7 (:165-207);
- P, `exo_memory/handback/p-l296-sections-P_2026-12-05.md` §0 (:12-45), §1 (:47-78), §6 (:200-232);
- C, `exo_memory/handback/p-l293-least-steer-C_2026-12-05.md` §0 (:18-58).

**Outside, by section:**
- **Tomlinson and Melder, "An Architecture Overview for AI in Racing Games", *Game AI Pro* ch. 38, CRC Press 2013, pp. 471-479.** Read in full by me, from the PDF at gameaipro.com, text extracted to `C:\consonance-scratch\a-l298\ch38.txt`.

  | section | read | used in |
  |---|---|---|
  | §38.1 Introduction | agree, no use | |
  | §38.2 Understanding the Physics | agree: the simple spline-and-parametric AI against the full-simulation AI is exactly our two drivers | §5 |
  | §38.3 The Architecture | agree | §1 |
  | §38.4 The AI Driver Persona | agree on the narrow skill band, the biorhythm and mistakes in corner speed; disagree that skill as a speed multiplier is the level | §3, §4 |
  | §38.5 Racing Behaviors | only 38.5.1 and 38.5.5 apply to a solo car; agree on integrating Recover's trigger | §4 |
  | §38.6 The Race Choreographer | parked | |
  | §38.7 Interfaces | agree; it is his 05:21 | §5 |
  | §38.8 Balancing | agree on per-driver calibration and the cut-down-physics caveat; rubber-banding parked. §38.8.1's offline GA with "coherent mutation" of runs of nodes is how the per-section ends could later be tuned; its last line ("the final arbiter ... must be a human") is his eye in T1 | §4, §5, §6 |
  | §38.9 Conclusion | agree | §1 |

- **Eduardo Jimenez, "The Pure Advantage: Advanced Racing Game AI", gamedeveloper.com, 2009-02-03** (https://www.gamedeveloper.com/design/the-pure-advantage-advanced-racing-game-ai).
  - **Caveat:** read in full by a fetch agent this turn, with its section-by-section account and verbatim quotes. **Not by me directly**: I have no page fetch.
  - The brief's search note named Iain Gilfeather as the author; he is thanked in its Credits. The author is Jimenez.

  | section | read | used in |
  |---|---|---|
  | §1 Introduction | no use | |
  | §2 Rubber Band | agree with the rejection; parked | §4 |
  | §3 Skills | agree: a skill in [0..1] per behaviour, including "jump effectiveness" | §4 |
  | §4 Dynamic Competition Balancing | its warning is kept for the field | §4 |
  | §5 Skills… Again! | agree: continuous and linear | §4 |
  | §6 Race Script | parked | |
  | §7 Extra Mechanisms | parked | |
  | §8 Conclusions | agree: the mechanism must never be obvious, which is why T1's bar includes "it weaves" | §6 |
  | §9 Credits | no use | |
