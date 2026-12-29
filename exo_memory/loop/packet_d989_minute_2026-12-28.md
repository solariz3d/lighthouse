# Packet D989, the first minute runs even: pane E: HUB

LAP: D765 — the first minute runs even (graph D989)
INQUIRY: the hub opens every time, lighter and even, and the map in Assetto is made whole; small finds go on its list, nobody is rung for them
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Echo the hub that opens without its world, then the first minute, then the map timed in the game; Alpha the monument and the aqueduct in the game, then the memory; Bravo the roads and the gate in the game, then the one write of the map; Charlie the lacking looks, then the hub that lays the map in; Oscar and Papa rest; Harmonia the one join, the one hub build and the map in his game

## His words
- 27 December, 23:22: "still lags within 30 seconds of opening it with things loading in notice stutter off it being perfect, still hitches, a little randomly wtf" (`C:/Users/nname/Desktop/lighthouse/exo_memory/loop/bug_hub_stutters_as_it_loads_2026-12-27.md`)
- 28 December, 02:54: "what about the work to make the hub use less vram, tbh anything more than 4 is too much" (`C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_small_world_first_2026-12-28.md`)

READ FIRST: `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-landing-R_2026-12-28.md` 4, 7, 8; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-letgo-A_2026-12-28.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-letland-A_2026-12-28.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-mapchecks-R_2026-12-28.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_and_map_2026-12-28.md` "ROUND TWO" and "Seams"; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/goal_frame_rates.md`. For this piece: your own `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-even-E_2026-12-28.md`, point 6; `Z:/consonance/r-d988/open-page/holds.txt`; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/webgpu_loading_without_stops_2026-12-23.md`. Name in the hand-back what you opened.

## Known
- On his opening build 65 of 100 frames of the first 60 s kept 2.77 ms; 28 over 16 ms, 6 over 25, the longest 66. The same code differs by 15 frames in 100 from one opening to the next.
- The longest stop with a name: the power lines, 78 ms (`holds.txt`).
- Two extra sets of 4-sample layers for the standing world hold 675 MB on the card (`held.js`:74).

## What must come out
1. **One allowance a frame for all of the small jobs,** the loader's and the page's together, out of what the drawing left over of 2.77 ms.
2. **The power lines' stop gone,** and any other above 16 ms that has a name.
3. **The 675 MB weighed against their frame time:** kept, made smaller or let go, with both figures. What he sees of edges stays as it is.
4. Before and after by the same bench, three openings of each, since one says nothing here.

**Wrong if** he feels a hitch in the first 30 seconds, or an edge crawls that stood still before.

## How to work
- **Yours:** `held.js`, `replay.js`, `world.js`, `parse-worker.js`, the stepping in `outside/desert.js` and `areas/index.js`, the power lines' making, and the bench `world/frame-times`. Alpha lets go of the desert worker's arrays at the same time (`outside/made_ask.js` and what it hands to): agree on the board before touching a file of the other.
- Code: `C:/consonance-scratch/e-d988` (the folder keeps its old name), branch `e-d989-hub`, the same branch as before, commits of its own; the base is T-180 main fb1b9457. Records: `C:/consonance-scratch/e-d988-rec`, branch `e-d989-rec`. All else you make goes to `Z:/consonance/e-d989`.
- Runs hidden, muted, BelowNormal, in the line of `C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js`, never waiting in a loop of your own; one that opens a hub says `--on C:/consonance-scratch/one-hidden-hub`. Every run by the clock has a time limit, and you look at it before the limit. While `acs.exe` runs: no hidden hub, browser or Blender, nothing over 3 GB; code goes on.
- One look, at the view he will have. A bench that nearly fits is widened, no loose script. Push nothing. T-180 is public: no lap ids, room paths or his words in code or commits, no car of another author, and nothing from a branch with his songs (`…NEVER-PUSH`).
- You may refuse or change this brief: say why, with what you saw. What is not right is taken out and named; it does not hold up the join. Aim: an hour and a half.

## Hand-back
`exo_memory/handback/p-d989-minute-E_2026-12-28.md` in your records checkout, headed HUB, ten lines at most: `VERDICT:` first (GREEN means the branch can be joined); one line for him; the figures with their commands; pictures' paths; branch and commit; what a later piece must know; which test files the landing should run; what is weakest. Changelog and MAP.md lines are in the branch.

BASE: C:/consonance-scratch/e-d988 fb1b94576145c6f45923e8c9f575df07435d73a6
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/collation_d988_landing_2026-12-28.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-landing-R_2026-12-28.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_and_map_2026-12-28.md
NEXT: E hand_on exo_memory/handback/p-d989-minute-E_2026-12-28.md when three openings before and three after are timed
