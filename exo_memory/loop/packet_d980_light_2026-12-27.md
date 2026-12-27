# Packet D980, light and haze: pane O: ASSETTO: the same place in the same light as the hub

LAP: D765 — light and haze (graph D980)
INQUIRY: the Assetto quality pass, 300 frames everywhere; small finds go on its list, nobody is rung for them
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Oscar this; Papa road and ground close up; Charlie the far rock; Bravo the small things; Echo the roads' width; Alpha the frames, the join, the one world; Harmonia the landing

## Amended
TOUCHES: src/export/ — seen at once: brightness, shade, haze; cheap to undo: a branch that is in no world until one is written from it

## His words
- 27 December, 06:05: "it needs to look better, closer, a lot closer to the hub in our engine, and also run smoother"
- 26 December, 16:52: "the general lighting somehow needs an overhaul but its in game assetto lighting idk how to make it look better with how it just is"

READ FIRST: his words above; Bravo's pairs and list, `C:/consonance-scratch/b-d799-hall-rec/exo_memory/handback/p-d980-pairs-B_2026-12-27.md`, and its sheet; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_assetto_general_light_2026-12-26.md`, which this piece takes up; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_assetto_quality_pass_2026-12-27.md`, part 9; the game's pictures in `C:/consonance-scratch/a-d980-out/visit/cost/pictures/`; your own `C:/consonance-scratch/o-d807-stand-rec/exo_memory/handback/p-d979-walls-light-O_2026-12-27.md`; the research `C:/Users/nname/Desktop/lighthouse/exo_memory/research/world_into_assetto_2026-12-23.md` and `C:/Users/nname/Desktop/lighthouse/exo_memory/research/hub_lighting_two_modes_2026-12-12.md`. Name in the hand-back what you opened.

## What must come out
1. **What is ours and what is his weather and filter,** by the pairs: the game's pictures are dark and brown, the sky grey-green, far rock hard and without haze. Say of each which side it comes from, and how you know.
2. **What the track may set for every player, set:** haze on far rock as the hub has it, light thrown back into shade (`BOUNCED_LIGHT_MULT` is 0 in the world he drives), how bright sand and rock stand in the sun, soft dark in corners.
3. **What only his settings can give, not changed:** a list of dresses for the next visit, the same stops, his own settings among them, so that he picks from one page. Ready to run, not run.
4. The night's own look stays, he likes it; your lamps and headlights stand as you handed them on.
**What it costs is said with it.** All shade together cost 1.1 ms of 5.5 at the hub BY NIGHT; by day it is not measured (Alpha, board, "CORRECTION to FRAMES D980"; the no-shade rows in `visit.txt` are night). Alpha rules what casts shade; nothing here adds to it without Alpha's word on the board.
**Wrong if** it looks like the hub from one spot and burns out in the next, or his other tracks look different afterwards.

## How to work
- Code: a new branch `o-d980-light` on your own `o-d980-lamps` in `C:/consonance-scratch/p-d769-small`. Records: `C:/consonance-scratch/o-d807-stand-rec`.
- Yours: `src/export/look/light.js`, `rules.js`, `vao.js`, the light's settings in `look/index.js` and `worldlook.js`, `src/export/air/`. Not yours: pictures of road and ground (Papa), rock's own pictures and far copies (Charlie).
- No land is painted: Alpha paints it once, at the end, with your figures in it.
- Nobody opens the game. His settings, weather and filter are read, never written.
- While acs.exe is open: no hidden hub, browser or Blender, nothing over 3 GB. One hidden hub at a time in the room: `--on C:/consonance-scratch/one-hidden-hub`. Runs at BelowNormal through `C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js`. Push nothing.
- T-180 is public: no lap ids, room paths, his words or other makers' filter names in code or commits.
- One look. You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d980-light-O_2026-12-27.md` in your records checkout, headed ASSETTO, twelve lines at most: `VERDICT:` first; ours against his weather; what is set, with old and new figure; cost; the visit's list by path; branch and commit; what only the game can show; changelog and MAP.md lines are in the branch; `BASE: C:/consonance-scratch/p-d769-small <the graph's base sha>`.

BASE: C:/consonance-scratch/p-d769-small 601b699f
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_assetto_general_light_2026-12-26.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_assetto_quality_pass_2026-12-27.md · C:/consonance-scratch/a-d980-out/visit/cost/visit.txt
NEXT: O hand_on exo_memory/handback/p-d980-light-O_2026-12-27.md when the track's own share of the light is set and the visit's list is ready
