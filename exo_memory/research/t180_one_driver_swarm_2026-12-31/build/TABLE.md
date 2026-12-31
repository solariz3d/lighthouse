# TABLE: one command makes the table of seconds to go for any track; driven by itself in the car it was made for, it gets round Thunderhead, Sakura and Centrifuge

**In the tree:** `driver/one/togo.js` (201 lines), shapes as SHAPES.md 3. **The picture for him: `TABLE/thunderhead_first.png`.** All figures: I ran them (checked) unless marked. No game, no window.
**Everything below is the table driving a car of its OWN kind.** It shows that the table is right for its car file, not that the car file is right. That is WITNESS's and drive 1's to say. No lap time here is for him.

## For JOIN: load these
`C:/consonance-scratch/lib-swarm2-1231/TABLE/join_<id>/`, for each of the three: `car.json` (CAR's `car_all_<id>`), the road (ROAD's `out/`), the table and its pieces, made together. Never mix them with others. The car as text for the game (`t180_one_car.txt`) is not in there: `shape.carText`.
`for_join/` is the older Thunderhead one (CAR's kept-out car, dearer unsure nose not in it). Use `join_..`.
| | places | MB | made in | speeds reach | reckoned lap, nose late (hold as it is / 0.85 of it) | foot: brake, off, flat, override | nose over 20 / 33 deg | least room |
|---|---|---|---|---|---|---|---|---|
| Thunderhead | 592 | 54 | 93 s | about 690 km/h | 110.2 / 110.2 s | .19 .16 .08 .58 | .44 / .18 | 1.6 m |
| Sakura | 1352 | 136 | 150 s | 720 | 181.3 / 181.0 | .18 .07 .10 .65 | .29 / .05 | 1.7 |
| Centrifuge | 2270 | 138 | 133 s | 740 | 266.5 / 262.5 | .10 .10 .10 .70 | .36 / .02 | 2.4 |
- Two laps each from 216 km/h at row 100; the second is the one in the table. His on Thunderhead: .12 .07 .57 .24, nose over 20 at .33.
- PROBE had 145 MB in the game: so the maker keeps under that; on Centrifuge the speeds lie 10 m/s apart for 6.5.
- With 8 threads, others beside me.

## What it does
- Places every 16 m, 13 across x speeds x 13 directions x 9 noses; 4 feet x 5 ways of the nose (by rate, of CAR's `swing`). True edges from ROAD: a wall, dear from 2.5 m before it.
- Counts on the car's own caution (0.8 to 0.9). Where the car file knows little, a second costs up to 0.25 s more: over 33 degrees fell from .35 to .18 of the lap, and the lap was no slower (111.1 to 110.2).
- The lap is closed: eight stretches at once, each begun 1600 m past its end. With 1000 m, 0.7 % of the useful states were over 0.1 s off one begun at 2500, most in the long spiral; 1600 itself not measured.
- The jump is a cut: a straight flight with the air's press, the seconds of it, 0.25 s straight on after it, and the table of the landing read there. His five flights fall at 26 to 32 m/s2, mine reckons 29 at that speed.
- How fast a track can be driven at all is reckoned first, and the speeds reach past it. With 155 m/s as the end it fell on both fast tracks.

## Is the table right?
- **It keeps its word:** seconds promised for a lap against seconds driven by its own car: 111.9 / 110.7 (`loss.cjs`). Before two mends it promised 98 and drove 110.
- **Not blind to a miss:** 48 places round each track x 7 kinds (2 m left or right, 10 % quick or slow, nose 12 deg out, way 3 deg off, none), 900 m each, nose late: 0 of 336 lost on each of the three. With 0.75 of the hold (Thunderhead, the table before): 2 of 336; with 0.65 it lost its lap at row 3010. So the test can fail.
- Read by `t180_read.lua` it says the same as in JS, to 0.000005 s at 300 states.

## Bugs found on the way, worth knowing
1. **Straight lines between points cost seconds.** A finer table drove 98 to 102 s where the coarse one drove 107 to 111 (same car, stand-in road), and places at 8 m for 16 made it WORSE (120). Mended by taking the curve's own bend off, never beneath the least point near it. So: do not halve the places, make the speeds and directions finer.
2. **The foot tells at once, the nose late.** Rolling on with the foot of before and then choosing a new one made brake call for gas and gas for brake: 560 brakes a lap. Roll on once for each foot. WAY does so already.
3. The flight's seconds after landing were added with the wrong sign. Mended.

## What the picture shows
It throws in the same bends as he does and brakes before the same ones. Nobody told it where. But the car file is learnt mostly from his drives on this very track, so part of that is his car speaking, not a proof.
**Not his way yet:**
- **Override .58 of the lap, his .24,** and pressed with the nose over 30 degrees .71 of that time. His word is near straight. By the car file it pays; CAR says override past 25 degrees was seen only 21 s, from him alone. Heat: our drives with a third of override stayed near 500 to 600 K of 1740 (seen); held all the time some 700 (reckoned from a rough fit). If he wants it less, `press=` is its price; I set none.
- It still dabs: about 80 brakes a lap, many very short. `STILL` in togo.js and WAY's own W.FOOT hold that down; at 0.02 it became slower.
- In the long spiral its nose is at 25 to 30, his at 17: it carries more speed or less grip than he there (not looked into).

## Not done, weak
- No test in the tree for togo.js; `loss.cjs` and `starts.cjs` are the checks. Laps on table files for the grid start: lowest speed in the table is 43 km/h, under that it reads as 43.
- After a landing the car is taken as whole after 0.25 s; the jacks' lift at the lip is a guess (12 m/s at most). No upper speed for the jump beyond what the next bend allows.
- Gears, heat and the turbine's lateness are not in it.
- Thunderhead's friction, 0.82 against 1.0, is in through CAR's file per track.

**Wrong if** in drive 1 the car is over 2 m or 10 km/h from where it was foretold a second before; then it is the car or road file, not this. Or if WITNESS's strange cars fall where this one never does.

**Again** (in `TABLE/`, O = `C:/consonance-scratch/l-one/driver/one`):
`node $O/togo.js <car.json> <road folder> <id> <out> [every=16 np=17 nb=13 unsure=0.25 press=0 ..]` · lap: `ON=.08 node drive.cjs <car.json> $O/car.js road <id> <table folder> 1 [share]` · misses: `node starts.cjs <table folder> <car.json> <id> 1 [share]` · promise: `node loss.cjs <table folder> <car.json> x 1` · picture: `node lapxyz.cjs <table folder> road <id>`, then `python pic.py <table folder> thunderhead_first.png` (after drive.cjs, which writes the lap)
My own trial tables I removed; `c1`, `k`, `for_join` and the three `join_` are left.
