# L292: the skill on the capped landing-1 file, through the car's own reader (pane P, machine L, 2026-12-04)

Packet: `exo_memory/loop/packet_t180_ai_driver_ls2_on_L_2026-12-04.md`. Two asks are answered here:
- the chair's 03:38 check "on the two raised files" (delivered 09:45:33Z);
- "Ruled 03:4x (2)": *"P re-runs the reader on the capped twin at skills 0.70, 0.85 and 1.00 … The run takes the lowest skill whose capped
  target lap is within 2% of 88.57 s, with the lip and air rows unchanged."*

Tier: prove it. Offline only, no AC, labels only.

## 0. The answer

**The raised files do not exist.** "Ruled 03:4x" stops them (`handback/p-l292-raised-runups-P_2026-12-04.md`, 5e09b9ff8). So both
questions are answered on the run's file, the capped landing-1 twin `ls2_landing1_capped_his_L.csv` (38b6d6f8…).

**(a) The skill does not pull the run-up or the lip under him, at any skill from 0.50 to 1.00.**
- The lip row and all 179 air rows are 452.9 at every skill, and 0 of them differ from the uncapped file's.
- The run-up rows are his speed at every skill: 237.6 at row 5031, 315.4 at 5123, 442.3 at 5300.
  - At 0.50 the model × skill is under him there (316-349 km/h on rows 5185-5229). The reader's climb chain lifts it toward the lip's floor
    (430.3), and the cap stops the lift at his speed.
  - At 1.00 the model is over him on every run-up row (its least over the 400 rows is 452.9 uncapped), and the cap holds it to his speed.
  - Either way the target is his speed, so the skill does not move the run-up.
- C's 600 and 820 windows are not reached at any skill. They are not reachable on this run-up ("Ruled 03:4x"; C §A7).

**(b) The capped target lap** against his pace: 88.57 s is his speed by row, the like-for-like figure; 89.235 s is his replay lap.

| skill | capped target lap (s) | over 88.57 | over 89.235 | lip and air rows changed |
|---|---|---|---|---|
| 0.50 | 98.14 | +10.81% | +9.98% | 0 |
| 0.60 | 91.99 | +3.86% | +3.09% | 0 |
| 0.65 | 90.63 | +2.33% | +1.56% | 0 |
| **0.70** | **90.05** | **+1.67%** | +0.91% | 0 |
| 0.85 | 89.56 | +1.12% | +0.36% | 0 |
| 1.00 | 89.44 | +0.98% | +0.23% | 0 |

**THE SKILL LINE ("Ruled 03:4x (2)"; the chair's 03:42, step 4):**
- **The window is 88.57 × 0.98 = 86.80 s to 88.57 × 1.02 = 90.34 s.**
- 0.70 gives 90.05 s, inside the window: 90.05 ≤ 90.34. 0.85 gives 89.56 s and 1.00 gives 89.44 s, both inside too.
- **The lowest skill inside is 0.70.**
- At all three skills the lip and air rows are unchanged: 0 of the 180 rows (5322-5501) differ from the uncapped file's, and all are 452.9.

By the ruled test (within 2% of 88.57 s), the lowest skill is 0.70.
- Of the three the ruling names, 0.70 is the lowest that passes.
- I also ran 0.60 and 0.65: neither passes, so 0.70 is the lowest in steps of 0.05.
- Against his replay lap (89.235 s), 0.65 would pass too. **The chair rules which reference counts.**

**The capped file cannot reach his lap at any skill.** At 1.00 it is still 0.87 s over his by-row lap.
- inferred: the residue is the reader braking at 30 m/s² where he braked harder (1,297 row steps), plus the climb chain on rows 5185-5229
  (`p-l292-capped-landing1-P` §2).
- From 0.85 up, the skill buys almost nothing (0.12 s).

**One thing the skill does move: the target after the landing.** The landing row (5502) takes the model × skill:

| skill | target at the landing row (km/h) |
|---|---|
| 0.50 | 226.7 |
| 0.70 | 317.3 |
| 0.85 | 385.3 |
| 1.00 | 453.3 |

Against his 457.3 there and 452.9 in the air, so at 0.50 the car is asked to shed about 226 km/h on landing.
- inferred: at low skill the AI touches down into a hard braking demand.
- This is in the uncapped file too; the cap does not cause it.

## 1. How it was run

In `C:\consonance-scratch\p-l292\cap\`, for each skill:

`ROWS=5031,5123,5222,5300,5321,5322,5400,5502 node targetcheck.js ../ls2_landing1_L.csv ls2_landing1_capped_his_L.csv his_by_row.json <skill>`

then `node summ.js ls2_landing1_capped_his_L.csv his_by_row.json targets_<skill>.json`.
- The reader is the staged `t180_profile.lua` (9f62ade5…) under LuaJIT through the clone's `luarun.ps1`, as before.
- **Checked at every skill:**
  - both twins parse as a closed lap;
  - 0 ground rows over his speed by more than 0.15 km/h;
  - 0 lip or air rows differ from the uncapped file's.
- The lap is the sum over all rows of row length ÷ target, the same measure as the model lap in "Added 3".
- The per-skill targets are kept as `targets_<skill>.json`.

**Run-up and lip targets by skill**, from those files (km/h):

| row | 0.50 | 0.70 | 1.00 | his |
|---|---|---|---|---|
| 5031 (his least) | 237.6 | 237.6 | 237.6 | 237.6 |
| 5123 | 315.4 | 315.4 | 315.4 | 315.4 |
| 5222 | 395.2 | 396.2 | 396.2 | 396.2 |
| 5300 | 442.3 | 442.3 | 442.3 | 442.3 |
| 5322 (lip) | 452.9 | 452.9 | 452.9 | 452.8 |
| 5400 (air) | 452.9 | 452.9 | 452.9 | 454.8 |

Row 5222 is 1 km/h under him at 0.50: the climb chain (`p-l292-capped-landing1-P` §2).

## 2. Checked, and inferred

- **Checked:** every figure above, by the commands in §1 at skills 0.50, 0.60, 0.65, 0.70, 0.85 and 1.00.
- **Inferred:**
  - why the capped lap stays over his at 1.00 (carried from the capped hand-back's rebuild, not re-run per skill);
  - the hard braking demand at the landing at low skill;
  - that 88.57 s is the right reference. It is the same measure as the target lap; 89.235 s is his driven lap.

Scripts as in `p-l292-capped-landing1-P` (`targetcheck.js` a53fb9508d7a1848, `summ.js` f8b861ab9e81d12e).

NEXT: librarian reads this when the ring lands; the chair rules the skill (0.70 by the 2% test against 88.57 s) and E and C carry it
