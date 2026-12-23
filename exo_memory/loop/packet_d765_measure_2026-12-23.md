# Packet D765, node measure: pane E: what the hub costs on D, before anything is changed

LAP: D765 — measure: what the hub costs on D, before anything is changed
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: E measures D alone, then makes the power lines a place of their own; C the one list and its two readers; B counts the farms; A the lake's sheet; P the stars, then the before-and-after page; O the even step and the shader store. Harmonia lands what is green. In the next pass: the plant (C) and the farms (B) made of C's lists.

## His words
- 12-23 12:29: "after u figure that out, we need to get back onto the hub world work we had planned, bring that up in a comphrensive list"
- 12-23 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 12-22 22:53: "the map looks rlly good, but needs to be optimized while remianing good looking while also getting even better as its optimized"
All in `loop/start_hub_pack_1_2026-12-23-D.md`. And 04:14, on an earlier lap: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.

## What must come out
The sheet's own command ("The one command for D"), on the base 200fe70f9, at his window's size: the three lanes (script, the browser's drawing, the card) at the hub, outside and over the map.
1. **Twice, agreeing within the sheet's own error.** If they do not agree, say so and by how much; do not run until they do.
2. **Written beside the figures:** the power mode, the card's limit and clock (`nvidia-smi --query-gpu=enforced.power.limit,clocks.gr --format=csv`), the window's size and where you read it, the screen's rate.
3. One line on which lane is the longest at each place, since that decides what the pack can give.
Then the cars line (`--beside cars:30 --beside-places hub,outside`), which the same command already holds.

**Wrong if:** a planted 3 ms does not come out in its own lane.

## What was looked at (T-180 at 200fe70f9; check it yourself)
The screen is 2560x1440 and **runs at 360 Hz today** (Win32_VideoController, 13:0x), not 144 as the swarm's report 5 has it. Power plan: Balanced. No heavy run and no hold at 12:49. The bench takes `--window`; `--quiet yes` is its own rule for the machine alone.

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
Only your sheet and hand-back: `exo_memory/loop/sheet_world_cost_D_2026-12-23.md` may be written if the table does not fit the hand-back.
**When:** Harmonia is building and installing last night's hub now. Take the hold once that run is out of the slots and no hub process is up. Everyone else's heavy work waits on yours, so: the hold for the runs only, and a board line when it is off.

## How to work
- **The room's side** (the hand-back, your line in `exo_memory/map/E.md`): worktree `C:/consonance-scratch/e-d765-measure-rec`, branch `e-d765-measure-rec`, from `C:/Users/nname/Desktop/lighthouse` at a48f2ac51.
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
`exo_memory/handback/p-d765-measure-E_2026-12-23.md`, written in your `-rec` worktree. First line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the table for D with the two rounds side by side, the power and the card, the longest lane at each place, what is weakest. The first block at most 15 lines, the whole at most 5000 bytes. It carries this line and no other BASE line:
    BASE: C:/consonance-scratch/e-d765-measure-rec a48f2ac513b20baef0a593632154184d9041208e

BASE: C:/consonance-scratch/e-d765-measure-rec a48f2ac513b20baef0a593632154184d9041208e
SOURCES: exo_memory/loop/start_hub_pack_1_2026-12-23.md; exo_memory/handback/p-l404-palms-C_2026-12-23.md; exo_memory/loop/sheet_world_cost_2_2026-12-23.md
NEXT: E hand_on exo_memory/handback/p-d765-measure-E_2026-12-23.md when the sheet for D is in; the app sends lines (E)
