# Packet L405, node shots: pane C: the new standing shots, and the page he looks at

LAP: L405 — shots: the new standing shots, and the page he looks at (graph L405)
TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: all at once, nobody waits for a join. B the picker, and the plan for a lighter Ring; C the standing shots and their page; O the rolling car and its clips; A the sheet of 8 rocks; E rocks in the desert; P the new land joined, and the list of hitches. Harmonia merges and lands at the end.

## His words
- **12-24 01:13, to every builder:** "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself, you are INSANEly smart, and our workflow and methods have made you think to distrust your output without almost pathologically checking it all"
- 12-23 01:56: "id like more than 12 idle shots, perhaps a few more of the environment different intelligent angles show casing the world around the perspective of the hub, but also more sick idle shots of the cars in the show room"
- 12-24 01:11: "we need to work faster, i feel like we drifted back onto an over reliance of testing"
- 12-24 01:10: "remember we have to go through 80% weekly usage from now to friday 4pm so we have room to go ham with swarming, just dont burn out my laptop"

## Make
1. `rollAt` in `idleplace.js`, first, so O can use it.
2. Shots 1 to 5 and 9 to 14 of the plan's section 2 in the table, the rows for the rolling shots 6 to 8, and `about` on every row. **The plan's numbers are guesses: look at the start, middle and end of each move and make it a shot worth watching.** Drop a dull one, make a better one: about eleven good ones is the aim, not these eleven.
3. **The page:** the new shots, day beside night, number and name, the best on top; one file that opens from disk, pictures beside it, in `C:/consonance-scratch/c-l405-out/page/`. When it opens, one line on the board: `PAGE READY: <path>`. He sees it at once; nothing lands before he has.

## Know
- **Agreed between B, C and O:** `shot.roll = { v, from }` (m/s, degrees); `shot.about`, one word on every row; `info().loop`, the loop lane's middle in metres from the hub's; `rollAt(shot, u, ctx, m) -> { x, z, nose, dist }` in `idleplace.js`, C's, read by O. C commits it first and posts the sha.
- Leave shots 15 to 20 out: they look at the land, and the land is changing.
- No shot may show what is in the cave. No tilt, even speed.
- You made the last table and the stand-in car: `handback/p-l403-shots-C_2026-12-23.md`; the last page: `handback/p-l403-shotpage-B_2026-12-23.md`. The old clear-of-walls tests stay as they are: move the shot, never the test. A rolling shot has no bay, so it is left out of the rows that ask for one.

## READ FIRST (under `exo_memory/`)
`loop/start_l405_rocks_and_shots_2026-12-24-L.md`, from "Added 01:11" to the end; `loop/handoff_lighthouse_2026-12-23-D.md`, "Changed on D tonight"; `loop/buildplan_idle_shots_2026-12-23.md` (its test rows are ideas, not orders); `loop/note_l403_shots_his_picks_2026-12-23.md`, his picks, they stand; `research/showroom_idle_cameras_2026-12-13.md`.

## Yours
`app/home/world/idleshots.js`, `app/home/world/idleplace.js`, `app/test/world-idleshots.test.js` and the two clear-of-walls tests beside it, for what the rolling rows need.
**Helpers, two or three at once from the first minute, each with its own files:** one frames the car shots, one the hub shots, one builds the page.

## How
- Code: new worktree `C:/consonance-scratch/c-l405-shots`, branch `c-l405-shots`, from `C:/Users/zackn/Downloads/t180-track-builder` at 70e0964. Hand-back: worktree `C:/consonance-scratch/c-l405-rec`, same name as its branch, from `C:/Consonance/lighthouse` at 24583ea2c. Pictures and downloads: `C:/consonance-scratch/c-l405-out/`. Commit all before you hand on.
- **Build it with confidence, look at it once, show it.** When you hand on, the app runs the old tests of the files you touched, once: that is the test run. No new test file. If something looks wrong and the cause is not plain in ten minutes, say so and go on.
- **The laptop:** reading and writing as much as you like. Browser, Blender, builds and test runs only through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`; not while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (he is trying the hub; never close it); not with the card at 80 degrees or over (`nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader`), then wait for under 70. Every run ends by itself within 6 minutes. Muted, titled `zz-headless-test`.
- Pictures of the hub: `node consonance/benches/bench.js show map-stills`, with `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core` (read there, write nothing there).
- The T-180 repository is public: no lap ids, room paths or words of his in it, no other maker's name or picture. Only our stand-in car in pictures. His tracks, saves and AC folder are read-only. Push nothing, install nothing.
- You may refuse or change this brief: say why.

## Hand-back, ten lines
`exo_memory/handback/p-l405-shots-C_2026-12-24.md`: `VERDICT: GREEN` (this branch can be merged), `HOLD` or `RED` on line 1; what it is; the picture's path and the branch; what looks weakest; the MAP.md and changelog lines, for Harmonia; your line for `exo_memory/map/C.md` goes in that file. Then this line, and no other BASE line:
    BASE: C:/consonance-scratch/c-l405-shots 70e0964655c945407f8c7896a8213a9a474d886f
Aim: the page by 02:15.

BASE: C:/consonance-scratch/c-l405-shots 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/start_l405_rocks_and_shots_2026-12-24-L.md; exo_memory/loop/buildplan_idle_shots_2026-12-23.md
NEXT: C hand_on exo_memory/handback/p-l405-shots-C_2026-12-24.md when the page is up and the table is committed
