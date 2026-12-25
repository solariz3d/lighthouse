# 13. The numbers, done again from the files

Second look, 2026-12-25. One reader, the sums only.

- Every sum on the main page (`research/t180_v013_against_the_builder_2026-12-25.md`) and in pages 01, 02 and 03 was done again from the files, with my own script. I did not use the earlier readers' arithmetic.
- The script is not in this repository: it works the cars' own jet script over again, and car code stays out. It is kept on the private side as `13_sums.mjs`. It needs Node only and takes the two source folders as arguments. It reads text and runs nothing from the mod.
- Nothing was started. No game, no builder test, no build.
- Mod files are named from the repo root with the tag in brackets. Builder files are named from the builder's root (commit 29eb311e).
- "ASSUMED" marks a thing the files do not give. "Estimate" is said each time a number is one.

## What did not reproduce

Short list first. The detail is in the numbered parts.

| Main page figure | Mine | Part |
|---|---|---|
| Top speed on v0.13.0 "around 1,100 to 1,280 km/h" | 1,021 km/h uncalibrated; 1,147 to 1,226 km/h after calibrating to 970. Nothing of mine lands at 1,280. All of it is an estimate, and the method misses the measured 970 by 19% before calibration | 5 |
| "a tap gave almost the full kick" (old jacks) | True of the force: 99.6% of the full input after a 0.05 s tap. Not true of how long it fires: 0.0025 s against 0.1 s. So force times time was already in proportion to the hold on the old law. On the new law it goes with the hold squared | 8 |
| "up to about two dozen ray casts a step" | 25 | 9 |

Everything else on the main page that is a sum reproduced: 150.1 and 200.1 km/h; 709 and 1,260 m; 992 and 1,266 m; 6.46 and 4.85 g; 612 to 600 km/h in sixth; 45% and 21% less push at 460 km/h; about 10% less cornering force; about 82 and about 126 N per m/s; 35% and 77% of the corner pedal; the jet "about doubled" (core force +99%, core plus burner +76% at 970 km/h).

Three things the earlier pages do not say, found on the way:

1. **The old jet cannot hold full thrust.** With the burner button held, the v0.12.0 jet overheats after about 13 s at any speed and settles at less than half its fresh thrust, with the burner off. The v0.13.0 jet at 970 km/h never derates. Part 5.
2. **The builder's acceleration table does not fit the v0.12.0 files above sixth gear.** It holds 14.75 m/s² at 650 km/h and 11.50 at 750 (12.5 and 9.8 kN on 850 kg). The files give at most 5.8 to 5.9 kN of push there, before any resistance. Part 5.
3. **Rolling resistance decides the top speed, and its rule is not in the files.** At 970 km/h it is between 0 and 19 kN depending on the rule, against 6 kN of old thrust. Part 5.

## 1. Downforce

Force = coefficient × speed. g = force / (850 × 9.81).

- Mass 850: `Source/base/data/car.ini:14` (both tags).
- 200: `Source/base/data/script.lua:379 (v0.12.0)`. 150: `Source/base/data/script.lua:497 (v0.13.0)`.
- 9.81: `src/validate/limits.js:6`.
- These are with the ride-height factors at 1. Part 3 has the factors.

| Speed | m/s | N at 200 | g at 200 | N at 150 | g at 150 |
|---|---|---|---|---|---|
| 100 m/s | 100.00 | 20,000 | 2.40 | 15,000 | 1.80 |
| 200 m/s | 200.00 | 40,000 | 4.80 | 30,000 | 3.60 |
| 460 km/h | 127.78 | 25,556 | 3.06 | 19,167 | 2.30 |
| 970 km/h | 269.44 | 53,889 | 6.46 | 40,417 | 4.85 |

One sum shown: 970 / 3.6 = 269.44 m/s; × 200 = 53,889 N; / 850 / 9.81 = 6.46 g.

## 2. The builder's own formulas

The builder's code, as written:

- `src/validate/index.js:330`: `dfPerMps = nPerMps / massKg`. Call it d. 200/850 = 0.2353. 150/850 = 0.1765.
- `src/validate/index.js:351`: the car holds where `kn·v² + d·v + g·(n·ŷ) ≥ 0`. On a ceiling n·ŷ = −1.
- `:360`, no curve: `vHold = −gy / dfPerMps`, so v = g / d.
- `:361`, curving away: `disc = d² + 4·kn·(−gy)` with kn negative; it holds only if disc ≥ 0. So the tightest radius is R = 4g / d².
- `:369-373, :381`, a crest on an upright road: `fHold_g = fN_g + d·v/G`, red when below 0. With fN = (g − v²/R)/g that is R ≥ v² / (g + d·v).
- Top speed 970: `src/validate/limits.js:75`. 200 and 850: `src/validate/limits.js:49`.

| Case | at 200 | at 150 | Main page |
|---|---|---|---|
| A flat ceiling holds above | 150.09 km/h | 200.12 km/h | 150.1, 200.1: reproduced |
| Tightest inverted radius curving away | 708.8 m | 1,260.0 m | 709, 1,260: reproduced |
| Tightest crest at 970 km/h | 991.7 m | 1,265.7 m | 992, 1,266: reproduced |
| Tightest crest at 460 km/h | 409.5 m | 504.6 m | not on the page |
| Downforce at 970 km/h | 6.463 g | 4.847 g | 6.46, 4.85: reproduced |

- Sums shown once: 9.81 / 0.2353 = 41.69 m/s = 150.09 km/h. 4 × 9.81 / 0.2353² = 708.8 m. 269.44² / (9.81 + 0.2353 × 269.44) = 72,600 / 73.21 = 991.7 m.
- A 991.7 m crest holds at 150 up to v = R(d + √(d² + 4g/R))/2 = 219.4 m/s = **789.7 km/h**. Page 03 says "about 790". Reproduced.
- The checker credits 0.0588 m/s² too much per m/s: 1.62 g at 970 km/h, 0.77 g at 460. Page 03's figures. Reproduced.
- Page 03's loop figures (curving toward the car, `:359`): R 50 m 61.3 → 65.4 km/h; 100 m 78.1 → 85.4; 200 m 95.9 → 108.1; 500 m 117.5 → 139.2. Reproduced.
- One thing to know about the 709 and 1,260 m limits: at the limit the single holding speed is 300 km/h at 200 and 400 km/h at 150. Both are under 970, so the top-speed test in `:361` does not change them.

## 3. The law near the road

- Old, `Source/base/data/script.lua:377-378 (v0.12.0)`: ray 1.0 m long; fraction = clamp(remap(h, 0.5, 0.9, 1, 0), 0, 1); a miss gives 0.
- New, `Source/base/data/script.lua:487, 490, 493 (v0.13.0)`: ray 2.0 m long; fraction = clamp(remap(h, 0.5, 2.0, 1, 0), 0, 1) × clamp(remap(h, 0.4, 0.5, 0, 1), −1, 1).
- Working coefficient = 200 × old fraction, 150 × new fraction.
- A reading over 1.0 m is a miss on the old ray, so 0.

| Ray reading m | Old fraction | New fraction | Old N per m/s | New N per m/s |
|---|---|---|---|---|
| 0.30 | 1 | −1 | 200 | −150 |
| 0.35 | 1 | −0.5 | 200 | −75 |
| 0.40 | 1 | 0 | 200 | 0 |
| 0.45 | 1 | 0.5 | 200 | 75 |
| 0.50 | 1 | 1 | 200 | 150 |
| 0.60 | 0.75 | 0.9333 | 150 | 140 |
| 0.735 | 0.4125 | 0.8433 | 82.5 | 126.5 |
| 0.90 | 0 | 0.7333 | 0 | 110 |
| 1.2 | 0 | 0.5333 | 0 | 80 |
| 1.6 | 0 | 0.2667 | 0 | 40 |
| 2.0 | 0 | 0 | 0 | 0 |

- Negative means the force pushes the car off the road. For AI cars it stops at 0 (`script.lua:494 (v0.13.0)`).
- The two are equal where 200(0.9 − h)/0.4 = 150(2 − h)/1.5, which is h = **0.625 m**. Above 0.625 m the new car gets more than the old. Below it the new car gets less, at every reading.
- The main page's "from about 82 to about 126" at 0.735 m: reproduced (82.5, 126.5). Which reading is real is still not in the files.

## 4. Gearing, Mach 6

Speed at the limiter = limiter / (gear × final) × 2π × radius / 60 × 3.6.

- Ratios 2.857, 2.000, 1.538, 1.250, 1.053, 0.870: `Source/ohyeah2389_t180_mach6/data/drivetrain.ini:13-18` (both tags).
- Final 2.571: `Source/ohyeah2389_t180_mach6/data/drivetrain.ini:20 (v0.12.0)`. Final 2.625: same line `(v0.13.0)`.
- Limiter 9200: `Source/ohyeah2389_t180_mach6/data/engine.addon.ini:3` (both tags).
- Driven tyre radius 0.395: `Source/base/data/tyres.ini:69` rear, `:20` front (both tags). The car is AWD (`drivetrain.ini:6`); both radii are the same.
- ASSUMED: no tyre growth, no slip.

| Gear | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Old, km/h | 186.5 | 266.4 | 346.5 | 426.3 | 506.0 | 612.5 |
| New, km/h | 182.7 | 260.9 | 339.3 | 417.5 | 495.6 | 599.9 |

Sum shown once: 9200 / (0.870 × 2.625) = 4,028.5 wheel rpm; × 2π × 0.395 / 60 = 166.6 m/s = 599.9 km/h.

"Sixth gear 612 to 600 km/h": **reproduced.**

## 5. Top speed, as a force balance (AN ESTIMATE, every number in this part)

The short of it: the method does not give 970 for the old car. It gives 789 km/h with a fresh jet and 612 km/h once the jet has heated. So the absolute numbers for the new car are not to be trusted. The direction is: in every way I took the unknowns, the new car with the button held comes out faster than the old one.

### Thrust

The jet's law, re-coded step by step at 333 Hz (`script.lua:211 (v0.13.0)`), car straight, speed held fixed:

- Core force = shaft speed × multiplier × throttle × speed factor. `Source/base/data/script_turbojet.lua:101-102 (v0.12.0)`, `:137-140 (v0.13.0)`.
- Multiplier 1.5: `Source/ohyeah2389_t180_mach6/data/car_config.lua:25 (v0.12.0)`. 3.15: `:19 (v0.13.0)`.
- Speed factor = 1 + level × (km/h / 1225)^0.75 below 1225 km/h; (1 + level) × 0.7 above. `script_turbojet.lua:87-98 (v0.12.0)`, `:114-125 (v0.13.0)`. Level 0.3: `car_config.lua:29 (v0.12.0)`. 0.2: `:23 (v0.13.0)`.
- Shaft: drive = thrust × (1 − ω/2000)^1.2, friction = coefficient × ω, inertia from the config. `script_turbojet.lua:106 (v0.12.0)`, `:144-146 (v0.13.0)`; `Source/base/data/script_physics.lua:38-53`. Friction 0.08 and inertia 0.2: `car_config.lua:19-20 (v0.12.0)`. 0.07 and 0.18: `:14-15 (v0.13.0)`.
- Straight-line cut 0.6 (new only): on the burner and on the value that drives the shaft and the boost, not on the core force put into the car. `script_turbojet.lua:131-141, 151 (v0.13.0)`.
- Burner: 2,500 N, `script_turbojet.lua:109 (v0.12.0)`. 6,000 × 0.6 = 3,600 N straight, `:149-151 (v0.13.0)`.
- Button held: target throttle 1, burner on only while the throttle is above 0.9. `Source/base/data/script.lua:178-184 (v0.12.0)`, `:269-275 (v0.13.0)`.
- Gas only, car straight: throttle 0.4, no burner. `script.lua:174-175 (v0.12.0)`, `:262, 266 (v0.13.0)`.
- Heat: `script_turbojet.lua:79-84, 136-145` with the constants at `:11-30 (v0.12.0)`; `:105-111, 180-189` with `:9-28 (v0.13.0)`. The derate is 1 − clamp(0.01 × (core − 1800), 0, 1) on the throttle and 1 − clamp(0.04 × (frame − 1000), 0, 1) on the burner. The order of the arguments makes the error "temperature minus limit": `Source/base/data/script_pid.lua:30 (v0.12.0)`, `Source/base/data/pid_v2.lua:70-71 (v0.13.0)`.
- ASSUMED: the throttle lag is the one in the mod's own tool, `thrust_chart.py:72-75 (v0.13.0)`. It does not change a steady value.
- ASSUMED: ambient 20 °C, as `thrust_chart.py:20`.

"Fresh" is the jet with both temperatures held at ambient. "Steady" is after 600 s at that speed. Core + burner, newtons, button held:

| km/h | Old fresh | Old steady | Old, s to first derate | New fresh | New steady | New, s to first derate |
|---|---|---|---|---|---|---|
| 0 | 2,739 + 2,500 | 1,726 + 0 | 9.8 | 5,896 + 3,600 | 3,701 + 0 | 13.5 |
| 360 | 3,093 + 2,500 | 2,167 + 0 | 12.1 | 6,394 + 3,600 | 5,703 + 668 | 21.7 |
| 460 | 3,165 + 2,500 | 2,300 + 0 | 12.2 | 6,494 + 3,600 | 5,811 + 1,812 | 27.2 |
| 720 | 3,335 + 2,500 | 2,517 + 0 | 12.6 | 6,733 + 3,600 | 6,543 + 3,600 | 92.8 |
| 970 | 3,485 + 2,500 | 2,725 + 0 | 13.1 | 6,943 + 3,600 | 6,943 + 3,600 | never |
| 1,220 | 3,625 + 2,500 | 2,932 + 0 | 13.8 | 7,140 + 3,600 | 7,140 + 3,600 | never |
| 1,230 | 2,473 + 2,500 | 2,211 + 1,699 | 35.2 | 4,899 + 3,600 | 4,899 + 3,600 | never |

- The fresh column agrees with page 01's table to the newton (2,739, 3,093, 3,335, 3,485; 5,896, 6,394, 6,733, 6,943).
- **The steady column is new.** Pages 01 and 02 left heat out. On the old car at 970 km/h the core heats at 3,485 × 0.0625 + 2,500 × 0.02 = 268 a second and cools at 970 × 0.05 + 1,873 × 0.05 = 142. It passes 1,800 K after 13 s. The throttle is then cut to 0.795, which is under 0.9, so the burner goes out. It settles at 2,725 N.
- With the corner pedal instead of the button the old burner stays on (`script.lua:186 (v0.12.0)` has no 0.9 test): 1,691 + 2,500 = 4,191 N steady at 970 km/h.
- On the new car at 970 km/h heating is 6,943 × 0.03 + 3,600 × 0.01 = 244 and cooling is 970 × 0.15 + 1,887 × 0.05 = 240. The core settles near 513 K. No derate. At 460 km/h it does derate, after 27 s.
- So the old jet gave its full thrust for about 13 s at a time. The new one gives it without end from somewhere between 720 and 970 km/h up.

### Resistance

- Aero drag = ½ρv² × Σ(chord × span × CD gain × CD at the wing's angle). BODY: 1.0 × 2.0, gain 0.6, angle 0, CD 0.00700 (`Source/base/data/aero.ini:6-7, 14-15`; `Source/base/data/wing_body_AOA_CD.lut:33`). REAR_LATERAL: 1.0 × 1.0, gain 1.0, angle 6, CD 0.014 by straight line between 5 and 20 degrees (`aero.ini:28-29, 36-37`; `Source/base/data/wing_fin_AOA_CD.lut:5-6`). Drag area 0.0084 + 0.014 = 0.0224 m². Same at both tags.
- Wing downforce = ½ρv² × Σ(area × CL gain × CL). BODY CL 0.6790 (`Source/base/data/wing_body_AOA_CL.lut:33`, gain `aero.ini:11`). REAR_LATERAL CL 0.078 at 6 degrees (`Source/base/data/wing_fin_AOA_CL.lut:4-5`, gain `aero.ini:33`). Lift area 1.436 m². No ride-height table (`aero.ini:10, 13` are empty).
- Tyre load = weight + scripted downforce + wing downforce.
- Rolling resistance: `ROLLING_RESISTANCE_0=12` both ends; `ROLLING_RESISTANCE_1=0.00078` front, `0.00055` rear (`Source/base/data/tyres.ini:28-29, 77-78`).
- Engine braking in sixth past the limiter, when the clutch is not pressed: `COAST_REF` 100 Nm at 7,000 rpm, idle 1,500 (`Source/ohyeah2389_t180_mach6/data/engine.addon.ini:4, 7-8`).

What I could not find, and what I took:

| Not in the files | ASSUMED | How much it matters |
|---|---|---|
| Air density | 1.225 kg/m³ (the mod's `thrust_chart.py:19` uses it too) | little |
| The car's pitch at speed | 0 degrees, so each wing sits at its own angle | BODY lift changes 15% per degree |
| How the game turns RR0 and RR1 into a force | "force rule": newtons = load in kN × (RR0 + RR1 × v²), v in m/s. The other reading, "torque rule", takes the same number as a torque at the wheel, so divides by the 0.395 m radius. I looked for the game's rule on the web and did not find it | decides the answer |
| Front and rear share of the load | half and half | little |
| Tyre pressure term | tyre at its ideal pressure (`tyres.ini:39, 41`) | up to +26% on rolling resistance when cold |
| The game's coast rule | torque = 100 × (rpm − 1500) / (7000 − 1500) | 1.3 kN at 970 km/h |
| What the ray reads | full scripted downforce; one column below uses the 0.735 m reading | 30 kN of load on the old car |
| How the 970 was driven | not recorded in the builder: button, corner pedal, for how long | decides which thrust row applies |
| Traction limit, driveline loss | none | only below about 300 km/h |

At 970 km/h, full scripted downforce:

| | v0.12.0 | v0.13.0 |
|---|---|---|
| Weight | 8,339 N | 8,339 N |
| Scripted downforce | 53,889 N | 40,417 N |
| Wing downforce | 63,856 N | 63,856 N |
| Tyre load | 126,083 N | 112,611 N |
| Aero drag | 996 N | 996 N |
| Rolling resistance, force rule | 7,600 N | 6,788 N |
| Rolling resistance, torque rule | 19,241 N | 17,185 N |
| Engine braking in sixth | 1,346 N at 14,570 rpm | 1,406 N at 14,876 rpm |

Page 02 has the load at 122.6 and 109.1 kN. It left out the small rear wing (3.5 kN). Its drag of 996 N reproduced.

### Where they cross

The speed, going up from 300 km/h, where push first fails to beat resistance. Below sixth gear's limit the wheels push (best gear, torque × (1 + boost) × gear × final / radius). Above it they brake unless the corner pedal is down. All km/h. All estimates.

| Case | Fresh jet, force rule | Steady heat, force rule | Fresh, force rule, ray reads 0.735 m | Fresh, torque rule | Fresh, no rolling resistance |
|---|---|---|---|---|---|
| (a) v0.12.0, button held | 789 | 612 | 863 | 612 | 1,588 |
| (b) v0.13.0, button held | 1,021 | 1,021 | 1,038 | 770 | over 2,000 |
| (c) v0.13.0, gas only | 599 | 599 | 599 | 599 | 1,024 |
| v0.13.0, corner pedal full | 1,075 | 1,075 | 1,093 | 801 | over 2,000 |
| v0.12.0, corner pedal full | 850 | 734 | 933 | 612 | over 2,000 |
| v0.12.0, gas only | 612 | 612 | 612 | 612 | 612 |

- 612 and 599 mean the car sits on the sixth-gear limiter: the jet alone cannot carry it past.
- The corner pedal is the clutch, so it takes the engine's braking away and the car goes a little faster than on the button.

### Against the measured 970

- **(a) misses.** The best plain reading gives 789 km/h: 181 km/h short, 19%. With the jet heated it gives 612: 358 short. With the torque rule it gives 612. With no rolling resistance at all it overshoots to 1,588.
- So rolling resistance is the unknown that decides it, and the method cannot say what it is.
- To make (a) come out at 970, rolling resistance has to be multiplied by the figure in the second column. Then (b) and (c) with the same multiplier:

| How (a) is taken | Multiplier on rolling resistance | (b) button | (c) gas only | v0.13.0 corner pedal |
|---|---|---|---|---|
| Button, fresh jet | 0.479 | 1,225 | 665 | 1,226 |
| Corner pedal, fresh jet | 0.656 | 1,147 | 615 | 1,215 |
| Corner pedal, steady heat | 0.420 | 1,225 | 685 | 1,269 |
| Button, fresh jet, ray reads 0.735 m | 0.640 | 1,171 | 630 | 1,225 |
| Button, steady heat | 0.050 | 1,762 | 933 | over 2,000 |

- 1,225 and 1,226 are the step in the jet's law at 1225 km/h, where the core force falls by 30%. The car stops there.
- The last row needs rolling resistance cut to a twentieth. I do not believe it. It is shown so the heat question is not hidden: if the 970 was driven on a jet that had settled, nothing here holds.

**My result.**

- (a) v0.12.0, button held: **789 km/h** uncalibrated (fresh jet). Measured: 970.
- (b) v0.13.0, button held: **1,021 km/h** uncalibrated; **1,147 to 1,225** calibrated. Up in every column.
- (c) v0.13.0, gas only: **599 km/h** uncalibrated, the sixth-gear limiter; **615 to 685** calibrated. The old car on gas only gives 612 by the same method, so like for like this is about level, a little down.
- Trust: a method that misses its one known point by 19%, and by more with heat in, gives direction and not size. "Faster with the burner than the old car, and probably stopped by the 1225 km/h step" is as far as the files go. The main page's lower end (1,100) is inside my calibrated range. Its upper end (1,280) is not reproduced: nothing of mine lands between 1,226 and the unbelievable row.
- Page 02's table (1,280, 1,230, 1,195; 1,225, 1,130, 1,090) comes from scaling 970 by a power law, not from a balance. I could not reproduce those figures and did not try to copy the method.

### The builder's own table does not fit the files above sixth gear

`src/validate/limits.js:82` holds the measured acceleration. Against the old car's push by this model (button held, fresh jet):

| km/h | Builder m/s² | Builder, N on 850 kg | Model push N | Model resistance N |
|---|---|---|---|---|
| 450 | 20.07 | 17,060 | 21,677 | 1,269 |
| 550 | 17.73 | 15,071 | 18,861 | 1,956 |
| 650 | 14.75 | 12,538 | 5,791 | 3,761 |
| 750 | 11.50 | 9,775 | 5,854 | 5,204 |

- Up to 550 km/h the two agree within reason. At 650 and 750 the measured car has about twice the push the v0.12.0 files can give, because sixth gear ends at 612.5 km/h and only the jet is left.
- I do not know why. Three things would do it, none checked: downhill stretches inside the 95th percentile the table was built from; a taller final drive chosen in the setup (`Source/ohyeah2389_t180_mach6/data/final.rto:13` offers 2.000, which would put sixth at 787 km/h); or the driven car not being the v0.12.0 source (page 03 notes the builder read its ray numbers from an `_active` build that the mod does not ship).
- It matters here because the 970 came from the same driving. If the driven car was not the files' car, calibrating to 970 calibrates to the wrong thing.

## 6. Push at 460 km/h

Fresh jet, car straight, best gear under the limiter. Wheel force = torque × (1 + boost) × gear × final / radius.

- Torque: `Source/ohyeah2389_t180_mach6/data/power.lut:8-9 (v0.12.0)` at 8,363 rpm; `:11-12 (v0.13.0)` at 8,539 rpm. Fifth gear both.
- Boost from the jet: remap(thrust × 0.00001 + ω × 0.001, 0, 2, 1, 2) old, `Source/base/data/script_turbojet.lua:124-128 (v0.12.0)`; (…, 0.5, 1.5) new, `:168-172 (v0.13.0)`. Factors: `car_config.lua:26-27 (v0.12.0)`, `:20-21 (v0.13.0)`.
- The boost rule T × (1 + boost): `Source/base/data/engine.ini:33`.
- ASSUMED: the tyres can carry it; no driveline loss.

| | Jet core N | Burner N | Boost | Wheels N | Total N |
|---|---|---|---|---|---|
| Old, no burner | 1,144 | 0 | 1.839 | 15,196 | 16,339 |
| New, no burner | 2,410 | 0 | 1.380 | 6,540 | 8,950 |
| Old, burner | 3,165 | 2,500 | 1.938 | 15,726 | 21,392 |
| New, burner | 6,494 | 3,600 | 1.460 | 6,761 | 16,855 |

- Without the burner: **−45.2%**. With it: **−21.2%**. "About 45% less without the burner and about 21% less with it": **reproduced.** Page 02's four totals (16,300, 8,950, 21,400, 16,900) reproduced.
- Net of this model's resistance at 460 km/h (1,327 N old, 1,181 N new, an estimate): −48.3% and −21.9%.
- This is the fresh jet. Held for more than 12 s the old jet falls to 2,300 N with no burner; held for more than 27 s the new one falls to 5,811 + 1,812 N (part 5).
- Cornering: tyre load at 460 km/h 48,255 → 41,866 N (−13.2%); the most side force from four equally loaded tyres on `Source/base/data/tire_lat_curve.lut` 70,173 → 62,972 N (**−10.3%**, an estimate). The main page's "about 10% less cornering force": reproduced.
- Corner pedal: the burner came in when (pedal)^0.1 > 0.9, which is 0.9^10 = 34.9% (`script.lua:173, 186 (v0.12.0)`). Now (pedal)^0.2 > 0.95, which is 0.95^5 = 77.4% (`script.lua:261, 277 (v0.13.0)`). "About 35%" and "about 77%": reproduced.

## 7. The jump sums

`src/validate/jumps.js:24-30`: v = √(g_eff × 9.81 × D² / (2 × cos²θ × (D × tanθ − Δh))). Fall range 3.2 and 6.3 g: `src/validate/limits.js:37`.

- Level 40 m gap, 5 degree lip: D tanθ = 3.4995 m; cos²θ = 0.99240. At 3.2 g: √(3.2 × 9.81 × 1600 / (2 × 0.99240 × 3.4995)) = 85.04 m/s = **306.1 km/h**. At 6.3 g: **429.5 km/h**. Page 03 says 306 and 430. Reproduced.
- 81 m gap, 14 m drop, flat lip: 308.8 and 433.2 km/h. Page 03 says 309 and 433. Reproduced.
- Reach bound at 100 m (`limits.js:52, 99-101`): 100 × tan 10° + ½ × 6.5 × 9.81 × (100 / 104.17)² = 47.0 m. Reproduced.
- Hotlap run-up (`src/markers/layout.js:67-72`, table at `limits.js:82`): 352 m to 460 km/h, 2,511 m to 970 km/h. Reproduced. The 2,511 m rests on holding 11.50 m/s² from 750 to 970 km/h, which the code does and nothing measured.

## 8. The jack

The button charges while held and fires on release.

- Charge = hold / 2 s, at most 1: `Source/base/data/script_jumpjack.lua:82 (v0.12.0)`, `:39, 124 (v0.13.0)`.
- Input to the rod at release: 60,000 × charge^0.001, `:110 (v0.12.0)`. 60,000 × charge, `:288 (v0.13.0)`.
- The charge drains at 10 a second after release and the firing stops at zero, so it fires for charge / 10 s: `:158-161 (v0.12.0)`, `:40, 293-296 (v0.13.0)`.
- The rod's step multiplies its input by the rod's mass and divides by it again (`Source/base/data/script_physics.lua:65, 75`), so the "60,000" acts as an acceleration of the rod. It is not newtons on the car.

| Hold s | Charge | Old input | New input | Old, share of full | New, share of full | Fires for s |
|---|---|---|---|---|---|---|
| 0.05 | 0.025 | 59,779 | 1,500 | 99.63% | 2.5% | 0.0025 |
| 0.2 | 0.10 | 59,862 | 6,000 | 99.77% | 10% | 0.010 |
| 0.5 | 0.25 | 59,917 | 15,000 | 99.86% | 25% | 0.025 |
| 1.0 | 0.50 | 59,958 | 30,000 | 99.93% | 50% | 0.050 |
| 2.0 | 1.00 | 60,000 | 60,000 | 100% | 100% | 0.100 |

- "A tap gave almost the full kick": **the force, yes.** 99.6% after 0.05 s.
- **The time, no.** At both tags the firing lasts in proportion to the hold. So input × time went with the hold on the old law (a 0.05 s tap: 2.5% of a full charge's) and goes with the hold squared on the new (0.06%).
- Why the old tap still threw the car (inferred, not simulated): the rod is light. One physics step of old input moves it 59,779 / 333² = 0.54 m; the next step takes it to its 1.2 m stop. One step of new input after the same tap moves it 1,500 / 333² = 0.014 m, against a new 4,000 N/m return spring (`script_jumpjack.lua:80 (v0.13.0)`). So the plain statement is: on the old law any tap shot the rod to full length; on the new law a tap barely moves it. The main page's sentence is right in effect and loose in wording.
- What the car feels is the shoe's law, not the input. Old 40,000 × depth^0.2, `:116 (v0.12.0)`. New 100,000 × depth − 4,000 × closing speed, `:156-160 (v0.13.0)`. Before damping: 15,924 against 1,000 N at 0.01 m; 25,238 against 10,000 at 0.1 m; 34,822 against 50,000 at 0.5 m; 40,000 against 100,000 at 1.0 m. Page 01's table. Reproduced.
- I did not work out a jump height.

## 9. Ray casts per physics step, one AI car, v0.13.0

| Where | Rays | Lines |
|---|---|---|
| The car's own frame: four probes | 4 | `Source/base/data/script_opponent.lua:482` calls `fillFrame` with rays on; `:360`; `:249-255`; the cast is `:203` |
| Preview of the road ahead: 4 frames × 4 probes | 16 | `script_opponent.lua:433-434` |
| Braking scan: 16 frames, rays off | 0 | `script_opponent.lua:421-422` |
| Four tyre rays | 4 | `script_opponent.lua:282, 298-301`, called from `:662` |
| The downforce ray | 1 | `Source/base/data/script.lua:487 (v0.13.0)` |
| Jump jacks: not run for an AI car | 0 | `script.lua:217-229 (v0.13.0)` |
| **Total** | **25** | |

- "Up to about two dozen": 25. Close enough to call reproduced; the exact count is 25.
- It is 25 every step once the session has started, not "up to". Before the start the AI code returns early (`script_opponent.lua:468-473`) and only the downforce ray is cast.
- Each of the 21 frames also reads the AI line five times (`script_opponent.lua:334-344`): 105 line look-ups a step. Those are not ray casts.
- A player's car at v0.13.0 casts 5: four jacks (`script_jumpjack.lua:134`) and the downforce ray. At v0.12.0 it cast 5 too, or 1 while a jack button was held (`script_jumpjack.lua:81-85, 107 (v0.12.0)`).

## Where I was not sure

- The game's rolling-resistance rule. Two readings, a factor of 2.5 apart. Neither gives 970.
- The game's coast rule. It is 1.3 kN at 970 km/h; small beside the other unknown.
- Whether the 970 lap was on the button or the pedal, and whether the jet had heated. The builder does not say.
- Whether a REAR_LATERAL wing section gives vertical force as any `WING_` section does. I took it that it does. It is 3.5 kN of load at 970 km/h and 0.6 kN of drag.
- I did not read `script_turboshaft.lua` or `script_customDrivetrain.lua` for the Mach 6: the car has no turboshaft (`car_config.lua:26-28 (v0.13.0)`) and the custom drivetrain is only built for turboshaft cars (`script.lua:357, 440 (v0.13.0)`).
