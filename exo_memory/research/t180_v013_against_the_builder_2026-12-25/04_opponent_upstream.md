# 04. The mod's own opponent driver, as released in v0.13.0

Reader 4 of 6. Written 2026-12-25. Source read as text only; nothing was run.

Mod: github.com/ohyeah2389/Assetto-T-180. Versions read:

| name here | what |
|---|---|
| v0.13.0 | the release tag (commit 431aa8e, 2026-12-24) |
| main | 484bb5d, three commits after the tag |
| 12-04 | commit 931d883, the state our fork was taken from. The opponent file there was last changed by aafb94e (2026-09-01) |
| v0.12.0 | the release before. It has no opponent script |

Shorthand in this page, always v0.13.0 unless another version is named:

- `opp:NN` = `Source/base/data/script_opponent.lua:NN (v0.13.0)`, 682 lines
- `main:NN` = `Source/base/data/script.lua:NN (v0.13.0)`, 565 lines
- `old-opp:NN` = `Source/base/data/script_opponent.lua:NN (12-04, 931d883)`, 354 lines
- `old-main:NN` = `Source/base/data/script.lua:NN (12-04, 931d883)`, 500 lines

History of the file (`git log --follow`): 6c45b48 (2026-01-25, first prototype), ec72366, 1713fe0, d2c4d8c, 19ef6c5, aafb94e (2026-09-01), then 6c138e7 (2026-12-10, "New approach to opponent modeling", 418 lines in, 300 out), 49d700c (2026-12-11, "Opponent tuning", 8 lines), e043b9c (2026-12-19, "Physics code performance optimizations. Also removes consideration of (and compensation for) turbine thrust by opponent physics model", 394 in, 184 out), tag v0.13.0, then 673e8a9 (2026-12-24, "Convert to numeric for CSP v0.2.11").

## The short answer

- The released opponent is a scripted body controller. It does not drive the car through its controls. It makes the tyres forceless, zeroes the brakes, and pushes and turns the body with `ac.addForce` and `ac.addTorque` so that it follows the track's AI spline. Same idea as September, different law.
- "New approach" replaced the September law (five look-ahead points, a steer PID, a drift PID, per-wheel grip forces at steered angles) with a path-frame law: a curvature-limited speed plan with a braking look-ahead, a lateral acceleration command, one force at the body origin and one attitude torque, plus per-driver traits from AI level and aggression.
- From the track it reads three things only: the AI spline position at a progress, the AI spline's left and right side distances, and the physical road mesh by raycast. Nothing else.
- What "correctly configured tracks" means is **not found** in any file, comment, issue or release text. The requirement below is read from the code.

## 1. How a car becomes an opponent

- `main:19` requires the module for every car. `main:41` builds one instance. So the module loads on the player's car too. Its load-time code (`opp:96`, the trait draw) runs for every car.
- `main:217`: a car the game drives runs the opponent's update. Otherwise the player branch runs (`main:219-241`): the controls, the jump jack system, the wheel steering controller and its force feedback.
- 12-04 decided differently: `old-main:188`, by the car's number. So in the 12-04 version any car that was not car 0 was an opponent. v0.13.0 asks the sim whether the car is AI-controlled. (Changed in 6c138e7, where `script.lua:197` already reads `car.isAIControlled`.)
- For an opponent, these player systems do **not** run: controls (`main:221`), jump jacks (`main:224-229`), wheel steering controller and FFB (`main:232-240`).
- These still run for an opponent, fed by the command table that `update` returns (`opp:457`, fields `gas, brake, steer, throttle, afterburner`):
  - single turbojet throttle and afterburner, `main:253-255`
  - dual turbojet, `main:300-308`
  - turboshaft throttle, `main:373-375` and `main:441`
  - synthetic downforce, `main:478-520`, with one AI change at `main:494` (the "stalling" factor is floored at 0 for AI, so it can never turn the downforce into lift)
  - `aiDriver:applyForces(dt, downforceWorld)` at `main:522-523`, after the downforce
  - roll control in the air, `main:545-556`. It uses `Data.steer`, the sim's own steering value, not the command's steer. For an AI car that value comes from the game's own AI. Inferred: not driven by the opponent script.
- `script.reset()` calls `aiDriver:reset()` (`main:179`), which re-runs `initialize` (`opp:678-680`).

## 2. What the opponent model is

It replaces the tyres and pushes the body. It does not drive through inputs.

Evidence:

- `opp:476` `ac.overrideBrakesTorque`: brakes off on all wheels.
- `opp:477` `ac.overrideSpecificValue`, the value `ForcelessTyres`, on all wheels: tyres make no force. Same two lines as 12-04 (`old-opp:320-321`).
- `opp:534-535`: engaged gear forced to 1, clutch override 0. `opp:533` sets engine RPM from a fake gearbox (`opp:109-142`), `opp:536` sets the gear label. The comment at `opp:527` calls these "visual states". Inferred: the piston engine does not propel the car.
- `opp:537-540`: gas, brake and steer are written with `ac.overrideGasInput` and `ac.overrideCarState`. With forceless tyres and zero brake torque these are for looks and sound. Inferred.
- The motion comes from three calls in `applyForces` (`opp:657-676`):
  - `tireSuspension` (`opp:296-302`, `opp:276-294`): at each wheel, a raycast along minus the road normal; a spring-damper force along the normal through `ac.addHubForce2` (`opp:293`). Rate 200000 N/m, damping 2000 N per m/s, target distance 0.4 m (`opp:285`). Push only (`opp:286`).
  - one translation force at the body origin, world frame: `ac.addForce` (`opp:666`), only when the road was found (`opp:664`).
  - one attitude torque: `ac.addTorque` (`opp:669`), always.
- The jet still makes real thrust on an AI car. `script_turbojet.lua:140` and `:163` (v0.13.0) apply it with `ac.addForce`, and `main:254-255` feeds the throttle. The opponent's own force does not account for it: e043b9c removed the `thrustWorld` argument (in 49d700c it was `applyForces(dt, downforceWorld, thrustWorld)` at line 398 and subtracted at line 418). So in v0.13.0 jet thrust is an unmodelled extra push on top of the commanded acceleration. The speed loop (`opp:510`) sees the result and corrects. Inferred from the code; not tested.

How the translation force is built (`solveMotion`, `opp:562-604`):

- Wanted force = mass × (tangent × accelLong + side × accelLat + normal × aN), minus gravity, minus the synthetic downforce (`opp:578-586`).
- Normal part: held between 0 and the mass times a stabilisation figure (`opp:588`), and that figure is 0 (`opp:11`). So the scripted normal force is always zero. The ride spring terms at `opp:571-576` (rideHeight, rideHz, rideDampRatio, and the `velLong² × curvatureVertical` feed-forward) are computed and then clamped away. Holding the car to the road is left to the hub springs (push only) and the mod's synthetic downforce. Read from the code.
- Side part: held to a grip figure times the larger of the normal force and the weight, times contact (`opp:590-591`). Since the normal force is 0, the cap is the grip figure times the weight: 20 g, the figure being 20. Grip does not depend on real load or on which way is down.
- Long part: clamped to `[-mass × maxBrake, mass × maxAccel] × contact` (`opp:592`).
- `contact` (`opp:589`): 1 while the body origin is within 0.20 m of the road plane, fading to 0 at 0.55 m (h = height − 0.05; contact = 1 − (h − 0.15)/0.35).

Attitude torque (`opp:606-654`): turns the car's up onto the road normal, and yaws it to the velocity direction plus the drift angle (`opp:619-625`). It adds the path's own turn rate as feed-forward (`opp:631-634`). Natural frequency 2 Hz, damping ratio 1, limited to 400 rad/s² (`opp:14-16`, `opp:639-643`). Inertia comes from `car.ini [BASIC] INERTIA` as a box (`opp:181-191`).

Also `opp:672` holds tyre patch temperature at 80, and `opp:675` kills tyre smoke.

## 3. What it reads from the track

Every track-facing call in the file (all `ac.*`, `physics.*`, `sim.*`, `car.*` uses were listed and checked):

| call | line | what it gives |
|---|---|---|
| `ac.hasTrackSpline()` | `opp:468` | if false, the car sits with brake on, forever |
| `ac.trackProgressToWorldCoordinate(progress)` | `opp:194` | world position of the AI spline at a progress 0..1. The only source of the path |
| `ac.getTrackAISplineSides(progress)` | `opp:387` | two numbers used as left and right width from the spline (`opp:388`) |
| `sim.trackLengthM` | `opp:332, 398, 402, 502` | metres ↔ progress |
| `car.splinePosition` | `opp:415` | fallback progress when the car is more than 40 m from its tracked point |
| `physics.raycastTrack(origin, dir, length, ...)` | `opp:203`, `opp:282` | the physical road surface and its normal |
| `sim.isSessionStarted`, `sim.isSessionFinished` | `opp:468, 513, 525` | start hold, finish slow-down |
| `car.aiLevel`, `car.aiAggression` | `opp:86-87` | per-driver traits |

Not read anywhere in the opponent or main script (searched `Source/` of v0.13.0 for: fast_lane, spline, pit, isInPit in the opponent, surface, grip, track limits, ext_config, ideal line): the spline's speed, gas, brake or radius data; pit lane; track limits or penalties; surface type or grip; the track's `data` folder files; any track extension config; grid or start positions. **Not found.** (`car.isInPit` appears once, `main:262`, in the player branch only.)

So the stock `ai.ini` hints and the recorded speed profile in the AI spline are not used by this driver. Only the spline's geometry and its side distances are.

What the code then needs from the track, read from the code (the author's phrase "correctly configured tracks" is in the release body only, with no definition; **not found** in CHANGELOG.md, README.md, comments, issues):

1. **An AI spline must exist** (`opp:468`). Without it the car never moves.
2. **The spline is the line that gets driven.** The target is the spline shifted to the middle of its two sides (`opp:389-392`), plus a wander term. Speed is planned from the spline's own curvature (`opp:304-306`, `opp:419-428`). A spline with kinks gives low speed caps; curvature is measured over a 5 to 50 m step (`opp:335-344`).
3. **Side distances must be sane.** Half-width = (left + right)/2, floor 1 m (`opp:393`). The wander amplitude scales with it (`opp:504`). The edge push only starts beyond `trackEdgeWidth × half` = 2 × half-width from the centre (`opp:507`), which is one half-width outside the edge. Inside the track there is only the centring term.
4. **The road mesh must be physical and under the spline.** Four rays are cast around the car's position, at ±1.7 m along and ±0.9 m across (`opp:177-178`), from 0.5 m above along the current normal, 5.5 m long (`opp:199-203`). A hit counts only if its normal is within about 45° of the expected normal (`align >= 0.7`, `opp:210`). The plane through the hits gives the road normal and the car's height. The preview does the same from points **on the spline** (`opp:434`, `opp:360`). So the spline must lie no more than about 5 m above the surface and not more than 0.5 m below it, measured along the road normal. Inferred from those lengths.
5. **The normal is carried, not looked up.** It starts as `car.up` (`opp:482`) and is then the last found normal (`opp:484`). Along the look-ahead it is carried by projection from sample to sample (`opp:351-357`, `opp:420-423`). So loops, banks and ceilings need no extra data, as long as the car starts upright on the road and the rays keep hitting. Inferred.
6. **Spline progress must be continuous near the car.** `syncProgress` (`opp:401-417`) advances its own progress by projecting the car onto the spline direction while the car is within 40 m (`1600` = 40², `opp:410`). Beyond that it falls back to `car.splinePosition`.

## 4. What it does about each thing

| thing | handled? | where |
|---|---|---|
| Speed choice | Yes. Cap = sqrt(cornerAccel / abs(lateral curvature)), max 1000 km/h (`opp:304-306`). Then a braking scan: 16 samples over a reach of v²/(2·maxBrake) clamped 20..350 m; allowed speed is the lowest of sqrt(cap² + 2·maxBrake·d) (`opp:494-495`, `opp:419-428`). accelLong = (allowed − speed along path) × speedRate, clamped to [−maxBrake, maxAccel] (`opp:510`). Vertical curvature (crests, dips, loops) plays no part in the speed cap. | `opp:304-306, 419-428, 494-495, 510` |
| Steering law | No steering in the car sense. Lateral acceleration = v² × mean preview curvature + (target side speed − side speed)/previewSeconds, clamped ±80 m/s², faded in below 6 m/s (`opp:509`). Target side speed = −(centerRate × (offset − wander line) + trackEdgeRate × beyond-edge distance) (`opp:508`). Preview distance = max(speed × previewSeconds, 8 m), curvature averaged at 4 points (`opp:498-499`, `opp:430-439`). `cmd.steer` = accelLat/(mu·g) is cosmetic (`opp:523`, `opp:540`). | `opp:498-509` |
| Line choice | Centre of the two sides, plus Perlin noise by distance and car index, amplitude wanderWidth × half-width, switched off as the corner tightens below 100 m radius (`opp:501-504`). | `opp:501-506` |
| Drift angle | Target yaw offset = 5° per g of commanded lateral acceleration, clamped ±1.2 rad, zero when off the road; first-order lag at rate 4 /s (`opp:516-517`). Applied as a yaw target in the attitude torque (`opp:621`). It is a pose, not a tyre state. | `opp:516-517, 619-625` |
| Jet throttle | from the idle throttle at no gas up to 1 at full gas, evenly (`opp:520-524`), sent to the turbine at `main:254`. | |
| Afterburner | On when abs(drift angle) > burnerDegrees (trait, 40° ± 10°) and the session is running (`opp:525`); sent at `main:255`, `main:307-308`. With 5°/g and the ±80 m/s² clamp the drift target tops out near 41°, so a driver whose threshold drew above that (the range is 30° to 50°) can never light it, and the rest only at the lateral clamp. Arithmetic from the constants; inferred, not tested. | `opp:525` |
| Jet in the air | `main:245-247`: for AI, the factor is 1 when the driver says it is on the line and 0.5 when not. **`onRibbon` is never set anywhere** in `Source/` (v0.13.0 and main; the opponent sets `onTrack`, `opp:485`). So the AI's main jet throttle is always halved. Present since 6c138e7 (`script.lua:226` there). Reads as a leftover name; inferred. | `main:245-247` |
| The override (player's "Turbojet Afterburner" button, corner pedal) | Not handled. Player branch only (`main:257-281`). | |
| Jump jacks | Not handled. `jumpJackSystem:update` runs in the player branch only (`main:224-229`). | |
| Jumps and flight | Not planned for. When the rays miss, or height ≥ 2 m, `onTrack` is false (`opp:485`): no translation force (`opp:664`), drift target 0 (`opp:516`). The attitude torque keeps running against the carried normal (`opp:669`). The car is ballistic. The speed plan does not know about gaps. | `opp:485, 516, 664` |
| Landings | Not handled as such. The hub springs (`opp:276-294`) and the contact fade (`opp:589`) are all there is. | |
| Walls | Not sensed. Only the spline sides, and only once the car is a half-width past the edge (`opp:507`). No raycast sideways. | |
| Loops, ceilings | No special code. The carried normal (section 3, point 5), gravity compensation in the side and long force (`opp:585`), load-independent grip (`opp:590`) and the synthetic downforce (`main:478-520`) are what carry it. The scripted normal force is zero (`opp:588`). | |
| Other cars | Not handled. No call reads another car. (Searched the file for getCar, carsCount, iterate, nearest: none.) Separation comes only from different wander lines and traits. | |
| Pit stops, pit lane | Not handled. No pit reference in the file. | |
| The start | Before `sim.isSessionStarted`, or with no spline, or dt ≤ 0: command zero, brake 1, `ac.overrideCarState("brake", 1)`, return (`opp:468-473`). Tyres are still normal at that point, so the car is held by its real brakes. No launch logic after the green; the speed loop just runs. | `opp:468-473` |
| The finish | After `sim.isSessionFinished`, positive acceleration × 0.1 (`opp:513`); afterburner off (`opp:525`). | |
| Physics sleep | `ac.awakeCarPhysics()` every tick (`opp:464`). | |

## 5. Settings

Constants (`opp:5-38`):

| name | value | line | note |
|---|---|---|---|
| gravAccel | 9.81 | 5 | |
| rideHeight | 0.05 m | 8 | feeds a force that is clamped to zero, see §2 |
| rideHz | 15.0 | 9 | same |
| rideDampRatio | 1.0 | 10 | same |
| rideStabilization | 0 m/s² | 11 | upper clamp of the normal force |
| attitudeHz | 2.0 | 14 | |
| attitudeDampRatio | 1.0 | 15 | |
| attitudeLimit | 400 rad/s² | 16 | |
| tireVerticalRate | 200000 N/m | 19 | |
| tireVerticalDamp | 2000 N per m/s | 20 | |
| tireLift | 0.5 m | 21 | ray start offset |
| topSpeedKmh | 1000 | 24 | |
| mu | 20.0 | 25 | 12 in 6c138e7, 14 in 49d700c, 20 from e043b9c |
| rpmLag | 0.05 s | 26 | cosmetic RPM |
| trackEdgeWidth | 2.0 | 29 | multiplies the half-width |
| trackEdgeRate | 10 | 30 | |
| driftDegreesPerG | 5.0 | 33 | 8.5 in 6c138e7 |
| driftRate | 4 | 34 | 5 in 6c138e7 |
| wanderLength | 200 m | 37 | |
| wanderRadius | 100 m | 38 | |

Numbers written in the code, not named: hub spring target 0.4 m (`opp:285`); ray lengths tireLift + 5 (`opp:203`) and tireLift + 2 (`opp:282`); probe offsets ±1.7 m, ±0.9 m (`opp:177-178`); normal agreement 0.7 (`opp:210`) and 0.35 (`opp:232`); curvature step 75 m first pass, then 0.15/k clamped 5..50 m (`opp:335, 342`); re-sync radius 40 m and 6 m look (`opp:408-410`); reach 20..350 m in 16 steps (`opp:494, 421`); preview floor 8 m, 4 samples (`opp:498, 433`); accelLat clamp ±80 and 6 m/s fade (`opp:509`); drift clamp ±1.2 rad (`opp:516`); on-track height 2 m (`opp:485`); contact fade 0.15 and 0.35 (`opp:589`); yaw follow fade 8 m/s (`opp:619`); default mass 850 (`opp:661`); tyre temp 80 (`opp:672`); steer display × −180 (`opp:540`); finish factor 0.1 (`opp:513`).

Per-driver traits, the "genome" (`opp:40-82`). Each trait = base + spread × clamp(random(−1..1) + skill × weight + aggression × weight, −1, 1) (`opp:85-94`). skill = `car.aiLevel × 2 − 1`, aggression = `car.aiAggression / 0.95 × 2 − 1`, each 0 if the sim value is negative (`opp:86-87`). The random part is seeded by trait name and car index (`opp:90`).

| trait | base | spread | skill | aggression | unit, use |
|---|---|---|---|---|---|
| maxAccel | 18 | 3 | 0.5 | | m/s², `opp:510` |
| maxBrake | 27.5 | 5 | 0.5 | | m/s², `opp:494, 424, 510` |
| cornerAccel | 65 | 7.5 | 0.5 | 0.3 | m/s² lateral for the speed cap, `opp:305` |
| speedRate | 2.5 | 0.5 | | 0.5 | 1/s, `opp:510` |
| centerRate | 1.0 | 0.2 | 0.5 | | 1/s, `opp:508` |
| previewSeconds | 0.25 | 0.05 | 0.3 | | s, `opp:498, 509` |
| burnerDegrees | 40 | 10 | | −0.5 | degrees, `opp:525` |
| wanderWidth | 0.4 | 0.2 | −0.2 | | fraction of half-width, `opp:504` |

Car files it reads: `drivetrain.ini` `[GEARS] COUNT, GEAR_n, FINAL` and `[AUTO_SHIFTER] UP, DOWN` (`opp:111-118`); `engine.ini [ENGINE_DATA] MINIMUM, LIMITER` (`opp:119-120`); `tyres.ini [FRONT] RADIUS` (`opp:121`); `car.ini [BASIC] INERTIA` (`opp:183`); `car_config.lua` `turbojet.minThrottle` (`opp:4, 520`). All for the fake gearbox, RPM, inertia and jet idle.

`ai.ini` (`Source/base/data/ai.ini`, v0.13.0), in full: `[HEADER] VERSION=4`; `[GEARS] UP=19500, DOWN=13000, SLIP_THRESHOLD=1.1, GAS_CUTOFF_TIME=0.28`; `[PEDALS] GASGAIN=1.0, BRAKE_HINT=1.2, TRAIL_HINT=0.5`; `[STEER] STEER_GAIN=4.0`; `[LOOKAHEAD] BASE=40.0, GAS_BRAKE_LOOKAHEAD=3`; `[ULTRA_GRIP] VALUE=1.2`; `[PHYSICS_HINTS] AERO_HINT=1`. It is byte-identical to v0.12.0 and to 12-04 (checked with diff). The opponent script does not open it. It is the stock game AI's file and was not touched for this feature.

Debug: `DEBUG` is true only when the car's name is "T-180 Chassis DEV" (`main:4`). Then the script draws the track cross-line, the normal and the preview point (`opp:544-546`) and publishes `opponent.*` values (`opp:547-556`, `opp:599-602`).

## 6. What the author says is unfinished

- Release body, v0.13.0 (GitHub, published 2026-12-25T03:00:04Z): "Experimental single-player opponent algorithm, allowing AI cars to work on correctly configured tracks (WIP)". That is the only "WIP" on this feature.
- `CHANGELOG.md:307` (v0.13.0): "Experimental CPU opponent control/physics model". No WIP there, no track note.
- Comments in `script_opponent.lua` (v0.13.0): none marks anything unfinished. Searched for TODO, FIXME, WIP, "for now", hack, temporary in the file at 6c138e7, 49d700c, e043b9c and v0.13.0: **not found**.
- Issues: seven, #2 to #8, all closed, all by the author. None is about AI, opponents or tracks. Titles: Dial-A-Boost; Steering Controller v2; Power Reduction and Rebalance; Mach 6 Artwork; Graphics code performance improvements; Suspension Setup Controls; Mach 4 Artwork. No pull requests in the list. Discussions are off. One milestone, "v0.13.0", open, "Tasks targeted for major release 13". One branch, main.
- The repo has a wiki switched on. It was **not read** (outside the allowed calls).
- `README.md`: nothing on AI or opponents (searched).
- `Reference/ai_cars_for_speed_racer.md`: the author's kept copy of a note on the film's crowd cars. It describes cars that read data painted onto the track (where to brake and accelerate, passing zones, tightness and direction of coming turns), react to cars around them, and have per-car variables for aggressiveness, passing, drifting, acceleration, braking and speed. The released script has the per-car variables (the genome) and nothing of the painted track data or the reaction to other cars. Whether the author means to go there is not stated anywhere. Inferred only that the note is his reference.
- What the code itself shows as loose ends (read from the code, not said by the author): `onRibbon` never set (`main:246`); ride spring constants that feed a force clamped to zero (`opp:8-11, 588`); `main` already at version 0.13.1 in `Source/info.toml` (42ab1e5) with no v0.13.1 release published when read.

## 7. Against the 12-04 version

| | 12-04 (931d883, file as of aafb94e) | v0.13.0 |
|---|---|---|
| Who is an opponent | `car.index ~= 0`, `old-main:188` | `car.isAIControlled`, `main:217` |
| `update(dt)` returns | nothing; main ignores it (`old-main:189`) | a command table, used by main for jets (`opp:559`, `main:253-255` etc.) |
| Second entry point | none | `Opponent:applyForces(dt, downforceWorld)`, `opp:657`, called at `main:523` |
| Tyres forceless, brakes zero | yes, `old-opp:320-321` | yes, `opp:476-477` — **kept** |
| `ac.awakeCarPhysics()` | `old-opp:319` | `opp:464` — kept |
| Where forces go | four hub forces, one per wheel, in the steered wheel's frame (`old-opp:55-60`) plus a lift PID per wheel (`old-opp:35-36`) | one body force (`opp:666`), one body torque (`opp:669`), four push-only hub springs (`opp:293`) |
| Grip | −side speed × 300 × clamp(vertical g, 1, 4) per wheel (`old-opp:55`) | commanded lateral acceleration, capped at mu·m·g (`opp:590-591`) |
| Drive and brake | 5000 N × gas per wheel; −speed × 400 × brake (`old-opp:56`) | accelLong × mass, capped by traits (`opp:592`) |
| Steering | pure-pursuit style: angle to the mean of look-ahead points 1 and 2, plus displacement × −0.065, through `steerPID` (`old-opp:187-275`) | lateral acceleration from preview curvature and side-speed target (`opp:498-509`) |
| Drift | `driftPID` sets the rear wheel angle from steer (`old-opp:99-116`) | a yaw target, 5°/g (`opp:516-517, 621`) |
| Speed | 600 km/h minus terms for bend sum, steer and off-line distance, clamped 100..1000, filtered (`old-opp:279-296`) | curvature cap and braking scan (`opp:304-306, 419-428`) |
| Path source | `car.splinePosition` and `ac.trackProgressToWorldCoordinate` (`old-opp:131-132, 205-206`) | own tracked progress (`opp:401-417`), same world-coordinate call (`opp:194`) |
| Track width | not read | `ac.getTrackAISplineSides` (`opp:387`) |
| Road normal | `Data.up`, the car's own up (`old-opp:33, 36`) | surveyed plane from four rays, carried normal (`opp:235-274`) |
| Driver variety | none | genome from aiLevel, aiAggression, car index (`opp:40-104`) |
| Jet for AI | not fed by the opponent | throttle and afterburner in the command (`opp:524-525`) |
| Start and finish | none | `opp:468-473`, `opp:513` |
| Engine RPM | from mean wheel speed × `Physics.finalRatio × Physics.gearRatios[7]` (`old-opp:333-336`) | from a fake gearbox read from the car's ini files (`opp:109-142, 528-536`) |
| Steer shown | its own steering value, whole (`old-opp:338`) | the command times 180, sign turned (`opp:540`) |

Gone in v0.13.0 (each existed at 12-04; none is in the v0.13.0 file):

- class `Wheel`, `Wheel:initialize`, `Wheel:update(dt, steeringAngle, inputGas, inputBrake)` and its `liftPID` (`old-opp:16-67`)
- `Opponent:updateSteer(steerInput, dt)` (`old-opp:99-116`)
- `Opponent:runCustomAIControl(dt)` returning `finalGas, finalBrake, finalSteer` (`old-opp:128-316`)
- fields `self.wheel_FL, wheel_FR, wheel_RL, wheel_RR`, `self.steerPID`, `self.driftPID`, `self.filteredSpeedWant`, `self.filteredAccelWant` (`old-opp:73-96`)
- module locals `accelRiseHz, accelFallHz, speedRiseHz, speedFallHz, driftGain, frontSteerGain, steerDirBlend` (`old-opp:5-11`), `lastAngleSum`, `lookaheadConfig` (30, 45, 60, 100, 150 m), `lookaheadPoints` (`old-opp:118-126`)
- `require("pid_v2")` and `require("script_helpers")` in this file (`old-opp:13-14`). The new file requires only `car_config` (`opp:4`).
- the per-wheel debug arrows and the `opponent.height_*`, `opponent.strength_*` debug values (`old-opp:63-64, 340-347`)
- `Opponent:reset()` used to reset `driftPID` only (`old-opp:350-352`); it now re-runs `initialize` (`opp:678-680`)

Kept by name: class `Opponent`, `Opponent:initialize`, `Opponent:update(dt)`, `Opponent:reset()`, the instance name `aiDriver` in main, the `opponent.*` debug prefix. `initialize` no longer uses its `params` argument (`opp:445`; main still passes `{}`, `main:41`).

New: everything in §5's genome; `fillFrame`, `surveySurface`, `wheelHit`, `planeNormal`, `syncProgress`, `brakingSpeed`, `previewCurvature`, `cornerSpeed`, `tireSuspension`, `solveMotion`, `gearbox`, `engineRPM`, `writeInertia`; fields `self.frame, self.frameData, self.normal, self.progress, self.accelLong, self.accelLat, self.driftAngle, self.gear, self.wheelSpeed, self.onTrack, self.command`.

Between the rewrite and the release: 49d700c changed eight numbers (mu 12→14, driftDegreesPerG 8.5→5.0, driftRate 5→4, maxAccel 20/2.5→18/3, maxBrake base 30→27.5, cornerAccel 60/5→70/7.5). e043b9c rewrote the vector maths to avoid allocations, moved the force maths into `solveMotion`, added `tireLift`, changed mu 14→20 and cornerAccel base 70→65, and dropped the thrust compensation.

## 8. The post-release fix, 673e8a9

- What: in `express`, the random seed. v0.13.0, `opp:90`: the seed is a piece of text, the trait's name with the car's number behind it. main, `script_opponent.lua:90-92 (main, 484bb5d)`: the seed is a whole number, worked out from the car's number and the letters of the name.
- Nothing else in the opponent changed after the tag. The whole diff v0.13.0 → main is that, the version bump to 0.13.1 in `Source/info.toml` (42ab1e5), and one skin value (484bb5d).
- Why it names CSP v0.2.11: the commit message is the only statement: "Convert to numeric for CSP v0.2.11". Inferred: on that CSP version `math.seededRandom` needs a number, and the string seed either errors or does not vary. Which of the two is **not found** in the repo. CSP's own documentation was not opened.
- Why it matters more than it looks: `express(genome)` runs when the module loads (`opp:96`), and `main:19` loads the module for every car, the player's included. If the string seed raises an error on CSP 0.2.11, the released v0.13.0 physics script would fail for every T-180 car on that CSP version, not only for opponents. Inferred from the load order; not tested. The fix is on main only; no v0.13.1 release existed when the releases were read (2026-12-25).

## Where I looked

- Read in full: `script_opponent.lua` at v0.13.0 and at 12-04. Read the AI-related parts of `script.lua` at v0.13.0 (lines 1-60, 140-330, 366-378, 436-565) and at 12-04 (183-196, plus a search).
- Git, read-only: log of the opponent file; `show --stat` of 6c138e7, 49d700c, e043b9c, 673e8a9; file contents at 6c138e7, 49d700c, e043b9c; diff of the three engine files in 6c138e7.
- Searched v0.13.0 `Source/` for any other AI reference (isAIControlled, aiLevel, aiAggression, aiCommand, opponent) outside those two files: none.
- GitHub, read-only: releases, issues (all states), milestones, branches, repo flags.
- Not read: the wiki; the other five readers' parts; CSP documentation; any track.
