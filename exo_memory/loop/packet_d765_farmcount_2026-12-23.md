# Packet D765, node farmcount: pane B: the terraced farms counted, and how they come down by three quarters

LAP: D765 — farmcount: the terraced farms counted, and how they come down by three quarters
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: E measures D alone, then makes the power lines a place of their own; C the one list and its two readers; B counts the farms; A the lake's sheet; P the stars, then the before-and-after page; O the even step and the shader store. Harmonia lands what is green. In the next pass: the plant (C) and the farms (B) made of C's lists.

## His words
- 12-23 12:29: "after u figure that out, we need to get back onto the hub world work we had planned, bring that up in a comphrensive list"
- 12-23 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 12-22 22:53: "the map looks rlly good, but needs to be optimized while remianing good looking while also getting even better as its optimized"
All in `loop/start_hub_pack_1_2026-12-23-D.md`. And 04:14, on an earlier lap: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.

## What must come out
As C did for the plant (`p-l404-palms-C`, its table):
1. **Every draw the farms make from over the map, traced to the thing that makes it.** The rows add up to the whole; 275 on L.
2. Which of them put nothing on the screen.
3. **For each thing, what it becomes:** one list, joined by surface in a far version, or left alone and why. With the draws it would leave, so the sum can be held against 69 or fewer. If it cannot get there, say what stands in the way.
4. What C's list has to be able to do for the farms. **Tell C early, on the board and in a file:** C is settling the form now.

**Wrong if:** the rows do not add up, or the plan needs something plainer than he sees today.

## What was looked at (T-180 at 200fe70f9; check it yourself)
"The farms" are `app/home/world/areas/farms/` (index, near, plants, leaves, lines, night), not the solar farm. The 275 is from `sheet_world_cost_2026-12-23.md:36`, on L. They have crowds of their own in `near.js`, not the kit's.

## READ FIRST (paths under `exo_memory/`)
1. His words above, and `loop/start_hub_pack_1_2026-12-23-D.md`, your piece and "Seams".
2. `loop/map_few_masters_many_copies_2026-12-23-L.md`: the rule, the traps, M1 to M4.
3. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 2 and 5.
4. `handback/p-l404-palms-C_2026-12-23.md`: "What the pack should make" and "What the next builder needs". Its patch is in the evidence folder.
5. `loop/sheet_world_cost_2_2026-12-23.md`: the three lanes, and "The one command for D".
6. Sky and lake: `loop/handoff_lighthouse_2026-12-22-D.md:26-28`, picture `loop/hub_faults_2026-12-22/lake_through_canyon.jpg`.
7. Even step: `loop/framerate_swarm_2026-12-23/5_smooth_not_just_fast.md`, items 1 and 2.
Read whole what your piece rests on; skim the rest. The hand-back names which of these you opened. Before a new rig: `node consonance/benches/bench.js find "<what for>"`.

## Yours
Only the hand-back and its evidence folder. Read `app/home/world/areas/farms/**` in a checkout at 200fe70f9; change nothing in it. The building is yours in the next pass.

## How to work
- **The room's side** (the hand-back, your line in `exo_memory/map/B.md`): worktree `C:/consonance-scratch/b-d765-farmcount-rec`, branch `b-d765-farmcount-rec`, from `C:/Users/nname/Desktop/lighthouse` at a48f2ac51.
- Commit by named path. Everything is committed or removed before you hand on: a file git was never told about turns the gate red. Pictures, records and browser profiles go to `C:/consonance-scratch/b-d765-out/`, never into a worktree, except a few small .jpg.
- **Benches before scripts** (`bench.js show map-stills`, `show frame-times`). On D set `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command itself.
- **Heavy runs** (a browser, a build, more than three test files) go through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Without `--run` it runs nothing and says nothing. Two slots for all of you: short runs, side by side where they do not touch each other. No run without an end of its own at 6 minutes.
- **The machine alone is E's.** While E holds it, run nothing heavy: read, write, build. Nobody else takes a frame time; count draws, bytes and shares.
- Browsers are headless, muted, titled `zz-headless-test`. No window on his screen. Never close `t180-track-builder.exe` or `acs.exe`; if his game runs, take no frame time. His cars, tracks, saves and AC folder are not opened: use `cars:30`.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, car or picture. Push nothing, install nothing.
- A new file gets its line in a `## MAP.md lines for Harmonia` section of the hand-back, and the changelog line goes in the hand-back too: neither file is edited on your branch.
- Another part's file is asked for on the board, never edited. You may refuse or change this brief: say why, with what you saw.
- What misses its must is taken out of the branch and named. GREEN means: this can be merged as it stands.

## Hand-back
`exo_memory/handback/p-d765-farmcount-B_2026-12-23.md`, written in your `-rec` worktree. First line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the table, the draws that show nothing, the plan with its sum, what C's list needs. The first block at most 15 lines, the whole at most 5000 bytes. It carries this line and no other BASE line:
    BASE: C:/consonance-scratch/b-d765-farmcount-rec a48f2ac513b20baef0a593632154184d9041208e

BASE: C:/consonance-scratch/b-d765-farmcount-rec a48f2ac513b20baef0a593632154184d9041208e
SOURCES: exo_memory/loop/start_hub_pack_1_2026-12-23.md; exo_memory/handback/p-l404-palms-C_2026-12-23.md; exo_memory/loop/sheet_world_cost_2_2026-12-23.md
NEXT: B hand_on exo_memory/handback/p-d765-farmcount-B_2026-12-23.md when the plan the farms are built from is in; the app rings Harmonia when the pass is in
