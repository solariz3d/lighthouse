# The rim road's scripts (seat A, L406, 2026-12-25)

As they ran on L. The paths inside are L's scratch paths: change the checkout and the output folder at the head of each before use.

| script | what it tells |
|---|---|
| `baked3.mjs` | ground over the tar, and ground missing under it, for the new roads and the old ones they meet |
| `guard_check.mjs` | metres with a drop beside the road and no rail, rock or row of stones |
| `mouth.mjs` | guards standing across a joint |
| `facts.mjs` | the joints' angles and slopes, the steepest place, the tightest bend |
| `gridsouth.mjs`, `gridsouth.json` | how fine the land has to be along the south |
| `hangsouth.cjs` | how the south was hung in the network the first time (the result is commit a4e02010 on `a-l406-land`) |
| `wash.mjs`, `paper.cjs` | the line of a wash at the cliffs' foot, and a flood of it on paper before a dig |
| `sight.cjs`, `sight2.cjs`, `sight3.cjs` | how far one sees along the west rim from every place a mouth could stand; what hides the car; the control |
| `climb.cjs`, `place7.cjs` | a road planned over the land; a road led down a wall. Both belong in the bench `world/land-from-above` |
| `shots.sh`, `dig3.sh`, `guard.cjs` | the pictures, the dig with all its checks, what goes before every browser run |
| `runs.cjs` | `climb.cjs` run over all the stretches of the north |

`paper.cjs` reads `hog1.cjs`: `tools/land/hogback.cjs` with only its last line left in `LINES`, made by hand.

Later the same morning: `blender_loop_track.cjs`, `blender_loop_export.cjs`, `blender_facing.cjs` and `blender_open_loop.py` (a track with a loop and a tube, exported, its faces checked off the file, opened and pictured); `newmouth.mjs` (the moved way in, against the land), `mouth2.mjs` (guards across it), `spur.cjs` and `spurcut.cjs` (what hides a car at the spur road's end; the cut tried on paper), `blender_export.cjs` (a sample lap through the app's own export for Blender) and `blender_open.py` (opened headless, measured, three pictures). The last two belong in a bench, if a track is looked at in Blender again.
