# Packet L406, node north: pane A: the north valley joined as he drew it, and the broken joints mended

LAP: L406 — north: the north valley joined as he drew it, and the broken joints mended (graph L410)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: C the corner on top and the east rim; B the west rim; P the flat roads by the power plant, the solar farm and the south gap; A the north valley and the broken joints; O the way down from the east rim; then C joins and bakes once, E drives and times it, Harmonia lands. The speed work (E, O, P) goes first wherever the two meet.

## His words
- **12-25 00:34:** "i noticed when testing on desktop hub, the side roads on top of the canyons are not there"
- **00:42:** "not just the blue circles, but the east and west roads" and "they also need to connect to the rest of the network in ways its drawn"
- **00:49, his yes to the picture you build from:** "that artifact looks decent enough to clean up the flow of the roads and build it"
- 12-24 01:13, to every builder: "simply build it with confidence, thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
**In the north valley every road runs into the next one where his lines touch, and nowhere in the hub does one road break where another begins.**
1. **(4) and the north-east road:** it runs up to 500 m south of his line, with two hard corners. Lay it on his line if nothing that stands is in the way; else join the high canyon to it by a short piece and say so. Then **the high canyon,** 2.6 km, and **its arm to the north road (3):** it ends 80 m under that road, so it needs more road than he drew.
2. **(2): the north descent comes down on to the canyon road,** some 90 m to lose; its lower half zigzags today: smooth it if the rock allows. The canyon road goes on to its end, with its side arm.
3. **The broken joint** at (-76, -867): the town's main street and the road down the river meet 29 degrees apart, 11 m wide against 9. A real curve, the width eased, and the lamps looked at, which change sides there. His name for the picture: "ROAD BUG LOOK FOR INCONSISTENCIES LIKE THIS IN PLAN FOR LAPTOP".
4. **The bench `world/road-joints`** from the librarian's script `exo_memory/research/hub_faults_2026-12-24/road_joints.mjs`, with height and width in it: C runs it over the joined network before the bake. The sweep's other places with it (C:/Consonance/lighthouse/exo_memory/loop/map_hub_faults_2026-12-24-D.md, 3): look before mending.

**Wrong if** he lays his drawing over the hub and one line of it has no road, or two lines that touch on his drawing do not touch in the hub; or he sees one ladder twice; or the rim reads as a table with a road on it.

## Known
- **The picture: `C:/consonance-scratch/lib-l406/network_todo.jpg`.** Look at it first, closely. Black is built, green is to build, the numbers are the meeting points; their places and heights stand in the map's table.
- The lines in metres: `exo_memory/loop/map_l406_his_network_to_build_2026-12-25.json`, keys `the high canyon`, `the high canyon, arm to the north road`, `north descent, down to the canyon road`, `north-east canyon, to its end`, `north-east canyon, side arm`. **They are his hand, not the road:** keep every bend, its order and every meeting point, take out the shake of the pen. Every curve eases in and out and one bend runs into the next (the map, "The flow", has the radii by class). Not too even either.
- **First the line, then the rock:** lay your cleaned line over his drawing and put one row on the board, first words "LINE L406:", with the picture's path. Nobody waits for a yes on it.
- **A meeting point is one place:** the table's place and height hold. Whoever must move one says so on the board to the seat on its other side, before building on it.
- The kit is C's: `app/home/world/outside/high_line.js` (`highLine`, `MEETS`), `tools/land/highrock.cjs`; stacks with `stack_line.js` and `tools/land/stack.cjs`. One `_line.js` a road; its row in `network.js` and in `ROADS` of `tools/hub-land.cjs` (the last cut wins where two meet). Add rows, move none: five seats write there tonight and C joins them.
- Look before laying: small places, marker posts and lamps may stand on the line (`areas/`, `roadside/`).
- **No baked land file on your branch.** Trial bakes go to scratch. Fine ground only beside the bed. Say your tiles and MB; nothing is left out to save them, the land may take a third file.
- **If the builder's checks are not handed on when this comes:** what needs 20 minutes more, finish; what needs longer, commit and set aside, and take this first.
- C built the climbs here and has the north rim tonight: the descent below the mesa and the north-east road are yours, the rim is C's.

**READ FIRST,** and name in the hand-back what you opened:
1. C:/Consonance/lighthouse/exo_memory/loop/map_l406_his_whole_network_2026-12-25.md, whole.
2. `exo_memory/handback/p-d799-roads-C_2026-12-24.md`: how a road and its ground go in.
3. `exo_memory/research/roads_for_real_cars_2026-12-24/02_geometry_for_speed.md`, 392 to 428; `exo_memory/research/land_shaped_for_roads_2026-12-23.md`, 49 to 135.
4. C:/Consonance/lighthouse/exo_memory/loop/map_hub_faults_2026-12-24-D.md, 2 and 3.

## Yours
These lines, `northfoot_line.js` below the mesa, `northeast_line.js`, the joints' rows, the new bench.
**Helpers:** one the high canyon and its arm; one the bench and the sweep; you the descent, the north-east road and the joint.
Aim: 75 minutes, and not past 03:20. At the end of the time hand on what stands whole, with the rest named: no road goes in with a loose end.

## How
- Code: new worktree `C:/consonance-scratch/a-l406-north`, branch `a-l406-north`, from `C:/Users/zackn/Downloads/t180-track-builder` at 29eb311e (main). A commit for each road.
- Record: `C:/consonance-scratch/a-l405-rec`, branch `a-l406-rec`, where tonight's other work of yours lies: go on with it, and commit before you hand on. Pictures and trial bakes: `C:/consonance-scratch/a-l406-out/`.
- **Benches:** `world/land-from-above` (profile, heights, flood, picture, sight; no browser, a second or two) for the line and the ground; `world/map-stills` from the seat and from the air. One look at what he will see. What a bench lacks becomes a setting of it, never a loose script. No test is ordered; Harmonia runs the suite once.
- **The machine:** look for `C:/Consonance/data/heavy-run.hold` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. A bake and every browser go through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, from your own checkout, ending by itself within 6 minutes. One browser of ours at a time; none while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core`.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l406-north-A_2026-12-25.md`, a first block of 15 lines at the most: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; a table: length, steepest, tightest, from and to with the height at each end; `flood`; the line over his drawing; from the seat and from the air; each mended joint before beside after; what is weakest; the changelog line, and one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`; your line for `exo_memory/map/A.md` goes in that file. GREEN means the branch can be merged. This BASE line only:
    BASE: C:/consonance-scratch/a-l406-north 29eb311e78e932896adb75129501f3371a749ef2

BASE: C:/consonance-scratch/a-l406-north 29eb311e78e932896adb75129501f3371a749ef2
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_l406_his_whole_network_2026-12-25.md, C:/Consonance/lighthouse/exo_memory/handback/p-d799-roads-C_2026-12-24.md
NEXT: A hand_on exo_memory/handback/p-l406-north-A_2026-12-25.md when the valley is joined at 2, 3 and 4 and the joint is mended
