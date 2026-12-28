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
- December's guess (answered in `loop/our_driver_how_it_works_2026-12-28.md`: not on our car): a nose held 20 to 30 degrees in points the push into the turn, and one near the path cannot (`briefs/t180_export_ai_line.md`:293). Then, on Thunderhead's 8 heavy banks: he 18 to 66 degrees in, our driver 3 to 15.
- The car's maker says it too: the override is used in turns "for extra cornering force under high drift angles" (same brief, :325). The turbine gives more only above about 36 degrees (:353).
- **The limit of line 1:** the bank cannot do all the turning. In 8 heavy banks he needs 5 to 17 times what gravity gives along the road, so there is no line without steer, only one with less. The least tyre load lay about 3 m under the outer edge; he rode 2.9 to 5.7 m under it (`handback/p-l293-least-steer-C_2026-12-05.md`, brief :289).

## Our driver beside this
**Moved, and put right, in `loop/our_driver_how_it_works_2026-12-28.md`** (05:35, at his word: from the code and the record, not from one line of a hand-back). What this page first said here and was wrong or thin:
- "never tested", of the nose turning the push: in our car the wheels push the way the wheels point, not the way the nose does, so it cannot, as it stands.
- "it holds the push back": the jet at 0.4 is the smaller part; the likely larger one is that its wheels stop feeling the road's load at 4 g.
- "more nose and more push" as the first try: December's car21 slid at nearly his angles and won nothing by it.
