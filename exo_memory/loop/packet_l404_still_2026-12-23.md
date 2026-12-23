# Packet L404, node still: pane O: still things left alone, and the mirror's short list

LAP: L404 — still: still things left alone, and the mirror's short list
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: O still things and the mirror; B send only what changed; A the land, the beams and the cliffs; E the measuring run; C the palms as one list, which does not land; P the check that the pictures are the same, then O's, B's and A's work joined and looked at. Harmonia lands once, at the end.

## His words
- 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 05:25: "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first."
- 12-22 22:53: "...optimized while remianing good looking while also getting even better as its optimized"
- 04:14, on the lap before: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.
All in `loop/start_smooth_2_2026-12-23-L.md` and `loop/cut_l403_later_2026-12-23.md`.

## What must come out
1. **Still things are not worked out again each frame.** The movers are found in flight, with the clock running a day, and only named groups that never moved are frozen. Not the scene's one switch: that freezes the movers too.
2. **The mirror walks only the cars and the lights.** The lights stay in, or shaders may be built anew.
3. **The places' own clock** no longer skips every second frame when a frame is under 4 ms.
4. **A thing added or moved later stands right:** a place that comes in, its near version, a car chosen or turned. One new test, `app/test/world-still.test.js`, shows it, and shows that a mover is never frozen.

**The must:** script in the drawing falls by at least 35, 30 and 15 % at the sheet's three places (hub, outside, over the map), in pairs. The trial had 46, 40 and 23.
**Pictures the same.** P is making the picture check now: a setting of `map-stills` that takes two checkouts at the same views with water and steam held at one moment, and ten points of one fast flight, and counts the pixels that differ. Its sha goes on the board, likely by 06:10. Run it **once, on your own places**; P runs the whole set on the joined branch. Until it is there, two views by eye will do.

## What was read in the code (T-180 at 935f8ec; check it yourself)
- The mirror's draw is wrapped at `themes/og.js:112-116`; its layer already limits what it draws, not what it walks.
- The clock: `outside/desert.js:271`, `if (now - last < 4) return`.
- Places are added at `areas/index.js` `ready` (it already works a thing out once on adding) and near versions in `askNear`.
- **Known movers:** the solar farm's `world` group and its ground follow the eye (`areas/solarfarm/index.js:47`, `areas/solarfarm/ground.js:100`); the cave's mirror and the light follow the sun (`areas/cave/dig.js:109`, `hub/sun.js:145`). There may be more.
- The librarian's trial, page only: `exo_memory/loop/framerate_swarm_2026-12-23/still_trial.js`. Copy it to your out folder and change the paths at its head: that is your pair.

## READ FIRST (paths under `exo_memory/`)
1. His words above.
2. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 5 and 6.
3. `loop/framerate_swarm_2026-12-23/9_critic_our_code.md`: "What fell" and the table of ten. Then `0_measured_still_things.md` beside it.
4. The report your piece comes from, same folder: `1_script_per_frame.md`, item 1, and `4_pixels_and_passes.md`, item 1.
The hand-back names which of these you opened.

## Yours
`app/home/world/themes/og.js`, `outside/desert.js`, `areas/index.js`, `app/home/world/world.js`, one new file under `app/home/world/` if you want one, and the new test. B owns `areas/solarfarm/**`, `areas/solartower/**` and `hub/garden_wild.js`; A owns `outside/landdraw.js` and `hub/sun.js`: read them, name their groups, do not edit them.

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/o-l404-still`, branch `o-l404-still`, from `C:/Users/zackn/Downloads/t180-track-builder` at 935f8ec. Never build in the main checkout.
- **The room's side** (the hand-back, your line in `exo_memory/map/O.md`): worktree `C:/consonance-scratch/o-l404-rec`, branch `o-l404-rec`, from `C:/Consonance/lighthouse` at f1ecf32.
- Commit or remove everything before you hand on; a file git was never told about turns the gate red. Pictures, records and browser profiles go to `C:/consonance-scratch/o-l404-out/`, never into a worktree, except a few small .jpg.
- **New files:** a `## MAP.md lines for Harmonia` section in the hand-back, one line a file. The changelog line goes in the hand-back too.
- **Benches before scripts:** `node consonance/benches/bench.js show map-stills`, `show frame-times`. Both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Browsers and more than three test files** go through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`: two slots for six of you, so keep runs short. Muted, titled `zz-headless-test`, no window on his screen. No run without an end of its own at 6 minutes.
- **The machine alone is E's** (the measuring run). In an ordinary slot count draws, bytes and script, in pairs, and read shares, not ms. Look at the board before a run; while the hold is on, run nothing.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His own cars are not opened; his tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Up to 3 helpers, each with its own files. Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- **Hand on by 06:35.** What missed its must is taken out of the branch and named. GREEN means: this branch can be merged as it stands. The machine goes off at 08:00.

## Hand-back
`exo_memory/handback/p-l404-still-O_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the three falls in % beside the trial's; the list of movers and how they were found; what is frozen, by name; what is weakest. The first block at most 15 lines, the whole at most 6000 bytes.
It carries this line, and no other BASE line:
    BASE: C:/consonance-scratch/o-l404-still 935f8ecd124454364f309146b9b4193fe658e934

BASE: C:/consonance-scratch/o-l404-still 935f8ecd124454364f309146b9b4193fe658e934
SOURCES: exo_memory/loop/start_smooth_2_2026-12-23-L.md; exo_memory/loop/framerate_swarm_2026-12-23/0_measured_still_things.md
NEXT: O hand_on exo_memory/handback/p-l404-still-O_2026-12-23.md when the three falls are met and the movers move; the app sends free (P) when the other three are in
