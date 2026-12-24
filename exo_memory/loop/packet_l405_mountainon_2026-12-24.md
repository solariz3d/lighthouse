# Packet L405, mountainon: pane C: the mountain road goes on, along his own red line, over the river

LAP: L405 — mountainon: from the top of the mountain road along the river's cliff to the high flat top (no graph node)

TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: C the way on, from its own mountain road; B the edge of the climbs, then the Ring; E the first climb of the east road; P the joined land; O what stands beside the race track.

## His words
- 05:59: "also wouldnt it be better if it had the parking lot at the top again, and then also continued to go to the other side of the loop that is already on the top of the canyoon?"
- 05:42, on the old mountain road: "this one looks unnatural or even bad"
- 06:15: he drew the way on himself, in red, on the map of every road. His whole line in metres is `his_line` in the file below.
- 06:28, on the page with the map of every road, his line on it: "1. is good"

## What he will see
**Past the car park the road runs along a shelf behind the mesa, goes through a short gap, and the river and the mirrors lie open below him; then it climbs along that cliff to the very top.** All of it is in `exo_memory/loop/map_l405_mountain_2026-12-24.md`, the part "On, along his line". The line is `on` in `map_l405_mountain_line_2026-12-24.json`, [x, z, height] about every 12 m, 4,305 m, 253 to 431 m.
How the ground was shaped on the page he looked at: `C:/consonance-scratch/lib-l405-circuit/mountain/bake.mjs` (`SL` the bed for each kind of stretch, `CL` where the outer side is taken away). Turn the page once: https://claude.ai/artifact/RHdVreDRiNyZg1iDz1jTNa

## Make, in this order, each a commit that stands by itself
1. **The climb over the river,** 1,140 to 2,480 m, with the short cut before it: a ledge in the face, the outer rock gone all along, a low rail only where a car would go over. It bends with the cliff, out round each nose and in at each gully, and its inner side is ragged. It is why the road exists.
2. The shelf before it, 0 to 1,080 m, back to (-2106, -877) at 253 m, where C's road passes. It is your own road that passes there.
3. The flat top, to a place one can turn round on. The east rim road is not built, so it ends there, with a reason: the view down on both sides.
Coarse ground (`grid: 10`) on the shelf and the top, fine only in the face.

## How
- Branch `c-l405-mountainon` from your mountain's head with E's west climb in it; the sha you post for P stays as it is. Your own files: `tools/land/mountain_on.cjs`, `outside/mountain_on_line.js` (new), and the few lines that call them. Use the kits you have there. `outside/network.js` and `roadside/` are open at B for the edge: only your road's own row in the first, nothing in the second.
- Bench: `world/map-stills`. One look: from the air at a slant from over the river, and from the seat where the gap opens. No test. Print new ground minus old once before the pictures: E found a fill standing 60 m high 200 m off that way.
- **Wrong if** the climb over the river reads as a groove scratched along a wall, straight and even; or if anything stands between his seat and the river on that stretch.
- Aim: part 1's pictures thirty minutes after you begin. What does not stand at 07:10 goes to D as a branch, with one line on what is missing.

## READ FIRST
`exo_memory/research/roads_for_real_cars_2026-12-24.md` 124 to 170. `exo_memory/loop/change_l405_climbs_follow_the_rock_2026-12-24.md`, the six points.

SOURCES: exo_memory/loop/map_l405_mountain_2026-12-24.md
NEXT: C post ROADS READY with the sha when the two pictures of part 1 stand
