# 01. What we have: the road network and the land beside it, as built (2026-12-24)

Reader's report, inside view. Nothing was edited, built or committed in either repo.

**Marks.** READ = I opened the file and saw it. RUN = my script computed it (what it read is said below). OWN = my reasoning or arithmetic.
**Read at:** builder repo `main` at 271ebac (clean tree). Paths without a prefix are in the builder repo; `loop/`, `research/`, `handback/`, `briefs/`, `librarian/` are the room's, under `exo_memory/`.
**The script** (scratch, not in any repo): `roads_probe/probe.mjs`. It loads `app/home/world/outside/network.js`, `areas/plan.js`, `outside/land.js` and the baked `outside/land.bin`, and copies the three JOINS by hand from `hub/roads_joins.js:9-13`.
- It resamples every line at 2 m. Bend = mean turn over 12 m each way (the rule of `roadside/lay.js:18`). Radius = 1 / bend.
- Heights: a road's own `y` where it has one; else the baked land under its middle + 0.15 m; on a bridge the deck. Grade is taken over 20 m.
- So the grades of 27 roads are read off the land as baked, not off a stored profile (none is stored, see 5).

## The short of it
- 32 roads, 35.35 km: 28.8 km paved, 6.6 km dirt. Plus 3 short joins at one gate (0.3 km). RUN
- It is a wheel: a 9.66 km ring at 1,536 m radius, spokes out to the places, three spokes in to the hub. 42 % of the length is out-and-back spur. RUN + OWN
- 80 % of the length has a radius over 1,000 m. Only 2.9 % is under 100 m, and almost all of that is five hairpins on one road. RUN
- No road has banking, camber, a design speed, lanes in its data, or an eased curve. READ + RUN
- The ground beside 31 roads is a level shelf, then a smooth blend into the desert. Beside the mountain road it is a 72 degree face up and down. READ + RUN
- Yesterday's recipe is built for the mountain road only. READ

---

## 1. The roads

### 1a. Every road (RUN; names, kind, width, flags READ `outside/network.js:123-141`)
`own y` = it carries its own heights. Climb = sum of rises over 20 m steps. R = radius.

| road | kind | tar m | length m | from → to | y from → to | climb up / down m | steepest % | least R m | longest run with R > 5 km, m |
|---|---|---|---|---|---|---|---|---|---|
| the drive (own y) | paved | 14 | 350 | hub gate → the round place | 0 → 0 (hump 2.1 on its bridge) | 2 / 2 | 6.9 | straight | 352 |
| round the fountain (ring, own y) | paved | 10 | 258 | circle of R 41 round the fountain | 0 | 0 | 0 | 41 | 0 |
| the round place (ring, own y) | paved | 12 | 125 | circle of R 20 where the roads begin | 0 | 0 | 0 | 20 | 0 |
| gate track | dirt | 7.2 | 2,658 | round place → the stands' ground, 3,080 m out | 0 → 3 | 7 / 4 | 2.9 | 86 | 282 |
| up the river | paved | 9 | 1,262 | round place → rim road | 0 → 4.6 | 5 / 0 | 3.4 | 103 | 86 |
| down the river | paved | 9 | 1,429 | round place → the town's north edge | 0 → 0.1 | 2 / 2 | 2.8 | 269 | 146 |
| the town's main street | paved | 11 | 876 | town's north edge → rim road | 0.1 → 4 | 11 / 7 | 8.5 | 79 | 220 |
| rim road (ring) | paved | 9 | 9,655 | closed ring, R 1,527 to 1,545 | -0.3 to 8.7 | 25 / 25 | 4.9 | 1,145 | 0 (it is all one bend) |
| to the nuclear plant | paved | 8 | 1,608 | rim → inside the plant's ground | 5.3 → 7 | 4 / 2 | 2.1 | 188 | 284 |
| to the solar farm | dirt | 7 | 1,732 | rim → inside the farm's ground | 4.6 → 11.8 | 9 / 3 | 8.5 | 270 | 296 |
| the narrow way | paved | 7 | 2,646 | rim → the base, past the cave | 4.6 → -11.9 | 3 / 19 | 8.5 | 164 | 1,184 |
| to the dam | paved | 7 | 965 | rim → the power station's floor | 4.7 → 22 | 18 / 1 | 8.5 | 65 | 0 |
| to the dwellings | dirt | 4.5 | 661 | rim → the cliff homes | 5.7 → 34 | 28 / 0 | 8.6 | 15.8 | 0 |
| behind the stands | dirt | 6 | 1,506 | a horseshoe behind the grandstand, joined to nothing | 3 → 3 | 4 / 4 | 5.7 | 118 | 234 |
| the mountain road (own y, `wall`) | paved | 8.6 | 4,574 | rim → the lookout | 5.8 → 300 | 294 / 0 | 8.8 | 15.8 | 0 |
| 10 ways in (2 each: station west, town, east; motel; drive-in) | paved | 9 | 33 to 72 each, 518 in all | rim → a flat lot | 3.9 to 5.3 | under 1 | 3.5 | straight | whole |
| town, side streets 1 to 4 | paved | 7 | 680 each | straight across the town, 85 m apart | level, 1.9 to 6.5 | 0 | 0.2 | straight | 682 |
| town, west lane, east lane | paved | 7 | 255 each | straight, 48 m either side of the main street | 1.9 → 6.5 | 4 / 0 | 2.6 | straight | 257 |
| the tower way (own y) | paved | 11 | 1,300 | the solar tower's yard → its gate | -0.15, dead level | 0 | 0 | straight | 1,302 |
| JOIN out of the tower gate | paved | 8.4 | 125 | gate → swings into the rim road | level | 0 | 0.5 | 23 | |
| JOIN through the tower gate | paved | 11 | 62 | gate → across the rim road | level | 0 | 1.2 | straight | |
| JOIN before the tower gate | dirt | 11 | 119 | worn ground where trucks wait | level | 0 | 0.9 | 18 | |

- **Lanes:** not in the data. A road has a name, a kind (`paved` or `dirt`), one width `w`, points, and at most `y`, `wall`, `ditch`, `crosses`, `closed`. READ `network.js:4-5`
- **Rank or class:** not in the data on `main`. The only class is paved or dirt. Ranks 0 to 3 exist on today's branch only (see 6). READ
- **The mountain road in parts** (RUN): 988 m nearly level along the mesa's foot, then five legs of 836, 806, 732, 536 and 450 m at 8.5, 8.5, 8.5, 8.7 and 7.8 %. Five hairpins of 163 to 176 degrees, R 15.8 at the middle line (written as 16.5, `network.js:89`), 4.0 to 4.9 % through each.
- **Corners under R 100, whole map** (RUN): the mountain road's five hairpins; two hairpins on the dirt track to the dwellings (129 and 137 degrees, R 19.3 and 15.8); one 27 degree bend of R 79 on the main street; 25 degrees of R 65 to 96 at the dam road's end. Nothing else.

### 1b. Totals (RUN)
| | km |
|---|---|
| all 32 roads | 35.35 |
| paved / dirt | 28.79 / 6.56 |
| by tar width: 4.5 / 6 / 7 / 7.2 / 8 / 8.6 / 9 / 10 / 11 / 12 / 14 m | 0.66 / 1.51 / 8.57 / 2.66 / 1.61 / 4.57 / 12.86 / 0.26 / 2.18 / 0.13 / 0.35 |
| by today's draft rank (`loop/map_roads_by_rank_2026-12-24.md`): 0 entrance / 1 artery / 2 off the arteries / 3 far out / dirt | 0.73 / 14.52 / 10.89 / 2.65 / 6.56 |

**Radii, by share of road length** (RUN)
| radius | all 32 | without the rim road | without rim, town grid, ways in, rings |
|---|---|---|---|
| under 30 m | 1.2 % | 1.6 % | 1.3 % |
| 30 to 100 m | 1.7 % | 2.4 % | 1.6 % |
| 100 to 300 m | 4.1 % | 5.7 % | 6.8 % |
| 300 to 1,000 m | 12.7 % | 17.5 % | 20.8 % |
| 1,000 to 2,000 m | 30.1 % | 11.8 % | 14.1 % |
| 2,000 to 5,000 m | 19.2 % | 18.4 % | 21.9 % |
| over 5,000 m (straight) | 31.0 % | 42.7 % | 33.5 % |

- Smallest: 15.8 m (mountain road, track to the dwellings). Median by length: about 2,010 m.
- Longest true straights: the tower way 1,302 m; the narrow way 1,184 m; each town side street 682 m; the drive 352 m.
- The rim road is one 9.66 km bend of R about 1,536 that never tightens under 1,145 m.
- OWN: at 1 g sideways R 1,536 allows about 440 km/h, and R 15.8 about 45 km/h. So for a road car the ring is flat out all the way round, and the only braking on the map is the seven hairpins, the town, and the road ends.

**Grades, over 20 m, all roads** (RUN): median 0.35 %; 83.6 % of the length is under 2 %; 4.8 % is 2 to 5 %; 1.6 % is 5 to 8 %; 9.9 % is 8 to 10 % (nearly all the mountain road); none over 10 %; the worst is 8.8 %.
- Total climb on the map outside the mountain road: about 130 m over 30.8 km. OWN from the table.

### 1c. Junctions, dead ends, loops (RUN; clustering within 25 m; an end "touches" within half the other road's width + 3 m)
| kind | count | which |
|---|---|---|
| T on the rim road or the round place (76 to 90 degrees) | 16 | 10 ways in; up the river; to the solar farm, the narrow way, to the dam, the mountain road; the drive and down the river at the round place |
| Y (a slant) | 2 | main street into the rim at 40 degrees; the dwellings track at 15 degrees |
| four-way | 5 | the drive through the fountain's circle, twice; gate track across the rim road; gate track and up the river leaving the round place side by side; "to the nuclear plant" and a station's way in leaving the rim 14 m apart on the same side |
| end to end | 1 | down the river becomes the main street |
| town grid: four-way / T | 8 / 4 | main street and two lanes across four side streets |
| the tower gate | 1 compound | the tower way stops 30 m short of the rim; the three JOINS carry it over. The ground is not cut for them (READ `hub/roads_joins.js:2`) |

- 36 junctions in `network.js`, plus the tower gate. **Every junction is a plain butt joint at one height.** No slip lanes, no turn radii at the corners, no widening, no roundabout except the two rings by the hub. READ `network.js`, `tools/hub-land.cjs:358`
- **Dead ends** (an open end touching no road): 29.
  - 8 are real spurs with a place at the end: gate track (1,542 m beyond the rim), nuclear 1,608, solar farm 1,732, narrow way 2,646, dam 965, dwellings 661, mountain road 4,574, tower way 1,300. Together 15.0 km, **42 % of the network**. OWN sum
  - 10 are the ways in, ending on five flat lots (in by one, out by the other, across the lot).
  - 8 are the town side streets' ends, on the town's flat. 2 are "behind the stands", which no road reaches: the gate track stops about 400 m short of it. 1 is the hub's gate.
- **Loops:** 13 independent loops in `network.js` (17 with the joins). OWN count from the RUN graph: the rim ring 1, three sectors between the hub's spokes 3, the fountain circle 2, the round place 1, the town grid 6.
- **Laps a driver can make** (OWN, from RUN lengths): the rim ring 9.66 km; hub, up the river, rim, gate track, hub about 3.4 km; hub, down the river, town, rim, up the river, hub about 7.5 km; hub, gate track, rim, town, down the river, hub about 8.0 km; blocks in the town of 85 by 48 m.
- Two connected parts: everything, and "behind the stands" alone.

### 1d. Other lines in the same file (RUN + READ `network.js`)
- **River:** 11,946 m, level 21 → -8.5 m; half width 7.4 to 19.3 m; bed 0.7 to 2.4 m deep; valley 12 to 134 m a side.
- **Bridges:** 6, found where a road crosses the river: the drive 88 m (deck 2.13); main street 66 m (2.70); rim road 62 m (2.55) and 41 m (5.84); to the dam 88 m (17.34); the tower way 45 m (-0.15). Deck = water + 4.2 m (6.4 m far downstream), `network.js:145-146`.
- **Ditches:** 6, only beside the two river roads, one side each: 409 to 719 m long, 5 m across the top, falling 0.22 %.
- **Flats:** town 760 x 460 m (sloping 1.8 %), three stations 110 x 60, motel 150 x 80, drive-in 180 x 130, lookout 148 x 66 at 300 m.
- **Beside the roads, counted on 12-23's land** (READ `handback/p-d778-core-P_2026-12-23.md`): 735 lamps, 6.5 km of rail, 6.6 km of wall.

---

## 2. How the lines were made (READ `outside/network.js` unless said)
- **Written by hand as a few points or as sums, then rounded.** No road on `main` was searched over the ground by a cost.
  - Spokes: 4 to 11 hand points through `curve()`, a Catmull-Rom spline through every point, sampled every 10 to 12 m (`:21-26`, `:132-137`).
  - River roads: the river's own line pushed 49 to 75 m to its far side, then `smoothRoad` = the spline, re-spaced at 6 m, corners eased by 2 to 6 rounds of neighbour averaging (`:77-84`, `:128-129`).
  - Rim road: a circle of R 1,536 with a 9 m sine wobble (`:73`).
  - Town: straight lines on a grid (`:115-116`). Ways in: straight, 2 points (`:112-113`).
  - Mountain road: six straight legs given as numbers in the mesa's own frame, each with a start and end height, joined by half circles of R 16.5; a small sine wander on the legs; heights averaged over 20 m each way (`:89-100`).
- The mountain road's legs were **placed by a script that put each leg where the rock was nearest** (`o-d767-out/legs.mjs`, named in `handback/p-d767-net-O_2026-12-23.md`: 24 m off the rock on average, 100 m at worst). READ the hand-back; the script itself I did not find.
- A cost search was written once as a probe (`loop/drive_and_dam_concept_2026-12-23/touge.mjs`: least rock reshaped to climb at 9 %). Its own note says where a road can climb: "nowhere". It made no road. READ
- **Curve type:** splines and circular arcs made of short straight pieces. **No easing spirals** (clothoids): a straight leg meets a R 16.5 arc directly. Only neighbour averaging softens it.
- **Banking:** none. No field for it; the baked bed is level across (RUN: edge to edge crossfall median 0.01 %, 99th percentile 0.3 %). No camber or crown either.
- **Design speed:** none anywhere. Searched `network.js`, `roadside/*.js`, `landdraw.js` for bank, camber, design speed: nothing.
- **Vertical profile:** five roads carry their own heights. The other 27 take the ground's, smoothed and clamped to 8.5 % (see 4). No designed crest or sag curves.
- The only speed-linked sizes are from yesterday's dressing plan (`loop/buildplan_road_dressing_2026-12-23.md:31`): lanes of 2.75 m at 30 to 50 km/h and 3.0 m at 40 to 60 km/h were read, then the mountain road was made 8.6 m "for wide cars".

---

## 3. The cross-section as built

| part | what it is | size | where | mesh or ground |
|---|---|---|---|---|
| tar | one strip, 7 points across, rows 2.5 m apart, laid on the land | `w`: 4.5 to 14 m | every road | mesh (`outside/landdraw.js:91`, `:105-139`) |
| the strip past the tar | 2.2 m more each side, see-through: spilled stones and sand in the shader | 2.2 m | every road | mesh, mostly invisible (`landdraw.js:91`) |
| lanes | none in data | | | |
| centre and edge lines | **none drawn on `main`**. `dressOf` works out "no line / broken / double" for each row, but the surface has no paint | | | READ `roadside/place.js:12`, `hub/roads_surface.js` |
| shoulder | no surface of its own. The land is level for 1 m + 1.41 x the tile's step past the tar: 4.5 m on 2.5 m tiles, 8.1 m on 5 m tiles, 15 m on 10 m tiles | by tile | plain roads | ground only (`tools/hub-land.cjs:358`) |
| verge, mountain road | level for 1.6 m + 1.41 x step past the tar: 3.4 or 5.1 m | | mountain road | ground only (`hub-land.cjs:211`, `:214`) |
| crossfall, banking | none | 0 | | RUN |
| kerb | pale stone, 0.40 wide, 0.14 high | | the drive and its two rings only | mesh (`roadside/kerb.js:12`) |
| gutter | concrete dish 0.5 m wide, lip 0.10, a grate every 60 m, laid ON the ground | | mountain road, rock side, where it falls 1 % or more | mesh (`roadside/gutter.js:10`) |
| ditch | 3 m flat bottom, sides 0.7 up to 1 across, its middle 7.5 m from the tar's edge | 5 m top | the two river roads, one side | **in the height field** (`network.js:149-157`, `hub-land.cjs:364`) |
| rail | steel beam on posts, face 0.5 m from the tar | | where the land falls over 2 m within 12 m; 20 m before a bridge | mesh (`roadside/place.js:14-15`) |
| wall above | stone, 1.7 m from the tar, to 4 m tall; netting on the rock above the tallest | | land rises over 0.4 m within 8 m (mountain road) or over 1.5 m within 4 m (other paved) | mesh (`place.js:16`, `roadside/wall.js`) |
| wall below | stone, 2.2 m out, holds the bed | | bed drops over 1.5 m within 3 m | mesh |
| lamps | 7.6 m high, 2.5 m arm, 1.45 m from the tar, every 36 m, one side | | every paved road | mesh (`place.js:17`) |
| markers, boards, signs | 0.62 m and 1.3 m from the tar | | edges, hairpins, junctions | mesh |
| bridge | slab on piers, or arches under the drive; parapet where a rail would stand | | 6 | mesh (`roadside/bridge.js`); the land under it is left alone |
| tunnel | a shape exists | | placed nowhere | `roadside/tunnel.js:1` |

- On a road without its own heights **the tar is the land's own surface**: the drawn road reads `land.at` and is only lifted toward the eye (4 cm close, about 1 m at 2 km) so it does not flicker. READ `landdraw.js:121`, `:155`. So there is no step at the tar's edge, and no thickness.
- OWN: nothing here is a driving surface yet. It is a picture in the preview; no collision, grip or surface name exists for any of it.

---

## 4. How the ground is shaped at a road today (READ `tools/hub-land.cjs`, line numbers at 271ebac)

**Order of the cut** (`G`, `:373`): the bare rock and the areas' ground, then the river's valley, the flats, the plain roads (`withRoads`), the mountain road's wall (`onWall`), the ditches, the river's bed.

### 4a. The road's own height (`:334-347`)
- Roads with `y` keep it (the drive, two rings, mountain road, tower way). They are laid first, then the rim road, then the rest.
- Every other road: a point every 6 m takes the ground's height (valley and flats in, no roads). It is **pinned** on a bridge to the deck, on a road laid before it to that road's height (within half its width + 8 m), on a flat or the substation yard to that level + 0.15. Open ends stay on the ground.
- Then 6 rounds of a moving average over 9 points each way (54 m; 3 points for a road under 5 m wide), then the grade is clamped to **8.5 %** by 60 passes forward and back. Over 9 % it prints a warning.
- Beside the river the road is held at least 1.2 m over the water (`:342`).
- This profile is used for the cut and then thrown away (see 5).

### 4b. A plain road: `withRoads` (`:354-360`), 31 of the 32 roads
- For each road only its **nearest piece** counts. The ground under it is the road less `SINK` 0.15 m.
- **Level shelf:** out to half the width + `SHOULDER` 1 m + 1.41 x the tile's step there.
- **Blend:** from the shelf's edge the ground goes back to its own height by a smoothstep over `min(34, 5 + 1.6 x height difference)` metres. So 5 m wide where the land already agrees, 1.6 m of run per metre of difference, never more than 34 m.
- OWN: that is about 1 up to 1.6 across on average (32 degrees) and about 43 degrees at its steepest point. **It is the same for a cut and for a fill.** There is no cut slope, no fill slope, no bench, no rounding rule by soil or rock.
- **Two roads close together:** each counts by `k x k / (0.4 + d x d)`, so a crossing gets one height (`:358`). Two legs of the same road are never mixed.
- **Under a bridge** the road's pieces are left out, so the valley stays (`:351-352`). The tar eases up to the deck over 20 m in the drawing (`landdraw.js:91`).
- **By the river or a ditch:** `bankAt` (`:368-372`) stops them cutting the shelf off sheer. From 0.4 m or more past the tar the ground may fall no faster than 1 up to 1 across toward the river (`STEEP`), 0.7 toward a ditch (`EASY`).
- Tiles: "a road alone asks nothing: its bed widens" (`:392-393`). So a plain road does not get finer ground; it gets a wider shelf on coarser ground.

**What it looks like, measured on the baked land** (RUN; ground minus the road's middle, both sides, every 10 m, bridges and junctions left out; 4,806 half sections of plain roads)

| metres out from the tar's edge | 0 | 2 | 4 | 6 | 8 | 12 | 16 | 24 | 34 | 50 |
|---|---|---|---|---|---|---|---|---|---|---|
| plain roads, median difference m | 0.00 | 0.00 | 0.00 | 0.02 | 0.09 | 0.27 | 0.35 | 0.49 | 0.61 | 0.78 |
| plain roads, 90th percentile | 0.00 | 0.00 | 0.02 | 0.17 | 0.54 | 0.95 | 1.28 | 1.82 | 2.50 | 4.39 |
| plain roads, 99th percentile | 0.01 | 0.03 | 0.44 | 1.30 | 1.64 | 2.56 | 3.59 | 6.64 | 11.7 | 23.8 |
| river roads, 90th percentile | 0.00 | 0.01 | 0.39 | 1.21 | 1.39 | 1.04 | 1.22 | 1.51 | 1.85 | 2.82 |
| mountain road, median | 0.00 | 0.00 | 0.13 | 1.80 | 5.50 | 9.98 | 14.8 | 24.7 | 30.3 | 41.0 |
| mountain road, 90th percentile | 0.00 | 0.01 | 1.68 | 5.83 | 9.71 | 19.9 | 30.9 | 54.8 | 81.8 | 100.0 |

- **A plain road:** dead level for about 4 m past the tar, then within a hand's breadth of the desert. Half of all sections differ from the road by under 10 cm at 8 m out. It lies on the plain like a line painted on a table.
- Steepest slope found beside a plain road within 8 m: 0.8 up to 1 across (river banks).
- Metres of road middle by the tile under it: 19.6 km on 2.5 m tiles, 11.7 km on 5 m, 2.6 km on 10 m, 1.5 km on 1.25 m. So the shelf past the tar is 4.5 m on a little over half the network and 8 to 15 m on the rest. RUN

### 4c. The mountain road: `wallRoad` and `onWall` (`:206-239`, `:417`)
- Its bed: half the width + `VERGE` 1.6 m + 1.41 x step, at the road less 0.15 m, following the grade.
- Beyond the bed every piece gives a **highest** allowed ground `U = y + 3.2 x q` and a **lowest** `L = y - 3.2 x q` (q = metres beyond the bed; `CLIMB` 3.2 = **72.6 degrees**, rounded over 0.2 m above and 1.5 m below). The rock is held between them, out to 215 m.
- Where two legs disagree **the lower one wins**: no ground is ever over a road.
- Where rock is added under the road it is given beds 34 m thick and flutes, so it is not a smooth cone; where rock is cut the face is roughened (`:229-237`).
- It is cut once coarse **before** the rain, so gullies form on the new rock; the rain may not cut within 4 m of the bed (`:238-239`). Blades of rock under about 20 m across between legs are taken off and the rest smoothed twice (`:263-272`).
- Tiles under it are 2.5 m, and 1.25 m where two legs are too close for 2.5 (4 tiles) (`:394-396`).
- RUN: the legs lie 33.4 m apart at the nearest; 25 % of its length has another leg within 40 m, 65 % within 60 m. The steepest face any pair of legs asks for is 2.54 up to 1 across (69 degrees): 94 m of height in 45.6 m of plan.
- RUN (table above): past the bed the ground stands or falls a median 10 m at 12 m out and 25 m at 24 m out. The slopes measured are 2.4 to 3.2 up to 1 across on both sides.
- READ `handback/p-d767-net-O_2026-12-23.md`: up to 100 m of **made** rock stands under this road. Its builder named that the weakest point.

### 4d. Yesterday's recipe (`research/land_shaped_for_roads_2026-12-23.md`, section 5): built, partly, or not
| step of the recipe | state on `main` |
|---|---|
| 1. network file first, lines tested | **built**: `outside/network.js`, `app/test/hub-network.test.js` |
| 2. the clamp once before the rain | **built**, mountain road only |
| 3. areas' ground and pads | built |
| 4. river: valley, then bed; lower only | built, but the valley also raises low ground to 0.6 m over the water (`:325`) |
| 5. roads all together by highest / lowest allowed ground | **partly**: only the road with `wall: true`. The other 31 use the older blend. One slope (3.2) for up and down; no 1-in-soil or 0.67 loose-fill slope |
| 5. the list where a leg has no footing (walls, half-viaducts) | **not built**: the lower road simply wins, nothing is written out |
| 5. reach by height error over slope | not built: fixed 215 m for the wall, 34 m cap for the blend |
| 6. roughness on new faces, ledges, clamp again | built (34 m beds, not 20 to 25) |
| 7. under bridges leave the road out | built |
| 8. beds 0.1 to 0.2 m under the road | built (0.15). "With the road's own banking": there is no banking |
| 9. tiles split from the final ground | **partly**: the split still reads the bare rock (`:407`); a list (`NEEDS`, `:396`) forces finer tiles at the mountain road, ditches, river and bridge ends. Plain roads ask nothing |
| 9. sky shade from the final ground | built (`:427`) |
| ditch as a strip mesh on a shelf | not built: ditches are 5 m wide in the height field. The mountain gutter is a mesh |
| tests a to i | `app/test/hub-ground.test.js` has 9 rows: ground never over a road or more than 0.3 m under its edge; no road over 9 %; river in a valley; nothing filled under a bridge; every ditch a ditch; flats flat; no saw of teeth; the dam; one copy of every road. The shuffle test (h) and "200 m away nothing changed" (e) I did not find as rows; C's hand-back says 400 m was checked once by script |

---

## 5. What is kept after the land is built
- **`land.bin`** (READ `outside/land.js:34-51`): 268 square tiles of 128 x 128 quads at 20, 10, 5, 2.5 or 1.25 m (RUN: 3, 56, 102, 103, 4). A height per point in steps of 1 cm; two bytes of "cover" per point where used (how pale, how moist); a 20 m grid of open sky. **Nothing about roads**: no road id, no distance, no mask, no material.
- **The lines** live in `outside/network.js`, plain data, loadable by Node with no GPU (RUN: my script did so): for each road the name, kind, width, dense points 4 to 12 m apart, and the flags. Heights only for 5 roads.
- **The heights of the other 27 roads are not stored.** The land tool works them out (`laid`, `hub-land.cjs:334-347`) and drops them. Afterwards `roadBed` (`outside/landdraw.js:105`) reads them back off the land. It is called "the one place that says how high a road is drawn".
- **`roadside/lay.js` `layLine`** gives a station every 2 to 3 m along any road: x, y, z, direction, both edge heights, grade, bend, how far to other tar, how far the land falls or rises within 8, 12, 20 m, its bridge. Its header says it is pure "so node can check them and an export can use them". It loads through `landdraw.js`, which imports the GPU library file; the tests run it in Node.
- **Rank:** not on `main`. On today's branch it is a table by road name, `roadside/ring/ranks.js`.
- **Can a later tool ask "how far is this ground point from the nearest road, and which road"?** Yes, by working it out: the lines and widths are all there, and two finders already do it (`nearRoads` in the land tool, `:353`; `tarOf` / `offTar` in `lay.js:59-71`). It is not stored anywhere, so an export would compute it. OWN
- Gaps for such a tool: the 3 JOINS are in another file (`hub/roads_joins.js`); the areas' own roads (the airfield's, the solar farm's, the tower's yard) are not in the network at all and call the road surface themselves (`areas/base/ground.js:168`, `areas/solarfarm/ground.js:25`, `areas/solartower/ground.js:18`). READ

---

## 6. What today's lap (L405, roads by rank) is changing
- **What:** every paved road gets a rank 0 to 3 that says how clean its tar is; sand and dust grow with distance from an artery, no hard line between ranks; the arteries get dark tar and **painted lines**. READ `loop/map_roads_by_rank_2026-12-24.md`, `loop/packet_l405_roads_2026-12-24.md`
- **Where:** branch `p-l405-roads` at fceacff: `roadside/ring/ranks.js` (new), `hub/roads_surface.js`, `outside/desert.js`, `roadside/place.js`, plus the drive's "kept" look merged from `b-l405-ring`. 13 files, 235 lines in. READ `git diff --stat`
- **It is surface only.** No line moves, no width, no ground. `land.bin` is not touched by it.
- **Landed?** No. `main` 271ebac holds the new land, the night and the sky only (READ `handback/p-l405-landing-R_2026-12-24.md`: "the roads" are named under what stayed out). No hand-back `p-l405-roads-P` exists yet. `loop/note_l405_his_look_2026-12-24.md` row "The roads by rank": "no, until he has said".
- So on `main` today every road wears one worn look with holes and no paint.

---

## 7. His words, in order
Verbatim as filed. Where a file gives only part, I give that part.

| when | his words | filed in |
|---|---|---|
| 12-14 01:10 | "and even like, IMAGINE, if you build like the geometry of tracks, with the builder, just for show to see out the window, like there will be a massive sprawling track around the world in the environment. they wont actually be drivable one, or maybe..... as an easteregg, there will be a real track, and IT WILL BE AROUND THE HUB IMAGINE!!!! So first, maybe you build a real track with the builder yourself, and then add it into the environment of the hub to look cool, like a solarpunk-brutalism racing city" | `briefs/t180_home_launcher.md:619` |
| 12-14 01:19 | "also, i wonder if there could be a way, to drive up to the HUB IN THE MAP IMAGINE WE MAKE THE INTERIOR OF THE HUB UNDERNEATH A CAR PARK PEOPLE CAN JOIN AND CHILL TO TAKE PICS IN GAME LIKE A CAR MEET UNDERNEATH, AND IT CONNECTS TO THE SPIRAL DRIVE WAY UP TO THE ROOF EVEN LIKE, IT WOULD BE AN EXTENDED PART OF THE PITS EXTERNAL TO THE TRACK WHERE YOU CAN EXPLORE THE BUILDING, IT WILL BE EXPANSIVE BUT NOT THAT MASSIVE, YOU GET WHAT I MEAN RIGHT?" | `briefs/t180_home_launcher.md:629` |
| 12-14 03:41 | "wait the track was horrible, like actually horrible. I think i will design the track, you make the world first, then we port the environment into an experimental test version of builder to let me see the environment in the preview to build the track within. You get what I mean? This could be the start of the environmental creation, in the track builder you can make the environment now. We can at least semi start that." | `briefs/t180_home_launcher.md:677` |
| 12-14 04:13 | "nice, i just wonder, cant you make the designs of the buildings and windows look more solarpunk and realistic? I know they are early models, but I want to get the surrounding world right before we make the experimental track builder where the environment is also a world. And then i can build the track, the center point should be the HUB, then maybe within like 1-2square kms around the hub, is densely packed environmental set pieces/buildings, for me to have fun building a track around. But see, the real thing we have to get right, is the scaling of the environment and the props relative to the size and speed of the track. One of the main problems in the community right now for hand made tracks, even the rlly good ones, the environment is way too big and it takes away from the actual speed cars are going, example, grass being way too big, trees being wayy to massive, the props need to have awareness of how it would look going by it at over 400-900kmh." | `briefs/t180_home_launcher.md:684` |
| 12-22 13:07 | "the world map looked too condensed together" | `loop/packet_d760_roads_2026-12-22.md:9` |
| 12-22 13:15 | "thats my job when the time comes placing the tracks" | same |
| 12-23 02:02 | "not just the mist, but i want like, some how, fountains of water, around the exterior, and a grand fountain driveway leading up to the hub that can be left open for me to connect my track around eventually where it enters the pit lanes and side service roads of the track, coming from the hub, can also start and lead to a road, i like the idea of a normal road network around the map, player can choose to explore that instead of going on the real track eventually, it can be pretty open ended since i have to build the track still, but you get what I mean right? fleshing out the outside environment of the hub just a little with more greenery and solarpunk brutalist decor, research rich people properties and long driveways with mega ultra super cool water fountains, the fountain should be a set piece dedicated to the love of racing and T-180s. perhaps we create different versions to choose with artifact. you get what im putting down" | `librarian/2026-12-23.laptop.md:71` |
| 12-23 02:1x | "something interesting, i think looking at the clips i have of the hub, the canyons do look good, but i think the scaling is a bit off, they need to be a little bigger, i noticed it looking at how small the dam looks. It shouldnt need to be a whole refactor, just a tweak to the values that generate the canyons, and then a redesign for some of the set pieces that rely on the canyon geometry such as the dam, also the solar pannels infront of the dam dont make sense since its tucked in between two canyon walls, there should be like, a power station there instead, like the hoover dam." | `librarian/2026-12-23.laptop.md:73` |
| 12-23 02:15 | "they might need a whole refactor now that i think about it, since messing with the height messing with the proportions of the rest of the shape of the canyon" | `:74` |
| 12-23 02:41 | "i like a little river to round around the hub from the dam? when the regular road network is fleshed out, maybe add like a little town with mainstreet, then some houses off somewhere in the map, the can be a brridge over the river that flows around close to the hub from the dam" | `:78` |
| 12-23 02:43 | "yes the river and map should make sense with a subtle slope to make the river work" | `:79` |
| 12-23 02:54 | "the towns and houses should be one section big together, there can be miscelanious landmarks throughout the normal road network, gas stations, like two or three, with their own unique designs and layouts, not to walk in, just drive around, dont need to make interiors for those. Perhaps like a motel, with parking space, just focal points where people can meet up to take pics. ideas like that. Could be a road that some how goes up the canyons and there is a nice looking suface park with a parking lots that is a dead end somewhere, but it would mean a road network would have to fit and mesh into the geometry of the canyon in an area, like a japanese togue hairpins. There should be street lights throughout the roadnetworks, ditches, and even a more complex network of intelligent powerlines that transport the electricty where it needs to go." | `:81` |
| 12-23 02:55 | "also the drivway should end right after the bridge crosses the river, that is where the regular road network could star" | `:82` |
| 12-23 03:14 | "i dont know if it makes sense the river going into the base: [Image #4] also something else i dont like the driveup but have a reference pic for you to try something else: [Image #5]". The pictures' names: "look for the dark blue line for an idea about how the river should work" and "look for the red line for the idea it shouldnt be against the wall like yours but besides the wall" | `:88` |
| 12-23 03:2x | "i had this idea, before you lay the roads, you need to landscape into the world mesh to prepare for the roads, then you put the roads on top of the predetermined network made by the landscaping to make it easier for the roads to work, u know what i mean right?" | `:90`; `loop/map_ring_drive_and_dam_2026-12-23-L.md:134` |
| 12-23 05:16 | "was the bridge and driveway monument, and the rest of our designs in? like the road network, the river, etc" | `librarian/2026-12-23.laptop.md:111` |
| 12-23 05:27 | "like say all duplicates for solar panels, all the same duped peace, same for street lights, anything that would be the same object" | `:117` |
| 12-23 06:1x | "but also, did you fix where all of that same phenomenon could occur with the road glitch?" | `:125` |
| 12-23 07:07, 07:10 | "do it right for next maps and all parking spaces"; "but remember, there are multiple parking lots on desert too" | `loop/map_ring_drive_and_dam_2026-12-23-L.md:97`; `librarian/2026-12-23.laptop.md:135` |
| 12-23 07:21 | "also braindead i just realized looking at the fountain monument, the road goes right into the center pool fountain lol" | `librarian/2026-12-23.laptop.md:138` |
| 12-23 07:24 | "also the roads around the hub artifact looks nice, i like the hairpins roads looks more natural, however one thing that doesnt is the top, the peak of the canyons from the picks looks too like, it just all stops and becomes straight unnaturally like it hit a limit, you know?" | `:139` |
| 12-23 07:33 | (a marked picture, its name:) "put the water where the red is so the road can go straight through then make the yellow lines the same level as the straight so if you drive in the circle you can get back onto the straight" | `:141` |
| 12-23 07:34 | "just look at it bro, the road is glitched out the way it shows in the pic, needs a solid redesign" | `:142` |
| 12-23 12:31 | "the dam could be bigger sicne we planned on making the top of the canyon bigger right? or we did already idk. i think there was more but idk double look" | `loop/map_ring_drive_and_dam_2026-12-23-L.md:160` |
| 12-23 23:02 | "land pictures look good, all look good even lake and stars" | `loop/note_l405_his_look_2026-12-24.md:8` |
| 12-24 01:19 | "cars drive through the hub when its a real map in assetto" | `loop/note_l405_his_look_2026-12-24.md:6` |
| 12-24 02:31, 02:33 | of the drive: "it looks unmaintained or dirty"; "i guess it should look as clean as the concept in the artifact" | `librarian/2026-12-24.laptop.md:40-41` |
| 12-24 02:39 | "the roads further away from the hub can have more dirt on the roads sorta like a real desert road, but its like, further from the main artieries u know" | `librarian/2026-12-24.laptop.md:42` |
| 12-24, tonight | "damnit, looking at the structure of the roads is decent, but i think, we should redo the landscaping for the roads, look uup real research and techniques for how people terraform for roads in real life, and how to make road network realistic in a way that would be fun for driving regular cars on it, bc thats the idea, in assetto u can spawn in regular cars too, which can even be taken on the t-180 track, but will be slow, the real world is where real cars will be better, and can even drive t-180s there too a big mix of all cars. I think it will be worth it, very worth it to do the roads around the map right" | given to me in this job's brief; I did not find it in a file |

In `briefs/t180_home_launcher.md` I found no line of his on ditches, the river, the town, gas stations, street lights or power lines. Those are in the librarian's day file above. READ (searched)

---

## 8. Pictures of the roads, and what I could not find or check

**Pictures** (I opened four)
- `handback/p-d780-edges-A_2026-12-23_evidence/2_day_turnair.jpg`: a hairpin from the air on 12-23's land. The road and a strip of sand sit on a flat-topped block with sheer rock on every side, like a table. Rails on both edges. The cliff starts about a lane's width past the rail.
- `p-l405-out/roads/ready/4_mountain_road_before.jpg` (in the work's scratch folder on L, not in a repo): a mountain hairpin at driver height. Tar, a low concrete gutter, a stone wall about 1 m high with level sand behind it, then cliff. A lamp post stands on the rock above.
- `.../ready/1_rim_road_before.jpg`: the rim road as on `main`: patched tar with gravel holes, no paint, sand level with the tar on both sides out to the cliff's foot, lamps and one marker post. No shoulder line, no ditch, no bank.
- `.../ready/8_rim_junction.jpg`: today's branch: clean dark tar, white edge lines, a broken white centre line, a square butt junction, flat sand all round.
- More, not opened: `handback/p-d780-join-P_..._evidence/` (5), `p-d780-bridges-P_..._evidence/` (7), `p-d786-together-P_..._evidence/` (13), `p-d786-teeth-C_..._evidence/` (6); the rest of `p-l405-out/roads/ready` (24 before, after and night); `loop/drive_and_dam_concept_2026-12-23/road_*.jpg` (4, the concept). The network maps `o-d767-out/map_near.png` and `map_all.png` named in O's hand-back: not found on this machine.

**Not found, or not checked**
- A stored vertical profile for 27 roads: there is none. My grades for them are read off the baked land's triangles, which adds a little noise.
- Lane counts, design speed, banking, sight distance, any rule for junction corners: not in the code.
- The script that placed the mountain road's legs (`legs.mjs`): named in a hand-back, not found.
- My junction and loop counts come from my own clustering (25 m). The pairs I flag as odd (two roads leaving the rim 14 m apart; gate track and up the river leaving the round place together) I did not look at in a picture.
- The areas' inner roads and the airfield's runway: outside the network, not measured.
- Lamps, rail and wall totals are from 12-23's hand-back, not counted again on today's land.
- `hub/roads.js`, `roads_shape.js` (the hub's own ramp and spiral), `roadside/ring/`, `outside/riverwater.js`, `lake_shore.js`, `landskin.js`, `tools/hub-lake.cjs`: not read in full; they do not shape the ground at a road.
- I did not run the app, the tests or the land tool. Nothing here says how any of it drives.
- Whether tonight's words are filed yet: not checked beyond the files named.

## The two or three things that look least like a real road (OWN)
1. **No earthwork shape at all on 31 roads.** No crown, no shoulder break, no side ditch, no fill bank with a toe, no cut with a back slope. The road is the desert, flattened for 4 to 15 m and smoothed back. The shelf's width is set by the ground's tile size, not by the road.
2. **One slope for everything on the mountain road, and it is a cliff:** 72.6 degrees above and below, with up to 100 m of added rock under the road. Real fill lies near 34 degrees; real cuts are benched. The road sits on a table, not on a hillside (the 12-23 air picture shows it).
3. **The line has no driving in it.** Straights meet arcs with no easing, nothing is banked, 80 % is straighter than R 1,000, the ring never tightens, every junction is a square butt joint, and 42 % of the length is dead-end spur. Between a 440 km/h ring and 45 km/h hairpins there is almost nothing: 4 % of the length is between R 100 and R 300.
