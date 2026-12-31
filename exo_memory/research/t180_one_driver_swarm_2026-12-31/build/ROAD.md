# ROAD: one command makes the road file of any track, and his drives lie inside its edges

**Works now:** `driver/one/road.js`: from a track's name to its road file, nothing set by hand. Five tracks made, two of them (test track, Hazenloop) not among our three. But for his falls he is outside the edges 4 times in 141 drives, by 0.2 to 0.5 m for up to 0.2 s, less than half his car's width.

**The files, take these:** `C:/consonance-scratch/lib-swarm2-1231/ROAD/out/t180_one_<id>_road.txt` and `_road0.txt` for the three. Same line and rows as JOIN's stand-ins (drives 2, 3, 4), same shape. Test track and Hazenloop: `ROAD/out2/`.

## FOR JOIN, CAR, TABLE, WAY: two numbers are missing in SHAPES, and they are worth it
A car that crosses a leaning, twisting road is pressed otherwise than one that stays at its `d`. The eight numbers know only the second.
| press by the file less his own, evened over 0.4 s, g | off by, 90 in 100 | 97 in 100 |
|---|---|---|
| Thunderhead, eight numbers / with the two | 0.89 / 0.55 | 1.58 / 0.76 |
| Sakura | 1.49 / 0.60 | 2.72 / 0.91 |
| Centrifuge | 1.20 / 0.52 | 2.62 / 0.76 |
- **What to do:** in `shape.js` put `'twist', 'bowl'` at the end of `COLS` (and the same in `t180_read.lua`). `road.js` fills them already, by name; then make the roads again (a minute for the three).
- **In the car's step:** `P = max(0, (press * c*c + 2 * s*c * twist + s*s * bowl) * v^2 + down)`, with `s = sin psi`, `c = cos psi`. Both 1/m.
- I did not touch those files. Tried with the two added in my own check (`verify.cjs`), written and read back.
- CAR: fit with this press, else the hold takes up the road's error, most where he crosses the road, that is in his throws.

## Why the press was 1.5 g off at one place in ten (checked)
1. **Most of it is his car, not the road.** The press on him was taken over 0.12 s, and the body swings on its springs: its height over the road goes 0.15 to 0.65 m in fractions of a second, 18 g and then none (`ROAD/press_th.png`). With the body's own swing added, 10 to 90 in 100 goes from -1.6 .. +1.2 to -0.6 .. +0.25 g on old Thunderhead replays. Evened over 0.4 s the road fits.
2. **The rest is the direction,** the table above.
- Not the cause: the way the mesh is evened (4 to 12 m tried: no difference).
- **So the file gives the road's press; the load on the wheels swings round it by several g for a quarter of a second.** Nobody's sum has that, but `ride.js` can.
- Left over: my press is 0.1 g too high in the middle. Not looked into.

## Figures (checked: I ran them)
- **Edges:** `inside.cjs`, all drives of the pack with rows. Thunderhead 60 drives, 62,593 moments on road; Sakura 80, 46,708; Centrifuge 1, 16,118.
  - Goes out and comes back: 2, 2, 0. Goes out and is gone: 54, 63, 1 (the drive ends there in 98 of them; the rest are next seen elsewhere or lower).
  - Where he falls his middle crosses my edge at road height, to the centimetre (row 7422 in the replay of the 101.2 s lap, after the lap).
  - He stays 0.8, 1.2, 1.7 m from the edge in 99 of 100 moments, 4.8 to 5.9 in the middle. So `half: 1.0` fits.
  - Test track: 7,424 moments, none out. Hazenloop: 21,678, one stretch of some 20 m out (row 1091, up to 1.4 m, the car then 0.5 to 1 m up, and back) and one fall.
- **Wide:** Thunderhead 20.6 m, Sakura 28.4 (28.0 at the narrowest), Centrifuge 24.7 (24.4), read by themselves. Thunderhead's edge has true steps of about 3 m where strips of road begin and end.
- **Which of two roads:** second one within 60 m over or under the line at 750, 125, 289 places. His 10,906, 263 and 513 moments there: ALL within 1 m of the one I took, his height over it 0.0 to 0.55 m as everywhere. Nearest second one 0.6 m (Thunderhead's underside), 0.9 m (Centrifuge row 29920).
- **Turning:** the file's bend and his way across it give his measured turning to -0.3 .. +0.45 g in 80 of 100, middle 0.01 to 0.02.
- **Loops and walls:** the road's own frame throughout; where the road hangs over, his press fits to -0.4 .. +0.35 g (Sakura 116 moments, Centrifuge 435). A made-up loop with a second road 1.1 m below: right.
- **Lips:** Thunderhead 5322 to 5502, Sakura 17967 to 18100, Centrifuge none; from the line's file, against the mesh: road ends at 5326 to 5328, begins at 5502 to 5504. Hazenloop's seven found.
- Time: 7, 12 and 37 s; a new track without a line: test track 24 s in all.

## Found and mended on the way
- A raised rim (fold of 14 to 30 degrees) was taken for the road's end: he was "outside" for 1,378 moments on the test track. Now a fold ends a road from 30 degrees. The three tracks did not change.
- A seam in one single cut looked like an edge (Hazenloop row 23988). Now laid between its neighbours.

## In road.js besides
`make, save, load`, `mend(road, misses)`: misses `{ row, d, what, by }`, `what` a column's name or `left`/`right`. Fades over 12 m along, 4 across. Only tried in the test. `road_test.js`: a leaning bend, a mend, a loop with a road under it.

## Weak, not done
- **Walls:** the edge is where the wall stands. The car's nose reaches out 3.2 m, so 1 m is too little beside one. Thunderhead has them at 88 of 2,400 looks, the others none. The table should keep further off there; the file does not say which edges are walls.
- Road wider than 30 m to one side is cut at 30 (Thunderhead's start only).
- The rows are of our driven line, not of the road's middle: it lies 5 m from one edge for long. Good for the air part, which has the same line.
- Edges are those of the mesh. Whether each strip is worth driving (Thunderhead's flat inside, where he never goes) the table must find.
- No drive of ours was laid on it, only his.

**Wrong if** a drive of ours falls inside the edges with the press as told, or is on road at a place the file calls off.

## Pictures (looked at): `ROAD/` th.png, sa.png, ce.png, tt.png, hz.png (from above and unrolled, his drives in red), press_th.png
## Run again, in `C:/consonance-scratch/lib-swarm2-1231/ROAD`
`bash mk.sh [th sa ce]` · `node inside.cjs th [list]` · `node verify.cjs th <tsv names>` · `python draw.py <id> out paths_th.json th.png` · `node C:/consonance-scratch/l-one/driver/one/road_test.js`
Any track: `node driver/one/road.js <track id> <out folder> [--lines <folder with its profile and up>] --tree <builder tree>`
