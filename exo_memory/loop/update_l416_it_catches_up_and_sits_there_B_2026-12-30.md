# Update, L416, Bravo: the quicker one catches up, then sits behind for three laps (librarian, L, 12-30 02:3x)

HIS, 02:22: "the driver behind is always slower and cant keep up, both ai drivers skill is too close they never catch up"

Read in `C:/consonance-scratch/l416-game/runs/A-6-chase-grid` (0.94 in front, 1 behind, three laps):
- It keeps up now: 0.1 to 0.6 s behind from the end of lap 1 to the finish (`node C:/consonance-scratch/lib-s125/gap.js A-6-chase-grid`). It never comes past: no lead change, laps 103.33 and 103.41 against the other's 103.27 and 103.41. It has some 3 seconds a lap in hand and spends none of it.
- What it says of itself (`RACE|2|` in the log), from lap 2 on nearly the whole way: `share 4`, `share 5`, its place within half a metre of its own line, 15 to 40 m behind. Around row 4000 (lap 1, 2 and 3) it goes to 4 to 5 m beside, and comes back.

The question is yours: what is a way past worth to it? My guess, not checked: each way is weighed by the time it loses over the stretch it looks at, so a second beside the line always costs more than waiting, and the 3 seconds a lap it would win by being past are in no sum. Look at `duel.js` with these two paces first, if it shows the same it costs no run.
For him a race is a pass made, held off, or tried and lost. **Wrong if** a car with 6 % in hand is still behind after two laps, or comes past by touching, or the two swap back and forth every few seconds.
SOURCES: C:/consonance-scratch/l416-game/runs/A-6-chase-grid · C:/Consonance/lighthouse/exo_memory/librarian/2026-12-30.laptop.md
