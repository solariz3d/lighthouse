# The third line: what the papers say about two racers changing each other, and how to test it (librarian, L, 2026-12-30)

HIS, 12-30 00:37: "i want to test the theory, of the third new line, look into the research, then we scale from 2 ai drivers on ward for an organic race". The idea, his, 12-05 04:47: "Say two AIS are racing each other, depending on their line, create for both of themselves a new third line that emerges from the interaction between" (`briefs/t180_export_ai_line.md`:337).

**read** = the paper's own text, in the parts named; **abstract** = that only. December's notes and `loop/plan_driver_line_among_others_2026-12-28.md` had abstracts and search extracts. Nothing here was run by us.

## What holds
1. **It has a name and it is not dodging.** **read** Rowold 2023, https://arxiv.org/abs/2310.00766 (introduction, examples): planning round a guess of the other "neglect[s] the reciprocal nature": the other answers what I do. His settled pair is one where neither gains by changing alone (a Nash equilibrium).
2. **Looking ahead beats only reacting.** **read** Spica and others 2018, https://arxiv.org/abs/1801.02302 (results): two simulated drones, 900 races. The one that only reacts to where the other is now lost every race it was in. The planner that expects an answer, when slower and ahead, kept its lead in most; when faster and behind it passed in about 30 %, too careful, for it expected to be blocked.
3. **There is not one third line but several.** **read** Rowold: the same two cars, the same goals, another starting guess: once the other swerves, once it blocks. **read** Prignoli 2025, https://arxiv.org/abs/2508.20203 (introduction): several can exist, and which one comes "often depends on the initial conditions". So no two races alike, for nothing. The price: a chooser that starts afresh each moment can jump between them and dither.
4. **Who gives way is a setting.** **read** Rowold: the more the other minds touching, the more the first keeps its course and the other swerves. That is character, as a number.
5. **A bank is a place to pass.** **read** Ögretmen 2024, https://arxiv.org/abs/2403.18643 (results): on the banked Las Vegas oval, the planner that knew the bank passed in the turn at the first chance; the one that took the road for flat followed and passed on the straight after. A new best line from where the car is, made while driving, was quicker with others about than the old one kept. Simulated; the others' ways were given to it exactly.
6. **It comes out by itself where the only goal is to win.** **read in parts** Pasumarti 2025, https://arxiv.org/abs/2512.11781: passing, blocking and keeping clear came without any reward for them. Two drones, learned. **read in parts** Geles 2026, https://arxiv.org/abs/2605.22748: the same with four, real ones, a human champion among them.

## What scaling costs
- **A master of the duel fails in the crowd.** Geles: "Strategies that master a duel, lose in multiplayer". Theirs, taught with four, brought about 90 % of a race home at four and 56 % at eight. So every added car is a test of its own; ten is not two, five times.
- **abstract** RAPID 2023, https://arxiv.org/abs/2305.00579 : one sum for all in place of one each, three drones. **abstract** Kalaria 2024, https://arxiv.org/abs/2412.08855 : three cars, simulated. **NOT FOUND:** anybody with ten cars and this kind of planning, or a study of two human racers' lines side by side.

## Two ways to build it
- **Choosing among ways, each answering the other's** (points 1 to 5): fits a car's own script and the plan of 12-28, needs no teaching. Taken.
- **Learning by racing itself** (point 6): the most organic, and it needs a quick stand-in for the T-180 outside the game, driven many thousand times. We have none. Later, if at all.

## The test (mine)
The same road, the same two starts, three races:
| | car A | car B |
|---|---|---|
| 1 | alone | alone |
| 2 | awake | a recording of its lone lap: it is there and cannot answer |
| 3 | awake | awake |
- **Race 2 is dodging. Race 3 against race 2 is the third line.** Lay A's path in 3 over A's in 2.
- Beside it the lone lap driven twice: how far the line differs with nobody there.
- **It holds if** both paths in race 3 differ from both the lone laps and from race 2 by clearly more than that, and other starts give other lines.
- **It fails if** race 3 comes out as race 2: then B's being awake adds nothing, and we have cars that dodge.
- First on a computed road seen from above, two points with the car's limits: minutes, no game. Then two real ones on a wide banked track without a jump.
- Then 3, 4, 6, 10, then him among them. The next only when the one before races without weaving and without leaving the road.

## Against our own pages
- December's "only the car behind moves" (`t180_driver_reacts_to_other_cars_2026-12-03.md`, D) forbids the third line. The rule of 12-28 replaces it: can I still have my line? Its order stands: the road first, contact sooner than falling off.
- **Before a pack jumps:** in O-8c it spun after three of seven jumps (`librarian/2026-12-30.laptop.md`). No jumps in the first test.
