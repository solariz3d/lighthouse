# 02 · Car numbers, v0.12.0 against v0.13.0

Reader 2 of 6. The car data files of the T-180 mod (github.com/ohyeah2389/Assetto-T-180), tag `v0.12.0` against tag `v0.13.0`. Numbers, not Lua. Written 2026-12-25.

Nothing here was driven. Every number is read from the mod's text source, or worked out from it with the sum shown. What is worked out is marked **inferred**.

## How to read the citations

- A citation is `path:line (version)`. Paths start at the mod's repo root.
- `B/` is short for `Source/base/data/`. Car folders are written in full once per section, then shortened to the car name.
- Where one line number is given for both versions, the line did not move. `Source/base/data/suspensions.ini` gained one line at the top in v0.13.0 (`DAMPER_LUTS=1`, line 7), so every later line in that file is +1 in v0.13.0.

## How a car's data is built (which file wins)

From `builder.py:529-574` and `builder.py:199-319` (v0.13.0; the merge logic is the same in v0.12.0):

1. Everything in `Source/base/data` is copied into the car.
2. A file of the same name in `Source/<car>/data` replaces the base file whole (`power.lut`, `drivetrain.ini`, `final.rto`, `suspensions.ini`, `car_config.lua`).
3. A file named `x.addon.ini` is merged into `x.ini` key by key. A section holding only `DELETE=1` removes that section.

So a car with no override takes the base value. Most T-180s take mass, tyres, aero, colliders and brakes straight from base.

I tabulated the merged result for every car and both versions with a small script kept outside the mod folder. It reads text only.

## The short answer

| What | Changed? | Where |
|---|---|---|
| Mass | No. 850 kg, every car, both versions | `B/car.ini:14` |
| Collider box | No. 2.0 x 0.5 x 3.0 m, every car, both versions | `B/colliders.ini:7-8` |
| Wheelbase and track | Four cars: Type A, Fumée, Uniron, Mach 4. The other twelve: no | section 1 |
| T-180 tyres (grip, radius, width) | No. `tyres.ini` and every `tire_*.lut` in base are identical | section 3 |
| Protocar tyres | Yes. Load curves rebuilt; Mach 4 tyres smaller | section 3 |
| Engine torque curves | Yes, every piston car. Peak torque in `power.lut` down 19% to 57% | section 2 |
| Final drive | Four cars only: Mach 6, Gigerbon, Hangul, Type E | section 2 |
| Gear ratios | No | section 2 |
| Rev limits | No | section 2 |
| `aero.ini` wings and all aero lookup tables | No | section 5 |
| Brakes | No, except protocar handbrake 2500 to 15500 Nm | section 6 |
| T-180 springs, anti-roll, damping (defaults) | Same values; now adjustable in setup; height control rebuilt | section 4 |
| Jet thrust multiplier in `car_config.lua` | Yes, up on every jet car but Talon (1.5 to about 3) | section 7 |

Two things the changelog does not say, and the files do:

- **The Mach 4 got much smaller too** (wheelbase 3.43 to 2.7605 m, track 1.7/1.82 to 1.3/1.38 m, smaller tyres). The changelog lists only "reworked model" for it (`CHANGELOG.md`, v0.13.0, Car-Specific Changes).
- **"Recalibrate stock final drive across all cars"** (`CHANGELOG.md`, v0.13.0, Physics Config) is four cars in the files, not all.

---

## 1. Mass and size

### Mass

`TOTALMASS=850` at `B/car.ini:14`, v0.12.0 and v0.13.0. No car overrides it in either version. The two new cars take it too.

`ui_car.json` says "775 kg" for every car in both versions (for example `Source/ohyeah2389_t180_mach6/ui/ui_car.json:16`). That is display text. The physics value is 850.

Inertia (`[BASIC] INERTIA`): unchanged for every car. Base `1.5, 0.8, 3.8` at `B/car.ini:15`. Talon `1.4, 0.8, 3.5` (`Source/ohyeah2389_t180_talon/data/car.addon.ini:6`). Uniron `1.9, 0.9, 4.6` (`ma_proto_uniron/data/car.addon.ini:6`). Mach 4 `1.8, 1.1, 4.6` (`ohyeah2389_proto_mach4/data/car.addon.ini:6`).

### Collider box

`[COLLIDER_0] CENTRE=0, 0.2, 0` and `SIZE=2.0, 0.5, 3.0` at `B/colliders.ini:7-8`, both versions, every car, the new cars included. No car has its own `colliders.ini`.

A mesh collider (`collider.kn5`) and the visual model are binary and are not in the text export. **Not found**: I looked in `diff/names_all.txt` for any `.kn5` or "collider" entry and there is none. So the files cannot say whether the collision mesh of the smaller cars shrank. The physics box did not.

### Wheelbase and track, every car

Columns are old then new. "base" means `B/suspensions.ini`: wheelbase line 9 (v0.12.0) / 10 (v0.13.0), front track line 21 / 22, rear track line 82 / 83.

| Car | Wheelbase m | Front track m | Rear track m | Changed | Source of the new value |
|---|---|---|---|---|---|
| Mach 6 | 3.43 → 3.43 | 1.8 → 1.8 | 1.8 → 1.8 | no | base |
| Corsair | 3.43 → 3.43 | 1.8 → 1.8 | 1.8 → 1.8 | no | base |
| Gladiator | 3.43 → 3.43 | 1.8 → 1.8 | 1.8 → 1.8 | no | base |
| Talon | 3.43 → 3.43 | 1.8 → 1.8 | 1.8 → 1.8 | no | base |
| Demo | 3.43 → 3.43 | 1.8 → 1.8 | 1.8 → 1.8 | no | base |
| **Type A** | **3.43 → 3.0377** | **1.8 → 1.6** | **1.8 → 1.6** | **yes** | `Source/ohyeah2389_t180_typea/data/suspensions.addon.ini:3,6,9` (new file in v0.13.0) |
| **Fumée** | **3.43 → 3.0377** | **1.8 → 1.6** | **1.8 → 1.6** | **yes** | `Source/ohyeah2389_t180_fumee/data/suspensions.addon.ini:3,6,9` (new file in v0.13.0) |
| Augury | 3.10 → 3.10 | 1.8 → 1.8 | 2.0 → 2.0 | no | `ma_t180_augury/data/suspensions.addon.ini:3,8` |
| Gigerbon | 2.998 → 2.998 | 1.678 → 1.678 | 1.957 → 1.957 | no | `ma_t180_gigerbon/data/suspensions.addon.ini:3,6,9` |
| Type E | 2.998 → 2.998 | 1.678 → 1.678 | 1.957 → 1.957 | no | `ma_t180_typee/data/suspensions.addon.ini:3,6,9` |
| GRX | 3.09 → 3.09 | 1.535 → 1.535 | 1.535 → 1.535 | no | `ma_t180_grx/data/suspensions.addon.ini:3,6,9` |
| Hangul | 3.14 → 3.14 | 1.48 → 1.48 | 1.66 → 1.66 | no | `ma_t180_hangul/data/suspensions.addon.ini:3,7,10` |
| Krysha (Matryoshka) | 2.934 → 2.934 | 1.41 → 1.41 | 1.41 → 1.41 | no | `ma_t180_krysha/data/suspensions.addon.ini:3,7,10` |
| Type F | 3.052 → 3.052 | 1.518 → 1.518 | 1.518 → 1.518 | no | `ma_t180_typef/data/suspensions.addon.ini:3,6,9` |
| **Uniron** | **3.29 → 3.12** | **1.925 → 1.845** | **1.925 → 1.824** | **yes** | `ma_proto_uniron/data/suspensions.ini:5` both; track `:16,47` (v0.12.0), `:15,45` (v0.13.0) |
| **Mach 4** | **3.43 → 2.7605** | **1.7 → 1.3** | **1.82 → 1.38** | **yes** | `ohyeah2389_proto_mach4/data/suspensions.ini:5` both; track `:16,47` (v0.12.0), `:15,45` (v0.13.0) |
| S-125 (new) | – → 2.856 | – → 1.59 | – → 1.658 | new car | `Source/ohyeah2389_s125/data/suspensions.addon.ini:3,6,9` |
| Type R (new) | – → 2.4574 | – → 1.6 | – → 1.63 | new car | `Source/ma_proto_typer/data/suspensions.ini:5,15,45` |

By how much:

- Type A and Fumée: wheelbase −0.392 m (−11.4%), both tracks −0.20 m (−11.1%).
- Uniron: wheelbase −0.17 m (−5.2%), front track −0.08 m (−4.2%), rear track −0.101 m (−5.2%).
- Mach 4: wheelbase −0.6695 m (−19.5%), front track −0.40 m (−23.5%), rear track −0.44 m (−24.2%).

**The Mach 6 did not change size.** Nor did ten other T-180s. "Slower and smaller" is, in the files, four cars smaller.

### Ride height, tyre radius and width

T-180s (every car that takes base `suspensions.ini` and `tyres.ini`), both versions, unchanged:

- `BASEY=-0.06` front and rear, `B/suspensions.ini:20,81` (v0.12.0) / `:21,82` (v0.13.0).
- Tyre `RADIUS=0.395`, `WIDTH=0.45`, `RIM_RADIUS=0.28`, front `B/tyres.ini:19-21`, rear `B/tyres.ini:68-70`.
- `[RIDE] PICKUP_FRONT_HEIGHT=0.0`, `PICKUP_REAR_HEIGHT=0.0` at `B/car.ini:49-50`; `[RULES] MIN_HEIGHT=-1` at `B/car.ini:53`.

Protocars:

| Car | Value | Old | New | Where |
|---|---|---|---|---|
| Uniron | BASEY front, rear | 0.05, 0.05 | 0.0, 0.0 | `ma_proto_uniron/data/suspensions.ini:15,46` (v0.12.0), `:14,44` (v0.13.0) |
| Uniron | ROD_LENGTH front, rear | 0.06, 0.010 | 0.3, 0.30 | same file `:17,48` (v0.12.0), `:16,46` (v0.13.0) |
| Uniron | tyre radius, width | 0.4, 0.3 | 0.4, 0.3 (same) | `ma_proto_uniron/data/tyres.addon.ini:4-5,22-23` |
| Uniron | GRAPHICS_OFFSET | 0, −0.35, 0.35 | 0, −0.425, 0.35 | `ma_proto_uniron/data/car.addon.ini:5` |
| Mach 4 | ROD_LENGTH front, rear | 0.12, 0.12 | 0.3, 0.30 | `ohyeah2389_proto_mach4/data/suspensions.ini:17,48` (v0.12.0), `:16,46` (v0.13.0) |
| Mach 4 | front tyre radius | 0.4 | 0.342 | `ohyeah2389_proto_mach4/data/tyres.addon.ini:5` |
| Mach 4 | rear tyre radius | 0.4 | 0.3525 | same file `:23` |
| Mach 4 | front tyre width | 0.3 | 0.285 | same file `:4` |
| Mach 4 | rear tyre width | 0.3 | 0.37 | same file `:22` |
| Mach 4 | CG_LOCATION | 0.42 | 0.427 | `ohyeah2389_proto_mach4/data/suspensions.ini:6` |
| Mach 4 | GRAPHICS_OFFSET | 0, −0.375, 0.25 | 0, −0.41, 0.265 | `ohyeah2389_proto_mach4/data/car.addon.ini:5` |
| Type R (new) | tyre radius, width | – | 0.322, 0.3 | `ma_proto_typer/data/tyres.addon.ini:4-5,22-23` |

A static ride height in metres is **not found** in the files. It comes out of springs, rod length and the height controller at run time.

---

## 2. Engine and gearing

### Peak of `power.lut`, every car

`power.lut` is torque in Nm against rpm, before boost. Each car's file is `Source/<car>/data/power.lut`; Type F and Demo take `B/power.lut`.

| Car | Old peak (line) | New peak (line) | Change | Rev limit (unchanged) |
|---|---|---|---|---|
| Mach 6 | 820 Nm @ 7200 (L7) | 432 Nm @ 7200–7600 (L7–8) | −47% | 9200, `ohyeah2389_t180_mach6/data/engine.addon.ini:3` |
| Augury | 800 @ 7200–8000 (L7–8) | 456 @ 8000 (L8) | −43% | 8500, `ma_t180_augury/data/engine.addon.ini:3` |
| Krysha | 800 @ 7200–8000 (L7–8) | 408 @ 7200–8000 (L7–8) | −49% | 8500, `ma_t180_krysha/data/engine.addon.ini:3` |
| Gigerbon | 700 @ 8000 (L8) | 341 @ 8000 (L8) | −51% | 10000, `ma_t180_gigerbon/data/engine.addon.ini:3` |
| Hangul | 700 @ 8000 (L8) | 341 @ 8000 (L8) | −51% | 10000, `ma_t180_hangul/data/engine.addon.ini:3` |
| Type E | 700 @ 8000 (L8) | 341 @ 8000 (L8) | −51% | 10000, `ma_t180_typee/data/engine.addon.ini:3` |
| GRX | 670 @ 9000 (L4) | 313 @ 9000 (L4) | −53% | 12000, `ma_t180_grx/data/engine.addon.ini:3` |
| Type A | 670 @ 9000 (L4) | 285 @ 9000 (L4) | −57% | 12000, `ohyeah2389_t180_typea/data/engine.addon.ini:3` |
| Type F (base lut) | 300 @ 18000 (L4) | 180 @ 10000 (L4) | −40% | 20000, `B/engine.ini:9` |
| Demo (base lut) | 300 @ 18000 (L4) | 180 @ 10000 (L4) | −40% | 20000, `B/engine.ini:9` |
| Gladiator | 360 @ 10500 (L4) | 182 @ 10000 (L4) | −49% | 20000, `B/engine.ini:9` |
| Corsair | 801 @ 5400 (L4) | 560 @ 5400 (L4) | −30% | 6000, `ohyeah2389_t180_corsair/data/engine.addon.ini:3` |
| Mach 4 | 840 @ 6100 (L7) | 465 @ 7200 (L7) | −45% | 9200, `ohyeah2389_proto_mach4/data/engine.addon.ini:3` |
| Uniron | 820 @ 9400 (L7) | 664 @ 9400 (L7) | −19% | 12000, `ma_proto_uniron/data/engine.addon.ini:3` |
| Fumée | file is `0|0` (L1) | same | none | 12000, `ohyeah2389_t180_fumee/data/engine.addon.ini:3` |
| Talon | file is `0|0` (L1) | same | none | 12000, `ohyeah2389_t180_talon/data/engine.addon.ini:2` |
| S-125 (new) | – | 360 @ 5000 (L6) | – | 9000, `ohyeah2389_s125/data/engine.addon.ini:3` |
| Type R (new) | – | 664 @ 9400 (L7), same file content as Uniron | – | 12000, `ma_proto_typer/data/engine.addon.ini:3` |

Fumée is a turboshaft car and Talon has two jets; their piston torque curve is empty in both versions. Their drive is in the Lua.

Shape. The Mach 6 curve at four points, old and new (`Source/ohyeah2389_t180_mach6/data/power.lut:1-13 (v0.12.0)`, `:1-15 (v0.13.0)`): 3,000 rpm 400 and 271 Nm; 5,000 rpm 620 and 395; 7,200 rpm 820 and 432, the peak of both; 9,000 rpm 700 and 354.

The new curve is lower everywhere above 1000 rpm and flatter at the top (432 Nm held from 7200 to 7600).

The base curve (`B/power.lut`) moved its peak from 300 Nm at 18000 rpm (v0.12.0, `:1-8`) to 180 Nm at 10000 rpm (v0.13.0, `:1-11`). Both end at 22500 rpm.

### Turbo

Base turbo, unchanged: `MAX_BOOST=2.0`, `WASTEGATE=1.8`, `REFERENCE_RPM=14000`, `GAMMA=1.5`, `LAG_DN=0.9980`, `LAG_UP=0.9968` at `B/engine.ini:31-37`, both versions. Every T-180 and the Mach 4 take it.

On a jet car that base turbo is not what sets boost. The jet script overrides it every step with "bleed air" boost (`B/script_turbojet.lua:124-128` v0.12.0, `:168-172` v0.13.0). That mapping changed:

- v0.12.0: boost runs 1.0 to 2.0 over what is left of the bleed air.
- v0.13.0: boost runs 0.5 to 1.5 over the same.

So engine torque on a jet car fell twice: the curve fell, and the boost on top of it fell by 0.5. This is Lua; the Lua reader has it. I use it only for the Mach 6 estimate at the end.

Protocar turbo, from the files:

| Car | Old | New | Where |
|---|---|---|---|
| Uniron `TURBO_0` | MAX_BOOST 0.825, WASTEGATE 1.0, REFERENCE_RPM 9000 | MAX_BOOST 1.2, WASTEGATE 0.85, REFERENCE_RPM 6000 | `ma_proto_uniron/data/engine.addon.ini:13-16` |
| Uniron `TURBO_1` | MAX_BOOST 1.2, WASTEGATE 1.0, REFERENCE_RPM 10000, GAMMA 1.8 | removed | same file `:19-26` (v0.12.0) |
| Type R (new) | – | MAX_BOOST 1.2, WASTEGATE 0.85, REFERENCE_RPM 6000, GAMMA 1.5 | `ma_proto_typer/data/engine.addon.ini:13-17` |
| S-125 (new) | – | MAX_BOOST 2.0, WASTEGATE 1.8, REFERENCE_RPM 7000, GAMMA 1.5, LAG_UP 0.985 | `ohyeah2389_s125/data/engine.addon.ini:10-16` |

Uniron boosted output, **inferred** with the game's standard boost rule (boost = MAX_BOOST × (rpm / REFERENCE_RPM)^GAMMA, capped at WASTEGATE, torque × (1 + boost); the mod's own `thrust_chart.py:191-205` uses the same rule): peak torque 2317 Nm → 1228 Nm, peak power about 3390 hp → about 1800 hp. The new figure matches the modder's own UI text, "1796 bhp", "1228 Nm" (`Source/ma_proto_uniron/ui/ui_car.json:13-14`, v0.13.0).

Note on `ui_car.json` power figures. The v0.12.0 Mach 6 UI says 1797 bhp, 1510 Nm (`Source/ohyeah2389_t180_mach6/ui/ui_car.json:14-15`); v0.13.0 says 1168 bhp, 1065 Nm (same lines). These two were not worked out the same way. The old one matches the base turbo rule; the new one comes from a new tool that uses the jet's boost (`update_ui_power.py:49-63,76-93`, v0.13.0). Like for like with the jet's boost, the old car was about 2690 hp and 2400 Nm (**inferred**, sum in the last section). So the true fall in wheel power is larger than the UI numbers show: about −57%.

### Gears and final drive

Gear ratios are the same six in every piston car, both versions: 2.857, 2.000, 1.538, 1.250, 1.053, 0.870 (`B/drivetrain.ini:13-18`; each car's own `drivetrain.ini:13-18` repeats them). `B/ratios.rto`, `B/final.rto` and every car's `final.rto` are unchanged, so the setup choices are unchanged.

Final drive, every car that has gears:

| Car | Old FINAL | New FINAL | Where |
|---|---|---|---|
| **Mach 6** | **2.571** | **2.625** | `Source/ohyeah2389_t180_mach6/data/drivetrain.ini:20` |
| **Gigerbon** | **3.333** | **3.167** | `ma_t180_gigerbon/data/drivetrain.ini:20` |
| **Hangul** | **3.333** | **3.167** | `ma_t180_hangul/data/drivetrain.ini:20` |
| **Type E** | **3.333** | **3.167** | `ma_t180_typee/data/drivetrain.ini:20` |
| Augury, Krysha, Mach 4 | 2.571 | 2.571 | each car's `drivetrain.ini:20` |
| GRX, Type A, Fumée | 3.667 | 3.667 | each car's `drivetrain.ini:20` |
| Corsair | 1.834 | 1.834 | `ohyeah2389_t180_corsair/data/drivetrain.ini:20` |
| Uniron | 3.231 | 3.231 | `ma_proto_uniron/data/drivetrain.ini:20` |
| Type F, Demo, Gladiator, Talon | 6 | 6 | `B/drivetrain.ini:20` |
| S-125 (new) | – | 2.714 | `ohyeah2389_s125/data/drivetrain.ini:20` |
| Type R (new) | – | 3.231 | `ma_proto_typer/data/drivetrain.ini:20` |

Also: Corsair auto-shift points `UP 11500 → 5900`, `DOWN 7000 → 3500` (`ohyeah2389_t180_corsair/data/drivetrain.ini:80-81`). The old values were above its 6000 rpm limiter.

### Road speed at the rev limit, each gear (inferred)

The sum, once, for the new Mach 6 in 6th:

    wheel rpm  = limiter / (gear × final)        = 9200 / (0.870 × 2.625) = 4028.5
    speed m/s  = wheel rpm × 2π × tyre radius / 60 = 4028.5 × 2π × 0.395 / 60 = 166.6
    speed km/h = 166.6 × 3.6                      = 600

Tyre radius is the rear `RADIUS` (0.395 for T-180s, `B/tyres.ini:69`). No tyre growth, no slip.

| Car | Version | 1st | 2nd | 3rd | 4th | 5th | 6th |
|---|---|---|---|---|---|---|---|
| **Mach 6** | old | 187 | 266 | 346 | 426 | 506 | **612** |
| **Mach 6** | new | 183 | 261 | 339 | 418 | 496 | **600** |
| Gigerbon, Hangul, Type E | old | 156 | 223 | 290 | 357 | 424 | 514 |
| Gigerbon, Hangul, Type E | new | 165 | 235 | 306 | 376 | 447 | 540 |
| Augury, Krysha | both | 172 | 246 | 320 | 394 | 468 | 566 |
| GRX, Type A, Fumée | both | 171 | 244 | 317 | 390 | 463 | 560 |
| Corsair | both | 171 | 244 | 317 | 390 | 463 | 560 |
| Type F, Demo, Gladiator | both | 174 | 248 | 323 | 397 | 471 | 571 |
| Talon | both | 104 | 149 | 194 | 238 | 283 | 342 |
| Uniron (radius 0.4) | both | 196 | 280 | 364 | 448 | 532 | 644 |
| Mach 4 (radius 0.4) | old | 189 | 270 | 351 | 432 | 512 | 620 |
| Mach 4 (rear radius 0.3525) | new | 166 | 238 | 309 | 380 | 452 | 547 |
| S-125 | new | 173 | 247 | 321 | 395 | 469 | 568 |
| Type R (radius 0.322) | new | 158 | 225 | 293 | 361 | 428 | 518 |

The Mach 4 lost 12% of its geared speed with no ratio change. The smaller tyre did it.

Above the 6th-gear figure the wheels cannot push. Any speed above it is jet thrust alone.

---

## 3. Tyres

### T-180s: nothing changed

`B/tyres.ini` is identical in both versions. So are `B/tire_lat_curve.lut`, `B/tire_long_curve.lut`, `B/tire_camber_curve.lut`, `B/tire_temp_curve.lut`, `B/tire_wear_curve.lut`. No T-180 has a tyre override in either version. The S-125 takes the same base tyres.

For the record, the values that set grip (both versions, front and rear alike unless shown):

- `DY_CURVE=tire_lat_curve.lut` (`B/tyres.ini:43,92`), `DX_CURVE=tire_long_curve.lut` (`:44,93`). `DY0`, `DY1`, `DX0`, `DX1` are 0 (`:54-57,103-106`); the curves carry the grip.
- Lateral grip against load (`B/tire_lat_curve.lut`): 2.000 at 1000 N (L11), 1.835 at 3000 N (L15), 1.681 at 6000 N (L21), 1.520 at 10000 N (L29), 1.292 at 20000 N (L49), 1.200 from 35000 N up (L79–89).
- Longitudinal grip against load (`B/tire_long_curve.lut`): 1.971 at 1000 N (L11), 1.826 at 3000 N (L15), 1.699 at 6000 N (L21), 1.569 at 10000 N (L29), 1.386 at 20000 N (L49), 1.311 from 35000 N up (L79–89).
- `FZ0=3000` (`:42,91`), `FRICTION_LIMIT_ANGLE=9.5` (`:35,84`), `FALLOFF_LEVEL=0.7` (`:46,95`), `COMBINED_FACTOR=2.2` (`:53,102`), `SPEED_SENSITIVITY=0.002` (`:26,75`), `CAMBER_GAIN=0.1` (`:31,80`), `RATE=270000` (`:24,73`), `PRESSURE_STATIC=30` (`:36,85`), `PRESSURE_IDEAL=37` (`:41,90`).
- Rolling resistance: `ROLLING_RESISTANCE_0=12` both; `ROLLING_RESISTANCE_1=0.00078` front (`:29`), `0.00055` rear (`:78`).

So for a T-180, tyre grip per newton of load is the same. What moves cornering speed is the load, and the load is set by downforce. See section 5 and the note there on the Lua.

### Protocars: load curves rebuilt

Uniron and Mach 4 carry their own four curves (`tire_front_lat_curve.lut`, `tire_rear_lat_curve.lut`, `tire_front_long_curve.lut`, `tire_rear_long_curve.lut` in each car's `data` folder). All four changed in both cars, and the two cars hold the same curves as each other in each version. The Type R carries the same new curves.

Samples (line number is the same in every one of these files: 3000 N at L15, 6000 N at L21, 10000 N at L29, 20000 N at L49):

| Curve | Load N | Old | New | Change |
|---|---|---|---|---|
| Front lateral | 3000 | 1.400 | 1.345 | −4% |
| Front lateral | 6000 | 1.198 | 1.189 | −1% |
| Front lateral | 10000 | 0.969 | 1.022 | +5% |
| Front lateral | 20000 | 0.575 | 0.770 | +34% |
| Rear lateral | 3000 | 1.445 | 1.835 | +27% |
| Rear lateral | 6000 | 1.289 | 1.679 | +30% |
| Rear lateral | 10000 | 1.122 | 1.512 | +35% |
| Rear lateral | 20000 | 0.870 | 1.260 | +45% |
| Front longitudinal | 6000 | 1.243 | 1.315 | +6% |
| Front longitudinal | 20000 | 0.742 | 0.978 | +32% |
| Rear longitudinal | 6000 | 1.315 | 1.698 | +29% |
| Rear longitudinal | 20000 | 0.978 | 1.360 | +39% |

The protocars gained a lot of rear grip and high-load grip. The other keys in the protocars' `tyres.addon.ini` (`FRICTION_LIMIT_ANGLE=10`, `FALLOFF_LEVEL=0.95`, `DROPOFF_FACTOR_0=2`, `ROLLING_RESISTANCE_SLIP=200`, the `SAT_*` keys, lines 6–17 and 24–35) did not change. Only the Mach 4's radius and width changed (section 1).

---

## 4. Suspension

### T-180s (base `suspensions.ini`, suspension type `COSMIC`)

Default values, unchanged:

| Value | Old | New | Where (v0.12.0 / v0.13.0 line) |
|---|---|---|---|
| Spring `RATE`, front and rear | 80000 | 80000 | `B/suspensions.ini:58,119` / `:59,120` |
| `END_RATE` | 250000 | 250000 | `:65,126` / `:66,127` |
| `BUMPSTOP_GAP` | 0.05 | 0.05 | `:68,129` / `:69,130` |
| `MIN_LENGTH`, `MAX_LENGTH` | 0.9, 1.4 | 0.9, 1.4 | `:63-64` / `:64-65` (front) |
| Anti-roll `[ARB] FRONT`, `REAR` | 10000, 10000 | 10000, 10000 | `:13-14` / `:14-15` |
| `HUB_MASS` | 20 | 20 | `:22,83` / `:23,84` |
| `STATIC_CAMBER`, `TOE_OUT` | 0.0, 0.0 | 0.0, 0.0 | `:24-25` / `:25-26` (front) |

Dampers moved from fixed numbers to lookup tables:

- v0.12.0: `DAMP_BUMP=4000`, `DAMP_FAST_BUMP=1000`, `DAMP_FAST_BUMPTHRESHOLD=0.2`, `DAMP_REBOUND=3000`, `DAMP_FAST_REBOUND=1000`, `DAMP_FAST_REBOUNDTHRESHOLD=0.2` (`B/suspensions.ini:69-74` front, `:130-135` rear).
- v0.13.0: those six lines are commented out (`B/suspensions.ini:70-75`, `:131-136`). `DAMPER_LUTS=1` is added (`:7`). New `B/dampers.ini:5-12,15-22` points each of bump/rebound, slow/fast at a click-0 and a click-30 table:
  - `B/damp_slow_0.lut:1-2`: 0 N at 0 m/s, 100 N at 0.2 m/s (500 N·s/m).
  - `B/damp_slow_30.lut:1-2`: 1600 N at 0.2 m/s (8000 N·s/m).
  - `B/damp_fast_0.lut:1-2`: 500 N at 1.0 m/s.
  - `B/damp_fast_30.lut:1-2`: 8000 N at 1.0 m/s.
- Setup defaults (`B/setup.ini`, v0.13.0): slow bump 14 (`:447-455`), fast bump 2 (`:458-466`), slow rebound 10 (`:469-477`), fast rebound 2 (`:480-488`).
- **Inferred**: if the game blends straight between click 0 and click 30, the defaults give slow bump 500 + 14/30 × 7500 = 4000, slow rebound 500 + 10/30 × 7500 = 3000, fast 500 + 2/30 × 7500 = 1000. Those are the v0.12.0 numbers. So default damping is the same; it is now adjustable.

Bump stops moved to tables too. New `B/bumpstops.ini:4-40` gives five choices front and rear, `STACK=1`, default index 0:

| Index | File | Force at 0.5 m | Rate |
|---|---|---|---|
| 0 | `B/bs_100k.lut:1-2` | 50000 N | 100 kN/m |
| 1 | `B/bs_175k.lut:1-2` | 87500 N | 175 kN/m |
| 2 | `B/bs_250k.lut:1-2` | 125000 N | 250 kN/m |
| 3 | `B/bs_325k.lut:1-2` | 162500 N | 325 kN/m |
| 4 | `B/bs_400k.lut:1-2` | 200000 N | 400 kN/m |

How this sits beside `END_RATE=250000` and `BUMPSTOP_GAP=0.05`, which are still in `suspensions.ini`, the files do not say. **Not found**.

### New setup ranges (`B/setup.ini`, v0.13.0)

| Setup item | Min | Max | Step | Default | Lines |
|---|---|---|---|---|---|
| Spring rate, each corner | 40000 | 160000 | 5000 | not stated in setup.ini (car value is 80000) | `:289-298` (LF), then RF, LR, RR |
| Bump stop rate, each corner | 0 | 4 (index into the table above) | 1 | 0, from `B/bumpstops.ini:5,24` | `:300-309` (LF) |
| Bump stop gap, each corner | 0 | 100 (unit not stated; mm **inferred**) | 1 | not stated | `:311-320` (LF) |
| Anti-roll bar front | 0 | 30000 | 1000 | not stated (car value is 10000) | `:421-430` |
| Anti-roll bar rear | 0 | 30000 | 1000 | not stated (car value is 10000) | `:432-441` |
| Slow bump, each corner | 0 | 30 | 1 | 14 | `:447-455` (LF) |
| Fast bump | 0 | 30 | 1 | 2 | `:458-466` (LF) |
| Slow rebound | 0 | 30 | 1 | 10 | `:469-477` (LF) |
| Fast rebound | 0 | 30 | 1 | 2 | `:480-488` (LF) |
| Spring preload, each corner (height control) | −10000 (was 0) | 10000 (was 5000) | 100 | – | `:85-95` (LF); v0.12.0 `:85-95` |
| Camber, each corner (new) | −200 | 200 | 1 | – | `:137-146` (LF) |

None of these setup items existed in v0.12.0 except spring preload.

### Height control rebuilt

- v0.12.0: spring preload was driven by road speed through `B/ctrl_susp_lf.ini` (and `_rf`, `_lr`, `_rr`), `INPUT=SPEED_KMH`, table `0=0, 100=80, 200=300, 400=800, 600=1800, 1000=4500`, limits 0 to 10000 (`:1-7`). The car stiffened itself with speed.
- v0.13.0: those four files are deleted. New `B/ctrl_susp_height_lf.ini:1-7` (and the other three) take `INPUT=SCRIPT_23` … `SCRIPT_26`, a straight table −10000 to 10000, `FILTER=0.2`. New `B/ctrl_camber_lf.ini:1-7` (and three more) take `SCRIPT_27` … `SCRIPT_30`, −200 to 200.

So ride height and camber are now set by the Lua (`B/script_activesusp.lua`, new in v0.13.0), not by a speed table in the data. What that Lua asks for is the Lua reader's part.

### Protocars (own `suspensions.ini`, type `DWB`)

Uniron and Mach 4 were rebuilt and now hold the same values as each other and as the Type R, apart from wheelbase and track.

| Value | Uniron old | Mach 4 old | All three new | Lines (v0.13.0; same in the three files) |
|---|---|---|---|---|
| Front `SPRING_RATE` | 15000 | 40000 | 5000 | `:29` |
| Rear `SPRING_RATE` | 70000 | 40000 | 6000 | `:59` |
| Front `PROGRESSIVE_SPRING_RATE` | 20000 | 0 | 0 | `:30` |
| Front, rear `BUMP_STOP_RATE` | 20000 | 40000 | 200000 | `:31,61` |
| `BUMPSTOP_UP` | 0.08 | 0.1 | 0.1 | `:32,62` |
| `BUMPSTOP_DN` | 0.1 | 0.1 | 0.2 | `:33,63` |
| `PACKER_RANGE` | 0.04 | 0.04 | 0.25 | `:34,64` |
| Front `DAMP_BUMP` | 1500 | 4000 | 4500 | `:35` |
| Front `DAMP_FAST_BUMP` | 1100 | 1000 | 6000 | `:36` |
| Front `DAMP_REBOUND` | 3000 | 3000 | 8500 | `:38` |
| Front `DAMP_FAST_REBOUND` | 1800 | 1000 | 4000 | `:39` |
| Rear `DAMP_BUMP` | 4500 | 4000 | 5500 | `:65` |
| Rear `DAMP_REBOUND` | 5250 | 3000 | 6500 | `:68` |
| `[ARB] FRONT` | 20000 | 0 | 5000 | `:9` |
| `[ARB] REAR` | 5000 | 0 | 5000 | `:10` |
| Front, rear `HUB_MASS` | 45, 80 | 45, 80 | 40, 50 | `:17,47` |
| Rear `STATIC_CAMBER` | −1.0 | −1.0 | −1.85 | `:58` |
| Front `TOE_OUT` | −0.0001 | 0.0005 | 0.003 | `:27` |
| Rear `TOE_OUT` | 0.0004 | 0.004 | −0.0004 | `:57` |

Old line numbers: Uniron `ma_proto_uniron/data/suspensions.ini:9-10,18,28-40,49,59-70` (v0.12.0); Mach 4 `ohyeah2389_proto_mach4/data/suspensions.ini:9-10,18,28-40,49,59-70` (v0.12.0). Every wishbone and steering pickup point also changed (`WBCAR_*`, `WBTYRE_*`, lines 19–26 and 49–56 in v0.13.0).

The spring numbers fell by 3 to 12 times while the rod length rose to 0.3. With all pickup points moved, the spring rates alone do not tell the wheel rate. **Not worked out.**

The protocar `suspensions.ini` files have no `DAMPER_LUTS` line (searched for `_EXTENSION` and `DAMPER_LUTS` in all three; none). Whether the new base `dampers.ini` and the new damper setup items act on them is **not found** in the data.

Steering, protocars: `STEER_LOCK 180 → 500`, `STEER_RATIO 3.5 → 15` (Uniron) and `10.0 → 15` (Mach 4), `LINEAR_STEER_ROD_RATIO 0.0016 → 0.003` (Uniron) and `0.0017 → 0.003` (Mach 4); Mach 4 `FFMULT 0.25 → 0.5` (`ma_proto_uniron/data/car.addon.ini:12-15`, `ohyeah2389_proto_mach4/data/car.addon.ini:12-15`, v0.13.0; old values at `:13-14` and `B/car.ini:36`).

---

## 5. Aero

**Unchanged, all of it.** For every car, the merged `aero.ini` is identical in the two versions. No aero lookup table changed: `B/wing_body_AOA_CL.lut`, `B/wing_body_AOA_CD.lut`, `B/wing_fin_AOA_CL.lut`, `B/wing_fin_AOA_CD.lut`, `B/fin_AOA_CL.lut`, `B/fin_AOA_CD.lut`.

What is there (both versions):

| Wing | Chord × span m | Angle | CL gain | CD gain | Tables | Lines |
|---|---|---|---|---|---|---|
| `WING_0` BODY | 1.0 × 2.0 | 0 | 1.0 | 0.6 | `wing_body_AOA_CL.lut`, `wing_body_AOA_CD.lut` | `B/aero.ini:5-24` |
| `WING_1` REAR_LATERAL | 1.0 × 1.0 | 6 | 1.0 | 1.0 | `wing_fin_AOA_CL.lut`, `wing_fin_AOA_CD.lut` | `B/aero.ini:27-46` |

At angle 0 the body table gives CL 0.6790 (`B/wing_body_AOA_CL.lut:33`) and CD 0.00700 (`B/wing_body_AOA_CD.lut:33`).

Per-car fins (`[FIN_0]` in each car's `aero.addon.ini:1-21`, unchanged): chord 1.8, CL gain 1, CD gain 0.2 for Gigerbon, Type E, Gladiator, Type A; chord 1.4 for Type F; chord 1.0 and CD gain 0.4 for Fumée; chord 2.5, CL gain 0.6, CD gain 0.1, position z −0.5 for Uniron and Type R. Mach 6, Corsair, Augury, GRX, Hangul, Krysha, Talon, Demo, Mach 4 and S-125 have no `FIN_0`.

**But the larger part of the downforce is not in `aero.ini`.** It is a force added by the Lua, in proportion to speed. That did change, and it is the main thing that moves a T-180's cornering speed:

- v0.12.0: 200 N per m/s for T-180s, 160 for Mach 4 and Uniron (`B/script.lua:379`); force = base × speed in m/s × a ride-height fade (`:377-386`).
- v0.13.0: 150 N per m/s for every car (`B/script.lua:497`); the fade now runs from 0.5 m to 2.0 m (was 0.5 to 0.9, `:490` against old `:378`), and a new "stalling" factor cuts or reverses the force when the ride-height reading is under 0.5 m (`:493`).

The changelog also lists "Removed synthetic downforce dropoff with increasing drift angle". In the v0.12.0 file that dropoff is already off (`directionalDropoff = 1.0`, `B/script.lua:382`), so against v0.12.0 this item changes nothing.

This is Lua and belongs to the Lua reader. I give the lines because without them section 3's "tyres unchanged" would be misread as "cornering unchanged".

---

## 6. Brakes and handbrake

| Car | MAX_TORQUE | FRONT_SHARE | HANDBRAKE_TORQUE old → new | Where |
|---|---|---|---|---|
| Every T-180, and S-125 | 5500 | 0.64 | 0 → 0 | `B/brakes.ini:5-7`, both versions |
| Uniron | 6000 | 0.58 | **2500 → 15500** | `ma_proto_uniron/data/brakes.addon.ini:2-4` |
| Mach 4 | 6000 | 0.58 | **2500 → 15500** | `ohyeah2389_proto_mach4/data/brakes.addon.ini:2-4` |
| Type R (new) | 6000 | 0.58 | – → 15500 | `ma_proto_typer/data/brakes.addon.ini:2-4` |

`COCKPIT_ADJUSTABLE=1`, `ADJUST_STEP=0.5` (`B/brakes.ini:8-9`) unchanged. T-180s have no handbrake in either version.

One brake behaviour left the config: `misc.brakeAutoHold` (torque 200 Nm under 10 km/h) is gone from `car_config.lua` in the jet cars (section 7), and the changelog says "Removed brake auto hold mechanism".

---

## 7. `car_config.lua`, every car, every field

A car's `car_config.lua` replaces the base one whole. Demo has none and takes `B/car_config.lua`.

What `car_config.lua` holds: a `misc` block, a `turbojet` block, a `turboshaft` block, and in v0.13.0 for the S-125 a `turbothruster` block. **It holds no jump-jack force settings, no downforce settings and no steering settings.** The only jack field is `misc.jumpJackSize = 1`, in every car, both versions. The only drift-helper fields are `turbojet.helperStartAngle` and `helperEndAngle` (the drift angle between which the jet throttles itself up). Jack forces, downforce and steering gains are constants in the Lua scripts and items in `setup.ini`. **Not found** in any `car_config.lua`: I parsed all 16 old and 18 new.

### Fields that changed the same way in almost every jet car

| Field | Old | New | Note |
|---|---|---|---|
| `misc.brakeAutoHold.torque`, `.speed` | 200, 10 | removed | still present, unused leftovers, in Uniron, Fumée, Talon, S-125, Type R |
| `turbojet.gearRatio` | 5.0 or 2.5 | removed | kept only in Talon (5.0) |
| `turbojet.minThrottle` | 0.1 (some 0.08, 0.2) | 0.05 | idle jet throttle |
| `turbojet.helperStartAngle` | 20 | 30 | jet self-throttle starts at a larger drift angle |
| `turbojet.thrustCurveLevel` | 0.3 | 0.2 | thrust gain with speed; Type F goes 0.3 → 0.35 |
| `turbojet.thrustMultiplier` | 1.5 (varies) | about 3 (varies) | table below |

Unchanged in every jet car: `type`, `boostThrustFactor`, `boostSpeedFactor`, `thrustCurveExponent = 0.75`, `thrustApplicationPoint`, `thrustAngle` (GRX only, 45).

### Per car (old → new, with line numbers old / new)

File is `Source/<car>/data/car_config.lua`. Only fields that differ from "unchanged" are listed with both values; the rest of each car's fields are listed once.

| Car | thrustMultiplier | helperStart / End angle | frictionCoef | inertia | minThrottle | throttleLag / Afterburner lag | thrustCurveLevel | supersonicDerating |
|---|---|---|---|---|---|---|---|---|
| base (Demo) | 1.5 → 3.0 (L25/L19) | 20→30 / 60 (L17-18/L12-13) | 0.08 | 0.2 | 0.1→0.05 | 0.6 / 0.5 | 0.3→0.2 (L29/L23) | 0.7 |
| **Mach 6** | **1.5 → 3.15** (L25/L19) | 20→30 / 60 (L17-18/L12-13) | 0.08→0.07 (L19/L14) | 0.2→0.18 (L20/L15) | 0.1→0.05 (L21/L16) | 0.55 / 0.55 | 0.3→0.2 (L29/L23) | 0.7 |
| Augury | 1.5 → 3.0 (L25/L19) | 20→30 / 60 | 0.08 | 0.18 | 0.1→0.05 | 0.5 / 0.5 | 0.3→0.2 | 0.7 |
| Gigerbon | 1.5 → 3.5 (L26/L20) | 20→30 / 60 | 0.08 | 0.16 | 0.1→0.05 | 0.4 / 0.4→0.75 (L24/L19) | 0.3→0.2 | 0.7 |
| Type E | 1.5 → 3.5 (L26/L20) | 20→30 / 60 | 0.08 | 0.16 | 0.1→0.05 | 0.4 / 0.4→0.75 (L24/L19) | 0.3→0.2 | 0.7 |
| GRX | 0.9 → 3.25 (L27/L21) | 20→30 / 60 | 0.06 | 0.15 | 0.08→0.05 | 0.4 / 0.4 | 0.3→0.2 | 0.7 |
| Hangul | 1.15 → 3.0 (L26/L20) | 20→30 / 60 | 0.08 | 0.2 | 0.1→0.05 | 0.55 / 0.35 | 0.3→0.2 | 0.7 |
| Krysha | 1.5 → 2.85 (L26/L20) | 20→30 / 60 | 0.08 | 0.16 | 0.1→0.05 | 0.4 / 0.4 | 0.3→0.2 | 0.7 |
| Type F | 1.8 → 3.25 (L26/L20) | 30 / 80→60 (L19/L14) | 0.1→0.08 (L20/L15) | 0.2 | 0.1→0.05 | 0.7 / 0.7 | 0.3→0.35 (L30/L24) | 0.7 |
| Type A | 1.15 → 2.5 (L25/L19) | 20→30 / 60 | 0.08 | 0.2 | 0.1→0.05 | 0.6 / 0.4 | 0.3→0.2 | 0.7 |
| Gladiator | 1.65 → 2.8 (L26/L20) | 20→30 / 60 | 0.12 | 0.2→0.23 (L21/L16) | 0.2→0.05 (L22/L17) | 0.6 / 0.6 | 0.3→0.2 | 0.7 |
| Corsair | 1.5 → 2.65 (L25/L19) | −20→30 / 60 (L17/L12) | 0.08→0.14 (L19/L14) | 0.2→0.3 (L20/L15) | 0.1→0.05 | 0.6 / 0.5 | 0.3→0.2 | 0.7 |
| Mach 4 | 1.5 → 2.5 (L27/L21) | 20→30 / 80→60 (L19-20/L14-15) | 0.08→0.1 (L21/L16) | 0.25 | 0.2→0.05 (L23/L18) | 0.65 / 0.65 | 0.3→0.2 | 0.7 |
| Talon (two jets) | 3.5 → 3.5 (L27/L26) | −60→60 / 60 (L19/L18) | 0.08 | 0.25 | 0.05 | 0.65→0.75 (L24/L23) / 0.65 | 0.3→0.2 (L31/L30) | 0.7→1.0 (L32/L31) |

Boost factors, unchanged: `boostThrustFactor` 0.00001 and `boostSpeedFactor` 0.001 for base, Mach 6, Augury, Gigerbon, Type E, Krysha, Corsair, Talon; 0.000012 and 0.0011 for GRX, Hangul, Type A; 0.0000075 and 0.001 for Type F, Gladiator, Mach 4.

Thrust application points, unchanged: Gigerbon, Type E, Krysha `vec3(0.0, 0.9, -2.149)`; GRX `vec3(0.0, 1.1, -1.6)`; Hangul `vec3(0.0, 0.774, -2.5)`; Type F `vec3(0.0, 0.4925, -2.29)`; Gladiator `vec3(0.0, 0.321, -2.418)`; Mach 4 `vec3(0.0, 0.684, -2.79)`; Talon left and right `vec3(±0.268, 0.618, -1.665)`. Mach 6, Augury, Corsair, Type A, Demo set none and take the script default.

Cars without a jet:

- **Uniron**: `turbojet.present = false` in both versions (L16). v0.12.0 carried unused jet fields under it (L17–32); v0.13.0 removed them. `misc.traditionalSteering = true` (L13) both.
- **Fumée**: `turbojet.present = false` (L15) both; unused jet fields (L16–30) removed in v0.13.0. `turboshaft.present = true`, `type = "dual"`, and every turboshaft field is unchanged (L33–51 old, L18–36 new).
- **Type R** (new): `misc.traditionalSteering = true` (L13), `turbojet.present = false` (L16), `turboshaft.present = false` (L19).
- **S-125** (new): `turbojet.present = false` (L15), `turboshaft.present = false` (L18), `turbothruster.present = true` (L21), `turbothruster.thrustFactor = 3000` (L22, "amount of thrust generated at 1.0x boost").

`misc.debugFrequency = 0.1` and `misc.jumpJackSize = 1`: every car, both versions.

### What the thrust multiplier does (from the Lua, for scale only)

- Core thrust in newtons = turbine shaft speed (rad/s) × `thrustMultiplier` × jet throttle × a speed factor (`B/script_turbojet.lua:101` v0.12.0, `:137` v0.13.0). The shaft settles near 1800–1900 rad/s at full throttle (**inferred** from `:106` old, `:144-146` new, and the friction rule in `B/script_physics.lua:46`).
- Afterburner: 0 to 2500 N in v0.12.0 (`:109`); 0 to 6000 N in v0.13.0, times a drift factor (`:149-151`).
- The drift factor is new (`:128-134`): 0.6 when the car points where it goes, rising to 1.0 at 90 degrees of drift. As written it multiplies the afterburner force, and the thrust figure that feeds the shaft and the boost (`:141`). The core force put on the car at `:139-140` is the full `coreThrust`, not multiplied. The changelog says "Cut turbojet thrust when not drifting by up to 40%". Whether the uncut core force is meant is for the Lua reader to settle.

---

## 8. The two new cars beside a Mach 6 (all v0.13.0)

| | Mach 6 | S-125 | Type R |
|---|---|---|---|
| Folder | `ohyeah2389_t180_mach6` | `ohyeah2389_s125` | `ma_proto_typer` |
| Mass kg | 850 (`B/car.ini:14`) | 850 (same) | 850 (same) |
| Inertia | 1.5, 0.8, 3.8 (`B/car.ini:15`) | same | 1.9, 0.9, 4.6 (`car.addon.ini:6`) |
| Wheelbase m | 3.43 (`B/suspensions.ini:10`) | 2.856 (`suspensions.addon.ini:3`) | 2.4574 (`suspensions.ini:5`) |
| Front / rear track m | 1.8 / 1.8 (`B/suspensions.ini:22,83`) | 1.59 / 1.658 (`suspensions.addon.ini:6,9`) | 1.6 / 1.63 (`suspensions.ini:15,45`) |
| Collider box m | 2.0 × 0.5 × 3.0 (`B/colliders.ini:8`) | same | same |
| Tyre radius / width m | 0.395 / 0.45 (`B/tyres.ini:19-20`) | same | 0.322 / 0.3 (`tyres.addon.ini:4-5,22-23`) |
| Tyre grip curves | base | base | protocar curves (section 3) |
| Suspension | COSMIC, spring 80000, ARB 10000 | same as Mach 6 | DWB, spring 5000 / 6000, ARB 5000 / 5000 (section 4) |
| Steering | T-180 four-wheel steering | same | `traditionalSteering = true` (`car_config.lua:13`), `STEER_LOCK=500`, `STEER_RATIO=15` (`car.addon.ini:12,14`) |
| `power.lut` peak | 432 Nm @ 7200–7600 (`power.lut:7-8`) | 360 Nm @ 5000 (`power.lut:6`) | 664 Nm @ 9400 (`power.lut:7`) |
| Rev limit | 9200 (`engine.addon.ini:3`) | 9000 (`engine.addon.ini:3`) | 12000 (`engine.addon.ini:3`) |
| Boost source | jet bleed air, 0.5–1.5 (Lua) | own turbo: max 2.0, wastegate 1.8, reference 7000 rpm (`engine.addon.ini:12-15`) | own turbo: max 1.2, wastegate 0.85, reference 6000 rpm (`engine.addon.ini:13-16`) |
| Boosted peak, modder's UI figure | 1168 bhp, 1065 Nm (`ui/ui_car.json:14-15`) | 920 bhp, 880 Nm (`ui/ui_car.json:14-15`) | 1796 bhp, 1228 Nm (`ui/ui_car.json:13-14`) |
| Final drive | 2.625 (`drivetrain.ini:20`) | 2.714 (`drivetrain.ini:20`) | 3.231 (`drivetrain.ini:20`) |
| 6th gear at the limiter (inferred) | 600 km/h | 568 km/h | 518 km/h |
| Drive | AWD, front share 45 (`drivetrain.ini:6,28`) | AWD, front share 45 | AWD, front share 30 (`drivetrain.ini:28`) |
| Thrust | jet, `thrustMultiplier 3.15` (`car_config.lua:19`); about 5.9–7.1 kN core plus afterburner 3.6 kN straight, 6.0 kN sideways (**inferred**) | "turbothruster": thrust = turbo boost × 3000 N × drift factor (`car_config.lua:22`, `B/script_turbothruster.lua:24-33`). At 1.8 boost: 3240 N straight, 5400 N at 90° drift (**inferred**). No afterburner | none (`car_config.lua:16,19`) |
| Aero wings | BODY + REAR_LATERAL (`B/aero.ini`) | same | same, plus `FIN_0` chord 2.5 (`aero.addon.ini:1-21`) |
| Lua downforce base | −150 × speed (`B/script.lua:497`) | same | same |
| Brakes | 5500 Nm, 0.64 front, no handbrake | same | 6000 Nm, 0.58 front, handbrake 15500 Nm (`brakes.addon.ini:2-4`) |
| Auto-shift up / down | 9000 / 5200 (`drivetrain.ini:80-81`) | 8600 / 6000 (`drivetrain.ini:80-81`) | 11500 (`drivetrain.ini:80`) |

In plain words:

- **S-125** is a T-180 on the same tyres, mass, springs, aero and brakes, on a chassis 0.57 m shorter and about 0.2 m narrower than a Mach 6. It has no jet. Its engine makes about 80% of a Mach 6's power, and its turbo pushes the car with up to about 3.2 kN in a straight line, against the Mach 6's roughly 9.5–10.5 kN on full burner. Geared top is 568 km/h and it has nothing to push it past that but 3.2 kN.
- **Type R** is a Uniron on a much shorter chassis (wheelbase 2.4574 against 3.12) with smaller wheels. Same engine, gearbox, brakes, tyre curves and suspension numbers as the v0.13.0 Uniron; the differences are wheelbase, track and tyre radius only (I compared the two cars' `drivetrain.ini`, `suspensions.ini`, `setup.addon.ini`, `tyres.addon.ini`, `power.lut`, `final.rto`, `ctrl_4ws.ini`, `aero.addon.ini`). No jet, no thruster, conventional steering. About 1.5 times the Mach 6's engine power, geared to 518 km/h.
- Both new cars take the same 2.0 × 0.5 × 3.0 m collider box as everything else.

One oddity in the S-125 curve: `ohyeah2389_s125/data/power.lut:13-14` goes 9000→260 then 9600→318. It is above the 9000 limiter, so it should not matter.

---

## Mach 6 only: top speed and acceleration — ESTIMATE

**Everything in this section is an estimate from the files. It is not a measurement. Only a driven lap settles it.**

The builder holds, for v0.12.0, a measured top speed of 970 km/h and a design speed of 460 km/h.

### What the files say changed for the Mach 6

| | v0.12.0 | v0.13.0 | Where |
|---|---|---|---|
| Mass, size, tyres, aero wings, brakes, springs | – | unchanged | sections 1, 3, 4, 5, 6 |
| `power.lut` peak | 820 Nm | 432 Nm | `power.lut:7` / `:7-8` |
| Engine boost from the jet | 1.0 to 2.0 | 0.5 to 1.5 | `B/script_turbojet.lua:127` / `:171` |
| Final drive | 2.571 | 2.625 | `drivetrain.ini:20` |
| 6th gear at the limiter | 612 km/h | 600 km/h | inferred, section 2 |
| Jet `thrustMultiplier` | 1.5 | 3.15 | `car_config.lua:25` / `:19` |
| Jet `thrustCurveLevel` | 0.3 | 0.2 | `car_config.lua:29` / `:23` |
| Afterburner | 2500 N | 6000 N × drift factor (0.6 straight) | `B/script_turbojet.lua:109` / `:149-151` |
| Lua downforce base | −200 × speed | −150 × speed | `B/script.lua:379` / `:497` |

### The sums

Jet. The shaft settles where its drive equals its friction: `thrust × (1 − ω/2000)^1.2 = frictionCoef × ω`. With thrust = ω × multiplier × throttle × speed factor (× 0.6 on the drive side in v0.13.0), that gives ω = 2000 × (1 − (frictionCoef / (multiplier × throttle × speed factor × k))^(1/1.2)). Speed factor = 1 + thrustCurveLevel × Mach^0.75 below 1225 km/h, and (1 + level) × 0.7 above it (`B/script_turbojet.lua:91-98` / `:118-125`).

Engine boost = low end + (thrust × 0.00001 + ω × 0.001) / 2. Wheel force = torque from `power.lut` × (1 + boost) × gear × final / 0.395, best gear under the limiter.

Aero drag uses the mod's own rule (`thrust_chart.py:175-188`): BODY 2.0 m² × 0.6 × 0.00700 plus REAR_LATERAL 1.0 m² × 1.0 × 0.014 (the fin table at 6°, `B/wing_fin_AOA_CD.lut:5-6`) = 0.0224 m² of drag area. That is 224 N at 460 km/h and 996 N at 970 km/h. It is small.

Left out, because the files do not give them cleanly: tyre rolling resistance, engine drag past the limiter, traction limits, turbine heat limits, the ride-height factors on the Lua downforce, pitch.

### Engine, like for like (inferred)

| | v0.12.0 | v0.13.0 | Change |
|---|---|---|---|
| Peak torque at the crank, burner held | 2400 Nm @ 7200 | 1060 Nm @ 7200 | −56% |
| Peak power, burner held | 2690 hp @ 8500 | 1163 hp @ 8250 | −57% |

The v0.13.0 row agrees with the modder's own UI figure of 1168 bhp and 1065 Nm (`Source/ohyeah2389_t180_mach6/ui/ui_car.json:14-15`), which is a fair check on the method.

### Drive force by speed (inferred)

"Natural" is foot down, car straight, no burner button: the jet sits at 0.4 throttle (`B/script.lua:174` v0.12.0, `:262` v0.13.0). "Burner" is the burner control held: jet throttle 1 and afterburner on (`B/script.lua:178-181` / `:269-272`).

| km/h | Natural old N | Natural new N | Change | Burner old N | Burner new N | Change |
|---|---|---|---|---|---|---|
| 100 | 33300 | 20100 | −40% | 38800 | 28100 | −28% |
| 200 | 30300 | 15900 | −48% | 35800 | 23800 | −33% |
| 300 | 24100 | 12400 | −49% | 29400 | 20300 | −31% |
| 400 | 18500 | 9700 | −48% | 23600 | 17600 | −25% |
| **460** | **16300** | **8950** | **−45%** | **21400** | **16900** | **−21%** |
| 590 | 12800 | 7300 | −43% | 17700 | 15200 | −14% |
| 700 (jet only) | 1200 | 2500 | +107% | 5800 | 10300 | +77% |
| 970 (jet only) | 1270 | 2590 | +104% | 5990 | 10540 | +76% |
| 1220 (jet only) | 1330 | 2670 | +101% | 6130 | 10740 | +75% |
| 1230 (past the step) | 870 | 1780 | – | 4970 | 8500 | +71% |

Below about 250 km/h the old car had more wheel force than its tyres could carry (33 kN wanted at 100 km/h against roughly 14.5 kN of load times a grip of about 1.5). So the real gap at low speed is smaller than the table.

### Acceleration: slower up to about 600 km/h

- Up to the 6th-gear limit, the wheels did most of the work, and the wheels lost more than half their power. At the builder's design speed of 460 km/h the files give 45% less push with no burner and 21% less with the burner held. Divided by 850 kg that is about 19 → 10 m/s² (natural) and 25 → 20 m/s² (burner), before rolling resistance.
- So the car takes longer to get to 460 km/h and to get back to it out of a corner. Roughly twice as long without the burner in the 200–600 km/h band, roughly a sixth to a half longer with it (the gap is widest at low speed and closes toward 600 km/h). **Estimate.**
- The jet is now the larger share: at 460 km/h on the burner it is 60% of the push (10.1 of 16.9 kN); it was 26% (5.7 of 21.4 kN). A driver, or an AI driver, who does not use the burner loses far more than one who does.

### Top speed: the files point up, not down

- 970 km/h is above the 6th-gear limit in both versions (612 and 600 km/h). At that speed the wheels push nothing. Top speed is jet thrust against resistance.
- Without the burner the old car had 1270 N of thrust at 970 km/h against 996 N of aero drag alone. That cannot hold 970 once tyres are counted. So the 970 was reached with the burner held (**inferred**; the builder's own record should say).
- With the burner, straight, at 970 km/h: about 5990 N in v0.12.0, about 10540 N in v0.13.0. **+76%.** If the core force is also meant to be cut to 0.6 (the changelog's wording), about 7770 N: +30%.
- Resistance at the same speed fell a little: aero wings unchanged, tyres unchanged, and the load pressing the tyres down is about 11% lower at 970 km/h (about 122.6 kN → 109.1 kN) because the Lua downforce base went 200 → 150.
- Thrust takes a step down at 1225 km/h (the "supersonic" factor, `B/script_turbojet.lua:122-124`): about 10.7 kN just below, about 8.5 kN just above.

Scaling the old 970 km/h to the new thrust, with resistance taken to grow with tyre load times speed to the power 0, 1 or 2:

| Assumption | New top, core force as written | New top, core also × 0.6 |
|---|---|---|
| Resistance grows only with load | about 1280 km/h | about 1225 km/h |
| With load × speed | about 1230 km/h | about 1130 km/h |
| With load × speed² | about 1195 km/h | about 1090 km/h |

So: **the files move the Mach 6's burner top speed up, from 970 to somewhere around 1100–1280 km/h (+13% to +32%), most likely stopping near the 1225 km/h step.** Confidence is low. The direction is the firmer half: thrust up by at least 30%, resistance down a little, nothing else changed. The size depends on rolling resistance, on whether the core thrust cut is meant, and on the turbine heat limits, which also changed (heating coefficients down and airspeed cooling up, `B/script_turbojet.lua:9-24` v0.13.0 against `:11-26` v0.12.0; the changelog lists them). If the old car's 970 was held down by overheating, the rise is larger than the table.

Without the burner the picture is the other way round below 600 km/h and unclear above it: the natural jet thrust doubled (1270 → 2590 N at 970 km/h) but both are small.

### What that means for the two numbers the builder holds

- **970 km/h measured top speed**: by the files, too low for v0.13.0 with the burner. Expect about 1100–1280. Re-measure.
- **460 km/h design speed**: the car can still reach it (5th gear tops at 496 km/h, 6th at 600), but gets there with about half the push without the burner and about four fifths with it. At 460 km/h the Lua downforce is a quarter lower (25.6 kN → 19.2 kN at 127.8 m/s, `B/script.lua:379` / `:497`), total tyre load about 13% lower (about 47.5 kN → 41.1 kN, with body wing downforce 13.6 kN and weight 8.3 kN unchanged; **inferred**, both ride-height factors taken as 1). With the tyres' load curve that is roughly 10% less cornering force at 460 km/h, so about 12% more radius for the same speed, or about 5% less speed for the same radius. **Estimate.**

**Only a driven lap settles any of this.** The files give direction and rough size. They do not give a lap time, a real top speed, or what the car does once heat, ride height and tyre drag are in play.

---

## What I did not find, and where I looked

- A changed mass, collider box, T-180 tyre value, aero value or brake torque: none. Compared the merged `car.ini`, `colliders.ini`, `tyres.ini`, `aero.ini`, `brakes.ini`, `engine.ini`, `drivetrain.ini`, `suspensions.ini`, `electronics.ini`, `drs.ini`, `ai.ini`, `damage.ini` key by key for all 16 shared cars. The only differences outside suspension, engine curves and final drive are the ones listed above, plus `SCRIPT_INPUTS_REPLAY` gaining two channels (`B/car.ini:6`).
- Mesh colliders and model sizes: not in the text export.
- Jump-jack, downforce or steering numbers in `car_config.lua`: not there in either version.
- A static ride height figure: not in the data.
- The unit of the new "Bumpstop Gap" setup item: not stated (`B/setup.ini:311-320`).
- How `END_RATE` / `BUMPSTOP_GAP` and the new `bumpstops.ini` combine: not in the data.
- Whether the new damper tables act on the protocars: not in the data.
- "Source Off" (the Swordfish, not built): only its `ui_car.json` changed (`diff/names_all.txt`). Not tabulated.
