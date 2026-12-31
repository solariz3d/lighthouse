# L420, update: the network's third drive was stopped by the track, not by itself (librarian, L, 07:04, 2026-12-31)

HIS, 07:00, watching: "it was going good, then clipped on the track through the corkscrew [...]" and "so it was the tracks fault this time i seen it"

**The record bears him out** (`C:/consonance-scratch/e-l420-out/e_d420_t3g1.tsv`, read by me): Thunderhead, rows 4310 to 4316, 58.25 to 58.32 s. Speed 109.6 to 67.5 m/s in 0.07 s, some 60 g. Just before it all four wheels carry about 32 kN each, the stick stands at -0.2, the nose at 10 degrees. No tyre does that: the car struck something. 7 m to the right of the old line, x -15.2 y 45.1 z 180.4. The nose swings to over 90 degrees, and it still fights on for 2 s.
Near it: the swarm's driver was thrown at row 4289 tonight (`drivefell.read`); real-driver-1 had a wheel kicked at row 4436 once (Echo's page). real-driver-1's own line passes.

- **For the judging:** T3's drive counts as lost to the track. Do not teach against it, do not mend the network for it. The second drive (L0-end), wide on the left at 4544, is its own.
- **For the list (D):** a bench look at that stretch's mesh: is there a step or an edge, and where across the road? If a road file can say "the surface is broken here" for ANY track, by the mesh, the network may feel it as it feels width. **No rule for this place.**
- Not known: which part struck, body or wheel.

## 07:11, looked at the track itself
HIS, 07:09: "one thing about thunderhead, some of the curbs drop out or appear without connecting"
- **At this spot the curb's top is joined to the road and runs on without a step** (meshes `1ROAD_KERB_R.001`, `1ROAD_Underside.024`, height map 1 m behind to 6 m ahead of the car at 58.26 s). So the hit was NOT a loose curb end, as far as the meshes show.
- What is there: the road twists into a hollow. In the car's own frame the surface 2.5 m to the right climbs 0.33 m in the next 5 m, while 1 m to the left it sinks 0.07. The car came down the right side of it. **Inferred, not measured:** its low right front corner met the rising road.
- Not looked at: his loose curbs elsewhere. A first pass found curb faces standing across the way by row 471 (left, `1ROAD_KERB_L.006`), heights there not trustworthy yet (taken 4 m ahead on a bent road).
- For D: the whole lap, both curbs, every place where a curb begins or ends and how high the step is; and where the road twists faster than the car's floor can follow. Scripts to begin from: `research/t180_one_brain_2026-12-31/road_shape/` (`across.cjs`, `step.cjs`), to be made a bench there, not kept as scripts.

## 07:15, both edges, the whole way round
HIS, 07:12: "bro wym just look at thunderhead, and then the edges of the track all around it". Looked, every metre and twelve pictures. **He is right.** (The lines above about "loose curbs not looked at" are overtaken.)
- The curbs are 21 separate pieces laid beside the road, some 3 m wide, each cut off square: no taper. **39 places where the road gets 2 m or more wider or narrower within 2 m of way**, by `road_shape/edges.cjs`. Rows, left: 194 334 1724 1988 2819 3101 3156 3195 3287 3574 3708 5105 5699 6255 6838 7045 7134 7688 9027 9085 9101 9114; right: 193 226 355 1690 2620 2665 3452 3592 3722 4067 4145 4750 6313 7635 7765 8139 8690. (9027 to 9114 left not certain: the measure jumps there.)
- **The driver's map counts a curb as road:** middle width 18.1 m with no curb beside, 21.2 with one, 24.1 with two (`cmp.cjs`, against road2). So the network is told of 3 m that stop at a square end, and nothing says which part is curb.
- **For the road file, any track (D, Alpha's):** the width at a place is the least over the next stretch a car needs to come back in, so a curb about to end is already no road; or road and curb as two widths. Same rule for training and game, and it changes what the network is fed: with the next lesson, not into this one. **No list of these rows in the code.**
- Row 4311, the hit: the right curb there runs from 4145 to 4750 without an end, so what is written above for that place stands.
