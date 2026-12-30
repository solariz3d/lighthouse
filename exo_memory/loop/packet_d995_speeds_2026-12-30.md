# Packet D995, the speeds on a wall, at a lip and over a gear change: pane A: ASSETTO

LAP: D995 — what the car is asked on any road: walls, lips, gear changes (graph D995)
INQUIRY: our driver drives the real Mach 6 as an AI car on any track; small finds go on its list
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Alpha the speeds; Bravo both tracks round the trial and the hands on walls; Charlie the landing, the run-up and Sakura's jump; Echo the drive for any track, then the cars laid ready; Harmonia the one join; Oscar and Papa rest

## His words
- 30 December, 12:22: "but it cant just be made to drive thunderhead, but any track, its the same shape as that problem, when we attack to fix the thing, instead of the source of what causes it"

READ FIRST:
- your own `p-d994-road-A_2026-12-30.md`, section 4 and "For the next table"
- `Z:/consonance/e-d994/drives/whole/read.txt`: the whole lap that was driven
- `C:/consonance-scratch/c-d988-rec/exo_memory/handback/p-d994-jump-C_2026-12-30.md`
- `exo_memory/research/t180_driver_reads_geometry_at_runtime_2026-12-03.md`
Name in the hand-back what you opened, and whether you agree with it.

## Known
- The whole lap went round: 160.0 s at 0.7. The lip was taken at 368 km/h, the landing at 382, and the jump needs 284. Then it could not lose the speed: 376 where the full table has 357 at row 5647, the nose 23.5 degrees off at row 5770, the tyres reckoned at 122 % at row 5788.
- After the touch the wheels left the road again for 0.24 to 0.27 s; four wheels stay after 0.96 s. No braking there.
- A gear change costs some 0.25 s without push (Echo); the table counts none.
- `lipSpeeds()` takes the shortest hold as its measure; Charlie's rule now counts a hold only when it still clears with 2 m/s of climb missing.
- Centrifuge: 7,137 rows on a wall, held by `FLOOR_OVER` 1.1, which no drive has tried; 372 rows with more load than the car was measured at, where the last grip value is simply kept.

## What must come out
1. **The lip's speed chosen by both sides of the jump:** enough for the flight with Charlie's something to spare, and no more than the way after the landing can lose before its next bend, with the wheels off the road for the first second. A rule for any jump. Where the two do not meet, the table says so.
2. **Walls and heavy loads:** what the least speed on a wall must be so that a car that comes 10 % slow or is 1 m off its line still holds; and what is asked where the load is past anything measured. Say which way each errs.
3. **The gear change counted** in what a run-up can reach, with the car's own gears.
4. **New cars by your one command,** stabilizer -3: Thunderhead on today's line laid on the road, Centrifuge and Sakura on the new line. Post the paths on the board as soon as the tables stand: `CARS A:`.
**The one look:** speed round Centrifuge before and now, its walls marked; and Thunderhead from the lip to row 6000.
**Wrong if** any of it needs a row, a place or a track's name.

## How to work
`C:/consonance-scratch/a-d994`, a NEW branch `a-d995-speeds` from 2e00d5d. Records in `C:/consonance-scratch/a-d988-rec`, a NEW branch `a-d995-rec` from 64b656605. Scratch in `Z:/consonance/a-d995`. The game stays shut to you; while a drive of ours runs, no runs.
Yours: `driver/real/speeds.js`, `speeds_try.js`, `t180_speeds.lua`, `line_room.js`, `track_car.js`, `driver/lines/`. The flight code is Charlie's: ask it, do not change it. Commit by named paths, push nothing. A line, a car's files and a built car are never committed; no lap id, room path or word of his in the repository's code.
You may refuse or change any of this: say why, with what you saw. Some fifteen minutes of work.

## Hand-back
`exo_memory/handback/p-d995-speeds-A_2026-12-30.md`, headed ASSETTO, a third of a page: `VERDICT:` first (GREEN: Echo can join it); the answers; the lap asked on each of the three tracks; what is weakest; lines for `driver/README.md` and CHANGELOG.md; both BASE lines; `## MAP.md lines for Harmonia`, one line for every file added.

BASE: C:/consonance-scratch/a-d994 2e00d5da5a878500baa35047f7b0d076d1ce2fe4
BASE: C:/consonance-scratch/a-d988-rec 64b6566051fb3a7d8f244051ab0fd922091a85db
SOURCES: C:/consonance-scratch/a-d988-rec/exo_memory/handback/p-d994-road-A_2026-12-30.md · Z:/consonance/e-d994/drives/whole/read.txt
NEXT: A hand_on exo_memory/handback/p-d995-speeds-A_2026-12-30.md when the three cars are made from the new tables
