# Update, L416: every run starts on the grid (librarian, L, 12-30 02:1x)

FOR: Alpha, Bravo, Echo. The packets stand; this says how the runs that are left begin.

HIS, 02:05, watching: "they need to start from the grid like i said, they keep spawning pitlane, and i think, i think their launch is a bit too slow and does the swing still"

1. **Every order still to run has `"start": "grid"`.** Bravo: `B-1b-both-choose` waits with none; put it on the grid or take it away, since `B-2` is the same from the grid. Echo: the races and the film too, one car alone as well.
2. **The slow launch, checked in the records.** Today's driver on the grid (E-3, car 1) took the pits' way out (mode 6): `pitStart` asks only whether the car is within 6 m of the pit line and over 6 m from its own line, and that place on the grid is both. It held 60 km/h for some 3 seconds. Alpha's grid car (A-4) did not: straight from its place, about 200 km/h some 2 seconds after it moved. Alpha: does anything keep a grid place near the pit line of ANOTHER track from being taken for a box? If only the distance does, ask for the start itself.
3. **A car put back by the game comes back in the pits** (A-4's log, both cars, later in the run). He may see that as a pit start. Echo: say in the hand-back why they were put back.
4. **The swing** is in this seat's hands, not yours: more damping of the nose on straights, by speed, in a copy of Alpha's grid car (`cars/l_d416_grid`, one change in `updateSteer`), order `L-2-settle-grid`. It runs first when the game is free. If it holds, the lines come to Alpha as a change. Nobody builds it twice.

SOURCES: `runs/E-3-today-two-grid/rec`, `runs/A-4-grid-both/rec`, `cars/l_d416_settle/data/t180_driver.lua`:1364-1378, `C:/consonance-scratch/a-l416/driver/race/hook.lua`:47-78
