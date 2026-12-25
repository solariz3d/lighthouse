# T-180 v0.13.0 against v0.12.0: the shared Lua physics code

Reader 1 of 6. Written 2026-12-25. Source read as text only; nothing from the mod was run, and nothing was measured in the game.

- Old: tag v0.12.0, commit 0cba88b.
- New: tag v0.13.0, commit 431aa8e.
- The three commits after v0.13.0 (to 484bb5d) touch `script_opponent.lua` (a random seed), the version number and one skin. None changes a force on the car.

Every file below is under `Source/base/data/` unless a longer path is given. "inferred" marks what I worked out and did not read directly. The numbers in the worked tables are my own arithmetic on the formulas quoted.

## The short list

1. Downforce coefficient: 200 to 150 N per m/s. Matches the changelog.
2. The downforce ray changed more than the changelog says: it moved 1 m back, doubled in length, and suction now fades over 1.5 m of height instead of 0.4 m.
3. The "stalling under high vertical G" is not a g law. It is a ride-height law: below a ray reading of 0.5 m downforce fades, at 0.4 m it is zero, below 0.4 m it turns into lift, up to the full 150 N per m/s upward at 0.3 m.
4. The drift-angle drop in downforce was already switched off in the v0.12.0 code. Tag to tag there is no change.
5. Jet: multiplier 1.5 to 3.0 (Mach 6: 1.5 to 3.15), afterburner 2500 N to 6000 N. The "up to 40% cut when not drifting" is applied in full to the afterburner and to the reported thrust, but not to the core force pushed into the car. The core force changes about 2% with drift angle (inferred from the shaft equation).
6. In the air the main jet throttle target is halved. The afterburner button bypasses that.
7. New roll control: up to 100 N up and down at 10 m either side of the car, so up to 2000 N·m, scaled by how far the car is from the road.
8. Jump jacks: contact force law changed from 40000·depth^0.2 to a spring and damper, 100000·depth minus 4000·closing speed. Firing force is now proportional to charge. Sideways grip of a planted jack fell from "up to 2× the push" to at most 200 N.
9. Suspension height: the speed table is the same at both tags. What changed is where it is computed (Lua instead of a controller INI), a 0.2 filter, and a wider range.
10. One open question decides the size of items 2 and 3 on a real road: what the ray reads when the car sits at normal ride height. It cannot be read from the source. It has to be measured.

## 1. Scripted downforce

### Old, `script.lua:377-386` (v0.12.0)

In words, line by line:

- `:377` a ray 1.0 m long, from 0.4 m above and 1.0 m ahead of the car's position, straight down the car.
- `:378` the suction: full at a reading of 0.5 m or less, falling evenly to nothing at 0.9 m, and nothing on a miss.
- `:379` the strength: 160 N per m/s for the Mach 4 and the Uniron, 200 for every other car, pulling down.
- `:380-381` the speed and the drift angle, both taken in the car's own flat plane.
- `:382-383` a drop with drift angle, built in and set to 1, so it does nothing.
- `:384-386` the force: strength, speed, drop and suction multiplied, put on the body's own origin along the car's up axis.

### New, `script.lua:480-520` (v0.13.0)

In words, line by line:

- `:481-486` the start: 0.4 m above the physics body's position, nothing ahead, pointing down the car.
- `:487` the ray, 2.0 m long.
- `:490` the suction: full at a reading of 0.5 m or less, falling evenly to nothing at 2.0 m, and nothing on a miss.
- `:493` the stalling: 1 at 0.5 m or more, 0 at 0.4 m, minus 1 at 0.3 m or less, and nothing on a miss.
- `:494` for an AI car the stalling never goes under 0.
- `:497` the strength: 150 N per m/s, every car, pulling down.
- `:506-509` the drop with drift angle, still built in and still set to 1.
- `:512-520` the force: as before, times the stalling, put on the body's own origin along the car's up axis.

### What each part does, old against new

| Part | v0.12.0 | v0.13.0 |
|---|---|---|
| Coefficient | 200 N per m/s (160 for Mach 4 and Uniron), `script.lua:379` | 150 N per m/s for every car, `script.lua:497` |
| Speed used | speed in the car's own X-Z plane, `:380` | same, `:500` |
| Ray origin | car position + 0.4 m up + 1.0 m forward, `:377` | car position + 0.4 m up, no forward offset, `:483-485` |
| Position source | `car.position` | `Data.position` (`Data = ac.accessCarPhysics()`, `script.lua:7`) |
| Ray direction | car's own down (`-car.up`) | car's own down (`-Data.up`) |
| Ray length | 1.0 m | 2.0 m |
| Full suction | reading ≤ 0.5 m | reading ≤ 0.5 m |
| Suction gone | reading ≥ 0.9 m (linear between) | reading ≥ 2.0 m (linear between) |
| Ray misses (-1) | force is zero | force is zero |
| Too close | nothing | "stalling", see below |
| Force direction | car's own down, at the body origin | same |

The force is linear in speed at both tags, not quadratic. It acts along the car's own down axis, so it works on banking, walls and upside down as long as the ray finds a surface below the floor.

Commit trail (read-only `git log -p` on `script.lua`): ray length and falloff end changed in a2a4224 (2026-03-22); position source and forward offset in 1a3fae5 (2026-09-01), which also added the stalling line and set 150. The coefficient went 200, 125 (a36a6a0), 160 (bf3d078), 150 (1a3fae5) on the way.

### The stalling law

The stalling is the ray's reading less 0.4 m, divided by 0.1 m, held between -1 and 1 (`script.lua:493`, v0.13.0).

| Ray reading h | Stalling factor | Net effect |
|---|---|---|
| ≥ 0.50 m | 1 | full downforce (times suction) |
| 0.45 m | 0.5 | half |
| 0.40 m | 0 | no downforce |
| 0.35 m | -0.5 | half the force, pointing up |
| ≤ 0.30 m | -1 | the whole 150·v, pointing up |

- Changelog: 'Add "stalling" effect to synthetic downforce application when car is under high vertical G load'. The code does not read g anywhere. It reads only the ray distance. High g is one way to get the body 10 cm or more closer to the road, so the wording describes a cause, not the law. **The code does not match the changelog wording; there is no g where it starts or ends.** The start and end are distances: starts below 0.5 m, zero at 0.4 m, full reversal at 0.3 m.
- For AI-controlled cars the factor is floored at 0 (`:494`), so an AI car loses downforce but never gets the lift.
- For the player it does go negative. At 269 m/s and a reading of 0.3 m that is 40350 N of lift on an 850 kg car.

### The open question: what the ray reads at normal ride height

Not found in the source. Where I looked: `script.lua`, `car.ini`, `suspensions.ini`, `tyres.ini`, `Reference/ai_cars_for_speed_racer.md`.

What the files give:
- `car.ini:12` `GRAPHICS_OFFSET=0, -0.4, 0` (both tags).
- `suspensions.ini:21,82` `BASEY=-0.06`; `tyres.ini:20,69` `RADIUS=0.395` (v0.13.0). By the usual Assetto Corsa rule, centre of gravity height ≈ 0.395 - 0.06 = 0.335 m (inferred, static, before tyre squash and before the speed-based lift).

Two readings are possible and I cannot tell which is true from text:
- If the position is the centre of gravity: the ray starts about 0.735 m above the road and reads about 0.735 m. Then new suction is 0.84, stalling is 1, and stalling only begins once the body has sunk 0.235 m. Old suction at the same reading would have been 0.41 (inferred).
- If the position is the graphics origin (0.4 m lower): the ray reads about 0.335 m. Then the new code would give lift at rest ride height, which would make the car undriveable. This reading is unlikely for v0.13.0 but I have not ruled it out for v0.12.0, which used a different position source (`car.position`).

If the first case holds for both tags, effective downforce at normal ride height went from about 200 × 0.41 = 82 N per m/s to about 150 × 0.84 = 126 N per m/s. That is an increase, not the decrease the changelog line suggests (inferred, and only as good as the 0.735 m guess).

What would have to be measured in the game: the value of `syntheticDownforce` in the shared struct that `script_telemetry.lua:4-29` (v0.13.0) publishes under the key `<carID>_t180_telem_<carIndex>`, at a steady known speed on flat road. Dividing by 150 × speed gives suction × stalling. The debug line `aero.rideHeightSensor` (`script.lua:563`) is shown only for the car named "T-180 Chassis DEV" (`script.lua:4`).

### Drop with drift angle

- v0.12.0 `script.lua:382`: `directionalDropoff = 1.0`. With 1.0 the lerp at `:383` always gives 1. There was no drop at the v0.12.0 tag.
- v0.13.0 `script.lua:506`: `directionalDropoff = 1.0`. Same.
- It was 0.75 for a while between the tags (a2a4224, 2026-03-22) and set back to 1.0 in a36a6a0 (2026-07-11).
- Changelog "Removed synthetic downforce dropoff with increasing drift angle": true of the v0.13.0 code. But tag to tag nothing changed, and the v0.12.0 changelog line "Reintroduced downforce falloff with increasing drift angle" is not what the v0.12.0 code does.

### Per-car downforce multiplier

Not found. Where I looked: every `Source/<car>/data/car_config.lua` at both tags (searched for downforce, aero, aeroForce), and for any per-car `.lua` other than `car_config.lua` under `Source/<car>/data/` (none exist at either tag).

- v0.12.0: the only per-car difference is in the shared script: 160 instead of 200 for `ohyeah2389_proto_mach4` and `ma_proto_uniron` (`script.lua:379`).
- v0.13.0: 150 for every car that runs the shared script (`script.lua:497`). The Mach 4 and Uniron exception is gone.

### Worked numbers, Mach 6

Mass: 850 kg. `Source/base/data/car.ini:14` `TOTALMASS=850` at both tags. `Source/ohyeah2389_t180_mach6/data/car.addon.ini` does not override it and is identical at both tags. The builder's 850 kg is right.

These are the ceiling values: suction = 1 and stalling = 1. g = 9.81 m/s².

| Speed | v0.12.0 (200·v) | v0.13.0 (150·v) |
|---|---|---|
| 100 m/s (360 km/h) | 20000 N, 2.40 g | 15000 N, 1.80 g |
| 200 m/s (720 km/h) | 40000 N, 4.80 g | 30000 N, 3.60 g |
| 269 m/s (970 km/h is 269.4 m/s) | 53800 N, 6.45 g | 40350 N, 4.84 g |

The same speeds if the ray reads 0.735 m at ride height (inferred, see above): old × 0.41 = 8300 / 16500 / 22200 N (0.99 / 1.98 / 2.66 g); new × 0.84 = 12600 / 25300 / 34000 N (1.52 / 3.03 / 4.08 g). Which row of numbers is real depends on the measurement.

The wing downforce from `aero.ini` is separate and is not in these numbers. `aero.ini` is byte-identical at both tags.

## 2. Jet thrust

### Core thrust

Old, `script_turbojet.lua:101-103` (v0.12.0):

The core thrust is the turbine's speed times the car's multiplier, the throttle, the speed factor and the fuel pump. It is put on the car at the thrust point, forward, and the same value is what the car reports.

New, `script_turbojet.lua:128-141` (v0.13.0):

- `:128` the drift angle, from the car's own velocity.
- `:131-134` a factor along the cosine of that angle: 0.6 when the car points where it goes, 1 when it is square across.
- `:137` the core thrust, by the same product as before.
- `:139-140` it is put on the car whole.
- `:141` the value the car keeps and reports is the thrust times the factor.

- Regular multiplier, base: 1.5 (`car_config.lua:25`, v0.12.0) to 3.0 (`car_config.lua:19`, v0.13.0). Matches the changelog.
- The cut: factor = 1 - 0.4·|cos(drift angle)|. 0° gives 0.60, 30° 0.654, 45° 0.717, 60° 0.80, 90° 1.00. There are no start and end angles; it is one cosine curve. Driving backwards (180°) is also 0.60.
- **The cut is not applied to the core force.** The force added to the car at `:140` is `coreThrust`, uncut. The cut value goes only into `self.thrust`, which feeds the shaft's own drive torque (`:146`), the bleed boost (`:168`) and telemetry. Through the shaft it lowers the turbine speed a little, and thrust follows turbine speed. Solving the shaft balance (`script_physics.lua:38-47`: friction torque = frictionCoef × speed; drive = thrust × (1 - speed/2000)^1.2) gives about 2% less core force straight than at 90° (inferred, table below). So for the core jet the changelog line "Cut turbojet thrust when not drifting by up to 40%" does not match the code. For the afterburner it does.
- Speed factor: `thrustCurveLevel` 0.3 to 0.2 (`car_config.lua:29` v0.12.0, `:23` v0.13.0). Factor = 1 + level × Mach^0.75 below Mach 1 (1225 km/h), `script_turbojet.lua:113-125` (v0.13.0).
- Idle throttle `minThrottle` 0.1 to 0.05 (`car_config.lua:21` v0.12.0, `:16` v0.13.0).
- Thrust point: default (0, 0.77, -2) in car space at both tags (`script_turbojet.lua:53` v0.12.0, `:74` v0.13.0). It is above the body origin, so thrust pitches the nose down.

### Afterburner

- Old: the afterburner runs evenly from 0 to 2,500 N with its own throttle, held at both ends, `script_turbojet.lua:109` (v0.12.0).
- New: `min(max(throttleAfterburner × 6000, 0), 6000) × cosineDropoff`, `script_turbojet.lua:149-151` (v0.13.0). This cut value is the force applied (`:153-163`).
- So: 2500 N at any angle, to 3600 N straight and 6000 N at 90° drift. "2.5kN to 6kN" matches for the peak; straight-line afterburner is 3.6 kN.

### Throttle logic

Old, `script.lua:171-188` (v0.12.0). New, `script.lua:258-280` (v0.13.0).

| Part | v0.12.0 | v0.13.0 |
|---|---|---|
| Drift angle for the helper | atan(x / abs(z)) | atan2(x, z) × a fade from 0.1 at 2 km/h to 1 at 20 km/h |
| Helper start / end angle | 20° / 60° (`car_config.lua:17-18`) | 30° / 60° (`car_config.lua:12-13`) |
| Gas pedal alone | throttle 0.4 × gas | throttle 0.4 × gas |
| Corner (clutch) pedal | factor = (1 - clutch)^0.1 | factor = (1 - clutch)^0.2, only if pressed more than 0.01, not in pit or menu, and setup `CORNER_TURBINE_ON_CLUTCH` is on (default 1, `setup.ini:1033-1038`) |
| Afterburner from corner pedal | full when factor > 0.9 (pedal past about 35%) | level `CORNER_AFTERBURNER_LEVEL`/10 (default 10, `setup.ini:1020-1027`) when factor > 0.95 (pedal past about 77%) |
| In the air | no change | main throttle target × 0.5 |
| Afterburner button (`__EXT_LIGHT_B`) | throttle target 1; afterburner 1 once throttle > 0.9 | same, and it skips the air cut |

- The air cut: a factor from the four wheel loads added up, 0.5 with none and 1 from 1 N on, `script.lua:244` (v0.13.0). Any total wheel load of 1 N or more gives 1; zero load gives 0.5. It multiplies `baseThrottle` at `:279` only. Matches the changelog line "Cut turbojet main throttle when in the air". The size is 50% of the throttle target.
- The override: with the afterburner button down, `targetThrottle = 1` (`:270`) with no air factor, and the afterburner lights once throttle passes 0.9 (`:271-272`). This is the only player input that keeps full jet in the air. The corner pedal's afterburner is also not cut in the air (`:277-278`), but its main throttle is.
- AI cars: throttle = command × the air factor, where the factor is 1 on the AI's "ribbon" and 0.5 off it (`script.lua:245-246, 254`).
- Twin-jet cars (Talon): the air cut is applied only for AI (`script.lua:304-306`). For a player Talon there is no air cut.

### Heat

`script_turbojet.lua:11-26` (v0.12.0) against `:9-24` (v0.13.0).

| Coefficient | Old | New |
|---|---|---|
| core heating per N of core thrust | 0.0625 | 0.03 |
| core heating per N of afterburner | 0.02 | 0.01 |
| frame heating per N of core thrust | 0.0005 | 0.0005 |
| frame heating per N of afterburner | 0.045 | 0.02 |
| core cooling per km/h | 0.05 | 0.15 |
| frame cooling per km/h | 0.08 | 0.15 |
| limits: frame 1000, core 1800, bleed redirect 800 | same | same |

Heating uses the uncut `coreThrust` and the cut afterburner value (`:183, :187`, v0.13.0). Thrust per unit of throttle roughly doubled while the heating coefficient roughly halved, so core heating per unit of throttle is about level; cooling with speed is up 3× (core) and about 1.9× (frame). The three changelog heat lines match the code. The derate controllers moved from `script_pid.lua` to `pid_v2.lua` with the same gains (0.01, 0.04, 0.01); I did not compare the two PID files line by line.

### Per-car thrust multipliers

From each `Source/<car>/data/car_config.lua`, field `thrustMultiplier`. Line numbers: old / new.

| Car | v0.12.0 | v0.13.0 |
|---|---|---|
| base | 1.5 (:25) | 3.0 (:19) |
| ohyeah2389_t180_mach6 | 1.5 (:25) | 3.15 (:19) |
| ma_t180_augury | 1.5 (:25) | 3.0 (:19) |
| ohyeah2389_t180_corsair | 1.5 (:25) | 2.65 (:19) |
| ohyeah2389_t180_typea | 1.15 (:25) | 2.5 (:19) |
| ohyeah2389_t180_gladiator | 1.65 (:26) | 2.8 (:20) |
| ma_t180_gigerbon | 1.5 (:26) | 3.5 (:20) |
| ma_t180_typee | 1.5 (:26) | 3.5 (:20) |
| ma_t180_typef | 1.8 (:26) | 3.25 (:20) |
| ma_t180_grx (thrust angle 45°) | 0.9 (:27) | 3.25 (:21) |
| ma_t180_hangul | 1.15 (:26) | 3.0 (:20) |
| ma_t180_krysha | 1.5 (:26) | 2.85 (:20) |
| ohyeah2389_t180_talon (twin jets) | 3.5 (:27) | 3.5 (:26) |
| ohyeah2389_proto_mach4 | 1.5 (:27) | 2.5 (:21) |
| ma_proto_uniron | 1.5 (:27), jet not present | no jet block value; jet not present (:16) |
| ohyeah2389_t180_fumee | 1.5 (:25), jet not present (turboshaft) | jet not present (:15) |
| ma_proto_typer, ohyeah2389_s125 | not in v0.12.0 | jet not present (:16, :15) |
| ohyeah2389_t180_demo | no car_config; uses base | no car_config; uses base |

Mach 6 also changed: shaft `frictionCoef` 0.08 to 0.07, `inertia` 0.2 to 0.18 (`Source/ohyeah2389_t180_mach6/data/car_config.lua:19-20` v0.12.0, `:14-15` v0.13.0).

### Worked numbers, Mach 6 jet, steady state (inferred)

From the shaft balance: (1 - ω/2000)^1.2 = frictionCoef / (multiplier × throttle × speed factor × cut). Core force = ω × multiplier × throttle × speed factor. Throttle lag and heat derate ignored.

| Case | v0.12.0 core | v0.13.0 core, straight | v0.13.0 core, 90° drift |
|---|---|---|---|
| throttle 1.0, 0 km/h | 2739 N | 5896 N | 6036 N |
| throttle 1.0, 360 km/h | 3093 N | 6394 N | 6535 N |
| throttle 1.0, 720 km/h | 3335 N | 6733 N | 6876 N |
| throttle 1.0, 970 km/h | 3485 N | 6943 N | 7087 N |
| throttle 0.4 (gas only, straight), 360 km/h | 1116 N | 2370 N | n/a |
| throttle 0.4, 970 km/h | 1270 N | 2587 N | n/a |
| in the air, gas only (0.4 × 0.5), 360 km/h | 1116 N (no cut) | 1048 N | n/a |

Add the afterburner on top: 2500 N old; 3600 N straight to 6000 N at 90° new. So the most the Mach 6 jet can push is about 6.0 kN old (3485 + 2500) and about 10.5 kN straight, 13.1 kN at 90° new, at 970 km/h. On 850 kg that is 0.72 g old, 1.26 to 1.57 g new. These need a check in the game against the telemetry fields `turbineCoreThrust` and `turbineAfterburnerThrust`; note that `turbineCoreThrust` publishes the cut value (`script.lua:527`, `script_turbojet.lua:141`), not the force applied.

## 3. In the air

### Roll control (new)

`script.lua:548-556` (v0.13.0):

The stick, divided by the steering range and held between -1 and 1, times 100 N, times one minus the suction. It is put on as a pair 10 m out on each side, one down and one up.
- A pure couple about the car's long axis: up to 100 N each side at ±10 m, so up to 2000 N·m.
- It scales with (1 - suctionMult). Ray reading ≤ 0.5 m: none. Reading ≥ 2.0 m or ray miss: full. In between: linear. So it is not strictly "in the air"; it grows as the floor leaves the road, and it is at full strength whenever the ray misses, wheels loaded or not.
- If the ray reads about 0.735 m at ride height (inferred, section 1), there is a small roll couple on the road too: 0.157 × 2000 ≈ 310 N·m at full steer.
- It uses the raw steering input for the player. It runs for AI cars too, on whatever `Data.steer` holds.
- The value of `steeringRangeSetup.value` (setup item `STEERING_RANGE`, `setup.ini:770-775`, options 45/90/120/180 in `steering_mult_options.lut`) decides how much steering gives full roll. I did not determine which number the script receives. Fallback is 180 (`script.lua:44`), which would mean full roll force at 90 units of `Data.steer`.
- Not in v0.12.0. Added in 411d217 (2026-04-03). Matches the changelog.

### Pitch control

Not found. Where I looked: `script.lua`, `script_turbojet.lua`, `script_jumpjack.lua` at v0.13.0 (searched "pitch"). The only pitch-related change is the halved jet throttle in the air (section 2), which lowers the nose-down moment from the jet sitting 0.77 m above the body origin.

### Flight stabilizer setting

- Setup item `[WING_1]` "Stabilizer Angle", range -10 to 30, step 1 (`setup.ini:462-471` v0.12.0; `setup.ini:1099-1108` v0.13.0). Same at both tags.
- It sets the angle of wing `REAR_LATERAL` in `aero.ini:26-37` (default `ANGLE=6`, position 0, 0.6, -3.5). `aero.ini` is identical at both tags.
- No Lua reads it at either tag (searched "stabil", "hstab" in `Source/base/data/*.lua`).
- So the setting does what it did. What is different around it: half jet throttle in the air, and the new roll couple.

## 4. Jump jacks

Configuration, same at both tags: four jacks at (±0.8, 0.18, ±0.77) in car space, rod length 1.2 m, base force 60000 (`script.lua:30-53` v0.12.0; `script.lua:49-72` v0.13.0). Ray per jack: from the mount, along the car's own down, length rod + 2 = 3.2 m (`script_jumpjack.lua:107` v0.12.0; `:134-138` v0.13.0).

| Part | v0.12.0 (`script_jumpjack.lua`) | v0.13.0 (`script_jumpjack.lua`) |
|---|---|---|
| Charge time | 2 s, hard-coded `dt / 2` (:82) | 2 s, `chargeTime` default (:39, :124) |
| Discharge after release | 10 per second, so at most 0.1 s of firing (:158) | 10 per second, `dischargeRate` (:40, :293) |
| Firing force into the rod | 60000 × charge^0.001, so nearly 60000 for any charge (:110) | 60000 × charge, linear (:288) |
| Rod model | mass 10, no spring, friction 10 (:21-32) | mass 10, spring 4000 N/m back to retracted, friction 20 (:74-85) |
| Touching | ray < rod extension + 0.01 (:112) | ray < rod extension + `contactMargin` 0.01 (:41, :139) |
| Push on the car | 40000 × depth^0.2 N (:116) | max(0, 100000 × depth - 4000 × closing speed of the contact point along the ground normal) N (:156-160) |
| Push direction | car's own up (:146-151) | ground normal, `car.groundNormal` or car up (:117, :196-201) |
| Push applied at | the jack mount (:147) | the contact point, mount minus ray distance (:144, :197) |
| Contact speed | not used | car velocity plus rotation at the contact point (:147-154) |
| Sideways friction | against lateral velocity, min(2 × push, 1000 × lateral speed) N, above 0.1 m/s (:128-143) | min(0.1 × push, 200) N, above 0.02 m/s (:45, :47, :49, :175-184) |
| Fore-aft friction | none | min(0.1 × push, 200) N, above 0.02 m/s (:46, :48, :50, :185-194) |
| Back-pressure on the rod | push × 0.05 (:157) | push × `penetrationDrag` 0.05 (:44, :290) |
| While the button is held | the whole jack is skipped: no ray, no force, rod frozen (:81-85) | ray and contact force still run every tick (:134-201) |
| AI cars | jacks run | jacks do not run (`script.lua:217-229`) |

depth = rod extension minus ray distance.

Push per jack by depth:

| Depth | Old, 40000·d^0.2 | New, 100000·d (before damping) |
|---|---|---|
| 0.01 m | 15900 N | 1000 N |
| 0.1 m | 25200 N | 10000 N |
| 0.5 m | 34800 N | 50000 N |
| 0.85 m | 38700 N | 85000 N |
| 1.0 m | 40000 N | 100000 N |

Reading it:
- The old law was nearly a constant 25 to 40 kN the instant the foot touched. The new law is a real spring: soft at first touch, much harder at deep compression, and it loses 4000 N for every m/s the car is already moving away from the ground.
- New firing force depends on charge. A short tap is now weak: charge c gives c × 60000 into the rod, and firing lasts c × 0.1 s. The old code gave nearly full force for any tap.
- The rod is light (10 kg) against tens of kN, so it reaches full extension in a few physics ticks at full charge (inferred). The jump height then comes from the spring law and how far the mount is from the road. I have not computed a jump height; it needs the real ray distance at ride height and should be measured.
- A planted jack used to grip sideways with up to twice its push. Now it grips with at most 200 N each way. A jack no longer acts as a sideways anchor.
- New: the rod has a 4000 N/m return spring. The source comment calls it "unused for jump jacks" (`:80`), but the value is passed to the rod object and `script_physics.lua:65` (v0.13.0) applies it. The old rod had no return force other than back-pressure.

"Math errors" fixed (changelog). What the diff shows changed in b4aa2d3 (2026-03-22): the charge exponent 0.001 removed; depth^0.2 replaced by a linear spring with damping; push along the ground normal instead of car up; forces applied at the contact point instead of the mount; contact-point velocity including rotation; friction split into two capped axes. Matches the changelog in substance.

"Expose spring and friction settings" (changelog; d1b4fc2): per-jack `springCoef` and `frictionCoef` can now be passed in (`script_jumpjack.lua:80-81`, v0.13.0), plus twelve system parameters with defaults (`:39-50`). Nothing in `script.lua:49-72` passes any of them, and no `car_config.lua` field feeds them (`jumpJackSize` exists in `car_config.lua:7` but nothing reads it). They are exposed to code, not to the setup screen. Jack charge, applied force and rod position are published in telemetry (`script_telemetry.lua:17-28`, v0.13.0).

## 5. Suspension, wake, brakes, reset, endstops

### Suspension height control

- v0.12.0: setup items `SPRING_PRELOAD_xx_C0` (range 0 to 5000) each driven by `ctrl_susp_xx.ini`: input `SPEED_KMH`, table 0=0, 100=80, 200=300, 400=800, 600=1800, 1000=4500, filter 0, limits 0 to 10000 (`setup.ini:85-131`, `ctrl_susp_lf.ini:1-7`).
- v0.13.0: the same setup items (range now -10000 to 10000) driven by `ctrl_susp_height_xx.ini`: input `SCRIPT_23` to `SCRIPT_26`, a 1:1 table, filter 0.2, limits ±10000 (`setup.ini:85-131`, `ctrl_susp_height_lf.ini:1-7`). The script fills those inputs from the same table: `script_activesusp.lua:49, 59-62`.
- The speed table is number-for-number the same. At 360 km/h it gives 700, at 720 km/h 2610, at 970 km/h 4297.5 (my interpolation).
- Changelog "Drive suspension height control system from Lua instead of controller INIs": matches.
- Changelog "Changed suspension height control system from springrate stiffening to spring perch displacement": **not visible tag to tag in the base data.** Both tags drive the item named `SPRING_PRELOAD_xx_C0` with the same table. What that item moves inside the game (a preload force or a perch position), and its unit, I could not determine from the source. Coilover lines are unchanged apart from dampers moving to lookup tables (`suspensions.ini:57-76`). The effect on ride height at speed has to be measured.
- The PID controllers in `script_activesusp.lua` (height, anti-warp, camber) are built but their outputs are commented out (`:59-62, :68-71`). Camber inputs 27 to 30 are set to 0. Only the speed table is live.
- `script_activesusp.lua` is loaded only for cars without `traditionalSteering` (`script.lua:36-39`).
- New setup items for spring rates, dampers, bumpstops exist in `setup.ini` (v0.13.0). Those are data, not Lua; I did not read them in depth.

### "Removed forced awakened physics"

- v0.12.0: `ac.awakeCarPhysics()` every tick, `script.lua:158`.
- v0.13.0: not in `script.lua`. One call remains at `script_opponent.lua:464`, which runs only for AI-controlled cars.
- Matches for the player car. A player car at rest can now go to sleep in the physics engine. Whether a sleeping car on a banked or inverted surface behaves differently was not determined; it would need a test in the game.

### "Removed brake auto hold mechanism"

- v0.12.0: below 10 km/h with gas under 0.05, 200 N·m of brake on wheels 2 and 3 (the rears), `script.lua:56-66, 160`, values in `car_config.lua:7-10`.
- v0.13.0: the function and the call are gone. Leftover `brakeAutoHold` tables remain in five per-car `car_config.lua` files (typer, uniron, s125, fumee, talon) and nothing reads them.
- Matches. A stopped car on a slope is no longer held by the script.

### Reset-to-pits steering fade

- New in all three steering controllers: `resetFade` goes 0 to 1 over one second after a reset, passed through `math.smootherstep`, and multiplies the steering command to each wheel. `script_wheelsteerctrlr.lua:68, 272-273, 335`, `script_wheelsteerctrlr_v2.lua:56, 174-175, 213`, `script_wheelsteerctrlr_active.lua:141, 599-600, 685` (v0.13.0), added by commit 78d61a3 (2026-09-24).
- Matches the changelog. For one second after any `script.reset()` the wheels are held near straight.
- v0.12.0 registered the reset with `ac.onCarJumped(0, script.reset)` (`script.lua:152`). v0.13.0 has no such line; it defines `script.reset` (`script.lua:151`) and calls it once at load (`:209`). Whether the game calls `script.reset` by itself on a teleport was not determined from the source.

### Soft endstops

- Changelog "Added soft endstops mode to physics module". The commit (c7f5b38, 2026-02-07) changes only `Source/base/extension/physics_object.lua`. That is the graphics-side copy.
- `Source/base/data/script_physics.lua`, the one the car physics uses, is the same at both tags apart from blank lines and line wrapping. Its endstop is still the hard one (`:90-102`, v0.13.0).
- So this line does not change any force on the car.

## 6. Anything else that changes how the car meets a road

- **Crests and drops.** Suction now lasts until the ray reads 2.0 m, not 0.9 m (`script.lua:490` v0.13.0 against `:378` v0.12.0). A car that goes light over a crest keeps part of its downforce through another 1.1 m of separation: at a reading of 1.0 m the old code gave 0, the new gives 0.67 of 150·v. The car is pulled back to the road harder and for longer than before.
- **Where the road is sensed.** The ray moved from 1 m ahead of the body origin to the body origin. On a sharp crest or the lip of a jump the old ray lost the road about 1 m earlier than the new one will. On a concave entry (loop start, bank start) the old ray saw the rising road sooner.
- **Gaps and edges.** A ray miss still means zero downforce. With a 2.0 m ray the car finds a surface across a wider vertical gap. The ray is cast along the car's own down, so a car rolled or pitched away from the surface can still miss it.
- **Loops and compressions.** The stalling law (section 1) removes downforce and then pushes the body away when the floor is within 0.4 m of the ray origin. It acts on distance only. Whether it engages in a loop depends on how far the body sinks under load there, which the source does not say.
- **Wall riding.** The force follows the car's own axes at both tags; no change in kind. The changes in size are the coefficient, the ray reading and the stalling law.
- **Landings.** No landing-specific code at either tag. Three things differ on the way down: jet throttle halved while no wheel has load; roll couple available; suction returns from 2.0 m out instead of 0.9 m. With stalling, a hard landing that drives the body down also cuts downforce and can add lift at the bottom of the stroke.
- **Stopped on a slope.** No auto hold, and the car may sleep (section 5).
- **AI-controlled cars are a different model.** For `car.isAIControlled` the script runs `script_opponent.lua` instead of player controls, jacks and the steering controller (`script.lua:217-241`), makes the tyres forceless and zeroes brake torque (`script_opponent.lua:476` and the line after it), and applies its own forces with the downforce passed in (`script.lua:522-524`). Changelog "Experimental CPU opponent control/physics model" matches. An AI driver that works through the game's AI flag is driving this model, not the player physics described above. I did not read `script_opponent.lua` in full; that belongs to another reader.
- **Steering controllers.** Three models are now selectable (`script.lua:21-34`, `steer_ctrlr_models.lut`). They decide wheel angles, which is how the car meets the road sideways, but they are not in my part.
- **Telemetry (new).** `script_telemetry.lua` publishes thrust, drift angle, synthetic downforce, corner pedal and jack state per car (`:4-29`). `systemTotalThrust` is jet thrust (cut values) × cos(thrust angle) plus the summed wheel long force (`script.lua:193-206, 538`).

## Changelog lines I touched, and whether the code agrees

| Changelog line (v0.13.0, Physics Code) | Verdict |
|---|---|
| Increased turbojet regular thrust multiplier from 1.5x to 3x | Matches (base). Mach 6 is 3.15. |
| Increased turbojet afterburner thrust from 2.5kN to 6kN | Matches for the peak. Straight-line value is 3.6 kN. |
| Cut turbojet thrust when not drifting by up to 40% | Partly. Afterburner and reported thrust: yes. Core force on the car: no, about 2% (inferred). No angle thresholds; a cosine. |
| Cut turbojet main throttle when in the air | Matches. Factor 0.5, on zero total wheel load. Afterburner button bypasses it. Player twin-jet cars are not cut. |
| Balance adjustments to turbojet heat (three sub-lines) | Match. |
| Rebalance car-specific thrust multipliers | Matches; table in section 2. |
| Decreased base synthetic downforce coefficient from 200 to 150 | Matches. Also removes the 160 exception for Mach 4 and Uniron. Effective downforce on the road may not have gone down (ray change; needs measuring). |
| Removed synthetic downforce dropoff with increasing drift angle | True of v0.13.0, but it was already off in the v0.12.0 code. No change tag to tag. |
| Add "stalling" effect ... under high vertical G load | The code has no g term. It is a ride-height law that also reverses the force below 0.4 m. |
| Add roll control on steering axis while in the air | Matches, with the note that it scales with ray distance, not with wheel load. |
| Fully deactivate turbojet in pits/menu | Matches for the corner-pedal path (`script.lua:260`). |
| Changed suspension height control from springrate stiffening to spring perch displacement | Not visible in the base data tag to tag. Same setup item, same table. |
| Drive suspension height control system from Lua | Matches. |
| Add setup option for disabling turbojet throttle-up on corner pedal / afterburner level | Match (`script.lua:45-46, 263-265, 277`). |
| Removed forced awakened physics | Matches for the player car. Still called for AI cars. |
| Removed brake auto hold mechanism | Matches. |
| Jump jacks: fixed some math errors | Matches in substance; the force law is different, not just corrected. |
| Jump jacks: expose spring and friction settings | Exposed as code parameters only. Nothing sets them. |
| Jump jacks: added debug drawing support | Matches (`script_jumpjack.lua:8-34, 203-285`), debug car only. |
| Fade in reset steering angle command | Matches. One second, smootherstep. |
| Added soft endstops mode to physics module | Only in the graphics-side copy. The car-physics module is unchanged. |
| Add v2 PID module | Present (`pid_v2.lua`). Not compared line by line. |

## What has to be measured in the game

1. The ray reading at normal ride height, at rest and at speed, for the Mach 6. It sets the real downforce (suction factor), whether the roll couple is live on the road, and how much sink it takes to reach the stalling zone.
2. Real downforce at 100, 200 and 269 m/s on flat road, from the `syntheticDownforce` telemetry field.
3. Body sink at the bottom of a loop or compression at speed, to see whether the stalling zone (reading below 0.5 m) is reached, and whether the lift zone (below 0.4 m) is.
4. Jet core force straight against drifting, from acceleration, since the published `turbineCoreThrust` is the cut value and not the applied force.
5. Jump height from a full 2 s charge and from a short tap.
6. Ride height against speed with the new height control, since the meaning of the `SPRING_PRELOAD` item could not be read from the source.
7. Whether a stopped player car on a bank or upside down now slides or sleeps.
