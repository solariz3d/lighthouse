# Packet D768, node proof: pane E: his world in the builder, the proof, behind a switch

LAP: D768 — proof: his world in the builder, the proof, behind a switch
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: one builder, you. P has the first pieces for Assetto (D769), A the week's review. No file of yours is another's.

**This stands behind your open pieces.** D765 (why his hub runs badly) has first call on you and on the machine, then D767. Work on this while those wait for a run or for another pane.

## His words
- 12-22 23:01: "...we just need to plan on L tonight the experimental new track builder where we can put the world into the program drawn for me to see and it must be optimized there too."
- 12-23 14:11: "keep working all day". He has not said go to this step in words; it starts because nothing he sees changes with the switch off (`loop/queue_day_2026-12-23-D.md`, item 3).
- 12-23 13:45, on helpers: "but make sure they plan right". 04:14: "over relying on tests again there is no way?" So: build, one check that can fail, hand on.

## What must come out
In the builder's own page, with the switch on: the land with its three buttes, one road that passes behind a butte, one handle dragged.
1. **Rock hides road and road hides rock,** right in a picture from each side of the butte.
2. **The handle stays on the road in every frame of a recorded drag,** and a handle behind the road or the rock does not show through where today's builder hides it.
3. **Switch off, which is how it ships:** `app/test/drag-frame.test.js` reads as before (from 16:35 on read by the landing on a quiet machine, against the base; the gate runs `app/test/preview.test.js` and `app/test/preview-world.test.js`), and no file of the world is asked for. A test that is red when one is.
4. One frame size and rough times with the switch on, marked rough: the count that matters is step 1's.
The switch is a saved setting or a word in the address, in no menu yet: he sees it first.
**Wrong if** the road shows through the butte, dragging feels later than in today's builder, or the handles leave the road.

## Two ways, and when to change
- **First:** the hub's renderer draws land and road; the old canvas on top keeps the handles, clear behind them (it is painted solid today, `app/preview/renderer.js:581`), and keeps the road as depth only. Picking works from the path and the camera and stays.
- **If any "wrong if" holds, the second, the same day, once:** the builder's own renderer draws the land from `outside/land.js`, which is plain sums with no imports. One engine, right depth, plainer look.
- Both fail: stop, HOLD, say which row failed. That is a result.
Read, not tried, by the plan: the two canvases may stand one frame apart while he drags.

## READ FIRST (paths under `exo_memory/`)
1. `loop/plan_world_in_builder_2026-12-23-L.md`: "What tonight's read adds" and step 0.
2. `loop/map_world_in_builder_2026-12-22-D.md`: W1 to W4 and "Run first".
3. The heads of `app/preview/renderer.js`, `app/preview/preview.js`, `app/home/world/outside/land.js`, `outside/desert.js`.

## Yours
`app/preview/preview.js`, `app/preview/renderer.js`, `app/preview/index.js`, `app/preview/world*.js`, `app/index.html`, `app/settings.js`, `app/test/preview-world*.test.js`. `app/home/world/**` is read and imported, never changed: P, B, C and O have it open. If something there has to change, ask on the board.

## How to work
- Plan first: half a page by the six points of `exo_memory/loop/start_new_land_2026-12-23-D.md`, "Added 13:47", in `C:/consonance-scratch/e-d768-out/plan_proof.md`, its path on the board. **P reads it against the code before a helper goes out.** Helpers as many as the piece really splits into, each with its own files.
- The game: worktree `C:/consonance-scratch/e-d768-proof`, branch of that name, from `C:/Users/nname/Downloads/t180-fresh` at 200fe70f9 (that checkout itself is never built in or changed). The hand-back and your map line: worktree `C:/consonance-scratch/e-d768-proof-rec`, from `C:/Users/nname/Desktop/lighthouse` at 601770f0d. Named paths; all committed or removed before you hand on.
- Inside another's timing hold run nothing, light or heavy. A browser, a build or more than three test files go through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. No browser of ours while `t180-track-builder.exe` or `T-180 hub preview.exe` is open; close neither, nor `acs.exe`. Browsers headless, muted, titled `zz-headless-test`; no window on his screen.
- Never: push, install, land on main; his cars, tracks, saves or AC folder; his words, lap ids or room paths in code or commits; another maker's name. The game's repository is public.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d768-proof-E_2026-12-23.md`, in your `-rec` worktree: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each must with its command; what is weakest; `## MAP.md lines for Harmonia` for each new file, and the changelog line. Its first block at most 15 lines, the whole at most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/e-d768-proof 200fe70f9b453df1319e4433bb0708c7b2e143dc

BASE: C:/consonance-scratch/e-d768-proof 200fe70f9b453df1319e4433bb0708c7b2e143dc
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_world_in_builder_2026-12-23-L.md; C:/consonance-scratch/c-d765-patch/app/preview/renderer.js
NEXT: E hand_on exo_memory/handback/p-d768-proof-E_2026-12-23.md when the three rows hold, or both ways have failed
