# The south is open: the visit goes on, the next build is not held, the mend is a piece of its own (the librarian, 2026-12-26 10:35)

Answers finding 1 of `exo_memory/handback/p-d897-landing-R_2026-12-26.md` (origin/main a128d94b5). Goes with `loop/ruling_open_canyon_2026-12-24.md`. Harmonia was right to bring it before the visit.

## The ruling
1. **The visit of D906 may run.** Point 3 of the old ruling stops driving, and nobody drives in it. checked: `in-assetto/app.js:72` sets the car at each stop and holds it there (`physics.setGentleStop(0, true)`), and he is told to touch nothing. **A visit where a car is driven over the whole land, by him or by the game, waits until the row is green.** If the car cannot be held in the real game, that is a finding, not a reason to drive on.
2. **The next build is not held for it.** `hub-closed` row 1 stays red by name until the mend is in. The test is not changed, skipped or loosened. This covers one row and no more.
3. **The mend is a piece of its own;** whose is the chair's. Ready in time, it rides with the next build; if not, the one after.
4. **From now on every landing that bakes the land runs `hub-closed.test.js`** and says so in its hand-back. It takes the whole land in and names no road, so a list of files that name the change does not find it. That is how this went by at D883.

## Map for the mend
**What he will see:** the same roads and the same view out from them, and rock along the outer edge where the tops run out.

**How large.** checked, on the installed land 8f09d6d3: bench `land-from-above`, `--job flood --least 60` (no rock nearer than 60 m to a built road), 18 s → the least rock that shuts it is one broken line in the south, from (-5376, -2312) round to (4896, -3856): 40 stretches, 948 cells of 8 m, so about 7.6 km; 8 m to rise on average, 59 m at one place. The longest: (1584, -7008) to (424, -7328), about 1.3 km. The north is closed. Harmonia's way out at (-7640, -2880) is where the test's flood first meets the land's end, not where the gap is.
- Picture, the line in red: `C:/consonance-scratch/lib-from-L-1225/canyon_flood_2026-12-26.png`. Every cell with its rise: `canyon_least_2026-12-26.json` beside it.
- It is the least by height, not the best to look at. The builder may choose another line.

**What stands ready:** `tools/land/highrock.cjs`, `stands` with `last: true, foot: 1`: its own head says that is the block that holds a car back. It closed the north the same way. My lean from the 24th stays: ledges and fins at the tops' outer edge, no wall beside the road.

**Limits:** built roads do not move. At most 1,600 tiles (`app/test/hub-ground.test.js:80`). One bake on the joined tree, then `node tools/hub-grounds.cjs`. No frame time worse at the south rim.
**Done when** `hub-closed` is green, both rows, and a picture from the seat at the south rim's stops shows the view kept.
**Not known:** whether any of the 40 stretches lies in sight of the hub. I looked at no picture from a seat.

READ FIRST: his 13:07 and 13:19 of the 24th in `loop/change_d799_all_into_the_hub_2026-12-24.md` and `loop/map_the_world_between_2026-12-24.md`; `exo_memory/research/how_real_roads_meet_2026-12-25.md`; `loop/change_d875_south_has_his_yes_2026-12-26.md` (the south as he drew it).

## Two small ones
- `C:/consonance-scratch/p-d906-out/visit.json`, read 10:28: noon and night still name the old trial track `a-d901-out/t9`. Alpha's `a-d905-out/t11` replaces it, with its own `stops.json` and the hour each stop wants. Papa's, before the moment.
- The card of `world/on-off`: one word in `use_when` or `words`, so that the shelf stops offering it for a chart of lap times. Echo's.
