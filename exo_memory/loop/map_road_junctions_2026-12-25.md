# Where roads meet (librarian, L, 2026-12-25 03:55)

**HIS, 03:45,** the name of his picture (`C:/Users/zackn/OneDrive/Pictures/Screenshots/INTERSECTIONs can be fucked up and the roads are too skinny  need to research real world road design like city sky lines lol.png`): "INTERSECTIONs can be fucked up and the roads are too skinny need to research real world road design like city sky lines lol"
**HIS, 03:46:** "like a lot of the roads are good, but when they connecct in the network, thats where it fails"

**What he will see:** at every meeting the side road swings round and comes in square, the corners are wide and soft, the tar opens before it joins, and the paint makes sense.

## What his picture shows
A side road comes in at a slant. One corner is a point, the other a long smear. The through road's middle line stops and bits of paint lie loose in the middle. The tar's edge is bitten where the sand comes over it. No stop line. Most likely `to the west climb` on `the west valley`, (2628, 864), 39 degrees; find it by the picture.

## The count, on 6124c532 (plan view; `evidence_joints_2026-12-25/joints.mjs <checkout>`; the bench is `world/road-joints`)
| of 111 junctions | |
|---|---|
| under 75 degrees | 37 |
| under 60 | 24 |
| no rounded corner named in `MOUTHS` | 35 (town and canyon mostly; look before calling each a fault) |
| rounded, by 14 m or less | 76, all the rest |
Of 41 ends that run on into another road: 17 at 5 degrees or more, 25 where the width jumps.
Worst: the north-east road on the road north 0; the shelf road's foot 5; to the dwellings 6; to the solar farm 17; the east valley on the mountain road 19; over the river 20; the town's main street on the ring 29.

## What real roads do
| | real | ours |
|---|---|---|
| angle | square, 60 to 75 degrees at worst (`research/roads_for_real_cars_2026-12-24.md:135`); the good ones 15 to 30 off square (`:242`) | a third are worse |
| corner | 9 m for a car (`:135`); Iowa's manual: a right turn of 25 m radius on a rural two-lane road (iowadot.gov, 6A-1) | 7 to 14 m |
| before the join | a level landing, 3 % or less for the first 15 m; no curve's end within 76 m | not asked of any |
| on a fast road | a lane that widens by 10 to 1 before the turn (Iowa, 6A-1) | none |
| two roads of different width | a piece made only for the change (BeamNG's Road Architect calls it a transition block) | the edge steps |
| too slanted | the road bends by itself to avoid it (CityEngine, Intersection Angle Minimum) | it goes in as drawn |

**Skinny, the sum:** a T-180's box is 2.67 m wide (`src/markers/layout.js:42-46`). On our 7 m roads a lane is 3.5 m: 0.4 m to spare each side. A lane that gives it the room a common car has on a 3.6 m lane (about 0.9 m a side, inferred) is 4.5 m: **a road of 9 to 10 m, the ring road 11 or 12.** Main roads first. Not the canyon loops and dirt.

## How
1. **One junction first, the one in his picture, whole:** a landing, the last 60 to 80 m of the side road swung to come in within 15 degrees of square, corners of 20 to 25 m, tar that opens by 10 to 1, the through road's lines unbroken, a stop line and a dashed mouth on the side road, a clean edge. **A picture from his spot and one from above, before and after, by day.** Then he says.
2. **Then every meeting on its own** (see "Aware" below). The code gives the tools, in `hub/roads_joins.js` (`MOUTHS`, `mouthOf`, `cornersOf`) and where lines are laid (`outside/roadline.js`): the bend, the corner, the slip lane, the paint. **Which one, how big and which way it swings is chosen for each place by someone who has looked at it.** `world/road-joints` points at the slants, points and steps; it does not choose.
3. **Then width,** flat roads first; cliffs last, for each metre there is cut out of rock.
One bake for all of 2 and 3, and the land file wants room first (row 11 on D's list).

**Wrong if** he finds one meeting with a point, a loose line or a step in it; or a road he called good is moved anywhere but near its ends.

## HIS, 03:48: a whole pass, and kinds
"the connections between roads needs a whole pass with the research found, different types of roads, etc, turn path roads idk what they called". They are **slip lanes** (in US manuals, channelized right-turn lanes). So not one rule for all, but a kind for each meeting, by the two roads' size and angle. Drawn to scale by `evidence_joints_2026-12-25/kinds.cjs`; on his Roads page under "Where roads meet". The places are my proposal; he has not ruled on them.

| kind | when | where, first |
|---|---|---|
| square | a smaller road on a bigger one; the last metres bend to come in square | most of the 37 |
| slip lanes | two big roads, and room beside them; an island each side, the turn taken without stopping | the south loop, the tower way, the mountain road, the road north and to the east climb, on the ring |
| merge | two fast roads already nearly side by side (under about 20 degrees) | the north-east road on the road north; the shelf road's foot |
| crossroads | streets of one size | the town |
| turn lane | a busy way in off a fast road | the ring at the stations, the motel, the drive-in |

The drawings use a 10 m main road, 9 m side road, 13 m corners at the square one and a 5.95 x 2.67 m car. **Order stands: the junction in his picture first, as `square`, shown to him; then the pass.**

**HIS, 03:51: "no roundabouts".** The row is out; five kinds. Nobody adds one. The round place at the hub that stands already is left as it is.

## HIS, 03:51: aware
"but the other ideas are good in theory, but they still need to be executed in an aware fashion". So the kinds are where one starts, never a stamp. Before a meeting is changed, look at it from above and from the seat on each way in, and write one line for it:
- **The ground:** which side is flat, what is wall, drop, river or wash. The bend goes where the land already gives it; no cliff is cut to make a neat corner.
- **The way people come:** which of the ways is the main one, how fast, and what one sees before the turn. A slip lane only for a turn someone would take at speed.
- **What stands there:** a sign, lamps, rock, a station, a view. The meeting is fitted to them, or they are moved on purpose.
- **The next meeting:** two close together are drawn as one thing.
- **Leave it** is a right answer. A slanted fork in a canyon may be good as it is.

**Wrong if** two meetings look copied; or a lane or island stands where nobody would turn; or a bend cuts rock with flat ground beside it.

## 05:50, what replaces the square rule
HIS, 05:38: "they are better the connections, but i think we might need to do a research pass on how it is done in real life to make them better." Read `research/how_real_roads_meet_2026-12-25.md` first; it goes before "How" and the kinds table here. The slant stays from about 45 degrees up; what makes a meeting is one outline, two different corners and paint drawn from it. The red lines of the meetings page are not built before he has said yes to the new drawings.

**HIS, 05:52, on the drawings: "i like the road ideas".** The two are built like `research/how_real_roads_meet_2026-12-25.md`, "How to build one". First the gooseneck and the south loop's south end, shown to him from the seat and from above; then the others, each looked at on its own. One picture of the trial with the middle line white and one with it yellow: he has not said which.

## 06:16, HIS yes to the rest
**HIS, 06:16, with the two built ones beside the real one before him:** "yes keep building them off the research"
- The gooseneck and the south loop's south end go into tonight's last build.
- **The other meetings (Charlie's 37 less these two) are built the same way,** from `research/how_real_roads_meet_2026-12-25.md`: one outline, two corners that fit the angle, one stop line, tar that opens early. Each is looked at on its own from above and from the seat; the nearest of the six real ones lies beside it.
- Not one stamp 35 times: the angle, the width and the busier turn decide each. A crossing of four arms and a track of gravel are other kinds; look up a real one of that kind first.
- Order: the ones he drives most (the hub's own roads and the ring) first, then the loops, then the rim. In batches he can look at, not one by one.
- "them" is read as the junctions. The bridges stay as said: the crossing first, a picture beside the real one, then his word.
- **HIS, 06:18: "yellow in middle white on the edges?"** Read as his pick: middle lines yellow, edge lines white, on every road. The stop line stays white.

## 06:34, eight kinds, a real one of each
**HIS, 06:27:** "i like those roads a lot, but there has to be other ways to do it well to for other areas we didnt look at". Done: `research/other_ways_roads_meet_2026-12-25.md`, with our places beside each kind. **It replaces the table of kinds of 03:48 above** (no roundabouts still stands).

## 06:45, where they stand comes before how they look
**HIS, 06:32:** "just realized, now we need to do a research pass on how to properly be aware of where it needs to be to be not just realistic, but functional". Done: `research/where_a_road_belongs_2026-12-25.md`: five questions, our 125 junctions measured, four to move or open, all on the high roads.
