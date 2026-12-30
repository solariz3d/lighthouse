# Change inside L416: they pass by a better line with better speed, not by a number (librarian, L, 12-30 03:4x)

HIS, 03:39: "it takes too much of the same line when passing like bruteforcing themselves past rather than finding a new line, which CAN happen, but it shouldnt be the highest rate of overtake"
HIS, 03:4x: "and it looks like an artificial speed up like catch up effect rubber band vs taking a better line with better speed"

## He is right on both, and it is in the settings
- **The speed is a number.** `pace=0.94` / `1`, and in Echo's races `1;50%-100%:0.92`: one figure times the line's speed everywhere, and it changes hands at half a lap. B-6, the quicker car over the other, 600 m at a time (from 60 s on): 1.03 to 1.06 nearly all round, **most on the flat-out road (1.06)**, where two equal cars should run level (`node ratio.js B-6-free-grid`).
- We had this ruled out: `loop/plan_driver_difficulty_2026-12-28.md`, "Where it stands" (pace without line) and point 8, "No rubber band". **The 0.94 in tonight's change to Alpha was mine, against that page.**
- **The line is the same one.** Nine passes read (`node pass.js L-8-live-grid B-6-free-grid A-8-all-grid E-05-r3-s1`): the passer sits in the other's lane until 10 to 25 m behind, then steps out. In six of nine the two were only about 3 to 5 m apart across the road when level. Two used the road (9 to 10 m off the line, rows 780 to 1040 and 8800 to 9230).
- **Why it can do no better** (`t180_choose.lua`): every way is one move across and then a fixed place, at the line's speed or less. Inside a bend it is slower; outside it gets no more (`g < 1 and g ^ BEND or 1`), and each metre off the line costs (`SIDE`, `OFF_S`). So no way can ever be quicker, and the least step aside always wins.

## What he will see
Two cars level on the straights. One gains on the brakes, the other on the way out of the bend. A pass is set up before the corner: another entry, more speed out, by on the next piece of road. A plain drive past still happens, seldom.

## The change, for the chair to place
**A. The speed (Alpha's `t180_race.lua`; the packet's `pace`):**
1. In place of one number, two shares of the car's grip per driver: `entry` (how late and hard it brakes, how fast it goes in) and `exit` (how much it carries and how early it is on the push out). Both 1 is today's line to the byte. Flat out is flat out for everyone.
2. Worked out once from the line's own speeds: bend speeds by the share, then a pass back with the braking and a pass forward with the push, as `driver/lines/speedprofile_lips.js` does; never under the floor, and jumps with their run-up as they are.
3. A race: one car `entry 1, exit 0.9x`, the other the reverse, so that alone they lap within half a second of each other. No change by halves of a lap, nothing that looks at the gap.
4. A way may carry its own speed (`way.speed(row)`), over the line's where the way is opener, never over the row's ceiling.
**B. The way (Bravo's `t180_choose.lua`):**
1. A way has its own speed from its own bend: more where it is opener, less where it is tighter, both by what was measured.
2. Ways with two parts beside today's: wide in and tight out, tight in and wide out, and one that hangs back before a bend to have the run out of it.
3. Judge a way by where it stands at the end of the next fast piece, not only 7 s on.
4. Nothing is forbidden: driving past in the next lane stays, and loses when a better way is there.
**Known limit (Charlie, `p-l416-room-C` 2, and its "The wide way"):** on Thunderhead's banks the line already rides the high edge and the low way lost 20 to 117 km/h. So the gains are likely at the way in and out of the banks and on the flatter road, not in the middle of a bank.

REPLACES: `packet_l416_see` and `change_l416_landing_launch_and_catch_up_A` where they set `pace` for the race; `packet_l416_choose`, how a way is laid and what speed it has; `packet_l416_race`, the pace by halves.
FILES: driver/race/t180_race.lua · driver/race/settings_duel.txt · driver/race/build.js · driver/race/t180_choose.lua · driver/race/duel.js · driver/race/duel.lua

**It holds if** alone the two lap within half a second; on the long straight their speeds at the same rows are within 1 %, but for what each brought out of the bend; and more than half the passes in the game are made on a way that was quicker through or out of a bend than the other car's, a different line from well before they are level.
**Wrong if** most passes are still a step aside of one car's width; or one car is quicker on a straight for no reason a person can see; or nobody passes at all in two races; or a landing is lost.
Echo's races so far stay as the "before". TIER: check it — seen at once: yes; cheap to undo: yes
