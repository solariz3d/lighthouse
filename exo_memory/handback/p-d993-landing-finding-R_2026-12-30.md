# ASSETTO. D993 landing, one finding: the car's own power curve is in a check (R, 2026-12-30, D)
VERDICT: HOLD, the driver only. The records go on.

- **What:** `driver/real/real_check.lua:178` has five points of the real car's `power.lut`, all five the same as in the car's file, which has 15. It came with Charlie's 8e1c339 and is in `e-d993-whole` 5bb2ad3.
- **Why it stops the push:** the order's own "Wrong if ... a line read from the track, a car file or his setup is in it". Origin has these points nowhere yet. The gear ratios beside them (:180) went up with D992, so they are nothing new.
- **What it is not:** the car that drove the third drive is not touched. It is a stand-in in a check.

## Needed
1. **Charlie:** a made-up power curve there, made-up gears in :180 too if that costs nothing; `real_check.js` green again; one commit on `c-d993-curve` off 5bb2ad3; its sha on the board.
2. **The next lap's driver branches must not start from 5bb2ad3** (nor from any branch of D993): the curve would go up with their history. They start from the sha I land.

## How I land it
As ONE commit on origin's `d992-ai-car` 08bfdc464, with Charlie's mend in it and the lap's commits named in its message. A mend on top would still send the old commit up. Every builder's branch stays here as it is. Builders already at work can go on and be carried over by me at the next landing, as a diff.

checked: the car's file read number by number, 5 of 5 points the same (my first check, by whole lines, said 0 and was wrong) · `git log -S with one of the points, 08bfdc464..` names 8e1c339 alone.

SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d993_landing_2026-12-30.md
BASE: C:/consonance-scratch/r-d993-drv 08bfdc464e56ec308f2da1287277789081c62ed8
NEXT: chair hand Charlie the curve when this is read
