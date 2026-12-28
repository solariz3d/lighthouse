# How he takes a T-180 corner: the line, the road and the foot (librarian, L, 2026-12-28)

Kept at his word, 05:30: "I think you should journal this so it doesnt evaporate, you need this understanding for the AI driver, even if it is already rlly good now."
For whoever works on our driver. Nothing here is an order; the driver stays plan only until he says.

## His words, in order (L, 2026-12-28)
- 05:18: "it isnt just the track, its the geodesic, the fastest line around it"
- 05:20: "even on test track, the edges are slighlty banked more to help"
- 05:22: "the fastest line on those corners is the one where you scrub the least amount of speed by turning the least you can to stay on the track."
- 05:23: "the higher line is often the fastest in almost every case even if its longer because you keep more of your speed than someone turning harder for the shorter inside line, it changes how you think about the optimal racing line since its like pseudo 3d"
- 05:28: "you need to stay on the gas in some corners to stay on the track, as it gives you more grip and downforce. Comparing it to real motorsport, it is like a rally driver in an AWD powerhouse, keeping the throttle pinned in a turn to keep up the traction in the direction they point the car"
- Said before, 12-04 04:25: "into a heavily banked corner, the fastest line would be on the outside riding the banking" (`briefs/t180_export_ai_line.md`:257).

## The understanding, in four lines
1. **Which height, not only where to cut in.** Every height on a bank is a corner of its own. Take the one that needs the least sideways pull, and count the longer way against it.
2. **Brake before the turn.** In it: nose in, foot down.
3. **The push is part of the steering.** With the nose 31 degrees in, about half of it (sin 31 = 0.52) points across the path, to the inside. Lifting takes that away, and the speed that presses the car on the road goes with it.
4. **So slowing down in a corner can be what makes it fall.** When it runs wide, more nose and more push come before the brake.

## Measured: his lap of the test track (82.497 s, the old Mach 6)
| sideways pull | km/h (median) | nose into the turn | foot flat | on the brake | foot flat, speed changes |
|---|---|---|---|---|---|
| 0 to 2 g | 407 | 1 deg | 69 % | 23 % | +49 km/h a second |
| 2 to 5 g | 346 | 8 | 73 % | 17 % | +32 |
| 5 to 9 g | 323 | 25 | 76 % | 12 % | +11 |
| 9 to 14 g | 361 | 31 | **84 %** | 8 % | +9 |
| over 14 g (151 moments) | 327 | 45 | 76 % | 17 % | -27 |

- The bank grows to the edge everywhere it was cut: 43 degrees at the high edge, 25 in the middle. He is on the high half 84 % of the time.
- Run again with `bench.js use lap-forces` (made tonight; it takes any lap and any track). The figures said to him at 05:23 left out speeds under 216 and over 576 km/h, so they differ a little (+36, +3, +9); they say the same.
- **Not shown:** one lap, one track, the old car. Gear and boost are not held apart. That the push does the turning is worked out from the angle, not measured by itself.

## What the record already had
- December's guess, never tested: a nose held 20 to 30 degrees in points the push into the turn, and one near the path cannot (`briefs/t180_export_ai_line.md`:293). Then, on Thunderhead's 8 heavy banks: he 18 to 66 degrees in, our driver 3 to 15.
- The car's maker says it too: the override is used in turns "for extra cornering force under high drift angles" (same brief, :325). The turbine gives more only above about 36 degrees (:353).
- **The limit of line 1:** the bank cannot do all the turning. In 8 heavy banks he needs 5 to 17 times what gravity gives along the road, so there is no line without steer, only one with less. The least tyre load lay about 3 m under the outer edge; he rode 2.9 to 5.7 m under it (`handback/p-l293-least-steer-C_2026-12-05.md`, brief :289).

## Where our newest driver differs (the new car, D987)
- **It holds the push back exactly where he stands on it.** On Centrifuge's held banks: 390 to 470 km/h with 679 asked for, because the driver asks the jet for only 0.4 there (`handback/p-d987-newcar-B_2026-12-27.md`, item 5, its own "weakest").
- car21, on the old car, spins in right-handers it brakes hard for, cause not known (`handback/p-d987-tracks-P_2026-12-27.md`, item 8). Braking while turning is what he does least. Worth looking at together; not shown to be the cause.
- "too heavy and scared on the brake" (his, 12-04, brief :270) was an older driver. Whether the newest still is, and how far in its nose points, nobody has measured.

## To try, smallest first, when he opens the driver again (mine)
1. Read the newest driver's own records for the table above, beside his. No game needed.
2. On Centrifuge's held banks, ask the jet for more than 0.4 as the pull grows. One change, one run.
3. Nose angle as a target that grows with the sideways pull (his: 8, 25, 31), the brake done before the turn.
4. Score a line by the pull it needs over the whole corner against its length, at every height of the bank.

**Wrong if** full push on the held banks makes it no faster or throws it off, or a driver with its nose further in loses more speed for the same turn than one without.
