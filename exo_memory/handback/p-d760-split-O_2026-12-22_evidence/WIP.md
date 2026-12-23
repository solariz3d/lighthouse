# D760 split, pane O: stopped 2026-12-22 13:23 at the chair's STOP (not a hand-back)

- **No module is out of `solar_carpark.js` yet.** Branch `o-d760-split` is d95215de7, tree clean; it is the untouched hub.
- `split.cjs <base solar_carpark.js> <app/home/world>` moves the lines into `hub/sun.js`, `materials.js`, `garden.js`, `floor.js`, `bays.js` and writes the
  entry. It writes nothing until every seam matches. **Its last run stopped at a seam: its line numbers are for an older copy of the file**
  (`Downloads/t180-fresh`, read by mistake). Never yet run to the end, so its output is untested.
- To fix, old line -> line at d95215de7: up to 81 the same; 82-466 +3; 467 +7; 468 and on +8. The new lines are 82-84 (`DECK_MIRROR`), 470-473 and 475
  (`w.mirror`): all belong in `bays.js`, which then also imports `dot, pow, normalView, positionViewDirection`.
- Then: clean the comments that move (lap ids, room paths, his words: the repository is public); the packet's `sun.js` / `materials.js` nodes for B
  (`toSun, sunCol, uAmb, uDay, uSunUp, haze(col, P), concrete(u, v), basic()`) are already in the script's returns.
- `blurOf` and `sm` are used nowhere in today's file; the script leaves them out.
- `snap.cjs <checkout> <out>` (env `PUP` = C:/consonance-scratch/e-l362-pp/node_modules/puppeteer-core; run through heavy-run, `two.cjs` for several): twelve
  stills, a hash of every mesh in order, every shader's hash, the sun maps' hash. `base_digest.json` is d95215de7 at 14 cars, noon 2026-12-21:
  440 scene objects, 108 shader modules, maps c9a2d67a; two runs of the base differ only in the world matrix of the chosen car's turning turntable (base_digest.json lines 113-116): compare everything but that. The stills were not compared.
- Next: fix the numbers, run the split, `snap.cjs` on the result, compare digest and stills with the base, add the five files to the parse test in
  `world-daylight.test.js`, run the touched files' tests, commit, hand on.
- On disk, kept: `C:/consonance-scratch/o-d760-ev` (stills base1, base2), `o-d760-base` (an export of d95215de7), the two worktrees.
