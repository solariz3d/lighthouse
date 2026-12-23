# Packet L403, node greenhub: pane B: the hub's own green stops jumping

LAP: L403 — greenhub: the hub's own green stops jumping
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B the hub's own garden; A the green everywhere else; E the frames half of the cost sheet; P the opening half; O the picker and making the next shot ready; C the shots. Then P looks at the green, E joins the sheet, B makes the page of shots. Harmonia lands once, at the end.

## His words
- HIS, 01:58: "also noticed a bug in a clip i noticed of the hub, the shubry , the greenery, it needs to render in at a further distance fully by a solid amount to avoid pesky pop in with it, also i had the idea, i want water effects, like watering some of the plants or like a general air mist too to cool down the air above the hub like how they do in china. you know what I mean? It could be a cool effect during the day hot hours, even simulate the shimmer of heat during the day in some areas that would make sense extra effect" (`loop/map_greens_mist_heat_2026-12-23-L.md`). Only the green is in this lap; the water, the mist and the shimmer wait.

## What must come out
1. **First, the test that shows it** (A1): "one group, one camera just inside and just outside the switch, two pictures. The green's share of pixels, its brightness and its shadow jump now; after the fix they do not." It must show the jump in today's code, and none for a camera that moves the same step where nothing switches. Say the line between "jump" and "no jump" before you fix anything. A uses it for the other greens and P for the last look, so it is a bench of its own, `consonance/benches/world/green-jump`, and its sha goes on the board as soon as it runs.
2. A2: "Every leaf drawn to at least 160 m, about three times today's."
3. A3: "No switch at all past that. The leaves are already in shuffled order, so any first part is a fair sample: draw fewer little by little as the distance grows, and let those left grow a little to match."
4. **One rule for all the green:** how the share and the size follow the distance is written once, in a new file `app/home/world/kit/thin.js`. Make it the first commit of your T-180 branch, alone, and put its sha on the board: A merges it and builds on it.
5. The shadow goes with the leaves, little by little. It never leaves in one frame.
6. Triangles of the garden with 14 cars at 0, 55, 100, 160 and 300 m, before and after. (A5 read 481,038 whole against 151,039 thinned.) P times it afterwards, you do not.

**Wrong if:** "in a slow flight out from the hub, played at his speed, he can point at the moment the plants change."

## What was read in the code (T-180 at d34b89c, the room at 0a5d91b1f; check it yourself)
- The switch is `FAR = 55` at `app/home/world/hub/garden.js:27`, plus the group's radius at `garden_leaf.js:109`: a plain THREE.LOD, no fade. Leaves go to one in four at 1.8 times the size, vines to one in three at 1.6, and the far mesh is marked `noShadow`.
- The shuffle is at `garden_leaf.js:100`.
- `app/test/hub-garden.test.js` is green at the base.

## READ FIRST (paths under `exo_memory/`)
1. His words: `loop/plan_world_fast_first_2026-12-23-L.md` (01:41, 01:48, 01:51), `loop/map_greens_mist_heat_2026-12-23-L.md` (01:58), `loop/map_idle_shots_2026-12-23-L.md` (01:56).
2. `research/fast_worlds_hub_and_game_2026-12-23.md`, whole. `research/INDEX.md` lists the rest by subject.
3. `handback/p-d760-landing-R_2026-12-23.md`, sections 5 and 6: what the landing left.
4. `loop/map_greens_mist_heat_2026-12-23-L.md`, part A, whole.
5. `handback/p-d760-garden-B_2026-12-22.md` and `handback/p-d760-sun2-B_2026-12-22.md`: the leaf counts.
The hand-back names which of these you opened.

## Yours
`app/home/world/hub/garden.js`, `hub/garden_leaf.js`, the new `kit/thin.js`, `app/test/hub-garden.test.js` and any new `app/test/hub-green*` test; in `themes/solar_carpark.js` only the garden's own line (:50) and one call for it if it needs one each frame (the rest of that file is O's). In the room: `consonance/benches/world/green-jump/**`. `consonance/benches/lib/**` is E's: ask there.
Not yours: `hub/garden_wild*.js` (A).

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/b-l403-greenhub`, branch `b-l403-greenhub`, from `C:/Users/zackn/Downloads/t180-track-builder` at d34b89c. Never build in the main checkout.
- **The room's side** (the bench, the hand-back, your line in `exo_memory/map/B.md`): worktree `C:/consonance-scratch/b-l403-rec`, branch `b-l403-rec`, from `C:/Consonance/lighthouse` at 0a5d91b.
- Commit or remove everything before you hand on: a file git was never told about turns the gate red. Pictures, films and browser profiles go to `C:/consonance-scratch/b-l403-out/`, never into a worktree, except the few small .jpg the hand-back shows.
- **New files:** their MAP.md lines go in the hand-back under "## MAP.md lines for Harmonia", one line a file. The changelog line goes in the hand-back too; whoever joins the parts writes it.
- **Helpers:** up to 3 at a time, each with its own files. You judge what comes back.
- **Benches before scripts:** `node consonance/benches/bench.js show frame-times` and `show map-stills`. On this machine both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Heavy work** (browsers, films, more than three test files) goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Browsers muted, titled `zz-headless-test`, no window on his screen.
- **No frame times from you.** E and P hold the machine alone for those; a browser of yours beside them spoils the run, so look at the board first.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- This machine goes off at 08:00. Hand on by 07:15 with what stands, and say what does not.

## Hand-back
`exo_memory/handback/p-l403-greenhub-B_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then what he would see now, in plain words; the test's figures before and after; two pairs of small pictures; what is weakest; what P must look at. At most 6000 bytes.
It carries these lines, and no other BASE line:
    BASE: C:/consonance-scratch/b-l403-greenhub d34b89cb05a716946a24622430fa385409da5497
    BASE: C:/consonance-scratch/b-l403-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5

BASE: C:/consonance-scratch/b-l403-greenhub d34b89cb05a716946a24622430fa385409da5497
BASE: C:/consonance-scratch/b-l403-rec 0a5d91b1fa5409c8c05dfdbae05ff2144b88fdc5
SOURCES: exo_memory/loop/start_smooth_1_2026-12-23-L.md; exo_memory/loop/map_greens_mist_heat_2026-12-23-L.md
NEXT: B hand_on exo_memory/handback/p-l403-greenhub-B_2026-12-23.md when the test shows no jump; the app sends greenlook (P) when A's part is in too
