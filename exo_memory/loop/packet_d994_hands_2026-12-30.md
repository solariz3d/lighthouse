# Packet D994, the hands round the whole lap: pane B: ASSETTO

LAP: D994 — the hands from the landing round to the start, and a trial as hard as the game (graph D994)
INQUIRY: our driver drives the real Mach 6 as an AI car on any track; small finds go on its list
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Bravo the hands and the trial; Alpha the speeds of the run-up and the lap; Charlie the jacks and the flight; Echo the longer run, then the whole car; Harmonia the one join; Oscar and Papa rest

## His words
- 30 December, 12:20, on the third drive, to the four who made it: "it drove rlly nice and consistent to the jump, but was super ultra slow", then "had to see and i was surprised"
- 30 December, 12:22: "but it cant just be made to drive thunderhead, but any track, its the same shape as that problem, when we attack to fix the thing, instead of the source of what causes it"

READ FIRST:
- `C:/consonance-scratch/e-d988-rec/exo_memory/handback/p-d993-drive3-E_2026-12-30.md`, its table, "How rough" and "The one place it was not good"; its figures beside it in `_evidence/figures.txt`
- your own page, `exo_memory/handback/p-d993-hands-B_2026-12-30.md`
- `exo_memory/loop/one_angle_held_in_an_arc_2026-12-30.md`: his; it goes in with speed, not now, but close no door on it
- `exo_memory/research/t180_driver_reads_geometry_at_runtime_2026-12-03.md`
Name in the hand-back what you opened, and whether you agree with it.

## Known
- Your two numbers held: the game had it 0.7 m off where the second drive was thrown, and nothing left the road to row 5200.
- The trial is not the game yet. Its roughness of 0.4 throws cars the game did not; Echo reads 0.2 to 0.35. Its load jumps are too soft: at row 1710 to 1740 the game had -9, 44, 66 where the trial had 9, 26, 42.
- Rows 4300 to 4560: the game went 4.9 m left at 302 km/h after the hollow at row 4280, load 164, then 7, then 142 m/s2, with a change to third in it. The trial stays within 1.2 m. Whether the bounce or the gear weighs more nobody knows.
- Nothing past row 5200 has been tried, in the game or outside it.

## What must come out
1. **The trial brought up to the game,** by what the third drive shows: the roughness, the load that jumps, the bounce out of a hollow. It must show the 4.9 m at row 4434 without being told where that is. Which of bounce and gear weighs more comes out of that.
2. **The hands from the landing round over the start,** rows 5501 to 9629 and on to row 200, in that trial, begun as a car comes down from a flight: a little off, a little turned, still settling. Where it leaves the road, and by which cause.
3. **What needs mending, mended as a rule,** and where else on the lap the same cause sits. If nothing does at 0.7, say so and leave the hands alone.
4. **Then 0.8 and 0.9 in the same trial, only looked at:** the first places that go, by cause. That is the next lap's work and not this one's.
**The one look:** row by row round the whole lap at 0.7: off the line and the nearest edge, the game to row 5200 beside the trial.
**Wrong if** a place or a row stands in the hands, or the trial is fitted until it agrees with one drive and says nothing about the drive before.
Alpha posts the lap's new table on the board; until then use `Z:/consonance/a-d993/whole_way.csv`, which has the whole lap in it.

## How to work
A new worktree `C:/consonance-scratch/b-d994` of `C:/Consonance/t180-ai-driver`, a NEW branch `b-d994-hands` from ca32833, never from a D993 branch. Records in `C:/consonance-scratch/b-d988-rec`, a NEW branch `b-d994-rec` from d30e70210. Scratch in `Z:/consonance/b-d994`. The game stays shut.
Yours: `t180_hands.lua` and every `hands_` file in `driver/real/`. The trial takes track, layout and line from its command, so that Alpha can put Centrifuge into it. Commit by named paths, push nothing. A line read from the track is never committed; no lap id, room path or word of his in the repository's code.
You may refuse or change any of this: say why, with what you saw. Some twenty-five minutes of work.

## Hand-back
`exo_memory/handback/p-d994-hands-B_2026-12-30.md`, headed ASSETTO, half a page: `VERDICT:` first (GREEN: Echo can join it); the four answers; what is weakest; lines for `driver/README.md` and CHANGELOG.md; both BASE lines; `## MAP.md lines for Harmonia`, one line for every file added.

BASE: C:/consonance-scratch/b-d994 ca32833ee812f58e3f1786772c6dab18eeea2cff
BASE: C:/consonance-scratch/b-d988-rec d30e7021001dd9cd7e6e49c0c1bc3014e3cc4db2
SOURCES: C:/consonance-scratch/e-d988-rec/exo_memory/handback/p-d993-drive3-E_2026-12-30.md · C:/consonance-scratch/b-d988-rec/exo_memory/handback/p-d993-hands-B_2026-12-30.md
NEXT: B hand_on exo_memory/handback/p-d994-hands-B_2026-12-30.md when the trial shows what the third drive showed and the hands have gone round in it
