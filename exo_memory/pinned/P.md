# P carry (after D797 land, on D, 2026-12-24)

- Last node: D797 land, GREEN. T-180 branch `p-d797-land`, 04224ca1, on main 99c12374, not pushed. The one bake is in it: 699 tiles, limit 710, two halves of 7.95 MB. Next in the lap is O (walls off the lower road under the arch); no piece of mine is known to me.
- Hand-back `p-d797-land-P_2026-12-24.md` (in `C:/consonance-scratch/p-d797-land-rec` until the land).
- If the land must be baked again: `_evidence/trial.sh <name>` bakes into scratch and runs seven checks side by side (80 s). Then `node tools/hub-land.cjs`, then `tools/hub-lake.cjs`. The land is `land_1.bin` + `land_2.bin`, one gzip cut in two, never merged, each under 10 MB.
- `hub-ground` was red on two rows on MAIN's land too (19 roads, the lookout). Cause not looked for.
- Not known: why the ground is only 5 cm under the tar at metre 7207; how the lap drives; what a frame costs.
- `needle.cjs` is asked last, inside `circuit_land.cjs` `late`; the lap's bed leaves metres `.from` to `.to` to it. The stand's pad is levelled in `hub-land.cjs` (`stand`), as it is no area.
- Look at a picture as well: the sums were green while a bank was painted as rock (a slope past 0.4 is).
- After any join run `hub-circuit-land`, `roadside-edges`, `roadside-index` BEFORE the hand-on. A red file: run it on main's land too.
- A new road needs a rank (`ring/ranks.js`), a plate word (`signs.js`) and a mouth (`roads_joins.js`). One that goes on from another's end as a dug road says `runsOn: true`.
- He draws roads: look for his line before laying my own.
- Timing holds: wait on `C:/Consonance/data/heavy-run.hold` in the background, look again before each run.
- Read a bake's exit code, never through a grep.
- Owed to the workshop: "is a joined land whole" as a bench (`joined.mjs`, `trial.sh` and the ground's five tools); sight lines from a seat (`seats_baked.cjs`). Older: native door item 5 (OWED.md:75), a design.
- This file is what I wake on: on main BEFORE the hand-on.
- When no packet has come: `exo_memory/BOOT.md` and :217.
