# Packet L405, node circuit: pane O: the race circuit, the track itself

LAP: L405 — circuit: the race circuit's line, its hills and its edges (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: O the track, its line and its edges, with two helpers; B the dive's cutting and the bridge over it; A the pits, stand and paddock; P the join. Each place in a file of its own.

## His words
- 04:34: "i want a full circuit made, terraform the land for the track itself, and its environemnt, go deep into research dozens of real life racing circuits from their shape and structure, to their environment and how the rest of the place around the track itself flows, service roads, the spectator stands, garages and pitlanes, everything, the whole fucking thing, it will BLOW PEOPLES MINDS, people in the assetto community t-180s, they love the t-180s, but also love driving the regular cars in assetto, if we give them a genuine good track to drive on in the world, it could be the coolest thing, the idea is it should be for regular cars, but t-180s can also whip it around there too."
- 04:38: "the sensation of the track, hmmm make like a willow springs on crack mixied with nurburgring philosophy not strict structure"
- **05:18 to 05:28, on the librarian's model of it, the newest:** "the circuit looks solid, would have to see how it is built into the environment with the elevation changes" · "that is a good base for the circuit, love the artifact u made, however, i wish there was a more technical section like very slow tight turns to contrast how many straight there are, and maybe, even in some corners, subtle banking, not like a t-180 track, but say a mound is built up higher on the edges of some turns to make some banking into it." · "also it puts it into perspective how big the damn canyon is, makes me see we could spread out the track a little bit with more turns" · with a red line drawn along the start straight: "the straight is also too close to where the main road is going to be"
- 01:13: "simply build it with confidence,thats how id prove it"

## Make
**A lap people talk about.** 10.96 km, clockwise: a fast desert floor in front of the stands, then up into the rock over hills where the next bend is out of sight, a bridge with the track itself far below, the foot of the great cliff, a dive under that same bridge, and home through the fastest corner on the map. The line, the heights and the lap in words: `exo_memory/loop/map_l405_circuit_2026-12-24.md`; the picture `C:/consonance-scratch/lib-l405-circuit/out/p4.png`. The points are the librarian's first layout: where your own hand finds a better bend, take it, and keep the bridge, the dive and the start line where they are.
**The line is being drawn again (MAIN, 05:31).** The start straight moves away from the loop's road, the floor gets a slow, tight section and more turns, some corners a mound on their outside. The librarian writes the new points into `map_l405_circuit_2026-12-24.md` and I ring you with them; that file wins over `plan4f.json` and over any point in this order. If you begin before it is there, begin with what the points do not change: the ribbon, the lean, the kerbs, the mounds, the boards and the walls as shapes that follow any line. **A banked corner is earth:** the outside of the bend is built up and the tar lies on it, a few degrees, from the line file's own number for that corner, land and tar from the same one.
**In this order,** each a commit that stands by itself:
1. **The whole lap drivable:** the ribbon 12 m wide, 15 on the grid and on to the exit of the first corner, 13 to 14 where it is fast; the lean and the hills; white lines, the darker rubbered line, kerbs at apex and exit.
2. **What a driver sees next:** run-off and gravel, walls and tyre stacks where a car would hit, braking boards, marshal posts, the service road behind the barrier.
3. **The short lap:** the link road, about 6 km all on the floor.

## How
- Worktree `C:/consonance-scratch/o-l405-circuit`, new branch `o-l405-circuit`, from your south loop's head with B's `b-l405-rim` in it. Yours: `app/home/world/outside/circuit_line.js` and `app/home/world/areas/circuit/` (new), and one line each where the network, the ranks and the areas' list call them. No push.
- **The dive is B's:** `C:/consonance-scratch/lib-l405-circuit/plan4f.json`, 8.2 to 8.6 km, and the bridge at 6.33 km. Say on the board if you move the line there.
- **A's place** stands along the main straight in its own frame and moves with one row of the areas' plan; the start line was at (-2000, -5697), 5 m high, and goes where the new line puts it: `app/home/world/areas/circuit_pits/`.
- **The land's file:** coarse ground wherever the road lies on the floor or on the shelf; the fine grid only at real cuts.
- **The hub's frame must not get longer:** put the whole circuit away beyond its distance; kerbs, boards, posts, walls and tyres are copies of a few shapes.
- No names or liveries of real teams, makers or circuits.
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
