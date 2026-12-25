# Where a road or a junction has to be to work (librarian, L, 2026-12-25 06:37)

**HIS, 06:32:** "just realized, now we need to do a research pass on how to properly be aware of where it needs to be to be not just realistic, but functional"

**In one line: before a road is drawn, five questions decide where it goes; how it looks comes after.** Our own network was measured by them tonight: **the ring, the loops and the flat land pass; four junctions on the high roads do not; and the new north rim runs 21 km without one place to turn off.**

## The five questions, in this order
1. **Where does it go, and what stands at its end?** A rally designer: "we positioned everything and then we made the roads in between", and the player is "always heading from one landmark to the next one". Side roads are "often ... a dead end", so that he feels "he is going somewhere instead of following a mindless track". [1] A real road network: main roads carry you through, small ones reach the door, middle ones join the two. [2] So: name the place first. A dead end needs something at it.
2. **Can the one driving past see it in time to choose?** The book's distance for a change of path in open country: 675 ft (206 m) at 45 mph, 990 ft (302 m) at 60, 1,180 ft (360 m) at 75. [3] That is 10 to 11 seconds. **My sum, not the book's: at 300 km/h the same seconds are about 900 m.** Then the junction itself cannot be what tells him: a tower, a rock, a line of lamps or a big sign must.
3. **Can the one waiting see what comes?** The gap a car needs to turn left is 8.0 s, right 7.0 s. [4] At 100 km/h about 220 m each way, at 60 about 130.
4. **Is the ground right for stopping there?** "As flat as possible near intersections" [3]; "try to avoid horizontal curves through intersections" [5]; never just behind a crest: a decision point hidden by one is moved to before the high point [4]. On a bend, the outside sees and the inside does not. The small road's last 15 m at 3 % or less (`roads_for_real_cars_2026-12-24.md`, junction geometry).
5. **Is there room to the next one, and not too much?** Two mouths a few car lengths apart must be one thing or stand clear of each other. The other way round: a real scenic loop gives a stop every 1 to 3 km (same file, "Scenic roads").

**If a place fails 2, 3 or 4, move the junction along the road before drawing anything**; clearing rock is the second choice; a sign is the last.

## Ours, measured (T-180 `r-l405-land` 0801d82a, with the north rim in it)
`loop/evidence_joints_2026-12-25/where.cjs <checkout> <km/h>` and `goes.cjs <checkout>`, seconds each. 125 junctions, eye 1.07 m, 7.5 s.

- **At 100 km/h, 12 are short of 208 m; 2 of those are turning rounds, where it does not matter. All ten others are on the high roads.** None on the ring, the south loop, the valleys or by the stations.
- **At 60 km/h, which is what a mountain road is driven at, four still fail:**

| junction | at | sees, one way / the other | why |
|---|---|---|---|
| over the river, on the mountain road | -2106, -877 | **60** / 420 m | rock at the edge of the tar, 4.5 m too high, 31 m off, in a 62 m bend. Cleared: 120 m |
| the lookout's way back, on the mountain road | -1996, -863 | **110** / 340 m | rock at the edge, 6.3 m too high. Cleared: 160 m. Its own end climbs 5.6 % the wrong way |
| the spur road, on up to the corner | -3712, 2664 | 260 / **100** m | **half a metre of bank at the edge**, 43 m off. Cleared: 290 m, the cheapest of the four |
| **the new north rim, on the west rim** | 5394, -917 | 370 / **120** m | the west rim's own crest, 100 to 130 m past the mouth (Alpha, measured 06:39). It is the way in to his new road from the west |

**Corrected 06:42.** In my ring to the chair I gave rock as the reason at the west rim. I had not checked it, and it was passed on to him. Alpha did: with all rock within 40 m taken away one still sees 110 m; the crest hides the car. So clearing rock is no cure there. **Its mouth moves about 350 m up the west rim, to about (5358, -1259): 250 and 270 m of sight, 0.4 %**, 442 m of new road (Alpha's board rows; `handback/p-l406-rimbuild-A_2026-12-25.md` on a-l406-rec). `why.cjs` (06:44, same folder) asks the cause and tries the clearing; it finds the same crest at the west rim, and clearing changes nothing there. **For the other three it is rock beside the tar, and clearing does help:** "cleared" in the table is all land within 40 m of the main road taken down to its tar, the most one could do, not what one should.

- **Close together on the ring:** the drive-in's second way in and the south loop, 7 m apart across the road; the nuclear plant's road and station west's second way in, 14 m; the gate track and the road north, 43 m across. Papa had found all three by eye (`p-l406-out/meet/kinds_ring_hub.md`): each is one place.
- **Longest with no way off:** the north rim 21.1 km, the west rim 10.0, the east rim 8.3.
- **Getting about:** by road the middle pair of twelve places is 1.8 times the straight line. The longest way round is hub to the mountain lookout, 8.2 km for 2.0 straight; that is a climb and may be meant.

## What this measure does not see
- Buildings, rocks, plants, rails and signs: the land only. A junction it passes can still be hidden by a wall or a sign.
- Which way he likes to drive, and at what speed: his.
- Crossings where two roads pass through each other are not junctions to it, so the old side streets of the town read as not joined. They are.
- **Not found:** any studio's account of where junctions go in an open world. The Midnight Club II designers' diary refused the reader; a search summary of it says side ways are placed so a player can choose at speed. Not read, so not leaned on.

## To do (D's build, with the junctions)
1. Before a junction is drawn, run `where.cjs` on the branch at the road's own speed, and move what fails.
2. The four above: the north rim's way in from the west moves, to Alpha's place; the spur road gets its bank trimmed; the two on the mountain road lie 111 m apart and are looked at as one place.
3. The north rim: pull-offs where the view is, one every 3 km or so, from the real highway 95 stop. **Where they go is his to point at**, or his to find by driving it.
4. The two scripts become one bench beside `road-joints`.

**Wrong if** he comes to a junction that passed and says he could not see it coming; or he misses a turn he wanted, twice in the same place.

[1] gamedeveloper.com/design/racing-level-design-the-rally-case (about 60 % read) · [2] FHWA classes, search summary only · [3] TxDOT Roadway Design Manual 4.11, table 4-25, read whole; "as flat as possible" from its search summary · [4] Iowa DOT 6D-1, table 3 · [5] Iowa DOT 2A
