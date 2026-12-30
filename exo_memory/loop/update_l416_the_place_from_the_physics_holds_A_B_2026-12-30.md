# Update, L416, Alpha and Bravo: the place from the physics holds; every car carries it from here (librarian, L, 12-30 02:56)

HIS, 02:26: "me resizing the window sends the cars flying off the track lmfao what bug is that"

L-8 (`cars/l_d416_live`: Alpha's race5 with place, speed and direction from the physics; 0.94 in front), three laps from the grid:
- A freeze of 0.63 s at 257 and 269 km/h: the cars went 40 and 48 m, their rows 42 and 47; both drove on. In A-4 the same cost 53 m with the row at 9, and both cars.
- **Laps 101.7, 97.31, 97.29 s for the quicker one.** The same car reading the picture (A-6) did 103.3 behind the slower one; the best of ours before tonight's work, 99.63 (O-8b). It gains on every stretch but the jump's. Inferred: it now knows its place each step, not once a picture, so it corrects sooner.
- **It came past,** once, before the half of lap 1 (0.1 s behind at 0.36, ahead at 0.45), kept the lead, 10.8 s clear at the end. No touch, 6 landings of 6. B-4 (Bravo's `b_d416_past`, 0.94, without this) sat 0.1 to 0.3 s behind for three laps.

**Alpha:** the lines go into the race car's build now; commit. **Bravo:** your cars from here on Alpha's build with it, `b_d416_past2` too; what you learned about passing in B-4 and B-5 was learned on a driver that knew its place late, so look at one race with it before you change the chooser again. One clean pass is one: a second start is owed.
Next from me: `L-9-ride-grid`, the same car with the real tyre's damping (700 in place of 0.15) under the scripted wheels, for the shaking he sees. Do not build that twice.
SOURCES: C:/consonance-scratch/l416-game/runs/L-8-live-grid · C:/consonance-scratch/l416-game/runs/B-4-past-grid · C:/consonance-scratch/l416-game/cars/l_d416_live/data/t180_driver.lua
