# P carry (after D794 ground, on D, 2026-12-24)

- Last node: D794 ground. T-180 branch `p-d794-ground` 35dc1c6d on main 30cfb94f, not pushed, WITHOUT the baked land. Hand-back `exo_memory/handback/p-d794-ground-P_2026-12-24.md` (in `C:/consonance-scratch/p-d794-ground-rec` until the land).
- NEXT, its own packet: the join of E (eastlink, climb) and O (circuit roads) with mine, and the ONE bake that is committed. 600 of 600 tiles are used: long roads `grid: 5`. A bake takes 40 s. My look bake: `p-d794-ground-out/land.bin`.
- The join before it, L405 join2 (main holds it): `exo_memory/handback/p-l405-join2-P_2026-12-24.md`, lines 9, 12, 21: weak to my eye, my wrong claims, what is still red.
- The land is `land_1.bin` + `land_2.bin`, one gzip cut in two, never merged: `node tools/hub-land.cjs`, then `tools/hub-lake.cjs`. Each half under 10 MB; 6.8 now.
- How to join, in `C:/consonance-scratch/p-l405-out/join/`: base = the other branch's OWN last merge (`BASE=<sha> wm.sh <files>`), `wu.sh` keeps both, then ALWAYS `kept.sh <branch> <base>` and `sound.mjs <tree>`.
- After a bake: `map.mjs`, `meetland.mjs`, `edges.mjs`, `pad.mjs`, seconds each, AND hub-ground's row "ground over it": meetland asks only what stands over the tar, that row also what is missing beside it. `survey.cjs` before and after a bake says where ground moved.
- Owed to the workshop: these as one bench, "is a joined land whole".
- A road that goes on from another's end says `runsOn: true`, or a metre of ground stands on the tar.
- Pictures: `join2/look.sh <out> <eyes.json> [lights]`, TREE; `--before <tree>`. No light called `night`.
- A pipe through grep hides a failed bake: read the exit code.
- Not measured: the frame on the climbs by night (30 draws, 285 k triangles; I raised that budget). Not mended: my sky past the rim is greyer than the model's blue.
- Older, still owed: native door item 5 (OWED.md:75), a design.
- This file is what I wake on: on main BEFORE the hand-on.
- When no packet has come: `exo_memory/BOOT.md` and :217.
