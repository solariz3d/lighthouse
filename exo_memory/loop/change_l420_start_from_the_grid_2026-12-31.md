# L420, change: the car starts from its grid place (librarian, L, 07:01, 2026-12-31)

HIS, 06:59, watching the drives: "also the bug that teleports the car infront of the grid still happens". He first reported it earlier tonight.

**Cause (read):** all four L420 branches stand on 6f03941, by my own map ("NOT bfb1493"). The mend came after it: 8e15c56 (an order without `--from` leaves the car on the grid), ac0018e (first gear at the lights), on the way to bfb1493. In 6f03941 `driver/real/real_order.js`, line 7, puts it "on the first level place past the start line". No branch of a, b, c, e-l420 has 8e15c56. So this is my base, not a new bug.

REPLACES: "NOT bfb1493" in `loop/map_l420_one_brain_the_plan_2026-12-31.md`, for the START only.
FILES: driver/real/real_order.js · driver/real/t180_feet.lua · harness/harness/e_l286_harness/e_l286_harness.lua
(the first whole; of the second the part of ac0018e; the third only if the order needs it; all as at bfb1493)

## What must come out
1. **For the network's drives: from its own grid place, moved nowhere.** Echo takes those files from bfb1493 into the tree the drives are built from. Nothing else of bfb1493: not its foot, its stops, its line.
2. **First gear must go in:** drive 6 of L418 stood without a gear when only the order was changed. The old part changes the network's gears, so ac0018e goes with it.
3. **In a drive this morning if it can start by 07:25; if not, it is the first line of the desktop's list.** The drive that asks about the felt grip goes first if both do not fit.
4. The network has learnt starts from other places than that one: note where it stands at the green and what it does in the first 3 s.

real-driver-1 itself, the tag, stays as it is: its figures were made from a start past the line.
**Wrong if** the record's first row at the green is not the car's own grid place.
