# Packet L416, the speed comes from how a driver takes the bends, not from a number: pane A: ASSETTO

LAP: L416 — each driver has his own way in and out of a bend; flat out is flat out for everyone (graph L416)
INQUIRY: two of our own drivers race each other on Thunderhead, and a third line comes of it or does not; small finds go on its list, nobody is rung for them
TIER: check it — seen at once: yes; cheap to undo: yes
SPLIT: Alpha the speed in the race car; Bravo the ways a pass can take; Charlie the reader that tells a pass by line from a step aside; Echo the "before" races, then the races with the new car; Oscar and Papa rest; Harmonia the one join

## His words
- 30 December, 03:39: "it takes too much of the same line when passing like bruteforcing themselves past rather than finding a new line, which CAN happen, but it shouldnt be the highest rate of overtake"
- 30 December, 03:4x: "and it looks like an artificial speed up like catch up effect rubber band vs taking a better line with better speed"

READ FIRST (under `C:/Consonance/lighthouse/exo_memory/` where no drive is named):
- `loop/change_l416_pass_by_line_not_by_pace_2026-12-30.md` whole: **part A is yours, its four points are the order**, its "holds if" and "wrong if" the measure
- `loop/plan_driver_difficulty_2026-12-28.md`: "Where it stands", 3 and 8: what the trade does, and no rubber band
- `research/t180_third_line_two_drivers_2026-12-30.md` whole
- in `C:/consonance-scratch/e-l416-race` (586b680): `driver/lines/speedprofile_lips.js` (the pass back with the braking, the pass forward with the push), `driver/race/t180_race.lua` (`habitPace`, `target`)
- `p-l416-room-C_2026-12-30.md`, "The wide way", in `C:/consonance-scratch/c-l405-rec/exo_memory/handback/`

## The seam with Bravo
- **You make `driver/race/t180_pace.lua` first and put it out within twenty minutes** (row on the board `PACE L416:` and the file in `C:/consonance-scratch/l416-game/cars/pace/`): plain Lua, no call into the game. It takes a speed for each row that a bend allows and gives back what the car can drive: braking before, push after, never under the floor, never over the ceiling, the jumps with their run-up as they are. One piece of code for both: you for the driver's own line, Bravo for each way he lays.
- `me.target(row)` stays what it is by name: this car's own speed on its own line, now with its two shares in it. New for Bravo: `me.best(row)` (the line's own speed), `me.ceiling(row)`, `me.entry`, `me.exit`.
- A way may bring `way.speed(row)` in m/s. You drive it in place of the target, over the line's too, never over the row's ceiling, never under the floor. Without it, all as now. `way.pace` and `way.cap` stay for following.

## What must come out
1. `entry` and `exit` in the settings file, worked out once as the car loads. Both 1 is today's line to the byte.
2. **Two drivers who lap level:** one `entry 1, exit` a little less, the other the reverse, alone within half a second of each other. On the straights level but for what each brought out of the bend. `settings_duel.txt` carries them; nothing changes by halves of the lap, nothing looks at the gap.
3. `way.speed` driven.
**The one look:** two orders in Echo's queue, each of the two alone, three laps, and their speeds by row beside each other.
**Wrong if** one is quicker on a straight for no reason a person can see; or a landing is lost (yours are 36 of 36: keep them); or anything is written for one track.

## How to work
Your checkout `C:/consonance-scratch/a-l416`, a NEW branch `a-l416-speed` from your tip abe88bf (`a-l416-see` stays where it is: it is landed if this is not ready). Take Echo's small mend in first: `git cherry-pick 586b680`. Records as before in `C:/consonance-scratch/a-l405-rec`. Yours: `driver/race/t180_pace.lua`, `t180_race.lua`, `hook.lua`, `build.js`, `settings_*.txt`; Bravo's file is his. Push nothing. The car's files stay out of the repository; no lap id, room path or word of his in its code.
His game or ours: Echo's queue alone opens it. While it runs: no hidden hub, browser or Blender, nothing over 3 GB.
You may refuse or change any of this: say why, with what you saw. An hour. Hand on by 4:50 with what stands; what missed is taken out and named.

## Hand-back
`exo_memory/handback/p-l416-speed-A_2026-12-30.md` in your records checkout, headed ASSETTO, half a page: `VERDICT:` first (GREEN: the branch can be merged); the two drivers alone, lap by lap and on the straight; which shares; the built car's folder; lines for `driver/README.md` and CHANGELOG.md; what is weakest. Last both BASE lines, and `## MAP.md lines for Harmonia` with one line for every file added since 3fd4933 (your first piece's among them): the app reads for them.

BASE: C:/consonance-scratch/a-l416 3fd49330c6053dec5c77b5e64bf9d11eb043f391
BASE: C:/consonance-scratch/a-l405-rec 149f809b79c43113f1fae763a4bbee91c19b8a68
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/change_l416_pass_by_line_not_by_pace_2026-12-30.md · C:/consonance-scratch/e-l416-race/driver/race/t180_race.lua · C:/Consonance/lighthouse/exo_memory/loop/plan_driver_difficulty_2026-12-28.md
NEXT: A hand_on exo_memory/handback/p-l416-speed-A_2026-12-30.md when the two drivers lap level by their two shares, or at 4:50 with what stands
