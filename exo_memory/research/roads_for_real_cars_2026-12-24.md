# Roads for real cars: how real roads are shaped and laid out, set against the world's roads as they are (2026-12-24)

**His ask, 03:47 on L, word for word:** "damnit, looking at the structure of the roads is decent, but i think, we should redo the
landscaping for the roads, look uup real research and techniques for how people terraform for roads in real life, and how to make
road network realistic in a way that would be fun for driving regular cars on it, bc thats the idea, in assetto u can spawn in
regular cars too, which can even be taken on the t-180 track, but will be slow, the real world is where real cars will be better,
and can even drive t-180s there too a big mix of all cars. I think it will be worth it, very worth it to do the roads around the
map right"

He typed it in the Third Place's chat thinking it was the librarian's (his, 03:52). The research was already out, so it was
finished here and is handed over whole (his, 03:56: "hand all research findings to lib when done k?").

**What this is.** Seven readers went out at about 03:50. One measured the world's roads as they are on the builder's `main` at
271ebac. Six read outside sources. Each wrote one file in `research/roads_for_real_cars_2026-12-24/`. This page puts them
together. I read all seven whole before writing it. Nothing was built, and nothing was driven in the game.

**Marks.** [01] to [07] = that reader's file (list at the end). Inside those files every line is marked READ, SUMMARY or OWN;
this page keeps a figure's weakness where it matters. MINE = my own reading across the files.
**It builds on, and does not repeat:** `research/land_shaped_for_roads_2026-12-23.md` (hairpins, cut and fill ratios, walls,
the clamp recipe), `research/world_into_assetto_2026-12-23.md`, `research/hub_world_design_2026-12-22.md`.

## The answer in twelve lines

1. **His eye was right about the landscaping.** 31 of the 32 roads have no earthwork shape at all: a level shelf, then one
   smooth blend back to the desert, the same for a cut as for a fill. The shelf's width is set by the ground's tile size, not
   by the road. [01]
2. **The same measuring says the lines are the bigger gap for regular cars.** 80 % of the length is straighter than a 1,000 m
   radius. 84 % is flatter than 2 %. Nothing is banked, no curve eases in, and the only real corners are seven hairpins. [01]
3. **The corners an ordinary car enjoys are 30 to 160 m in radius.** Two separate routes reach that band: the sum for 0.6 to
   0.9 g at 60 to 110 km/h, and an open project that scores real roads and stops counting at 175 m. [05] Today 2.9 % of the
   length is under 100 m and 4.1 % is between 100 and 300 m. [01]
4. **Real and fun do not have to be traded, if each road has a class and a reason.** Real valley highways are straight, and
   those are the fast cars' roads. Real old roads built by hand follow every fold of the hill. Real park roads are curved on
   purpose. MINE, from [02] section 7, [04] and [07].
5. **The land comes first.** A road bends for a reason in the ground. Outside the mountain road the whole network climbs
   about 130 m in 30.8 km, so there is little for a line to follow. [01] This is his own line of 12-23: "before you lay the
   roads, you need to landscape into the world mesh to prepare for the roads".
6. **The canyon top has a real answer.** A real road never climbs the cliff band. It goes through a gap in it: a notch, a
   canyon head, a through-cut or a tunnel, and then follows a shallow draw across a rolling top. [07] The fix for his "it just
   all stops and becomes straight unnaturally like it hit a limit" is that reader's inference from seven real roads, not a
   sourced rule.
7. **Real roadsides are not one slope.** Low banks lie at 6:1 to 10:1 and only tall ones reach 2:1. Every cut top is rounded,
   every cut has a ditch between it and the road, and the ratio changes along the road. On a desert fan the road hugs the
   ground and dips through the washes. [03]
8. **A design speed is a comfort speed, not a grip speed.** A keen driver in a road car holds about 1.7 to 2.2 times a curve's
   design speed in the dry (the reader's own sum, on a grip figure seen only in search results). [02]
9. **Real curves ease in and bank.** A spiral of 55 to 90 m at these sizes, banking up to 8 %, run in over 41 to 66 m. Real
   junctions sit near square, off curves, on a flat landing, with rounded corners. [02] [04]
10. **Curves do not limit the T-180s. Crests and sight do.** A crest built to the book for a 64 km/h road takes 53 % of a
    car's weight at 300 km/h and 94 % at 400. [02] They also need their own corners, far wider than a road car's. [05]
11. **For Assetto the driven road is its own unseen mesh, with a point about every 0.5 m,** in pieces of 300 m or less, with
    millimetre bumps and no steps. One folder can hold a free-roam layout and closed race layouts over the same ground. [06]
12. **Size.** Today 35 km. The free-roam maps people love have 20 to 120 km. One reader proposes about 110 km here. [01] [06] [04]

## 1. What the roads are today [01]

Measured by a script that loads the network file and the baked land (kept beside the reports as `01_probe.mjs`; it takes the
builder repo's root as its argument and only reads).

| measure | today |
|---|---|
| roads, length | 32 roads, 35.35 km: 28.8 km paved, 6.6 km dirt |
| shape | a wheel: one ring of 9.66 km at about 1,536 m radius, three spokes in to the hub, spokes out to the places |
| out-and-back spur | 15.0 km, 42 % of the length (8 spurs, each with a place at its end) |
| radius, share of length | under 30 m 1.2 %; 30 to 100 m 1.7 %; 100 to 300 m 4.1 %; 300 to 1,000 m 12.7 %; over 1,000 m 80.3 % |
| corners under 100 m, whole map | five hairpins on the mountain road, two on a dirt track, one bend on the main street, one at the dam road's end |
| grade | median 0.35 %; 83.6 % of the length under 2 %; worst 8.8 % |
| the mountain road | 294 m in 4,574 m: 988 m nearly level, then legs of 836, 806, 732, 536 and 450 m at 8.5, 8.5, 8.5, 8.7 and 7.8 %; hairpins of 15.8 m radius at 4.0 to 4.9 % |
| junctions | 36, every one a square butt joint at one height; two slants (40 and 15 degrees); 13 independent loops |
| laps a driver can make | 9.66 km (the ring), about 8.0, 7.5 and 3.4 km |
| how the lines were made | hand points through splines, arcs and straight legs; no easing spirals; none searched by a cost |
| banking, crown | none: crossfall of the baked bed is 0.01 % at the median |
| lanes, rank, design speed | not in the data on `main` |
| ground beside a plain road | level for 1 m + 1.41 x the tile's step past the tar (4.5 m, 8.1 m or 15 m), then a smooth blend over at most 34 m; half of all sections are within 10 cm of the road's height at 8 m out |
| ground beside the mountain road | one slope of 72.6 degrees above and below the bed, with up to 100 m of added rock under it |
| ditches | only beside the two river roads, 5 m wide in the height field |
| yesterday's recipe | built for the mountain road only; the list of spots that need a wall or a half-viaduct was never written out |
| kept after the bake | `land.bin` holds heights only. Lines and widths stay in `outside/network.js`. The heights of 27 roads are worked out by the land tool and then dropped |

Today's lap (roads by rank) changes the surface only, and was not landed when the reader looked. [01] section 6.

## 2. What real roads do

Only the figures a builder would reach for first. Each file has the full tables and its sources.

### 2a. The ground beside the road [03]
- **Slope by height** (a desert state's table): fills 10:1 up to 1.5 m, 7:1 to 3 m, 5:1 to 4.6 m, 2:1 above. Cut backslopes
  6:1 to 1.2 m, 4:1 to 4.6 m, then about 1.5:1 (that last figure was garbled in the reader's copy).
- **Rounding:** past the top of a cut by a third of its height, or 3 m. Fill toes 1.8 m. Solid rock is left unrounded.
- **Along the road:** "Avoid using constant slope ratios." Lay back in draws, steepen on ridges, at most one unit of ratio
  per 15 to 20 m. Warp both ends of every cut into the hill.
- **A ditch between the road and every cut:** foreslope 6:1 or flatter, bottom 0.15 to 0.3 m below the shoulder's base,
  falling at least 0.5 % along the road. Under a rock face it becomes a flat of 3.7 to 7.6 m; none is needed under 6 m.
- **Cut and fill alternate:** each piece under about 300 m, the cut's earth becoming the next fill.
- **Across flat desert** a road is a low bank, 0.3 to 1.5 m, at 10:1, with a broad shallow trough each side (the reader's
  own reading of two manuals).
- **On a fan:** keep the surface close to the fan's own, cross washes by dips and not culverts, skip the uphill ditch (an
  Arizona report, for quiet roads that can be shut in a flood).
- **Rock cuts that look natural:** seven ways from the federal guide, among them warped ends, laybacks where the cut crosses
  a hollow, and a foot that moves in and out. Fresh rock is paler than weathered rock and stays so for decades.
- **What a height field can carry** is in the reader's last table: slope by height, variation along the road and warped ends
  at any step; a highway's ditch at 1.25 and 2.5 m; a minor road's ditch only as a separate strip.

### 2b. Geometry for a chosen speed [02]
- **The formula:** banking + side friction = V squared / (127 R), V in km/h, R in metres.
- **Least radius at 8 % banking:** 24 m at 32 km/h, 41 m at 40, 66 m at 48, 137 m at 64, 232 m at 80, 367 m at 97.
- **What drivers really do:** on a curve that is comfortable at 64 km/h, drivers arriving at 97 take it at 80 (a measured
  study). The dry limit for a road car is about 132 km/h on the 137 m curve and 216 km/h on the 367 m one (the reader's sum).
- **Spirals:** length = V cubed / (46.7 x 0.3 x R), no longer than the square root of 24R; on every curve under about 500 m.
- **Banking run-in:** 41 m at 40 km/h, 50 m at 64, 66 m at 97 for 8 %, two thirds of it on the straight unless a spiral
  carries it. An S-bend needs both, or one continuous roll.
- **Crest K, metres per percent of grade change:** 3.7 at 40 km/h, 13.4 at 64, 46 at 97. Sag K 7.9, 19.5, 41.5. Stopping
  sight distance 47, 93, 174 m.
- **Greatest grade on a rural highway, level / rolling / mountainous:** 5 / 8 / 10 % at 40 km/h design; 5 / 6 / 8 % at 64;
  3 / 4 / 6 % at 97.
- **What every manual forbids is surprise:** a sharp curve after a long straight, a curve that starts at or just over a
  crest, a dip on a straight, two same-way curves with a short straight between, a second radius under two thirds of the first.
- **The British two-lane rule:** each stretch is either nearly straight (V squared / R under 1.25) or a committed bend
  (10 to 20, aiming at 14). The band between, 3.53 to 10, "should not be used".
- **The inside of a curve in cut:** ground stays under 0.6 m high out to 6.6 m (40 km/h), 7.8 m (64) or 10.3 m (97) from
  the inside lane's centre at least radius, so the driver can see round.
- **A road drawn as short straight pieces:** neighbours must turn by under about 1 degree, or the joint reads as a kink.
- **Park roads do it differently on purpose:** low design speeds, "long flowing curves fit to the topography", narrow
  shoulders, the crest placed inside the bend, earthwork that hides itself.

### 2c. Where the line goes, and the shape of the network [04]
- "A bad road can be fixed. A bad location cannot." Fix the controls first: the saddle, the bridge site, the gap in the rim,
  the town. The line is what joins them.
- **Climb by length:** length = height / grade. 294 m needs 4.9 km at 6 % or 3.7 km at 8 %. One long traverse beats a second
  hairpin (the Montana park road was built with one switchback where the first survey had fifteen).
- **Water:** cross as seldom as possible, square, at a narrow straight reach. Minor roads bend to do it.
- **Real rural length by class:** 62 to 74 % local roads, 8 to 19 % major collector, 2 to 6 % each arterial class. The top
  class has no dead ends.
- **Junctions in US towns:** 58 % three-way, 22 % four-way, 18 % dead ends. No figure was found for open rural land.
- **Junction geometry:** within 60 to 75 degrees of square at worst; curve ends 76 m or more away; corner radius 9 m for a
  car; the minor road's first 15 m at 3 % or less; a clear sight leg of 0.278 x km/h x 7.5 s (209 m at 100 km/h).
- **A first draft by method:** the 2011 hierarchical method: least-cost path between every pair of places, drop a link when
  a third place makes it redundant, merge legs that run side by side, with forced waypoints and painted keep-out areas.
- **A rally game's stage designer:** "Every bend and curve has a reason to be"; "if there is a corner it goes around
  something"; main roads wider and smoother, side roads narrower and often dead ends; "Not a track. A network."
- No studio's account of how it planned a driving game's network was found.

### 2d. Real desert roads to copy [07]
- **The wall road:** closest in size to the Moki Dugway in Utah (337 to 366 m in 4.8 to 5.1 km; measured average 6.6 %,
  posted 10 to 11 %); in rhythm to Zion's switchbacks (244 m, seven switchbacks on the talus, then a tunnel through the cliff).
- **The bottom of a real climb:** the road runs straight up the fan at a few percent for kilometres, crosses the wash at the
  wall's foot, then bends onto the talus where the hairpins sit.
- **The top:** through the gap, steepest and most curved at the last pitch, then up a shallow draw; something stands at the
  top (a pull-off, an overlook on a spur).
- **A mesa wall is a stack:** flat cap, vertical cliff, a slope of fallen rock at about 30 to 38 degrees, sometimes a second
  cliff and slope, then the fan. Benches are free road. Slopes can be zigzagged; cliffs cannot.
- **Big desert passes are ramps, not ladders:** Towne Pass climbs 1,514 m in 27.2 km with no switchback.
- **Dams:** the old road at Hoover dropped by hairpins on both sides to cross a two-lane crest 14 m thick; at Glen Canyon
  the highway crosses a bridge 264 m downstream and a 3.2 km tunnel reaches the power plant.
- **Scenic roads:** the Red Rock loop is 20 km one-way, 56 km/h with 24 km/h bends, stops every 1 to 3 km on spurs. The
  Valley of Fire road follows the ground almost exactly and drops into each wash.
- The roadside paragraph in that file (shoulder, graded strip, borrow ditch, fence, power line) is general knowledge, not
  read from a page; [03] has the manual figures.

### 2e. What makes it good to drive [05]
- **Variety, not density.** The Tail of the Dragon has about 18 curves per km and its testers still complain of "a constant
  state of déjà vu". The Nordschleife and Pikes Peak sit near 7 to 8 per km.
- **Repeated hairpins are the main fault.** The Stelvio: "Hard right, hard left", "not flowing", too narrow to pass. The
  passes the same writer prefers are "perfectly banked", wider, and "you can see every single corner".
- **Praise that recurs:** banked or cambered corners; a compression or a crest inside a corner; "a chance to get out of third
  gear"; room to pass; a change of scene.
- **Gears, in a hot hatch** (the reader's assumed gearing): 20 to 70 m is a second-gear corner, 45 to 150 m third, 90 to
  250 m fourth.
- **Loved climbs** average 4.5 to 8 %, with short maxima of 9 to 12 %.
- **A score to run on our own lines:** per km, sum of length x weight, weights 1.0 / 1.3 / 1.6 / 2.0 for radius under
  175 / 100 / 60 / 30 m. Plus bendiness (degrees turned per km) and rise plus fall per km, and two the reader added: how
  many corners in a row share a radius, and sight distance against stopping distance at each corner's entry.
- **Fast cars:** at 2 g a 300 m sweeper is flat below 276 km/h, so they need 400 to 1,500 m radii on their own loop.
- **Mixed traffic:** passing lanes of 0.8 to 3.2 km, turnouts of 30 to 400 m, or one-way roads (Irohazaka is two one-way
  roads; the Nordschleife is one-way on public days).
- No study that measures enjoyment against road geometry was found.

### 2f. What a free-roam map needs in Assetto [06]
- **The loved maps:** 20 to 120 km of road, a clear loop, several kinds of road, many pits in clumps (LA Canyons 100, Union
  Island 45), pull-outs, traffic or a busy server.
- **Complaints that recur:** falling through the road, bumps and shaking, bad traffic, roads that end in an unseen wall.
- **Driven mesh:** a point every 0.5 m along and across, separate from the seen road and not drawn; pieces of 300 m or less,
  about 10,000 points, never over 25,000.
- **Bumps:** about 5 mm, on the driven mesh only; or `SIN_HEIGHT` 0.0025 to 0.005 in `surfaces.ini`.
- **The tyre touches at one point,** so every kerb, lip and shoulder drop needs a ramp in the driven mesh.
- **Layouts:** one folder can hold free roam and closed race layouts over the same ground. Spawns are pit markers.
  Teleports are a list on the server. Traffic lines are files beside the map, one per lane, joined by a junction file.
- **No desert or American-southwest free-roam map for Assetto was found.** That is an absence in a search, and three of the
  big mod sites refused the reader.

## 3. Today's roads against those numbers (MINE)

| | today [01] | real or loved | from |
|---|---|---|---|
| share of length under 100 m radius | 2.9 % | a canyon road is mostly 40 to 100 m | [05] |
| the ring, 1,536 m radius | 9.66 km of one bend | at 100 km/h V squared / R is 6.5, inside the band the British rule says "should not be used" | [02] |
| easing into curves | none; a straight meets a 16.5 m arc directly | a spiral on every curve under about 500 m | [02] |
| banking | none | up to 8 % where there is no ice; 10 % in hairpins | [02] |
| hairpin radius at the centre line | 15.8 m | 13 m at the centre line is the absolute least; one alpine road was rebuilt from 10 to 15 m | 12-23 file, [05] |
| share of length that is hairpin | about 1 % | under about 8 % (that reader's own figure) | [05] |
| mountain road's legs | 8.5 to 8.7 % on four legs, 7.8 % on one | real climbs vary by leg; loved ones average 4.5 to 8 % | [07] [05] |
| ground beside the mountain road | 72.6 degrees both sides | fill lies near 34 degrees; a cut face inside, a wall or a spill outside | [07], 12-23 file |
| ground beside a plain road | level shelf 4.5 to 15 m, then a blend | a low bank at 10:1 with a trough each side; slope set by height | [03] |
| junctions | butt joints; slants of 40 and 15 degrees; two roads leaving the ring 14 m apart | near square; rounded corners; a landing; no two side roads slightly offset | [04] [02] |
| laps | 9.66, 8.0, 7.5 and 3.4 km | loved maps 20 to 120 km of road with a clear loop | [06] |
| relief off the mountain road | about 130 m of climb in 30.8 km | 50 to 80 m of rise plus fall per km on a canyon road (that reader's target) | [05] |

**Where one reader needs setting against another.**
- [07] lists what our wall road lacks, but it worked from yesterday's figures (298 m in 3,975 m, legs up to 480 m). [01]
  measured today's road: the legs already shorten upward (836 down to 450 m), which is the real pattern, and the hairpins
  already ease to 4 to 4.9 %. What is still missing from that list: grade that differs between legs, a cut side and a spill
  side, the gap at the top, a ramp up a fan at the bottom, and a sign or surface change at the foot.
- [04] gives valley-highway radii from memory. Use the tables in [02].
- [05] wants 750 to 1,500 m radii for a fast loop, and [02] says a two-lane road should avoid long middling curves. They are
  about different cars. Whether today's ring asks anything of a T-180 depends on the car's real cornering grip, which nobody
  here looked up; the room's own T-180 research has it.
- Network length: [04]'s 110 km and [06]'s "20 to 120 km" are both proposals. Neither is a finding about this world.

## 4. The order the findings point to (MINE: a reading, not a plan anybody has taken)

1. **Land forms first.** Fans at the foot of every wall, washes, a stepped wall (cliff, talus, bench), a gap in the rim with
   a draw behind it, a top that rolls. [07] names six. Without them a line has no reason to bend.
2. **Controls and classes.** The fixed points, then a class for each road with one design speed held along it. [02] and [04]
   each propose a table of classes; they differ, and both are the readers' own.
3. **Lines** with spirals, radii by class, the step-down rule, and the scores of 2e run on the result.
4. **Profile:** K at crests and sags, the crest inside the bend, dips at washes; longer crests on any road the T-180s share.
5. **Cross-section and earthwork:** slope by height, rounding, a ditch at every cut, variation along the road, low banks on
   the flats, the road hugging the fans.
6. **Junctions:** angle, corner radius, landing, sight leg.
7. **For Assetto:** the driven mesh of 2f, and the names of the ground by distance from the road (his three messages of
   03:43 on grip are in `third_place/2026-12-24.laptop.md`).

## 5. Checks that could be run on our own lines

From the readers; each is a number, so each can fail.
- Radius shares, grades, junction angles, loops and dead ends: `01_probe.mjs` already prints these.
- Curvature per km, bendiness, rise plus fall per km, share of length under 30 m. [05]
- Longest run of corners within 20 % of one radius; sight distance over stopping distance at each corner's entry. [05]
- Turn between neighbouring pieces of a road line under about 1 degree. [02]
- Crest K against the class's figure; K of 50 to 100 on roads the fast cars use. [02]
- A dip on a straight whose bottom is hidden from an eye 1.07 m up at the stopping distance. [02]
- Junction within 15 to 30 degrees of square, on a landing of 3 % or less, 76 m clear of a curve's end. [04]
- Along each ditch the height never rises downstream between outlets; no cut slope changes by more than half a unit of ratio
  within 10 m. [03]

## 6. His to rule

- **The lines, or only the land beside them.** He said the structure of the roads "is decent". The measuring says the lines
  hold almost no corners for a road car. Both can be true: the wheel may be the right skeleton and still want different
  roads hung on it.
- How many kilometres, and which classes.
- Which road is the one people come for, and whether the ring is the fast cars' loop.
- Whether any road is one-way.
- Whether the mesa wall is reshaped again (a stepped wall, a gap in the rim) so soon after the canyon was rescaled.
- Where his track goes. One reader proposes keeping about 2.5 x 1.5 km of gentle ground free of main roads; the place is his.
- The readers' set pieces: a loop of old road left beside the highway, a patch of one-mile grid, an arrester bed at the foot
  of the descent, a one-lane dam construction road. Each is a proposal.

## 7. What this does not show

- Nothing was driven. Every "what this means" section in the seven files is its reader's own reasoning.
- The road-car grip figure (0.85 g) and the gear speeds are assumptions to check against the cars really used in the game.
- The T-180's cornering grip and ride height were not looked up, so the lines about them are sums on round numbers.
- Whether the patch version the T-180 players stay on supports each patch feature named in [06] was not checked.
- Several manual tables came out of their PDFs scrambled; each such figure is flagged where it stands in [02] and [03].
- Player opinion in [06] rests on few voices, because three big sites refused the reader.
- Not found by anyone: a studio's account of planning a driving game's road network; a measured study of open rural
  networks; a study of enjoyment against geometry; a manual's limit on cut depth before a bridge; right-of-way widths;
  crown, kerb and ramp figures from map makers.
- [01] read the grades of 27 roads off the baked land, since no profile is stored for them.
- **Sums I did again, and they hold:** least radius from the formula at 64 and 97 km/h; the dry limit on the 137 m curve;
  weight lost over the K 13.4 crest at 300 and 400 km/h; 2 g on a 300 m radius; the spiral for 85 km/h on 510 m; length to
  climb 298 m at 6 and 8 %; the sight leg at 100 km/h; points per metre on an 8 m road at 0.5 m; the ring's and the
  hairpins' speeds at 1 g; the three radius bands that make the "about 7 % under 300 m" I told him at 03:59.

## The files

In `research/roads_for_real_cars_2026-12-24/`:
- `01_what_we_have.md`: the network and the land beside it as built, with his words on roads in order. `01_probe.mjs`: its script.
- `02_geometry_for_speed.md`: design speed, curves, banking, spirals, crests, grades, cross-section, sight distance, park roads.
- `03_roadside_shape.md`: the ground from the pavement's edge outward; rock cuts; water; desert roadsides; what a height field can carry.
- `04_route_and_network.md`: route location, desert patterns, classes, network measures, junctions, a small town, methods, games.
- `05_fun_to_drive.md`: famous roads measured, twistiness scores, corner and sequence design, speed against radius, a score to run.
- `06_freeroam_maps.md`: the maps people drive, the driven mesh, traffic, spawns, layouts.
- `07_real_desert_roads.md`: fourteen real roads, the climbs compared, the top and the bottom of a climb, the geology.

His words of tonight, and how this came to be done in the wrong room: `third_place/2026-12-24.laptop.md`, sections
"03:32 to 03:45" and "03:47 to 03:54".

## Added 04:25, the same night: his word on what the world is for

After the page went to the librarian I asked him which road he would drive first, as if the map were the point. **His, 04:24,
word for word:** "the map itself isnt the main attraction, the main attraction will be the t-180 made track placed into the
world once the world is done, i will build the track with the builder in an aware and cool way to make it fit into the world
like it always was there. But, the rest of the world is like, a map for fun to explore with friends and drive, while the
t-180 track will be where most people spend their time in the map. The world is the secondary aspect of the whole point of
it, but doesnt mean it cant be just as important as the main reason"

The room already had this from 12-22 ("THE MAP REMEMEBR MUST BE DESIGNED IN SUCH A WAY BECAUSE I AM GOING TO MAKE A TRACK
HAND MADE INTO IT", in `research/hub_world_design_2026-12-22.md`). I had read that line tonight and still wrote the page
with the roads in the middle.

How I would read the page in that light (MINE):
- The ground kept for the track outranks the length of the road network. One reader's 110 km is a proposal for a map whose
  roads are the point; this one's are not.
- The land forms of section 4, step 1 serve the track as much as the roads: a track that looks "like it always was there"
  needs ground that gives its bends a reason, the same as a road does.
- The crest and sight figures for fast cars in [02] and [05] matter most on whatever road leads a T-180 from the hub to the
  track.

## Added 04:28: the order, in his words, and a line of mine above taken back

**His, 04:27, word for word:** "just so you understand it right, you make the world first, then once its complete, i see it,
and build the track into the environment with my creativity."

So the world is finished whole first, roads included, and he fits the track to what he sees. That takes back the first line of
my 04:25 reading above ("the ground kept for the track outranks the length of the road network"). Nothing needs holding empty
for a track that is not designed yet. One reader's idea in [04] of keeping a block of about 2.5 x 1.5 km free of main roads
assumes an ordinary flat circuit with a paddock; that is that reader's picture, not his. The other two lines of the 04:25
reading stand.
