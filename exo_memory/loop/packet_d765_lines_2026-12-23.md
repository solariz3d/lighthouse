# Packet D765, node lines: pane E: the power lines are a place of their own, and what shows nothing is not drawn

LAP: D765 — lines: the power lines are a place of their own, and what shows nothing is not drawn
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: E measures D alone, then makes the power lines a place of their own; C the one list and its two readers; B counts the farms; A the lake's sheet; P the stars, then the before-and-after page; O the even step and the shader store. Harmonia lands what is green. In the next pass: the plant (C) and the farms (B) made of C's lists.

## His words
- 12-23 12:29: "after u figure that out, we need to get back onto the hub world work we had planned, bring that up in a comphrensive list"
- 12-23 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 12-22 22:53: "the map looks rlly good, but needs to be optimized while remianing good looking while also getting even better as its optimized"
All in `loop/start_hub_pack_1_2026-12-23-D.md`. And 04:14, on an earlier lap: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.

## What must come out
1. **The power lines of the whole map are no longer built by the nuclear plant's code.** They come in by themselves, are switched off by themselves, and a fault in one does not take the other down. The plant's own line still meets its pylons.
2. **The 34 draws that put nothing on the screen from over the map are gone:** the fence's chain-link has faded out by 900 m and is still drawn, twice, in 17 tiles. Count it before and after.
3. The picture is the same: `map-stills --same` against the base at the plant's and the lines' fixed cameras and in flight, noon and night.

**Wrong if:** the plant's draws over the map do not fall by the 55 that are the lines', or a fence is missing anywhere nearer than 900 m.

## What was looked at (T-180 at 200fe70f9; check it yourself)
`areas/nuclear/index.js:96` calls `buildLines`; the plant also takes six materials and `WEAR` from `areas/lines/index.js` (:9), so those stay importable. The fade is in `meshMaterial` in `areas/lines/index.js`. The count is C's (`p-l404-palms-C`): 514 draws, of them 55 the lines. Whether the loader's list of nine places can take a tenth, or the lines should be brought in beside it, was not looked at: yours to choose.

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
`app/home/world/areas/lines/*.js`, `areas/nuclear/index.js`, `areas/index.js`, `areas/plan.js` if you must, and the tests `hub-areas` and `hub-power`. The kit is C's: read it, do not edit it.

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/e-d765-lines`, branch `e-d765-lines`, from `C:/Users/nname/Downloads/t180-fresh` at 200fe70f9. That checkout itself stands at an old commit: never build in it or change it.
- **The room's side** (the hand-back, your line in `exo_memory/map/E.md`): worktree `C:/consonance-scratch/e-d765-lines-rec`, branch `e-d765-lines-rec`, from `C:/Users/nname/Desktop/lighthouse` at a48f2ac51.
- Commit by named path. Everything is committed or removed before you hand on: a file git was never told about turns the gate red. Pictures, records and browser profiles go to `C:/consonance-scratch/e-d765-out/`, never into a worktree, except a few small .jpg.
- **Benches before scripts** (`bench.js show map-stills`, `show frame-times`). On D set `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command itself.
- **Heavy runs** (a browser, a build, more than three test files) go through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Without `--run` it runs nothing and says nothing. Two slots for all of you: short runs, side by side where they do not touch each other. No run without an end of its own at 6 minutes.
- **The machine alone is E's.** While E holds it, run nothing heavy: read, write, build. Nobody else takes a frame time; count draws, bytes and shares.
- Browsers are headless, muted, titled `zz-headless-test`. No window on his screen. Never close `t180-track-builder.exe` or `acs.exe`; if his game runs, take no frame time. His cars, tracks, saves and AC folder are not opened: use `cars:30`.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, car or picture. Push nothing, install nothing.
- A new file gets its line in a `## MAP.md lines for Harmonia` section of the hand-back, and the changelog line goes in the hand-back too: neither file is edited on your branch.
- Another part's file is asked for on the board, never edited. You may refuse or change this brief: say why, with what you saw.
- What misses its must is taken out of the branch and named. GREEN means: this can be merged as it stands.

## Hand-back
`exo_memory/handback/p-d765-lines-E_2026-12-23.md`, written in your `-rec` worktree. First line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the draws over the map before and after, how the lines come in now, the picture check, what is weakest. The first block at most 15 lines, the whole at most 5000 bytes. It carries this line and no other BASE line:
    BASE: C:/consonance-scratch/e-d765-lines 200fe70f9b453df1319e4433bb0708c7b2e143dc

BASE: C:/consonance-scratch/e-d765-lines 200fe70f9b453df1319e4433bb0708c7b2e143dc
SOURCES: exo_memory/loop/start_hub_pack_1_2026-12-23.md; exo_memory/handback/p-l404-palms-C_2026-12-23.md; exo_memory/loop/sheet_world_cost_2_2026-12-23.md
NEXT: E hand_on exo_memory/handback/p-d765-lines-E_2026-12-23.md when the lines out of the plant is in; the app rings Harmonia when the pass is in
