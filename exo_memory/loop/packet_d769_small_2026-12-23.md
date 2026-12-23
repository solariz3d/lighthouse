# Packet D769, node small: pane P: the world into Assetto, small: one land tile, one butte, one place, as files

LAP: D769 — small: the world into Assetto, small: one land tile, one butte, one place, as files
TIER: prove it (the exporter his tracks go through) — seen at once: no; cheap to undo: yes
SPLIT: one builder, you. E has the world in the builder (D768).

**This stands behind your open pieces.** D765 (why his hub runs badly) has first call on you and on the machine, then D767. Work on this while those wait for a run or for another pane.

## His words
- 12-23 01:41: "...especially preparing it to already run good for the assetto corsa export"
- 12-23 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 12-23 13:45, on helpers: "but make sure they plan right". 04:14: "over relying on tests again there is no way?" So: build, one check that can fail, hand on.

## What must come out
**Files the game can take, made by one command from the hub's own sources, checked by file and by count. No drive, and nothing is put in his AC folder:** the drive waits for him.
1. **One land tile, one butte** (the buttes are part of the land), **one place** of the nine, the one with the plainest far version. Near and far versions with their distances; today every mesh is written with `lodIn` and `lodOut` 0 (`src/export/kn5write.js`).
2. **The ground's own material for the game.** The hub mixes three photo scans in a shader the game cannot run. The same three scans and a painted mask, in a shader the game has. This is the biggest unknown: do it first, and say what it cannot do.
3. **Counts, read back from the file** by `tools/kn5.cjs`: no mesh over 32,768 points; what is hit apart from what is seen; meshes, triangles, textures and bytes per piece, and from those a sum for the whole land and all nine places against 1,000 meshes in view and about 2 M triangles.
4. **His tracks come out as before:** a track exported before and after your change is the same file, byte for byte. Every test that reads a kn5 runs.
5. The same spot side by side, the hub's picture and your file drawn by `src/lookmatch/raster.js` if it can; if not, say so.
Every scan and model in it has its licence row; nothing of another maker's.
**Wrong if** the sum for the whole world says it cannot fit: then say what has to be smaller, and by how much. That is worth as much as the files.

## READ FIRST (paths under `exo_memory/`)
1. `loop/plan_world_in_builder_2026-12-23-L.md`, points 6 to 8 and step 4; `loop/plan_world_fast_first_2026-12-23-L.md`, F4 and piece 6.
2. `research/csp_far_scenery_and_trees_2026-12-23.md`; the export part of `research/fast_worlds_hub_and_game_2026-12-23.md`.
3. `loop/plan_t180_export_drawcalls_2026-10-06.md`: the one measured case of what makes his game slow.

**Research on this piece, read before building (added 14:35):** `exo_memory/research/world_into_assetto_2026-12-23.md` (still being written; the librarian sends it). The hand-back says what you took from it.

## Yours
`tools/world-ac*.cjs`, `src/export/world*.js`, `src/export/kn5write.js`, `src/export/scene.js`, `test/export_world*.test.js`. The two existing files only for the distances, and only so that a scene without them is written as today. The rest of `src/export` and all of `app/home/world` are read only. Files made go to `C:/consonance-scratch/p-d769-out/`.

## How to work
- Plan first: half a page by the six points of `exo_memory/loop/start_new_land_2026-12-23-D.md`, "Added 13:47", in `C:/consonance-scratch/p-d769-out/plan_small.md`, its path on the board. **E reads it against the code before a helper goes out.** Helpers as many as the piece really splits into, each with its own files.
- The game: worktree `C:/consonance-scratch/p-d769-small`, branch of that name, from `C:/Users/nname/Downloads/t180-fresh` at 200fe70f9 (that checkout itself is never built in or changed). The hand-back and your map line: worktree `C:/consonance-scratch/p-d769-small-rec`, from `C:/Users/nname/Desktop/lighthouse` at 601770f0d. Named paths; all committed or removed before you hand on.
- Inside another's timing hold run nothing, light or heavy. A browser, a build or more than three test files go through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. No browser of ours while `t180-track-builder.exe` or `T-180 hub preview.exe` is open; close neither, nor `acs.exe`. Browsers headless, muted, titled `zz-headless-test`; no window on his screen.
- Never: push, install, land on main; his cars, tracks, saves or AC folder; his words, lap ids or room paths in code or commits; another maker's name. The game's repository is public.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d769-small-P_2026-12-23.md`, in your `-rec` worktree: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each must with its command; what is weakest; `## MAP.md lines for Harmonia` for each new file, and the changelog line. Its first block at most 15 lines, the whole at most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/p-d769-small 200fe70f9b453df1319e4433bb0708c7b2e143dc

BASE: C:/consonance-scratch/p-d769-small 200fe70f9b453df1319e4433bb0708c7b2e143dc
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_world_in_builder_2026-12-23-L.md; C:/consonance-scratch/c-d765-patch/src/export/kn5write.js
NEXT: P hand_on exo_memory/handback/p-d769-small-P_2026-12-23.md when the counts are read back from the files
