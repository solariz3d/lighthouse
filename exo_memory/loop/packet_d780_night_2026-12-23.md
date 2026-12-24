# Packet D780, node night: pane P: lamps, their glow from afar, and signs

LAP: D780 — night: lamps, their glow from afar, and signs
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: A builds walls and netting beside you; no file in common.

## His words
12-23 03:2x: "before you lay the roads, you need to landscape into the world mesh to prepare for the roads, then you put the roads on top". 04:14: "what is taking so long btw, over relying on tests again there is no way?"

## What must come out
1. `lamps.js`, `glow.js`, `signs.js`, near and far, by the plan's sizes and its section on night: 7.6 m lamps every 36 m, one draw for all the lamps' glow, turn boards, edge markers and place signs in our own plain shapes and words.
2. The plan's rows D1, D5, D11 and D12 for these pieces, each with one planted fault, on the made-up slope and once on the finished land.
3. Pictures at night: the mountain road from the hub, a turn from the driver's seat, a junction's sign; and one by day.
**Wrong if** the lamps look like a row of equal spots, float, or cannot be seen from the hub.

**READ FIRST:** `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/buildplan_road_dressing_2026-12-23.md`, whole (sizes, "How each piece knows where it goes", near and far, the tests' rows); `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d778-core-P_2026-12-23.md`, "For later parts"; O's read, `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d778-read-O_2026-12-23.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_after_d775_d778_2026-12-23.md`, section 3.

## Yours
`app/home/world/roadside/lamps.js`, `app/home/world/roadside/glow.js`, `app/home/world/roadside/signs.js`, `app/test/roadside-night.test.js`. The rest of the branch is there to read.
- Each file exports `make(line, spots, tools) -> { strips, copies }`, plain arrays, and touches no scene: joining is part 9. `lay.js` and `place.js` are read here, not changed; what they do not give goes in the hand-back.
- To look at it, draw your arrays on the finished land in a page of your own, outside the repository: by day and by night, from the driver's seat and from 50 m.
The gate runs, by these names: `app/test/roadside-night.test.js`. Run them before you hand on. Changelog and map lines go on the branch, in `CHANGELOG.md` and `MAP.md`.

## How to work
- Code: worktree `C:/consonance-scratch/p-d780-bridges`, branch of that name, from where you stand: go on in the same worktree and branch. The checkout `C:/Users/nname/Downloads/t180-fresh` itself is never built in. Hand-backs: `C:/consonance-scratch/p-d780-bridges-rec`, from `C:/Users/nname/Desktop/lighthouse` at d67e7a365. Named paths; all committed or removed before you hand on; notes and pictures in `C:/consonance-scratch/p-d780-bridges-out/`, a few small .jpg with the hand-back.
- A browser, or more than three test files, goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. Look at the lock before every run: in a timing hold, only read, write and commit.
- No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command.
- The repository is public: no lap ids, room paths or his words in code or commits; no other maker's name. Push nothing, install nothing.
- **The new land waits for his yes:** it stays on branches. Pictures for the room are fine.
- `drawLake` in `landdraw.js` belongs to the lake branch: leave that function alone.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d780-night-P_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row with its planted fault; draws and triangles near and far against the plan's table; the pictures' paths; what is weakest. At most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/p-d780-bridges b2058f11867626aec1f3ce558a72d78c25b4b806

BASE: C:/consonance-scratch/p-d780-bridges b2058f11867626aec1f3ce558a72d78c25b4b806
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/buildplan_road_dressing_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d778-core-P_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_after_d775_d778_2026-12-23.md
NEXT: P hand_on exo_memory/handback/p-d780-night-P_2026-12-23.md when the mountain road can be read by its lamps from the hub
