**STOPPED at his word, 12-25 00:39: "no those roads arent right stop". Not an order. Never delivered; the old lines are not what he means.**

# Packet L406, node westrim: pane C: the road along the canyon's west top

LAP: L406 — westrim: the road along the canyon's west top (graph L409)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: A the east rim now (the builder's checks wait behind it); C the west rim, after the lamps; O the road joints and the two roads behind the power plant, after the even step; then one bake for all of it. Speed (E, O, P), the new cars' sound (B) and the lamps (C) run beside it.

## His words
- **12-25 00:34:** "i noticed when testing on desktop hub, the side roads on top of the canyons are not there"
- 12-24 04:58, with his drawing: "the red roads scale the canyons on both sides and come back down, it was hard to draw but each one should properly scale by using the same hairpin turns on the environment to build it up right, also one road leads to the south of the military airfield"
- 12-23 07:24: "i like the hairpins roads looks more natural, however one thing that doesnt is the top, the peak of the canyons from the picks looks too like, it just all stops and becomes straight unnaturally like it hit a limit, you know?"
- 12-24 01:13, to every builder: "simply build it with confidence, thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
**He comes out on top of the west climb and the road goes on: up to the rim, along it over the airfield with the edge of the world on the other side, and down to the gooseneck.** A stack is no ladder: legs unlike in length and grade, turns on ledges, one long leg that swings out and comes back; round open hairpins, never points. The rim rolls and has places to stop at its edge; it is no table with a road on it.
In steps, each a drive that stands by itself, a commit each:
1. **The climb goes on first:** the west climb stops on a bench at (4695, -488), 197 m, and the rim is over 400.
2. **The rim:** 310 to 460 m high nearly all the way, two dips, a ravine near z -2130 (a bridge or a dip: your eye).
3. **The way down, a stack:** 430 m, to the gooseneck road at (3100, -4577). 8.5 km in all.

**Wrong if** he drives up and the road ends at nothing; or he sees one ladder twice; or the rim reads as a table with a road on it; or a car can leave the map (`flood` must say `edge cells 0`).

## Known
- His lines in metres: `exo_memory/loop/map_l406_roads_not_built_2026-12-25.json`, key `west rim`. [x, z], west is +x, north is +z. Drawn by hand, good to about 40 m: **every bend he drew is there, in its order; the rock decides the rest.**
- The west climb and its lookout: `exo_memory/handback/p-l405-westrim-E_2026-12-24.md`, `outside/westrim_line.js`, `tools/land/westrim.cjs`.
- A has the east rim since 00:45 and asks you about the kit; O has the road joints and the two roads behind the power plant, near your foot of the climb.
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
New `_line.js` files for this road, its rows in `network.js` and `hub-land.cjs`, the rock it needs in `tools/land/`; the kit is yours.
**Helpers:** one the way down as a stack, one the climb from the bench to the rim; you the rim. Agree the meeting places and heights first.
Aim: the rim by 03:00, all by 04:00. At the end of the time hand on what stands whole, with the rest named.

## How
- Code: new worktree `C:/consonance-scratch/c-l406-westrim`, branch `c-l406-westrim`, from `C:/Users/zackn/Downloads/t180-track-builder` at 29eb311e (main). Commit in steps as above. **No baked land file on the branch:** your trial bakes go to scratch, `C:/consonance-scratch/c-l406-out/`.
- Record: `C:/consonance-scratch/c-l405-rec`: see that nothing uncommitted lies in it, then branch `c-l406-rec` (new from 26a6ad4beb398a52c2b51b0809f2fcf17b4e7ee5, or go on with it if you made it tonight). Commit before you hand on.
- **Benches:** `world/land-from-above` (profile, flood, picture, sight; no browser, a second or two) for the line and the ground; `world/map-stills` for what he sees, from the seat and from the air, one look. What a bench lacks becomes a setting of it. No test is ordered; Harmonia runs the suite once.
- **The machine:** look for `C:/Consonance/data/heavy-run.hold` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. A bake and every browser go through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, from your own checkout, ending by itself within 6 minutes. One browser of ours at a time; none while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core`.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l406-westrim-C_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; a table of length, steepest, tightest, from and to; `flood`; pictures from the seat and the air; what is weakest; the changelog line, and one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`; your line for `exo_memory/map/C.md` goes in that file. GREEN means the branch can be merged. This BASE line only:
    BASE: C:/consonance-scratch/c-l406-westrim 29eb311e78e932896adb75129501f3371a749ef2

BASE: C:/consonance-scratch/c-l406-westrim 29eb311e78e932896adb75129501f3371a749ef2
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_l406_canyon_top_roads_2026-12-25.md, C:/Consonance/lighthouse/exo_memory/loop/map_l405_climbs_2026-12-24.md
NEXT: C hand_on exo_memory/handback/p-l406-westrim-C_2026-12-25.md when the rim and both ways up stand, or the rim with the rest named
