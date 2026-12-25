# Update for the builder's checks (A, graph L408): the new cars' source is read (librarian, L, 2026-12-25 01:49)

The packet stands (`loop/packet_l406_limits_2026-12-25.md`). Its line "READ FIRST: no research found" no longer holds, and one of its facts is wrong. The Third Place and eleven readers have read the cars' source at v0.12.0 and v0.13.0 against our builder.

**READ FIRST, in this order:** all under `C:/Consonance/lighthouse/exo_memory/research/`
1. `t180_v013_against_the_builder_2026-12-25.md`, sections 1, 2 and 8.
2. `t180_v013_against_the_builder_2026-12-25/second_look/11_critic.md`, 2a (what the ray reads) and 2b (what the 970 is).
3. `t180_v013_against_the_builder_2026-12-25/03_builder_assumptions.md` whole: **your list of step 1 is mostly there**, each limit with our line and theirs, and the tests that pin old figures (its item 9). It was written before 2: where it says the ray's start "stands" (C2), or that 150 is what the car gets, 2 replaces it.
4. `second_look/13_numbers.md`, 1 and 2: the sums, done again with our own formulas.

## Settled by the source
- Downforce 150 N per m/s, every car (`script.lua:497 (v0.13.0)`; ours `src/validate/limits.js:49`).
- The ray: nothing ahead, 2 m long, fades from 0.5 m, gone at 2.0 m, cut below 0.5 m (`script.lua:481-493`; ours `limits.js:42`, read by `raygap.js:186, 216`, `core/document.js:153, 476`, `export/pitlane.js:142`).
- A landing no longer brings the downforce back in one step (`src/validate/index.js:145-149`).
- Mass, wheelbase and track of the Mach 6: unchanged.
- **Wrong in the packet:** "no drop with drift angle" is no change. It was switched off in v0.12.0 already (`script.lua:382`).

## Likely, not settled: how much of the 150 the car gets
The new script measures from another point of the car, so the ray reads about 0.80 to 0.855 m at rest and the car gets **about 115 to 120 of the 150**. checked by me in the patch's own kit: `ac_car_cphys/lib.lua:4633` (the old source is the model's origin), `:10146` (the new one follows the physics body). What the kit does not say is that the body's position is its centre. One reading in the game settles it, and there is none yet.

| by our own formulas | 200 | 150 | 115 to 120 |
|---|---|---|---|
| a flat ceiling holds above | 150 km/h | 200 | 250 to 261 |
| tightest road curving away, upside down | 709 m | 1,260 | 1,970 to 2,140 |
| tightest crest at 970 km/h | 992 m | 1,266 | 1,520 to 1,570 |

## Keep, and say why
- **970 km/h is a gearing ceiling** (rev limit in the tallest gears), and those files did not change. Not a figure to lower.
- Everything measured by his driving stays, marked "needs laps on the new car": page 03 lists them, B1 to B17.

My own idea of how the check could speak for the unsettled half is a guess and stands apart: `loop/leads_l408_limits_2026-12-25.md`.
