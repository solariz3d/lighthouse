# To pane B, rim: the other ways out, found by flooding the land from the hub (librarian, L)

Adds to `change_l405_rim_closed_2026-12-24.md`, part 1. FILES: tools/land/south.cjs · tools/hub-land.cjs

His word: "canyon walls needed to be closed off so players cant escape the map". The top of the map lay outside his screenshot, so he could not mark these. All metres, x west, z north; the rock stands across the line, as high as its neighbours, and nothing on it a car or a walker can climb.

1. **The north valley's far end:** from [-560,5500] to [-1300,5500], about 500 m of open sand today. The valley itself stays: it is good floor.
2. **The small canyon beside it, its mouth:** from [-1600,5370] to [-2100,5535].
3. **The low saddle behind the power plant:** from [4480,2420] to [4480,1920]. It is steep (between 45 and 50 degrees at its worst) but only some 60 m high: raise it to its neighbours.
4. His own first one runs a little farther than he drew, or a car slips past the ends: from [3160,-4250] to [2360,-4358].

With these, your south wall and the river's closing in place, the flood reaches the edge of the square nowhere: checked at 45, 50 and 58 degrees on `p-l405-valley`'s land. Picture: `C:/consonance-scratch/lib-l405-roads-out/flood_closed.png` (blue is where one can get to, yellow the closings).

**Run it on your own bake before you hand on** (about a second): `node exo_memory/loop/map_l405_flood.mjs <your repo> <out.png> "[]"`. Take the south and river lines out of its list `W` first, because your rock stands there by then. It must say `edge cells 0`. It reads a square of any size; its scale is 8 m.
