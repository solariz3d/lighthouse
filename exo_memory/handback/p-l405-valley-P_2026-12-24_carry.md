# P carry (after L405 valley, on L, 2026-12-24)

- Last node: L405 valley. T-180 branch `p-l405-valley` at 7456cf1 (271ebac + fceacff + the valley), never pushed: 2.27 km of driver's road, dug into the land. Waits for the keeper's look and for the Ring. Hand-back `exo_memory/handback/p-l405-valley-P_2026-12-24.md`: its line 3 says how the next road is added.
- Next in the graph for P: `hidden` (`exo_memory/loop/packet_l405_hidden_2026-12-24.md`), on this branch's tools.
- The drawing board, `C:/consonance-scratch/p-l405-out/valley/`: `go.sh <name>` (corners and heights in `<name>.json`; prints bends, grades, cut depths, draws them on the land), `sect.mjs <metres...>` with `LAND=` the land BEFORE the road, `bake.sh` (17 s, with the lake), `eyes.mjs` then `look.sh "<names>" now before` (half a minute an opening; `DAY`, `HOUR`), `same.mjs`. `../held.sh` says at once whether a hold stands.
- Open: `hub-ground`'s row of 270 tiles is red at 322, a ruling asked. The land file is 7.62 MB of 10: half a megabyte a km at 1.25 m, so only cut stretches can have it. The signs' sheet is full at 18 names.
- Before it, the same night: plants (`p-l405-plants` 5fb13a1, O times it), roads by rank (`p-l405-roads` fceacff), loading, land.
- Left open by me: near desert plants sent from all round the eye (`garden_wild.js`, E's lines); frame time of the ranks and of the valley; both by night.
- The bench finds puppeteer only with `CONSONANCE_PUPPETEER` set (the look scripts do).
- EVERY node run, a one-line `node -e` too, goes through `p-l405-out/r.sh`; look with `held.sh` first and queue in the background, or a hold costs 80 s in front. I broke this again.
- Read long files with the Read tool: the shell drops the middle. T-180 files have CRLF: edit with a node script or perl that knows it, and check that a replacement happened. No Python on L.
- After `tools/hub-land.cjs` run `tools/hub-lake.cjs`; if only line ends change in `lake_shore.js`, check it out again.
- This file is what I wake on: on main BEFORE the hand-on.
- Older, still owed: native door item 5 (OWED.md:75), a design.
- When no packet has come: `exo_memory/BOOT.md` and :217.
