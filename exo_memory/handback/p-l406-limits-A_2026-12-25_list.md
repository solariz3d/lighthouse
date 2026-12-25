# The builder's limits that rest on the old car (L406 limits, pane A, 2026-12-25)

> **Corrected by A, 2026-12-25 02:30. Three things below are wrong, and the text is left as it was written at 00:55 so the correction can be read against it.**
> 1. **"82 for the old car, 126 for the new" (table row 2, the second and third bullets, and "The change as I had decided it", item 1) does not stand.** I took the ray's start as 0.335 m over the road at rest, from a comment in one car's suspension file. Two files of the cars say otherwise: the model sits 0.4 m under the physics body (`B/car.ini:12`), and the cars' own opponent script holds the model's origin 0.05 m over the road (`B/script_opponent.lua:8`, `:571`), so the body rides near 0.45 m. The old ray started at the body and read about 0.45 m: **the old car had the full 200**. The new ray starts 0.4 m above the body and reads about 0.85 m: **the new car gets about 115 of its 150**, inferred, with no reading in the game behind it. This is the second look's finding (`exo_memory/research/t180_v013_against_the_builder_2026-12-25/second_look/11_critic.md`, 2a), which I checked against those lines and now hold.
> 2. **"Measured 0.32 m on a run-up" was not a measurement.** `exo_memory/handback/p-d692-p4b-P_2026-12-03.md:133-136` lists it under what that model ASSUMED, worked from the wheel centres.
> 3. **The plan at the end (a hold with the body's wing in it, capped by today's line) was not built.** It rested on point 1. What was built is in `p-l406-limits-A_2026-12-25.md`: two lines, red by all 150 and amber by the 115, and the wing stays uncounted as it always was.
>
> The rest of the list stands: the figures the source settles, the limits that need his laps, and the cars beside the Mach 6.

The checker's figures are in `src/validate/limits.js` of T-180 main 29eb311e. "Old" is the cars' public source at tag v0.12.0 (0cba88bd), "new" is tag v0.13.0 (431aa8e4), both of github.com/ohyeah2389/Assetto-T-180, cloned to `C:/consonance-scratch/a-l406-out/t180-cars-src-v012` and `…/t180-cars-src`. `B/` is `Source/base/data/`, `M6/` is `Source/ohyeah2389_t180_mach6/data/`. The installed old cars are packed (`data.acd`) and were not opened.

Two reports stand behind this list: `C:/consonance-scratch/a-l406-out/car-source-old-new.md` (every figure, old beside new) and `C:/consonance-scratch/a-l406-out/limits-readers.md` (every reader of the limits).

## Settled by the source: these change

| `limits.js` | what | old figure | new figure | new source, file:line |
|---|---|---|---|---|
| 49 | downforce, N per m/s of speed | 200 | **150** at most | `B/script.lua:497` (old `B/script.lua:379`) |
| 49 | the same, at the height where the road lets go of the car | 82 (the check wrote 200) | **126** | `B/script.lua:490`; origin 0.335 m over the road: `B/tyres.ini:20` and `B/suspensions.ini:21` |
| 49 | mass, kg | 850 | 850 (all 13 T-180 cars) | `B/car.ini:14` |
| 42 | the ray: ahead of the origin, m | 1.0 | **0** | `B/script.lua:483-485` (old :377) |
| 42 | the ray: length, m | 1.0 | **2.0** | `B/script.lua:487` |
| 42 | suction: full within, none at, m | 0.5, 0.9 | 0.5, **2.0** | `B/script.lua:490` (old :378) |
| 42 | the stall: force falls from a reading of 0.5 m to none at 0.4 m, and turns to lift below it | none | **new** | `B/script.lua:493` (AI cars: never below zero, :494) |

- **The drift angle changes nothing.** The term is fixed at 1.0 in both versions (old `B/script.lua:382`, new :506). The brief had it as a change; the cars' own changelog says so too (`CHANGELOG.md:258`, `:318`), and the code does not.
- **"200" was never the old car's figure where it matters.** The suction reads the height of the car's origin over the road. Where the road lets go of the car the origin is about 0.335 m up (measured 0.32 m on a run-up, `exo_memory/handback/p-d692-p4b-P_2026-12-03.md:135`), and there the old car made 82 N per m/s and the new one makes 126. The old 200 held only for a car pressed 0.23 m down. So the new car holds on better when it is light and worse when it is pressed.
- **The stall acts only on a pressed car:** origin under 0.10 m, which the springs reach at about 9 g of load into the road. It never acts where the car is about to leave, so the hold checks need nothing for it. It lowers the load a pressed car carries, by about 3 g near the chassis line, so the load lines below warn early.
- **Not counted by the check, the same in both versions:** the body's own wing (`B/aero.ini:4-15`, 0.679 at level in `B/wing_body_AOA_CL.lut:33`): about 1 g at 100 m/s, growing with the square of speed. Its direction is inferred from how the game reads such a file; flights measured the same size.

## Proven by his own driven laps: needs his laps on the new car, and the figure stays

| `limits.js` | what | figure | what the new source says about it |
|---|---|---|---|
| 13 | suspension runs out | 25 g | springs, travel, end stop, tyres, mass and collider unchanged (`B/suspensions.ini:59-69`, `B/colliders.ini:7-8`); the bump stop is now a table (`B/bumpstops.ini:4-9`) |
| 18 | load on the chassis | 40 g | same geometry; the stall presses the car about 3 g less there, so 40 warns early |
| 25 | wall swerve | 60°, 3 g, 1 g | grip files unchanged; needs a lap |
| 29 | highest load survived | 90 g | cannot be read from a file |
| 33-34 | sustained load | 55 g for 0.5 s | cannot be read from a file |
| 37 | fall in a jump | 3.2 to 6.3 g | the jump's law is rewritten (`B/script_jumpjack.lua:288`, `:157-160`), the burner is 6,000 N where it was 2,500 (`B/script_turbojet.lua:149-151`), and suction now reaches 1.6 m under the car: flights will differ |
| 52 | deepest reachable landing | 10°, 6.5 g, 375 km/h | rests on the flights above |
| 75 | top speed | 970 km/h | the geared ceiling is the same, 971 km/h (`M6/engine.addon.ini:3`, `B/ratios.rto:23`, `M6/final.rto:13`); whether the new car reaches it on gas alone is not settled |
| 78 | design speed | 460 km/h | a middle value of old laps |
| 82 | full-throttle acceleration | 24.7 m/s² at 100 km/h falling to 11.5 at 750 | **too high for the new car on gas alone:** torque 820 → 432 Nm (`M6/power.lut:7-8`), boost 1.0-2.0 → 0.5-1.5 (`B/script_turbojet.lua:171`), thrust × 1.5 → × 3.15 (`M6/car_config.lua:19`). A model puts it at 0.52 to 0.62 of the table from 250 to 750 km/h, and 0.73 to 0.94 with the burner held. The direction is sure, the size is a model |

- **The acceleration is the one that errs on the dangerous side.** On a closed lap the check takes the car's speed from this table. A slower car arrives at a loop after a slow stretch with less speed than the check believes.

## Not the car's

`seamP90Deg` 5.9° (56, the proven tracks' meshes), `stackedM` 2 m (60), `overheadM` 1 m (63, the car's box is unchanged), `steepDeg` 50° (69, the game's tyres). `nearEdgeM` 1 m (66) is information only; its comment names the old ray's reach.

## The cars beside the Mach 6

No T-180 car overrides the downforce, the ray, the stall or the mass, so none is worse at holding the road. They differ in torque, thrust and gearing (table in `car-source-old-new.md`, section 4); two have a shorter wheelbase since 0.13.

## Where this stands (set aside at 00:55 for the north valley, by the chair's order; the checks stay A's)

**Done:** this list, and the two reports beside it (`p-l406-limits-A_2026-12-25_car-source-old-new.md`, `p-l406-limits-A_2026-12-25_limits-readers.md`).
**Not done, all of it still to do:** no line of the builder is changed (worktree `C:/consonance-scratch/a-l406-limits`, branch `a-l406-limits`, clean at 29eb311e); no test was run; his saved tracks were not opened.

**The change as I had decided it, so the next waking can build it without deciding again:**

1. **The hold** (what keeps the car on where the road lets go), one function in `limits.js`, `holdAccel(car, v)` in m/s²: the smaller of
   - `d·v + k·v²`, with `d` = 150 × suction ÷ 850 = 0.1488 (suction (2.0 − 0.735) ÷ 1.5 = 0.843 at a reading of 0.4 + 0.335 m), and `k` = 0.00089 per metre for the wing (the size flights measured; the files give 0.00098);
   - `D·v`, with `D` = 200 ÷ 850 = 0.2353: today's line, which his full-speed laps on the old car proved. The new car pulls harder than the old one at that height (126 against 82), so the line stays as a ceiling until laps on the new car say more.
   - The two meet at 97 m/s (350 km/h). Below it the check gets stricter; above it nothing changes. So nothing red today turns good, and a level ceiling holds from 182 km/h where the check says 150 today.
   - A car given as `{ nPerMps, massKg }` alone must behave as now (no wing, no ceiling, suction full), so the old car can be run beside the new one.
2. **Its readers,** each one line: `src/validate/index.js:330` and `:373` (the load with the downforce), `:359-361` (the speed a road facing the ground holds from: solve both branches, keep the rule that only a road curving away can be red), `src/core/finish.js:160-164`, `src/core/level.js:93`. At top speed `level.js` comes out the same as today.
3. **The ray:** `downforceRay` becomes up 0.4, ahead 0, length 2.0, full within 0.5, none at 2.0, with the stall's three heights. The gap check's cast and reach (0.4 up, 1.0 long, 1.0 across) go into a field of their own, read by `raygap.js:186` and `:216`, `src/validate/index.js:446`, `src/export/pitlane.js:142` and `src/core/document.js:153` and `:476`, so the gap check finds exactly what it finds today. A longer cast would call more edges gaps, while the new car loses less over a shallow hole: the check would move the wrong way. Words to mend: `src/validate/index.js:132` and `:145-149`, the header of `raygap.js`.
4. **Tests,** red first: a level upside-down road at 165 km/h (good today, red after); the figures of the new ray and of the hold pinned (none is pinned today). `test/validate_fullspeed.test.js:62` (6.46 g at 970 km/h) should stand unchanged; its row at `:85` (150 km/h) changes to 182 by name. The fixtures near the hold limit are listed in the readers' report, section 4.
5. **His saved tracks:** 17 files in the app's `tracks` folder, read only, today's car beside the new one through `validate` with `opts.car` (the readers' report, section 6, has the call; it was not run).

**Weakest:** the wing's pull is taken from the cars' files and one flight figure; nobody has seen it hold a car on an upside-down road. The acceleration table stays too high for the new car on gas alone.

## My own correction

At 00:55 I worked the origin's height as 0.455 m from memory of how the game reads `BASEY`. The cars' own file states the rule the other way (`Source/ma_proto_uniron/data/suspensions.ini:15`, old tree), and a measured run-up gives 0.32 m. 0.335 m stands.
