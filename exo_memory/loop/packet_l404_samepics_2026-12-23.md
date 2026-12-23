# Packet L404, node samepics: pane P: the check that the pictures are the same

LAP: L404 — samepics: the check that the pictures are the same
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: O still things and the mirror; B send only what changed; A the land, the beams and the cliffs; E the measuring run; C the palms as one list, which does not land; P the check that the pictures are the same, then O's, B's and A's work joined and looked at. Harmonia lands once, at the end.

## His words
- 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 05:25: "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first."
- 12-22 22:53: "...optimized while remianing good looking while also getting even better as its optimized"
- 04:14, on the lap before: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.
All in `loop/start_smooth_2_2026-12-23-L.md` and `loop/cut_l403_later_2026-12-23.md`.

## What must come out
One rule for O's, B's and A's work, as a setting of the bench `map-stills`:
1. **Two checkouts, the same views:** its fixed cameras, by day and night, with water and steam held at one moment, the same in both.
2. **Ten points of one fast flight,** the same path and the same frames in both, the picture taken while the camera is moving and never after it has settled. It must be fast enough for the wild plants to be picked again (they are when the eye has moved 12 m) and for the solar farm's ground to rise.
3. **Pixel for pixel:** for each view the share of pixels that differ, how far the worst one is off, and where. Where a difference is only edge noise, it says how much.
4. **It must be able to fail:** the same checkout against itself comes out the same, and a planted change (one group moved by 10 cm as the file is served) is found.
5. A few views can be asked for, so a pane can check its own places in about a minute.

Put the sha and the one command on the board as soon as it runs. The arithmetic gets one test without a browser, `consonance/benches/world/map-stills/same.test.js`.

## What was read in the code (T-180 at 935f8ec; check it yourself)
- `consonance/benches/lib/hubworld.js` can hold the cameras (`hold`, `window.__still`), stop the hub drawing its own frames (`window.__hand`, then `W.tick` and `W.render`), and change a file as it is served (`patches`).
- What moves by itself: `tick(dt)` of the areas through `outside/desert.js:269-272`, three's own time node, and the sun by the clock. `--clock` or `date` fixes the last one.

## READ FIRST (paths under `exo_memory/`)
1. His words above.
2. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 5 and 6.
3. `loop/framerate_swarm_2026-12-23/9_critic_our_code.md`: "What fell" and the table of ten. Then `0_measured_still_things.md` beside it.
4. The report your piece comes from, same folder: `3_shapes_far_and_plants.md`, the first test of item 1, for how such a pair is judged.
The hand-back names which of these you opened.

## Yours
`consonance/benches/world/map-stills/**`. `consonance/benches/lib/hubworld.js` is E's in this lap: use its settings, or ask there. Nothing in T-180.

## How to work
- **The room's side** (the bench, the hand-back, your line in `exo_memory/map/P.md`): worktree `C:/consonance-scratch/p-l404-rec`, branch `p-l404-rec`, from `C:/Consonance/lighthouse` at f1ecf32.
- Commit or remove everything before you hand on; a file git was never told about turns the gate red. Pictures, records and browser profiles go to `C:/consonance-scratch/p-l404-out/`, never into a worktree, except a few small .jpg.
- **New files:** a `## MAP.md lines for Harmonia` section in the hand-back, one line a file. The changelog line goes in the hand-back too.
- **Benches before scripts:** `node consonance/benches/bench.js show map-stills`, `show frame-times`. Both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Browsers and more than three test files** go through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`: two slots for six of you, so keep runs short. Muted, titled `zz-headless-test`, no window on his screen. No run without an end of its own at 6 minutes.
- **The machine alone is E's** (the measuring run). In an ordinary slot count draws, bytes and script, in pairs, and read shares, not ms. Look at the board before a run; while the hold is on, run nothing.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His own cars are not opened; his tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Up to 3 helpers, each with its own files. Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- **Hand on by 06:10.** Three panes wait for it: a plain version that works beats a fine one late. The machine goes off at 08:00.

## Hand-back
`exo_memory/handback/p-l404-samepics-P_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the command; the same checkout against itself, in figures; the planted change found; how long a small and a whole run take. The first block at most 15 lines, the whole at most 6000 bytes.
It carries this line, and no other BASE line:
    BASE: C:/consonance-scratch/p-l404-rec f1ecf329cd04511f8050dfe95a32b853c101157b

BASE: C:/consonance-scratch/p-l404-rec f1ecf329cd04511f8050dfe95a32b853c101157b
SOURCES: exo_memory/loop/start_smooth_2_2026-12-23-L.md; exo_memory/loop/framerate_swarm_2026-12-23/9_critic_our_code.md
NEXT: P hand_on exo_memory/handback/p-l404-samepics-P_2026-12-23.md when it can fail and does not cry wolf; the app sends you free when O's, B's and A's work is in
