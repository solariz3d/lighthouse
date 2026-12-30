# Packet D993, the gears stay in: pane C: ASSETTO

LAP: D993 — the gears stay in while the box changes (graph D993)
INQUIRY: our driver drives the real Mach 6 as an AI car on Thunderhead; small finds go on its list
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Charlie the gears; Bravo the hands where the bank changes sides; Alpha the line and the speeds there; Echo the log and the reader, then the whole car; Harmonia the one join; Oscar and Papa rest

## His words
- 30 December, 11:51, watching the second drive: "harder  then it looks eh?"
- 30 December, 07:12: "i dont want it to drive the players literal car, but as an AI driving the real car"

READ FIRST:
- Echo's page on the second drive: `C:/consonance-scratch/e-d988-rec/exo_memory/handback/p-d992-drive2-E_2026-12-30.md`, "Second gear" and "What comes first now"
- your own `exo_memory/handback/p-l417-feet-C_2026-12-30.md`
- no research found on a gearbox — searched: `exo_memory/research/`, for gear, drift, driver
Name in the hand-back what you opened.

## Known
- In the game the paddle brings second and third. While the box changes, the game reports neutral. `t180_feet.lua`, `F:shift`: `if g < 1 then self.asked = 1; return 1 end`, so the feet ask for first in the middle of every change; `seam.lua`, `shift`, then asks for it by its number, because out of neutral it goes that way. 60 changes in 41 s; it hung at 205 to 212 km/h from row 400 to 1190 where 224 to some 330 was asked.
- The made-up gearboxes in `real_check.lua` and `real_seat.lua` never say neutral, so the checks stayed green.
- At row 1719, braking on the change of banks, all four springs at nothing, the box went from third to second.

## What must come out
1. **A change under way is left alone** until it is in, or has plainly failed. From a standstill in neutral it still takes first.
2. **The made-up boxes say neutral in mid-change,** as the game does: red with the driver as it is, green with yours.
3. **No change down while the wheels are light or the car is being turned from one bank to the other,** if it can wait. Say what it costs in braking, and what the feet do now when the load goes.
4. **A stretch on the bench,** rows 10 to 1700 at share 0.7: the changes it makes and the speed beside the one asked.
**The one look:** gear and speed over that stretch, before and after.
**Wrong if** it still falls back in a box that says neutral, or stands in neutral for good when a change fails.

## How to work
A new worktree `C:/consonance-scratch/c-d993` of `C:/Consonance/t180-ai-driver`, a NEW branch `c-d993-gears` from 63009ea. Records in `C:/consonance-scratch/c-d988-rec`, a NEW branch `c-d993-rec` from 126d3ce43. Scratch in `Z:/consonance/c-d993`. The game stays shut.
Yours: `t180_feet.lua`, `feet_…`, `seam.lua`, `real_check.lua`, `real_seat.lua`. Commit by named paths, push nothing; no lap id, room path or word of his in the repository's code.
You may refuse or change any of this: say why, with what you saw. Some ten minutes of work.

## Hand-back
`exo_memory/handback/p-d993-gears-C_2026-12-30.md`, headed ASSETTO, ten lines or so: `VERDICT:` first (GREEN: Echo can join it); what it does now in mid-change; the look; what is weakest; lines for `driver/README.md` and CHANGELOG.md; both BASE lines; `## MAP.md lines for Harmonia`, one line for every file added.

BASE: C:/consonance-scratch/c-d993 63009ea1d0408886c4f16784bfb731822e1c7e80
BASE: C:/consonance-scratch/c-d988-rec 126d3ce437d9d352861bba9b99dc31fe41bc22e9
SOURCES: C:/consonance-scratch/e-d988-rec/exo_memory/handback/p-d992-drive2-E_2026-12-30.md · C:/consonance-scratch/e-d992/driver/real/t180_feet.lua · C:/consonance-scratch/e-d992/driver/real/seam.lua
NEXT: C hand_on exo_memory/handback/p-d993-gears-C_2026-12-30.md when the gears stay in on a box that says neutral
