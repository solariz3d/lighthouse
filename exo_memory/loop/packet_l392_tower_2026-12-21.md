# Packet L392, node tower: pane C (map row 6)

LAP: L392 — T-180 fixes only; this node is the desert tower's in-frame compile. Read the shared part first: `exo_memory/loop/packet_l392_t180_bugs_2026-12-21.md`.
TIER: check it — seen at once: yes (a hitch at the turn); cheap to undo: yes (the compile pass on an unmerged branch).
SPLIT: C row 6 tower (this); A row 1; E row 2; B rows 3+4; O row 5; P rows 7+8. The shared packet has the whole split.

## His words, verbatim
- 00:36 L: "yes fix the bugs reported first, then, i have some new resources for you to see before continuing to build"

## The node
- Branch `c-l392-tower` from b7b8409, in your worktree `C:/consonance-scratch/c-l392-tower/`.
- The desert tower (material 21 `desert-tower`) compiles in-frame (your p-d724-cull-C:59-65). Compile it ahead with the others: the compileAsync pass at `world.js:544-551`, one at a time (`world.js:442-455`).
- Must do: your bench (`stills.cjs`, `pipes` mode) shows 0 late in-frame pipelines after the turn (today 1). `app/test/world-desert.test.js` and `app/test/world-cache.test.js` are green.
- Files you own: `app/home/world/world.js`, `app/home/world/outside/**`, `app/test/world-desert.test.js`, `CHANGELOG.md`, `MAP.md`. The reflection node (E) owns og.js, solar_carpark.js and reflection.js; don't touch them.
- Hand-back: `exo_memory/handback/p-l392-tower-C_2026-12-21.md`. Map line in `exo_memory/map/C.md`; the code-map line in t180's `MAP.md`.

BASE: C:/Users/zackn/Downloads/t180-track-builder b7b840924b9f7909c135e9616292243ca826befe
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_t180_bugs_2026-12-21-L.md; git grep compileAsync origin/main -- app (world.js:442-551); git cat-file -e on world-desert.test.js and world-cache.test.js (ok)
NEXT: C hand_on exo_memory/handback/p-l392-tower-C_2026-12-21.md when the bench shows 0 late pipelines and c-l392-tower is pushed
