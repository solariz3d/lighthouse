# The scripts behind the pictures of the Ring, the drive and the dam (L, 2026-12-23)

Run with Blender 5.2.5, headless. Paths inside point at `C:/consonance-scratch/lib-drive`; set `HERE` first. A picture takes about 5 to 13 s on L's card.

- `drive2.py`: the drive with four fountains (`drift`, `ring`, `lights`, `climb`).
- `drive3.py`: his pick, the Ring, with the real cars and the shorter drive. Needs `cars.mjs` run first; it reads the cars from the game's own folder into scratch. **Those files are other people's work: never commit them.**
- `grid.mjs`: the ground round the hub, from the hub's own land file.
- `hub-land-larger.patch`: the land tool with three larger canyons (`MODE=H` height only, `A` everything, `S` redrawn with a tight place for the dam), `KS` the factor. Needs `H_STEP` 0.01 in `outside/land.js`.
- `grid2.mjs`, `canyon.py`: the ground round the dam, and its pictures.
- `prof.mjs`: heights and skyline of each canyon. `spill.mjs`: how high the lake can stand before it runs out.
- `dam_S_far.jpg`, `dam_S_air.jpg`: the redraw. `dam_A_far.jpg`: everything times 1.4 with today's dam, the best rock of the three.
- `river2.mjs` (writes `river.json`: x, z, water, today's ground, distance): the river from the dam to the dry lake. `drive4.py`: the drive with the river and its two bridges.
- `drive5.py`: everything in one scene: the drive that ends at the bridge, the roundabout, the regular road with ditches and lamps, the mountain road and its lookout, and the Ring's water held to the loop's road. Views `touge`, `fromhub`, `park`, `pin`, `round`, and `i1` to `i6` for the idle shots; an N at the end is night. It needs `t/patch.bin` from `patch.mjs`, `t/gate.json` (every second point of `links.js` ROADS[0]), and the cars' shapes from `cars.mjs`, which are other people's work and are never committed.
- `touge.mjs`: where a road can climb today's rock (nowhere). `sites.mjs`: which rims see what. `spots.mjs`: flat ground for the stations.
- `road_from_hub_night.jpg`, `road_day.jpg`: the mountain road.
- **After his 03:14:** `drive6.py` replaces `drive5.py` for the mountain road (along the mesa's side). `river3.mjs` makes the new river; it reads the first one as `page/river.json` (kept here as `river_first.json`) and writes the new one (`river.json`). `lake.mjs`: the lake as the world has it. `bridges2.mjs`: road crossings and the town's ground. `road_side_night.jpg`, `road_side_day.jpg`: the new road.
- **After his 07:33 drawing:** `drive7.py` replaces `drive6.py`'s drive and Ring: one 14 m road up the middle, level with the circle, and the two long pools at its sides. Views `air`, `join` (the crossing close to), `drive`, `gate`. Its pictures show the real cars, so they are in the private release `l-to-d-private-2026-12-23`, not here.
