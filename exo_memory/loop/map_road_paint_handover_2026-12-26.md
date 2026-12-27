# Map: where one road's paint hands over to another's, everywhere

HIS, 05:34, with both bridge ends circled: "there could be many places like this". His picture's name: "roads dont match or align in a way". Picture: `C:/Users/nname/Pictures/Screenshots/roads dont match or align in a way.png`.
**What he will see:** he drives from any road on to the next and the lines go on as one: same kind, same place, no step at the edge, no odd gap.

## READ FIRST
- His words above, and "need nice clean finished lines on every object" (packet_d884_seat_2026-12-26.md, His words).
- `exo_memory/research/how_real_roads_meet_2026-12-25.md:25` (paint at a mouth) and `:31-32`; `how_real_bridges_cross_2026-12-25.md`.

## Checked (T-180 `b-d812-begin` at 34fe331b with Bravo's open changes; read, not run in the hub)
- **The two he circled are mended in code already:** 34fe331b, seen by me in `C:/consonance-scratch/b-d884-out/n_bridges.jpg`. Not in his build.
- **What made them:** `areas/rim_bridges/deck.js` lays tar of its own and picked its own lines. Among the files that use the road look it is the only deck that does. The loop bridge and the circuit bridge say in their heads that they carry the road's tar, so they cannot jump this way.
- **The same fault, inside the network:** `roadside/place.js:73-75` (`dressing`) picks broken or double for each road ALONE: double within 30 m of a bend under 60 m. A bend just past a joint is not seen from the road before it, so the line changes exactly at the joint. And the dashes are counted from each road's own first point (`ranks.js` linesOn), so they do not carry on.
- **Lines that lay their own tar beside a road:** `areas/base/ground.js:168` (the road into the base has no lines at all); the race circuit's tar has white edges and no middle line, by design (`areas/circuit/laid.js:8`), and three gate roads run up to it; the drift track's way in likewise.

## The joints (my sum, plan bend over 8 m each way, not the world's own 12 m mean: an estimate, look before mending)
| from, on to | middle line | dashes at the joint, m (9 is even) |
|---|---|---|
| to the west climb, the west climb | double, then broken | 3.0 |
| the west climb, the west rim | broken, then double | 0.3 |
| the east climb, up to the corner | double, then broken | 4.5 |
| the north rim, the east rim | double, then broken | 0.7 |
| to the east climb, the east climb | broken both | 2.9 |
| to the spur road, the spur road | broken both | 2.6 |
| to the north rim, the north rim | broken both | 2.9 |
| the east rim, the south face | broken both | 4.3 |
| to the south face, the south face | broken both | 0.1 |
| down the river, the town's main street | broken both; 9 m against 11 m wide | 0.1 |
| the mountain road, lookout the way back | double both; a kink of 8 deg (road-joints) | - |

`road-joints` also tells the town's main street at both ends: 18.4 m against 7 m wide with no easing in the network; the town may draw that itself, not looked at. Whole list: `C:/consonance-scratch/lib-from-L-1225/joints/joints.txt`; my two scripts beside it, `ends.mjs`, `styles.mjs`.

## Not known
Nobody has looked at any of these joints from the seat. Inside one road the change from broken to double is ordinary (438 of them by my sum) and real roads do it; whether ours changes in the middle of a dash is not looked at.

## Run first
One opening, one still at the seat for each joint above, both ways, and for the base's road, the three circuit gates, the drift's way in and the town's two ends: `map-stills --eyes "<road> @ <m>"`, about 34 pictures. Mend what shows.
Absent: `road-joints` says itself it does not see painted lines. It could tell a change of line at a joint as a fault; that is the bench's next setting.
