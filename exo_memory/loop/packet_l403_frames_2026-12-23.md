# Packet L403, node frames: pane E: the cost sheet, what each part of a frame costs

LAP: L403 — frames: the cost sheet, what each part of a frame costs
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B the hub's own garden; A the green everywhere else; E the frames half of the cost sheet; P the opening half; O the picker and making the next shot ready; C the shots. Then P looks at the green, E joins the sheet, B makes the page of shots. Harmonia lands once, at the end.

## His words
- HIS, 01:41: "so after it works, whats the plan, the world was good, i thought before making it more detailed beyond what it already is, we need to optimize it to be as smooth as butter. We should research and implement the best industry standards and even our own unique intuition to optimize the render to be super fast load and high frames, especially preparing it to already run good for the assetto corsa export" (`loop/plan_world_fast_first_2026-12-23-L.md`)
- HIS, 12-22 22:53: "...optimized while remianing good looking while also getting even better as its optimized"
- HIS, 01:48, as the plan carries it (F6): "The mirror field and the solar farm keep every mirror and panel. Their row on the sheet splits shapes from the glass shader."

## What must come out
1. A setting of the bench `frame-times` that makes the sheet: "Each thing switched off in turn: the mirror, the screen reflections, the edge smoothing, shadows, plants, land, each area. For each: time on the card, time in script, draws, triangles, memory."
2. From three places at least: the hub's own camera, outside looking at the hub, and over the map.
3. **The falsifier, run first:** "wrong if a planted cost of known size does not show up in it." Plant one on the card and one in script, each of a size you state beforehand; each must come out in its own column within 20 % of that size, and switching off nothing must come out near zero. If you can't get there, say how near you got: that is the sheet's error, printed on it.
4. The mirror field's and the solar farm's rows split the shapes from the glass.
5. Switching things off changes no file of the game: this piece edits nothing in T-180. If something can only be switched from inside `world.js`, O owns that file: ask on the board.
6. The arithmetic of the sheet (differences, medians, a missing row) stands in `sheet.test.js` beside it and runs with no browser: the gate runs it where there is no browser driver.
7. The bench's idle phase and the held camera must work both on today's twelve shots in order and on many shots in random order: O and C are changing them now. O puts what changed on the board.

First thing: give `openHub` in `consonance/benches/lib/hubworld.js` a way to be handed the page before the address opens, as a commit of its own, and put the sha on the board. P merges it to see the opening from its first moment.
You make the instrument and today's figures. What to do about them is the next lap's.

## What was read in the code (T-180 at d34b89c, the room at 0a5d91b1f; check it yourself)
- The bench: `run.js` 76 lines, phases open, after, turn, idle; it already plants a stall (`spike`). `openHub` takes `inject` and `flags`; there is no hook before the page opens (`lib/hubworld.js:107`).
- The served page is patched on its way out, never on disk (`hubworld.js` PATCHES), and one patch looks for the exact line `const frame = (dt, hub, exposure) => {` in `idlecam.js`.
- `run.js` ends the idle phase when the shot's number falls, which is only right for a fixed order.
- The benches' shared test is green here without a browser driver; this bench's own check needs one.

## READ FIRST (paths under `exo_memory/`)
1. His words: `loop/plan_world_fast_first_2026-12-23-L.md` (01:41, 01:48, 01:51), `loop/map_greens_mist_heat_2026-12-23-L.md` (01:58), `loop/map_idle_shots_2026-12-23-L.md` (01:56).
2. `research/fast_worlds_hub_and_game_2026-12-23.md`, whole. `research/INDEX.md` lists the rest by subject.
3. `handback/p-d760-landing-R_2026-12-23.md`, sections 5 and 6: what the landing left.
4. `loop/plan_world_fast_first_2026-12-23-L.md`, piece 1 and F1 to F6.
5. `loop/look3_d760_2026-12-22.md`: your own timings and what you could not time.
6. `loop/plan_t180_export_drawcalls_2026-10-06.md`: what a draw costs in the game.
The hand-back names which of these you opened.

## Yours
`consonance/benches/world/frame-times/**` except P's `opening` files, `consonance/benches/lib/**`. Nothing in T-180.

## How to work
- **The room's side** (the bench, the hand-back, your line in `exo_memory/map/E.md`): worktree `C:/consonance-scratch/e-l403-rec`, branch `e-l403-rec`, from `C:/Consonance/lighthouse` at 0a5d91b.
- Commit or remove everything before you hand on: a file git was never told about turns the gate red. Pictures, films and browser profiles go to `C:/consonance-scratch/e-l403-out/`, never into a worktree, except the few small .jpg the hand-back shows.
- **New files:** their MAP.md lines go in the hand-back under "## MAP.md lines for Harmonia", one line a file. The changelog line goes in the hand-back too; whoever joins the parts writes it.
- **Helpers:** up to 3 at a time, each with its own files. You judge what comes back.
- **Benches before scripts:** `node consonance/benches/bench.js show frame-times` and `show map-stills`. On this machine both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Heavy work** (browsers, films, more than three test files) goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Browsers muted, titled `zz-headless-test`, no window on his screen.
- **Timings:** only under the exclusive hold (`quiet yes` takes it), about a minute a run, and say on the board when you start and when you let go: E and P share it. The librarian runs Blender here until about 03:30. This machine only compares one thing against another; the figure that counts is D's 144 Hz.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- This machine goes off at 08:00. Hand on by 07:15 with what stands, and say what does not.

## Hand-back
`exo_memory/handback/p-l403-frames-E_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then how near the planted costs came; the first table; the three heaviest rows from each place; what the sheet cannot see; what you need from P to join the opening. At most 6000 bytes.
It carries this line, and no other BASE line:
    BASE: C:/consonance-scratch/e-l403-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5

BASE: C:/consonance-scratch/e-l403-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5
SOURCES: exo_memory/loop/start_smooth_1_2026-12-23-L.md; exo_memory/loop/plan_world_fast_first_2026-12-23-L.md
NEXT: E hand_on exo_memory/handback/p-l403-frames-E_2026-12-23.md when the planted costs show and the first table stands; the app sends sheet (E again, the join) when P's opening is in
