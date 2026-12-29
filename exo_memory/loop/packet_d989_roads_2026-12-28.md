# Packet D989, the wheels stand on the road he sees: pane B: ASSETTO

LAP: D765 — the wheels stand on the road he sees (graph D989)
INQUIRY: the hub opens every time, lighter and even, and the map in Assetto is made whole; small finds go on its list, nobody is rung for them
TIER: prove it (export) — seen at once: no; cheap to undo: no
SPLIT: Echo the hub that opens without its world, then the first minute, then the map timed in the game; Alpha the monument and the aqueduct in the game, then the memory; Bravo the roads and the gate in the game, then the one write of the map; Charlie the lacking looks, then the hub that lays the map in; Oscar and Papa rest; Harmonia the one join, the one hub build and the map in his game

## His words
- 28 December, 08:55: "yes do 1 and 2 now, then after thats done, i will test hub and map, then after AI work" (`C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_and_map_2026-12-28.md`)

READ FIRST: `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-landing-R_2026-12-28.md` 4, 7, 8; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-letgo-A_2026-12-28.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-letland-A_2026-12-28.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-mapchecks-R_2026-12-28.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_and_map_2026-12-28.md` "ROUND TWO" and "Seams"; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/goal_frame_rates.md`. For this piece: `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-mapchecks-R_2026-12-28.md` point 6 above all, with its measurements in `Z:/consonance/r-d988/out`; "For the map's writer" in `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-letland-A_2026-12-28.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/world_into_assetto_2026-12-23.md` section 3. Name in the hand-back what you opened.

## Known
- A road is drawn 5 cm over what the wheel stands on, on purpose (`src/export/worldwrite.js`:91, `ROAD`, lift 0.05), in the old map too. More in places: 22 cm at -713.5,2994.4 (gate track), 15 at -3065.9,656 (to the solar farm). A wheel floats 15 to 17 cm on the town's main street and on the road north.
- A car drives through crops, plants and leaves now: that was chosen, to make the map light. It stays; say in one line what giving the crops a drag would cost.
- The lighter tar (0.156 0.157 0.161, `hub/roads_surface.js`:20) is for the drive, the circle and the round place only; `worldroads.js`:53 has one number for every road. Lane and tar lie 3 cm apart for 6 m (`roadside/ring/kept.js`:21), where the hub fades one into the other and the game cannot.

## What must come out
1. **On every road, what is drawn and what is hit lie within 1 cm** where a wheel can go, or the least that does not flicker against the land, and why.
2. **The town's main street, the road north and the two worst places** the same.
3. **The gate, the drive, the circle and the round place in the lighter tar** in a paint column of their own, and one surface where two lie now.
4. **One visit to the game before the whole map is written:** a small trial with a road at today's height and at yours, from the driver's seat and low beside a tyre; and in the same visit today's map timed at the places of 27 December, 06:22 (hub about 175, farms 171, between places 329, light places 456), base settings: that is the "before" of the whole round.
5. One check that goes red when a road is drawn above or below what is hit.

**Wrong if** a wheel floats or sinks on a road in his game, or a road flickers against the land from afar.

## How to work
- **Yours:** `src/export/worldwrite.js`, `worldroads.js`, `worldjoins.js`, `worldhit.js`, `worldwhole.js`, `smallmap.js` and the tools that write the map. Alpha has `worldhall.js` and `look/hallcars.js`, Charlie the rest of `src/export/look/` and `worldlook.js`.
- **Opening the game takes his screen, so he is told first.** Have the visit whole and rehearsed (`open` no, then plan), then `raise_pull`: "visit ready", how many minutes, how many openings. Go when the answer comes; work on meanwhile. Never while he plays or his hub is open. Bench `world/in-assetto`, which puts everything of his back; `heavy-run` with `--exclusive --timing`; every part with a time limit.
- Code: `C:/consonance-scratch/b-d988` (the folder keeps its old name), branch `b-d989-map`, made for you at the base; the base is T-180 main fb1b9457. Records: `C:/consonance-scratch/b-d988-rec`, branch `b-d989-rec`. All else you make goes to `Z:/consonance/b-d989`.
- Runs hidden, muted, BelowNormal, in the line of `C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js`, never waiting in a loop of your own; one that opens a hub says `--on C:/consonance-scratch/one-hidden-hub`. Every run by the clock has a time limit, and you look at it before the limit. While `acs.exe` runs: no hidden hub, browser or Blender, nothing over 3 GB; code goes on.
- One look, at the view he will have. A bench that nearly fits is widened, no loose script. Push nothing. T-180 is public: no lap ids, room paths or his words in code or commits, no car of another author, and nothing from a branch with his songs (`…NEVER-PUSH`).
- You may refuse or change this brief: say why, with what you saw. What is not right is taken out and named; it does not hold up the join. Aim: an hour and a half beside the visit.

## Hand-back
`exo_memory/handback/p-d989-roads-B_2026-12-28.md` in your records checkout, headed ASSETTO, ten lines at most: `VERDICT:` first (GREEN means the branch can be joined); one line for him; the figures with their commands; pictures' paths; branch and commit; what a later piece must know; which test files the landing should run; what is weakest. Changelog and MAP.md lines are in the branch.

BASE: C:/consonance-scratch/b-d988 fb1b94576145c6f45923e8c9f575df07435d73a6
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/collation_d988_landing_2026-12-28.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-landing-R_2026-12-28.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_and_map_2026-12-28.md
NEXT: B hand_on exo_memory/handback/p-d989-roads-B_2026-12-28.md when every road is within the bar and the trial was seen in the game
