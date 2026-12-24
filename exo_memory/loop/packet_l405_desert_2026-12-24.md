# Packet L405, node desert: pane E: the new rocks in the desert

LAP: L405 — desert: the new rocks in the desert (graph L405)
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: all at once, nobody waits for a join. B the picker, and the plan for a lighter Ring; C the standing shots and their page; O the rolling car and its clips; A the sheet of 8 rocks; E rocks in the desert; P the new land joined, and the list of hitches. Harmonia merges and lands at the end.

## His words
- **12-24 01:13, to every builder:** "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself, you are INSANEly smart, and our workflow and methods have made you think to distrust your output without almost pathologically checking it all"
- 12-23 05:29: "we could make all the terrain rocks, a few like 3-4 different rocks, but they are oriented and turned or reversed to seem different if we make them intelligently?"
- 12-24 01:11: "we need to work faster, i feel like we drifted back onto an over reliance of testing"
- 12-24 01:10: "remember we have to go through 80% weekly usage from now to friday 4pm so we have room to go ham with swarming, just dont burn out my laptop"

## Make
In this order, a commit each:
1. **The sand at a rock's foot follows the ground,** not the model's own up (the plan, "C's fix for the foot"), so a rock can be tipped.
2. **Fallen rock at the walls of the new land.** `outside/scatter.js:32` deals it from 480 to 2,300 m, for the old, smaller land; this one runs to 6,200 m and many walls' feet get none. No more rocks or triangles in all than today.
3. **Which rock lies where:** the plan's placement rule in a new `outside/rocks.js`, so that no rock looks like its neighbours.
4. **A's rocks drawn by that rule** in place of today's shapes, as soon as A posts the first two.
**The check:** one picture of a wall's foot before and one after, same eye and hour, and one count of draws (at or under today's 22). Put both pictures in `C:/consonance-scratch/e-l405-out/` and one line on the board: `ROCKS READY: <path>`.

## Know
- `lays.json`, agreed with A: `{ R1: { size: [x, y, z], lays: [{ turn: [x, y, z, w], box: [w, h, d], sink }] } }`. The row form is `kit/list.js`; write no second one.
- Today a rock's shape is its number in the list modulo 4 (`hub/garden_wild.js:85`): that is why twins stand together.
- A shape may have 8 vertex buffers, no more. Keep `aSeat`, the `{ im, idx }` tiles and `gone()`: the desert clears rocks under the places through them.
- **`outside/desert.js` is P's first** (the lake comes in there). Steps 1 to 3 do not need it. For step 4 merge `p-l405-land` when P posts its sha, or load the shapes from `garden_wild.js` itself.

## READ FIRST (under `exo_memory/`)
`loop/start_l405_rocks_and_shots_2026-12-24-L.md`, from "Added 01:11" to the end; `loop/handoff_lighthouse_2026-12-23-D.md`, "Changed on D tonight"; `loop/buildplan_rocks_2026-12-23.md` (its tests are ideas, not orders); `loop/map_few_masters_many_copies_2026-12-23-L.md`; `research/frame_rate_standards_and_beyond_2026-12-23.md`, "Copies, one rule for both".

## Yours
`app/home/world/hub/garden_wild.js`, `hub/garden_wild_grow.js`, `outside/scatter.js`, new `outside/rocks.js`, `outside/desert.js` after P; `app/test/hub-wild.test.js` where a row must know the change.
**Helpers, two or three at once from the first minute, each with its own files:** one the scatter and the walls' feet, one the placement rule; you do the foot, the drawing and the pictures.

## How
- Code: new worktree `C:/consonance-scratch/e-l405-desert`, branch `e-l405-desert`, from `C:/Users/zackn/Downloads/t180-track-builder` at 7656298 (the new land, `d-two/p-d780-newland`). **Never pushed to T-180**. Hand-back: worktree `C:/consonance-scratch/e-l405-rec`, same name as its branch, from `C:/Consonance/lighthouse` at 24583ea2c. Pictures and downloads: `C:/consonance-scratch/e-l405-out/`. Commit all before you hand on.
- **Build it with confidence, look at it once, show it.** When you hand on, the app runs the old tests of the files you touched, once: that is the test run. No new test file. If something looks wrong and the cause is not plain in ten minutes, say so and go on.
- **The laptop:** reading and writing as much as you like. Browser, Blender, builds and test runs only through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`; not while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (he is trying the hub; never close it); not with the card at 80 degrees or over (`nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader`), then wait for under 70. Every run ends by itself within 6 minutes. Muted, titled `zz-headless-test`.
- Pictures of the hub: `node consonance/benches/bench.js show map-stills`, with `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core` (read there, write nothing there).
- The T-180 repository is public: no lap ids, room paths or words of his in it, no other maker's name or picture. Only our stand-in car in pictures. His tracks, saves and AC folder are read-only. Push nothing, install nothing.
- You may refuse or change this brief: say why.

## Hand-back, ten lines
`exo_memory/handback/p-l405-desert-E_2026-12-24.md`: `VERDICT: GREEN` (this branch can be merged), `HOLD` or `RED` on line 1; what it is; the picture's path and the branch; what looks weakest; the MAP.md and changelog lines, for Harmonia; your line for `exo_memory/map/E.md` goes in that file. Then this line, and no other BASE line:
    BASE: C:/consonance-scratch/e-l405-desert 7656298362f25954c2725d46e083861ac0e9c148
Aim: steps 1 to 3 by 02:00, the pictures by 02:45.

BASE: C:/consonance-scratch/e-l405-desert 7656298362f25954c2725d46e083861ac0e9c148
SOURCES: exo_memory/loop/start_l405_rocks_and_shots_2026-12-24-L.md; exo_memory/loop/buildplan_rocks_2026-12-23.md
NEXT: E hand_on exo_memory/handback/p-l405-desert-E_2026-12-24.md when the two pictures and the count are there
