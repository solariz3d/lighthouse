# Packet L405, node westrim: pane E: the west road, up over the canyon and down again

LAP: L405 — westrim: the road he drew up the west side, along the rim and down in the south (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: E this road with its two stacks; C the canyon road at its south end and the way to the airfield; B the canyon's edge; O the south loop; P the join. Each place in a file of its own.

## His words
- 04:58: "the red roads scale the canyons on both sides and come back down, it was hard to draw but each one should properly scale by using the same hairpin turns on the environment to build it up right, also one road leads to the south of the military airfield"
- 12-23 07:24: "i like the hairpins roads looks more natural, however one thing that doesnt is the top, the peak of the canyons from the picks looks too like, it just all stops and becomes straight unnaturally like it hit a limit, you know?"
- 05:08, on the first tracing of his lines: "the drawing, you sharpened the hairpins"
- 01:13: "simply build it with confidence,thats how id prove it"

## Make
**You leave the last canyon road, the wall in front of you has a road folded into it, and at the top the whole map lies below you.** Up from the end of the canyon behind the power plant, 5.5 km of rim between the airfield and the edge, down by the round mesa in the south to the floor of the gap. **The line is `west` in `C:/consonance-scratch/lib-l405-circuit/his_climbs.json`,** traced again closely at 05:16, 107 points, [x, z]; it replaces the points written out in `exo_memory/loop/map_l405_climbs_2026-12-24.md`, whose words, the west road, 1 to 3, still hold. The picture `C:/consonance-scratch/lib-l405-circuit/out/w_his.png` shows the first, spiky tracing: use it for the place only. **His turns are round and open:** built hairpins are loops wide enough to take in one go, never points. It begins where the road past the power plant ends, near (4552, -372), first turns near (4516, 55). B has the canyon at its south end cut already.
You have just built the kit for this. Two stacks from it, and nobody should take them for the same one: legs unlike in length and grade, one long leg that leaves the stack and comes back, the turns on ledges. The rim is the reward: it rolls, it looks down on the airfield on one side, and at the ravine near z -2130 there is a bridge or a dip, as you like. One place up there wide enough for a few cars to stop side by side with the map behind them.
**In this order,** so that he has a drive as early as can be: the climb and the first part of the rim with that stopping place, a road one can turn round on; then the rest of the rim; then the way down. Each a commit that stands by itself.

## How
- Worktree `C:/consonance-scratch/e-l405-westrim`, new branch `e-l405-westrim`, from your mountain road's head, with `p-l405-valley` for `layRoad` and B's `b-l405-rim` for the rim's ground (the librarian's points were read off B's land). Yours: `tools/land/westrim.cjs`, `app/home/world/outside/westrim_line.js` (new), and the few lines in `tools/hub-land.cjs`, `outside/network.js`, the ranks and the mouths that call them. No push.
- Two helpers if you want them: one a stack each. You name their files.
- **The land's file:** the fine grid only at the stacks; the rim on coarse ground (O's change in `tools/land/earthwork.cjs`, its sha is on the board).
- **Nobody drives off the map:** on the outer side the rim keeps a lip of rock or falls away inside the closed square.
- One look for the first part, two pairs, before beside after: the climb from the canyon floor in front of it, and from the driver's seat (eye 1.15 m) at the top as the map opens. Through `heavy-run.js`, BelowNormal, muted, title `zz-headless-test`; none while his hub or game is open or a hold stands. No test run; Harmonia runs them once.
- **Wrong if** he sees the same ladder twice, or a road that climbs a sheer wall without the wall having been shaped for it.
- When the first part's pictures stand, post `ROADS READY: <path>` with the sha, and go on. Refuse or change what you like: say why.

## READ FIRST
`exo_memory/loop/map_l405_climbs_2026-12-24.md`, whole. `exo_memory/research/land_shaped_for_roads_2026-12-23.md` 49 to 135. `exo_memory/research/roads_for_real_cars_2026-12-24/05_fun_to_drive.md` 20 to 90.

## Hand-back, ten lines
`exo_memory/handback/p-l405-westrim-E_2026-12-24.md` in `C:/consonance-scratch/e-l405-rec`: verdict, brief, which parts stand, the pictures, the sha, the megabytes, the changelog and map lines, the BASE line below.
Aim: the first part's pictures within thirty minutes of your start.

BASE: C:/consonance-scratch/e-l405-westrim 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/map_l405_climbs_2026-12-24.md
NEXT: E hand_on exo_memory/handback/p-l405-westrim-E_2026-12-24.md when the parts that will stand tonight stand
