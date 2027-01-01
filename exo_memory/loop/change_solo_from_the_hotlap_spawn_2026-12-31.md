# Solo drives start from the hotlap spawn (librarian, D, 2026-12-31 21:5x). Joins `loop/map_the_turbine_2026-12-31.md`

HIS, 21:48: "you could start the solo ais from the hotlap spawn,. meaning they get a jump on the lap like i do in my times"

**What he will see:** a driver alone comes to the line already at speed, and its time stands fairly beside his 101.2.
REPLACES: for SOLO drives only, "every run from the grid" (`loop/update_l416_every_run_from_the_grid_2026-12-30.md`). Races, the fight and two or more cars stay on the grid.

**Checked**
- Ours start from a stand, his 101.2 is a flying lap. Worth 2.9 s on the OLDER driver (`research/t180_one_brain_2026-12-31/6.md`, section 1); not measured on the network.
- `AC_HOTLAP_START_0` is in the road files of all four: `thtrack.kn5`, `ertrack.kn5`, `centrifuge.kn5`, `sktrack.kn5`. One place each, number 0.
- The runner refuses it: `harness/tools/gate286.js`:147 to 151 takes PIT, or START when the grid is asked for. (Read in `a-d1002-ground`; the newest tree may differ.)

**Inferred, look first**
- The game gives place number n to car n. Ours is not car 0 (his empty car is), so `SPAWN_SET` alone may not put ours there. The harness already sets our car down on a chosen place at the lights (`handback/p-d1004-lastdrive-E_2026-12-31.md`, "How it is done"): the hotlap place's own position and heading, with the road's height, is likely the short way.
- The clock must run from the line, not from the green. If the game's clock cannot, time it by the record from line to line, and say so beside the figure.

**What must come out**
1. Solo drives from that place, by name, on any track that has one; a track without one is refused by name, not quietly put on the grid.
2. Practice gets the same start among its others. The first bend will be met quicker than from a stand, and it has thrown this driver before (`loop/collation_d1002_first_bend_2026-12-31.md`).
3. K_more-1 once, unchanged, from there: that is the new figure to beat. The 123.900 is from a stand; never set the two kinds of time side by side without saying which.

**Wrong if** the car passes the line no faster than it does from the grid.
It does not wait for the turbine, nor the turbine for it. The game: he is home, tell him before it opens.
TIER: check it — seen at once: yes; cheap to undo: yes
