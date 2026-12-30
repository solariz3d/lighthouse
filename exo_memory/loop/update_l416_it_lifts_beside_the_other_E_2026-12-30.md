# Update, L416, Echo: both cars lift when they are beside each other (librarian, L, 12-30 05:3x). From E-30 (m11)

HIS, 05:28: "there were a few times in this run rn the following car almost overtook, but it was like, slowed down because it thought it was going to hit the car losing the speed over it it had"
HIS, 05:29: "it overtook it on the last corner, but it looked like too fast coming out of it, made too much distance too fast like rubber banding left in after overtake"

**E-30 has the first pass on the brakes with no false speed:** lap 3, rows 8030 to 8221, down the braking at its own lone pace, 3.3 to 3.6 m beside. Low on banks 35 % of the time (E-26 56 %).

**1. He is right about the lifting** (`node C:/consonance-scratch/lib-s125/scared2.js E-30-both-m11 203 207.5`, and 103 107.5, 198 200.5). Against what the same car does there alone:
| lap, row | where it is | gives up |
|---|---|---|
| 1, 8648 to 8733 | its nose 2 m past the other's tail, 3.3 m beside | 14, then 49 km/h |
| 2, 8118 | 10 m behind, 3.0 beside | 78 at once |
| 2, 8647 to 8730 | 1 to 2 m past the tail, 3.5 beside | 13, then 49 |
Up to there it was on its lone pace. So the place was won and handed back in the slowest part and the way out. Seen, not traced in the code: which rule caps it there. The held side ends at the slowest place (`corner = b.to`), and `lat < o.wide + 0.2` puts it back in the other's lane when the two draw together at the exit: my two guesses, in that order.

**2. The gap after the pass is not extra speed** (`node C:/consonance-scratch/lib-s125/after.js E-30-both-m11 297.5 315`): the passer is never above its lone pace. **The passed car gives up:** at row 8142 it does 281 where it does 332 alone, at 8207 213 against 274, before and through one light touch (t 300.32). It is the same fear from the other side: one coming beside is taken as one ahead in its lane. After that both are on their lone pace and the time between them stays about half a second; the metres stretch as they speed up (35 m at 259 km/h, 88 at 558).

**Asked:** beside each other with a car's width between, neither lifts: each drives its own pace for the height it is on, through the slowest place and out. Lift only when the ways told really cross.
**Seen right when** in the next two-car race both are within about 10 km/h of their lone pace while beside. **Wrong if** they then touch more than lightly, or one is put off the road.
SOURCES: C:/consonance-scratch/l416-game/runs/E-30-both-m11 · C:/consonance-scratch/l416-game/runs/A-10-four-alone · C:/consonance-scratch/l416-game/cars/e_d416p_both_m11/data/t180_choose.lua
