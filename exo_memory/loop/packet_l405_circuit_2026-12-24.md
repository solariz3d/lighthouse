# Packet L405, node circuit: pane O: the race circuit, the track itself

LAP: L405 — circuit: the race circuit's line, its hills and its edges (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: O everything beside the tar and the short lap, with two helpers; B the ground, the line's file, the bridge, and now the tar, its paint and its kerbs; A the pits, stand and paddock; P the join. Each place in a file of its own.

## His words
- 04:34: "i want a full circuit made, terraform the land for the track itself, and its environemnt, go deep into research dozens of real life racing circuits from their shape and structure, to their environment and how the rest of the place around the track itself flows, service roads, the spectator stands, garages and pitlanes, everything, the whole fucking thing, it will BLOW PEOPLES MINDS, people in the assetto community t-180s, they love the t-180s, but also love driving the regular cars in assetto, if we give them a genuine good track to drive on in the world, it could be the coolest thing, the idea is it should be for regular cars, but t-180s can also whip it around there too."
- 04:38: "the sensation of the track, hmmm make like a willow springs on crack mixied with nurburgring philosophy not strict structure"
- **05:18 to 05:28, on the librarian's model of it, the newest:** "the circuit looks solid, would have to see how it is built into the environment with the elevation changes" · "that is a good base for the circuit, love the artifact u made, however, i wish there was a more technical section like very slow tight turns to contrast how many straight there are, and maybe, even in some corners, subtle banking, not like a t-180 track, but say a mound is built up higher on the edges of some turns to make some banking into it." · "also it puts it into perspective how big the damn canyon is, makes me see we could spread out the track a little bit with more turns" · with a red line drawn along the start straight: "the straight is also too close to where the main road is going to be"
- **06:02 and 06:03, on the first pictures of the bridge and the dive, the newest:** "you also styled the race track like it was a regular road" · "also the bridge crossing doesnt look continuous road, like you will clip driving over it not smooth"
- 01:13: "simply build it with confidence,thats how id prove it"

## Make
**A lap people talk about.** 12.48 km, clockwise: a short straight in front of the stands; then a slow, twisting stretch over a low hill, sixteen bends, round ones, some built up on the outside; then the road opens and goes up into the rock over hills where the next bend is out of sight, a bridge with the track itself far below, the foot of the great cliff, a dive under that same bridge, and home through a quick flick and a big round banked right. The line, the heights and the lap in words: `exo_memory/loop/map_l405_circuit_2026-12-24.md` (05:36, the second layout, `plan6f.json`); the picture `C:/consonance-scratch/lib-l405-circuit/out/sheet6.png`.
**The ground is B's, all of it (MAIN, 05:45):** the upper half with the dive and its bridge stands at `b-l405-dive` 12a1312, the climb already on the new line; the lower half, its hill, its mounds and the pits' level ground, comes on `b-l405-floor`. B writes the line once as `app/home/world/outside/circuit_line.js` in its first ten minutes; you and B both read that file, and a bend you want moved you ask B for on the board. **A banked corner is earth:** the outside of the bend is built up and the tar lies on it by the file's own number for that corner.
**In this order,** each a commit that stands by itself:
1. **The whole lap drivable, a race track at first sight: B lays it now (MAIN, 06:07), while you finish the loop.** `b-l405-surface`, order `packet_l405_surface_2026-12-24.md`: tar, white lines, rubbered line, kerbs, one ribbon over the bridge. What he asked for: `change_l405_circuit_is_a_race_track_2026-12-24.md`, whole; it rules over anything older here. **You begin at 2.**
2. **What a driver sees next:** run-off and gravel, walls and tyre stacks where a car would hit, braking boards, marshal posts, the service road behind the barrier.
3. **The short lap:** the link road, about 6 km all on the floor.

## How
- Worktree `C:/consonance-scratch/o-l405-circuit`, new branch `o-l405-circuit`, from your south loop's head with B's `b-l405-surface` in it (it holds the floor, the dive and A's pits), or `b-l405-floor` c4fa33d until that is posted. Yours: files of your own in `app/home/world/areas/circuit/` and one line each in its `index.js`, which is B's. No push.
- **B's ground is done (06:01): `b-l405-floor` c4fa33d69295990e5b4bc85645f52e8224764f46.** Take the line from `app/home/world/outside/circuit_line.js` at THIS sha (12,381 m, 44 corners, each hairpin one round bend); the one of 05:49 had two corners in every hairpin. Tar at `Q.y` with `fallAt(lean, v)`; the kerb ends 1.5 m past the tar, the mound begins there. `makeEarthwork` leaves a road with `made: true` alone, or it digs through the mounds. Where a length below says 12.48, this line rules.
- **The tower's board:** `TIMES` in `app/home/world/areas/circuit_pits/pits.js:175` still shows 1:35 for a lap; on 12.48 km a GT3 car needs about 4:00 and a T-180 about 2:15. Give the board times that fit the lap.
- **The bridge** is at metre 7726 of the finished line, over metre 9897. The circuit is no row of the road network: no plate, no lamps, no marker posts, nothing of the roadside.
- **A's place** stands along the main straight in its own frame, `app/home/world/areas/circuit_pits/`, and moves with one row of the areas' plan: start line (-1950, -5940), racing towards (-2690, -5843), 5 m high. If A's row still has the old start when you take it in, change it.
- **The land's file:** coarse ground wherever the road lies on the floor or on the shelf; the fine grid only at real cuts.
- **The hub's frame must not get longer:** put the whole circuit away beyond its distance; kerbs, boards, posts, walls and tyres are copies of a few shapes.
- No names or liveries of real teams, makers or circuits.
- The bench for the pictures is `world/map-stills` (`node consonance/benches/bench.js show map-stills`; C is widening it for an eye on a road, before beside after, day beside night); for the land from above, `world/land-from-above` once A has it. No new shoot script.
- One look, three pictures: from above at a slant with the whole lap in it; from the driver's seat (eye 1.15 m) at the blind top of the climb; and in the dive with the bridge ahead. Through `heavy-run.js`, BelowNormal, muted, title `zz-headless-test`; none while his hub or game is open or a hold stands. No test run; Harmonia runs them once.
- **Wrong if** it drives like a parking lot with corners: the land has to be felt in every bend above the floor.
- When the first part's pictures stand, post `SHEET READY: <path>` with the sha, and go on. Refuse or change what you like: say why.

## READ FIRST
`exo_memory/loop/map_l405_circuit_2026-12-24.md`, whole. `exo_memory/research/race_circuit_2026-12-24/02_built_to_the_rules.md`: sections 1 to 5. `exo_memory/research/race_circuit_2026-12-24/05_loved_and_playable.md` 1 to 60.

## Hand-back, ten lines
`exo_memory/handback/p-l405-circuit-O_2026-12-24.md` in `C:/consonance-scratch/o-l405-rec`: verdict, brief, which parts stand, the pictures, the sha, the megabytes, triangles and draws, the changelog and map lines, the BASE line below.
Aim: the first part's pictures within thirty minutes of your start.

BASE: C:/consonance-scratch/o-l405-circuit 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/map_l405_circuit_2026-12-24.md
NEXT: O hand_on exo_memory/handback/p-l405-circuit-O_2026-12-24.md when the parts that will stand tonight stand
