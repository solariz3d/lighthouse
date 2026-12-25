# 05. Our AI driver, from the room's record, against v0.13.0

Reader 5 of 6. Written 2026-12-25. Read only. Nothing was run from the mod's source, the game was not started, and the driver's own code was not opened (it is not in this repo).

How to read the references:

- `brief:NN` = `briefs/t180_export_ai_line.md:NN`. His words there are verbatim. Where I quote him, the quote is marked as his.
- Other record files are named relative to `exo_memory/`.
- Mod files are written `Source/base/data/script.lua:NN (v0.13.0)`. `(v0.12.0)` is the old release. `(12-04)` is commit 931d883, the mod's repo on 2026-12-04, which the record calls "the head".
- "checked" = I opened the line this turn. "inferred" = reasoned, not read. "not found" says where I looked.
- Track names are the record's labels. The laptop's files write [L-S2] and the desktop's write TH for the same track: both name the profile with sha256 38b6d6f8 (`handback/p-d706-car21-B_2026-12-07.md:266`, `handback/p-l311-gears-B_2026-12-09.md:24`, `handback/p-l302-lines-A_2026-12-06.md:36`). inferred from the shared hash.

## The short answer

- Our driver is a changed copy of the mod's own experimental opponent script, in a separate car folder. It makes the tyres forceless and pushes the car with scripted forces. It follows a speed profile and a line that we give it as files.
- v0.13.0 rewrote that opponent script and changed how `script.lua` calls it. Every edit we made was anchored to functions that are no longer there.
- Two physics versions run through our builds. car7 to car12 ran on the 12-04 head. car14 onward, and all of car21, ran on his installed v0.12.0. The 12-04 head's shared physics files are the same as v0.13.0's except five files (section 3). So the car21 line is built on the old car, and the car11 line is built on what became the new one.
- Everything measured from his driving was measured on v0.12.0.
- The work was parked by him on 2026-12-09. The base at the stop is plain car21: about 101 s a lap against his 88.534 s, at a pace setting of 0.70.

## 1. What our AI driver is

### The car

- It is its own car folder, `b_d691_t180_ai`, placed beside his Mach 6. His installed car is never changed (`handback/p-d691-p3-B_2026-12-02.md:10-12`, `:39-45`).
- First build (2026-12-02): physics, extension, skins and ui from the mod's GitHub head build; model, collider, textures and sound from his installed release, renamed to the folder's name. 146 files. No `data.acd`, so the game reads the plain `data/` folder (`handback/p-d691-p3-B_2026-12-02.md:39-45`).
- From car14 on (2026-12-05): the `data/` folder is his v0.12.0 extract whole (73 files), plus the AI-only files, with `script.lua` and `setup.ini` changed (`handback/p-l296-landing-B_2026-12-05.md:1204-1213`).

### The files it replaced or added

| File in the car's `data/` | What | Where the record says so |
|---|---|---|
| `script_opponent.lua` | Replaced. The head's file (354 lines) with our profile driver, owned controls, stuck check and tow added. 727 lines at first; over 2,000 by car21 | `handback/p-d691-p3-B_2026-12-02.md:28`; line refs up to :2064 in `handback/p-d706-car21-B_2026-12-07.md:666` |
| `script.lua` | Changed. An AI trigger for the jacks (`aiDriver.jackHold`), and on v0.12.0 builds an AI branch that v0.12.0 does not have | `handback/p-l296-landing-B_2026-12-05.md:1121-1122`, `:1127`, `:1212` |
| `setup.ini` | Changed. `[WING_1]` pinned to one value (MIN = MAX = DEFAULT) | `handback/p-l296-landing-B_2026-12-05.md:1213`; brief:306 |
| `t180_profile.lua` | Added. Reads the profile CSV, builds the speed target, finds the car on the line | `handback/p-d691-p3-B_2026-12-02.md:29` |
| `t180_airpitch.lua`, `t180_leastline.lua`, `pid_v1.lua`, `pid_v2.lua` | Added. Pitch hold in flight, the least-steer line | `handback/p-l296-landing-B_2026-12-05.md:1208-1209` |
| `t180_grip.lua`, `t180_up_<track>.csv`, `t180_drift_<track>.txt` | Added in car21. Grip ceiling, the road's up vector per row, one section's drift angle | `handback/p-d706-car21-B_2026-12-07.md:279-284` |
| `t180_arms.lua`, `t180_arms.txt`, `t180_tech.lua`, `t180_tech_ref.txt`, `t180_b21b.lua`, `t180_c21d.lua`, `t180_gears.txt` | Added in car21b to car21g. Test arms, his lap A per row, pedal edits, the gear rule | `handback/p-d706-car21-B_2026-12-07.md:581-587`, `:682`; `handback/p-l311-gears-B_2026-12-09.md:45` |
| `t180_profile_<track>__<layout>.csv` | The speed profile and line, copied into the car by the run harness | `handback/p-d691-p3-B_2026-12-02.md:73-78` |
| `t180_pace_sweep.txt`, `t180_fit_air.txt`, `t180_jack_length.txt` | Optional settings files (section 2) | `loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md:249-250`; brief:362; `handback/p-l293-jack-B_2026-12-05.md:162` |

### The kind of model

- It is the mod author's experimental opponent module with our driver on top. The record: "It makes the tyres forceless and pushes the car with scripted forces" and "We built on it because it already drove" (brief:358).
- Every step it sets `ForcelessTyres` on all four wheels and sets the brakes to 0. Each wheel is the author's own model: a lift that holds the hub 0.4 m over the road, grip = minus lateral speed x 300 x g (g clamped 1 to 4), drive = 5,000 N x gas per wheel, applied only within 0.45 m of the road (`handback/p-l296-landing-B_2026-12-05.md:1176-1182`). checked in the mod: `Source/base/data/script_opponent.lua:33-36, :55-56, :60, :320-321 (12-04)`.
- So on the ground it uses none of the game's engine, gearbox or tyres. The game's coilover, dampers and bump stops are still in its path (`handback/p-l296-landing-B_2026-12-05.md:1183-1189`).
- What still reaches it from the real car: the jet, the scripted downforce, the roll from steer in the air, the jacks and the stabilizer (`handback/p-l296-landing-B_2026-12-05.md:1191-1196`).
- It needs a file per track: a speed profile by metre and a line. It does not read the road at run time. His 2026-12-03 00:45 target, a driver that "sees the track geometry in real time" (brief:111), was not built. car21's up vectors are also a file, for one track (`handback/p-d706-car21-B_2026-12-07.md:260-268`).

### The other routes that were tried

- **inp1** (2026-12-05 onward): his real v0.12.0 car driven by writing a driver's inputs. It is his 05:21 wish (brief:357-359). It closed on 2026-12-07: the game refuses every script command to turn the steer joints of a car in an AI slot (74,264 of 74,264 refused, `librarian/2026-12-06.md:880`).
- **The car-0 route** (2026-12-06): our law driving his real car from the player's seat. Retired at his word of 08:44 (`librarian/2026-12-06.md:720-722`).

### Where the code is kept

- Not in this repo: "None of the Lua or the tools is in this commit: the lighthouse repository is public, and the modified script is the car's code under its licence and his rule (local only)" (`handback/p-d691-p3-B_2026-12-02.md:48-49`).
- In the private GitHub repo `t180-ai-driver` (brief:216). Branches named in the record: `b-d706-car21`, `-car21b`, `-car21c`, `-car21d` (e429d5e6f), `-car21s`, `-car21t`, `o-d706-armpass` (a1bed40), `e-d706-car0` (ce8e3a1) (`loop/handoff_t180_2026-12-08-D-for-L.md:22-27`, `:92-93`); `b-l311-gears` (754fbe66) (`handback/p-l311-gears-B_2026-12-09.md:39-41`); `c-l297-car17` (3ce15a02d) (`loop/handoff_t180_2026-12-07-D-for-L.md:17`).
- The built cars, the run records and his replays are in private releases of that repo, never in git: `d706-to-l-2026-12-08` (`loop/handoff_t180_2026-12-08-D-for-L.md:29-43`) and `l302-lines-2026-12-06` (`handback/p-l302-lines-A_2026-12-06.md:9`).
- The working trees are scratch folders on his two machines.

### The lineage

Lap times are the record's. "Head" and "v0.12.0" are the physics under the build.

| Build | Date, machine | Physics | What it tried | How it ended |
|---|---|---|---|---|
| D691 first car, `carout` | 12-02 D, 12-03 L | head | The head's opponent script made to follow the builder's speed profile | Run 1 on the flat bowl: "looked slow but stayed on the track" (his, brief:113) |
| `carout-sweep`, run-3 car | 12-03 L | head | A pace sweep file and a gear hold | AI laps 15.640 to 15.652 s against his 15.181 s on the builder's oval F1 (`loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md:388`, `:556`). His: "it was amazing, just about as fast as me if i was at home on my setup" (brief:135). Named the reference car (brief:254) |
| `carout-tow`, `-steer`, `-rate` | 12-03 L | head | Tow recovery, a steering change, a rate term | Oval laps 50.0 to 50.1 s (brief:246). On [L-S1]: a wiggle on straights (his, brief:182) |
| `carout-rx`, `-pit`, `-settle`, `-stand`, `-flick`, `-air` | 12-03 D | head | Pit exit, settle after a put-back, standstill steer, a steer flick before a lip, air control on [L-S4] | Built and tested offline and in runs (`loop/packet_t180_ai_driver_on_D_2026-12-03.md:213-253`, `:374`, `:472`) |
| car7 | 12-04 L | head | Jack held 1.09 s, bank fix, drift gains | Run 7 on [L-S2]: "i think it landed the jump but falls after on the next turn" (his, brief:269). Its driver swings the nose 5.6 degrees against the old driver's 0.94 (brief:285) |
| car8, car9 | 12-05 L | head | Jack rod cut to 0.51 m, landing recovery, least-steer line | Runs 8 and 9: "it made 1 out of 3 landings, the problem is the landing isnt smooth" (his, brief:299) |
| car10, car10b | 12-05 L | head | Yaw damped at the lip; 10b with no steer in the air | Run 10 lap 2: 111.8 s. His record 88.5 s (brief:333) |
| **car11** | 12-05 L | head | car10 with the steering rate part off | **Laps 3 to 6 at 99.5 to 99.8 s** (`loop/handoff_t180_ai_driver_2026-12-05-L.md:6`). On D: 99.475, 99.280, 99.392 (`handback/p-d706-scorecard-P_2026-12-07.md:1781`). The best pace on record |
| car12, car12b | 12-05 L | head | The pitch hold aimed at the landing's top | Built; tested offline (`librarian/2026-12-05.laptop.md:27`, `:41`) |
| car13 | 12-05 L | head | His jack timing replayed | Kept as a trace only (`librarian/2026-12-05.laptop.md:48`, `:54`) |
| car14 | 12-05 L | **v0.12.0** | car10's driver on his installed car's physics, rod back to 1.2 m, wing pinned to his -5 | Fit run lap 2: 109.2 s, lands 22 m past the top with the override pressed (`loop/handoff_t180_ai_driver_2026-12-05-L.md:8`). His: "it is slower and messes up the jump turning before" (brief:356) |
| car15 | 12-05 L | v0.12.0 | car14, rate part off, longer landing recovery | Staged without the override file. Tumbled, no lap. His: "failed first jump, but it did jump jack" (brief:362) |
| car16 | 12-05 L, run 12-06 D | v0.12.0 | The override aim as code in the car | The base D took. His 05:21 on 12-06: "perfectly consistent on the laptop" (`librarian/2026-12-06.md:722`) |
| car17 | 12-05 L | v0.12.0 | Look-ahead steering, K_S = V/(2.6 g) | Parked; folded into car19c (`librarian/2026-12-06.md:566`) |
| car18, 18b, 19, 19c to 19f | 12-06 D | v0.12.0 | Steer and gas after touchdown, his way | car19f: laps 99.82 to 100.08 s (`handback/p-d706-car21-B_2026-12-07.md:102`). Its landing was his "close to perfect" (`librarian/2026-12-06.md:722`) |
| **car21** | 12-07 D | v0.12.0 | car19f plus a grip ceiling from his car's tyre data, and a drift target from the line's turn rate | **Laps 101.015 and 100.991 s** at 0.70 (`handback/p-d706-scorecard-P_2026-12-07.md:1875`). Lands the jump 3 of 3. "More sideways" met in three sections (`librarian/2026-12-06.md:762`). The base when work stopped |
| car22 | 12-07 D | v0.12.0 | His tyre law on the scripted wheels | No lap. 11 stalls (`librarian/2026-12-06.md:770`) |
| car23 | 12-07 D | v0.12.0 | His own steering controller | No lap. Spins at rows 256 to 258 on all 18 passes (`librarian/2026-12-06.md:810`) |
| car21t | 12-07 D | v0.12.0 | His lap A replayed row by row | Stuck at row 41. His: "but see it should learn from the technique how to drive, not just using a script to copy it for one track" (brief:379) |
| car21b | 12-07 D | v0.12.0 | Pedal edits from his lap A, a geared drive | "car21b's input edits moved tenths" (`loop/handoff_t180_ai_car21_2026-12-08-D.md:9`) |
| car21c | 12-08 D | v0.12.0 | car21b plus gear arms and an envelope cap | His: "it is too slow, and uses too much angle in corners it shouldnt, also from what i can hear, it is barely reving" (brief:383) |
| car21d | 12-08 D | v0.12.0 | Gear, angle gate, braking and grip changes stacked | His: "saw it crash on jump. it isnt doing it right, so ended it." (brief:384) |
| car21g | 12-09 L | v0.12.0 | Ladder step 1: the gear fix only | Passes of 109.3 and 109.7 s. Held second gear 45% of each pass. "The bench is green, but the bar is not met" (`handback/p-l311-gears-B_2026-12-09.md:10-18`, `:83-90`) |
| inp1 and its letters | 12-05 L to 12-07 D | his real v0.12.0 car | Inputs written to the real car; a hub force standing in for the steer | Closed: an AI slot's steer joints cannot be moved by script (`librarian/2026-12-06.md:880`) |

Not found: a build named car20. I searched `handback/`, `loop/` and `librarian/` for the word; three files mention it and none defines it.

## 2 and 3. What it leans on in the car, and what v0.13.0 did to each

Each row: the thing, where the record states it, then the v0.13.0 source.

### 2a. The hook into the car's script

| # | What we lean on | Record | v0.13.0 |
|---|---|---|---|
| 1 | `script.lua` runs the opponent for a car when its number is not 0, and the opponent applies its own forces inside `update` | `handback/p-d691-p3-B_2026-12-02.md:56-63`; checked `Source/base/data/script.lua:188-189 (12-04)` | **changed.** The test is whether the game drives the car, and `update` now returns a command table that `script.lua` uses for the jet and passes on to `aiDriver:applyForces` (`Source/base/data/script.lua:215-218, :245-255, :494, :522-523 (v0.13.0)`) |
| 2 | The opponent file's own shape: `Wheel:update`, `Opponent:updateSteer`, `Opponent:runCustomAIControl`, the speed rule `baseSpeed = 600` | Our edits are placed "by exact anchors" in those functions (`handback/p-d706-car21-B_2026-12-07.md:107-122`); checked `Source/base/data/script_opponent.lua:29, :99, :128, :279 (12-04)` | **gone.** The file is rewritten (354 to 682 lines). A search of `Source/base/data/script_opponent.lua (v0.13.0)` for `function Wheel`, `updateSteer`, `runCustomAIControl` and `baseSpeed` finds none. The other reader's page `04_opponent_upstream.md` has the new file in full |
| 3 | Forceless tyres and zero brake torque for an AI car | `handback/p-l296-landing-B_2026-12-05.md:1178` | **same.** `Source/base/data/script_opponent.lua:476-477 (v0.13.0)` |
| 4 | The per-wheel model: lift to 0.4 m, grip 300 x g, drive 5,000 N x gas, brake 400 x speed, acts within 0.45 m | `handback/p-l296-landing-B_2026-12-05.md:1179-1182`; car21's ceiling clamps exactly that grip line (`handback/p-d706-car21-B_2026-12-07.md:109-110`, `:262`) | **gone.** The new file has no per-wheel grip or drive law. Its constants are different things: `tireLift = 0.5`, `tireVerticalRate = 200000`, `mu = 20.0` (`Source/base/data/script_opponent.lua:19-25 (v0.13.0)`), and one force at the body (`:657-666`) |
| 5 | Our driver writes `Data.gas` before the jet reads it, so the jet follows our target | `handback/p-d691-p3-B_2026-12-02.md:61-63` | **changed.** For an AI car the jet takes `aiCommand.throttle` and `aiCommand.afterburner`; the gas and clutch path is the player's branch only (`Source/base/data/script.lua:253-281 (v0.13.0)`) |
| 6 | The AI trigger for the jacks, `aiDriver.jackHold`, passed into `jumpJackSystem:update` | `handback/p-l296-landing-B_2026-12-05.md:1127` (ours; not in the mod at 12-04: checked, `jackHold` does not occur in `Source/base/data/script.lua (12-04)`) | **not there, and the place moved.** v0.13.0 runs `jumpJackSystem:update` only in the player's branch (`Source/base/data/script.lua:217-229 (v0.13.0)`). An AI car's jacks are not updated at all. `jack` does not occur in the new opponent file |
| 7 | No steer controller runs for the AI; corner control never acts on it | `handback/p-l296-landing-B_2026-12-05.md:1065-1070`; `librarian/2026-12-05.laptop.md:54` | **same.** The controller is in the player's branch (`Source/base/data/script.lua:231-240 (v0.13.0)`) |
| 8 | inp1's premise: v0.12.0 "has no AI branch at all: its `script.update` runs the player's controls, jacks and steer controller for every car" | `handback/p-l296-landing-B_2026-12-05.md:1121-1122`; checked `Source/base/data/script.lua:162-166 (v0.12.0)` | **changed.** v0.13.0 has the AI branch, so the player's controls and controller no longer run on an AI-controlled car (`Source/base/data/script.lua:217-240 (v0.13.0)`) |

### 2b. The jacks

| # | What | Record | v0.13.0 |
|---|---|---|---|
| 9 | Rod length 1.2 m, base force 60,000 N, four jacks | `research/t180_car_how_it_works_2026-11-27.md:93-94` | **same.** `Source/base/data/script.lua:52-68 (v0.13.0)`; `:33-49 (v0.12.0)` |
| 10 | The AI copy's 0.51 m rod | Ours, from the AI-only file `t180_jack_length.txt`, "sized for the head's law" (`handback/p-l293-jack-B_2026-12-05.md:82-84`, `:162`; `handback/p-l296-landing-B_2026-12-05.md:1126`). Dropped from car14 on | Not the mod's. Nothing to compare |
| 11 | The jack law car13 and car14 took from his car: "full force for charge/10 s, `script_jumpjack.lua`:110" | brief:316; `handback/p-l296-landing-B_2026-12-05.md:1127` | **changed.** Old: the base force times the charge to the power 0.001, near full for any charge (`Source/base/data/script_jumpjack.lua:110 (v0.12.0)`). New: the base force times the charge (`Source/base/data/script_jumpjack.lua:288 (v0.13.0)`). The new law is the 12-04 head's law, the one the 0.51 m rod was sized for |
| 12 | Charge in 2 s, drain 10 per second | `research/t180_car_how_it_works_2026-11-27.md:95-96` | **same values**, now named settings: `chargeTime` 2, `dischargeRate` 10 (`Source/base/data/script_jumpjack.lua:39-40, :124, :293 (v0.13.0)`; old `:82, :158 (v0.12.0)`) |
| 13 | The ground under the jack shoe: 40,000 x depth^0.2, no damping, friction 10 | `handback/p-l296-landing-B_2026-12-05.md:1127` | **changed.** Old line `Source/base/data/script_jumpjack.lua:116 (v0.12.0)`. The new file is 310 lines against 173, with new contact and friction code (`:47-50, :134-193 (v0.13.0)`). The release notes: "Jump jacks: fixed some math errors in force generation, especially surrounding shoe-ground interactions" (`CHANGELOG.md`, v0.13.0, Physics Code). The other reader's page `01_physics_code.md` section 4 has the maths |
| 14 | Our jack timing: held 1.09 s, released 0.045 to 0.049 s before the lip | brief:346 | Ours. It was timed against the old law |

### 2c. The jet and the override

| # | What | Record | v0.13.0 |
|---|---|---|---|
| 15 | Full gas alone gives turbine 0.4 | brief:350, brief:353 | **same.** The gas times 0.4, `Source/base/data/script.lua:262 (v0.13.0)`; `:174 (v0.12.0)` |
| 16 | The drift helper adds turbine from 20 to 60 degrees of drift ("the repo's 30") | brief:350, brief:353; `research/t180_car_how_it_works_2026-11-27.md:54-56` | **changed.** Start 20 to 30, end 60 the same: `Source/ohyeah2389_t180_mach6/data/car_config.lua:12-13 (v0.13.0)`; `:17-18 (v0.12.0)`. The record's own sum: the helper beats plain gas above about 36 degrees with the 20 start, about 42 with the 30 start (brief:353) |
| 17 | Thrust multiplier 1.5, idle 0.1, thrust curve level 0.3, shaft inertia 0.2, friction 0.08 | `handback/p-l296-landing-B_2026-12-05.md:1128-1129` | **changed.** 3.15, 0.05, 0.2, 0.18, 0.07: `Source/ohyeah2389_t180_mach6/data/car_config.lua:14-23 (v0.13.0)`; old `:19-29 (v0.12.0)` |
| 18 | Core thrust with no loss when straight | `handback/p-l296-landing-B_2026-12-05.md:1128` | **changed.** A drift factor, 0.6 at zero drift: `Source/base/data/script_turbojet.lua:131-134 (v0.13.0)`. Not in v0.12.0 |
| 19 | Afterburner up to 2,500 N | same row | **changed.** 6,000 N: `Source/base/data/script_turbojet.lua:149-150 (v0.13.0)`; `:109 (v0.12.0)` |
| 20 | The jet pushes at (0, 0.77, -2), above the origin, so it is the nose-down moment in flight | `handback/p-l296-landing-B_2026-12-05.md:1128` | **same point.** `Source/base/data/script_turbojet.lua:74 (v0.13.0)`; `:53 (v0.12.0)`. The force at that point is the changed thrust above |
| 21 | In flight, the gas and clutch path is not cut on his car | `handback/p-l296-landing-B_2026-12-05.md:1131` | **changed.** Halved with no wheel load: `Source/base/data/script.lua:244, :279 (v0.13.0)`. For an AI car the factor waits on a value that is never set, so it is always 0.5 (`:245-247`). v0.12.0 has no such factor |
| 22 | The override button, `__EXT_LIGHT_B`: turbine to full, afterburner once past 0.9. His LB | brief:318, brief:323-328 | **same id, same rule, bigger force.** `Source/base/data/script_controls.lua:16 (v0.13.0)`, `:17 (v0.12.0)`; `Source/base/data/script.lua:269-275 (v0.13.0)`, `:178-185 (v0.12.0)`. It is not cut in flight in either. In v0.13.0 it is read in the player's branch only (`:256` on), so an AI car no longer sees his LB, which the record had flagged as a risk (`handback/p-l296-landing-B_2026-12-05.md:1092-1093`) |
| 23 | The "all jacks" button, `__EXT_LIGHT_A`. His pad B | brief:318 | **same.** `Source/base/data/script_controls.lua:13 (v0.13.0)`, `:14 (v0.12.0)` |
| 24 | The clutch channel is corner control, and `1 - clutch` also feeds the turbine: (1 - clutch)^0.1, always on, afterburner above 0.9 | brief:321, brief:327; `handback/p-l296-landing-B_2026-12-05.md:1130` | **changed.** (1 - clutch)^0.2 with a 0.01 dead band, only when the setup's Turbine on Clutch is on, afterburner above 0.95 times the setup's Afterburner Level: `Source/base/data/script.lua:260-266, :277 (v0.13.0)`; old `:173-175, :186 (v0.12.0)`. Corner control itself still reads `1 - Data.clutch` in the Classic controller (`Source/base/data/script_wheelsteerctrlr.lua:187 (v0.13.0)`, `:202 (v0.12.0)`) |
| 25 | Our pitch hold's clutch map, `clutchFor(u) = 1 - u^5`, written for ^0.2 | `handback/p-l296-landing-B_2026-12-05.md:1130` | The exponent is ^0.2 in v0.13.0, but an AI car's jet no longer reads the clutch at all (row 5) |
| 26 | Jet heat: damage on channels 18 and 19, heat on 21 and 22; the AI does not read it | brief:231 | **same channels.** `Source/base/data/script.lua:293-297 (v0.13.0)`, `:200-204 (v0.12.0)`. The heat rates changed (`CHANGELOG.md`, v0.13.0: "Less core heating", "Higher core and frame cooling with airspeed"). 21 and 22 are now stored in replays (`Source/base/data/car.ini:6 (v0.13.0)`) |
| 27 | The jet's fitted moment in flight: about 30.6 degrees/s2 per kN on the core, 27.3 on the afterburner; afterburner 0.066 to 0.076 s after the press | `librarian/2026-12-05.laptop.md:74`, fitted on car14's run on v0.12.0 | Ours. Fitted on the old jet (rows 17 to 21). The record's own rule when the physics changed once before: the plant and every sim figure "need refitting" (`handback/p-l296-landing-B_2026-12-05.md:1157-1158`) |

### 2d. Setup items

| # | What | Record | v0.13.0 |
|---|---|---|---|
| 28 | `WING_1`, the flight stabilizer. Read from the game at the car's start; pinned in the AI car's `setup.ini`. He runs -5 on [L-S2], -3 on [N2-3] | brief:298, brief:306, brief:370; `handback/p-d706-car21-B_2026-12-07.md:697` | **same.** Section `[WING_1]`, -10 to 30, step 1: `Source/base/data/setup.ini:1099-1105 (v0.13.0)`, `:462-468 (v0.12.0)`. `aero.ini` `[WING_1]` ANGLE=6 in both (`Source/base/data/aero.ini:26, :37`). It is a stock item, not a script item, so it is not hashed |
| 29 | Corner control items by index: 10 front gain, 11 rear gain, 12 curve, 15 yaw-rate multiplier | brief:321; checked `Source/base/data/script_wheelsteerctrlr.lua:203-206 (v0.12.0)` | **changed: index to ID.** Read as `CORNER_FRONT_GAIN`, `CORNER_REAR_GAIN`, `CORNER_CURVE`, `CORNER_YAW_POWER` (`Source/base/data/script_wheelsteerctrlr.lua:35-38, :188-191 (v0.13.0)`). The sections are `[CUSTOM_SCRIPT_ITEM_44208951]`, `_17157036`, `_19942537`, `_97910558` (`Source/base/data/setup.ini:1043, :1056, :1069, :1082 (v0.13.0)`); old `[CUSTOM_SCRIPT_ITEM_10]` and so on (`:407, :420, :433, :446 (v0.12.0)`) |
| 30 | Every other script item the record names by number: 0 to 7, 13, 14, 16, 17, 20, 21 | `research/ac_setups_for_ai_cars_2026-12-03.md:21` (the sections in his saved tunes) | **changed the same way.** v0.12.0 reads `CUSTOM_SCRIPT_ITEM_<n>` (`Source/base/data/script_wheelsteerctrlr.lua:75-175 (v0.12.0)`; item 9 at `Source/base/data/script.lua:20 (v0.12.0)`). v0.13.0 reads names such as `STEERING_RANGE`, `YAW_RATE_POWER`, `LINKAGE_RATIO` (`Source/base/data/script_wheelsteerctrlr.lua:21-38`, `script.lua:21, :43-46 (v0.13.0)`). inferred, not checked in the game: a tune he saved on v0.12.0 carries the old section names, so its script-item values would not be found by the new car |
| 31 | Which steering controller: one, Classic | brief:317; `handback/p-l296-landing-B_2026-12-05.md:1136` | **changed.** Three models picked by `STEER_CONTROLLER_MODEL`, default 1 = Classic (`Source/base/data/script.lua:21-34 (v0.13.0)`; `Source/base/data/setup.ini:758-764`; `steer_ctrlr_models.lut`). Classic's target yaw rate is still the stick times 12 (`Source/base/data/script_wheelsteerctrlr.lua:207 (v0.13.0)`, `:222 (v0.12.0)`). The 12-04 head already had the three models (`research/t180_car_how_it_works_2026-11-27.md:38`). The other reader has the controllers |
| 32 | Gear and final-drive sections `[GEAR_1]` to `[GEAR_6]`, `[FINAL_GEAR_RATIO]`, mapped through `ratios.rto` and `final.rto` (car21b's gear rule) | `handback/p-d706-car21-B_2026-12-07.md:679-688` | **same names and same ratio lists.** `Source/base/data/setup.ini:1114-1156 (v0.13.0)`, `:477-519 (v0.12.0)`; `ratios.rto` and both `final.rto` files are byte-equal by checksum |

### 2e. Numbers read from the car's data

| # | What | Record | v0.13.0 |
|---|---|---|---|
| 33 | Wheelbase 3.43 m | `research/t180_car_how_it_works_2026-11-27.md:120`; "the law reading each car's own wheelbase, steer lock and grip instead of his car's constants" is proposed, not built (brief:366) | **same.** `Source/base/data/suspensions.ini:10 (v0.13.0)`, `:9 (v0.12.0)` |
| 34 | Steer lock 180, ratio 15; wheel servo to +-180 degrees at 200 degrees/s | `research/t180_car_how_it_works_2026-11-27.md:118-119` | **same.** `Source/base/data/car.ini:36-37`; `Source/base/data/script_threesixtyctrlr.lua:18-22 (v0.13.0)` |
| 35 | Tyre grip: his `tire_lat_curve.lut`, read by car21's grip ceiling and by inp1's hub steer | `handback/p-d706-car21-B_2026-12-07.md:38-40`, `:255-256` | **same.** `tire_lat_curve.lut` and `tire_long_curve.lut` are byte-equal between the two releases (checksum 473762503 and 3001148029 on both). Tyre radius 0.395 and width 0.45 the same (`Source/base/data/tyres.ini:19-20`) |
| 36 | Mass | car21's ceiling uses his `car.ini` TOTALMASS (`handback/p-d706-car21-B_2026-12-07.md:256`; the figure is struck out in the record) | **same.** `Source/base/data/car.ini:14` is the same line in both releases |
| 37 | Scripted downforce: the coefficient, the sensor 1 m ahead, reach 1.0 m, fade from 0.5 to 0.9 m | `research/t180_car_how_it_works_2026-11-27.md:74-78`; car21's ceiling adds it to the load (`handback/p-d706-car21-B_2026-12-07.md:36`; the figure is masked in the record) | **changed.** Base -200 to -150; sensor at the centre; reach 2.0 m; fade from 0.5 to 2.0 m; a new stalling term under 0.5 m: `Source/base/data/script.lua:487-497, :512 (v0.13.0)`; old `:377-381 (v0.12.0)`. For an AI car the stalling term is kept at 0 or above (`:494`) |
| 38 | Roll from steer in the air: none on his car | `handback/p-l296-landing-B_2026-12-05.md:1135`; brief:304 | **changed.** Steer x 100 x (1 - suction) at +-10 m: `Source/base/data/script.lua:548-556 (v0.13.0)`. The 12-04 head had it (`:485 (12-04)`); our air control was first written on it and then lost it on v0.12.0 |
| 39 | Engine torque for car21b's geared drive: `power.lut` torque x ratio | `handback/p-d706-car21-B_2026-12-07.md:605-607` | **changed.** Peak 820 at 7,200 rpm to 432 at 7,200 to 7,600: `Source/ohyeah2389_t180_mach6/data/power.lut:7-8 (v0.13.0)`, `:7 (v0.12.0)` |
| 40 | Final drive 2.571, limiter, sixth gear | `handback/p-l296-landing-B_2026-12-05.md:1141`; `handback/p-d706-car21-B_2026-12-07.md:775` | Final **changed**, 2.571 to 2.625 (`Source/ohyeah2389_t180_mach6/data/drivetrain.ini:20`). Limiter 9,200 and GEAR_6 0.870 the **same** (`engine.addon.ini`, `drivetrain.ini:18`) |
| 41 | Dampers as constants; bump-stop gap 0.05 m, no rate; brakes held under 10 km/h | `handback/p-l296-landing-B_2026-12-05.md:1138-1139`, `:1143`; these bear on the landing (`:1188-1189`) | **changed.** Damper LUTs with setup clicks and a `bumpstops.ini` are new files in v0.13.0. Bump-stop default index is 0 (the 100k table) (`Source/base/data/bumpstops.ini:5, :24 (v0.13.0)`; it was 2 on 12-04). The brake hold is removed (`CHANGELOG.md`: "Removed brake auto hold mechanism") |
| 42 | The stock `ai.ini` | `handback/p-d690-r6-lib_2026-12-02.md:80-82` | **same** on the lines I compared (UP, DOWN, BRAKE_HINT, LOOKAHEAD BASE, ULTRA_GRIP, AERO_HINT): `Source/base/data/ai.ini:5-26` |

### 2f. Things that are ours, not the car's

These are not in the mod, so v0.13.0 cannot move them. They are listed because each was sized on one physics version.

| What | Record | Sized on |
|---|---|---|
| Pace cap: `t180_pace_sweep.txt` base, step, max. Runs 8 to 11 and car21 ran at 0.70; the AI level alone gives 0.77 | brief:333; `handback/p-d706-car21-B_2026-12-07.md:405`, `:422` | head (runs 8 to 11), v0.12.0 (car21) |
| The speed profile for [L-S2]: his own lap, capped (`ls2_landing1_capped_his`) | `handback/p-l302-lines-A_2026-12-06.md:36` | his v0.12.0 driving |
| Landing recovery: `LAND_REC_S` 2.0, `LAND_STEER_WIN_S` 1.2, steer hand-back 0.5/s | brief:296; `librarian/2026-12-05.laptop.md:72`; `librarian/2026-12-06.md:554`, `:620` | head, then v0.12.0 |
| Air control: a pitch hold on the jet; car16's override aim, hold while the CG would cross the face top above 0.43 m + 2.0(T - 0.4)^2 | brief:304, brief:307; `loop/handoff_t180_ai_driver_2026-12-05-L.md:11` | v0.12.0 (car16) |
| Steering: aim from points 30 and 45 rows ahead; drift loop, slip about 66 degrees per unit of steer; `LINE_RATE_T_S` | brief:278, brief:291, brief:332 | head |
| car21's drift target, 0.64 s x the line's turn rate; the Bus Stop held at 50.6 degrees | `handback/p-d706-car21-B_2026-12-07.md:50-55`, `:228-230` | his v0.12.0 driving |
| Files read at run time, by `ac.readDataFile` from the car's own data first, then `io.load` from the track's `ai/` folder | `handback/p-d691-p3-B_2026-12-02.md:67-78` | not version-bound |
| The recorder app "Jump practice": reads the five jack buttons, and LB since 12-05 04:50 | brief:318, brief:351 | The button ids are unchanged (rows 22, 23) |

### What this adds up to

- **Moved under the car21 line (v0.12.0 physics):** rows 1, 2, 4, 5, 6 (the whole hook), 11 and 13 (the jack), 16 to 19 and 21 (the jet), 24, 29 and 30 (setup items by index), 37 (downforce), 38 (air roll), 39 and 40 (torque and final drive), 41 (dampers and bump stops).
- **Moved under the car11 line (head physics):** rows 1, 2, 4, 5, 6 only, plus the bump-stop default. The shared physics files of the 12-04 head and v0.13.0 differ in five files: `script.lua`, `script_opponent.lua`, `script_telemetry.lua`, `script_turbojet.lua`, `bumpstops.ini` (a directory compare of the two `Source/base/data` trees, this turn). The `script_turbojet.lua` change reuses vectors and changes no number (the 12-04 to v0.13.0 patch for that file). For the Mach 6's own files, the 12-04 values in the record (3.15, 30 degrees, 432, 2.625: `handback/p-l296-landing-B_2026-12-05.md:1128-1141`) equal v0.13.0's. inferred that nothing else in the Mach 6 folder moved after 12-04: I had the 12-04 tree for `Source/base` only.
- **Not moved:** forceless tyres, the tyre curves, mass, wheelbase, steer lock, the rod and base force, the button ids, `WING_1`, the gear lists, the 0.4 gas factor, the thrust point.
- The record itself named car11's physics "0.13.0" on 12-07 and dropped it for that reason: "He drives G#200, v0.12.0, on TH ... car11 is 0.13.0, so its physics stays dropped" (`handback/p-d706-car21-B_2026-12-07.md:20-23`).

## 4. Where the work stopped

### The last builds and their lap times, against his

His marks on this track: record 1:28.5 (his, brief:333); lap A 88.534 s; his ideal lap from best sectors 87.861 s (`loop/handoff_t180_ai_car21_2026-12-08-D.md:6`).

| Build | Laps | Setting | Against lap A |
|---|---|---|---|
| car11 on L | 99.5 to 99.8 s | pace 0.70, head physics | about +11 s |
| car11 on D | 99.382 s mean | 0.70 | +10.8 s |
| car19f | 99.82 to 100.08 s | 0.70, v0.12.0 | about +11.4 s |
| car21 | 101.003 s mean | 0.70, v0.12.0 | +12.467 s (`librarian/2026-12-06.md:900`) |
| car21g, gears arm | 109.3 and 109.7 s | 0.70, another layout of the track, on L | not comparable (`librarian/2026-12-09.laptop.md:36`) |
| car21 at pace 1.00, level 100 (L324, his footage run, 12-10) | no lap time in the record. The game ran 210.2 s; 1 lap event, 40 takeoffs, 39 landings | 1.00 | not read (`librarian/2026-12-09.laptop.md:450`, `:456`) |

Where car21's 12.5 s goes, by the record: slides that keep less speed than his 3.46 s; lower minimum speeds 3.11 s; part gas in his slides 2.43 s; slides he does not take 1.23 s (`librarian/2026-12-06.md:900`). Its slides drag about 1.7 times his (`loop/handoff_t180_ai_car21_2026-12-08-D.md:10`).

### The state at the stop

- **The base is plain car21.** "Plain car21 (arm c21) laps TH and lands the jump. It is the base" (`loop/handoff_t180_ai_car21_2026-12-08-D.md:6`).
- **The ladder that was set:** one change at a time on car21, each to lap clean before the next. 1 gears, 2 the angle gate, 3 braking by his deceleration, 4 grip (`loop/handoff_t180_ai_car21_2026-12-08-D.md:16-21`).
- **Step 1 ran once and did not pass** (car21g, 12-09). Not built after it: sizing the upshift by the pedal window, and one session per arm (`handback/p-l311-gears-B_2026-12-09.md:115-121`).
- **The landing** was the step after gears (`librarian/2026-12-09.laptop.md:45`). Not started.
- **Parked from 12-05, never run in the form planned:** his LB override recording (`loop/handoff_t180_ai_driver_2026-12-05-L.md:22`); the lines and difficulty plan past its step 0 (`loop/plan_t180_lines_difficulty_2026-12-05.md`); the field build on car21, "stopped before its build" (`handback/p-d706-field-B_2026-12-07.md:1-12`).
- **After 12-10:** no AI-driver work found. I searched `librarian/2026-12-14*.md`, `2026-12-15*.md`, `2026-12-16*.md`, `2026-12-18.md` and the handoffs of 12-12 to 12-16 for car21, "AI driver" and "opponent". The only hits are a release name and an inventory line.
- `librarian/2026-12-07*.md` and `2026-12-08*.md` do not exist. Those days are inside `librarian/2026-12-06.md` (981 lines, running to 12-08) and `librarian/2026-12-09.laptop.md`.

### His last words on it, in order (verbatim, his)

- 2026-12-07 18:17: "worst case scenario, if nothing works, cant we just try to balance out the model we made that works to be just as fast as the real cars?" (brief:377)
- 2026-12-07 18:56, on whether the benchmark AI could be a ghost: "on the track with them" (brief:378)
- 2026-12-07 19:02: "but see it should learn from the technique how to drive, not just using a script to copy it for one track" (brief:379)
- 2026-12-07 19:10: "what if we just say fuck it to wasting our usage on this, and refine what we know how to already do. tHE LAP tops model looked so close to perfect, it broke my heart that it wasnt really the t-180s. but it doiesnt mean we cannot make them feel and balanced out like the real things, people prob wont even notice if we make it ogof" then "good" (brief:380)
- 2026-12-07 19:16: "not just match it, but take it even faster if it can without obviously cheating and being unfair to what real drivable t-180s can do" (brief:381)
- 2026-12-07 19:19: "someone in the community asked me if we can set AIs individual tunes for the cars, which makes me think no since its not even really the car. Just one difficulty setting and thats it for the tweaking. But see, there has to be at least gear ratios and flight stabalizer. [TH] is a shorter technical track, but some tracks require higher top speed and longer gears" (brief:382; the label stands in for the track name he typed)
- 2026-12-08 05:08, on car21c: "i ended the run bc it  crashed, but it is too slow, and uses too much angle in corners it shouldnt, also from what i can hear, it is barely reving" (brief:383)
- 2026-12-08 06:12, on car21d: "saw it crash on jump. it isnt doing it right, so ended it." (brief:384)
- 2026-12-08 06:26: "u sure you know what ur doing, we are 20% away from using up our whole week usage till friday afternoon. So we are cooked for this week" (brief:385)
- 2026-12-08 12:18: "how does it feel to miss things that would have equated to the same mistake we made before, the worst one" (brief:386)
- 2026-12-09 about 01:0x, on L311: "doesnt land the jump consistently enough" (brief:387). This is the last line of the brief.
- 2026-12-09 01:15: "how about lets park the ai work, and do the track builder work, i dont even remember where we were for it" (`briefs/t180_home_launcher.md:23`)
- 2026-12-09 03:06: "also, even though we parked the AI work, we should create the housing for it within the hub since it will be complete soon, we are just building this first" (`briefs/t180_home_launcher.md:119`)
- 2026-12-10 04:35, the footage run: "a 100 pace driver AI on [TH] … our best driver" (as quoted at `librarian/2026-12-09.laptop.md:450`; the label stands in for the track name)

### What was decided

- **His plan for the new release**, 2026-12-05 04:34 (his): "Ohyeah is about to release relatively soon new t-180 update. there will be the classic controller you see, and then a new one he calls modern controller. We will master the classic controller now, and when the new release comes out, we will do a revise of classic to see if anything changed, and then attack the modern controller to see how much transfers over. It will be all open source on ohyeahs github. But dont worry about that now" (brief:317). The handoff carries it as open: "When ohyeah's new release lands: revise classic, then the modern controller (his 04:34)" (`loop/handoff_t180_ai_driver_2026-12-05-L.md:24`).
- **The AI races the car players drive.** His "yes all good" of 12-05 04:31 confirmed "his installed v0.12.0 is the version players drive" (brief:316). That is why car14 onward took v0.12.0's physics.
- **No change of CSP version**, 12-07 08:52 (his): "i wouldnt change versions since it would mess up t-180s" (brief:373). And 12-09 01:44 (his): "we dont need to worry about new versions of csp until after the new t-180 update" (`briefs/t180_home_launcher.md:44`).
- **The scripted model stays, balanced to feel like the real cars** (his 12-07 19:10 above). The real-tyre line stopped (`librarian/2026-12-06.md:894`).
- **The benchmark AI is a car on track** (his 18:56), so in single player it is a separate AI slot running the scripted model (`librarian/2026-12-06.md:884`).
- **One difficulty setting; gearing and stabilizer set per track, automatically** (his 19:19; `librarian/2026-12-06.md:904`).
- **The order of the road**, 12-07 07:50 (his): "it is offline AI as well, but we should also once we get the offline AI logic right, especially many vehicles on the road at once with the variance, then we make that system work online server." (brief:368)
- **The acceptance test for jumps is [N2-3] at stabilizer -3** (his 12-07 07:55, brief:370).

### What was left open

- **The jump with his technique.** His (12-05 03:40): "i actually make the jump with -5 stabilizer, but i jump jack up, then use the turbine to modulate the pitch downward to aim for the lip of the landing" (brief:305). His override timing is not on disk (brief:318).
- **Pace.** 11 to 12.5 s off lap A at 0.70. The run at 1.00 has no lap time in the record.
- **The field of many cars.** His (12-04 04:27): "Our ultimate goal, say 12 other AIs at once, they need to not just follow my line like racing androids or something, they may learn from my line, but improvise like a real driver as well" (brief:258). The cost of 12 scripted cars is unmeasured (brief:265). The room's two rules disagree and were left so: "only the car behind moves" against his third line where both cars change (brief:344).
- **Every car, not only the Mach 6.** His (12-06 11:53): "do you think it would be ideal to test every t-180 minus the actives with the AI driver? people will wanna pack the field with all the cars at once" (brief:366). And: "talon and fumee have different drivetrains too" (brief:367). A per-car calibration run was proposed, not built.
- **Online.** His (12-09 03:14): "What we will have to worry about eventually, is some how getting our AI to work for everyone at once on a multiplayer server, and I have no clue how that is going to work" (`briefs/t180_home_launcher.md:138`). The research found no route that works on a stock server without changes for the host (`research/multiplayer_ai_options_2026-12-09.md:6-17`).
- **The difficulty slider's two choices**, and a new line each lap (brief:274, brief:334; `briefs/t180_home_launcher.md:124-125`).
- **How a player gets the AI car.** It is built on the player's machine from their own installed car. Today that needs the mod author's Python builder (`loop/plan_t180_launcher_2026-12-05.md:52-61`). The room's note from 12-03: "Long term, the cleanest form is the author shipping it in the official car" (`loop/packet_t180_ai_driver_on_D_2026-12-03.md:109`). v0.13.0's release notes list "Experimental CPU opponent control/physics model" (`CHANGELOG.md`, v0.13.0, Physics Code).
- **A draft issue to CSP** asking it to apply an AI car's custom steer joints; posting it "is his call" (`librarian/2026-12-06.md:884`).
- **His offer of a new lap:** "at some point closer to the date, i can do another laptime and show you the telemetry recording on a new one" (brief:371).
- **Where his setup for this track is saved, if anywhere** (`loop/handoff_t180_ai_car21_2026-12-08-D.md:25`).

## 5. What the builder's export gives an AI car today

From the record only. I did not open the builder's repo; another reader has it.

**Released:**

- `ai/fast_lane.ai`, written by `src/export/ailine.js` through `src/export/fromwords.js` (brief:14, brief:103). Version 7, with a trailing `hasGrid` number (brief:77).
- The export leaves the line out when the road goes near vertical (`NO_AI_LINE`; the bar is a ratio, 1.93e-4, brief:48-52, brief:76).
- An open line's first and last points sit 1.5 m into the road. A wider refusal guard was built and dropped, because it refused 26 of his 31 installed lines, some of which load (`loop/packet_t180_ai_line_guard_L283_on_D_2026-12-02.md:62-76`). Which release carried the 1.5 m fix: not traced here.
- The hub in v0.5.0 can start a race with AI cars: its launch call takes `aiCount`, `aiLevel` and `aiCar`, one car and one level for every AI. A grid with a car per AI is owed. The "AI driver" place and "Install AI car" are planned housing, not built (`briefs/t180_home_launcher.md:119-129`).

**On branches only:**

- `ai/t180_profile.csv` beside the line: per metre, `s_m,x,y,z,speed_kmh,floor_kmh,ceiling_kmh,air,holds`. Builder branch `d691-speed-profile-a` 5d10860, "pushed, nothing merged" (`handback/p-d691-p1-A_2026-12-02.md:4-5`, `:25`). This is the file our driver follows on builder-made tracks.
- `ai/t180_racing_line.csv`, a least-curvature line across the road: branch `d691-racing-line-a` 40f4187 (`loop/plan_t180_ai_driver_2026-12-02.md:83-91`).
- A flight model for jump windows: branch `d693-flight-model-c` f0a7276, fitted on three of his no-jack flights (`loop/handoff_t180_2026-12-02-D.md:93`). It was outside the v0.5.0 release (`loop/plan_l323_release_050_2026-12-10.md:10`).
- Not found: any record that `d691-speed-profile-a` or `d691-racing-line-a` was merged into the builder's main. I searched `librarian/` from 12-04 on, the lighthouse handoffs and the v0.5.0 release plan.

**What the profile is made from:**

- The profile's car model is `PROFILE_CAR` in `src/export/speedprofile.js`. Its grip is one number, mu 2.2, fitted on his own laps (`loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md:2144`; `handback/p-l286-grip-A_2026-12-03.md:11`). Its other numbers come from `src/validate/limits.js` (`handback/p-d692-p2-O_2026-12-03.md:134`), which carries the v0.12.0 downforce ray and coefficient (`research/t180_car_how_it_works_2026-11-27.md:237-242`).
- So the speeds in an exported profile describe the v0.12.0 car as he drove it. inferred from those four lines; no profile was re-made here.

**For other authors' tracks** the builder gives nothing. The profile for [L-S2] was made by hand from his capped lap, and the pit line was made for the harness (`handback/p-l302-lines-A_2026-12-06.md:36-37`). The 12-03 plan was that "the car computes the profile from the AI line when the track loads" (`loop/packet_t180_ai_driver_on_D_2026-12-03.md:110`). Not built.

**What our run harness asked of a track**, beyond the line: a pit box per car, a real `ai/pit_lane.ai`, pit spawn, and the player's box at least 10 m from the AI line (`loop/packet_t180_ai_driver_on_D_2026-12-03.md:120`).

## 6. Measurements of his driving that describe the old car

The record states the version directly in three places: the installed car is v0.12.0 (`research/t180_car_how_it_works_2026-11-27.md:9`, `:187-191`); "his installed v0.12.0 is the version players drive" (brief:316); and his laps on this track were driven on v0.12.0 (`handback/p-d706-car21-B_2026-12-07.md:20-23`). For every other item below, v0.12.0 is inferred from the date and the installed version. The record does not state a version per replay.

**His laps and replays**

1. His replay collection on D: 108 replay files (`loop/handoff_t180_2026-12-08-D-for-L.md:33`).
2. Lap A, 88.534 s, and "five more" replays used to score car21 (`librarian/2026-12-06.md:894`).
3. His ideal lap, 87.861 s, and the envelope keyed by gearing, speed band and gear, from 82 of his replays in 23 gearing classes (`librarian/2026-12-06.md:910`).
4. His four August laps on [L-S2], 89.24 to 92.45 s (`loop/plan_t180_lines_difficulty_2026-12-05.md:16`).
5. His F1 lap on the builder's oval, 15.181 s, 232 to 507 km/h (`loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md:388`).
6. The frame-by-frame replay read, 5,260 wheel-frames (brief:104).
7. The geodesic test on his replays, 46,768 frames (brief:256).
8. His recorder files of 12-07 with his inputs (brief:376; `loop/handoff_t180_2026-12-08-D-for-L.md:35`).

**Numbers taken from those**

9. His slip by corner: a median 13 to 31 degrees on 16 heavy-steer corners (brief:283); 18 to 66 degrees on the 8 heavy banks (brief:293).
10. His drift by section: Bus Stop 50.6 degrees, Chicane 39.0, Cup Corner's exit 30.4 (`handback/p-d706-car21-B_2026-12-07.md:187-191`). car21's Bus Stop target is that 50.6. The record ties angle to the jet's helper, which started at 20 degrees on his car and starts at 30 now (brief:350, brief:353).
11. His line on the banks: 2.9 to 5.7 m below the outer top edge (brief:290). His lateral spread per section (`loop/handoff_t180_ai_driver_2026-12-05-L.md:14`).
12. His shift points, 0.92 to 0.96, and his brake-to-downshift technique (brief:249-252, brief:262).
13. His gear use: in sixth 1.4% of the lap (`loop/handoff_t180_ai_car21_2026-12-08-D.md:12`). Measured against the old torque curve (row 39).
14. His top speeds: "the gear ratios can push the mach 6 to the 970kmh, but standard ratio it caps out at 646" (his, brief:140).
15. The lift at the slowest inverted section, three laps (brief:209-210).
16. The builder's own grip number, mu 2.2, fitted on his laps (section 5).

**His jump technique**

17. The [L-S4] first jump: no jack; a hair of left steer before the lip so the car yaws in the air (his, brief:204-206, brief:222).
18. The [TH] jump: jack, with higher aero pulling down into the landing (his, brief:212).
19. [N2-3]: some jumps jacked, some not; stabilizer -3 (his, brief:214, brief:370).
20. His stabilizer rules: "-5 is when you need to jump jack"; "with a -3 or -4 it should be able to make the jump it needs more speed" (his, brief:239-240). Each is a statement about the old jet, downforce and jack together.
21. The [L-S2] jump practice of 2026-12-05: 29 sessions, 59,457 frame rows, stabilizer -5, and one replay (brief:310-315).
22. From that practice: the long flights of 185 to 191 m, 1.47 to 1.57 s, lip 439 to 460 km/h, top 8.7 to 9.8 m (brief:315); his "95% perfect" pass touching 3.5 m past the top of the face (brief:355); his jack kick, 4.78 to 6.00 m/s (`handback/p-l296-landing-B_2026-12-05.md:1047`); his jack release timing, 0.045 to 0.06 s (brief:262).
23. His turbine override in flight: his words only (brief:305, brief:354). No recording of it exists (brief:318).
24. A practice file from 2026-12-08 on another track (`loop/handoff_t180_2026-12-08-D-for-L.md:102-103`).
25. His turbine rule on the ground: "when ever the line is exactly straight ... it should really be used on an exit when the wheels straighten up" (his, brief:232). A rule of technique; the heat budget under it changed (row 26).

**Fits made from runs on the old physics, not from his driving**

26. The jet's pitch moment and afterburner lag (row 27).
27. The flight model on the builder branch, fitted on three of his no-jack flights (section 5).
28. car21's grip ceiling and speed window: his tyre curve (unchanged) with the old downforce coefficient (row 37).

**His tunes**

29. Which saved tune goes with which track (his, brief:205). A tune saved on the old release carries its script items under the old numbers (row 30).

## Where I looked

- Read whole: `briefs/t180_export_ai_line.md`; `loop/handoff_t180_ai_driver_2026-12-05-L.md`; `loop/handoff_t180_ai_car21_2026-12-08-D.md`; `loop/handoff_t180_2026-12-07-D-for-L.md`; `loop/handoff_t180_2026-12-08-D-for-L.md`; `loop/handoff_t180_hub_2026-12-11-D-for-L.md`; `research/t180_car_how_it_works_2026-11-27.md`; `research/ac_setups_for_ai_cars_2026-12-03.md`; `handback/p-d690-r6-lib_2026-12-02.md`; `handback/p-l311-gears-B_2026-12-09.md`.
- Read in part, at the sections cited: `handback/p-l296-landing-B_2026-12-05.md` (sections 13.3 to 14.2); `handback/p-d706-car21-B_2026-12-07.md` (sections 0 to 6, and by search after); `handback/p-d691-p3-B_2026-12-02.md`; `handback/p-l296-inp1-O_2026-12-05.md` (head); `handback/p-d706-field-B_2026-12-07.md` (head); `librarian/2026-12-05.laptop.md`, `2026-12-06.md` and `2026-12-09.laptop.md` (by search and by line); the 12-03 and 12-04 packets (by search); `loop/plan_t180_lines_difficulty_2026-12-05.md` (first 60 lines); `loop/plan_t180_launcher_2026-12-05.md` (:30-70); `research/t180_driver_reacts_to_other_cars_2026-12-03.md` and `research/multiplayer_ai_options_2026-12-09.md` (heads); `briefs/t180_home_launcher.md` (by search).
- Not read: most of the 12-06 and 12-07 hand-backs (about 150 files). The lineage rows for car16 to car23 rest on the librarian's one-line readings of them, not on the hand-backs themselves.
- Mod source: the three trees and the patches named in the task. Compared by search and by reading the cited lines. No git command was run on the downloaded repo.
- Not opened: the driver's code, the builder's repo, the private folder, his setups, replays or game files.
