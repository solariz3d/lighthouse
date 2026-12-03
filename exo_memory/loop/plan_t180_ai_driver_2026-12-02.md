# Plan: AI that drives a T-180 (D691), from the D690 research. Librarian, D, 2026-12-02 14:2x

TIER: prove it (export) — seen at once: no (a wrong speed profile looks fine in a file and only shows when an AI flies off); cheap to undo: yes (a new sidecar file, on a branch)

His words: `briefs/t180_export_ai_line.md` (07:31 L through 14:13 D). His targets, in order (14:01): **(1) a general AI** that finishes every
lap on any track at a steady, decent pace, never stays stuck, with a skill dial (background cars to overtake while he does stunts);
**(2) the stretch: his pace.** His 14:13: research first, then build; no AC runs while he sleeps; the first runs wait for him.

## What the research settled (each line's source is its hand-back)
- **The car's own AI cannot be made fast from the line.** It steers at line positions only, sets speed from the line's flat-plane turn,
  capped at 600 km/h (he reaches 970), never recovers, dies in loops, below ~240 km/h inverted, and in the air (R1, B).
- **What holds a per-metre speed:** only (a) a local copy of the car's script reading a file the builder writes, or (b) CSP's custom AI, an
  external program driving gas/brake/steer at 333 Hz, which needs a permission line in the track's `surfaces.ini`. The line's speed field,
  `ai_hints` and track-script top speed can only cap (R2, C; R6). Stuck stock AI is teleported to the pits; nothing puts it back (R6).
- **The speed profile has a tested shape** (Simplix/TORCS, read and re-derived, GPL so never copied): a per-point ceiling from curvature,
  grip, downforce, bank, slope and vertical curvature, then a backward braking pass and a forward acceleration pass (R7, P).
- **A T-180 needs a floor no circuit AI has:** inverted or past vertical, v ≥ sqrt(g·r). Where the floor is above the ceiling the road
  cannot be driven, and the builder should say so (R7 §3, inferred from mechanics).
- **Jumps:** the speed at the lip sets the landing; a window from the gap's geometry and the car's drag (R7, inferred; the harness
  measures it).
- **The stock AI never left neutral** in the run he watched (S1c): throttle near full, gear N for all 2,518 replay frames, so it crawled on the jets alone (E, `p-d690-r4-E_2026-12-02.md` ADDED 20:5xZ). Why it never shifted is not read yet (the car's gearbox setup in data.acd, or AC's AI shifter); P3's driver must own the gear as well as the pedals.
- **The yardstick exists:** his 53 clean laps on 16 tracks; per-metre profiles of 144.828 s (track A) and 85.494 s (track B) (R3, O).
- **A learned driver: later.** Assetto Corsa Gym is days per track and 2D; Trackmania's learners need a fast simulator (R5, P; R7).
- **The AI-line crash** is most likely CSP's `SAFE_NORMALS_RAYCASTING` (on on D, default off): the L handoff carries the check (R2 §1.5).

## The build, five parts
**P1, the builder's speed profile (prove it, export). Do first; needs no AC.**
- From the exact 3D road the export already holds, compute per metre: the ceiling (curvature in the road's plane, grip plus the car's
  scripted downforce, linear in speed per `research/t180_car_how_it_works_2026-11-27.md`, bank, slope, vertical curvature), the floor
  (sqrt(g·r) where the road is inverted or past vertical), the jump windows, then the braking and acceleration passes.
- Write it as a sidecar beside the line (`ai/t180_profile.*`, a polyline of `{position, speed, floor, ceiling}` per metre, BeamNG's
  shape) and name the infeasible stretches in the export message. The AI line's own bytes are NOT changed by this part: closed and open
  lines byte-equal to the base.
- **Calibrate against his laps, offline:** fit the car constants (grip, downforce rate, thrust) so the ceiling sits at or above his
  speed on his clean laps of tracks A and B, and report the per-metre gap. No AC needed.
- Branch from t180 `d685-ai-line-guard-a` da00342 (it carries the end fix); pushed so the laptop sees it; nothing merged.

**P2, the harness (check it, E's plan, `handback/p-d690-r4-E_2026-12-02.md` "THE HARNESS PLAN"). Build now, run later.**
- A CSP Lua app (`LAZY = NONE`, `ac.tryToStart`, records every 0.1 s, ends itself with `ac.shutdownAssettoCorsa`), acting only when car 1
  is named `E D690 AI`. Built and checked in scratch without AC.
- **Ruled on E's two calls:** (1) the app folder on G: is placed for each run and removed after it (G: is his games drive; nothing stays);
  (2) his screen: decided with him at the first run (default: windowed via a backed-up `video.ini`). **No head-car in-place swap:** a
  local copy runs as its own car folder, placed and removed per run, never over his installed car.
- **First runs wait for him** (his 14:13).

**P3, the local AI driver (check it, local only, never shared).** A copy of the car's head `script_opponent.lua` as its own local car,
reading P1's sidecar: target speed = profile × skill, the floor respected, jump windows held, and a stuck check that puts the car back
on the line. After P1's format is fixed.

**P4, the yardstick:** the harness's AI lap against his lap, per metre, on A and B: completion rate and lap-time spread for target (1),
gap to his lap for target (2).

**P5, later and his call:** CSP's custom AI as an external driver (needs a `surfaces.ini` permission on each track); then a learned driver.

## Test set
His tracks A and B (R3 labels), a steep oval of his, and two community tracks C1 (jumps; its ai/ folders hold NO AI line on D, E 20:4xZ) and C2 (no AI line either;
lines for both would come from his laps or the road surfaces, local only). Community track names stay in the local key.

## For him to know (honest)
- E's early runs overwrote his skidmark state for track B (`cfg/extension/state`); it was not backed up and is lost (E's hand-back, the
  AMENDED section). Every run since restores all files it changes.

NEXT: chair dispatches P1 (a builder pane) and P2 (E, build only, no runs) now; each rings the librarian when built; P3 follows P1.

## Read 15:5x: P1 (A, `handback/p-d691-p1-A_2026-12-02.md`, git-blob 01efd3d7; builder `d691-speed-profile-a` 5d10860, pushed)
- Built: `src/export/speedprofile.js`; every export adds `ai/t180_profile.csv` (per metre: position, target, floor, ceiling, air, holds) and
  warns on stretches no speed holds. Byte-equal: 387 of 387 base files and all 40 AI lines unchanged; only the CSV is new.
- **A's "this is wrong, in part":** no grip fits his laps on the CENTRELINE, because he drives 10.7 m (A) and 9.4 m (B) off it at the median,
  up to 56 m, on banked, curved walls; read at his own place, 99 % of his rows fit at grip 2.196. So the profile is right for a car on the
  centreline, which is exactly what the AI line is. **Ruled:** accept it for target (1), the general AI, at skill below 1. For target (2),
  his pace, a later part **P1b** builds a racing line across the road's width (his offsets as the evidence) and reads the profile on it.
- **Next: P3** (the local AI driver reading the CSV), built and checked without AC; its first runs wait for him, with the harness.

## Read 16:4x: P3 (B, `handback/p-d691-p3-B_2026-12-02.md`, git-blob 5cf3c6f6), and P1b ordered
- **P3 built, local only** (`C:/consonance-scratch/b-d691/`, never committed: the car's code under its licence and his rule): the head's
  `script_opponent.lua` driving by A's profile, `t180_profile.lua` reading the CSV, owned controls, a stuck check and tow; the car as its
  own folder `b_d691_t180_ai`. Checked offline three ways (a Lua 5.1 parser written there, every CSP name against the SDK, the profile reader
  run on five real exports), each with seeded faults. Falsifiers for the first run registered in its §5.
- **B's two findings for the runs:** (1) for this car the gear moves nothing at the road, so neutral did not cause the coasting (inferred
  from source; a run settles it); (2) car scripts have no general file access (`withoutIO`), so the CSV goes into the car's own `data/`
  per run (E's harness places it, and removes it after).
- **The first runs wait for him, on D** (the harness and the local car live on D only).
- **P1b, ordered now (TIER: prove it, export): a racing line across the road's width,** offline, as a sidecar beside the line
  (`ai/t180_racing_line.csv`, same row shape plus the offset across the road); `fast_lane.ai` untouched. Minimum curvature in the road's own
  banked frame, within the road's edges less a margin; his offsets on A and B (R3: median 10.7 and 9.4 m) are the evidence it should come
  near; the profile re-read on it, and the fit of his laps reported again. Branch from 5d10860, pushed only.

## Read 18:5x: P1b (A, `handback/p-d691-p1b-A_2026-12-02.md`, git-blob 2f5e9736; builder `d691-racing-line-a` 40f4187, pushed)
- The least-curvature line comes near his on A (|du| p50 4.0 m against 10.8 m from the centre) and NOT on B ("this is wrong" for B: a coin
  flip on side). A's finding that decides the next step: **least curvature is not least time on banked walls** (F2: 14.00 s on the line
  against 13.13 s on the centreline; the cost is nearly flat where the lap time is not). Shipped as a sidecar starting point; fast_lane.ai
  untouched.
- **P1c, ordered (TIER: prove it, export): a least-TIME line.** Use P1's profile as the evaluator: the line's lap time computed by the
  profile (ceiling, floor, braking and thrust passes) in the road's own frame at the line, minimised over the offsets across the road
  (coarse-to-fine, or per-segment search, inside the edges less a margin). Report: lap time against the centreline and P1b on F1, F2, A, B;
  nearness to his line on A and B (|du| p50, same side). Sidecar only, from 40f4187, pushed only. Stop and report if a run exceeds an hour
  of compute or the line comes no nearer him than P1b.

## Read 19:0x: P1c stopped by its own rule (A, `handback/p-d691-p1c-A_2026-12-02.md`, git-blob df474c29; builder `d691-time-line-a` 9daf9b8, WIP)
The least-time search works by the profile's own clock (A: 101.4 s) but lands FARTHER from his line than P1b (|du| p50 15.8 m against 4.0),
and the profile's car laps A in 101 s against his 145 s. **Ruled: no more offline line search.** The model's car (grip and downforce fitted
on the centreline) is the weak link, and only AC can measure the real one. Next is the first AC runs, with him on D: the harness (P2), the
local driver (P3) and the profile on the centreline at skill below 1, then on P1b's line on A. Those runs give the real grip and the real
lap, and the line search resumes on a calibrated car (A §5's first measurement).

## Added 2026-12-03 04:5x (L): his direction of 00:45, the first runs, and a part P6

- **His direction, 00:45** (`briefs/t180_export_ai_line.md`): "training each car on each track would take too long, since new tracks
  will be made every day with the builder. we instead need to target a system that sees the track geometry in real time and knows how
  to traverse it at decent pace, even if it is only up to 600kmh at first."
  - For a track the builder exports, this already holds: the export writes the per-metre profile from the road's geometry, with no
    training. What it does not reach is a track the builder did not make.
- **The first runs happened on L** (`loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md`): P2's harness and P3's local driver ran;
  the driver did a lap of the flat bowl at skill 0.61 with no tow. AC crashed twice inside CSP with the local car; the split is in
  that packet ("Ruled 04:4x: run 1e"). `aiLevel` is the square of `AI_LEVEL` / 100 (two readings).
- **The calibration ladder is exported** (`handback/p-l286-ladder-A_2026-12-03.md`): seven closed builder tracks, each measuring one
  thing the model assumes (thrust, grip at three speeds, a steep bank, the loop's floor, a jump). This is the "only AC can measure the
  real car" step of "Read 19:0x" above. Its runs wait for the crash.
- **P6, later: the driver reads the road itself** (`research/t180_driver_reads_geometry_at_runtime_2026-12-03.md`, a reader
  subagent's design note from the SDK on L; nothing run in AC, its costs are inferred):
  1. a track with an AI line: sample the line per metre at load, one ray per sample for the road's up direction (the line carries no
     camber), and run the builder's two passes in memory. Checked against the exported CSV on his tracks A and B;
  2. a track with no line: walk the road ahead with rays in a rolling window. The window caps the speed: braking at 79 m/s² needs
     176 m of sight from 600 km/h and 460 m from 970 km/h;
  3. loops, past-vertical road and jumps; 4. the cap raised from 600 to 970 km/h.
  - Named gaps: rays carry no surface type, so road and wall look alike; a car script has no file access and no mesh access.
  - **P6 follows the ladder,** because it re-implements the same model in the script and inherits its constants.

## Added 2026-12-03 05:0x (L): P7, the driver reacts to other cars (his question and two rules, 04:56 to 04:58)

- **His words** (`briefs/t180_export_ai_line.md`): "is it possible for the AI to be reactive to other drivers AI and player based?";
  "in t-180s, sometimes it is better to stay on the track then fly off to avoid traffic"; "carfu is a term in the community ... it
  looks out for itself like a real driver, not needlessly ramming, but can if it needs to".
- **It is possible** (`research/t180_driver_reacts_to_other_cars_2026-12-03.md`, a reader subagent's design note from the SDK on L;
  nothing run in AC): the car's script reads every other car's position, velocity, box size, track progress and AI or player flag
  (`ac_car_cphys/lib.lua:6430-6438`), one frame old (1.7 m at 370 km/h, 4.5 m at 970 km/h at 60 fps), and the road's side widths.
- **The order his rules set:** staying on the road ranks above avoiding a contact; slowing and holding the line come before any move
  sideways; contact is accepted only when the line is compromised, there is no room on the road, and the other choice is leaving it.
  Only the car behind moves: a car being caught or passed holds its line and speed.
- **Every "never" has a check that runs on E's record** (the note's §C2): never steer toward a car off its line, never speed up into
  one, never chase, never leave the road to avoid one, and no contact without the "compromised, no room" flag logged first.
- **What cannot be promised:** no contact when a car appears inside the braking distance (67 m from 370 km/h, 176 m from 600, 460 m
  from 970). Run 1e's hit after his reset was probably such a case (inferred by the reader).
- **P7 follows the pace sweep and the ladder,** in the note's four steps (§F), the first being "do not hit what is on my line" with
  car 0 parked on the line of the flat bowl. B reviews the note before any of it is built.

## Added 2026-12-03 05:3x (L): P8, the car's tune (his word, 05:30), and what it does to the model's car

- **His words** (`briefs/t180_export_ai_line.md`): "you can tweak the cars setup in different ways in game and can save tunes. Which
  would be good to do for the car and track used for the AI. that will come after and I will give you my own tune for each track or
  the AI to use, but those are on the desktop".
- **What it changes now:** the model's car is the car WITH a tune. Tonight's reading of his car on L (about 646 km/h in 6th at the
  rev limit; thrust 0.858 of the table; `handback/p-l286-line-A_2026-12-03.md` "Part 2") is one tune's reading, the one on the
  laptop. **No top speed or thrust figure from it goes into the builder as a constant.** The profile takes them as inputs.
- **P8, after the driver holds a lap on its own (it follows P7 or rides with it), and on D, where his tunes are:**
  1. the AI car is given his tune for the track (how AC and CSP apply a tune to an AI car is being read:
     `research/ac_setups_for_ai_cars_2026-12-03.md`, a reader subagent's note);
  2. the model's top speed and thrust for that tune come from the tune's own figures or from one measured lap of his with it;
  3. the profile is made per track and tune.
- **Until then** the refit is used only to read tonight's runs on L, and skill 1.00 is not called his car's limit.
- **Added 05:3x, after his 05:30 word** ("the gear ratios can push the mach 6 to the 970kmh, but standard ratio it caps out at 646"):
  the AI car is not driven through its gearbox (packet, "Read 05:3x ... why the AI car passes 646 km/h"), so a tune's ratios do
  not act on it. **A tune reaches the AI through the profile: its top speed and thrust are the model's inputs.** Step 1 above
  (giving the AI car the setup file) may do little; the reader's note says what a setup file holds and how a top speed is
  computed from its ratios.
- **Added 05:4x, P8 widened** (packet "Ruled 05:4x"): the AI car has no gearbox limit and no grip ceiling, so it cannot be used to
  fit the model. **The model's grip, thrust and top speed are fitted from his car's own laps on D, with his rig and tunes,** on
  the constant-radius tracks (2a, 2b, 2c) and the oval. Until then the builder's figures are unchanged.

## Added 2026-12-03 05:4x (L): P9, how far the AI's car is held to its tune (his question, 05:40; nothing built)

- **His words** (`briefs/t180_export_ai_line.md`): "is that how we want the t-180s to be? I guess if it looks good and works, dont need
  to make it carbon copy of the players car, but something in me almost wants the AI driving the cars to still be constricted by
  the tune they use."
- **Two cases from tonight's record that back the instinct:**
  - car 1 drove at 873 km/h on the oval where his car, on the same ratios, stops at 646 (packet, "why the AI car passes 646 km/h"
    and A's part 2b);
  - the model's +7 m line on the bowl asks 424.6 km/h in turn 1, where he drives 232 to 308 (`handback/p-l286-line-A_2026-12-03.md`
    part 3). Car 1's sideways force has no ceiling (`handback/p-l286-steer-B_2026-12-03.md` §2), so nothing in the car would refuse it.
- **Four levels, from least to most:**
  1. **By the speed file** (what it is asked to do): the profile is made for the tune. This is P8.
  2. **By the driver, at run time** (what it lets itself do): the driver reads its own car's gearing and rev limit and never aims
     above the top speed they give. checked by one grep: the car-physics lib has `ac.getCarMaxSpeedWithGear` (`lib.lua:3255`),
     `rpmLimiter` (`:3912`), `finalRatio` (`:4150`) and `gearRatios` (`:4162`). NOT tested: that they return the AI car's own tune,
     and that an AI car is given a tune at all (`research/ac_setups_for_ai_cars_2026-12-03.md` §2 and §3, a reader's note).
  3. **By the car's forces** (what it can do): ceilings on the scripted pushes from the same figures: the drive force follows the
     tune's thrust through its gears, and the sideways force stops at the model's grip, so the car slides when asked for too
     much. A change to the car author's AI wheel code, local only.
  4. **Real tyres and gearbox** (a copy of the player's car): the driver then has to manage traction, shifting and slides itself.
     The librarian's lean, not weighed against any file: the hardest by far, and the car's author chose not to do it for AI cars.
- **The librarian's recommendation:** 1 and 2 first (2 is small if the two untested points hold), then 3 once the model is fitted
  from his car on D, because 3's ceilings are only as good as those figures. B prices 3 and 4 as a read before anything is built.
  The choice is his.

## Added 2026-12-03 05:5x (L): jumps, his named worry (05:46), and what stands behind them so far

- **His words:** "The one thing that troubles me is jumps, and perhaps even loops or corkscrews, but i think the jumps will be the worst".
- **What is built:** the profile gives each jump a take-off window (a floor and a ceiling at the lip) and marks the rows in the air;
  the driver never goes under the floor or over the ceiling at the lip whatever the skill, holds its pedals in the air and does
  not steer or brake there (`handback/p-l286-driver-B_2026-12-03.md` §4). Checked only on made-up rows: no real CSV with an air row
  has been driven.
- **Why a jump is the hardest case, from tonight's record:**
  1. after the lip nothing is controlled: the script's wheel forces act only within 0.45 m of the road (`p-l286-steer-B` §2);
  2. the model's fall is the one measured on the player's car ("the heavier measured fall", `p-l286-ladder-A` item 4), and the AI's
     car is moved by other forces. Whether it flies the same is not measured;
  3. a jump's floor can be above a tune's top speed: the 30 m test jump needs 786.9 km/h, and his car on standard ratios stops at
     646. With P9, the builder's check has to know the tune before it calls a jump drivable;
  4. after each placement by the game the car rose 3.8 to 3.9 m at walking pace (run 5, E). A landing meets the same spring.
- **The first test:** run 8, the 30 m jump of the ladder (packet, "Ruled 05:5x"), with a registered line on where it lands.
- Loops and corkscrews keep the car on the road, where the driver steers and the profile's floors apply. They are tested by ladder
  tracks 4 and 4b and by his own lap.
- **Added 06:0x, how he flies a jump (his words, 05:59, `briefs/t180_export_ai_line.md`):** "the aero is dictated by the flight control
  setting in tune, as well, the turbine when pressed pushes the car down in the air ... Usually each track with jumps makes you lock
  in an aero setting, then if it needs, you use the turbine to modulate your pitch to land as smooth as possible".
  - **What it changes:** a jump is not one equation solved before the run. The flight depends on a setting in the tune and on
    what the driver does with the turbine in the air. The driver as built holds its take-off pedals and does nothing in a flight
    (`handback/p-l286-air-B_2026-12-03.md`, items 2 and 5).
  - **Against B's read of the code:** B has the jet pushing along the nose and nothing holding pitch. His "pushes the car down"
    is not in that read: where the jet's force is applied, and what the flight control item changes, are not read yet.
  - **The direction, the librarian's, not built and not weighed against a run:** the AI flies a jump the way he does, by feedback.
    It reads its own pitch each step, knows the landing's slope from the line's rows ahead, and works the turbine to meet it. The
    take-off window stays as the entry condition. The tune's flight control setting is an input, with the top speed (P8, P9).
  - **The reference is his own flight:** his throttle and pitch through a jump, recorded, is what the AI's is held against.
