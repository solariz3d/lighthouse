# 04. Where real roads go, and how a real network is put together (2026-12-24)

Part 4 of the roads-for-real-cars research. For a 12 km square desert world.
Not repeated here: the shortest-path road search and hairpin siting (see `research/land_shaped_for_roads_2026-12-23.md`, section 3).
Curve, sight-distance and profile tables belong to the sibling geometry parts; I give only what the network needs.

**Marks**
- READ = I had the document's own text in front of me (PDF turned to text) and saw the passage.
- READ* = the page was opened, but through the fetch tool's summariser, which quoted the passage back. One step weaker.
- SUMMARY = a search result's summary only. Not opened.
- OWN = my reasoning or arithmetic.
Papers are cited by title. Source keys in square brackets are listed at the end.

## The short of it
1. Fix the **controls** first (map-edge portals, the one good bridge site, the saddle or notch where the climb tops out, the town). The line is what joins them at the ruling grade. (READ [A], OWN)
2. A real rural network is mostly **small roads by length** (62 to 74 % local) and the top class has **no dead ends**. (READ [B])
3. Real junctions are **mostly T's**: in a typical US town 58 % of nodes are three-way, 22 % four-way, 18 % dead ends. (READ [C])
4. Junctions sit **close to square** (90 wanted, never under 60 to 75 degrees), **off curves**, on a **flat landing**. (READ [D], [E])
5. For linking a handful of places with loops, the usable method is: least-cost path between every pair, keep a link unless a third place makes it redundant, then merge legs that run side by side. (READ [F])
6. No published account of how a driving game's road network was planned gave loop sizes or junction spacing. What exists is in section 8. (see Not found)

## 1. Route location in real terrain

### What the manuals say
| rule | source |
|---|---|
| "It is much better to have a bad road in a good location than it is to have a good road in a bad location. A bad road can be fixed. A bad location cannot." | READ [A] |
| "Use topographic control points and physical features to control or dictate the ideal location of a road. Use saddles in the terrain, follow ridges, and avoid rock outcrops, steep slopes, stream crossings" | READ [A] |
| Follow the natural terrain: "conforming to the ground, rolling the grade, and minimizing cuts and fills" | READ [A] |
| Roads, switchbacks and landings go "on bench areas and relatively flat terrain" | READ [A] |
| Keep high on the topography, away from steep inner canyon slopes, to leave distance between road and stream | READ [A] |
| Avoid "springs, wet areas, landslides, steep slopes, massive rock outcrops, flood plains, and highly erosive soils" | READ [A] |
| Avoid ground over 60 % side slope, and also very flat ground where water cannot be led away | READ [A] |
| Easiest building is on cross-slopes of 25 to 35 % | READ [A] |
| Cross streams as seldom as possible, and "at right angles except where prevented by terrain features" | READ [G] |
| Cross where the channel is "straight, stable, and not changing shape". Not in "sinuous or unstable channels" | READ [G] |
| A crossing nearly parallel to the drainage makes a large disturbed area and large approach cuts | READ [G] |
| Bridge: at "a narrow channel location", on bedrock or coarse rock, where the channel is "narrow, straight, and uniform" | READ [H] |
| Channels that meander or have broad flood plains move within them over the life of the bridge | READ [H] |
| Ford (dip crossing): at a "relatively narrow, shallow stream location", on bedrock or coarse soil. Not in a deeply cut drainage that needs steep approaches | READ [I] |
| Fords are the right crossing for "low flows in broad, shallow natural drainages" | READ [I] |
| Preferred ground: stable benches, ridge tops, gentle slopes. Avoid mid-slope lines on long, steep or unstable slopes | READ* [J] |
| A ridge-top line above a steep headwall catches less water and fails far less than a line across the headwall | READ* [J] |
| Switchbacks: not on slopes over 35 %. Use benches, saddles, ridge tops | READ* [J] |
| Stake the grade line 1 to 2 % under the allowed maximum, because the finished road comes out 1 to 2 % steeper | READ* [J] |
| Least centre-line radius on a low road: 15 m (50 ft) | READ* [J], READ [A] |
| Valley (river) route: gentler grade, serves settlements, but many curves and large bridges. Ridge route: steeper, sharper, more rock work, but stable and few crossings | SUMMARY [K] |
| Reduce grades around sharp curves, at junctions and at turnouts. Avoid grades under 0.5 % (ditches will not drain). Avoid roller-coaster and hidden-dip grades | READ [L] |

### Ruling grade and "developing" length
- The ruling grade is the steepest grade a route must be worked over; the one steep stretch "rules" the whole line. (READ* [M])
- On curves the grade is eased, about 0.04 % per degree of curve on railways. (READ* [M])
  The same idea for roads: flatter through hairpins (yesterday's file has the figures).
- The classic book on this, *The Economic Theory of the Location of Railways* (1877), balances grade, curvature and length against traffic.
  Its introduction calls engineering "the art of not constructing". I did not read the book itself. (READ* [N])
- **Developing** = adding length on purpose so the height can be gained at the ruling grade. Length needed = height / grade. (OWN)

| climb | at 6 % | at 8 % | at 10 % |
|---|---|---|---|
| 100 m | 1.7 km | 1.25 km | 1.0 km |
| 298 m (our canyon wall) | 5.0 km | 3.7 km | 3.0 km |
(OWN arithmetic)

### Two real cases
- **A park road over the Continental Divide (Montana).** The first plan (1918) climbed a side creek with 15 switchbacks.
  The plan that was built uses a long side-hill line with one switchback ("the Loop").
  The 1924 survey mapped 21 miles (34 km) in about three months, with 32 men.
  "During the 1920s, a six percent grade was the maximum recommended grade because a car had to shift down to second gear at a seven percent grade." (READ [O])
  Lesson: one long traverse at the ruling grade beats a stack of hairpins, when the wall is long enough. (OWN)
- **A dugway up a mesa (Utah, state route 261).** Built 1958 by a mining company to haul ore. Unpaved on the climb, paved elsewhere. (READ* [P])
  About 3 miles (4.8 km), 1,000 to 1,200 ft (300 to 370 m), 10 to 11 % grades; sources disagree. (SUMMARY [P2])
  A dugway is a road "chiseled into steep slopes". (SUMMARY [P2])
  Ours (298 m in 3,975 m, 7.5 %) is the same size of thing, a little gentler. (OWN)

## 2. How desert Southwest networks look in plan

| pattern | what is known | mark |
|---|---|---|
| Section-line roads | Roads "run along every section line" where land was surveyed on the grid. One mile (1,609 m) apart. Phoenix, Tucson and the Las Vegas valley have all major roads on section lines | READ* [Q] |
| The grid's units | A surveyor's chain is 66 ft (20.1 m). A mile is 80 chains. A section is one mile square, 640 acres; a quarter-quarter is 40 acres (402 m square) | READ* [R] |
| Not automatic | The land survey "did not require section-line roads"; they often appeared decades after the survey | SUMMARY [S] |
| Right-of-way on a section line | One Arizona case: 66 ft (20 m), 33 ft each side of the line. One case, not a rule | SUMMARY [S] |
| Old alignment beside new | New Mexico's Route 66 was "shortened and straightened" in 1937, cutting off a giant S-shaped detour. Earlier moves removed river crossings and rail grade crossings | SUMMARY [T] |
| Mountain grade bypassed | The Oatman grade (hairpins, steepest of the whole route) was left in 1952 for a flatter line along the railway through Yucca. The old road is still there as a back-country byway | SUMMARY [T2] |
| Ranch and resource roads | Single lane with turnouts at most 1,000 ft (305 m) apart, 700 ft (213 m) on busier ones. Turnout 100 ft (30 m) long with 50 ft (15 m) tapers, at least 10 ft (3 m) wide | READ [L] |
| Cattle guards | "placed normal to the roadway centerline on the finished roadway grade" | READ [L] |
| Low road standards | Access road: 25 to 35 km/h, 3.5 to 4.5 m wide, 15 % max, radius 15 m min. Collector: 45 to 60 km/h, 4 to 5.5 m wide, 12 % max, radius 25 m min. (The table lost its columns in text form; this is my reading of it) | READ [A] |
| Farm and site access roads | Roadbed 14 ft (4.3 m) one-way, 20 ft (6.1 m) two-way; grades normally under 10 %, 15 % only for special use | SUMMARY [U] |
| Solar farm roads | Examples: internal 5 m (4 m + two 0.5 m shoulders), perimeter 6 m; one project up to 12 m with drains. Must carry a loaded fire engine | SUMMARY [U] |
| Valley highway curves | A curve under 10 degrees of turn should be at least 800 ft (244 m) long "to avoid the appearance of a kink". Any two-lane curve 500 ft (152 m) to half a mile (805 m) long | READ [V] |
| Alluvial fans | Roads on fans are protected with dikes, berms and culverts sized to the fan's flood | SUMMARY [W] |

**Radii for a valley highway** (OWN, from R = V² / (127 × (bank + side grip)), bank 6 %, grip values as I remember them from the US policy; the geometry part has the real tables):
60 km/h 123 m · 80 km/h 252 m · 100 km/h 437 m · 110 km/h 560 m. These are least values. A desert valley highway uses several times these.

**What I could not source with numbers:** typical straight lengths, frontage roads, power-line tracks, dip-crossing spacing. See Not found.

## 3. Hierarchy

US federal guide, 2023 edition, tables 3-5 and 3-6. (READ [B])

| class (plain word) | lane | outside shoulder | rural traffic per day | access | share of rural length (rural states) | share of rural travel |
|---|---|---|---|---|---|---|
| Other principal arterial (highway) | 11 to 12 ft (3.35 to 3.66 m) | 8 to 12 ft (2.4 to 3.7 m) | 2,000 to 8,500 | part or none controlled | 2 to 6 % | 15 to 31 % |
| Minor arterial (lesser highway) | 10 to 12 ft (3.05 to 3.66 m) | 4 to 8 ft (1.2 to 2.4 m) | 1,500 to 6,000 | uncontrolled | 2 to 6 % | 9 to 20 % |
| Major collector (county road) | 10 to 12 ft | 1 to 6 ft (0.3 to 1.8 m) | 300 to 2,600 | uncontrolled | 8 to 19 % | 10 to 23 % |
| Minor collector (lesser county road) | 10 to 11 ft (3.05 to 3.35 m) | 1 to 4 ft (0.3 to 1.2 m) | 150 to 1,110 | uncontrolled | 3 to 15 % | 1 to 8 % |
| Local (back road) | 8 to 10 ft (2.44 to 3.05 m) | 0 to 2 ft (0 to 0.6 m) | 15 to 400 | uncontrolled | 62 to 74 % | 8 to 23 % |
(Interstates, left out: 1 to 3 % of length, 18 to 38 % of travel.)

What each class is for (READ [B]):
- Arterials: link cities and larger towns and "other major destinations such as resorts". "An integrated network of continuous routes without stub connections (dead ends)".
- Major collectors: reach towns not on an arterial, and "consolidated schools, shipping points, county parks, important mining and agricultural areas".
- Minor collectors: spaced so all developed land is a reasonable distance from one; serve the smaller places.
- Locals: reach the land itself, short trips, "the mileage not classified" above.

Below the public classes come the tracks of section 2: single lane with turnouts, 3.5 to 4.5 m. (READ [A], [L])

## 4. Network shape measures

### The indices (READ* [X])
v = nodes (junctions and dead ends), e = links, p = separate pieces.
- Loops (cyclomatic number) = e − v + p. A tree has 0.
- Beta = e / v. Under 1 a tree; 1 one loop; over 1 meshed.
- Alpha, or meshedness = loops / (2v − 5). 0 a tree, 1 the most loops a flat map can have. 1 is "very rare".
- Gamma = e / (3v − 6).
- Eta = total length / e, the mean link length.
- Detour = straight distance / road distance.

### Measured US street networks, from OpenStreetMap (READ [C])
All incorporated US cities and towns (table 3 of the study):

| measure | median | mean |
|---|---|---|
| dead ends, share of nodes | 18.4 % | 19.2 % |
| three-way junctions | 57.9 % | 57.2 % |
| four-way junctions | 21.7 % | 23.7 % |
| streets per node | 2.85 | 2.85 |
| street segment length | 145 m | 162 m |
| intersections per km² | 24.7 | 29.4 |
| street length per km² | 6.1 km | 6.5 km |
| circuity (road distance / straight) | 1.055 | 1.067 |
| town area | 3.9 km² | 16.7 km² |

By state, median over each state's towns:

| state | intersections per km² | streets per node | circuity | segment length |
|---|---|---|---|---|
| Nebraska (plains grid towns) | 45.9 | 3.16 | 1.04 | 120 m |
| Kansas | 43.9 | 3.14 | 1.04 | 124 m |
| New Mexico | 18.5 | 2.93 | 1.05 | 152 m |
| Nevada | 13.9 | 2.77 | 1.07 | 147 m |
| Arizona | 12.5 | 2.77 | 1.08 | 172 m |
| Utah | 12.6 | 2.71 | 1.06 | 191 m |

- Plains grid towns were "platted at one time, and never subjected to expansion", so a small-town grid is the neat case. (READ [C])
- Utah has some of the longest blocks in the country. (READ [C])
- Whole urbanised areas: 59 % three-way, 18 % four-way, 21 % dead ends; segment 160 m. Neighbourhoods: 57 / 23 / 14.5 %; 135 m. (READ [C])
- No study of open rural land gave these shares. (see Not found)

**Rural link length:** where the mile grid holds, a link is 1,609 m, or 805 m with half-mile roads. (OWN from [Q], [R])

## 5. Junctions

| thing | figure | source |
|---|---|---|
| Angle | 90 wanted, 60 to 120 allowed | READ [D] |
| Angle, stricter state | as near 90 as practical, "should not be less than 75 degrees" | READ [E] |
| Why square | shortest crossing, best sight lines, slower turns, and it tells the driver he is turning and must give way | READ [E] |
| Skew plus downgrade | a severe skew on a downgrade over 4 % can roll a high vehicle that must turn more than 90 degrees | READ [E] |
| Curves near a junction | no curve should begin or end inside it. Curve ends 250 ft (76 m) or more away | READ [D] |
| No angle point on the through road within 100 ft (30 m) of the crossroad's edge | | READ [D] |
| Sight along the major road | length = 1.47 × speed (mph) × gap (s), in feet. Metric: 0.278 × km/h × s | READ [E] |
| Gap for a car | left turn from stop 7.5 s; right turn or crossing 6.5 s | READ [E], READ* [Y] |
| ... so the clear leg is | left: 125 m at 60 km/h, 167 m at 80, 209 m at 100. Crossing: 108, 145, 181 m | OWN |
| Driver's eye set back from the major road's edge | 10 ft plus shoulder, at least 15 ft (4.6 m) | READ [E] |
| Minor road upgrade over 3 % at the stop | add 0.2 s per percent (left, crossing) | READ [E] |
| Corner radius, edge of travelled way | car 30 ft (9 m); single truck or bus 50 ft (15 m); small semi 55 ft (17 m); large semi 50 to 85 ft (15 to 26 m) | READ [D] |
| Taper to shift or widen a lane | rate equals the speed in mph: 55:1 at 55 mph (89 km/h), 25:1 at 25 mph (40 km/h) | READ [D] |
| Deceleration lane length | 35 mph 220 ft (67 m) · 45 mph 350 ft (107 m) · 55 mph 515 ft (157 m) · 60 mph 605 ft (184 m) · 70 mph 820 ft (250 m) | READ [D] |
| Right-turn taper or pocket at a minor junction | 100 ft (30 m) at 40 mph and over; 40 ft (12 m) below | READ [D] |
| Left-turn lanes on rural two-lane roads | often not justified at low traffic | SUMMARY [Z] |
| Landing: minor road meeting a major one | first 50 ft (15 m) at 3 % or less; beyond it up to 6 %; break between major road's crossfall and minor road's grade 5 % at most | SUMMARY [AA] |
| Landing, other states | avoid over 3 % within stopping distance, never over 6 %; one state says 2 % | SUMMARY [AA] |
| The major road's grade carries through; the minor road is bent to meet it | | SUMMARY [AA] |
| Y junctions | skew costs sight lines and invites fast turns; realigning legs toward square "improves safety"; but do not make a sharp new curve to do it | SUMMARY [AB], READ [E] |
| Two T's instead of one skewed cross | at low through traffic an offset pair of T's may be safer | SUMMARY [AB] |
| Roundabout, outside diameter | mini 45 to 80 ft (14 to 24 m) · compact 65 to 120 ft (20 to 37 m) · single lane 80 to 150 ft (24 to 46 m) · multilane 120 to 165 ft (37 to 50 m) | READ [AC] |
| Roundabout, ring width | single lane 14 to 19 ft (4.3 to 5.8 m); entry 16 to 18 ft (4.9 to 5.5 m) | READ [AC] |
| Roundabout, federal summary | mini 13 to 27 m, entry 25 to 30 km/h; single lane 27 to 55 m, 30 to 40 km/h; multilane 46 to 91 m, 40 to 50 km/h | SUMMARY [AD] |
| Splitter island length | 30 to 350 ft (9 to 107 m) | READ [AC] |
| Bridge over a road, clear height | 15 ft (4.6 m) on ordinary highways, 17 ft (5.2 m) on freeways | READ [V] |
| Driveway spacing on a state highway | 200 ft (61 m) at 30 mph or less · 250 (76) at 35 · 305 (93) at 40 · 360 (110) at 45 · 425 ft (130 m) at 50 mph and over | SUMMARY [AE] |
| Sight distance at a driveway | 25 mph 155 ft (47 m) · 35 mph 250 (76) · 45 mph 360 (110) · 55 mph 495 (151) · 65 mph 645 (197) · 70 mph 730 ft (223 m). Eye 18 ft (5.5 m) back, 10 ft least | READ [AF] |

Driveway widths for a gas station or motel: no figure found.

## 6. A small desert town

| fact | source |
|---|---|
| Western blocks are 198, 330 or 660 ft (60, 101, 201 m): 3, 5 or 10 chains | READ* [R] |
| Salt Lake City: 660 × 660 ft (201 m) blocks, "the largest blocks in the West"; streets 132 ft (40 m), sidewalks of 20 ft (6 m) included | READ* [R], SUMMARY [AG] |
| Phoenix: 660 × 330 ft (201 × 101 m) blocks; streets one chain, 66 ft (20 m) | READ* [R] |
| Phoenix original townsite: 98 blocks, each 300 ft (91 m) square; streets off the main ones 60 ft (18 m) | SUMMARY [AH] |
| Portland: 198 ft (60 m) blocks, streets 33 ft (10 m): the small end | READ* [R] |
| Later settlers mostly did not follow the 660 ft plan in small towns | SUMMARY [AG] |
| A planned dam town (Nevada, 1931): triangular in plan, three main roads radiating from the hill, a park and the dam builder's office closing the two main axes | SUMMARY [AI] |
| Angle parking at 45 degrees: stall about 18.7 ft (5.7 m) deep, 12 ft (3.7 m) along the kerb per car, and 20 ft (6.1 m) of clear road behind it | SUMMARY [AJ] |
| Where the highway slows: a transition zone, a length and not a point; gradual slowing is preferred; one worked example at least 570 ft (174 m) | SUMMARY [AK] |
| Motels were built "at the edges of cities", sometimes "in a row, one next to the other along the highway"; filling stations and cafes beside them; cheap land at the edge of town | SUMMARY [AL] |
| When a bypass came, the strip moved to the bypass or interchange | SUMMARY [AL] |

Derived (OWN):
- A 300 ft block with 60 to 80 ft streets repeats every 110 to 116 m. That matches the 120 to 145 m median segment of grid towns in section 4.
- An 80 ft (24 m) main street holds: two 3.6 m lanes, two rows of 45-degree parking (5.7 m each), two 3 m sidewalks. A 100 ft (30 m) one adds a centre turn lane.

Named small-town plats with measured blocks and main-street widths: not found. The figures above are from big western cities.

## 7. How research and games generate networks

| method | takes in | gives | bad at |
|---|---|---|---|
| **Authoring Hierarchical Road Networks** (2011) READ [F] | terrain, water, vegetation, places with a size class (city, town, village), optional waypoints, painted keep-out or attract areas, one density number | three classes of road between the places, with junctions created where paths merge | streets inside towns (left out on purpose); the density number was found "after a few trial and error steps" |
| **Procedural Generation of Villages on Arbitrary Terrains** (2012) READ [AM] | terrain, water, entry points, a village type | houses and roads grown together: each new house is joined to the network by a cheapest path | made for hamlets, not for regional roads |
| **Interactive Procedural Street Modeling** (2008, tensor fields) READ [AN] | a direction field painted by the user (grid, radial, follow a boundary, follow the terrain's gradient) | major roads, then minor roads traced along the field | open country: it makes street fabric, not routes between places |
| **Procedural Modeling of Cities** (2001, L-system) SUMMARY [AO] | maps of height, water and population density; pattern rules | highways, streets, blocks, lots | needs heavy editing to get a wanted pattern; low control (READ in [F]'s review) |

**The 2011 method in steps** (READ [F]):
1. Classes are built top down: highways, then major, then minor roads. A road's class is the lower of its two ends' classes.
2. For one class: find the least-cost path between **every pair** of places. Cost = slope along the road + curvature + water + vegetation + a control cost.
3. Keep the link a to b only if no third place p makes it redundant: drop it when d(a,p)^g + d(b,p)^g < d(a,b)^g, d being path cost. g = 2 gives a Gabriel graph; very large g gives the sparsest (relative neighbour) graph; g near 1 keeps many redundant links.
4. Merge parts of two kept paths that run close together; the point where they part becomes a junction.
5. Lower classes pay a penalty near an existing higher road (few junctions on the highway), or a discount on it (re-use).
- Its test: 3 cities, 6 towns, 16 villages on 128 × 128 km.

| g | highways | major | minor |
|---|---|---|---|
| 1.2 (dense) | 3 links, 194 km | 19 links, 700 km | 70 links, 269 km |
| 2.0 | 2, 96 km | 11, 383 km | 39, 371 km |
| 8.0 (sparse) | 2, 96 km | 9, 290 km | 29, 368 km |
- Runs took "a few seconds to a couple of minutes" (2011). A persistent waypoint forces at least one road through a point, which is how a pass or bridge site is imposed.

**Two ideas from the 2012 village paper** (READ [AM]):
- Re-use: travelling along an existing road costs less (weight under 1), so a new road joins the network at the cheapest point, not at the nearest.
- Loops: "Real road networks often include cycles providing shortcuts." After the first link to a new place, look in a cone ahead for the nearest other road node and link to it too, unless that second road would run too close to the first.

**Open source:** a browser city generator built on tensor fields exists, with its source on a public code host; repository not opened. (SUMMARY [AP])
The measuring side is solid: the 27,000-network study used an open Python library for OpenStreetMap networks, and the same library computes every figure in section 4 for any graph. (READ [C])

Space-colonisation and plain Steiner-tree methods: not researched far enough to report. Step 4 above is where Steiner points enter the 2011 method. (READ [F])

## 8. Open-world driving games

| game | what is on record | mark |
|---|---|---|
| Burnout Paradise | "there was something to do around every corner"; "having an event on every junction"; events start anywhere "but always finished in one of eight options" | READ* [AQ] |
| | No fast travel: "you want to be able to fast travel if the world is too big and it's not enjoyable to drive the world". Navigation as a skill: "a competitive advantage" | READ* [AQ] |
| | About 26 sq mi (67 km²) and 218 mi (351 km) of road. Fan figures | SUMMARY [AR] |
| Forza Horizon 4 | 71 to 72 km²; 212 mi (341 km) of road | SUMMARY [AS] |
| Forza Horizon 5 | about 107 km² (community estimate); 321 mi (517 km) of road; a race round the rim is nearly 35 mi (56 km) | SUMMARY [AS] |
| | Routes and sights are fixed early; towns' road clusters "do look a bit like racetracks" | SUMMARY [AT] |
| The Crew 2 | a 1:36 United States; 46 minutes coast to coast non-stop, one reviewer | SUMMARY [AS] |
| Grand Theft Auto V | about 81 km² | SUMMARY [AS] |
| A rally game's stage design (2017 article by its designer) | Every road needs a reason: "Every bend and curve has a reason to be"; "if there is a corner it goes around something" | READ* [AU] |
| | Main roads "wider, smoother with less turns"; side roads narrower, rougher, often dead ends | READ* [AU] |
| | "a track is a start, some landmarks and an end line linked by roads". 1 to 3 landmarks per stage. "Not a track. A network." | READ* [AU] |
| | Side roads should branch off and rejoin so the player feels he is "going somewhere". Corners are hard by what you can see, not by angle | READ* [AU] |
| | A very rough narrow link lasts 2 seconds or at least a minute, nothing between | READ* [AU] |

Derived (OWN): the three arcade maps above all sit near **5 km of road per km²** (5.2, 4.8, 4.8). A town's streets are about 6 km per km² (section 4).
At that density a 144 km² map would hold 700 km of road. A desert is far emptier. See below.

## What this means for a 12 km desert world (all OWN)

### Road classes and rough lengths
144 km². I propose about 110 km of road, 0.75 km per km²: one seventh of an arcade map's density, right for open desert.

| class | what | lane, shoulder | speed | least radius | grade | length |
|---|---|---|---|---|---|---|
| H. Highway | the through route, map edge to map edge, past the town | 3.6 m, 2.4 m paved | 100 to 110 km/h | 450 to 560 m; use 800 to 2,000 m | 6 % | 15 km |
| C. County road | paved two-lane, no shoulder to speak of | 3.0 to 3.3 m, 0.6 m | 60 to 80 km/h | 125 to 250 m | 8 % | 35 km |
| S. Street | town grid, park road, station and motel frontage | 3.0 m, kerb | 30 to 50 km/h | 15 to 30 m at corners | 8 % | 10 km |
| G. Graded dirt | ranch, utility, service roads; single lane, turnouts each 200 to 300 m | 4 to 5 m in all | 30 to 60 km/h | 25 m | 12 % | 30 km |
| T. Two-track | to a tank, a mine, an overlook | 3 m | 20 to 30 km/h | 15 m | 15 % | 20 km |

- By length: highway 14 %, county 32 %, small roads 54 %. The real world has 62 to 74 % small roads; I have tilted it toward roads worth driving, and say so.
- Driving time: highway end to end 9 minutes at 100 km/h. A 40 km outer loop on county roads, 30 to 40 minutes. That is one "lap of the map".

### What each class links
- **H**: two portals on different map edges, and the town. It runs the valley floor. It never dead-ends.
  Old alignment: one 2 to 3 km loop of older, narrower, curvier road left beside it (through the town as main street, or round a hill the new road cuts). It is the cheapest realism there is.
- **C**: town to dam; town to lake; highway to power plant and solar farm; the canyon hairpin road to the rim and on to a second portal or back down another way; the showroom in the middle.
  County roads make the loops.
- **S**: the town grid, the motel strip, the hilltop park road.
- **G**: solar farm perimeter, power-line track (straight, under the wires, ignoring grade more than any other road), dam service road to the toe, the base's perimeter and gate road, ranch roads off a cattle guard square to the highway.
- **T**: short spurs with something at the end.

### Loops and dead ends
- Three nested scales of loop: a big outer one (35 to 45 km), two or three middle ones sharing sides with it (10 to 20 km each), and the town grid (110 m blocks).
- Outside the town aim for about 30 to 40 nodes with 8 to 10 independent loops: beta about 1.2, alpha 0.10 to 0.15.
- A choice every 1 to 3 km on county roads: 45 seconds to 2 minutes at 80 km/h. On the highway every 2 to 4 km.
- Outside town: T-junctions by default. A four-way only where two county roads truly cross, or on the section grid.
- In town: mostly four-way (it is a small platted grid), going to T's at the edge.
- Dead ends, each with a reason at the end: hilltop park car park, dam toe, base gate, a mine, a ranch house, a rim overlook, the lake's boat ramp. Six to ten. None on H.
- Two or three dirt links that cut a paved loop short. They are the shortcuts, and they are slower per km, so the choice is real.
- A piece of section grid on the flattest ground near the solar farm: three or four straight roads 1.6 km apart, one or two 800 m apart, mostly dirt. It reads at once as the Southwest.

### Where a line should go in this land
1. Controls first: portals, the dam crest (a ready-made river crossing), one bridge site where the river is narrow and straight, the notch where the canyon road tops out, the saddle between buttes, the town.
2. Valley floor: straights of 2 to 5 km joined by long curves. No curve shorter than 150 m; a small change of direction gets a curve 250 m long or more, never a kink.
3. Stay on the fan's lower slope, off the valley's wash floor. Cross each wash square, at a narrow straight reach. Highway: culvert or short bridge on a low bank. County road: a dip. Dirt: a ford.
4. Bend a minor road to meet a wash, a bridge or another road square, then bend back. Those small S-bends are what the real maps show, and they are fun to drive. The highway does not bend for a small wash; it bridges it.
5. Round a butte, not over it. Pass between two buttes at the saddle.
6. Side-hill roads follow the contour and roll gently. Prefer the ridge or the bench to the middle of a steep slope.
7. Climb by length: height / grade tells the length before any drawing. One long traverse before a second hairpin.
8. The river rounds the showroom: put the road on the outside of the bend above flood level, and cross only once, upstream or downstream of the bend, not in it.
9. Junctions: within 15 degrees of square, on a straight or a very gentle curve, 75 m clear of any curve's end, on a landing of 3 % or less for 15 to 20 m on the minor road, with the sight leg of section 5 clear of rock and brush.
   Put junctions on crests or open flats, never just past a crest or inside a cut.
10. Station and motel drives: 60 to 130 m from the nearest junction by speed; two drives per station; on the town-bound side at each end of town.

### The town
- On the highway's old line. Main street 600 to 800 m, five to seven blocks of 110 m, right-of-way 24 m, angle parking both sides.
- Cross streets 18 m. Two or three streets each side of main: 40 to 60 blocks at most, many left empty.
- Speed steps down over about 200 m at each end. A gas station at each end, the third at the highway junction. The motel on the highway at the edge, with its sign toward the faster traffic.
- The grid is square to main street, and main street is square to nothing else: let it sit at the valley's angle.

### What to leave for the race track
- Reserve one block of gently sloping ground, about 2.5 × 1.5 km (a 4 to 6 km circuit with paddock and run-off fits in 1.5 to 2.5 km²), with 20 to 60 m of relief if there is any to be had.
- No H or C road crosses it. Bound it on two sides by county roads so it has access and spectators' views; keep the highway 300 m or more off.
- Inside it allow only G and T roads, which can be moved or become service roads.
- One stub for the main gate: a T off a county road with a long clear sight leg, and space beside it for a car park. A second, plain service gate on another side.
- If the fast fictional cars are ever to use public roads as an extension of the track, choose now the 3 to 5 km of county road that would serve (few junctions, no driveways, radii over 250 m), and keep its junctions to T's on the outside of the loop.
- Keep the block out of the wash system, or the track will have to cross it.

### A way to generate the first draft
Use section 7: least-cost paths between all pairs of the ten or twelve places, keep-or-drop with g near 2, re-use discount, merge. Add the dam crest, the bridge site and the rim notch as forced waypoints, and paint the race-track block as forbidden.
Then check the result against the targets above with the indices of section 4, and fix by hand. Yesterday's file has the path search and its traps.

## Not found
- No talk or article in which a studio explains how it **planned** an open-world road network: loop sizes, lap times, junction spacing, sight of landmarks. Only interviews and one rally designer's article. The map sizes and road lengths are fan or press figures.
- No official sizes for the stock maps of the soft-body driving simulator.
- No measured study of **open rural** networks (dead-end share, T share, meshedness, link lengths) from OpenStreetMap. The figures in section 4 are for towns and cities.
- No source for typical **straight lengths** on desert valley highways, nor for curve radii actually used there (only least values and the anti-kink rule).
- No source describing **frontage roads**, **power-line maintenance tracks** or **dam service roads** as a pattern, with dimensions.
- No source that early highways ran stair-step along section lines and were later cut diagonal. Often said; the search did not confirm it.
- No statutory width for section-line road reservations in Arizona or Nevada; one court case only.
- No **named small desert town** with measured blocks, main-street width and station or motel positions. Big-city plats only.
- No **driveway width** for a gas station or motel.
- The 1877 railway-location book was not read in the original. The federal transition-zone report (speed change entering a town) refused the fetch; one worked figure only.
- A federal roundabout guide and a federal skew sheet refused download; a state manual and search summaries stand in.
- Space-colonisation and Steiner-tree network methods were not researched.
- "Y junctions and why they were replaced": only the general skew guidance; no history.

## Sources
[A] Low-Volume Roads Engineering: Best Management Practices Field Guide (2003), ch. 4: https://www.fs.usda.gov/t-d/programs/forest_mgmt/projects/lowvolroads/ch4.pdf
[B] Highway Functional Classification Concepts, Criteria and Procedures, 2023 edition, tables 3-5, 3-6: https://rosap.ntl.bts.gov/view/dot/72430/dot_72430_DS1.pdf
[C] A Multi-Scale Analysis of 27,000 Urban Street Networks: Every US City, Town, Urbanized Area, and Zillow Neighborhood: https://arxiv.org/pdf/1705.02198 (tables 1, 3, 4)
[D] Washington state Design Manual M 22-01, ch. 1310 Intersections: https://wsdot.wa.gov/publications/manuals/fulltext/M22-01/1310.pdf
[E] California Highway Design Manual, ch. 400 Intersections at Grade (index 403.3, 405.1): https://dot.ca.gov/-/media/dot-media/programs/design/documents/chp0400-a11y.pdf
[F] Authoring Hierarchical Road Networks (2011); free copy: https://www.cs.purdue.edu/homes/bbenes/papers/Galin11CGF.pdf
[G] Same guide as [A], ch. 7: .../lowvolroads/ch7.pdf
[H] Same guide, ch. 10 Bridges: .../lowvolroads/ch10.pdf
[I] Same guide, ch. 9 Fords and Low-Water Crossings: .../lowvolroads/ch9.pdf
[J] Forest road manual, ch. 2 route planning: http://www.fao.org/4/t0099e/T0099e02.htm
[K] Lecture notes on hill roads (river route, ridge route), search summaries only
[L] Public-lands Road Design Handbook H-9113-1 (2011): https://www.blm.gov/sites/blm.gov/files/uploads/Media_Library_BLM_Policy_H-9113-1.pdf
[M] https://en.wikipedia.org/wiki/Ruling_gradient (the page is flagged for missing citations)
[N] Encyclopedia page on the author of The Economic Theory of the Location of Railways (found by searching the title)
[O] Going-to-the-Sun Road: An Engineering Feat (park service sheet): https://www.nps.gov/glac/learn/news/upload/Going-to-the-Sun-Road-An-Engineering-Feat.pdf
[P] https://en.wikipedia.org/wiki/Moki_Dugway · [P2] search summaries (public radio note, travel pages; figures differ)
[Q] https://en.wikipedia.org/wiki/Section_line_road
[R] https://gis.utah.gov/the-western-grid/
[S] Search summaries: a 1928 Arizona road case; a 2023 Journal of the Southwest article on Tucson's grid
[T] https://www.nps.gov/articles/000/route-66-new-mexico.htm (via search summary) · [T2] search summaries on the Oatman grade and the 1952 bypass
[U] Search summaries: a conservation practice standard for access roads (code 560); solar plant civil-works documents
[V] California Highway Design Manual, ch. 200 (index 203.4; clearances), July 2020 edition. Read from the text copy a sibling part had saved; I did not fetch its address myself
[W] Design of Flood Protection for Transportation Alignments on Alluvial Fans, doi 10.1061/(ASCE)0733-9437(1992)118:2(320) (abstract via search)
[X] https://transportgeography.org/contents/methods/graph-theory-measures-indices/
[Y] https://www.txdot.gov/manuals/des/rdw/chapter-13--intersections/13-5-intersection-sight-distance.html
[Z] Texas Roadway Design Manual, two-lane rural highways section (search summary)
[AA] Search summaries: Maryland access manual; Texas manual 4.8.5; Kentucky and Maine design manuals
[AB] Federal unsignalized-intersection strategy sheets B15, B16 (search summary)
[AC] Washington state Design Manual, ch. 1320 Roundabouts, exhibit 1320-1: https://wsdot.wa.gov/publications/manuals/fulltext/M22-01/1320.pdf
[AD] Federal roundabout technical summary (search summary)
[AE] Texas Access Management Manual, table 2-2: https://www.txdot.gov/manuals/des/acm/chapter-2--access-management-standards/section-3--number--location--and-spacing-of-access/other-state-system-highways.html (search summary; does not apply to very low-traffic rural roads)
[AF] Washington state Design Manual, ch. 1340 Driveways, exhibit 1340-3: https://wsdot.wa.gov/publications/manuals/fulltext/M22-01/1340.pdf
[AG] Search summaries: a 2022 state historical quarterly article on the 660 ft plat; a church magazine article
[AH] Search summary: Phoenix historic townsite documents
[AI] Search summary: the dam town's historic district nomination
[AJ] Search summary: a city development manual, table 3.8-1
[AK] Design Guidance for High-Speed to Low-Speed Transition Zones for Rural Highways (report 737), search summary: https://nap.nationalacademies.org/catalog/22670
[AL] Search summaries: a city's Route 66 built-environment history; https://en.wikipedia.org/wiki/Motel
[AM] Procedural Generation of Villages on Arbitrary Terrains (2012), doi 10.1007/s00371-012-0699-7; free copy: https://perso.liris.cnrs.fr/egalin/Articles/2012-villages.pdf
[AN] Interactive Procedural Street Modeling (2008), doi 10.1145/1360612.1360702; free copy: https://web.engr.oregonstate.edu/~zhange/images/street_sig08.pdf
[AO] Procedural Modeling of Cities (2001), doi 10.1145/383259.383292 (search summary)
[AP] https://probabletrain.itch.io/city-generator (search summary)
[AQ] https://www.thesixthaxis.com/2018/03/16/how-burnout-paradise-remastered-preserves-its-arcade-brilliance/
[AR] Search summaries: fan wiki and forum figures
[AS] Search summaries: press and fan map-size articles
[AT] Search summary of a 2021 magazine interview (the page refused the fetch)
[AU] https://www.gamedeveloper.com/design/racing-level-design-the-rally-case
