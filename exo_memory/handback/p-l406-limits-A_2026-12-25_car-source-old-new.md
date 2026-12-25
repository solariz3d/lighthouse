# T-180 cars, v0.12.0 (old) beside v0.13.0 (new): every figure a road checker could rest on

**Paths.**
- OLD = `t180-cars-src-v012/` (tag v0.12.0, 0cba88bd). NEW = `t180-cars-src/` (tag v0.13.0, 431aa8e4).
- Every path below is relative to its clone's root. `B/` = `Source/base/data/`. `M6/` = `Source/ohyeah2389_t180_mach6/data/`.

**Marks.**
- `read`: the line was opened, or printed by a diff or grep of the two trees.
- `inferred`: arithmetic, a model, or how AC/CSP treats a key.

**What was not opened.**
- The installed backup has only `data.acd` for every `*_t180_*` car. It was not unpacked, so "old" means the public source at the tag.
- That the installed car equals the tag was not byte-checked here.

**How base and car folder merge:**
- No build script is in the tree's file list, and the README points to a wiki. So the merge rule is inferred from the file names.
- A file in the car's folder replaces the base file of the same name. A `X.addon.ini` is laid over the base `X.ini` key by key.

**Files byte-equal in both versions** (`diff --strip-trailing-cr`, read):
- `aero.ini`, `engine.ini`, `drivetrain.ini`, `tyres.ini`, `colliders.ini`, `brakes.ini`, `final.rto`, `ratios.rto`, `ai.ini`, and the wing, fin and tyre luts.
- `car.ini` differs only in a replay-channel line.
- `suspensions.ini` differs only in its damper lines.

## 1. Downforce

| item | old | old file:line | new | new file:line | note | mark |
|---|---|---|---|---|---|---|
| base coefficient, N per m/s | -200 | `B/script.lua:379` | **-150** | `B/script.lua:497` | the old line gives -160 when `car.name` is one of two proto cars. The new one has no per-car branch | read |
| speed used | the size of the car's own velocity in its x and z, from `car.localVelocity` | :380 | the same, from `Data.localVelocity` | :500 | the car's own XZ plane, not "forward", not world-horizontal. That it is m/s is inferred | read |
| drift angle | the share left at 90° is set to 1.0 | :382-383 | the same, 1.0 | :506, :509 | **no drift loss in either version** (see below) | read |
| suction ramp | 1 up to a reading of 0.5 m, falling in a straight line to 0 at 0.9 m, held within 0 to 1 | :378 | 1 up to 0.5 m, falling in a straight line to 0 at 2.0 m, held within 0 to 1 | :490 | h = the ray's reading, from 0.4 m above the origin | read |
| **stall** | none | - | 0 at a reading of 0.4 m, rising in a straight line to 1 at 0.5 m, the line carried on below 0.4 m and held within -1 to 1 | :493 | multiplies the force (:512) | read |
| axis and point | local (0, F, 0) at local (0,0,0) | :386 | the same | :186, :519-520 | the car's own up axis, at the body's origin, no moment | read |
| switched off by | a ray miss only | :378 | a ray miss only | :490, :493 | no speed cap, yaw term or setup item in either | read |
| AI cars | same as the player | - | the stall is floored at 0, never negative | :494 | | read |

**The drift term.** The brief's premise is wrong for this tag. `CHANGELOG.md:258` (new clone) says 0.12 brought back a downforce that falls as the drift angle grows, and :318 says 0.13 took it out. The v0.12.0 code already has it at 1.0:
- old :382 sets the share of the force that is left at 90° of drift to 1.0, and its own remark on that line says 0.0 would be a full loss and 1.0 is none.
- new :506 sets the same constant to 1.0 (the remark is now on :505).
- Both then blend between that constant and 1.0 by the cosine of the drift angle (old :383, new :509), and a blend between 1.0 and 1.0 is 1 at every angle.

**The stall changes the sign of the force.** The changelog says it acts when the vertical load is high. The code reads only the height:
- h 0.5 m or more: full force. h 0.4-0.5: falling to 0. **h under 0.4: the force pushes the car OFF the road**, reaching full -1 at h 0.3.
- new :493 maps the ray's reading from 0.4-0.5 m onto 0-1, lets the same line run on below 0.4 m, and holds the result within -1 to 1; a miss of the ray gives 0.

### The height the suction and the stall read

| item | old | new | file:line | mark |
|---|---|---|---|---|
| BASEY, front and rear | -0.06 | -0.06 | old `B/suspensions.ini:20, 81`; new :21, :82 | read |
| tyre RADIUS | 0.395 | 0.395 | `B/tyres.ini:20, 69` (both) | read |
| what BASEY means | the wheel's radius plus BASEY is the height of the centre of gravity at that axle | - | old `Source/ma_proto_uniron/data/suspensions.ini:15` (the comment on that line) | read |
| origin over the road at the design position | **0.335 m** | **0.335 m** | 0.395 - 0.06 | inferred |
| ground box bottom below the origin | 0.05 m | 0.05 m | `B/colliders.ini:7-8`: centre y 0.2, height 0.5 | read, subtraction |

- **Cross-check from laps on the old car** (measurements already on record, not mine):
  - `p-d692-p4b-P_2026-12-03.md:136` has the car's position 0.32 m over the ramp on a run-up.
  - `limits.js:9-11`: past 25 g the body sits 19.4 cm under the wheel centres, with 13.5 cm of tyre squash. That puts the origin at 0.395 - 0.135 - 0.194 = **0.066 m**, so the box is 1.6 cm over the road. `limits.js` records 0.2-1.4 cm.

| origin over the road, m | state | reading h | old N per m/s | new N per m/s |
|---|---|---|---|---|
| 0.60 | light, or just off the road | 1.00 | 0 | 100 |
| 0.50 | light | 0.90 | 0 | 110 |
| 0.40 | light | 0.80 | 50 | 120 |
| **0.335** | **design height** | 0.735 | **82** | **126** |
| 0.20 | loaded | 0.60 | 150 | 140 |
| 0.10 | loaded | 0.50 | 200 | 150 (its maximum) |
| **0.066** | **about 25 g and up, box just clear** | 0.466 | **200** | **99** |
| 0.05 | box touching | 0.45 | 200 | 75 |
| 0.00 | box 5 cm under the mesh (soft road) | 0.40 | 200 | 0 |
| -0.05 | box 10 cm under | 0.35 | 200 | **-75 (lift)** |
| -0.10 | box 15 cm under | 0.30 | 200 | **-150 (lift)** |

All rows inferred: the formula is read, the heights are geometry. Two things follow for `limits.js:49`.
- **"200 with the suction full" was right only for a car pressed down by about 0.23 m.** At the design height the old car made about 82. Which height the car holds at a crest or upside down decides the figure.
- **The new car holds on better when light and worse when pressed.** At 1 g, flat and upside down, holding the car up (850 kg) needs about 101 m/s old and 66 m/s new, both at the design height. Drooped suspension reads higher, and the old car then makes nothing past 0.5 m.

In g on 850 kg:

| N per m/s | at 100 m/s | at 970 km/h |
|---|---|---|
| 200 (old, full) | 2.40 | 6.46 |
| 150 (new, full) | 1.80 | 4.85 |
| 126 (new, design height) | 1.51 | 4.07 |

**A second downforce the checker does not count, the same in both:**
- `B/aero.ini:4-15` WING_0 has ANGLE 0, 1 × 2 m, CL_GAIN 1, and `wing_body_AOA_CL.lut:33` gives 0.679 at 0°.
- That is about 1.0 g at 100 m/s and grows with v². That a positive CL presses down is inferred.

## 2. The downforce ray

| item | old | new | file:line | mark |
|---|---|---|---|---|
| start, up | 0.4 m | 0.4 m | old `B/script.lua:377`; new :483-485 | read |
| start, ahead | **1.0 m** | **0** | old :377 adds 1.0 × the car's forward direction to the start; new :483-485 adds nothing forward | read |
| direction | -up | -up | old :377; new :486 | read |
| length | **1.0 m** | **2.0 m** | old :377; new :487 | read |
| full within | 0.5 m | 0.5 m, then the stall takes over | old :378; new :490, :493 | read |
| none at | 0.9 m | 2.0 m | old :378; new :490 | read |
| a miss (-1) | 0 | 0 | old :378; new :490, :493 | read |

- **Below the origin:** the old car loses its suction once the road is more than 0.5 m under the origin, the new one at 1.6 m (inferred, subtraction).
- **A lip, a crest or a landing:** the new car is still pulled down up to 1.6 m over a road, and is caught that much earlier on a landing.
- **A gap:** the hole that matters is now directly under the origin, not 1 m ahead. `aheadM` is also raygap.js's reach (`limits.js:41`), so 0 there needs a decision, not a plain swap.

## 3. Mass

| item | old | new | mark |
|---|---|---|---|
| base TOTALMASS | 850, `B/car.ini:14` | 850, `B/car.ini:14` | read |
| Mach 6 and the 12 other `*_t180_*` cars | 850, no override | 850, no override | read: grep of every ini in the old tree, and every `car*.ini` in the new, finds one TOTALMASS line, the base's |
| fuel | 30 l, `B/car.ini:42` | 30 l, `B/car.ini:42` | read. Whether 850 includes it is not in the source |

The 13 cars, the same in both trees: augury, gigerbon, grx, hangul, krysha, typee, typef, corsair, fumee, gladiator, mach6, talon, typea. The backup also holds an `ohyeah2389_t180_demo`; neither tree has a folder of that name.

## 4. Per car

- **No T-180 car changes the coefficient, the ray, the ramp or the stall.** No car folder holds its own `script.lua`, and `B/script.lua:478-520` reads nothing from `car_config` (read).
- **So all 13 tie on ray downforce per kg.** No T-180 car has the least.
- Old exception: `B/script.lua:379` named two cars for -160, `ohyeah2389_proto_mach4` and `ma_proto_uniron`. Neither is a `*_t180_*` car, and the branch is gone in new.
- **The suspension's rates, lengths and stops are not overridden** by any T-180 car. Only wheelbase, track and CG_LOCATION are (`suspensions.addon.ini`). New in 0.13: fumee and typea gain one, wheelbase 3.0377 (`:3`) in place of 3.43.
- **Side fins** (`aero.addon.ini`): fumee, typea, typee, typef, gigerbon, gladiator. Unchanged between versions.

| car | peak torque Nm @ rpm, old | new | thrustMultiplier old (line) | new (line) | FINAL old | new |
|---|---|---|---|---|---|---|
| **mach6** | 820 @ 7200 | **432 @ 7200-7600** | 1.5 (:25) | **3.15** (:19) | 2.571 | **2.625** |
| augury | 800 @ 7200 | 456 @ 8000 | 1.5 (:25) | 3.0 (:19) | 2.571 | 2.571 |
| krysha | 800 @ 7200 | 408 @ 7200 | 1.5 (:26) | 2.85 (:20) | 2.571 | 2.571 |
| gigerbon | 700 @ 8000 | 341 @ 8000 | 1.5 (:26) | 3.5 (:20) | 3.333 | 3.167 |
| typee | 700 @ 8000 | 341 @ 8000 | 1.5 (:26) | 3.5 (:20) | 3.333 | 3.167 |
| hangul | 700 @ 8000 | 341 @ 8000 | 1.15 (:26) | 3.0 (:20) | 3.333 | 3.167 |
| grx | 670 @ 9000 | 313 @ 9000 | 0.9 (:27) | 3.25 (:21) | 3.667 | 3.667 |
| typea | 670 @ 9000 | 285 @ 9000 | 1.15 (:25) | 2.5 (:19) | 3.667 | 3.667 |
| corsair | 801 @ 5400 | 560 @ 5400 | 1.5 (:25) | 2.65 (:19) | 1.834 | 1.834 |
| gladiator | 360 @ 10500 | 182 @ 10000 | 1.65 (:26) | 2.8 (:20) | base 6.000 | base 6.000 |
| typef | base: 300 @ 18000 | base: 180 @ 10000 | 1.8 (:26) | 3.25 (:20) | base 6.000 | base 6.000 |
| talon (two jets, no piston) | 0 | 0 | 3.5 (:27) | 3.5 (:26) | base | base |
| fumee (two turboshafts) | 0 | 0 | not used | not used | 3.667 | 3.667 |

All `read`: each car's `power.lut`, `car_config.lua` (the lines given) and `drivetrain.ini:20`. The base FINAL is `B/drivetrain.ini:20`.

## 5. Engine, turbine, speed (Mach 6)

| item | old | old file:line | new | new file:line | mark |
|---|---|---|---|---|---|
| peak torque | 820 Nm @ 7200 | `M6/power.lut:7` | **432 Nm** @ 7200 and 7600 | `M6/power.lut:7-8` | read |
| peak lut power, no boost | 685 kW @ 8500 | - | **353 kW** @ 8250 | - | inferred, from the luts |
| boost given to the engine | the bleed, 0 to 2, mapped in a straight line onto 1.0 to 2.0 | `B/script_turbojet.lua:127` | the bleed, 0 to 2, mapped onto 0.5 to 1.5 | `B/script_turbojet.lua:171` | read |
| rev limiter | 9200 | `M6/engine.addon.ini:3` | 9200 | same | read |
| gears 1-6 | 2.857 … 0.870 | `M6/drivetrain.ini:13-18` | the same | same | read |
| final | 2.571 | `M6/drivetrain.ini:20` | 2.625 | `M6/drivetrain.ini:20` | read |
| longest setup gearing | 0.769 × 2.000 | `B/ratios.rto:23`, `M6/final.rto:13` | the same | same | read |
| thrust multiplier | 1.5 | `M6/car_config.lua:25` | **3.15** | `M6/car_config.lua:19` | read |
| thrust rise with speed (level) | 0.3 | :29 | 0.2 | :23 | read |
| idle throttle / shaft friction / inertia | 0.1 / 0.08 / 0.2 | :21, :19, :20 | 0.05 / 0.07 / 0.18 | :16, :14, :15 | read |
| afterburner | 2,500 N | `B/script_turbojet.lua:109` | **6,000 N** × 0.6 pointing straight = 3,600 N | `B/script_turbojet.lua:149-151`, :131 | read |
| core heat per N / burner heat per N | 0.0625 / 0.02 | :11-12 | 0.03 / 0.01 | :9-10 | read |
| core / frame cooling per km/h | 0.05 / 0.08 | :21, :25 | 0.15 / 0.15 | :19, :23 | read |
| turbine throttle, all wheels unloaded | no cut | - | × 0.5 on the pedal-driven throttle, not on the burner button | `B/script.lua:244, 270, 279` | read |
| full gas, straight, no button | throttle 0.4 | `B/script.lua:174` | throttle 0.4 | `B/script.lua:262` | read |
| drag (WING_0 CD, tail CD, rolling) | - | `B/aero.ini`, `B/tyres.ini` | the same | same | read |

**A finding in the new jet.** The changelog's cut of the jet's thrust by up to 40% when the car is not drifting does not reach the car for the main thrust:
- `B/script_turbojet.lua:139-140` applies the full core thrust to the car as a force; only then does :141 multiply it by the drift factor and keep that as the jet's thrust figure.
- That reduced figure feeds only the shaft, the boost and the telemetry. The afterburner is cut (:151).

**The model.** `m.js` (scratchpad) puts the read numbers through the jet's steady state, torque × (1 + boost) (`B/engine.ini:33`), the best gear on the longest gearing, 850 kg, and no drag or grip limit. It is inferred throughout. Its old column lands near the checker's measured table from 250 to 750 km/h, which is why the new column is worth reading.

| km/h | checker's table (measured, old car) | model old, full gas | **model new, full gas** | model old, burner button | model new, burner button |
|---|---|---|---|---|---|
| 250 | 25.5 | 26.3 | **14.4** | 32.4 | 23.6 |
| 350 | 23.2 | 23.8 | **12.4** | 29.8 | 21.7 |
| 450 | 20.1 | 19.1 | **10.4** | 25.0 | 19.7 |
| 550 | 17.7 | 16.1 | **9.2** | 22.0 | 18.5 |
| 650 | 14.8 | 14.0 | **8.3** | 19.8 | 17.7 |
| 750 | 11.5 | 12.4 | **7.7** | 18.2 | 17.1 |
| 970 | - | 9.6 | **6.5** | 15.4 | 16.0 |

- At 100 km/h the longest gearing is short of torque in the model (old 13.2, new 9.6), and the stock gearing meets the tyres' grip, so the model says little there.
- **Acceleration: slower.** On gas alone, about 0.52-0.62 of the old from 250 to 750 km/h. With the burner held, about 0.73 at 250, closing to 0.94 at 750. The direction is sure (torque roughly halved, boost cut). The sizes are a model.
- The new heat figures let the burner be held far longer than the old (inferred from the rows above, not simulated).
- **Top speed: the geared ceiling is the same.**
  - 9,200 rpm on the longest gearing gives 971.3 km/h in both. The stock gearing falls from 650.6 to 636.4 (tyre growth 0.057 mm per rad/s, `B/tyres.ini:51`, as `p-d692-p2b-O` §2 used it).
  - **Whether the new car reaches 970 is not settled by the source.** On gas alone the model has 5.5 kN of push there, against 8.1 kN in the old. Total drag is not known.
  - With the burner it has 13.6 kN against 13.1, so the same or faster.

## 6. The jump (`script_jumpjack.lua`)

A force through a spring-like foot, not an impulse, in both versions.

| item | old | old line | new | new line | mark |
|---|---|---|---|---|---|
| rod length / base force / mounts | 1.2 m / 60,000 / y 0.18 | `B/script.lua:30-52` | the same | `B/script.lua:49-71` | read |
| charge | held time / 2 s, up to 1 | :82 | the same (chargeTime 2) | :39, :124 | read |
| drain after release | 10 per second | :158 | the same | :40, :293 | read |
| rod drive | 60,000 × charge^**0.001** | :110 | 60,000 × **charge** | :288 | read |
| push on the car, per jack | 40,000 × depth^0.2 N | :116 | 100,000 × depth - 4,000 × lift-off speed, not below 0 | :42-43, :157-160 | read |
| push direction | the car's up | :146-151 | the ground's normal, at the contact point | :196-201 | read |
| rod spring / friction | 0 / 10 | :27-28 | 4,000 N/m / 20 | :80-81 | read |
| sideways drag | up to 2 × the push | :130-133 | 0.1 × the push, at most 200 N each way | :45-48, :178-194 | read |

A 1-D model of both laws (`jack.js`, scratchpad): four jacks, 850 kg, mount 0.515 m up, pull-down 31 m/s². Inferred:

| hold | old kick, m/s | new kick | old push, ms | new push |
|---|---|---|---|---|
| a tap (0.01 s) | 4.8 | **0** | 33 | 0 |
| 0.1 s | 4.4 | **0.3** | 30 | 27 |
| 0.3 s | 5.7 | 4.5 | 39 | 27 |
| 0.6 s | 7.6 | 6.7 | 51 | 36 |
| 1.0 s | 9.9 | 8.1 | 69 | 54 |
| 2.0 s | 12.8 | 8.2 | 120 | 63 |

**The new jump is weaker at every hold, a tap does nothing, and it tops out near 8 m/s instead of about 13.** The peak push per jack is higher (about 67 kN against 37) but shorter.

## 7. Suspension and chassis

| item | old | old file:line | new | new file:line | mark |
|---|---|---|---|---|---|
| coilover RATE | 80,000 F and R | `B/suspensions.ini:58, 119` | the same | :59, :120 | read |
| MIN / MAX length | 0.9 / 1.4 | :63-64, :124-125 | the same | :64-65, :125-126 | read |
| END_RATE | 250,000 | :65, :126 | the same | :66, :127 | read |
| BUMPSTOP_GAP | 0.05 | :68, :129 | the same | :69, :130 | read |
| **bump stop rate** | no rate given | - | `bumpstops.ini`, DEFAULT=0 → `bs_100k.lut`, 50,000 N at 0.5 m | `B/bumpstops.ini:4-9`, `B/bs_100k.lut:2` | read. That index 0 means 100 kN/m, and what the old default was, is inferred |
| bump stop setup choices | none | - | 100k to 400k; gap 0-100 | `B/setup.ini:300-320` | read |
| spring rate setup | none | - | 40,000-160,000 | `B/setup.ini:289-295` | read |
| spring preload setup | 0..5,000 | `B/setup.ini:85-95` | -10,000..10,000 | `B/setup.ini:85-95` | read |
| dampers, slow bump / rebound | 4,000 / 3,000 | :69, :72 | 0.2 m/s luts, clicks 14 / 10 of 30 | `B/dampers.ini:5-12`, `B/setup.ini:447-477` | read. About 4,000 / 3,000 if CSP interpolates linearly (inferred) |
| **speed push on each corner** | 0, 80, 300, 800, 1800, 4500 at 0, 100, 200, 400, 600, 1000 km/h | `B/ctrl_susp_lf.ini:4` | the same table, from Lua | `B/script_activesusp.lua:49, 59-62`, `B/ctrl_susp_height_lf.ini:3-7` | read. New filter 0.2, and it can go negative |
| collider box | centre y 0.2, size 2.0 × 0.5 × 3.0 | `B/colliders.ini:7-8` | the same | same | read |
| tyre RATE / RADIUS | 270,000 / 0.395 | `B/tyres.ini:24, 20` | the same | same | read |

- **Active suspension:** apart from the table, its PID, anti-warp and camber outputs are commented out or written as 0 (`B/script_activesusp.lua:59-71`, read). There is no ride-height target. If the table is newtons on an 80,000 N/m spring, it lifts the body about 3.5 cm at 750 km/h, alike in both (inferred).
- **"Runs out at about 25 g":** spring, travel, end stop, tyre and mass are unchanged, so nothing read moves it except the bump stop, whose old rate is unknown.
- **"The box reaches the road at about 40 g predicted":** the geometry is unchanged, but the downforce at that height is not.
  - Near contact at 215 m/s, the ray gave about 43 kN (5.2 g) on the old car and gives 16-21 kN (1.9-2.6 g) on the new.
  - So the same line loads the new car about 3 g less, and the predicted-load threshold would move up by about that (inferred). Only a lap settles it.
- **Past contact on a soft road,** the new stall turns to lift from 5 cm under the mesh. That works against going through.

## 8. Anything else that pushes the car, or changes gravity

Every `addForce`, `raycastTrack` and `gravity` in the scripts was listed by grep in both trees, `addTorque` in the new one only (read).

| item | old | new | new file:line | mark |
|---|---|---|---|---|
| roll control in the air | none | up to ±100 N at ±10 m (a couple of 2,000 N·m) × (1 - suction), from the steering | `B/script.lua:548-556` | read. On the road at design height, about 16% of it still acts (inferred) |
| jet's pitch moment | thrust 0.77 m over the origin, 2 m back | the same point, more thrust | `B/script_turbojet.lua:74` (old :53) | read. With the burner held, about 10 kN against 5.6 in the model: more nose-down in the air (inferred) |
| grx's angled burner | 45° | 45°, 6,000 N × drift factor against 2,500 | `Source/ma_t180_grx/data/car_config.lua:13`, `B/script_turbojet.lua:154-157` | read. The vertical part is the sine of minus 45°, downward on the car |
| AI cars | drive as the player's car | their own force model, no tyre forces, 1000 km/h cap | `B/script_opponent.lua:24, 477, 657-669` | read. Not the player's car |
| turbothruster | none | new; no T-180 car uses it (only `ohyeah2389_s125`) | `B/script_turbothruster.lua:33-36` | read |
| `ac.awakeCarPhysics()` every step | yes, `B/script.lua:158` | AI cars only | `B/script_opponent.lua:464` | read |
| brake hold under 10 km/h | yes, `B/script.lua:56-66` | removed | - | read |
| gravity | nothing changes it | nothing changes it | - | read |

## Against `limits.js`, line by line

| line | figure | what the source says |
|---|---|---|
| 13 | suspensionStopG 25 | nothing read moves it, bar the bump stop's unknown old rate |
| 18 | chassisG 40 | same geometry; the new car is pressed about 3 g less near contact (inferred). Needs a lap |
| 25 | wallSwerve | grip files unchanged; downforce differs by height (§1). Needs a lap |
| 29, 33-34 | provenG, sustainedG | measured on the old car; the source cannot settle them |
| 37 | jumpG 3.2-6.3 | more jet moment in the air, suction reaching to 1.6 m, a weaker jack. Needs a lap |
| 42 | downforceRay | up 0.4, **ahead 0**, **length 2.0**, full within 0.5, **none at 2.0**, and a stall under 0.5 |
| 49 | 200 N per m/s, 850 kg | **150 at most**; about 126 at the design height, 75-99 near box contact, negative with the box over 5 cm under the mesh. Mass 850 |
| 52 | reach | rests on jumpG and a take-off speed; the source gives no figure |
| 75 | vmaxKmh 970 | the geared ceiling is the same, 971.3; reaching it on gas alone is less sure |
| 82 | accel | **too high for the new car on gas alone** (about 0.52-0.62 of it from 250 to 750 km/h); near it or above with the burner held |

## Not found, or not checked
- The installed cars themselves (`data.acd`, not unpacked).
- The merge rule between base and car folders, in writing.
- AC's default bump stop rate, and how CSP combines `BUMPSTOP_GAP`, the bump stop lut and `END_RATE`.
- Total drag at top speed. The rolling-resistance law is AC's own, not in the source.
- Whether `car.position` (old ray) and `Data.position` (new ray) are the same point. Taken as the same.
- Whether `car.name` in old `B/script.lua:379` ever matched a folder name. It bears only on the two proto cars.
- Nothing was run in the game.
