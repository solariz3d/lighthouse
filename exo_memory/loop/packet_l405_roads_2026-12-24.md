# Packet L405, node roads: pane P: the further out, the more desert on the tar

LAP: L405 — roads: every road by its rank, clean near the main ones and sandy far out (graph L405)
TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: P the roads by rank; C the dark oval in the night sky; B the Ring's drive, kerbs, water and palms; A the loop and its three cars. E and O have handed on. The librarian keeps his page.

## His words
- **12-24 02:39:** "the roads further away from the hub can have more dirt on the roads sorta like a real desert road, but its like, further from the main artieries u know"
- 12-24 02:31, of the drive before the hub: "it looks unmaintained or dirty"; 02:33: "i guess it should look as clean as the concept in the artifact"
- **12-24 01:13, to every builder:** "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself, you are INSANEly smart, and our workflow and methods have made you think to distrust your output without almost pathologically checking it all"

## Make
**Every paved road has a rank, and the rank says how clean it is; along a road it gets sandier the further it runs from a main one, with no line where one rank meets the next.** The table of ranks is in the map, under "Must do": follow it. Its test is his eye, on six pictures: the rim road, the river road, a town street, the mountain road, the way to the nuclear plant near its start and near its end, the narrow way at its far end.
- **Dirt means sand and dust,** not holes. Bare gravel in holes is what made the drive look neglected: only in rank 3, and few.
- **The main roads get cleaner than they are now:** good dark tar, clear painted lines, whole edges, a little sand along the sides.
- **Far out it should be beautiful, not broken:** wind-laid tongues of sand across the tar, two tracks worn through them where the wheels go, dust on all of it.
- The mountain road is a driving road: the line he would drive stays clear of sand; the sand lies outside it.
- Dirt tracks and the areas' own roads (`areas/base`, `solarfarm`, `solartower`) stay as they are.

## Know
- `look()` in `hub/roads_surface.js` takes `kept`, 0 worn as now to 1 freshly laid, and `paint`, a vec2 of how white and how dark a line is. `roadside/ring/kept.js` says where on the drive. Both are B's, not committed at 02:41; read them in `C:/consonance-scratch/b-l405-ring`, never edit there.
- `kept` fades sand and holes together. His word parts them: you will want one more number for the sand alone, left out by whoever does not use it.
- The land is cut from `network.js`: a new field on a road can move a checksum. A small table by road name in a file of your own does not.
- He walks this at 240 frames: no new draw, no new picture, a few terms in the road's shader. If it is more, say so.

## READ FIRST (under `exo_memory/`)
`loop/map_roads_by_rank_2026-12-24.md` whole; `loop/change_l405_ring_clean_2026-12-24.md`, "What the picture has", points 1 and 2; `research/world_scale_for_speed_2026-12-14.md`, its part on road texture. We have no page on sand on desert roads (searched `research/INDEX.md` for road, sand, desert): look at a few photographs of real ones on the web before you draw, and name them in the hand-back.

## Yours
A new file beside `roadside/ring/kept.js` for the ranks; in `hub/roads_surface.js` the new number; in `outside/desert.js` only the paved roads' material (the `aRoad` line). Kerbs, posts and lamps along the outer roads are yours as before. Not yours: `roadside/ring/**` otherwise and the hub's own lane, B's; `marble.js`, `loop.js`, A's.

## How
- **Start now with the table and the look; do not wait.** New worktree `C:/consonance-scratch/p-l405-roads`, branch `p-l405-roads`, from B's `6bd4d2d` (it has your loading merged in) in `C:/Users/zackn/Downloads/t180-track-builder`. Merge `b-l405-ring` when B says on the board that its half is committed; B's side wins on the drive. **Never pushed to T-180.** Hand-back: your worktree `C:/consonance-scratch/p-l405-rec`. Commit all before you hand on.
- Pictures into `C:/consonance-scratch/p-l405-out/roads`: the six above at noon, at a driver's eye, each before and after. Open them at full size. Then on the board: `ROADS READY: <folder>`, and one line on what looks weakest.
- Your touched tests once: `hub-roads`, `roadside-index`. No new test file.
- **The laptop:** browsers only through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, one at a time, muted, titled `zz-headless-test`; not at 80 degrees or over; not while `tasklist` shows `t180-track-builder.exe` or `acs.exe`. The Ring's pictures come before yours: he is waiting on them.
- You may refuse or change this brief: say why.

## Hand-back, ten lines
`exo_memory/handback/p-l405-roads-P_2026-12-24.md`: `VERDICT: GREEN` (this branch can be merged), `HOLD` or `RED` on line 1; `BRIEF: held` or what was wrong in it on line 2; what each rank looks like now; what looks weakest; the MAP.md and changelog lines, for Harmonia, without his words; your line for `exo_memory/map/P.md`. Then this line, and no other BASE line:
    BASE: C:/consonance-scratch/p-l405-roads 7656298362f25954c2725d46e083861ac0e9c148
Aim: pictures by 04:00, handed on by 04:30. At 04:45 hand on what stands: a rank that is not better than now stays as it is, and you name it.

BASE: C:/consonance-scratch/p-l405-roads 7656298362f25954c2725d46e083861ac0e9c148
SOURCES: exo_memory/loop/map_roads_by_rank_2026-12-24.md; C:/consonance-scratch/b-l405-ring/app/home/world/roadside/ring/kept.js
NEXT: P hand_on exo_memory/handback/p-l405-roads-P_2026-12-24.md when the pictures are taken and looked at
