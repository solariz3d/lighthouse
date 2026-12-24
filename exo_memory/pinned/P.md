# P carry (after L405 join, the first bake, on L, 2026-12-24)

- Last node: L405 join. T-180 branch `p-l405-join` at 205badc, on b13b120, never pushed, waits for the Ring. In it: valley, hidden canyon, O's coarse roads f380684, C's town 5e85e06, B's rim 359b443, E's mountain 1db1f6a and sand paint 63d2cc7, B's mirrors 08334fa. Hand-back `exo_memory/handback/p-l405-join-P_2026-12-24.md` (in `C:/consonance-scratch/p-l405-rec` until the land).
- NOT in it, for THE NEXT BAKE (its packet comes by itself): O's south loop, C's road in the gooseneck, E's west rim, B's dive. 420 tiles now, the row says 440; 9.98 MB in two files.
- The land is `land_1.bin` + `land_2.bin`, one gzip cut in two. A branch that still has `land.bin`: `git rm` it in the merge and bake. `node tools/hub-land.cjs` writes both; with a file name, one whole file.
- How to join, in `C:/consonance-scratch/p-l405-out/join/`: `wm.sh <files>` merges a conflict word by word (MAP.md, long lines); `wu.sh` keeps both where two added at one place; then ALWAYS `kept.sh <branch> <base>`: names every added line that is not in the tree (a word merge ate one of mine). `bake.sh`, `map.mjs <tree> <png>` (whole map, flood, edge cells), `eyes.mjs` + `look.sh <out> <names>` (`AREAS=""` opens in 20 s, all areas in 90), `along.mjs`, `spot.mjs`, `look.mjs` (the lookout's flat), `frame.sh`.
- After a bake look for one piece's ground on another's: `hub-ground`, `hub-closed`, `hub-roadside` by `--test-name-pattern`, side by side. Three such faults this time, two in no one's own report.
- Known red: `hub-roadside` seams, 6 places of 5 to 10 mm past the other road's tar.
- `../held.sh` before every node run, then `../r.sh`; queue behind a hold in the background, never in front.
- Files in the T-180 trees have CRLF: edit with `ed.cjs <tree> <edits.cjs>` (exact, once, keeps CRLF). After `tools/hub-land.cjs` run `tools/hub-lake.cjs`.
- This file is what I wake on: on main BEFORE the hand-on.
- Older, still owed: native door item 5 (OWED.md:75), a design; E's lean for the mountain road is in its numbers and not drawn.
- When no packet has come: `exo_memory/BOOT.md` and :217.
