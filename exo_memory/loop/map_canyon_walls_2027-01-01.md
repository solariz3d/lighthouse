# The canyon walls look like rock, in the hub first (map, librarian, 2027-01-01 11:3x)

**What he will see:** the same walls as on the page, before and after, and the outer ones no longer a sheet, no longer ribbed, no longer smeared. Hub first; the Assetto map is written from it afterwards.

## His words
- 11:12: "i think doing a small visual pass on the hub world/and assetto hub, mostly on the canyons, some are rlly artifical and weird looking" · "we need to first fix the canyons in the hub world bc then it is directly translated into assetto corsa as a map"
- 11:32, to the page and the plan: "HMMM Tht is good, but one thing i will ssay, a lot of walls look like 3d soundtable or somshit"

HIS GO: 11:32, as I read it: the plan is good, and the ribs (read by me as sound panels, a sound wave on its side) come into this round, not after it. Told to him so; if he corrects it, a change follows.

## READ FIRST
1. His words above, and his page: https://claude.ai/artifact/2fNMJeWjCxjbBtptvPYdzj (files in `Z:/consonance/lib-tour-0101/page/`)
2. `exo_memory/research/real_canyon_walls_2027-01-01.md`, then `exo_memory/research/canyon_skylines_2026-12-23.md`
3. The scores, a sentence for each wall: `Z:/consonance/lib-tour-0101/ranking.json`. Worst: w060 w106 w012 w254 w305 w017 w289 w290 w124. Most ribbed: w222 w214 w116 w080 w152 w098. Ours to copy: w089 w198 w280 w149 w150 w157 w283 w046.

## Checked, in T-180 main 12d8c2d9
1. **The sheet.** The plateau's outer edge multiplies the finished height from 1 to 0 over 85 m, so ledges and rubble fall into one drop: `tools/hub-land.cjs:122`, used at `:208`. The same fault was cured in the south: `tools/land/south.cjs:13-15` (walls from the foot inward), and SOUTH takes part at `:122`. 27 of the 34 walls over 450 m score 8 or more.
2. **The ribs.** `flutes`, `tools/hub-land.cjs:102`: two smooth noises, 42 x 1.4 = 59 m and 18 x 1.4 = 25 m, and two cracks, taken off the depth of every wall at `inland`'s end. 67 of 278 judged walls have ribs, pleats or even folds named in their sentence (a word search, not a count by eye).
3. **The cloth.** Beds are made to wander by 13 m and 3.2 m: `app/home/world/outside/landskin.js:111`. Every wall, no new land.
4. **The bars.** `along` slides between two unrelated coordinates where a face turns: `landskin.js:110`. w086 shows it.

## Told by a helper, not opened by me
- 59 of the 304 walls are mostly cause 1. About 18 % of steep ground lies in the blend of cause 4. Cures it would try: for 1, the distance from the edge into `inland`'s depth in place of the product; for 2, flat facets that meet in corners; for 3, out with the 3.2 and the 13 down to about 2; for 4, each side read by itself and then blended, as `wall()` does.
- The bake is about a minute and rewrites `land_1` to `land_4.bin`; afterwards `hub-lake`, `hub-grounds`, `hub-seen`, `shot-sees`, `shows` (MAP.md).
- **The paint is written twice:** `src/export/worldskin.js:211-225` has the same sums, held to the hub's by `test/export_worldskin.test.js`. Causes 3 and 4 are mended in both, or the two worlds part.
- Roads cut in rock (`tools/land/mountain.cjs`, `highrock.cjs`, `stack.cjs`), the dam's walls and the buttes have folds of their own.

## What must hold
- **No road moves, none is buried, none hangs in the air, and nothing that stands on rock floats.** The bake refuses buried tar; no check for a hanging road was found. Rim roads run on the tops that move back: this is the one invisible fault here.
- Inner walls that score 3 or less stay as good.
- The hub's frame rate: no worse. The hub's light is good (his): not touched.
- It is for his eye before any release.

**Wrong if** the same walls, photographed from the same spots and judged by readers who do not know which is which, do not score lower; or the ribs only turn into other ribs; or a road or a building stands other than before.

## Tools
- The same pictures again: the eyes are `Z:/consonance/lib-tour-0101/hub_1.json` to `hub_8.json` and `eyes_all.json`, for the bench `world/map-stills` with `--areas near --stand yes`: about a picture a second. `grid.py`, `rank.py` and `JUDGE.md` stand beside them. Before: `hub/noon1` to `noon8`, `hub/low1` to `low8`.
- Roads and rock: the bench `world/land-from-above`, job profile.

TIER: prove it for the land (roads and footings: not seen at once); check it for the paint — seen at once: yes; cheap to undo: yes, a branch

## Around it
- **Assetto's sliding shadows are not in this.** The test runs now (`exo_memory/research/far_shadows_in_assetto_2027-01-01.md`); its answer follows in its own file. The new Assetto map is written once, after both.
- The game is open for that test until about 12:00: no hidden hub before I say it is closed. Code and the bake can go on.
- Echo waits by his own word to Echo until he lifts it. Alpha has `real`. About 10 % of the week is left until 16:00 (his figure, 11:12).
- Absent: no measured joint spacing for real cliffs; the pictures at low sun are taken and not judged; 18 walls have no clear view at 600 or 1,700 m.
