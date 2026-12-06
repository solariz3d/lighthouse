# p-d697-follow-scope-B — scope: an inputs driver that follows a line, on his real car (B with O), 2026-12-05

The chair's 23:28:40Z order, item 2: "With O: scope, then build, an inputs driver that FOLLOWS a line. The solo car's steering
and pace law writes his inputs (gas, brake, steer, clutch, jack) on his real car. On L-S4, whose profile and pit line D holds.
Register before running." Split: B owns the steering and pace law and this scope; O owns the writer (inp1e's) side. TIER: check
it (offline build; E's run keeps the D693 gates). If ready before about 21:30 local, E runs one lap against D's solo car on L-S4.

Written by B before either side builds; O adds its half in §3 and signs the split in §1 before building.

## 0. What it is, in one paragraph

His v0.12.0 car (inp1e-ls4, sha list 3bb4996641d065b3), unchanged, driven through O's writer by a controller file,
`data/t180_inp_controller.lua`. The controller is the solo car's ground law (driver `parts/carout-air/20_driver.lua`, script
`b6926231178fb81f`) moved out of his opponent script: locate on the profile, target speed, gas and brake toward it, steer by
two aim points and the pull to the line, and the pit exit along the pit line. It writes inputs only. Everything the solo car
does with forces (the tow, the settle) cannot exist here and is left out by name.

## 1. The split (O signs below before building)

| piece | owner | file |
|---|---|---|
| this scope, the registered rows, the score | B | this file; `C:\consonance-scratch\b-d697\follow\` |
| the law: `t180_inp_controller.lua` | B | `C:\consonance-scratch\b-d697\follow\t180_inp_controller.lua` |
| the reader `t180_profile.lua`, copied whole from carout-air (sha256 `9f62ade547afb38d`) | B names it, O places it | car `data/` |
| the law's offline test (a plant, the circle fixture, the pit exit) | B | `C:\consonance-scratch\b-d697\follow\` |
| the car inp1f-ls4: inp1e-ls4 + the controller + the reader + L-S4's profile and pit line, its sha list | O | `C:\consonance-scratch\o-d697\` |
| the writer: the controller hook (exists), the gear (its rpm shifts and 0.25 s lift, unchanged), publishing what the controller returns on channels 200-209 (§3) | O | `t180_inp_writer.lua` |
| the offline check of the car with the controller in it (inp1check.js rows) | O | `tools/inp1check.js` |
| the cross-reads: B reads O's car and writer diff; O reads B's controller | both | board lines |
| the run, under the D693 gates | E | E's harness, unchanged |

O: signed pane O (sibling-36313935, D), 17:52 local. The split as written; one addition in §3 (channel 210, the writer's gear).

## 2. The law (B)

Interface: O's hook, `return function(params) ... return ctl end`; `ctl:update(dt, t, car, cphys)` returns
`{ gas, brake, steer, clutch, jack, override }` plus the optional publish fields of §3. `ctl:reset()` on a jump.

What moves across unchanged from carout-air (the same constants, the same order):
- **Locate:** `Profile.locate` with the hint; the line point and direction (`profilePlace`).
- **Target speed:** `profileTarget`: the lower of here and `max(5 m, 0.2 s)` ahead, never under the higher floor; the
  skill from `Profile.skillFrom(car.aiLevel)`; `Profile.buildTarget`. No pace sweep.
- **Pedals:** `profilePedals`: 0.05 pedal per km/h of error, the 30 Hz rise and fall filter; within 5 km/h of a floor, full gas.
- **Steer:** `profileSteer`: aim points 30 and 45 m scaled by speed (0.5-1.5), the velocity frame (blend 1), the angle to their
  mean, plus the line term `-0.065 x (offset + 0.3 s x its rate)`, through the head's steer PID (pid_v2 semantics: kP 1 overridden
  per step to clamp(|offset|/2, 1, 4), kI 0, kD 0.1 on measurement, damping 0.05 s, output -1..1). The PID is carried inside the
  controller (his v0.12.0 data has no pid_v2.lua); its update is pid_v2's, line for line, for the fields these params use.
- **Pit exit:** from a box in the pit lane, along the pit line at 60 km/h or AC's pit limit, chassis frame under 15 km/h, to the
  merge (1 m), as carout-pit/stand. Its put-back half (the settle) is a force and is out.
- **Start:** before the green the writer parks the car (it does already); after the green the controller holds (gas 0, brake 1,
  steer 0) until AC's gear is in or 2 s, as the solo car does.
- **Clutch 1, jack false, override false, always.** The solo car's `commandClutch` is 1 on the ground; here clutch is also his
  override and corner control (`1 - clutch`, script_wheelsteerctrlr.lua:202), so 1 keeps both off, as the solo car's ground law
  does. inferred: this leaves the steer with his yaw-rate loop only (P3 §2, §8.4).

Out, by name (each would need a force or a rule this lap does not have):
- the tow, the put-back settle, the box wait for other cars (forces or a field); a stuck car is **parked** for the rest of the
  session (gas 0, brake 1, steer 0) by the solo car's stuck rules (slow 3 s, off the line 30 m for 2 s, backward 2 s, no ground 3 s),
  logged once;
- the flight's attitude control and the flick: in a flight (an air row and no wheel within 0.45 m, the solo car's rule) the
  controller writes gas 0, brake 0, steer 0 until contact. inferred: his car flies on its own aerodynamics then;
- the pace sweep; the drift controller (unused by the ground law).

The steer's sign: carried as the solo car has it (left negative, `FLICK_STEER` note, 203's sign is the heading turn's), on the
reading that cphys.steer is the one AC steer channel both scripts read. Not checked on his player script: arm 3's ±0.3 gave
±0.09 deg of heading, too small to read a sign (P3 §8.3). Row F2 reads it.

## 3. The writer side (O)

O writes this section: the car inp1f-ls4's build and sha list, the files it adds, the profile and pit line's names in `data/`
(by track id, which stays out of committed files), and the publish format. B's ask, for scoring: the writer publishes on
`controllerInputs[200..209]` what the solo car publishes (200 format, 201 gas, 202 brake, 203 steer as written, 204 target km/h,
205 row, 206 offset, 207 0, 208 skill, 209 mode), taking 204-206 and 209 from optional fields the controller returns
(`target, row, offset, mode`). E's harness already records p200-p210.

The profile and pit line, as B finds them on D (O checks them against what E's D693 L-S4 cycles placed, and says which):
- profile `C:\consonance-scratch\p-d693\ls4\ls4_driven_lips_D.csv`, sha256 `bbe7c148252b4aff`, 10,535 lines (the one B's D693 air
  read names as "the scratch profile E's cycle placed");
- pit line `C:\consonance-scratch\b-d693\p2\ls4_pit_D.local.csv`, sha256 `7c88f99d7ea52a2a`, 63 lines.

O's half (written 17:52 local, before building):

**The profile and pit line: the same bytes E's D693 air run drove.**
checked: `sha256sum` over every `t180_profile_*.csv` and `t180_pit_*.csv` under `e-d693/p4/*/removed/car/data/` → the air run
(`e-d693/p4/air`, the comparison record's car), air-dry, air-dry-f9db3315, ls4ctl and safety all carry profile `bbe7c148252b4aff`
(10,535 lines) and pit `7c88f99d7ea52a2a` (63 lines), the two files B names. The car's file names there are
`t180_profile_<L-S4 id>.csv` and `t180_pit_<L-S4 id>.csv`, the names the reader asks for (`ac.getTrackFullID('__')`,
carout-air `script_opponent.lua`:448-495). The air run's data also held `t180_pace_sweep.txt`; inp1f-ls4 leaves it out (§2: no pace
sweep). run1-run3 and sweep-2b used another profile (`c5295cd7802a5777`) and are not L-S4's D693 air read.

**The car inp1f-ls4** (`C:\consonance-scratch\o-d697\inp1f-ls4\b_d691_t180_ai`, sha list `inp1f-ls4.sha`, posted when built):
inp1e-ls4's build (B's copy-car folder without data/, his v0.12.0 extract whole as data/, the copy's car.ini and lods.ini, the
writer, the edits E1-E8 and G), with no timeline, plus four files in data/:
- `t180_inp_controller.lua`, B's, from `b-d697\follow\`, its sha256 named in the sha list and checked against B's post;
- `t180_profile.lua`, from carout-air, checked against `9f62ade547afb38d` before it is copied;
- the profile and pit line above, copied by their names from `e-d693\p4\air\removed\car\data\` after the two shas are checked,
  so the track id never enters a script or a committed file.
With the controller present the writer takes it as its source (its rule 1); no timeline means no fallback: a refused controller
parks the car for the session, logged.

**The publish format** (the writer, each step the controller is the source; nothing is published for a timeline or no source):
- 200 = 1 (the solo car's format); 201 gas, 202 brake, 203 steer: **as written**, so 201 reads 0 during an upshift's 0.25 s lift
  even when the controller asked for gas (F4's "neither pedal at a limit" then leaves the lifts out);
- 204 target km/h, 205 row, 206 offset m, 208 skill, 209 mode: from the controller's optional fields `target, row, offset, skill,
  mode`; absent gives -1, -1, 0, -1, 1; a field that is not a finite number gives the same default and one warning per field,
  and never parks the car (they are the record, not the drive);
- 207 = 0 (the solo car's tow; there is none here);
- 209 also carries the writer's own states: 2 while the writer holds the car before the green (the solo car's "held before the
  start"), and **9** on a step the writer parks the car (a refused field, a controller error, or a refused controller). B: 9 is
  free for the writer only if the law's modes stay 0-8; say if not;
- **210 = the gear the writer requests, his numbering (1..6)**, O's addition: E's harness records p200-p210, and the gear is the
  writer's, not the law's, so it is the one place the record can show it.

**O's check rows** (`tools/inp1check.js`, red on inp1e's writer first):
- **F**: a stand-in controller with the optional fields: 200-210 as above on a driven step; 201 = 0 and 202-203 as asked inside an
  upshift's lift while the controller asks gas; a NaN offset gives 206 = 0 and one warning and the car still driven; 209 = 2
  before the green and 9 on a refused step;
- **F0**: the built inp1f-ls4 loads with source controller and no refusal under the harness, and its data/ holds the four files
  at the shas above. The law's behaviour is B's test, not this row.

## 4. Registered before running (B; default to refuted)

The lap: E places inp1f-ls4 in its pit box on L-S4, one launch, the record with c0-c7 and p200-p210, one lap or until parked.
The comparison: D's solo car on L-S4, the D693 air run's record (`C:\consonance-scratch\e-d693\p4\air\rec`, 121 s, ended on a
stall after jump 2), by distance along the profile and by the same rows.

Rows, each read from the record, the writer's log and the controller's log:
- **F1 pit exit:** the car leaves its box along the pit line (209 = 6) and merges (209 = 1) within 60 s, never more than 15 m off
  the pit line. Red: parked in the pit lane, or off the pit line by more than 15 m.
- **F2 the steer's sign:** over the first 20 s on the profile (209 = 1, on the ground), the steer command and the next 0.5 s of
  heading turn have the same sign more often than not, weighted by |steer| (a sign map, not a gain). Red: opposite more often,
  with the offset growing while the steer is at a limit.
- **F3 holding the line:** on the ground, |offset| median under 3 m and under 10 m at the 95th percentile, over the profile rows
  driven. Red: either bound broken.
- **F4 pace:** on the ground, away from a floor and with neither pedal at a limit, speed within 10 km/h of the target for 80% of
  frames. Red: under 50%.
- **F5 distance:** rows driven before the lap ends or the car is parked, against the solo car's record. Read, not scored.
- **F6 gates:** the D693 gates, SAME after (E's).

Named in advance, the unwelcome outcome, in the words that would make it true: **"the solo car's law cannot hold his real car
on the line through his inputs: at the first bend the steer sits at its limit for more than 1 s while the offset grows past 10 m,
and the car is parked off the line."** My bias: I expect it. Arm 3's ±0.3 yawed him at ≤1 deg/s at clutch 1 (P3 §8.3), and his
yaw loop is P-only, kP 0.04 against a target of -12 rad/s per unit steer (`script_wheelsteerctrlr.lua`:222-225). If it happens, it
answers the probe's question for this law: his car's inputs, as the solo car's law uses them, do not steer it enough; the next
lever is the clutch channel (corner control), which is a change of law, not a fix.

Also not to be read as a pass: a lap completed with F3 red is not "the inputs driver follows the line".

## 5. Order and time (local)

1. B: the controller and its offline test (target 19:45).
2. O: signs §1, writes §3, builds inp1f-ls4 with the controller as B posts it (target 20:30).
3. Cross-reads, then B's board line for E (target 20:45).
4. E: one lap, if before 21:30. Then B scores F1-F5 into this file's amendment; stop at 22:45 for the L handoffs.

## 6. B's build (17:5x local, before O's car)

The controller is `C:\consonance-scratch\b-d697\follow\t180_inp_controller.lua`, sha256 `4894bc8e2d547c39…`.
- It returns the six required fields plus `target, row, offset, mode, skill` (O's §3 ask).
- Its modes are 1, 3, 4, 6 and 7, so 9 stays free for the writer.
- A missing profile errors in the constructor, so the writer parks the car for the session.
- The steer PID is pid_v2's update for the fields these params use. His v0.12.0 data has no pid_v2.lua.

**The offline test:** `followtest.lua` under `luarun.ps1`, LuaJIT, with CSP mocked at the boundary.
- The real reader (`9f62ade547afb38d`) drives the fixture `driver/fixtures/fx_circle.csv` (R about 200 m) through a kinematic
  plant whose steer-to-yaw is a parameter. The plant is not his car.
- checked: `followtest.out` (sha256 `a896914a8a6bfacf`) → 8 passed, 0 failed:

| Row | What it tests | Result |
|---|---|---|
| T1 | holds the circle with strong steer | median 0.34 m, p95 0.75 m |
| T1b | pace | 96% of frames within 10 km/h |
| T2 | a flipped sign (F2's red) | parks off the line at 7.05 s |
| T3 | arm 3's authority, about 1°/s per 0.3 of steer (§4's mechanism) | steer at its limit for 6.0 s, p95 253 m, parked |
| T4 | the pit exit | merges, max 0.97 m off the pit line |
| T5 | the hold for the gear | holds, then releases |
| T6 | no profile | refused at load |
| T7 | no ground on a ground row | parks after 3 s |

- checked: `mutfollow.js` → `mutfollow.out` (sha256 `140f12293bfaf27d`): applied 5 / caught 5 / NOT APPLIED 0. The seeded faults:
  steer sign, pit exit, the no-ground rule, the line term, the gear hold.
- What this cannot show: the sign and the gain on his car. Those are F2 and F3 in AC.

## 7. Before the lap: the probe's steer joints did not move (B, 18:2x local; changes no row)

From `handback/p-d697-steer-B_2026-12-05.md` §4, read from E's runs' own replays:
- In arm 3, the probe car's wheels stayed within 1.3° of the body for the whole run, though its servos were commanded to 36-60°.
- In arm 4 they stayed within 0.4°. His own replays show his wheels at 4-20° when he steers.

So a red F2 or F3 on this lap reads first as "the joints did not move", not as the law. The rows stay as registered. The score
will name which reading the record supports: I will check the lap's own replay for wheel angles before scoring F2 and F3.

## 8. The lap scored: arm 5 (E's §11 in `handback/p-d697-runs-E_2026-12-05.md`; run 23:49-23:55Z, before the chair's hold reached E)

The car was O's inp1f-ls4 (sha list dac8f584…), on my GO. The record is `C:\consonance-scratch\e-d697\p1\arm5\rec`, with the CSP log
beside it, and its own replay is in the run's `after\added\replay\temp`.

checked: `node scorefollow.js …\arm5\rec` → `score_arm5.out` (sha256 a7df30213eb332f6; scorer 36f7bd3806d6ed0d). The controller's
log lines are read from `arm5-csp.log`.
- **Modes:** held before the green, then two tries.
  - Try 1: pit exit 10.76 s, profile 13.85 s, parked 20.85 s.
  - The game put it back in its box (E §11).
  - Try 2: pit exit 22.51 s, profile 25.78 s, parked 32.78 s.

| row | read | verdict |
|---|---|---|
| **F1 pit exit** | Both tries logged "15.0 m off the pit line at pit row 32; the exit gives up, the profile drives". Neither logged "merged". | **RED** (correction below) |
| **F2 the steer's sign** | 2,662 frames; weight agreeing 1,709.8, opposing 949.6 | GREEN by the registered rule; see below |
| **F3 holding the line** | 2,663 mode-1 ground frames; \|offset\| median 18.48 m, p95 38.34 m; steer at its limit on 2,637 of them | **RED** |
| **F4 pace** | no frame with neither pedal at a limit | NOT READ |
| **F5 distance** | parked twice: "stuck (going backwards) at row 8224, 14.6 m off the line, 34 km/h" and "stuck (off the line) at row 6557, 43.9 m off the line, 43 km/h" | read, not scored. inferred: rows located on a car 15-44 m off the line are not a distance along it; not compared with the solo car |

**The registered unwelcome outcome fired**, in its own words: the steer sat at its limit (from the pit exit on, 99% of mode-1
frames) while the offset grew past 10 m, and the car was parked off the line, twice.

**Why, from the lap's own replay** (`probecar.js` on the arm 5 replay, sha256 999f5a8b3e3d37a3):
- From 13.3 to 15.4 s the steer field reads −179.9° (full lock) at 59-128 km/h, and all four wheels read 0.0° against the body.
- The wheels move only in the jump and tumble after 17.9 s, where the yaw runs to −159, 282 and 398°/s. The run's maxima
  (21.9 / 21.5 / 35.4 / 35.6°) come from then.
- **So even at full lock the probe's steer joints did not move.** This extends `p-d697-steer-B` §4 from ±0.3 to ±1.
- F2's agreement, therefore, is not a steer response. inferred: the heading turns with the road and the slope while the steer sits
  at a limit. The rule was registered as a sign map and it reads green. I leave the verdict as the rule gives it and do not
  count it as evidence that the steer works.

**What the lap answers.** The solo car's law drives his real car through its inputs as far as the gas, brake and gear go. It
cannot steer it, because the steer joints do not move on this car. The law is not tested yet: every red here sits behind
the joints.

### Corrections (§8)

- **My scorer's F1 read GREEN, and that was wrong.** It took the first profile-mode frame as a merge, and read "max |offset| in 6:
  14.59 m" from frames sampled before the 15.0 m give-up. The controller's log says the exit gave up both times, so F1 is RED. The
  scorer is not changed after the run; the log is the source for F1.
- §7 said I would read the lap's replay before scoring F2 and F3. I did, and that changes F2's meaning, not its verdict.
