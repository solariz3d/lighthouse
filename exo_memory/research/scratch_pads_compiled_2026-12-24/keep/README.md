# What was kept of the night's scratch, 2026-12-24

Section 5 of `../../scratch_pads_compiled_2026-12-24.md` lists the scripts that stood nowhere but in L's scratch. These are copies, as they were written, so the other machine can make benches of them. Rough tools: many still hold that night's paths. Nothing here is a bench yet, and none was run from this folder.

| folder | what | becomes |
|---|---|---|
| `landing/` | Harmonia's, as they ran on 12-24: `scan-before-send.js` what a push would publish, with a control; `land-beside.sh` and `rebuild.sh` a landing chain made beside the tree; `bundle.sh` a bundle read back head by head; `added-kept.js` no added line lost in a merge; `tap-reds.js` reds by file; `r-install.sh` a guarded install; `try2-stops.cjs` and `final-check-inner.sh` the look and the named tests | one bench for a landing, by seat R (its hand-back, "Outside my piece") |
| `edit/` | `ed.cjs` changes files by exact match, all or nothing; `wm.sh` merges two versions of one long line word by word | **first:** a shared helper `benches/lib/swap.js` (one line to import); `code/merge-long-lines` |
| `dry-build/` | three ways to build a place in plain node, no browser: is it sound, what does it weigh | **second:** `world/build-dry` |
| `ride/` | a page he can turn round and ride. `mountain/` an open road on a cliff, `model/` a lap, `rimview/` the land past the edge. `board2`, `fit`, `sheet` lay the line and draw it | `world/land-to-ride` |
| `ride/mountain/trace_on.mjs` | the thick line he drew on a screenshot, found by itself and turned to metres: lays the screenshot over the map it was drawn on, then walks along the stroke | `world/drawing-to-lines`, for one thick stroke; better than `trace3`, which needs points read by eye |
| `ride/mountain/way2.mjs` | a road along his line that lets the ground choose: height wanted by metre, cost for cut, fill and leaving his line | a setting on `world/land-to-ride` |
| `pictures/` | eyes of one's own, day beside night, the best hour of sun, a page checked before it goes | settings on `world/map-stills`; `show/picture-page` |
| `same-frame/` | one frozen frame: before, after, before again | `world/same-frame` |
| `timing/` | what a part costs, saved frames read again, card or code; `hitches_draft_for_O.md` is a finding, not a script | settings on `world/frame-times` |
| `land/eye.mjs` | the view from a point over bare land, no browser | a setting on `world/land-from-above` |
| `guard/` | ends a run when his program opens | a setting on `heavy-run` |
| `night-looks/` | the three night looks as patches | a setting on `world/map-stills` |
| `real-places/` | the questions put to the open map and height services. The answers are not here: other people's data, asked again by the script | `world/real-places` |

To run the page photographs set `PUPPETEER_HOME` to a folder that has `puppeteer-core`. `ride/mountain` wants the baked land as one unpacked file, `joined.bin`, and a builder tree; its chain is `way2` → `bake` → `roads` → `make_page` → `shots`.

Not here: the three data pages themselves (2 to 4 MB each), and the try build's steps, of which no script was kept.

Kept by the librarian seat.
