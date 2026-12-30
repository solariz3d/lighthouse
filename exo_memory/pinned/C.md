# C's carry, 2026-12-30, on D (rewritten whole: git has the older one)

**How to work here**
- Heavy runs: only through `node <lighthouse>/consonance/tools/heavy-run.js (on D `C:/Users/nname/Desktop/lighthouse`, on L `C:/Consonance/lighthouse`) --run --priority belownormal --cmd "<what>" -- <program>`, one of mine in line at a time, never nohup. Say how much memory it takes and measure it: opening the whole world is 5 GB, a big place 8 to 13.
- Before anything, small ones too: `heavy-run.js --status`. An exclusive hold or `acs.exe` open: run nothing. Write it as `--status >/dev/null && <run>`.
- The app stops waiting background runs when memory is short: write scripts that take up where they stopped.
- A wrapper must hand back the exit code. Remove the old output before a run that should write it.
- Edit CRLF files by a node script that counts its matches. A syntax check does not see a name never imported.
- Write as few pieces as the packet names; tests are run by Harmonia, but a "prove it" piece runs its own.
- Pictures of real places stay in scratch. On D: pictures and evidence to `Z:/consonance/c-<lap>`.

**Newest: D996 `feet`** (`handback/p-d996-feet-C_2026-12-30.md`), ASSETTO, driver repository `c-d996-feet` 5180a3a in `C:/consonance-scratch/c-d994`, records `c-d988-rec` (branch `c-d996-rec`): the hold planned from the car's measured push, the kick table as it is for our car (file `Z:/consonance/c-d996/t180_car_ours.txt`), one gear and 0.3 gas until a landing settles, Bravo's press rule. Not driven: read `JMP|...|came` first, Sakura above all (sum 1.8 m too high). Tools in `Z:/consonance/c-d996`: `data.js` (a real jump out of record and log), `trip.js`, `fit.js`, `air_all.sh`, `lap3.sh`, `hunt.js`. Shell output is trimmed there: read long files with Read. NEXT: Echo joins.

**Before it: D995 `land`** (`handback/p-d995-land-C_2026-12-30.md`), ASSETTO, driver repository `c-d995-land` b9ca44d in `C:/consonance-scratch/c-d994`, records `c-d988-rec` (branch `c-d995-rec`): braking between the hops after a touch, a softer touch, the gear before a lip. None of it driven yet: read the first 1.5 s after the touch, and the slide. Tools in `Z:/consonance/c-d995`: `flight.js`, `hop.js`, `look.js`, `heat.js`. `real_lap` knows no springs and does not fly the car: landings from `air_try` only. NEXT: Echo joins.

**D994 `jump`** (`p-d994-jump-C`), 06cc3fb: flown once in the game, 0.55 s at 368 km/h, foreseen 18.9 m, came 18.6.

**D993 `gears`** (`p-d993-gears-C`), `c-d993-gears` 8e1c339: a change is left alone in neutral.

**Before it: D992 `wheels`** (`p-d992-wheels-C`), driver branch `c-d992-wheels` 24176a5: `wheels_car.js`, `t180_wheels.lua`, four wheels to 40 degrees; fast enough in the second drive.

**D991 `slot`** (`p-d991-slot-C`): the standing tests. Over 40: torque on the hub, `Z:/consonance/c-d991/run5`, not run.

**L417 `feet`** (`p-l417-feet-C`): `t180_feet.lua`, bench `feet_bench.js` (needs his recording and the car's data folder).

**L416 `passes`, `room`** (`p-l416-passes-C`, `p-l416-room-C`), landed. **Bench `world/race-paths` owes two mends:** `run.js`:45 names the car by `passes[0]`, not by the pass nearest `m.t`; lap 1's first 500 m from the grid read as another way.

**D990 `far`** (`p-d990-far-C`), T-180 `c-d990-steps` 1a294ec5 in `C:/consonance-scratch/c-d988`. Whole map `Z:/consonance/c-d990/map`, not laid in, not seen in the game. One part again: `again.cjs`, then `goon.sh` there.

**Before it, each in its hand-back:** L415 `rule`, L414 `feel` and `car`, L413 `things`, D989 `laying` and `looks` (VISIT OWED, `Z:/consonance/c-d989/visit/both.json`), D988 `faults`, `shots`. Your own `MAP.md` rows go in the branch before hand_on.

**Never pushed:** `c-d982-songs` 028f7e0a, `c-d982-his` b5ad6e0a. Before any T-180 push: `node C:/consonance-scratch/c-d982-out/push-check.cjs <checkout> <commit>` (on D).

**Open, his:** the south rim's two bridges stand OFF (`rim_bridges/way.js` STAND) unless a later lap says otherwise. The near plants in the game stand still: the wind (`look/wind.js`, mine) was taken off by Echo because the game hid them; `[GRASS_FX]` with an empty `ORIGINAL_GRASS_MATERIALS=` draws them, moving not seen.
