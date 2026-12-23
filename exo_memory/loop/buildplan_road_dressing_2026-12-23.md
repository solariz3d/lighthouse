# Build plan: everything laid on the finished road beds (2026-12-23)

Not here: the network file, the land, the power lines, the three cars in the loop, town and stations.
**Marks.** SEEN file:line, opened. READ [n], page opened, list at the end. SUM: only a search's summary, page not opened. GUESS: mine. Paths are under `app/home/world/` in `C:/consonance-scratch/e-d765-base` unless said. NET is `C:/consonance-scratch/o-d767-net/app/home/world/outside/network.js`: unlanded and still moving; open it again before you build. MAP is `loop/map_ring_drive_and_dam_2026-12-23-L.md`; D7 is `loop/drive_and_dam_concept_2026-12-23/drive7.py`. Nothing was run for this plan: every count below is arithmetic.

## Where the order and the record differ
1. **The Ring.** The order calls it a round marble-floored overlook. The record has a standing loop with three cars in it, over a round pool, with water held to the loop's road (SEEN MAP:12, :73). His word on marble is "for the setpieces, realistic marble woild be amazing". I found no words of his about a marble floor or an overlook there. Planned as the record has it; the floor is one setting (part 7).
2. **The mountain road.** The order says down the canyon wall to the dam. NET:117 climbs the front mesa to a lookout; the dam has its own road, 7 m, along the canyon floor (NET:114). This plan names no road: it dresses whatever ROADS holds, so either works.
3. **Tunnels.** NET has none and I found no ask for one. The shape is planned, nothing is placed.

## Done means
Every road in NET wears its surface, lines, edges, rails, walls, bridges, lamps and signs. All of it is made from the road's line and the finished land, so a new land needs no hand work. At night the turns on the mesa's corner can be seen from the hub (T4). No foot is more than 5 cm off the ground (G4).

## The core: one line, one frame, two makers
- `layLine(road, { land, bridges })` gives a station every 4 m, every 2 m where the radius is under 40 m: `{ s, x, y, z, side, bend, onBridge }`. It walks `p` as written and never curves it again (SEEN NET:4). `y` is the height of the **road as drawn**, from the same function drawRoads uses; on a bridge it is the deck.
- `strip(line, from, to, section, opts)` sweeps a cross-section: points `[metres to the side, metres up, 'road' or 'land']`. **'road' points hang from the road's edge, 'land' points sit on `land.at`.** That one word is what stops floating and sinking.
- `copies(line, from, to, every, offset, opts)` gives places for posts, lamps and signs: the foot from `land.at`, the top from the road.
- Both are pure and return plain arrays, so node can test them and the game export can use them. A mesh is cut before 65,536 points, the game's limit (SEEN `research/fast_worlds_hub_and_game_2026-12-23.md`, "Assetto Corsa, from modders").
- **Most of it is these two:** kerb, gutter, rail, wall, parapet, tunnel lining, net and pool edge are sections; posts, lamps, markers, signs, piers and palms are copies.

## Five traps in today's code
1. **drawRoads takes every height from the land** (SEEN outside/landdraw.js:72) and the land is not filled under a bridge (SEEN `loop/common_d767_2026-12-23.md`, BRIDGES). Unchanged, the road dives into the river. Part 1 gives it the deck there.
2. **The road is lifted toward the eye:** 4 cm close to, about 1.1 m at 1.75 km (SEEN landdraw.js:84). A kerb without the lift vanishes under its road. All strips take the same `roadLift`.
3. **Far land is drawn coarser than `land.at`.** A tile with 2.5 m steps loses every second point past 750 m and three in four past 1.8 km (SEEN landdraw.js:38, :57-58). From the hub the mesa's corner would be chewed and its lamps would stand in the air. **Needed from the land's builder:** the mesa road's tiles stay at full detail always, as `open` tiles do (:58). About 6 tiles of 32,768 triangles, some 200k (GUESS on the number of tiles).
4. **A gutter or narrow ditch cannot be sunk into the land.** Its finest step is 2.5 m (SEEN outside/land.js:34) and NET's ditches are 1.6 m wide (NET:142), so the land would cover them. The mountain gutter therefore lies on top. **Needed from the land:** river-road ditches at least 5 m wide at the top.
5. **`hub/roads_surface.js` has no painted lines,** and `aRoad.w` is overwritten with the metres to the road's end (SEEN hub/roads_joins.js:16-18). Lines and lamps need a second attribute, `aDress`: line kind, signed metres to the nearest lamp, bend, lamp side.

## Sizes
| thing | real | here |
|---|---|---|
| lane | 2.75 m at 30 to 50 km/h, 3.00 at 40 to 60 READ [1] | the mountain road is 8.6 m (NET:117): two lanes of 4.0 m between the lines, for wide cars |
| edge line | 0.10 to 0.15 m READ [2] | 0.14, its middle 0.30 in from the edge (D7, `paint`) |
| centre line | 3.05 m drawn, 9.14 m gap; a double line's gap at most twice one line READ [2] | 3 on, 9 off; solid double yellow through turns under 60 m and 30 m either side (GUESS) |
| kerb | none found | drive and both circles: 0.40 wide, 0.14 over the road (SEEN D7:288, :314). None on mountain or desert roads |
| mountain gutter | side drain falls at least 1 % READ [3] | a dished concrete strip 0.5 wide, its lip 0.10 high, on the land (GUESS) |
| cross drain | pipe at least 0.45 m READ [3]; every 60 m on hard ground at 6 to 10 % SUM | a grate and an outlet every 60 m |
| rail, top | 0.6 to 1.0 m over the road; runs on 20 m past each end of the danger READ [4] | 0.80, and 20 m on |
| rail, beam and posts | 0.35 m deep; posts 0.114 m, 4 m apart, 1.4 m in the ground SUM | the same |
| stone guard wall | 0.56 m SUM | 0.56 x 0.45, at the lookout and pull-outs |
| wall above the road | none found | 0.4 to 4 m, leaning 1 in 10, a drain hole every 3 m (GUESS) |
| rock netting | fixed 3 to 4 m above the loose rock, ends 1.5 m above the foot; dark brown hides best READ [5] | the same |
| bridge, comparison | Bixby: deck 7.3 m, arch 1.5 m thick at the deck, 2.7 at its foot READ [6] | the drive: arches 15.5 m apart, parapet to 1.12 m (SEEN D7:299-308). Others: slab 0.9 m, a pier every 15 m (GUESS) |
| tunnel, clear height | 4.5 m READ [7] | 5.0 high, road + 1.5 wide |
| lamp | pole at least 0.76 m behind a rail READ [8]; no page gave a height for a small road | 7.6 m high, 2.5 m arm (SEEN D7, `post_mesh`), every 36 m, one side |
| turn board | 0.46 x 0.61 m, foot 1.22 m up, every 12 m under 61 m radius READ [9] | the same, outside of every hairpin |
| edge marker | 1.2 m high; about 6 m apart at 15 m radius, 12 m at 76 m; 61 to 160 m on straights READ [2] | the same; on the rail where there is one |

**Across the mountain road, metres from the middle.** Open side: tar to 4.30, rail face 4.80, post 4.92, lamp 5.75, level ground to 6.3. Rock side: tar to 4.30, gutter to 4.80, stony ledge, wall face 6.0. Today's land tool levels to half the width + 2.6 = 6.9 (SEEN `tools/hub-land.cjs:195`), which is enough if the new one keeps it.

## How each piece knows where it goes
Every 4 m, on each side, read the land 8, 12 and 20 m out, against the road's height.
- **Rail:** the land falls more than 2 m within 12 m, or it is a bridge's approach. Gaps under 24 m are closed; 20 m is added at each end.
- **Wall above:** the land rises more than 0.4 m within 8 m. Its top is the highest land from the face to 3 m behind it, plus 0.3, so the land's coarse slope never shows over it. Past 4 m it stops, and **netting** hangs on the rock above: a strip on `land.at`, 0.15 m off.
- **Wall below:** the land drops more than 1.5 m within 3 m of the bed's edge. Top at the bed, foot 0.5 under the land.
- **Lamps:** every 36 m on paved roads, on the outer side in a turn, never on a bridge's middle or within 6 m of a crossing. His words are "street lights throughout the roadnetworks"; dirt tracks get one only where they meet a paved road (my cut). 25 km at 36 m gives the map's 700.
- **Bridges:** from BRIDGES (`from`, `to`, `deck`); piers down to `land.at`, never in the river's middle third.
- **Signs:** boards from the bend, one place sign at each junction from the road's `name`. Plain shapes and our own words.
- **Tunnel:** only where a road carries `tunnel: [from, to]`, a field NET lacks. Its mouth needs the land left undrawn there, as `mouthsOf` does for the caves (SEEN landdraw.js:96-117). Not built until a road has one.

## Surface and wear
Keep `openRoads().look`: one family, sand and cracks included (SEEN hub/roads_surface.js:1-11). Add to its `where`:
- `lines`: painted in the shader, softened over a pixel with `line()` from hub/roads.js:15, worn by the noise already there. No extra mesh, no flicker, no draw.
- `age`, 0 to 1: river roads and drive 0.2, mountain 0.45, old desert roads 1, which is today's look.
- `rubber`: dark curved marks through turns, from the bend. GUESS that it reads well; judged in a picture.
- The drive keeps the hub's dark concrete look, not old tar (D7, `lanes`).

## Night, with no real lamp for each post
1. **On the road:** the lamps stand at a fixed step, so the light at a point is one sum: `h^3 / (h^2 + ds^2 + dv^2)^1.5`, with ds the metres to the nearest lamp (from `aDress`) and dv the metres across to its head. No loop over lamps, the same cost for 7 or 700. Halfway between two lamps it is about 5 % of the brightest: separate pools, as on a real pass.
2. **On rails, walls, gutters and signs:** the same sum, from the same attribute.
3. **On the ground beside:** one see-through strip a tile, 12 m each side, adding light, drawn only after dusk and only near.
4. **The lamp's head:** `kit.glow`, which comes on at dusk by itself (SEEN kit/index.js:49).
5. **From the hub:** a 0.3 m head at 1.75 km is under a third of a pixel at 1440 lines. One draw holds a small round glow for every lamp, never smaller than 2 pixels, dimmed by the haze. The size and strength that look right are a GUESS: his eye decides.
6. Cars get no light from these in this piece. The kit's own lamps stop at 12 a place (SEEN kit/shadow.js:41), so they cannot do this job.

## Near, far, and what it may cost
A draw costs about 8 to 10 microseconds of script (SEEN `loop/framerate_swarm_2026-12-23/BRIEF.md`; `loop/sheet_world_cost_2_2026-12-23.md`, answer 3). The hub's frame there is already 9.3 ms against 2.8, so this piece may add **at most 0.25 ms of script and 0.25 ms of card in any view**.
| part | near | far | change at |
|---|---|---|---|
| surface | as today, one mesh a 450 m length | the same | none |
| rail | 9 faces a station, 18 triangles | one face, 2 triangles, every 12 m | 200 m |
| posts, markers | 28 triangles | gone | 200 m |
| walls, gutter | 6 to 10 triangles a station | wall face only | 400 m |
| netting | one sheet with a cut-out pattern | a flat tint | 150 m |
| lamps | 140 triangles | 12 | 150 m |
| glow | one draw for all | the same | none |
| signs | 40 triangles | 2, gone past 600 m | 120 m |
| Ring and pools | 60k triangles, 8 draws | 6k, 3 draws | 350 m |
- Tiles of 640 m, everything of one material in a tile joined in one mesh. Three materials: concrete, painted steel, stone; then netting and glow.
- **Ceiling in one view, added:** 24 draws and 250k triangles near, 8 draws and 30k far. Out of the frame: nothing.
- Still things are placed once and never walked again (`matrixAutoUpdate` off); that walk was the largest share of script (SEEN `loop/framerate_swarm_2026-12-23/0_measured_still_things.md`).

## The Ring, the pools and the green
- **Sizes, SEEN D7:** loop 18.0 m inside radius, middle 14.6 m up, road 10.4 m wide (:479 on); pool radius 34 (:12); the 14 m drive straight through, pool walls beside it (:312); long pools 8.8 to 16.4 m out on both sides (:316), jets every 10 m; pool round the hub's foot 61.5 to 66.5 m with 76 jets and a gap at the gate (:349-353).
- **Conflict to settle first:** NET:64 gives the fountain a half width of 5.9, the older drawing's figure. The drive is 7.0 to each side, so read as the pool's edge it puts water on the road. The pool's edge must be 7.9, wall included.
- **Water on the loop:** one sheet 5 to 15 cm off the loop's road, its pattern moving along the curve from the top down both sides into the pool. Nothing falls free (his 03:07: "it stays on the road of the loop flowing down into the resevoir").
- **Jets:** all drops of a pool in one draw, thrown by the shader from the clock. Mist and rings as `areas/aqueduct/water.js` has them.
- **Marble:** the kit has no such surface (SEEN kit/surface.js:17). Made in the shader from D7's `marblef`. For loop, walls and kerbs; the driven road stays dark, so his cars read against it.
- **Green:** palms, trees and low plants from shapes we have, through `kit.many(..., { thin })`: beds 18 to 25 m out on both sides of the drive, a circle round the Ring, the round place's middle, the strip round the hub's foot. Clear of the view at the drive's two ends (D1).

## Tests, by name
| row | wrong if | planted fault that must go red |
|---|---|---|
| D1 feet meet the ground | any foot over 5 cm off `land.at` | one lamp raised 6 cm |
| D2 strips follow the road | a 'road' point over 1 cm from the drawn road's height at its offset | a line shifted one station |
| D3 no seam | two neighbour strips, tiles or a bridge and its road part by over 5 mm | one end point moved 1 cm |
| D4 a bridge meets its road | deck and land differ by over 5 cm at either end | deck raised 10 cm |
| D5 nothing stands in the lane | anything but paint inside the road's half width, up to 4.5 m | a sign at 4.0 m |
| D6 every drop has a rail | a 2 m fall within 12 m and no rail, bridge or wall | a rail run cut out |
| D7 the land never shows over a wall | land above the wall's top within 3 m behind it | a bump of 0.5 m |
| D8 gutters run down | a flat or rising metre | one flat metre |
| D9 the way through the Ring | water or a kerb on the drive; a step over 3 cm at either crossing (T11) | the half width set to 5.9 |
| D10 water held to the loop | a point of the sheet over 20 cm off the loop's road before the pool (T8) | one row dropped 1 m |
| D11 one light sum | the shader's figure and node's differ by over 1 % at 50 points | the lamp step changed in one place |
| D12 the ceiling | draws or triangles in any tile over the table | posts doubled |
| D13 one copy of the line | any road, river or bridge coordinate written in `roadside/` | one `[x, z]` pasted in |
D1 to D10 run first on a made-up slope, then once on the finished land. By eye, in still pictures: wear, marble, netting, night from the hub.

## Parts, each with its own files (all new, in `roadside/`, unless named)
| part | files | tier |
|---|---|---|
| 1 core | `lay.js`, `place.js` (where each piece goes), `app/test/hub-roadside.test.js`; edits in `outside/landdraw.js` (deck, `aDress`), `outside/desert.js:122-126`, `kit/surface.js` (options `lift` and `lamps`) | prove it |
| 2 surface | `hub/roads_surface.js` | check it |
| 3 edges | `rail.js`, `kerb.js`, `gutter.js`, `app/test/roadside-edges.test.js` | check it |
| 4 rock | `wall.js`, `net.js`, `app/test/roadside-rock.test.js` | check it |
| 5 bridges | `bridge.js`, `tunnel.js` (shape only), `app/test/roadside-bridge.test.js` | check it |
| 6 night and signs | `lamps.js`, `glow.js`, `signs.js`, `app/test/roadside-night.test.js` | check it |
| 7 the Ring | `ring/marble.js`, `ring/loop.js`, `ring/pools.js`, `ring/jets.js`, `app/test/roadside-ring.test.js` | check it |
| 8 green | `ring/beds.js`, `ring/round_hub.js` | just do it |
| 9 joining | `index.js`, the call in `outside/desert.js` after part 1 is in, the cost sheet's rows | check it |
Parts 3 to 6 each export `make(line, spots, tools) -> { strips, copies }` and touch no scene; part 9 joins, tiles and draws. So no two helpers share a file, and a missing part leaves a gap, not a crash.

## Order
1. Part 1's shapes and signatures, read by a second pane before anyone builds on them. It needs no finished land: a made-up slope and NET will do.
2. Parts 2 to 8 side by side. Part 7 waits only for the 5.9 or 7.9 answer.
3. The owner's yes on the bare land comes before a road is drawn in the hub (MAP G2). Then part 9, on the finished land.
4. D1 to D13 once on the whole, one row on the cost sheet, then pictures by day and by night.
5. The game export later: the same arrays go out. Its shaders do not, so painted lines become thin strips there, and night light needs its own answer. Not looked at.

## What would prove this plan wrong
- D1 fails on the finished land in more than a few places: the bed is too narrow or too coarse. The land is mended, not the pieces.
- The mesa's corner still looks chewed from the hub with full-detail tiles: then the far look needs a shape of its own.
- The one light sum looks like a pattern of equal spots: vary each lamp's strength a little first; if that fails, the idea is wrong.
- Adding it all costs more than 0.25 ms of script: tiles are too small or materials too many.
- He sees a road someone decorated and not a road that has been there: too much of everything. Take away signs first, then netting.

## Pages opened
[1] https://www.mlit.go.jp/road/sign/pdf/kouzourei_3.pdf · [2] https://mutcd.fhwa.dot.gov/pdfs/11th_Edition/part3.pdf (3A.04, 3G.04, Table 3G-1) · [3] http://www.fao.org/4/t0099e/t0099e04.htm · [4] https://www.mlit.go.jp/road/sign/kijyun/pdf/20040331bougosaku.pdf · [5] https://www.fhwa.dot.gov/clas/ctip/context_sensitive_rock_slope_design/ch_6_1.aspx · [6] https://en.wikipedia.org/wiki/Bixby_Bridge · [7] https://www.mlit.go.jp/road/sign/pdf/kouzourei_3-3.pdf · [8] https://www.txdot.gov/manuals/trf/hwi/lighting_design_and_layout/pole_placement_guidelines-chdcgcic.html · [9] https://mutcd.fhwa.dot.gov/htm/2009/part2/part2c.htm (2009 edition). [3], [5], [6], [8], [9] were read through a page reader, not whole by me.
SUM, not opened: rail beam and posts (a maker's catalogue and a city's drawings), 60 m drains (US Forest Service), stone wall 0.56 m (a crash test report). Not found anywhere: kerb, wall lean, netting's mesh size, lamp height for a small mountain road.

## Corrected and settled by the librarian, 14:30
- **The Ring is the fountain with the standing loop,** the player's own three cars in it in marble (`map_ring_drive_and_dam`, line 12). "A marble-floored overlook" was my mistake in the order for this plan. The floor is not marble; nothing here needs his answer.
- **For O, in `network.js`:** the Ring's pool ends 7.9 m from the middle of the drive, wall included. 5.9 puts water on the road.
- **The mountain road climbs the front mesa to the lookout,** as the network has it. "Down the wall to the dam" was mine too, and wrong. No tunnels unless the line needs one.
- **For C's `ground`:** the tiles under the mountain road stay at full detail from afar, or its lamps float; ditches need tops 5 m wide.
