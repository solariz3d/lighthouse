# Shaping a height field for roads, a river and ditches before the roads are laid, above all a hairpin road on a canyon wall: figures, methods, a recipe with numbers and tests (2026-12-23)

Marks: READ = page or paper opened, the passage seen. SUMMARY = search result only. OWN = my reasoning or arithmetic, or our own code read; nothing was built or run on the land.
Papers are cited by title and DOI, because their file addresses hold people's names; I read the free copies.
It builds on `loop/map_ring_drive_and_dam_2026-12-23-L.md` and packets D767 ground and net.

## The short of it
1. **Between two legs the ground must climb the gap in height over what is left of the plan distance.** If that is steeper than about 3 up to 1 across, no blending helps: move the legs apart, or stand a wall. (OWN)
2. **Do not blend toward the nearest leg. Give every road sample a highest and a lowest allowed ground around it, and clamp the rock between the two.** (OWN; `drive6.py:400-403` already does this for the picture)
3. **The legs must open like a V from each turn.** The gap is about 4 m at the turn and about 79 m at a 480 m leg's far end. (OWN)
4. **The river's strict fall cannot be tested point by point on the stored land:** 0.04 % is 1 mm per 2.5 m, and the file stores steps of 7.5 mm. (OWN)

## What our own code does, read today (OWN)
`C:/consonance-scratch/e-d765-base/tools/hub-land.cjs`
- `withRoads` keeps **one nearest point per road**. Two legs of the SAME road are never averaged: each makes its own shelf, and the whole gap falls as one jump at the midline, one grid step wide. The melting happens between two DIFFERENT roads. Halfway between legs 30 m apart (road 10 m wide) the ground is still 88 % the nearer leg's height.
- Roads are worked out at each tile's own points, not on the 5 m cells. So the 5 m grid does not limit a road; **the tile step does**.
- `split` decides fineness from `sample`, the rock WITHOUT areas and roads. A new cut never asks for finer tiles. Only `FINE` (five areas) gives 2.5 m.
- The open-sky shade uses `base`, also without roads. With up to 131 m of rock moved, the shade on the new wall will be wrong unless it reads the final land.
- A fine tile's edge is bent to the coarser neighbour. A road crossing such an edge gets the coarse shape there.

## 1. How real roads sit on a wall

| thing | figure | source |
|---|---|---|
| Cut in most rock | 1/4:1 to 1/2:1 across:up (76 to 63 degrees) | READ [A], READ [C] |
| Cut in fractured rock | 1/2:1 to 1:1 | READ [B] closely fractured |
| Cut in most soils | 3/4:1 to 1:1 | READ [A] |
| Fill | 1 1/2:1 or flatter (34 degrees); hard angular rock steeper, 1.2:1 to 1 1/3:1 | READ [A], [C] |
| Reinforced fill | 1:1 | READ [A] |
| Ground over about 60 % (31 degrees) | full bench: the whole road cut into the hill, no fill | READ [A]; [C] says 50 to 55 % |
| Side-cast fill over 75 % ground | will not stay | READ [C] |
| Bench in a tall cut | past 5 m of single slope; width a third of the cut above it | READ [B] |
| Hairpin radius | 14 m at the inner curve; or 13 m at the centre line as the absolute least | READ [D]; READ [B] |
| Width at the hairpin | 11.5 m two-lane, 9.0 m one-lane main road; 8 m on a small road | READ [D]; READ [B] |
| Grade in the hairpin | 2.5 % at most; or 4 %, up to 6 % on the smallest roads | READ [D]; READ [B] |
| Banking in the hairpin | 10 % | READ [D] |
| Between two hairpins | 60 m at least | READ [D] |
| Grade on the legs | steep ground: 6 to 7 % normal, 7 to 8 % limit, by altitude | READ [D] |
| Climb over any 2 km | 120 m at most on steep ground | READ [D] |

Ours climbs 298 m in 3,975 m, about 150 m in 2 km: steeper than that rule, fine for a game, but it is a hard road. (OWN)

**Walls, usual greatest heights** (READ [E]): earth held by strips 10 m (33 ft); soil nails 10.7 m; concrete cantilever 10.7 m; concrete with ribs 15 m; walls tied back into rock 15 m or more, in cuts only; stacked rock 5 m in a cut, 2.4 m in fill; gabions 6 m (READ [B]). The strip kind needs a base about 70 % of its height, so it wants room behind it.
**So a 79 m gap is never one wall.** It is rock with a low wall at the foot or the edge. (OWN)

**Half-viaduct:** only part of the road's width stands on the structure, the rest on the hill (READ https://en.wikipedia.org/wiki/Half_viaduct). One failed mountain pass was repaired with a half-width beam bridge (SUMMARY, structurae.net). I found no manual with a slope limit for when to use one.
**Tunnels:** as straight as possible, radius 200 m, 100 m only in exceptional cases; at most 4 % grade when longer than 300 m (READ [D]). A hairpin inside a tunnel is therefore off the books. Portal cover: not found.

**Hairpins are the hard spot, not the legs** (READ [F]). The two ends of the turn are 2R apart across the slope. If the ground rises more over 2R than the road climbs round the half circle, the upper end is cut in and the lower end stands on fill; the usual mistake is to forget this.
- Ours: R 15.5, ground at 50 degrees (1.2 up per 1 across): 37 m of ground against 3.8 m of road, so about 17 m of cut and 17 m of fill at each turn. (OWN)
- Turns belong on the flattest spots: a ledge, a gully head, a corner. The manual says stable ground, and to avoid many hairpins on one face, or to stagger the stacks sideways (READ [B]).
- Water from a stack is a major hazard: a lined drain round the outside of each bend, or a culvert under it into the inside drain below (READ [B]).

## 2. How games and tools shape the ground
- **Procedural Generation of Roads** (READ, doi 10.1111/j.1467-8659.2009.01612.x): inside the road's half width the ground takes the road's height; from there to a second width it runs along a profile into the terrain. The terrain mesh is refined near the road first. Line far below ground becomes tunnel, far above becomes bridge. Nothing in it treats two stacked legs.
- **Real-time Rendering and Editing of Vector-based Terrains** (READ, doi 10.1111/j.1467-8659.2008.01128.x): height = b x wanted + (1 - b) x old. Where curves overlap, the largest b wins; roads get one height at a crossing. Two lessons for us:
  - Drawn at exactly the road's width, the edge triangles go bad. The strip needs **2 x root 2 x the grid step** more width.
  - A feature narrower than **two grid steps** is left out of the ground altogether.
- **Terrain Modeling from Feature Primitives** (READ, free copy, 2015): a "replace" operator, not symmetric: the later feature wins. So order is priority. Its winding road needed extra hand-placed discs beside it to look natural.
- **Feature based terrain generation using diffusion equation** (READ, hal-01381590): heights on curves are held fixed, slopes each side are given, the rest is solved by averaging neighbours on coarse-to-fine grids. Crossing heights are averaged; clashing slopes are left empty and filled by diffusion. Between two legs plain averaging gives a smooth ramp and no rock. (last sentence OWN)
- **BeamNG road tool** (READ https://documentation.beamng.com/world_editor/tools/road_architect/terraforming): all roads must be shaped together, or neighbours float or are buried. Where roads overlap in plan, **the ground follows the lowest road**; the upper one gets a bridge. Known fault: bumps on banked and bent roads, thought to come from about 1 m ground resolution. Ours is 2.5 m.
- **Unreal splines** (READ https://dev.epicgames.com/documentation/en-us/unreal-engine/landscape-splines-in-unreal-engine): half width plus a cosine falloff each side, left and right set apart; raise only for embankments, lower only for rivers and ditches.
- **Vertical faces:** a height field has one height per point, so the steepest face is the gap over one step. A user of another engine was told to use a separate mesh for retaining walls (SUMMARY, Unigine forum; it wants a login).
- No published method found for legs stacked on a steep face in a height field. The recipe in 5 is put together, not copied.
## 3. Choosing the line
**Search method** (READ, Procedural Generation of Roads):
- Shortest path on a grid. Cost = sum of terms: slope along the road, bend, water, bridge height, tunnel depth. A term may be infinite, which forbids.
- With 8 directions the path ignores slope and goes straight up. Moves up to 5 cells away give 80 directions, about 11 degrees apart: their best trade.
- Bend needs heading in the state: position x heading. 60 x 60 x 12 took 1.75 s against 0.11 s without (2009).
- The found line is then smoothed with easing curves, and so leaves the ground a little.
**Pitfalls**
- With a turning limit, the cheapest way to a cell may be a dead end for the next. One cell must keep several paths (READ https://arxiv.org/pdf/2411.18150).
- Cost built on the ground's slope is wrong for us, since the road has its own height. **Height must be in the state too**, and the cost is the rock moved. (OWN)
- The search does not know where its own earlier legs lie. It will stack two legs too close. Check after, punish the clash, search again. (OWN)
- A 10 m ground grid was judged too coarse for final road design (SUMMARY, forest-road papers). Coarse for the search, fine for the check.
- Smoothing after the search breaks radius and grade. Test the final line, not the search's. (OWN)
- Length pulls against rock moved: a real trade, best shown as several answers (READ https://arxiv.org/pdf/1602.01379).
**Cost to start with, per metre of road** (OWN, all to be tuned):
rock moved, |road - rock| x bed width, plus its square / 40 m so a few huge cuts cost more than many small; + 60 per turn on ground over 35 degrees; + infinite over 9 %, under R 15, or where the leg rule in 5 fails; + a small prize for ground within 5 m of today's.
**A cheap first move:** on a 50 degree wall, 10 m of height error is cured by moving the road 8 m sideways. Shift the whole stack along and into the wall before moving rock.

## 4. Water that always runs down
- River level along the line: smooth the ground's heights, then **each point = the lowest of all points upstream of it** (READ, Vector-based Terrains paper). That alone allows flat stretches; so use y[i] = min(y[i], y[i-1] - fall x ds). (second half OWN)
- If the result cuts too deep somewhere, the line is wrong: go round, do not dig. (OWN)
- Whole land: filling hollows leaves flats and changes much; **cutting a least-cost channel out of each hollow** changes less and finds the culvert places under road banks. Give it a greatest length and depth (READ https://www.irpi.cnr.it/conference-files/geomorphometry-2020/4.pdf). The lake and pools are meant to be hollow: leave them out.
- Those tools need finer numbers than the ground itself, since the added falls are tiny (READ, same). Do the test on the numbers before they are rounded into the file.
- **Ditches:** 1 to 2 m wide is under two grid steps. Draw them as a strip mesh; the ground only gives a shelf. Least fall 0.5 % (READ [D], its figure for hairpins, borrowed). Beside a climbing road they fall by themselves; under each turn a culvert.

## 5. The recipe

**The leg rule** (OWN). d = plan distance between centre lines, B = flat bed, gap = height difference, s = distance from the turn, g = grade:
gap = 3.14 x R x g + 2 x s x g, and it must hold that gap <= 3 x (d - B).
With g 7.8 %, R 15.5, B 13.5:

| s from the turn | gap | least d at 3:1 | face if d stays 31 m |
|---|---|---|---|
| 0 | 4 m | 31 (the turn itself) | 12 degrees |
| 120 m | 23 m | 21 | 52 |
| 240 m | 41 m | 27 | 67 |
| 360 m | 60 m | 34 | 74 |
| 480 m | 79 m | 40 | 77 |

- The concept's legs open from 30 to about 38 m: just short at the long ends. Open to 40, or legs of 445 m at most, or a wall for the rest. The wall as a whole then leans about 50 degrees.
- **Bed B:** 10 m of road and shoulders + 2.8 x step: 17 m at 2.5 m, **13.5 m at 1.25 m**. At 2.5 m the far end needs d = 43. So the mountain site wants 1.25 m tiles: 160 m square, 32,768 triangles each; about 20 for a 650 x 490 m site, some 650,000 before culling, against about 200,000 at 2.5 m. The step list, `MIN_TILE` and the file's readers change with it.
**Order**
1. Network file: lines, heights, widths, bridge spans, river level, pads. Test the lines first.
2. Rock shape. Then the clamp of step 5 once, coarse, BEFORE the rain, so the new wall gets gullies like the old; rain is held off beds and pads.
3. Areas' ground and pads.
4. River: valley first (wide, gentle), then the bed 1.5 m under the water level. Lower only, never raise.
5. **Roads, all together.** For every ground point, over all road samples within reach (q = distance beyond the half bed, z = road height):
   - highest allowed U = min(z + up x q); lowest allowed L = max(z - down x q)
   - up = 3 in rock, 1 in soil; down = 3 where the slope is to be rock, 0.67 where it is loose fill
   - ground = min(max(rock, L), U): **the lower road wins**, so ground is never above a road
   - where L > U the upper leg has no footing: write the spot, length and height to a list. That list IS the wall and half-viaduct list.
   - reach = greatest height error / slope: 131 / 3 = 44 m in rock, but 196 m in loose fill. Not a fixed 46 m.
   - far from any bed the clamp does nothing, so today's rock stays exactly.
6. Roughness on the new faces only, zero within 3 m of a bed, at most 3 m deep, a ledge line every 20 to 25 m. Then clamp again.
7. Under bridges leave the road's samples out: the river's shape stays.
8. Beds set last and hard: 0.1 to 0.2 m under the road (G3 allows 0.3), with the road's own banking. Pads flat.
9. Tiles split from the FINAL ground; finest wherever a bed lies on ground over 25 degrees. Sky shade from the final ground.
**Priority where things meet:** pad and bed, river bed, lower road, upper road, slopes, rock. Two roads that truly join share one height at the joint in the network file, and are eased over 30 m.
**Grades:** 4 % round the turns, then the legs need about 7.8 %. Still under 9.

| into the height field | separate mesh |
|---|---|
| beds, pads, valley, river bed | road surface, kerbs, rails |
| rock and fill faces up to 3:1 (72 degrees) | anything steeper: retaining walls, tunnel mouths |
| broad shelf for a ditch | the ditch, culverts |
| rock left as it was under a span | bridges, half-viaduct deck and piers |

**Separate walls:** 2 to 8 m high, at the outer edge of turns and where the list says. Set the foot 1 m into the ground and let the ground pass behind the face. A gap in the list over 10 m means the line is wrong, not that the wall should be taller; use a half-viaduct when only the outer 3 to 5 m of road lacks footing.
**Tests that can fail** (each red once on a planted fault)
- a. Leg rule on the lines: every pair of points on roads, not joined within 60 m along the road, meets gap <= 3 x (d - B). *Planted: one leg moved 8 m.*
- b. Baked land, across every bed each 1 m along and at 5 places over the width, **read as the drawn triangles**, not as a smooth surface: 0 to 0.3 m under the road. *Planted: one point raised 0.5 m.*
- c. The same at every tile edge a road crosses, both sides equal within 1 cm.
- d. Steepest triangle between legs at most 75 degrees; and the L > U list equals the walls and spans in the network file, one for one.
- e. More than 200 m from any network item, the land is the same as without the network.
- f. River: strict fall on the network's numbers. On the baked bed: over every 100 m it falls, and no point stands over the water. *Planted: a sill of 1 m.*
- g. Every ditch point has a way down to the river; no hollow deeper than 0.3 m outside the listed lakes.
- h. The shuffle: read the roads in reverse order, same land. This catches order-dependence.
- i. By eye, bare land from the hub: does it read as a cliff with a road, or as a stair? No number answers that.

## What I would doubt first
- **Slopes of 3:1 for "new rock" are a stage set.** Up to 131 m is ADDED; real fill lies at 34 degrees. It must be dressed as native cliff, with the ledges and gullies running on from the old rock.
- The 1.25 m cost is counted, not measured. The other way is 2.5 m tiles plus a strip of finer ground sewn along the road; it adds a seam.
- All numbers use today's road on today's land. The taller land changes the gap and the count of legs.
## Sources by letter, and what was not read
[A] Low-volume roads field guide, 2003, ch. 11: https://ucanr.edu/sites/default/files/2012-05/143395.pdf (its table lost its fractions in text form; values taken from the running text and figures). [B] Low volume roads manual, part D: https://assets.publishing.service.gov.uk/media/57a08ad540f0b649740007d0/Design-Manual-for-Low-Volume-Roads-Part-D.pdf [C] Forest road manual, ch. 3: http://www.fao.org/4/t0099e/T0099e03.htm (read through a page summariser). [D] Hill road alignment guide IRC:52-2019: https://law.resource.org/pub/in/bis/irc/irc.gov.in.052.2019.pdf [E] State design manual ch. 730: https://wsdot.wa.gov/publications/manuals/fulltext/M22-01/730.pdf [F] Switchback lecture notes: https://frst557.sites.olt.ubc.ca/files/2012/10/Operations-9c-Switchback-Notes.pdf
BeamNG, Unreal and Wikipedia pages were also read through the summariser. Not read (refused, too large or down): the 2019 river-carving paper, the federal tunnel manual, the forest-road paper with a turning pattern of 48 links. No talk on a shipped game's mountain roads was found.
