# Packet D968, node stops: pane B: no stop in his picture while places come in

LAP: D765 — stops (graph D968)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Bravo the stops while places come in, because the loader is Bravo's; Oscar the camera's detour (D967); Papa and Echo the breakers' yard (D966); Harmonia the suite and the landings; Charlie's houses are handed on; Alpha waits for his picks

## His words
26 December, 23:04, his own screen, build fb68932f: "but yes it is still stuttering bad while loading in more things, but runs good framerate besides the bad stutters". 17:00: "or very slowly, very slowly so that the visual doesnt stutter and the car spinning looks bad".

READ FIRST: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/stall_loading_his_screen_2026-12-26.md, then C:/Users/nname/Desktop/lighthouse/exo_memory/research/webgpu_loading_without_stops_2026-12-23.md

## Where it stands
- His app's own record is in the first file, stop by stop. The worst, 93 to 150 ms, fall 30 to 42 s after the opening, while the power lines come in. What the page did in the longest (held 137 ms) is not known.
- fb68932f does not have your `b-d960-need`. Yours brings in fewer places; whether each comes in without a stop was not measured.
- Runs of ours were on the card beside him, so part of it may be ours.

## What must come out
1. **The 137 ms named first:** a trace over the lines' coming in, at 2560x1440 without a cap, on your branch, and on 6cb0dab9 if yours does not show it. Which function, or which wait.
2. That stop gone, and then the next longest, down the list: lines, grandstand, town_streets, solarfarm, cliffs.
3. The opening's first 80 s, before and after: every stop over 25 ms with its place, the middle, and when the first row stood. Slower in is allowed (his 17:00); a stop is not.
4. A short word the loader understands, "wait while the camera flies", for Oscar's flight; its sha on the board as soon as it works.
**Wrong if** his next record has a stop over 25 ms while a place comes in; or a place never comes; or the cars turn unevenly meanwhile.

## How to work
- Code: `C:/consonance-scratch/b-d812-begin`: `git switch -c b-d968-stops a6531725`. Records: `git switch -c b-d968-rec` in `C:/consonance-scratch/b-d799-hall-rec`, since Harmonia is landing the branch that is there.
- Yours: `areas/index.js`, `areas/need.js`, `outside/`, the loader and the places' own loading. Oscar has `world.js`, `areas/protos/` and `hub/novice_plan.js`; Echo has the kit and `props/`: say so if you need a line there.
- His builder may be open: never close it, no hold of the machine alone. A stop of 137 ms shows with company; for the small ones go by turns, before and after, and say what ran beside them.
- Bench `world/step-times` or `world/frame-times`; widen one if it does not fit.
- Runs hidden, muted, BelowNormal, through heavy-run, with `--on C:/consonance-scratch/one-hidden-hub` and the copy in `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js` (older ones ignore `--on` and do not say so). While acs.exe is open: no hidden hub, browser or Blender, nothing over 3 GB; code goes on. No helpers, no new worktree. Push nothing, put nothing on his machine.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- Commit the mend of the longest stop by itself: it can go into the next build before the rest.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d968-stops-B_2026-12-26.md` in `C:/consonance-scratch/b-d799-hall-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`, alone on its line; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/b-d812-begin a65317252b13414479fed79394e0edaf49e18ce2

BASE: C:/consonance-scratch/b-d812-begin a65317252b13414479fed79394e0edaf49e18ce2
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/stall_loading_his_screen_2026-12-26.md
NEXT: B hand_on exo_memory/handback/p-d968-stops-B_2026-12-26.md when the longest stops are gone and the first 80 s stand compared
