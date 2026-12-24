# Packet D780, node edges: pane A: rails, kerbs and gutters along every road

LAP: D780 — edges: rails, kerbs and gutters along every road
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: P builds the bridges beside you, B the river's water; no file in common. The rail stops where P's bridge begins: its parapet is P's. After this you have part 4, the rock side. A helper may take the kerb and gutter, with those files as its own.

## His words
12-23 03:2x: "before you lay the roads, you need to landscape into the world mesh to prepare for the roads, then you put the roads on top". 04:14: "what is taking so long btw, over relying on tests again there is no way?"

## What must come out
1. `rail.js`, `kerb.js`, `gutter.js`, near and far, by the plan's sizes: the rail where the land falls, the kerb on the drive and both circles only, the dished gutter on the mountain road's rock side with its grates.
2. The plan's rows D1, D2, D3, D5, D6 for these pieces, D8 for the gutter, and D12, each with one planted fault, on the made-up slope and once on the finished land.
3. Pictures: a mountain turn with rail and gutter, the drive's kerb, a bridge's approach.
**Wrong if** he sees a road someone decorated and not one that has been there, or a rail floats, sinks or stops short of a drop.

**READ FIRST:** `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/buildplan_road_dressing_2026-12-23.md`, whole (sizes, "How each piece knows where it goes", near and far, the tests' rows); `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d778-core-P_2026-12-23.md`, "For later parts"; O's read, `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d778-read-O_2026-12-23.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_after_d775_d778_2026-12-23.md`, section 3.

## Yours
`app/home/world/roadside/rail.js`, `app/home/world/roadside/kerb.js`, `app/home/world/roadside/gutter.js`, `app/test/roadside-edges.test.js`. The rest of the branch is there to read.
- Each file exports `make(line, spots, tools) -> { strips, copies }`, plain arrays, and touches no scene: joining is part 9. `lay.js` and `place.js` are read here, not changed; what they do not give goes in the hand-back.
- To look at it, draw your arrays on the finished land in a page of your own, outside the repository: by day and by night, from the driver's seat and from 50 m.
The gate runs, by these names: `app/test/roadside-edges.test.js`. Run them before you hand on. Changelog and map lines go on the branch, in `CHANGELOG.md` and `MAP.md`.

## How to work
- Code: worktree `C:/consonance-scratch/a-d780-edges`, branch of that name, from the head of `p-d780-newland` (P's, handed on before this reached you; it lies in the same repository). The checkout `C:/Users/nname/Downloads/t180-fresh` itself is never built in. Hand-backs: `C:/consonance-scratch/a-d780-edges-rec`, from `C:/Users/nname/Desktop/lighthouse` at d67e7a365. Named paths; all committed or removed before you hand on; notes and pictures in `C:/consonance-scratch/a-d780-edges-out/`, a few small .jpg with the hand-back.
- A browser, or more than three test files, goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. Look at the lock before every run: in a timing hold, only read, write and commit.
- No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command.
- The repository is public: no lap ids, room paths or his words in code or commits; no other maker's name. Push nothing, install nothing.
- **The new land waits for his yes:** it stays on branches. Pictures for the room are fine.
- `drawLake` in `landdraw.js` belongs to the lake branch: leave that function alone.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d780-edges-A_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row with its planted fault; draws and triangles near and far against the plan's table; the pictures' paths; what is weakest. At most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/a-d780-edges b2058f11867626aec1f3ce558a72d78c25b4b806

BASE: C:/consonance-scratch/a-d780-edges b2058f11867626aec1f3ce558a72d78c25b4b806
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/buildplan_road_dressing_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d778-core-P_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_after_d775_d778_2026-12-23.md
NEXT: A hand_on exo_memory/handback/p-d780-edges-A_2026-12-23.md when rail, kerb and gutter stand on the finished land
