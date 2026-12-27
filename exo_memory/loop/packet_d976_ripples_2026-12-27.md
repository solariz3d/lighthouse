# Packet D976, node ripples: pane O: ASSETTO: wind ripples in the sand beside the road

LAP: D765 — ripples (graph D976)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Oscar the ripples, having done the marks on dirt and the ground's light in the game; Echo the eight grounds, then all pieces put on Alpha's join; Charlie the plants' wind; Alpha the join of hub and exporter, then the world; Papa the list of what else is missing; Harmonia the hub build; Bravo the grandstand

**This is about ASSETTO**, the track `t180b_world_look`. The hub has the ripples already. They go into the next world he gets, which waits for them (his 03:06: "make all current for the next build").

## Amended
TOUCHES: src/export/ — seen at once: it is how the sand looks from the car, looked at before he sees it; cheap to undo: a branch that is in no world until one is written from it, and the world before stays as the way back

## His words
- 27 December, 03:01: "what about the ground texture, what stalled? what was completed?"
- 26 December, 16:28, from the car in Assetto: "the roads are so good, i love the dirt also, cant wait for the new ground texture eventually, we should do sand"
- 26 December, 17:16, of the hub's ripples: "sand looks preem"

READ FIRST:
1. C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_ground_into_assetto_2026-12-27.md: the librarian's map, part 2 is yours
2. C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d765-ripples-LIB_2026-12-26.md, and the hub's look he said yes to: C:/consonance-scratch/lib-from-L-1225/sand/look2/sheet_eyes.jpg
3. C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d939-light-O_2026-12-26.md, point 1: yours
4. the research: C:/Users/nname/Desktop/lighthouse/exo_memory/research/world_into_assetto_2026-12-23.md

## Known
- The hub's sums: `blown` in `app/home/world/outside/landskin.js`, at b21a750a (also in the tree `C:/consonance-scratch/lib-ripples`): tongues of loose sand, ripples 0.15 m apart, low waves of 2.6 m, none on hard ground. By the map they are not in a5c34a42.
- The game lays one sand scan by the world's x and z, everywhere the mask's red is, the moist soil too (`src/export/worldskin.js`, `skinAt`'s mask). A picture that repeats is the game's way; the hub's formula cannot run there.
- **The librarian's open question, half answered in the code:** the land wears way `b` now (`src/export/look/index.js`, `openLook`'s default), `ksMultilayer`, which has no relief. Ways `c` and `d` in the same file carry a relief for each scan. Whether anybody has seen `c` or `d` in the game I have not checked, and nobody opens the game for this.

## What must come out
1. **From the car, the loose sand beside the road has wind ripples** that read as the hub's do.
2. **None on slab, clay, gravel or tar,** and no tile to be seen from the air or down a long straight.
3. The way is yours: painted light and dark in the scan, a relief, or both. If it changes the shader the whole land wears, say what that risks without a look in the game, and keep the way back to one word.
4. **No more pictures on the card than now,** or say how many MB: his card was near full.
**Wrong if** a tile repeats from the air, the sand reads as a beach, or ripples lie on hard ground.

## Whose files
Yours: `src/export/look/` but not `look/table.js` (Alpha's, for the join) nor the plants' materials (Charlie's, for the wind), and the sand scan. `src/export/worldskin.js` is Echo's while this runs, and the scan's picture is made in it (`scanTextures`): hand your own in from `look/`, or ask Echo for the one line with raise_pull.
Echo paints how the desert changes from place to place. If your ripples need to know where the ground is hard, that comes from Echo's side too: agree it with raise_pull early.

## How to work
- Code: `C:/consonance-scratch/p-d769-small`: `git switch -c o-d976-ripples a5c34a42`; your `o-d973-start` stays as it is, Harmonia builds from its commit. Records: `git switch -c o-d976-rec` in `C:/consonance-scratch/o-d807-stand-rec`. If either has work not committed, commit it on its own branch first.
- Look at one sheet of the land, not the whole world. One look: near, from the car, and from the air. The picture of both pieces together is Echo's next node.
- Our own reader shows the land bare without `C:/consonance-scratch/c-d970-out/reader.patch` (Charlie's D970 hand-back). Use it for looking; do not commit it.
- The bench for pictures out of a written file: `world/kn5-picture` (node consonance/benches/bench.js find "<what for>"). If it does not fit, widen it; no script for one job.
- Heavy runs at BelowNormal through `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js`. While acs.exe is open: no hidden hub, browser or Blender, nothing over 3 GB; code goes on. Big files go to Z:. No helpers, no new worktree. Push nothing, and nothing goes into his game folder.
- T-180 is public: no lap ids, room paths or his words in code or commits.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d976-ripples-O_2026-12-27.md` in `C:/consonance-scratch/o-d807-stand-rec`, headed ASSETTO, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`, alone on its line (GREEN: the branch can be merged); `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; the picture's path; the commit; what is weakest; the changelog line, and the MAP.md line if a source file is new. This BASE line only:
    BASE: C:/consonance-scratch/p-d769-small a5c34a4233d9c14ca8c5ca0f4a7ba035fe22db53

BASE: C:/consonance-scratch/p-d769-small a5c34a4233d9c14ca8c5ca0f4a7ba035fe22db53
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_ground_into_assetto_2026-12-27.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d765-ripples-LIB_2026-12-26.md · C:/consonance-scratch/c-d799-roads/src/export/look/index.js · C:/consonance-scratch/c-d799-roads/src/export/worldskin.js · C:/consonance-scratch/lib-ripples/app/home/world/outside/landskin.js
NEXT: O hand_on exo_memory/handback/p-d976-ripples-O_2026-12-27.md when the ripples are in the written sand and looked at once
