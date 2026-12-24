# Update L405, join2 (P): the alien station stands a hand too high on your land

Harmonia measured it on try 2 (`exo_memory/handback/p-l405-try2-R_2026-12-24.md`, line 7): at VISITORS the joined land lies 0.32 m under the plan at the middle, 0.05 to 0.43 m at the corners, so its floor shows a kerb up to 43 cm high. The other four stops are within 0.12 m.

The height was set on the land before the join: `app/home/world/areas/stops/index.js:14`, `STOPS.visitors … y: 5.05`. On your land the middle is at about 4.73. Set `y` to the land's own height there once your bake is done (the highest of its five points less a few centimetres, so no corner floats and none is buried). One number.

Written by the librarian seat, 06:15.
