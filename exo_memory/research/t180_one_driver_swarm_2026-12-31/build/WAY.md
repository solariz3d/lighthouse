# WAY: outside the game the driver goes round all three tracks from standing, whole laps, with one car file each, a road and a table; it still does with 0.75 of the hold, or a nose at 0.6 of its speed. With a nose 0.1 s later than told it falls

In the tree: `driver/one/t180_way.lua`. **Never been in the game.** All figures: I ran them (checked) unless marked.
Tried in: `car.lua` itself stepped 200 times a second (the car the table was made from, but with its whole hold), `t180_stick.lua` as the hands, lateness and stick speed as CAR measured. No gears, heat, bumps, springs; flights are a straight throw and `t180_air.lua` was not in it. So: it shows that choosing works, not that the car does it.

## Whole laps, standing start (tables: TABLE/for_join, k_sakura_speedway, k_centrifuge; car: for_join's, CAR/car_all_<id>)
| the car is other than told | Thunderhead | Sakura | Centrifuge |
|---|---|---|---|
| as believed | 113.3 s | 194.9 | 286.8 |
| holds 0.8 / 0.75 (it counts on up to 0.9) | 117.7 / 120.1 | 196.3 / 198.0 | 280.6 / 282.6 |
| nose at 0.6 of its speed | 114.3 | 194.0 | 288.3 |
| 0.06 s later than told | 114.5 | 197.2 | 286.3 |
| 0.6, 0.05 s later and holds 0.85, together | 115.8 | 193.7 | 277.7 |
| **0.1 s later than told** | **lost, row 6600** | **lost, 2811** | **lost, 9050** |
- Our best in the game: 128.16, 206.13, 298.43. **These here are no promise.** One start each.
- Centrifuge is slower with the full hold than with 0.8: the choice there is not the best yet. Not looked into.
- Thunderhead as believed: brake 20 s, off 14, flat 15, override 64; nose over 20 degrees 56 s; 355 changes of foot.

## Starts all over the road: 29 a stretch, 6 m to either side, 0.75 / 1 / 1.1 of its speed there, nose 14 degrees out to either side, or going 5 degrees aside. Lost:
| | Thunderhead 300-1100 | 1600-2400 | Sakura 7000-8200 | Centrifuge 2100-3300 |
|---|---|---|---|---|
| as believed | 5 | 0 | 0 | 4 |
| holds 0.8 | 8 | 1 | 0 | 7 |
| nose at 0.6 | 9 | 3 | 0 | 5 |
| 0.06 s later | 7 | 7 | 0 | 5 |
| 0.1 s later | 8 | 4 | 7 | 7 |
- Centrifuge: 9 more starts were off the road from the first (it begins 4.5 m to that side), not counted.
- Of the 9 lost as believed the table itself gives 8 up at the start: 11 to 22 s over the best of their place (`doomed.js`). The ninth, 6.5 s over.

## What I had to find out: a move is a nose to go to, not a turning held for a moment
1. **"A turning held for 0.08 s, then the table" falls at the first bend** once the hand is as slow as a hand is (3.1 sticks a second: half a second and more from side to side). The table knows no hand; it takes a swing for possible that is not. With an endless quick hand the same driver went round.
2. Now each move is: bring the nose to 0, 9, 17, 26 or 33 degrees to either side, or near where it is going, and **let the hand come to rest**; one foot for 0.09 s, then another; 0.36 s in all, then the table. That cured it, and was quicker as well.
3. The stick is reckoned as a stick, so lifting while it is still in throws the nose out in the sum too, as in the car file.
4. The foot tells at once, the nose late: rolled on once for each foot (TABLE's word). With that and the stick reckoned as a stick, foot changes fell from some 1290 to 560 a lap on the stand-ins.
5. **It sees how much the car holds just now** (its way's bending beside the file's, over 0.5 s) and counts on 0.92 of that, never on more than the file allows. On Sakura (stand-in files) starts lost with 0.8 of the hold: 61 of 66 before, 5 of 29 now (not the same set of starts). By state, no place in it.
- Tried and thrown out: the same for the nose's speed (no better); a longer look, 0.56 s (slower); more pull off the edge (falls more).

## State (checked, `states.js`)
lights, road, air (landing too), lost as SHAPES 5 says; run-up is road. 1.5 and 2.5 m past the edge at 216 km/h it comes back by itself; 5 m past going out, or nose 100 degrees: lost. `w.foot` is 0 and `w.rate` 0 when lost.

## Cost
- LuaJIT, the 56 MB Thunderhead table, 333 steps a second: **0.060 ms a step on the whole**, 0.085 with JIT off. One choice, spread over 7 of 10 steps, is 36 moves of 8 car steps each: some 0.6 ms (reckoned).
- The clock there counts whole ms, so **the worst single step is not known**. The first choice after the lights or a flight is made in ONE step, about 0.6 ms. If it is too dear in the game: `data.way = { STEPS = 6 }` or `{ EVERY = 0.05 }`.

## For the others
- **JOIN:** needs from `s` each step: `dt, row, d, v, psi, nose, press, right, left, isStarted`; `w.phase` before. `data.way = { .. }` tries other figures. It passes on ten numbers from `road:at`, so ROAD's `twist` and `bowl` count here as soon as they are in the reader and in `car:step`. Give it each track's own car file (CAR's page).
- **The first thing to read off drive 1: is the nose 0.1 s later than `late` says?** That is the one fault that fells it everywhere. If so: put it in `late.dead`; told, it is planned for.
- **HANDS:** on light wheels the nose trembles by some 2 degrees at 2 to 3 a second on Sakura and Centrifuge (486 and 670 small turns a lap; 149 and 240 with a slower nose). Your loop and mine together; which one, not looked into.

## Weak, not done
- It counts on the hold it felt over the last half second: over a crest or onto other tarmac that is late.
- Never asks for more than 33 degrees (CAR: hardly known beyond). His way goes past 40.
- Heat and gears are not foreseen: where the foot part holds the override back, the choice still counts on it.
- Settings chosen on some of these same stretches (the three laps were run after, not chosen on). No test in the tree: a fault shows as a fall in `laps.js`.

**Wrong if** in drive 1 the car is over 1.5 m or 5 degrees from `p_d`, `p_nose` when the lateness is over, or `foot` changes over 5 times a second for long.

## Again, in `C:/consonance-scratch/lib-swarm2-1231/WAY` (R = the folder above, `ROADS=$R/ROAD/out/` for Sakura and Centrifuge)
`DIR=$R/TABLE/for_join/ CARF=$R/TABLE/for_join/car.json node laps.js th 9640` · `.. node grid.js th 300 1100` · `.. node doomed.js th 300 1100 260` · `.. node states.js` · `.. node jit.js` · one run told every 20 steps: `.. node one.js th '[300,-6,73,0,0]' 1100 '{}' '{}' 20`
