# Packet L404, node palms: pane C: the pack's first test: the palms as one list, and what the plant is made of

LAP: L404 — palms: the pack's first test: the palms as one list, and what the plant is made of
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: O still things and the mirror; B send only what changed; A the land, the beams and the cliffs; E the measuring run; C the palms as one list, which does not land; P the check that the pictures are the same, then O's, B's and A's work joined and looked at. Harmonia lands once, at the end.

## His words
- 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 05:25: "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first."
- 12-22 22:53: "...optimized while remianing good looking while also getting even better as its optimized"
- 04:14, on the lap before: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.
All in `loop/start_smooth_2_2026-12-23-L.md` and `loop/cut_l403_later_2026-12-23.md`.

## What must come out
The next lap joins the far places into a few big pieces. This decides its shape.
1. **The count.** The nuclear plant's far draws by thing and by surface, as the scene holds them now: how many draws, copies, triangles and tiles each; how many different surfaces in all. Say for each thing whether it repeats (a list) or not (a joined piece), and what the plant would come to in draws for the hub and in pieces for the game.
2. **The trial.** The plant's palms alone as one list: one model for each version, every spot it stands, instead of a draw for each surface in each 160 m tile. Over the map, in pairs, before and after: draws, script as a share, the card if you can read it, and the picture.

**The must:** script falls by about 40 draws' worth and the picture is the same; or it says why not. Dead if the card rises by more than script saves. "It is not worth it for palms" is a good answer.

## What was read in the code (T-180 at 935f8ec; check it yourself)
- The tiles: `kit/place.js:73` on, one `InstancedMesh` for each surface in each tile (`tile = 160`). The plant hands its things to `kit.many` in `areas/nuclear/index.js` from line 33 on; its palms are made in `areas/nuclear/green.js:50`.
- **The palms changed last night:** their leaves now thin with the distance and have no far version (`thin` in `kit/place.js`, `kit/green.js`, `kit/thin.js`). The 45 draws and the 594 in report 3 are from before that. Count again first.
- One list has one bound, so it is drawn whenever any palm is in view, and `kit/thin.js` asks the distance once for each mesh: with one list for the whole plant, nearest decides for all. That may be where it fails.
- The gate runs one of the room's own tests for form; it measures nothing of yours.

## READ FIRST (paths under `exo_memory/`)
1. His words above.
2. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 5 and 6.
3. `loop/framerate_swarm_2026-12-23/9_critic_our_code.md`: "What fell" and the table of ten. Then `0_measured_still_things.md` beside it.
4. The report your piece comes from, same folder: `3_shapes_far_and_plants.md`, item 1.
5. The same research page, section 7, "Copies, one rule for both", and `loop/map_few_masters_many_copies_2026-12-23-L.md`: what the answer is for.
The hand-back names which of these you opened.

## Yours
Your trial worktree, all of it, and your evidence folder. `kit/green.js` is being changed by B on another branch: yours never meets it.

## How to work
- **The game's code:** a trial worktree `C:/consonance-scratch/c-l404-palms`, branch `c-l404-palms`, from `C:/Users/zackn/Downloads/t180-track-builder` at 935f8ec. **It does not land.** Commit there, and put the change as one `.patch` in your evidence folder: the next lap starts from it. It gets no BASE line.
- **The room's side** (the hand-back, your line in `exo_memory/map/C.md`): worktree `C:/consonance-scratch/c-l404-rec`, branch `c-l404-rec`, from `C:/Consonance/lighthouse` at f1ecf32.
- Commit or remove everything before you hand on; a file git was never told about turns the gate red. Pictures, records and browser profiles go to `C:/consonance-scratch/c-l404-out/`, never into a worktree, except a few small .jpg.
- **New files:** a `## MAP.md lines for Harmonia` section in the hand-back, one line a file. The changelog line goes in the hand-back too.
- **Benches before scripts:** `node consonance/benches/bench.js show map-stills`, `show frame-times`. Both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Browsers and more than three test files** go through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`: two slots for six of you, so keep runs short. Muted, titled `zz-headless-test`, no window on his screen. No run without an end of its own at 6 minutes.
- **The machine alone is E's** (the measuring run). In an ordinary slot count draws, bytes and script, in pairs, and read shares, not ms. Look at the board before a run; while the hold is on, run nothing.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His own cars are not opened; his tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Up to 3 helpers, each with its own files. Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- **Hand on by 06:55.** The count alone is worth handing on. The machine goes off at 08:00.

## Hand-back
`exo_memory/handback/p-l404-palms-C_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the answer in one line; the count as a table, dearest first; draws, script and card before and after; what the pack should make as lists and what as joined pieces; what is weakest. The first block at most 15 lines, the whole at most 6000 bytes.
It carries this line, and no other BASE line:
    BASE: C:/consonance-scratch/c-l404-rec f1ecf329cd04511f8050dfe95a32b853c101157b

BASE: C:/consonance-scratch/c-l404-rec f1ecf329cd04511f8050dfe95a32b853c101157b
SOURCES: exo_memory/loop/start_smooth_2_2026-12-23-L.md; exo_memory/research/frame_rate_standards_and_beyond_2026-12-23.md
NEXT: C hand_on exo_memory/handback/p-l404-palms-C_2026-12-23.md when the count stands and the trial is answered; the app rings Harmonia when the pass is in
