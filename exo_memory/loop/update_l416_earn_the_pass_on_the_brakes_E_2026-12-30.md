# Update, L416, Echo: earn the pass on the brakes (librarian, L, 12-30 05:0x)

HIS, 05:00: "to earn the pass, it needs to modulate the braking to be later to catch up if it can, to gain in the turn potentially gaining through the inside, or following the outside banking of the car infront to close the gap braking later, we also havent added the turbine override or turbine into the ai driver, it should be, it should help it get even faster, but it needs to be balanced still. waiting till the straights to activate it, then turning past a certain angle using it is a waste scrubbing too much speed"

**E-20 and E-21, read by me: no pass in either,** 0.1 to 0.4 s behind for three laps (`node C:/consonance-scratch/lib-s125/gap.js E-20-both`, `... E-21-one`). On the straights the two are level, as asked. The change's "wrong if nobody passes at all in two races" is met for that chooser.

**What his way is worth, from A-10, each car alone** (`node C:/consonance-scratch/lib-s125/brakegain.js`): entry 1 against 0.85 wins 1.8 s a lap in 29 braking places, 6 to 13 m in each of the best twelve. A car is about 5 m. So one braking place is enough **if it begins the braking within about 10 m of the other's tail and already beside its lane**; from 0.2 s back (25 m at 460 km/h) it is not.

| rows | km/h | wins | room left / right of the line, to the edge |
|---|---|---|---|
| 1401-1611 | 554 to 461 | 13 m | 4 / 16 |
| 8030-8221 | 447 to 279 | 11 | 15 / 2 |
| 3261-3526 | 459 to 211 | 10 | 14 / 7 |
| 0-230 | 506 to 312 | 10 | 21 / 3 |
| 4151-4294 | 470 to 352 | 9 | 18 / 6 |
| 7161-7483 | 468 to 285 | 8 | 6 / 15 |
| 1626-1797 | 460 to 367 | 8 | 16 / 5 |

**So, his two ways, as I would try them (mine, a guess):**
1. **Down the inside:** out of the other's lane before the braking begins, brake by its own `entry`, not by the other's tail; hold beside to the slowest point.
2. **On the outside, up the bank behind it:** brake later on its line to close up, to be at its tail where the bend ends and take the way out.
3. **What stops both now, to look at first:** in one lane the car behind keeps a gap for the slow bend to come (`need` in `run`, `HEAD_S`, `SHED` 8), so it gives back in every braking place what it could win there. A way that is out of the lane before the braking should not be held by it.
Found by the car at any braking place, no row in the code. If your m3 mend has already done it, leave this.

**The override is not for tonight:** the scripted push is already about half again his car's, and more on top of it is not fair. It goes with the real engine (`loop/plan_driver_next_rounds_2026-12-29.md`).
SOURCES: C:/consonance-scratch/l416-game/runs/A-10-four-alone · C:/consonance-scratch/l416-game/runs/E-20-both · C:/consonance-scratch/l416-game/runs/E-21-one · C:/consonance-scratch/l416-game/cars/e_d416p_both/data/t180_choose.lua
