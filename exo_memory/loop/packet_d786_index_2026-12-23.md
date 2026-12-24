# Packet D786, node index: pane P: the hub draws everything beside its roads

LAP: D786 — index: part 9, joining: rails, walls, bridges, lamps and signs in the hub
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: you join; A makes the real materials beside you (`roadside/skins.js`), C mends the land's edges, E builds the Ring. You draw with plain stand-ins behind A's names, so nobody waits; `together` puts all three in and is yours too.

## His words
On the roads: "street lights throughout the roadnetworks". 12-23 03:2x: "before you lay the roads, you need to landscape into the world mesh to prepare for the roads, then you put the roads on top". 04:14: "over relying on tests again there is no way?"

## What must come out
1. **T-180 main 1374700 merged in first** (8 commits; `CHANGELOG.md` and `MAP.md` clash, keep both sides).
2. `roadside/index.js` and the call in `outside/desert.js`: rail, kerb, gutter, walls, net, bridges, lamps, glow, light on the ground and signs, tiled and joined by the plan's "Near, far, and what it may cost": still things placed once, nothing drawn out of the frame.
3. **Agree the names with A on the board first,** in a few lines: `skins.js` gives one material for each `mat` your pieces name.
4. The road takes the lamps' light, as your night's hand-back has it. Painted lines are part 2, later.
5. `roadside-index.test.js`: every `mat` a piece names has a material; the plan's ceiling, 24 draws and 250 thousand triangles near, 8 and 30 far, in the busiest view; one planted fault for each. The land behind the walls and the net make five materials a tile where the plan has four: say what that costs.
**Wrong if** a piece is missing in the hub, or something else in the hub changed.

**READ FIRST,** and name in the hand-back what you opened: his words above; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/buildplan_road_dressing_2026-12-23.md`, the Lamps, the Parts table, "Order" and "Corrected and settled"; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-landing-R_2026-12-23.md`, its table of what looks wrong; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d767-ground-C_2026-12-23.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/land_shaped_for_roads_2026-12-23.md`.
Then every "For part 9" and "For the next parts": `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-night-P_2026-12-23.md`, `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-bridges-P_2026-12-23.md`, `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-rock-A_2026-12-23.md`, `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-edges-A_2026-12-23.md`, `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-river-B_2026-12-23.md`; and `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_after_d780_2026-12-23.md`.

## Yours
`app/home/world/roadside/index.js`, `app/test/roadside-index.test.js`, `app/home/world/outside/desert.js`; in `landdraw.js` and `hub/roads_surface.js` only what the lamps' light on the road needs; `CHANGELOG.md`, `MAP.md`; and main's own files as the merge brings them, unchanged.
`drawLake` stays as it is. The gate runs, by these names: `app/test/roadside-index.test.js`, `app/test/hub-roadside.test.js`. Run them before you hand on. Changelog and map lines go on the branch.

## How to work
- Code: worktree `C:/consonance-scratch/p-d786-join`, branch of that name, from `p-d780-newland` at 4a2334c, in the same repository. The checkout `C:/Users/nname/Downloads/t180-fresh` itself is never built in. Hand-back: `C:/consonance-scratch/p-d786-join-rec`, from `C:/Users/nname/Desktop/lighthouse` at e836de1ed. Named paths; all committed or removed before you hand on; pictures and logs in `C:/consonance-scratch/p-d786-join-out/`, a few small .jpg with the hand-back.
- A browser, or more than three test files, goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. **Look at the lock before every command that works the machine, a merge or a count too:** four of us ran into a timing hold today. In a hold, only read, write and commit.
- No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command.
- The repository is public: no lap ids, room paths or his words in code or commits; no other maker's name. Push nothing, install nothing: the new land waits for his yes.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d786-index-P_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; draws and triangles against the ceiling; what stands with a stand-in; what you opened; what is weakest. At most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/p-d786-join 4a2334c39e691d447105f163aa16a0c0b87a1ed3

BASE: C:/consonance-scratch/p-d786-join 4a2334c39e691d447105f163aa16a0c0b87a1ed3
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_after_d780_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/buildplan_road_dressing_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-night-P_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-bridges-P_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-rock-A_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-edges-A_2026-12-23.md
NEXT: P hand_on exo_memory/handback/p-d786-index-P_2026-12-23.md when the hub draws every piece
