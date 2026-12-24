# Packet L405, node valley: pane P: the west valley road, finished end to end

LAP: L405 — valley: the west valley road, finished end to end (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: P the west valley, with two helpers; E the mountain road's rock after the building; the ring, the east valley and the south loop wait for his look at this one. One file, one owner.

## His words
- 03:47: "damnit, looking at the structure of the roads is decent, but i think, we should redo the landscaping for the roads, look uup real research and techniques for how people terraform for roads in real life, and how to make road network realistic in a way that would be fun for driving regular cars on it, bc thats the idea, in assetto u can spawn in regular cars too, which can even be taken on the t-180 track, but will be slow, the real world is where real cars will be better, and can even drive t-180s there too a big mix of all cars. I think it will be worth it, very worth it to do the roads around the map right"
- 12-23 03:2x: "before you lay the roads, you need to landscape into the world mesh"
- 12-24 01:13: "simply build it with confidence,thats how id prove it"

## Make
**1.9 km of road through the west valley, that looks dug by people and drives like a joy,** from the ring's west side between the two mesas to the power plant. It is the orange line on the left of `C:/consonance-scratch/lib-l405-roads-out/new.png`; its points are in `new.json` beside it, and they are a start, not a rule. The map's pieces 1, 2 and 4, on this road alone, three hands at once:
- **You, the line:** `app/home/world/outside/roadline.js` (new) and its use in `outside/network.js`. Corners of 40 to 150 m linked in threes and fives, no two alike in a row; each eases in and leans; soft crests; every point carries its lean and height.
- **Helper one, the ground beside it:** `tools/land/earthwork.cjs` (new). Slopes by height, a ditch at every cut, rounded tops, slopes that change along the road, cuts and fills that fade in. It can start on today's lines.
- **Helper two, the road itself:** `outside/landdraw.js` and `roadside/lay.js`. Tar that leans and has a crown, a paved shoulder, a gravel edge, a rounded mouth at the ring on a level landing.
You join, bake once, and look. Written so the other roads follow by adding their lines.

## How
- Worktree `C:/consonance-scratch/p-l405-valley`, branch `p-l405-valley`, from 271ebac with your fceacff joined; the helpers' own worktrees beside it. No push.
- One look, two pairs, before beside after: from above, and from the driver's seat of an ordinary road car (eye 1.15 m) in the best corner. Through `heavy-run.js`, BelowNormal, muted, title `zz-headless-test`; none while his hub or game is open. No test run; Harmonia runs them once.
- **Wrong if** from the driver's seat it still reads as a road laid on a table.
- When the pictures stand, post `ROADS READY: <path>` with the sha, then hand on. Refuse or change what you like: say why.

## READ FIRST
`exo_memory/loop/map_l405_roads_for_real_cars_2026-12-24.md`, whole: its READ FIRST, then pieces 1, 2 and 4 with the lines each names. `exo_memory/research/roads_for_real_cars_2026-12-24.md` 22 to 54.

## Hand-back, ten lines
`exo_memory/handback/p-l405-valley-P_2026-12-24.md` in `C:/consonance-scratch/p-l405-rec`: verdict, brief, what stands there, the pictures, the sha, how the next road is added, the changelog and map lines, the BASE line below.
Aim: the pictures by 04:55. If one hand is late, show the valley without its part and say so.

BASE: C:/consonance-scratch/p-l405-valley 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/map_l405_roads_for_real_cars_2026-12-24.md
NEXT: P hand_on exo_memory/handback/p-l405-valley-P_2026-12-24.md when the pictures stand
