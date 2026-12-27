# Packet D980, wider roads: pane E: HUB and ASSETTO: the network's roads some 2.5 feet wider, everything set anew from them

LAP: D765 — wider roads (graph D980)
INQUIRY: the Assetto quality pass, 300 frames everywhere; small finds go on its list, nobody is rung for them
TIER: prove it (geometry, export) — seen at once: no; cheap to undo: yes
SPLIT: Echo the roads; Alpha what a frame costs, then the one world; Papa his cars; Charlie the river; Oscar headlights and lamps; Bravo the sign and the list; Harmonia the landing

## His words
- 27 December, 05:45: "I love the average width of the roads in the network, but i know people will say its too thin, i think we should make them somehow like, 2-3 feet wider, possible you think?"
- the same: "it needs to be 300+ all over and look good"

READ FIRST: his words above; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_assetto_quality_pass_2026-12-27.md`, part 5; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/rule_one_inquiry_at_a_time_2026-12-27.md`; `C:/consonance-scratch/a-d805-join-rec/exo_memory/handback/p-d976-world-A_2026-12-27.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_assetto_looks_night_cars_2026-12-26.md` (:17-20); `C:/consonance-scratch/o-d807-stand-rec/exo_memory/handback/p-d979-walls-light-O_2026-12-27.md`; the research `C:/Users/nname/Desktop/lighthouse/exo_memory/research/roads_for_real_cars_2026-12-24.md` and `C:/Users/nname/Desktop/lighthouse/exo_memory/research/land_shaped_for_roads_2026-12-23.md`. Name in the hand-back what you opened.

## What must come out
1. **0.76 m more on the roads of the network,** 0.38 on each side: 8.6 becomes 9.4. Hub and Assetto alike, from one change where the widths stand.
2. **Not widened:** town streets with houses at their edge, dirt ways, roads of 11 m and over.
3. **Before you build: the list of bridges, tunnels, ledges and ways through rock without 0.4 m to spare on each side,** and what you do at each: widen the thing, or let the road keep its width there and run into it smoothly. Yours to rule; say which.
4. **Everything beside a road moves with it:** the land's shape, rails, posts, lamps, walls, bridges' decks, the way through rock, kerbs, the lines on the tar. Nothing stands in the road, nothing floats. The lines of the wider road are as wide as they were.
5. **A wheel meets no step anywhere a road was widened,** nor where it meets one that was not. Compare with the ways today: 106 ways, 0 holes.
6. **The land's shape is settled for good here, not painted.** Alpha paints it once, after you. Say which land pieces changed.
7. Hand Alpha, early, a note on the board, "ROADS D980:", with the width table and any change in what `src/export/worldroads.js` gives out, so the joining of road pieces is made for the wide road.
**Wrong if** a wheel meets a step, a post stands in a lane, or a road looks another road's width than the one it runs into without a taper.

## What we checked
- `outside/network.js` ROADS on ff6d4f65, summed by width: 8.6 m, 18 roads, 114.3 km; 8.0, 22 roads, 32.3 km; 7.0, 17 roads, 13.1 km (side streets of the town are in it); 9.0, 3 roads, 12.5 km; 6.5, the gooseneck, 7.7 km; 12, 2 roads, 14.2 km. Many widths stand in the `*_line.js` files beside it, not only in network.js. 7 bridges.

## How to work
- Code: a new branch `e-d980-roads` in `C:/consonance-scratch/e-d797-seams`, from the graph's base sha. Records: `C:/consonance-scratch/e-d797-seams-rec`.
- Yours: `app/home/world/outside/`, `app/home/world/hub/roads*.js`, `app/home/world/roadside/` where a thing's place comes from a width, a place's own file only where its mouth must follow the road, the land's tool and its baked shape, `src/export/worldroads.js`, and their tests. Not yours: the rest of `src/export/`, `outside/riverwater.js` (Charlie's).
- Test first for the widths and for the step where wide meets narrow. The full suite is Harmonia's.
- One look at the end: from above and from a driver's eye, old beside new, at a mountain bend, a bridge, the ring and a fork.
- **While acs.exe is open: no hidden hub, browser or Blender, nothing over 3 GB; code and small runs go on.** Nobody of us opens the game.
- Heavy runs at BelowNormal through `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js`; pictures from `world/map-stills`, `world/land-from-above`, ground compared by `world/two-grounds`. Big files to Z:. Push nothing.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d980-roads-E_2026-12-27.md` in your records checkout, headed HUB and ASSETTO, ten lines at most: `VERDICT:` first; the width table before and after; point 3's list; the steps measured; the pictures' path; branch and commit; land pieces changed; what is weakest; the changelog line and MAP.md line; `BASE: C:/consonance-scratch/e-d797-seams <the graph's base sha>`.

BASE: C:/consonance-scratch/e-d797-seams 601b699f
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_assetto_quality_pass_2026-12-27.md · C:/consonance-scratch/a-d805-join/app/home/world/outside/network.js
NEXT: E hand_on exo_memory/handback/p-d980-roads-E_2026-12-27.md when the roads are wide and no wheel meets a step
