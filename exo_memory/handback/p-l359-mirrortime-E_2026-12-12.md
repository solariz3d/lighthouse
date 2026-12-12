# L359 E: one timing row of MIRROR, variant C (his pick)

Pane E, machine L. TIER: just do it: one timing session, scratch only (`C:\consonance-scratch\e-l359\`).
Order: the chair's L359 (13:25Z). His pick, 07:24: "i think C is the best?" Variant C is from B's L357 (`exo_memory/handback/p-l357-mirror5-B_2026-12-12.md` :20): echoes at 0.2, 0.6 and 1.2 s, feedback life 2.6 s, no zoom.

## The row

Glow off. The car turns at the hub's own turn and travels. Measured at his window, 1707×1040 at 1.5 (a 2560×1560 canvas), paced at 240 Hz.

| run | GPU % mean | max sample | samples ≥ 50 % | GPU ms p50 / p95 | W | MHz | fps |
|---|---|---|---|---|---|---|---|
| 1 | 49.1 | 56 | 14/31 | 1.40 / 1.56 | 78.1 | 2490 | 239.2 |
| 2 | 50.3 | 55 | 16/31 | 1.40 / 1.48 | 77.2 | 2433 | 239.4 |

- **The result:** C sits at the bar, with a two-run mean of 49.7 %.
- **Why a second run:** run 1 landed within 1 point of 50 %, so the order called for one. Run 2 is over the bar by 0.3.
- **Against L350's final build:** C is about 2 points under it. That build read 51.7 % turning without glow, over 4 runs with an SD of 0.4 (`p-l349-measure-E_2026-12-12.md`).
- **Draws and triangles:** C is 61 draws and 594,582 triangles; L350's final build was 129 draws and 1,187,928 triangles.

checked: `cut -c1-330 out_rp359.log` and `out_rp359_2.log` in `C:\consonance-scratch\e-l359` → the two `r1 C_noglow_turn` lines above. The samples ≥ 50 % are from a `node -e` over `out/rp359.json` and `out/rp359_2.json`, sha256 4ea42acd24b64241… and 8d659c5494eb37c7….

Both runs had:
- 0 page errors;
- AC not running;
- the idle gate at 10 % and 9 %;
- the title zz-headless-test.

## What was measured

- **The build is B's bench as its defaults stood at 07:25:36**, copied from `b-l357\bench` without `out\`.
  - `mirror.js` sha256 0d4527ec8fbcb59c…, `reflection.js` 991a29bb492d3524…, `core.js` 13bfb627e69c0d5b….
  - checked: the same hashes on B's own files after both runs, so the copy is what B left.
  - The one change in my copy is `bench.cjs`'s `TREE`, which points at `e-l349\tree`, a copy of A's L337 tree (`diff -rq` → 0 lines).
- **C as the defaults, with no flags passed:** checked in `mirror.js`.
  - :164 `TIMES0` is `[0.2, 0.6, 1.2]` when travelling with no `mk`/`md`.
  - :310 `ZR` is 0 and `FADE` is 2.6 when travelling.
  - :22 `TRAVEL = !Q.has('mstill')`.
- **The car travels:** checked in run 2's piece info. It reads `travel: speed 20, lag 3`, and the car had moved to x 129.9, z 49.1 by the end.
- **The car turns:** `B.hold` read false after the run, so it was at the hub's own turn of 0.36 rad/s.
- **Method:** `C:\consonance-scratch\e-l359\rp359.cjs`, the L349 `rp350.cjs` cut to this one configuration. Per run:
  1. the idle gate;
  2. a fresh headless page with `--mute-audio`;
  3. GPU ms from timestamps over 300 frames;
  4. 9 s paced at 240 Hz, with nvidia-smi every 250 ms and the first 1 s dropped.
- **The hold:** each run took the exclusive heavy-run timing hold and released it at exit. checked: `heavy-run.js` `status()` after run 1 read both slots empty.

## Note

- **L wasn't fully idle when run 1 started.** Before run 1, with no browser open, L read 22 % mean (max 38). The gate itself read 10 % just before the page opened. Before run 2 it read 12.9 % (max 26). After each run it read 8.7 % and 8.5 %.
- inferred: run 1's lower figure is not explained by that busier start. A busy GPU would read higher, not lower.
