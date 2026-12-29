# Packet D989, the looks the game's map still lacks: pane C: ASSETTO

LAP: D765 — the looks the game's map still lacks (graph D989)
INQUIRY: the hub opens every time, lighter and even, and the map in Assetto is made whole; small finds go on its list, nobody is rung for them
TIER: prove it (export) — seen at once: no; cheap to undo: no
SPLIT: Echo the hub that opens without its world, then the first minute, then the map timed in the game; Alpha the monument and the aqueduct in the game, then the memory; Bravo the roads and the gate in the game, then the one write of the map; Charlie the lacking looks, then the hub that lays the map in; Oscar and Papa rest; Harmonia the one join, the one hub build and the map in his game

## His words
- 26 December, 15:08: "it also needs to look better, closer to the hub itself, also how the environment reflects bright light at night such as the cars headlights" (`C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_assetto_looks_night_cars_2026-12-26.md`)
- 28 December, 03:12: "on my pc, i should still get 360 frames or close, solid above 300+ fps everywhere, then on my laptop, aiming 200-240 fps stable for the CSP profile is still needed" (`C:/Users/nname/Desktop/lighthouse/exo_memory/loop/goal_frame_rates.md`)

READ FIRST: `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-landing-R_2026-12-28.md` 4, 7, 8; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-letgo-A_2026-12-28.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-letland-A_2026-12-28.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-mapchecks-R_2026-12-28.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_and_map_2026-12-28.md` "ROUND TWO" and "Seams"; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/goal_frame_rates.md`. For this piece: `C:/Users/nname/Desktop/lighthouse/exo_memory/research/csp_as_its_makers_2026-12-28/00_what_we_want.md`, with `C:/Users/nname/Desktop/lighthouse/exo_memory/research/csp_as_its_makers_2026-12-28/01_inside.md` and `C:/Users/nname/Desktop/lighthouse/exo_memory/research/csp_as_its_makers_2026-12-28/03_drawing_and_sound.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_assetto_looks_night_cars_2026-12-26.md`. Name in the hand-back what you opened.

## Known
- Lacking against the hub: worn edges and dirt, beams, marble, lit rooms, lamps that flicker. All five are called "sure for most" there, from reading; none was run.
- The desert floor and the light over the desert are NOT in this round.
- He wants 300 to 360 frames a second, so each look has a price in ms.

## What must come out
1. **Each of the five in the game as in the hub,** beside a picture of the same place in the hub; or left out, with the reason and what it would take.
2. **Each with its cost in ms at the place where it is most seen.** One that costs and is hardly seen is left out: that is a good answer.
3. **One visit to the game,** on a small trial of the hall and one room, by day and by night, each look on and off.
4. One check on the written file that a look is there.

**Wrong if** he stands in the game before the thing and cannot tell which of the two has the look, or the hall is dearer by more than its looks are worth.

## How to work
- **Yours:** `src/export/look/**` but for `hallcars.js` (Alpha), `src/export/worldlook.js`, `worldglow.js`, `worldfx.js`, `src/export/script/**`. A line you need in `worldwrite.js` or `worldroads.js` goes to Bravo on the board.
- **Opening the game takes his screen, so he is told first.** Have the visit whole and rehearsed (`open` no, then plan), then `raise_pull`: "visit ready", how many minutes, how many openings. Go when the answer comes; work on meanwhile. Never while he plays or his hub is open. Bench `world/in-assetto`, which puts everything of his back; `heavy-run` with `--exclusive --timing`; every part with a time limit. Bravo has a visit too: agree on the board to go in ONE visit, one list, yours and Bravo's parts in it.
- Code: `C:/consonance-scratch/c-d988` (the folder keeps its old name), branch `c-d989-looks`, made for you at the base; the base is T-180 main fb1b9457. Records: `C:/consonance-scratch/c-d988-rec`, branch `c-d989-rec`. All else you make goes to `Z:/consonance/c-d989`.
- Runs hidden, muted, BelowNormal, in the line of `C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js`, never waiting in a loop of your own; one that opens a hub says `--on C:/consonance-scratch/one-hidden-hub`. Every run by the clock has a time limit, and you look at it before the limit. While `acs.exe` runs: no hidden hub, browser or Blender, nothing over 3 GB; code goes on.
- One look, at the view he will have. A bench that nearly fits is widened, no loose script. Push nothing. T-180 is public: no lap ids, room paths or his words in code or commits, no car of another author, and nothing from a branch with his songs (`…NEVER-PUSH`).
- You may refuse or change this brief: say why, with what you saw. What is not right is taken out and named; it does not hold up the join. Aim: two hours beside the visit.

## Hand-back
`exo_memory/handback/p-d989-looks-C_2026-12-28.md` in your records checkout, headed ASSETTO, ten lines at most: `VERDICT:` first (GREEN means the branch can be joined); one line for him; the figures with their commands; pictures' paths; branch and commit; what a later piece must know; which test files the landing should run; what is weakest. Changelog and MAP.md lines are in the branch.

BASE: C:/consonance-scratch/c-d988 fb1b94576145c6f45923e8c9f575df07435d73a6
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/collation_d988_landing_2026-12-28.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d988-landing-R_2026-12-28.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_hub_and_map_2026-12-28.md
NEXT: C hand_on exo_memory/handback/p-d989-looks-C_2026-12-28.md when each of the five is in or left out with its price
