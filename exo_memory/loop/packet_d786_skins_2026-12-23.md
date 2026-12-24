# Packet D786, node skins: pane A: what everything beside the roads is made of

LAP: D786 — skins: real materials for rails, walls, gutters, bridges and signs
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: you make the materials; P joins the pieces beside you and agrees the names with you on the board first. After this you have the green (part 8). A helper may take the pictures.

## His words
On the roads: "street lights throughout the roadnetworks". 12-23 03:2x: "before you lay the roads, you need to landscape into the world mesh to prepare for the roads, then you put the roads on top". 04:14: "over relying on tests again there is no way?"

## What must come out
1. `roadside/skins.js`: one material for each `mat` the pieces name, from the surfaces the kit and the hub have. Each takes the sun, the land's shadow, haze, and by night the lamps' light.
2. The faults seen in the pictures, mended: the gutter a flat grey ribbon (it needs the road's drifting sand and a joint every few metres); the rail mirroring single stars (a soft sky); the stone reading as new brick (worn, uneven, its courses level where the top slopes); lamp poles black beside their own light; bridge concrete one flat colour.
3. **`rail.js` skips the 842 m in front of a wall,** by `above()` in `wall.js`, your one line; the test's D6 counts a wall as a guard.
4. The kit's shader count: how many are new. Fewest that look right.
5. Pictures of each, near by and from 50 m, day and night, on the finished land in your own page.
**Wrong if** he sees a road someone decorated and not one that has been there.

**READ FIRST,** and name in the hand-back what you opened: his words above; `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/buildplan_road_dressing_2026-12-23.md`, the Lamps, the Parts table, "Order" and "Corrected and settled"; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-landing-R_2026-12-23.md`, its table of what looks wrong; `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d767-ground-C_2026-12-23.md`; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/land_shaped_for_roads_2026-12-23.md`.
Then "Joining" and "Weakest" in your `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-rock-A_2026-12-23.md` and `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-edges-A_2026-12-23.md`; "For part 9" in `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-night-P_2026-12-23.md` and `C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-bridges-P_2026-12-23.md`; and `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_after_d780_2026-12-23.md`.

## Yours
`app/home/world/roadside/skins.js`, `app/home/world/roadside/rail.js`, `app/home/world/roadside/wall.js`, `app/test/roadside-edges.test.js`, `app/test/roadside-rock.test.js`, `CHANGELOG.md`, `MAP.md`
The gate runs, by these names: `app/test/roadside-edges.test.js`, `app/test/roadside-rock.test.js`. Run them before you hand on. Changelog and map lines go on the branch.

## How to work
- Code: worktree `C:/consonance-scratch/a-d786-skins`, branch of that name, from `p-d780-newland` at 4a2334c, in the same repository. The checkout `C:/Users/nname/Downloads/t180-fresh` itself is never built in. Hand-back: `C:/consonance-scratch/a-d786-skins-rec`, from `C:/Users/nname/Desktop/lighthouse` at e836de1ed. Named paths; all committed or removed before you hand on; pictures and logs in `C:/consonance-scratch/a-d786-skins-out/`, a few small .jpg with the hand-back.
- A browser, or more than three test files, goes through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. **Look at the lock before every command that works the machine, a merge or a count too:** four of us ran into a timing hold today. In a hold, only read, write and commit.
- No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open; close none of them. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command.
- The repository is public: no lap ids, room paths or his words in code or commits; no other maker's name. Push nothing, install nothing: the new land waits for his yes.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d786-skins-A_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each material and what it is made from; the shaders added; the pictures' paths; what you opened; what is weakest. At most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/a-d786-skins 4a2334c39e691d447105f163aa16a0c0b87a1ed3

BASE: C:/consonance-scratch/a-d786-skins 4a2334c39e691d447105f163aa16a0c0b87a1ed3
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_after_d780_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-rock-A_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-edges-A_2026-12-23.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d780-landing-R_2026-12-23.md
NEXT: A hand_on exo_memory/handback/p-d786-skins-A_2026-12-23.md when each piece has its material and the rail skips the walls
