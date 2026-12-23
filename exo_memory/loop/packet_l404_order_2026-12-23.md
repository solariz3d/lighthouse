# Packet L404, node order: pane A: the land after the building, the beams' early stop, the cliffs sliced

LAP: L404 — order: the land after the building, the beams' early stop, the cliffs sliced
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: O still things and the mirror; B send only what changed; A the land, the beams and the cliffs; E the measuring run; C the palms as one list, which does not land; P the check that the pictures are the same, then O's, B's and A's work joined and looked at. Harmonia lands once, at the end.

## His words
- 05:09: "when its in assetto corsa with the full track, i want to aim above 360 frames for sure. both for the preview in hub, and within the gameplay within assetto, that is the goal"
- 05:25: "keep in mind, this is for ultra PCs like ours. Most users will be in the range of 144-240hz monitors. but it doesnt mean we cant push beyond that and make it for ourselves first."
- 12-22 22:53: "...optimized while remianing good looking while also getting even better as its optimized"
- 04:14, on the lap before: "what is taking so long btw, over relying on tests again there is no way?" So: build, one check that can fail, hand on.
All in `loop/start_smooth_2_2026-12-23-L.md` and `loop/cut_l403_later_2026-12-23.md`.

## What must come out
1. **The land is drawn after the building,** so ground the building hides is not worked out. Order only; its shader is not in this piece.
2. **The sunbeams stop where the ray has left the room:** one way out before the 40 steps.
3. **The cliffs' long load is cut in slices.**

**The musts:** the card falls by 0.2 ms or more for the land, or that change is dropped. No ground sheet flickers. No frame over 50 ms from the cliffs while loading (83 to 96 today). The beams look the same from inside.
**The three stand alone:** one commit each, so one can be left out.
**Pictures the same.** P is making the picture check now: a setting of `map-stills` that takes two checkouts at the same views with water and steam held at one moment, and ten points of one fast flight, and counts the pixels that differ. Its sha goes on the board, likely by 06:10. Run it **once, on your own places**; P runs the whole set on the joined branch. Until it is there, two views by eye will do.

## What was read in the code (T-180 at 935f8ec; check it yourself)
- `outside/landdraw.js:45`: the land has `renderOrder = -1`, the roads -0.9 and up (:70). Why -1 is not written there. Several sheets lie on the land and count on the order, 0.3 to 5.
- The beams: `inRoom` and `air` at `hub/sun.js:90-98`; the march runs all its steps where `len` is 0.
- The cliffs: `areas/cliffs/index.js:57-63`, from `makeShell` to `makeLip`. The makers stand in `areas/cave/rock.js:37,81,92` and `areas/cave/lip.js:21`, and the cave uses them too: its rock must come out the same.

## READ FIRST (paths under `exo_memory/`)
1. His words above.
2. `research/frame_rate_standards_and_beyond_2026-12-23.md`, sections 1, 5 and 6.
3. `loop/framerate_swarm_2026-12-23/9_critic_our_code.md`: "What fell" and the table of ten. Then `0_measured_still_things.md` beside it.
4. The report your piece comes from, same folder: `4_pixels_and_passes.md`, items 2 and 3, and `5_smooth_not_just_fast.md`, item 3.
The hand-back names which of these you opened.

## Yours
`app/home/world/outside/landdraw.js`, `hub/sun.js`, `areas/cliffs/**`, `areas/cave/rock.js`, `areas/cave/lip.js`, and the tests of those. `outside/desert.js` is O's.

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/a-l404-order`, branch `a-l404-order`, from `C:/Users/zackn/Downloads/t180-track-builder` at 935f8ec. Never build in the main checkout.
- **The room's side** (the hand-back, your line in `exo_memory/map/A.md`): worktree `C:/consonance-scratch/a-l404-rec`, branch `a-l404-rec`, from `C:/Consonance/lighthouse` at f1ecf32.
- Commit or remove everything before you hand on; a file git was never told about turns the gate red. Pictures, records and browser profiles go to `C:/consonance-scratch/a-l404-out/`, never into a worktree, except a few small .jpg.
- **New files:** a `## MAP.md lines for Harmonia` section in the hand-back, one line a file. The changelog line goes in the hand-back too.
- **Benches before scripts:** `node consonance/benches/bench.js show map-stills`, `show frame-times`. Both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Browsers and more than three test files** go through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`: two slots for six of you, so keep runs short. Muted, titled `zz-headless-test`, no window on his screen. No run without an end of its own at 6 minutes.
- **The machine alone is E's** (the measuring run), except for one turn of yours: the land's 0.2 ms and the beams are card time, and that needs it. Two rounds in pairs at the hub's own camera and outside, about two minutes; ask E on the board for the gap. The card's clock reads about a quarter low, so 0.15 on it is 0.2. Everything else in an ordinary slot; while the hold is on, run nothing.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His own cars are not opened; his tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Up to 3 helpers, each with its own files. Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- **Hand on by 06:35.** What missed its must is taken out of the branch and named. GREEN means: this branch can be merged as it stands. The machine goes off at 08:00.

## Hand-back
`exo_memory/handback/p-l404-order-A_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the card before and after for the land and for the beams, in pairs; the cliffs' longest frame before and after; what was dropped; what is weakest. The first block at most 15 lines, the whole at most 6000 bytes.
It carries this line, and no other BASE line:
    BASE: C:/consonance-scratch/a-l404-order 935f8ecd124454364f309146b9b4193fe658e934

BASE: C:/consonance-scratch/a-l404-order 935f8ecd124454364f309146b9b4193fe658e934
SOURCES: exo_memory/loop/start_smooth_2_2026-12-23-L.md; exo_memory/loop/framerate_swarm_2026-12-23/4_pixels_and_passes.md
NEXT: A hand_on exo_memory/handback/p-l404-order-A_2026-12-23.md when each of the three is met or dropped; the app sends free (P) when the other three are in
