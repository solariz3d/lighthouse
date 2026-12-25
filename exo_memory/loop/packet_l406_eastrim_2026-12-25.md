**STOPPED at his word, 12-25 00:39: "no those roads arent right stop". Not an order. Never delivered; the old lines are not what he means.**

# Packet L406, node eastrim: pane A: the road along the canyon's east top

LAP: L406 — eastrim: the road along the canyon's east top (graph L409)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: A the east rim now (the builder's checks wait behind it); C the west rim, after the lamps; O the road joints and the two roads behind the power plant, after the even step; then one bake for all of it. Speed (E, O, P), the new cars' sound (B) and the lamps (C) run beside it.

## His words
- **12-25 00:34:** "i noticed when testing on desktop hub, the side roads on top of the canyons are not there"
- 12-24 04:58, with his drawing: "the red roads scale the canyons on both sides and come back down, it was hard to draw but each one should properly scale by using the same hairpin turns on the environment to build it up right, also one road leads to the south of the military airfield"
- 12-23 07:24: "i like the hairpins roads looks more natural, however one thing that doesnt is the top, the peak of the canyons from the picks looks too like, it just all stops and becomes straight unnaturally like it hit a limit, you know?"
- 12-24 01:13, to every builder: "simply build it with confidence, thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
**He comes out on top of the east climb and the road goes on along the rim, over the solar farm and the side canyon, to the river road, and down the south face to the south loop.** A stack is no ladder: legs unlike in length and grade, turns on ledges, one long leg that swings out and comes back; round open hairpins, never points. The rim rolls and has places to stop at its edge; it is no table with a road on it.
In steps, each a drive that stands by itself, a commit each:
1. **The rim, 11.1 km:** from the top of the east climb (-3200, 2540), 196 m, where the north rim ends too, up to the rim (300 to 440 m), past the deep cut near (-4487, 1509), down to 190 m in the side canyon and up again, to the river road's round at (-4822, -2875), 431 m, which has waited for it.
2. **The spur, 0.3 km,** from the side canyon to the end of the solar farm's east arm (-4594, -1591): the road can be joined half way.
3. **The way down, 2.9 km:** 410 m down the south face, a stack, to the south loop near (-3821, -3577).

**Wrong if** he drives up and the road ends at nothing; or he sees one ladder twice; or the rim reads as a table with a road on it; or a car can leave the map (`flood` must say `edge cells 0`).

## Known
- His lines in metres: `exo_memory/loop/map_l406_roads_not_built_2026-12-25.json`, keys `east rim north`, `east rim, way down`, `to the solar farm arm`. [x, z], west is +x, north is +z. Drawn by hand, good to about 40 m: **every bend he drew is there, in its order; the rock decides the rest.**
- Where the north rim, the east climb and yours meet at (-3200, 2540): `exo_memory/handback/p-l405-eastclimb-E_2026-12-24.md`, `outside/eastrim_line.js`, `north_line.js`. In `ROADS` the last one cut wins the ground where two meet.
- C has the west rim and wrote the kit: ask C on the board, short; C is on the lamps until about 01:15.
- **The builder's checks (graph L408) wait until this is handed on.** If you have begun them, commit and leave them.
- The kit: `app/home/world/outside/high_line.js` (via points, heights, `joins`, `MEETS`) with `tools/land/highrock.cjs`; stacks by `stack_line.js` with `tools/land/stack.cjs`. The rows go in `outside/network.js`; each road its own `_line.js`.
- Look before laying: marker posts and small places between the roads (`areas/`) may stand on the line.
- **Size:** the land is 9.38 MB a file today and we count to 10: about 1.2 MB in all for every new road. Coarse ground along the rim, fine only at a stack or a crossing. Say your tiles and MB in the hand-back; if it will not fit, say so before the bake, for his roads come before that limit.

**READ FIRST,** and name in the hand-back what you opened:
1. C:/Consonance/lighthouse/exo_memory/loop/map_l406_canyon_top_roads_2026-12-25.md, whole.
2. C:/Consonance/lighthouse/exo_memory/loop/map_l405_climbs_2026-12-24.md, whole: both roads place by place; its newer sections at the end win.
3. C:/Consonance/lighthouse/exo_memory/loop/change_l405_climbs_follow_the_rock_2026-12-24.md: the rock decides where a climb goes.
4. `exo_memory/handback/p-d799-roads-C_2026-12-24.md` and `p-d799-river-C_2026-12-24.md`: the newest climbs, how they were laid and what the bake costs.
5. `exo_memory/research/land_shaped_for_roads_2026-12-23.md`, 49 to 135.

## Yours
New `_line.js` files for these roads, their rows in `network.js` and `hub-land.cjs`, the rock they need in `tools/land/`; `high_line.js` only by adding.
**Helpers:** one the way down as a stack, one the side canyon's crossing; you the rim. Agree the meeting places and heights first.
Aim: the rim by 02:30, all by 03:30. At the end of the time hand on what stands whole, with the rest named.

## How
- Code: new worktree `C:/consonance-scratch/a-l406-eastrim`, branch `a-l406-eastrim`, from `C:/Users/zackn/Downloads/t180-track-builder` at 29eb311e (main). Commit in steps as above. **No baked land file on the branch:** your trial bakes go to scratch, `C:/consonance-scratch/a-l406-out/`.
- Record: `C:/consonance-scratch/a-l405-rec`: see that nothing uncommitted lies in it, then branch `a-l406-rec` (new from 26a6ad4beb398a52c2b51b0809f2fcf17b4e7ee5, or go on with it if you made it tonight). Commit before you hand on.
- **Benches:** `world/land-from-above` (profile, flood, picture, sight; no browser, a second or two) for the line and the ground; `world/map-stills` for what he sees, from the seat and from the air, one look. What a bench lacks becomes a setting of it. No test is ordered; Harmonia runs the suite once.
- **The machine:** look for `C:/Consonance/data/heavy-run.hold` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. A bake and every browser go through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, from your own checkout, ending by itself within 6 minutes. One browser of ours at a time; none while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core`.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l406-eastrim-A_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; a table of length, steepest, tightest, from and to; `flood`; pictures from the seat and the air; what is weakest; the changelog line, and one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`; your line for `exo_memory/map/A.md` goes in that file. GREEN means the branch can be merged. This BASE line only:
    BASE: C:/consonance-scratch/a-l406-eastrim 29eb311e78e932896adb75129501f3371a749ef2

BASE: C:/consonance-scratch/a-l406-eastrim 29eb311e78e932896adb75129501f3371a749ef2
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_l406_canyon_top_roads_2026-12-25.md, C:/Consonance/lighthouse/exo_memory/loop/map_l405_climbs_2026-12-24.md
NEXT: A hand_on exo_memory/handback/p-l406-eastrim-A_2026-12-25.md when the rim and the way down stand, or the rim alone with the rest named
