# Packet L403, node shots: pane C: the idle shots themselves, five families

LAP: L403 — shots: the idle shots themselves, five families
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B the hub's own garden; A the green everywhere else; E the frames half of the cost sheet; P the opening half; O the picker and making the next shot ready; C the shots. Then P looks at the green, E joins the sheet, B makes the page of shots. Harmonia lands once, at the end.

## His words
- HIS, 01:56: "id like more than 12 idle shots, perhaps a few more of the environment different intelligent angles show casing the world around the perspective of the hub, but also more sick idle shots of the cars in the show room, will come back to the car you have selected, but can also randomly lock onto other cars in the show room, so each car should have the same subset of vehicle focused idle shots, mixed in with interior shots of many cars and interior architecture, mixed with the exterior shots of the hub focus with environment focused, with the hub as secondary shots, like there should be a ton, and they arent sequentially scripted, can be in any random order." (`loop/map_idle_shots_2026-12-23-L.md`)

## What must come out
1. M1: "Five families: one car; many cars; the building inside; the hub from outside; the world with the hub behind it. At least 10 / 8 / 8 / 8 / 18."
2. M2: "The car family is written once and works on every car, by the car's own size and nose. Checked for 1 to 24 cars, each bay, the longest and the shortest car."
3. M6: "No camera inside a wall, a tree, a car or the ground, through the whole move (the test has this for the room and the land; the areas' own buildings are new)."
4. **Look at every one,** large, by day and at night, before you call it a shot: `map-stills` photographs idle shots. A shot that is only correct is not enough; each has something to see in it, and no two of a family look alike. Drop and replace the weak ones.
5. Lenses, heights and pan speeds by the research. The present rules on pan speed and on seeing the hub hold for the new ones.
6. Every shot carries its family and what it needs loaded, so the picker can choose and prepare it.

**Wrong if:** "with the names hidden he can tell what comes next, or a car he did not choose looks worse than the one he did."

**The seam with O.** A shot in the table carries `name`, `family` ('car', 'cars', 'inside', 'hub' or 'world'), `lens`, `dur`, `kind`, `out`, `dip`, `ev`, `evNight`, `cam`, `look`, and `needs`: the areas whose close version it shows. O picks the car and hands `poseOf` its bay, where its nose points now, its length, width and height. Change this together, on the board. O's first commit splits `idlecam.js` and puts the placing in `idleplace.js`, yours from then on. Until it is there, plan the shots and find their places with stills.

## What was read in the code (T-180 at d34b89c, the room at 0a5d91b1f; check it yourself)
- Twelve shots in one order now (`app/home/world/idleshots.js`), 6 to 8 s each. A point is given round the car's bay, the room, the sun, the ramp, the gate (its header explains).
- `map-stills` believes there are exactly 12 idle shots (`consonance/benches/world/map-stills/run.js:12`) and takes one pose of each, for the chosen car.
- The test knows the room's columns, masts, cars, ramp and the ground; the nine areas' buildings it does not know.
- The header of `idleshots.js` still carries words of his and lap ids. The repository is public: they go when you rewrite it.

## READ FIRST (paths under `exo_memory/`)
1. His words: `loop/plan_world_fast_first_2026-12-23-L.md` (01:41, 01:48, 01:51), `loop/map_greens_mist_heat_2026-12-23-L.md` (01:58), `loop/map_idle_shots_2026-12-23-L.md` (01:56).
2. `research/fast_worlds_hub_and_game_2026-12-23.md`, whole. `research/INDEX.md` lists the rest by subject.
3. `handback/p-d760-landing-R_2026-12-23.md`, sections 5 and 6: what the landing left.
4. `research/showroom_idle_cameras_2026-12-13.md`: lenses, heights, pan speed, cut rules. Its car shots 2, 3, 6, 7, 8 and 12 were never built.
5. `handback/p-l365-idlecam-B_2026-12-14.md`: what was built and why.
The hand-back names which of these you opened.

## Yours
`app/home/world/idleshots.js`, `app/home/world/idleplace.js` and the new `world-idleshots` test, after O's first commit. In the room: `consonance/benches/world/map-stills/**`, so it photographs every shot of the table, of any car, on an old checkout and on a new one.

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/c-l403-shots`, branch `c-l403-shots`, from `C:/Users/zackn/Downloads/t180-track-builder` at d34b89c; merge O's first commit (its sha is on the board). Never build in the main checkout.
- **The room's side** (the bench, the hand-back, your line in `exo_memory/map/C.md`): worktree `C:/consonance-scratch/c-l403-rec`, branch `c-l403-rec`, from `C:/Consonance/lighthouse` at 0a5d91b.
- Commit or remove everything before you hand on: a file git was never told about turns the gate red. Pictures, films and browser profiles go to `C:/consonance-scratch/c-l403-out/`, never into a worktree, except the few small .jpg the hand-back shows.
- **New files:** their MAP.md lines go in the hand-back under "## MAP.md lines for Harmonia", one line a file. The changelog line goes in the hand-back too; whoever joins the parts writes it.
- **Helpers:** up to 3 at a time, each with its own files. You judge what comes back.
- **Benches before scripts:** `node consonance/benches/bench.js show frame-times` and `show map-stills`. On this machine both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Heavy work** (browsers, films, more than three test files) goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Browsers muted, titled `zz-headless-test`, no window on his screen.
- **No frame times from you.** E and P hold the machine alone for those; a browser of yours beside them spoils the run, so look at the board first.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- This machine goes off at 08:00. Hand on by 07:15 with what stands, and say what does not.

## Hand-back
`exo_memory/handback/p-l403-shots-C_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the count of each family; the six best as small pictures and the three weakest by name; what M6 now knows of each area; what B must check on the page. At most 6000 bytes.
It carries these lines, and no other BASE line:
    BASE: C:/consonance-scratch/c-l403-shots d34b89cb05a716946a24622430fa385409da5497
    BASE: C:/consonance-scratch/c-l403-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5

BASE: C:/consonance-scratch/c-l403-shots d34b89cb05a716946a24622430fa385409da5497
BASE: C:/consonance-scratch/c-l403-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5
SOURCES: exo_memory/loop/start_smooth_1_2026-12-23-L.md; exo_memory/loop/map_idle_shots_2026-12-23-L.md
NEXT: C hand_on exo_memory/handback/p-l403-shots-C_2026-12-23.md when every shot was looked at and the clear-of-everything test holds; the app sends shotpage (B) when O's picker is in too
