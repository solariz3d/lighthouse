# Packet L405, node stones: pane A: the sheet of 8 rocks

LAP: L405 — stones: the sheet of 8 rocks (graph L405)
TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: all at once, nobody waits for a join. B the picker, and the plan for a lighter Ring; C the standing shots and their page; O the rolling car and its clips; A the sheet of 8 rocks; E rocks in the desert; P the new land joined, and the list of hitches. Harmonia merges and lands at the end.

## His words
- **12-24 01:13, to every builder:** "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself, you are INSANEly smart, and our workflow and methods have made you think to distrust your output without almost pathologically checking it all"
- 12-23 05:29: "we could make all the terrain rocks, a few like 3-4 different rocks, but they are oriented and turned or reversed to seem different if we make them intelligently?"
- 12-24 01:11: "we need to work faster, i feel like we drifted back onto an over reliance of testing"
- 12-24 01:10: "remember we have to go through 80% weekly usage from now to friday 4pm so we have room to go ham with swarming, just dont burn out my laptop"

## Make
1. **The sheet:** eight rocks at about 2,000 triangles, numbered: `namaqualand_boulder_02` to `_06`, and three from our own `stone()` with other seeds. **In the world's own skin** (the stone material in `hub/garden_wild.js`), on the new land's sand, in low morning light, each lying two or three ways, a man's height beside them, and today's rock for comparison. One picture he can judge in ten seconds. When it is there, one line on the board: `SHEET READY: <path>`. Do not wait for his answer.
2. **Then the files** for the five you would keep, and the other three if it costs nothing: near, `_mid` 300, `_far` 120, `lays.json`. His pick later only takes names off a list.

## Know
- `lays.json`, agreed with E: `{ R1: { size: [x, y, z], lays: [{ turn: [x, y, z, w], box: [w, h, d], sink }] } }`. Commit the first two rocks early and post the sha: E draws with them.
- Blender is where `tools/hub-assets.cjs` looks (Steam). Run `hub-assets.cjs stones` with no script name, or the downloads are skipped.
- Read each scan's own page for its licence and author: CC0 with a manifest row, or it stays out. Only the shape is used, no picture.
- They may be too round for our split, bedded rock. If so, say it on the sheet and make more of our own.

## READ FIRST (under `exo_memory/`)
`loop/start_l405_rocks_and_shots_2026-12-24-L.md`, from "Added 01:11" to the end; `loop/handoff_lighthouse_2026-12-23-D.md`, "Changed on D tonight"; `loop/buildplan_rocks_2026-12-23.md` (its tests are ideas, not orders); `loop/map_few_masters_many_copies_2026-12-23-L.md`; `research/frame_rate_standards_and_beyond_2026-12-23.md`, "Copies, one rule for both".

## Yours
New `tools/blender/stones/` and `app/home/world/assets/stones/`.
**Helpers, two or three at once from the first minute, each with its own files:** one fetches the scans, reads their pages and cuts them down; one makes our own three; you do the skin, the light and the sheet.

## How
- Code: new worktree `C:/consonance-scratch/a-l405-stones`, branch `a-l405-stones`, from `C:/Users/zackn/Downloads/t180-track-builder` at 7656298 (the new land, `d-two/p-d780-newland`). **Never pushed to T-180**. Hand-back: worktree `C:/consonance-scratch/a-l405-rec`, same name as its branch, from `C:/Consonance/lighthouse` at 24583ea2c. Pictures and downloads: `C:/consonance-scratch/a-l405-out/`. Commit all before you hand on.
- **Build it with confidence, look at it once, show it.** When you hand on, the app runs the old tests of the files you touched, once: that is the test run. No new test file. If something looks wrong and the cause is not plain in ten minutes, say so and go on.
- **The laptop:** reading and writing as much as you like. Browser, Blender, builds and test runs only through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`; not while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (he is trying the hub; never close it); not with the card at 80 degrees or over (`nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader`), then wait for under 70. Every run ends by itself within 6 minutes. Muted, titled `zz-headless-test`.
- Pictures of the hub: `node consonance/benches/bench.js show map-stills`, with `CONSONANCE_PUPPETEER` set to `C:\Users\zackn\Downloads\always_returning_L\node_modules\puppeteer-core` (read there, write nothing there).
- The T-180 repository is public: no lap ids, room paths or words of his in it, no other maker's name or picture. Only our stand-in car in pictures. His tracks, saves and AC folder are read-only. Push nothing, install nothing.
- You may refuse or change this brief: say why.

## Hand-back, ten lines
`exo_memory/handback/p-l405-stones-A_2026-12-24.md`: `VERDICT: GREEN` (this branch can be merged), `HOLD` or `RED` on line 1; what it is; the picture's path and the branch; what looks weakest; the MAP.md and changelog lines, for Harmonia; your line for `exo_memory/map/A.md` goes in that file. Then this line, and no other BASE line:
    BASE: C:/consonance-scratch/a-l405-stones 7656298362f25954c2725d46e083861ac0e9c148
Aim: the sheet by 01:45, the files by 02:30.

BASE: C:/consonance-scratch/a-l405-stones 7656298362f25954c2725d46e083861ac0e9c148
SOURCES: exo_memory/loop/start_l405_rocks_and_shots_2026-12-24-L.md; exo_memory/loop/buildplan_rocks_2026-12-23.md
NEXT: A hand_on exo_memory/handback/p-l405-stones-A_2026-12-24.md when the sheet is up and the files are committed
