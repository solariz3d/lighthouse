# Packet D767, node ground: pane C: the network cut into the new land

LAP: D767 — ground: the network cut into the new land
TIER: prove it (stored land that every road will stand on) — seen at once: no; cheap to undo: yes
SPLIT: E lists what this land moves, P makes the pictures, both from your branch.

**Open first: `exo_memory/loop/common_d767_2026-12-23.md`.** His words, the reading, the worktrees, the machine and the hand-back's form are there and hold here.

Your branch starts at 200fe70f9 and merges `c-d767-rock`, `o-d767-net` and `p-d767-dam`.

## What must come out
1. **The land tool reads the network file:** a road with heights of its own cut or built into a wall, its legs 30 m apart not melted into one slope; a valley that slopes to the river on both sides (R2); ditches; flat ground; nothing filled under a bridge. Finer ground where a road needs it.
2. **`areas/links.js` takes its ROADS from the network file:** no second copy (G1). E's change to the power lines in the same file lands before yours: keep to ROADS, and hand on `curve` from the network file (`hub/roads_joins.js` takes it from `links.js`).
3. **Along every road the ground is never above it and never more than 0.3 m under its edge** (G3), bridges left out. *A test on the baked file, red on one planted bump.*
4. The bare land already shows the whole network as flat beds (G2).
5. **The land itself is tested here,** in the new `app/test/hub-ground.test.js`: every line of the network on the baked land, and the dam's ends and foot inside the rock at every height. A line that has to move by more than a few metres goes back to O on the board, the dam's shape to P.
6. `app/test/hub-areas.test.js`: rewrite only what the plan changes, with the reason beside it: what may cross the clear ground (:28-31: the drive, the river roads, the town). Run it, and name every red left with its cause: a place that must move is on E's list and is not repaired here. That is why the gate does not run it.
7. **What it costs:** tiles, triangles and file size against today's land and against `rock`. At most 10 % more tiles than today, or say why.
**Wrong if** a road needs its height from anywhere but the network file or the finished land.

**Research on this piece, read before building (added 14:35):** `exo_memory/research/land_shaped_for_roads_2026-12-23.md`, `exo_memory/research/canyon_skylines_2026-12-23.md`. The hand-back says what you took from it.

## Yours
`tools/hub-land.cjs`, `app/home/world/outside/land.js`, `app/home/world/outside/land.bin`, `app/home/world/areas/plan.js`, `app/home/world/areas/links.js`, `app/home/world/outside/network.js`, `app/test/hub-land.test.js`, `app/test/hub-network.test.js`, `app/test/hub-roads.test.js`, `app/test/hub-ground.test.js` (new), `app/test/hub-areas.test.js`; P's two files (`app/home/world/areas/dam/shape.js`, `app/test/hub-dam-shape.test.js`) come in by the merge and stay as P made them

## Hand-back
`exo_memory/handback/p-d767-ground-C_2026-12-23.md`, in your `-rec` worktree, with this line and no other BASE line:
    BASE: C:/consonance-scratch/c-d767-ground 200fe70f9b453df1319e4433bb0708c7b2e143dc

BASE: C:/consonance-scratch/c-d767-ground 200fe70f9b453df1319e4433bb0708c7b2e143dc
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_ring_drive_and_dam_2026-12-23-L.md; C:/consonance-scratch/c-d765-patch/tools/hub-land.cjs
NEXT: C hand_on exo_memory/handback/p-d767-ground-C_2026-12-23.md when every road lies on the baked land
