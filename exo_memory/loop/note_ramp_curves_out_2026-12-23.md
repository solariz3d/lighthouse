# The hub's ramp curves out on to the roof (librarian, L, 2026-12-23 04:46 to 05:0x)

**HIS, 04:46:** "hmmm why does it have to be a straight line anyway? why cant the spiral ramp curve with the entry of the circle shape of the whole structure, you know?"

- **Branch** `lib-ramp-curve` in `C:/Users/zackn/Downloads/t180-track-builder` (worktree `C:/consonance-scratch/lib-railgap`): **8b9395cf33f661021fb4f4805d2a95b035d93721**, on top of the railing fix 542fc29. **Waits for his word:** it takes 11 of the roof's bays (104 to 93 with 14 cars), and that is his to weigh. It is NOT part of L403's landing.
- **The shape:** one circle, 23.7 m, that touches the spiral's (16.2 m) and, half a turn on, the roof lane's (31.3 m). `hub/sizes.js` `spiral.landing`: `point`, `turnAt`, `angleAt`, `from`. Before, the tangent met the lane at about 59 degrees.
- **With it:** the lane's walls, rails and lit lines run on until past the planter; the planter tapers behind them and is planted; the dark road lies on the roof and thins out into it; arrows both ways round the roof; the spiral's shade on the floor counts the new piece.
- **Tests changed because the shape did:** `offWay` (hub-roof), the walk across the wall (hub-sizes), "the landing" (hub-garden), and `tools/hub-roads-probe.cjs`. New: a wall all the way round the drop, the planter behind the lane's walls, the lane never straight and ending along the roof's.
- **Checked:** roof 13, sizes 15, roads 11, garden 7 of 7 on the last code; shell 7 and the other hub and world files 280, before the last changes (the road's shader, the planter's ends, thicker planting in its tips). Merged with b-l403-shots dd184ff: idle, solids, daylight, roof and garden tests 82 of 82; only `CHANGELOG.md` conflicts. Looked at from seven places by day and four at night.
- **Not checked:** with real cars; the frame cost (one more draw, about 2,000 triangles); on his screen.
- **Wrong if:** he drives up it and it feels like a car park again, or he misses the bays.
