# Packet L405, node ringroad: pane C: the ring road in the shape he drew his roads on, and the river beside it

LAP: L405 — ringroad: the main road's new line, with the river's course where the two meet (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: C the ring road and the river at it; P the joined land; O the south loop and the circuit; E the west road; A the east road; B the circuit's wild half. Each place in a file of its own.

## His words
- 03:47: "damnit, looking at the structure of the roads is decent, but i think, we should redo the landscaping for the roads, look uup real research and techniques for how people terraform for roads in real life, and how to make road network realistic in a way that would be fun for driving regular cars on it"
- 05:06, on a new map that had left out the older roads: "what about the old systems it connected to in my screen shot literally as it was?"
- 01:13: "simply build it with confidence,thats how id prove it"

He drew his roads on the map that shows the ring in its new shape, and wants what stood on that map kept. The librarian reads that as his yes to the ring's line. It is a reading, not his sentence: so this is a branch of its own that can be left out.

## Make
**The main road stops being a circle.** It runs straight past every stop, and bends for a reason at each gap and each nose of rock. 9.9 km, bends of 170 to 420 m, leaning up to 6 %, 80 to 130 km/h. The line is `ring` in `C:/consonance-scratch/lib-l405-roads-out/new.json` (red in `new.png` beside it); its corners and bends are written out in `exo_memory/loop/map_l405_roads_for_real_cars_2026-12-24.md`, piece 1. The bends are yours to make good.
What I measured against today's line: half of it moves less than 35 m, a tenth more than 106 m, the most 208 m, in the north near bearing 103, just above your new town, whose two ways out to the ring get longer. The stops' flats stay where they are and all still lie beside it. The mouths that move most: the river road 44 m, the drive-in's second way 45, the dam road 42, the solar farm's road 30, the motel's second way 19.
Nearly everything asks `rimAt` in `outside/network.js` where the ring is: give `rimAt` the new line and the ways in follow. What has its first point written out by hand (the west valley, the hidden canyon, the south loop) gets a new first point and nothing else.
**The river** comes with it where the two run side by side: the course is the list under "River" in `exo_memory/loop/change_l405_south_loop_room_2026-12-24.md`, from (353, -1368) to where B's new course takes over at (-1520, -1221). It must never lie under the road except at a bridge.

## How
- Worktree `C:/consonance-scratch/c-l405-ringroad`, new branch `c-l405-ringroad`, from the head of `p-l405-join` as P last posted it READY; if P has not posted yet, from its newest commit, and take the bake when it comes. Yours: `app/home/world/outside/ring_line.js` (new) and the lines in `outside/network.js` and `tools/hub-land.cjs` that call it. No push.
- One bake. The ground of the old circle goes back to desert: no ghost of it from the air.
- One look, two pairs, before beside after: from above over the whole ring, and from the driver's seat (eye 1.15 m) on the way into the bend by the south gap; one more of the river at the ring's bridge. By day. Through `heavy-run.js`, BelowNormal, muted, title `zz-headless-test`; none while his hub or game is open or a hold stands. No test run; Harmonia runs them once.
- **Wrong if** from the air he still sees a circle with spokes, or the bends look like wobbles with no reason beside them.
- When the pictures stand, post `ROADS READY: <path>` with the sha, then hand on. Refuse or change what you like: say why.

## READ FIRST
`exo_memory/loop/map_l405_roads_for_real_cars_2026-12-24.md`, piece 1. `exo_memory/research/roads_for_real_cars_2026-12-24/02_geometry_for_speed.md` 60 to 185, if you size a bend yourself. `exo_memory/research/roads_for_real_cars_2026-12-24/04_route_and_network.md` 163 to 197: how roads meet.

## Hand-back, ten lines
`exo_memory/handback/p-l405-ringroad-C_2026-12-24.md` in `C:/consonance-scratch/c-l405-rec`: verdict, brief, what stands there, the pictures, the sha, the changelog and map lines, the BASE line below.
Aim: the pictures within thirty minutes of your start.

BASE: C:/consonance-scratch/c-l405-ringroad 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/map_l405_roads_for_real_cars_2026-12-24.md · exo_memory/loop/change_l405_south_loop_room_2026-12-24.md
NEXT: C hand_on exo_memory/handback/p-l405-ringroad-C_2026-12-24.md when the pictures stand
