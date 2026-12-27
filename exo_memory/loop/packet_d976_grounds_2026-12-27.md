# Packet D976, node grounds: pane E: ASSETTO: the desert floor is another in each place, as in the hub

LAP: D765 — grounds (graph D976)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Echo the eight grounds, being the one who made them in the hub, then all pieces put on Alpha's join; Oscar the wind ripples in the sand close by; Charlie the plants' wind; Alpha the join of hub and exporter, then the world; Papa the list of what else is missing; Harmonia the hub build; Bravo the grandstand

**This is about ASSETTO**, the track `t180b_world_look`. The hub has this floor already (your D887). It goes into the next world he gets, which waits for it (his 03:06: "make all current for the next build").

## Amended
TOUCHES: src/export/ — seen at once: it is the colour of the ground in a painted picture, looked at before he sees it; cheap to undo: a branch that is in no world until one is written from it, and the world before stays as the way back

## His words
- 27 December, 03:01: "what about the ground texture, what stalled? what was completed?"
- 26 December, 16:28, from the car in Assetto: "the roads are so good, i love the dirt also, cant wait for the new ground texture eventually, we should do sand"
- 26 December, 06:42, of the hub's floor: "i think i like the desert floor artifact"

READ FIRST:
1. C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_ground_into_assetto_2026-12-27.md: the librarian's map, part 1 is yours
2. C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d887-floor-E_2026-12-26.md: yours
3. C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d939-light-O_2026-12-26.md, point 1: how bright the ground is in the game
4. the research: C:/Users/nname/Desktop/lighthouse/exo_memory/research/world_into_assetto_2026-12-23.md

## Known
- `src/export/worldskin.js` `skinAt` works the hub's ground out in plain numbers and paints it. It has only the common sand: at a5c34a42 nothing in `src/export/` reads `grounds.bin` (the librarian's grep).
- The hub's sums are nodes for the card (`app/home/world/outside/grounds.js`: `leanAt`, `patternsAt`); `bakedAt` in the same file is plain numbers already.
- In the hub the roadsides (`roadside/skins.js`) and the hub's own floor (`hub/shell.js`) multiply their sand by `leanAt` too.

## What must come out
1. **The desert changes from place to place in the written ground as it does in the hub:** the colours, the washes, and the streaks, slabs, painted clay and far bushes as far as the picture's dots can hold them. What they cannot hold, say in one line.
2. **No line where grounds meet,** nor where the land meets sand of another's making: roadsides, the circuit's edge, the hub's floor, the places' yards. What cannot lean, name.
3. **No more pictures on the card than now,** or say how many MB. Charlie's count of the world: C:/consonance-scratch/c-d799-roads-rec/exo_memory/handback/p-d970-memory-C_2026-12-26.md
**Wrong if** a line shows where two grounds meet, or a ground in the written picture is another colour than in the hub at the same place.

## Whose files
Yours: `src/export/worldskin.js`, and what in `src/export/` draws sand of its own by place. Oscar's: `src/export/look/`, and the sand scan itself. Alpha has `look/table.js` and the land's near and far copies (`worldland.js`, `worldcoarse.js`, `worldjoins.js`) for the world in work: if you must touch those, ask with raise_pull.

## How to work
- Code: `C:/consonance-scratch/e-d797-seams`: `git switch -c e-d976-grounds a5c34a42`. Records: `git switch -c e-d976-rec` in `C:/consonance-scratch/e-d797-seams-rec`. If either has work not committed, commit it on its own branch first.
- Look at one or two sheets of the land, not the whole world. One look, from the air, over a place where two grounds meet. The picture of both pieces together is your next node, which comes by itself.
- Our own reader shows the land bare without `C:/consonance-scratch/c-d970-out/reader.patch` (Charlie's hand-back, "For the landing"). Use it for looking; do not commit it.
- The bench for pictures out of a written file: `world/kn5-picture` (node consonance/benches/bench.js find "<what for>"). If it does not fit, widen it; no script for one job.
- Heavy runs at BelowNormal through `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js`. While acs.exe is open: no hidden hub, browser or Blender, nothing over 3 GB; code goes on. Big files go to Z:. No helpers, no new worktree. Push nothing, and nothing goes into his game folder.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d976-grounds-E_2026-12-27.md` in `C:/consonance-scratch/e-d797-seams-rec`, headed ASSETTO, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`, alone on its line (GREEN: the branch can be merged); `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; the picture's path; the commit; what is weakest; the changelog line, and the MAP.md line if a source file is new. This BASE line only:
    BASE: C:/consonance-scratch/e-d797-seams a5c34a4233d9c14ca8c5ca0f4a7ba035fe22db53

BASE: C:/consonance-scratch/e-d797-seams a5c34a4233d9c14ca8c5ca0f4a7ba035fe22db53
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_ground_into_assetto_2026-12-27.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d887-floor-E_2026-12-26.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d939-light-O_2026-12-26.md · C:/consonance-scratch/c-d799-roads-rec/exo_memory/handback/p-d970-memory-C_2026-12-26.md
NEXT: E hand_on exo_memory/handback/p-d976-grounds-E_2026-12-27.md when the grounds are in the painted land and looked at once
