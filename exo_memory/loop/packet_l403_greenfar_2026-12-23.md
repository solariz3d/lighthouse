# Packet L403, node greenfar: pane A: the green everywhere else stops jumping

LAP: L403 — greenfar: the green everywhere else stops jumping
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: B the hub's own garden; A the green everywhere else; E the frames half of the cost sheet; P the opening half; O the picker and making the next shot ready; C the shots. Then P looks at the green, E joins the sheet, B makes the page of shots. Harmonia lands once, at the end.

## His words
- HIS, 01:58: "also noticed a bug in a clip i noticed of the hub, the shubry , the greenery, it needs to render in at a further distance fully by a solid amount to avoid pesky pop in with it, also i had the idea, i want water effects, like watering some of the plants or like a general air mist too to cool down the air above the hub like how they do in china. you know what I mean? It could be a cool effect during the day hot hours, even simulate the shimmer of heat during the day in some areas that would make sense extra effect" (`loop/map_greens_mist_heat_2026-12-23-L.md`). Only the green is in this lap; the water, the mist and the shimmer wait.
- HIS, 01:48, as the plan carries it (F6): "The mirror field and the solar farm keep every mirror and panel".

## What must come out
1. A4: "The same look at the other plain swaps in green: the tower's tufts at 45 m, the farms' trees and the grandstand's at 170 m, and the desert shrubs' 22 m fade." Any other green in the world that changes in one step is yours too; list every one you found, with its distance before and after.
2. The same end as the hub's garden: no moment in a slow flight where a plant changes. Fewer little by little with distance, those left a little larger to match, shade included.
3. **One rule for all the green.** B writes how the share and the size follow the distance, once, in `app/home/world/kit/thin.js`, and puts its sha on the board; take that commit and build on it. If it does not fit a tree or a tuft, say so on the board; do not write a second one.
4. B also makes the test that shows a jump, `consonance/benches/world/green-jump`. Until its sha is on the board, find the swaps and take stills with `map-stills`.
5. Stone, steel, buildings, mirrors and panels swap exactly as they do today. Their draws and triangles do not change.
6. Triangles of each green you touched, before and after, at its old switch and at 300 m.

**Wrong if:** "in a slow flight out from the hub, played at his speed, he can point at the moment the plants change."

## What was read in the code (T-180 at d34b89c, the room at 0a5d91b1f; check it yourself)
- The code's distances are not all the map's. Grandstand tufts: `farAt: 45` at `areas/grandstand/index.js:27`. The tower's heaps of tuft: 170 at `areas/solartower/block.js:50`; its field of grass: `GRASS = 90`, `GRASS_FAR = 260`, `SOFT = 240` at `areas/solartower/field.js:14`. The farms' palms and trees: 170 at `areas/farms/index.js:81`. The desert's own: `NEAR = 175, BLEND = 22` at `hub/garden_wild.js:20`.
- Far versions of green also stand in `areas/solarfarm/things.js:93` and `areas/nuclear/green.js:51-52`; how those change over was not read.
- Most go through `kit.many` (`kit/index.js:37`), a THREE.LOD to each tile (`kit/place.js:65-68`), which buildings use too.
- The areas' and the desert's tests are green at the base.

## READ FIRST (paths under `exo_memory/`)
1. His words: `loop/plan_world_fast_first_2026-12-23-L.md` (01:41, 01:48, 01:51), `loop/map_greens_mist_heat_2026-12-23-L.md` (01:58), `loop/map_idle_shots_2026-12-23-L.md` (01:56).
2. `research/fast_worlds_hub_and_game_2026-12-23.md`, whole. `research/INDEX.md` lists the rest by subject.
3. `handback/p-d760-landing-R_2026-12-23.md`, sections 5 and 6: what the landing left.
4. `loop/map_greens_mist_heat_2026-12-23-L.md`, part A, whole.
5. `handback/p-d760-sun2-B_2026-12-22.md`: the desert's plants and their fade.
The hand-back names which of these you opened.

## Yours
`app/home/world/areas/**`, `app/home/world/outside/**`, `hub/garden_wild.js`, `hub/garden_wild_grow.js`, `kit/**` except `kit/thin.js` (B's), and the `hub-*` and `world-desert` tests of what you touch, `hub-garden` left out. No area gains or loses a thing: only how its green thins.

## How to work
- **The game's code:** a new worktree `C:/consonance-scratch/a-l403-greenfar`, branch `a-l403-greenfar`, from `C:/Users/zackn/Downloads/t180-track-builder` at d34b89c. Never build in the main checkout.
- **The room's side** (the hand-back, your line in `exo_memory/map/A.md`): worktree `C:/consonance-scratch/a-l403-rec`, branch `a-l403-rec`, from `C:/Consonance/lighthouse` at 0a5d91b.
- Commit or remove everything before you hand on: a file git was never told about turns the gate red. Pictures, films and browser profiles go to `C:/consonance-scratch/a-l403-out/`, never into a worktree, except the few small .jpg the hand-back shows.
- **New files:** their MAP.md lines go in the hand-back under "## MAP.md lines for Harmonia", one line a file. The changelog line goes in the hand-back too; whoever joins the parts writes it.
- **Helpers:** up to 3 at a time, each with its own files. You judge what comes back.
- **Benches before scripts:** `node consonance/benches/bench.js show frame-times` and `show map-stills`. On this machine both need `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core`. Read there, write nothing there.
- **Heavy work** (browsers, films, more than three test files) goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`. Browsers muted, titled `zz-headless-test`, no window on his screen.
- **No frame times from you.** E and P hold the machine alone for those; a browser of yours beside them spoils the run, so look at the board first.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture. His tracks, saves and AC folder are read-only; never close `acs.exe` or `t180-track-builder.exe`. Push nothing, install nothing.
- Another part's file is asked for on the board and at MAIN, never edited. You may refuse or change this brief: say why, with what you saw.
- This machine goes off at 08:00. Hand on by 07:15 with what stands, and say what does not.

## Hand-back
`exo_memory/handback/p-l403-greenfar-A_2026-12-23.md`: first line `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then the list of every green swap found and what became of it; the test's figures before and after; two pairs of small pictures; what is weakest; what P must look at. At most 6000 bytes.
It carries this line, and no other BASE line:
    BASE: C:/consonance-scratch/a-l403-greenfar d34b89cb05a716946a24622430fa385409da5497

BASE: C:/consonance-scratch/a-l403-greenfar d34b89cb05a716946a24622430fa385409da5497
SOURCES: exo_memory/loop/start_smooth_1_2026-12-23-L.md; exo_memory/loop/map_greens_mist_heat_2026-12-23-L.md
NEXT: A hand_on exo_memory/handback/p-l403-greenfar-A_2026-12-23.md when no green jumps in the test; the app sends greenlook (P) when B's part is in too
