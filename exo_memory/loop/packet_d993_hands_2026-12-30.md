# Packet D993, the hands where the bank changes sides: pane B: ASSETTO

LAP: D993 — the hands over the change of banks, rows 1650 to 1800 (graph D993)
INQUIRY: our driver drives the real Mach 6 as an AI car on Thunderhead; small finds go on its list
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Bravo the hands where the bank changes sides; Alpha the line and the speeds there; Charlie the gears; Echo the log and the reader, then the whole car; Harmonia the one join; Oscar and Papa rest

## His words
- 30 December, 11:51, watching the second drive: "harder  then it looks eh?"
- 30 December, 06:59: "its all about geometry, finding the right angle to move the stick into the turn"

READ FIRST:
- Echo's two pages: `C:/consonance-scratch/e-d988-rec/exo_memory/handback/p-d992-drive2-E_2026-12-30.md` and `p-d992-drive-E_2026-12-30.md` beside it (the lean, and where the trial was wrong)
- the throw, row by row: `Z:/consonance/e-d992/drive2/throw.txt`; the game's own record of both drives: `Z:/consonance/e-d992/first/runs/E-52-first-drive/rec` and `Z:/consonance/e-d992/second/runs/E-53-second-drive/rec`
- your own `exo_memory/handback/p-d992-hands-B_2026-12-30.md`
- `exo_memory/research/fable_steer_2026-12-07.md`
Name in the hand-back what you opened, and whether you agree with it.

## Known
- The car came to row 1660 at 319 km/h, 0.5 m right of its line, braking as asked. It went left: 1.0 m at 1690, 2.7 at 1710, 3.4 at 1720. The stick answered with 5 to 16 degrees. At row 1719 all four springs were at nothing; in the same moment the box went from third to second. From 1770 on it slid past 60 degrees and did not come back.
- Your trial kept every wheel 1 m inside there. It has no road that falls away under the car and no gear change. From row 400 to 460 it was up to 3.6 m from the game.
- The wheels are fast enough: 76 to 144 degrees a second driving clean, about 210 in the throw. They end at 40.

## What must come out
1. **The trial shows this throw.** Put in what it lacks (the road falling away, wheels that go light, the lost push of a gear change) until it goes left at the same place, about as far. Then say which of them weighs most, by leaving each out.
2. **The hands come over it.** They know the road ahead: they are at the right angle and on the line BEFORE the wheels go light, not after. The smallest change in `t180_hands.lua` that does it, tried with the trial as it was at 1650 to 1800, at 580 to 740 and over the whole way to row 5200.
3. **What still goes over an edge** on that way, in order, smooth and rough. Name it; do not chase it all.
**The one look:** rows 1600 to 1900, distance from the line and slide: the game, the trial before, the trial after.
**Wrong if** the trial says it holds without first having shown the throw.

## How to work
A new worktree `C:/consonance-scratch/b-d993` of `C:/Consonance/t180-ai-driver`, a NEW branch `b-d993-hands` from 63009ea. Records in `C:/consonance-scratch/b-d988-rec`, a NEW branch `b-d993-rec` from 126d3ce43. Scratch in `Z:/consonance/b-d993`. The game stays shut.
Yours: `t180_hands.lua` and `hands_…`. The line and the speeds there are Alpha's: if you need them other than they are, say it on the board and go on. Commit by named paths, push nothing; no lap id, room path or word of his in the repository's code.
You may refuse or change any of this: say why, with what you saw. Some fifteen to twenty minutes of work.

## Hand-back
`exo_memory/handback/p-d993-hands-B_2026-12-30.md`, headed ASSETTO, half a page: `VERDICT:` first (GREEN: Echo can join it); the three answers; what is weakest; lines for `driver/README.md` and CHANGELOG.md; both BASE lines; `## MAP.md lines for Harmonia`, one line for every file added.

BASE: C:/consonance-scratch/b-d993 63009ea1d0408886c4f16784bfb731822e1c7e80
BASE: C:/consonance-scratch/b-d988-rec 126d3ce437d9d352861bba9b99dc31fe41bc22e9
SOURCES: C:/consonance-scratch/e-d988-rec/exo_memory/handback/p-d992-drive2-E_2026-12-30.md · C:/consonance-scratch/e-d988-rec/exo_memory/handback/p-d992-drive-E_2026-12-30.md
NEXT: B hand_on exo_memory/handback/p-d993-hands-B_2026-12-30.md when the trial shows the throw and the hands come over it
