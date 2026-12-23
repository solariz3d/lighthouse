# Packet L403, node picker: pane O: the idle shots come in any order, each made ready before its cut

LAP: L403 — picker: the idle shots come in any order, each made ready before its cut
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B the hub's own garden; A the green everywhere else; E the frames half of the cost sheet; P the opening half; O the picker and making the next shot ready; C the shots. Then P looks at the green, E joins the sheet, B makes the page of shots. Harmonia lands once, at the end.

## His words
- HIS, 01:56: "id like more than 12 idle shots, perhaps a few more of the environment different intelligent angles show casing the world around the perspective of the hub, but also more sick idle shots of the cars in the show room, will come back to the car you have selected, but can also randomly lock onto other cars in the show room, so each car should have the same subset of vehicle focused idle shots, mixed in with interior shots of many cars and interior architecture, mixed with the exterior shots of the hub focus with environment focused, with the hub as secondary shots, like there should be a ton, and they arent sequentially scripted, can be in any random order." (`loop/map_idle_shots_2026-12-23-L.md`)
- HIS, 01:41: "so after it works, whats the plan, the world was good, i thought before making it more detailed beyond what it already is, we need to optimize it to be as smooth as butter. We should research and implement the best industry standards and even our own unique intuition to optimize the render to be super fast load and high frames, especially preparing it to already run good for the assetto corsa export" (`loop/plan_world_fast_first_2026-12-23-L.md`)

## What must come out
1. **First, within the first half hour, a commit that only moves:** `idlecam.js` keeps the director; where a shot's camera stands (the measures, the points, `poseOf`, `checkShots`) goes to a new `app/home/world/idleplace.js`, with its rules moved from the `world-idlecam` test to a new `world-idleshots` test. All 15 rules still green. Put the sha on the board: C starts from it and owns `idleplace.js`, `idleshots.js` and that new test from then on.
2. M3: "Random, with rules held on every pick and not round a loop: never two wides, two closes or two outside shots in a row; each cut turns over 30 degrees or moves two lenses; no shot again until most of the others have shown. A seed makes a run repeatable for the tests: 10,000 picks, no rule broken." The rules hold for any table, so test on made-up ones too; C's is not ready when you start.
3. M4: "The selected car comes back: at least one in three car shots. The selection itself never changes."
4. M5: "**The next shot is picked one ahead and made ready while this one plays:** the car's full pictures and light, the area's close version, the list of what is seen. Not ready in time: another shot is taken. No soft car, no pop, no late frame at a cut. The extra car's full pictures are let go after." The list of what is seen is a later lap's: leave a place for it, build nothing.
5. What stands today stays: the start after 30 s, any input gliding back in 0.5 s, reduced motion, the dip through dark.

**Wrong if:** "with the names hidden he can tell what comes next, or a car he did not choose looks worse than the one he did."

**The seam with C.** A shot in the table carries `name`, `family` ('car', 'cars', 'inside', 'hub' or 'world'), `lens`, `dur`, `kind`, `out`, `dip`, `ev`, `evNight`, `cam`, `look`, and `needs`: the areas whose close version it shows. You choose which car a 'car' shot is about and hand `poseOf` that car: its bay, where its nose points now, its length, width and height. Change this together, on the board.

## What was read in the code (T-180 at d34b89c, the room at 0a5d91b1f; check it yourself)
- `'car'` means the chosen car only (`world.js:340`). Only the chosen car and one either side wear full pictures (`world.js:68`, SHARP = 1); the rest wear small copies. The car lights reach the lit slot only (`world.js:318`, `themes/solar_carpark.js:88`); both forms of each car are compiled at the opening (`world.js:612`).
- The chosen car turns, 0.36 rad/s (`turn.js:22`); the others stand still.
- An area's close version is asked for at 1.35 times its swap distance (`areas/index.js:39`).
- **Two benches reach into `idlecam.js` by its text.** `consonance/benches/lib/hubworld.js:53-58` looks for the exact line `const frame = (dt, hub, exposure) => {` and uses `shots`, `poseOf`, `measuresOf`, `ctxNow`, `room` and `evOf` just inside it; `frame-times/run.js` reads `W.idle.start()` and `W.idle.state()` (`state`, `shot`). Keep those working, or tell E on the board what they are now.

## READ FIRST (paths under `exo_memory/`)
1. His words: `loop/plan_world_fast_first_2026-12-23-L.md` (01:41, 01:48, 01:51), `loop/map_greens_mist_heat_2026-12-23-L.md` (01:58), `loop/map_idle_shots_2026-12-23-L.md` (01:56).
2. `research/fast_worlds_hub_and_game_2026-12-23.md`, whole. `research/INDEX.md` lists the rest by subject.
3. `handback/p-d760-landing-R_2026-12-23.md`, sections 5 and 6: what the landing left.
4. `research/showroom_idle_cameras_2026-12-13.md`: the cut rules.
5. `handback/p-l365-idlecam-B_2026-12-14.md`: what was built and why.
The hand-back names which of these you opened.

## Yours
`app/home/world/world.js` (yours alone in this lap: the sheet asks you for anything it needs there), `idlecam.js`, `themes/**` (in `solar_carpark.js` the garden's line :50 and one call for it are B's), the `world-idlecam` test. `idleplace.js` only until your first commit.
`areas/index.js` is A's: if you must ask an area for its close version early, say on the board what call you need.

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/o-l403-picker`, branch `o-l403-picker`, from `C:/Users/zackn/Downloads/t180-track-builder` at d34b89c. Never build in the main checkout.
- **The room's side** (the hand-back, your line in `exo_memory/map/O.md`): worktree `C:/consonance-scratch/o-l403-rec`, branch `o-l403-rec`, from `C:/Consonance/lighthouse` at 0a5d91b.
- Commit or remove everything before you hand on: a file git was never told about turns the gate red. Pictures, films and browser profiles go to `C:/consonance-scratch/o-l403-out/`, never into a worktree, except the few small .jpg the hand-back shows.
- **New files:** their MAP.md lines go in the hand-back under "## MAP.md lines for Harmonia", one line a file. The changelog line goes in the hand-back too; whoever joins the parts writes it.
- **Helpers:** up to 3 at a time, each with its own files. You judge what comes back.
- **Benches before scripts:** `node consonance/benches/bench.js show frame-times` and `show map-stills`. On this machine both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Heavy work** (browsers, films, more than three test files) goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Browsers muted, titled `zz-headless-test`, no window on his screen.
- **No frame times from you.** E and P hold the machine alone for those; a browser of yours beside them spoils the run, so look at the board first.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- This machine goes off at 08:00. Hand on by 07:15 with what stands, and say what does not.

## Hand-back
`exo_memory/handback/p-l403-picker-O_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then how it feels to watch, in plain words; the 10,000 picks; what a cut to an unready shot does; what was seen at a cut to a car he did not choose; what B must check on the page. At most 6000 bytes.
It carries this line, and no other BASE line:
    BASE: C:/consonance-scratch/o-l403-picker d34b89cb05a716946a24622430fa385409da5497

BASE: C:/consonance-scratch/o-l403-picker d34b89cb05a716946a24622430fa385409da5497
SOURCES: exo_memory/loop/start_smooth_1_2026-12-23-L.md; exo_memory/loop/map_idle_shots_2026-12-23-L.md
NEXT: O hand_on exo_memory/handback/p-l403-picker-O_2026-12-23.md when the rules hold and a car nobody chose comes up sharp and lit; the app sends shotpage (B) when C's shots are in too
