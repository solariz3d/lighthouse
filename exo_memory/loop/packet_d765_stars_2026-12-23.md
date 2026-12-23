# Packet D765, node stars: pane P: the real night sky over the hub

LAP: D765 — stars: the real night sky over the hub
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: E measures D alone, then makes the power lines a place of their own; C the one list and its two readers; B counts the farms; A the lake's sheet; P the stars, then the before-and-after page; O the even step and the shader store. Harmonia lands what is green. In the next pass: the plant (C) and the farms (B) made of C's lists.

## His words
- 12-23 12:29: "after u figure that out, we need to get back onto the hub world work we had planned, bring that up in a comphrensive list"
- 12-23 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 12-22 22:53: "the map looks rlly good, but needs to be optimized while remianing good looking while also getting even better as its optimized"
All in `loop/start_hub_pack_1_2026-12-23-D.md`. And 04:14, on an earlier lap: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.

## What must come out
His, 12-22 23:00: "we could just use real star scans of the sky as the sky box if we make it looks good".
1. **First the licence:** the terms and the credit line of each source, read on its own page, before a byte of it is used. The credit stands where the terms ask for it. If the terms do not allow it in a public repository, take another catalogue and say which.
2. **The bright stars are real ones, from a catalogue,** in their places, brightness and colour, drawn as points that stay sharp at 2560x1440. **The Milky Way is a small picture.**
3. **They turn with the hub's own clock** and do not swim when the camera turns.
4. **The water holds a softened copy,** not the hard white dots in columns he saw.
5. By day nothing changes, and the night costs no more draws than a few. Say the files' size.

**Wrong if:** close up at his window's size the stars are soft blobs or square cells, or they slide against the sky as the camera turns.
One test, `app/test/hub-stars.test.js`: a few named stars stand where the sky has them at a set time and place, and have moved rightly six hours on.

## What was looked at (T-180 at 200fe70f9; check it yourself)
Today each star is a random square cell: `outside/desert.js` `skyOf` (:72), the lines with `floor(d.mul(820)`; the Milky Way is one band of noise under it. The water mirrors the same `skyOf` (:136), so do the areas' pools and the windows. The librarian's lean for the source: NASA's Deep Star Maps 2020, https://science.nasa.gov/svs/deep-star-maps-2020. Its terms were **not** fully checked.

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
`app/home/world/outside/desert.js`, `outside/sky.js`, new `outside/stars*.js`, new files in `app/home/world/assets/sky/`, `tools/hub-stars.cjs` (what made them, so they can be made again), `app/test/hub-stars.test.js` (new), `world-desert` and `hub-assets` tests where the change needs it, and the credit in `README.md`. A may give you one line for `drawLake`; O may ask for one at the beat (:278).
Your next step after this one is the page he looks at: keep the cameras you use.

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/p-d765-stars`, branch `p-d765-stars`, from `C:/Users/nname/Downloads/t180-fresh` at 200fe70f9. That checkout itself stands at an old commit: never build in it or change it.
- **The room's side** (the hand-back, your line in `exo_memory/map/P.md`): worktree `C:/consonance-scratch/p-d765-stars-rec`, branch `p-d765-stars-rec`, from `C:/Users/nname/Desktop/lighthouse` at a48f2ac51.
- Commit by named path. Everything is committed or removed before you hand on: a file git was never told about turns the gate red. Pictures, records and browser profiles go to `C:/consonance-scratch/p-d765-out/`, never into a worktree, except a few small .jpg.
- **Benches before scripts** (`bench.js show map-stills`, `show frame-times`). On D set `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command itself.
- **Heavy runs** (a browser, a build, more than three test files) go through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Without `--run` it runs nothing and says nothing. Two slots for all of you: short runs, side by side where they do not touch each other. No run without an end of its own at 6 minutes.
- **The machine alone is E's.** While E holds it, run nothing heavy: read, write, build. Nobody else takes a frame time; count draws, bytes and shares.
- Browsers are headless, muted, titled `zz-headless-test`. No window on his screen. Never close `t180-track-builder.exe` or `acs.exe`; if his game runs, take no frame time. His cars, tracks, saves and AC folder are not opened: use `cars:30`.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, car or picture. Push nothing, install nothing.
- A new file gets its line in a `## MAP.md lines for Harmonia` section of the hand-back, and the changelog line goes in the hand-back too: neither file is edited on your branch.
- Another part's file is asked for on the board, never edited. You may refuse or change this brief: say why, with what you saw.
- What misses its must is taken out of the branch and named. GREEN means: this can be merged as it stands.

## Hand-back
`exo_memory/handback/p-d765-stars-P_2026-12-23.md`, written in your `-rec` worktree. First line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then each source with its terms and credit line, the files and their size, stills at 2560x1440 of sky and water before and after, the draws, what is weakest. The first block at most 15 lines, the whole at most 5000 bytes. It carries this line and no other BASE line:
    BASE: C:/consonance-scratch/p-d765-stars 200fe70f9b453df1319e4433bb0708c7b2e143dc

BASE: C:/consonance-scratch/p-d765-stars 200fe70f9b453df1319e4433bb0708c7b2e143dc
SOURCES: exo_memory/loop/start_hub_pack_1_2026-12-23.md; exo_memory/handback/p-l404-palms-C_2026-12-23.md; exo_memory/loop/sheet_world_cost_2_2026-12-23.md
NEXT: P hand_on exo_memory/handback/p-d765-stars-P_2026-12-23.md when the night sky is in; the app sends page (P) when the lake, the stars and the step are all in
