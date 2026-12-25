# Packet L406, node joints: pane C: the broken road joints, and the bench that finds them

LAP: L406 — joints: the broken road joints, and the bench that finds them (graph L410)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B each car its own start; C the road joints and their bench. Speed runs beside it (E, O, P), and A has the builder's checks. The canyon-top roads are stopped at his word: nobody builds one.

## His words
- **12-24 23:15,** the name he gave his picture: "ROAD BUG LOOK FOR INCONSISTENCIES LIKE THIS IN PLAN FOR LAPTOP"
- 12-23 07:24: "i like the hairpins roads looks more natural, however one thing that doesnt is the top, … it just all stops and becomes straight unnaturally like it hit a limit, you know?"
- 12-24 01:13, to every builder: "simply build it with confidence, thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
**He flies over any crossing in the hub and one road runs into the next without a kink, a step or a bitten edge.**
1. **The town's main street and the road down the river,** at (-76, -867): 29 degrees apart and 11 m wide against 9. Bring the river road in along the street's own line with a real curve, the width eased over some metres, and look at the lamps, which change sides there.
2. **The sweep's others:** the mountain road and the lookout's way back, 8 degrees at (-1622, -842); sharp points at (285, 1707), (2883, -3628), (1644, -5960). Look before mending: at points a few metres apart 12 degrees may be a fair bend.
3. **The bench `world/road-joints`** from the librarian's script, with height and width in it, so that a new road passes it before it is baked.
4. The town's side streets have ragged edges and dark crossings in his picture. If the cause shows in ten minutes, mend it; if not, name it.

**Wrong if** he flies over a crossing and sees an edge that steps, a kink, or a road that ends at another's side without meeting it; or a car can leave the map (`flood` must say `edge cells 0`).

## Known
- Cause and places: the map below, 2 and 3. His picture: `exo_memory/research/hub_faults_2026-12-24/road_joint.jpg`; the script: `exo_memory/research/hub_faults_2026-12-24/road_joints.mjs`.
- **No baked land file on the branch.** A bake adds 18 MB to the public history for good, and his canyon roads are being mapped anew: one bake for all, at the end. Your trial bake goes to scratch, with its MB said. If no roads come by about 04:30, I give the bake its own order.

**READ FIRST,** and name in the hand-back what you opened:
1. C:/Consonance/lighthouse/exo_memory/loop/map_hub_faults_2026-12-24-D.md, 2 and 3.
2. `exo_memory/research/land_shaped_for_roads_2026-12-23.md`, 49 to 135.
3. Your own `exo_memory/handback/p-d799-roads-C_2026-12-24.md`, for how a line and its bake go.

## Yours
`app/home/world/outside/network.js` and the `_line.js` files these joints need, `tools/hub-land.cjs` where a mended road needs it, and the new bench `consonance/benches/world/road-joints/`.
**Helpers:** one makes the bench; one looks at every crossing from the air, by night and by day; you the mends.
Aim: 75 minutes. At the end of the time hand on what stands whole, with the rest named.

## How
- Code: new worktree `C:/consonance-scratch/c-l406-joints`, branch `c-l406-joints`, from `C:/Users/zackn/Downloads/t180-track-builder` at 29eb311e (main). Each mend its own commit.
- Record: `C:/consonance-scratch/c-l405-rec`, branch `c-l406-rec`, where your last hand-back lies: go on with it. Commit before you hand on. Pictures and raw things: `C:/consonance-scratch/c-l406-out/`.
- One look at what he will see, with `world/map-stills` and `world/land-from-above`, never a loose script. No test is ordered; Harmonia runs the suite once.
- **The machine:** look for `C:/Consonance/data/heavy-run.hold` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. Anything heavy, and every browser, goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, from your own checkout, ending by itself within 6 minutes. One browser of ours at a time; none while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core`.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l406-joints-C_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each joint before beside after; what the sweep still lists and why it stays; the trial bake's size and `flood`; what is weakest; the changelog line, and one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`; your line for `exo_memory/map/C.md` goes in that file. GREEN means the branch can be merged. This BASE line only:
    BASE: C:/consonance-scratch/c-l406-joints 29eb311e78e932896adb75129501f3371a749ef2

BASE: C:/consonance-scratch/c-l406-joints 29eb311e78e932896adb75129501f3371a749ef2
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_hub_faults_2026-12-24-D.md, C:/Consonance/lighthouse/exo_memory/loop/map_l406_night_2026-12-25-L.md
NEXT: C hand_on exo_memory/handback/p-l406-joints-C_2026-12-25.md when the joints are mended in the code, trial-baked and seen, and the bench is in
