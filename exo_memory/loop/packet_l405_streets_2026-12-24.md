# Packet L405, node streets: pane C: the town at the top, its streets

LAP: L405 — streets: the streets of the town he drew at the top of the ring (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: C the town's streets; P the hidden canyon at the bottom left; B the canyon's new edge; E the mountain road. Each place in a file of its own.

## His words
- 04:21, with a picture he drew on: "look at the red lines i drew as a reference to fill in more of the space where it should go like i designed, not word for word how i drew it, but the idea behind it"
- The name he gave the picture: "look for the red lines i drew in the middle of the ring and at the bottom left didnt fill it all in but look how i drew the roads thicker roads leading off the ring into smaller ones in the town at top"
- 03:47: "i think, we should redo the landscaping for the roads, look uup real research and techniques for how people terraform for roads in real life, and how to make road network realistic in a way that would be fun for driving regular cars on it"
- 01:13: "simply build it with confidence,thats how id prove it"

## Make
**A small desert town you can drive through, before its houses come.** One thick road swings off the ring, through the town and on to the river road; off it a slanted grid of three streets and four crossings, a crescent, two curls to the west, a lane out to the ring in the east. About 850 m across. His drawing laid straight is `C:/consonance-scratch/lib-l405-roads-out/town.png`, the points in `exo_memory/loop/map_l405_his_lines.json`.
Thick is 7 m of tar, thin 5 to 6. A town and not a grid on sand: kerbs and pavements on the main street, slanted parking, rounded corners, stop signs, lamps on the main street alone, dirt at the edges where the streets give out, and level lots beside them, staked out, where houses will stand. The houses are a later piece and wait for him. Every street that ends, ends at something worth driving to: you choose what, small.

## How
- Worktree `C:/consonance-scratch/c-l405-streets`, branch `c-l405-streets`, from the head P hands on (`p-l405-valley`). A road is added with `layRoad` in P's `outside/roadline.js`; read its head, do not change it. Yours: `app/home/world/outside/town_line.js` and `app/home/world/areas/town_streets/` (new, one export as `areas/index.js:4` says), and one line each where `outside/network.js` and the areas' list call them. No push.
- Two helpers if you want them: one the lines and the ground, one what stands along them. You name their files.
- One look, two pairs, before beside after: from above, as `town.png` shows it, and from the driver's seat (eye 1.15 m) turning off the ring into the main street. By day; one more by night. Through `heavy-run.js`, BelowNormal, muted, title `zz-headless-test`; none while his hub or game is open or a hold stands. No test run; Harmonia runs them once.
- **Wrong if** the small roads look like lines dropped on a map, each ending nowhere.
- When the pictures stand, post `ROADS READY: <path>` with the sha, then hand on. Refuse or change what you like: say why.

## READ FIRST
`exo_memory/loop/map_l405_his_drawing_2026-12-24.md`, whole. `exo_memory/research/roads_for_real_cars_2026-12-24/04_route_and_network.md` 98 to 118 and 198 to 219: the order of roads by size, and a small desert town in measures.

## Hand-back, ten lines
`exo_memory/handback/p-l405-streets-C_2026-12-24.md` in `C:/consonance-scratch/c-l405-rec`: verdict, brief, what stands there, the pictures, the sha, the lots by number and place, the changelog and map lines, the BASE line below.
Aim: the pictures within thirty minutes of your start.

BASE: C:/consonance-scratch/c-l405-streets 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/map_l405_his_drawing_2026-12-24.md
NEXT: C hand_on exo_memory/handback/p-l405-streets-C_2026-12-24.md when the pictures stand
