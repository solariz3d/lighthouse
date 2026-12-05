# L293: the least-steer line, top difficulty (pane C, machine L, 2026-12-05)

**What this answers:** the chair's L293 message of 06:42:58Z, "build the least-steer line, top difficulty".
- **Tier:** check it.
- **How it was done:** offline only, no AC, labels only (L-S2).
- **The car:** my own copy of car7, `C:\consonance-scratch\c-l293\car7c\b_d691_t180_ai\`.
  - Its base `data/script_opponent.lua` is car7's, sha256 1a014f4c… (B's `carout-r7`).
- **Scratch:** the scripts and outputs are in `C:\consonance-scratch\c-l293\lsl\`.
- **Evidence:** this file's `_evidence/`, which holds relative figures only.
- **Inputs read:**
  - the capped twin `ls2_landing1_capped_his_L.csv` (38b6d6f8…) and its bank column twin (1fa2b267…). They are identical in all 9 columns on all 9,629 rows;
  - P's per-row file `ls2_geodesic_by_row_L.csv` (5a88112b…);
  - L-S2's road mesh cache `road_ca0c4c676eee.bin` (its 1ROAD_ surfaces);
  - run 7's record.

**[Marked 2026-12-05, the chair's L296 order of 10:55:19Z, from his 04:54 words in the brief at 2b9554a92: this line is one end of a per-section choice, not a rule for every corner. His car's drift helper (`script.lua`:172) rewards angle in some sections, and he chooses angle by section. On the three stretches where this line moved (rows 5717-6040, 6841-7058, 8771-9213), his own median drift is 19.6°, 30.1° and 21.0°, with 49%, 63% and 53% of ground frames at ≥ 20° (`p-l296-drift-C_2026-12-05.md` §0.4, §4; `c-l296\drift\drift_lsl.out`). Nothing below is deleted; read it as the least-angle end.]**

## 0. The answer

**1. As stated, it cannot be built.**
- The condition is κ_g·v² = gravity's in-surface component at right angles to the path. It has no solution anywhere across the road on any of the 8 heavy banks.
- In the road's plane, gravity gives 0.70-0.85 g. At his speed the turn needs **5.0-16.8×** that.
- At run 7's AI speeds, even the best offset leaves the tyres to give **1.2-8.3 g** (`sum_heavy.out`).
- What the bank gives for free is the normal part, κ_n·v². It presses the car into the road and needs no steer. Every line on the wall already has it.

**2. What the road does allow: a line held about 3 m below the outer wall's top edge.**
- **The shape:** each heavy bank is a one-sided bowl. Its slope rises from about 17° on the inside to 55-63° at the outer top edge.
- **His line:** he rides the outer wall, a median **2.9-5.7 m** (arc, across the road) below its top edge.
- **The best height:** I held paths at a fixed arc below the top edge and scored each by the tyres' part, κ_g·v² minus gravity's in-plane part.
  - The tyres' part is least at **3 m** below the edge.
  - Inside the bank, ignoring the entries and exits, that is **11-30%** under his line at the AI's speed on 7 of 8 banks. On 4973-5089 it is 0%.

**3. Built as a line that can be driven, it moves on 3 of 21 bowl stretches. All three are after the landing; none is one of the 8 heavy banks.**
- **Why so few:** blending into and out of the fixed-height path costs curvature.
  - On most stretches that raised the p90 tyre load by more than 5%.
  - Or the path climbed to within 1.5 m of the top edge on rows where the mesh's edge jumps.
- **The kept stretches:** rows 5717-6040, 6841-7058 and 8771-9213.
  - 967 rows move, the largest by 3.03 m.
  - κ_g there is 0.83-0.91 of his, and the tyres' part 0.80-0.87 of his (`regfig.out`, `build4.out`).

**4. The slide is the drift loop, not the line.**
- **The mechanism:** car7's `updateSteer` drives the body's slip toward the steer × 1.0 rad.
  - The loop is at `script_opponent.lua:943-957` (car7), with `DRIFT_GAIN` at `:435` and the return at `:957`.
  - The front wheels sit steer × 108° off the velocity (`FRONT_STEER_GAIN` 0.6 × 180).
- **The data:** on run 7's bank frames the slip follows 203 at **65.9° per unit**, r 0.80. Its median is |slip| **7.0°** at |203| 0.069 (`slipfit.out`).
- **The consequence:** a line that needs X% less steer gives about X% less slip.
  - Where this line moves, that is about 7° → 6°. It is never his 0.7°.
  - The lever for his slip is the slip asked per unit of steer, which is B's file.

**5. The chord aim at `20_driver.lua:377` is already off on the banks.**
- **What B already did:** B's r7 item 5 takes the chord out on the banks (car7 `:815-838`). It feeds the turn forward as 10.8 m × κ_g (`:438`, `:835`).
- **Run 7:** car 1's offset to his line on the 8 heavy banks has per-bank medians of −0.40 to +0.36 m by 206 (`r7bank.out`). P's run-6 figure, before that change, was 0.14-0.63 m inside.
- **"Steer only the remainder":** run 7 cannot tell it from B's feed-forward. On 32,159 bank frames:
  - 203 follows κ_g alone at r −0.838;
  - it follows the tyres' part over speed, (κ_g v² − g_s)/v, at r −0.830 (`steerfit.out`).
  - So I left the feed-forward as B built it. Gravity's share is 0.7-0.85 g of a 1.2-10 g need, so the "remainder" is nearly all of it.
- **Flat corners:** the chord aim is unchanged there. His F1 exit is P's item.

## 1. The road across a bank, and the check on it

**How the section is built:** at a row, the 1ROAD_ mesh is cut by the plane through his point at right angles to his line (`xsec.js`).
- The cut is chained into one polyline through the foot of his point.
- Exact duplicate segments are dropped.
- At a branch the chain takes the continuation that turns least, and it stops at a turn over 60°.
- Past the outer end there is no road within ±20 m. Checked at row 1880 (`cloud.js`): the chain's end is the road's edge, to within about a metre.

**Curvature:** κ_g and κ_n are taken over ±20 rows. The normal is the section's tangent crossed with his line's tangent, and κ_g is the curvature less its part along that normal.
- **Checked against P:** his own points read this way give **0.98-1.03 of P's per-row κ_g** on all 8 banks (`sum_heavy.out`, "his own points' kg / P's").
- **Over ±10 rows** the same reading ran 0.74-3.07 of P's: section jitter. That is why the window is ±20.

**Speeds:** the capped file's `speed_kmh` is not his speed on the banks (it reads 639-970 km/h), so his speed is P's file's `speed_kmh`. The AI's speed is run 7's per-row median for car 1 in mode 1.

## 2. How the line was built (the fourth build), and the three before it

**`leastline4.js` (87b5b08d…), in five steps:**
1. **The bowls:** rows with |bank| ≥ 30° and not air, whose section's higher end is on the turn's outside, at least 12 m across, with a slope under 70° at the path.
   - Bowl rows are joined over gaps of up to 30 rows, and a stretch is kept from 40 rows.
   - That gives 5,146 bowl rows in 24 stretches, 21 of them kept.
2. **One path per stretch:** a path held c* below the top edge.
   - c* is chosen from 2.5, 3, 3.5, 4, 5 and 6 m by the least median tyres' part at the capped speed. It came out 3, or 3.5 on four stretches.
   - His height off the road is kept, smoothed over ±10 rows.
3. **Smoothing:** the path, not the offset, is smoothed, by a local quadratic fit over ±25 rows.
4. **The blend:** a smoothstep over up to 150 rows at each end, inside the stretch.
5. **Keeping a stretch:** a stretch moves only when both hold:
   - (a) its tyres' part beats his: the median under his, and the p90 within 5%;
   - (b) on no row does the new line come within 1.5 m of the top edge while sitting more than 0.25 m nearer it than his.

**The result (`build4.out`):** 3 stretches are kept. Their median tyres' part, his → new:
- 5.50 → 3.86 g;
- 8.35 → 6.82 g;
- 5.84 → 5.58 g.

**The other 18 stretches keep his line.** Counted from `build4.out` by script; a stretch can fail on more than one count:
- the p90 rises more than 5% on 13 of them;
- the line climbs near the top on 15;
- the median is not under his on 4, including 4245-4284, whose section is unsound.
- A first count of these, by hand, said 11 and 14. It was wrong.

**The checks on the built line:**
- **Edge (`edge4.out`):** 0 rows put the line nearer the top than 1.5 m and more than 0.25 m nearer than him.
- **Curvature (`check4.out`):** over the moved rows, κ_g has a median of 0.00612 (his) against 0.00488 (new).
  - It rises over his by more than 0.001 1/m on 34 rows, at most +0.0017 near row 5866. That is the first stretch's ramp, named here as the line's worst kink.

**The builds before it, corrected:**
- **Build 1:** per-row choices with the offset averaged over ±40 rows.
  - It kept his weave up and down the wall.
  - It raised κ_g by up to +0.0039 1/m at the bank ends, and made 2 banks worse.
- **Build 2:** one fixed-height path, with the offset unsmoothed.
  - The chain end's jitter put κ_g noise of 0.28-2.4× his into the line.
- **Build 3:** the offset smoothed, with the tyre test.
  - It put the line nearer the top than both 1.5 m and his own line on **299 rows**.
  - Averaging offsets mixed his weave into the line. `edge.js` found this.
  - Smoothing the path instead in build 4 left 145-237 such rows, at ±25 and ±40 rows. That is why (b) became a gate rather than a hope.

## 3. The car files, named for the merge with B

**New files:**
- `data/t180_leastline.lua`, sha256 56560281…
  - It reads `row,dx,dy,dz` and adds the offsets to the profile's points, all or nothing. The rows are 1-based, as 205 numbers them.
  - It refuses a wrong header, a line not of 4 fields, a field that is not a number, a row that is not whole, a row outside the profile, a row given twice, an air row, and a move over 8 m.
  - It is plain Lua 5.1 with no patterns, so it runs in B's `lua51.js`.
- `data/t180_line_<L-S2 track id>.csv`, sha256 7cee1dc3… The id is the one in the profile file's name. It moves 967 rows.

**Changed file:** `data/script_opponent.lua`, sha256 7472f595…. It is 31 lines added, none removed:
- a header bullet at `:67-69`;
- the `require` at `:393`;
- `Opponent:leastLineInit(p)` at `:675-700`. It reads the file from the car's data with `ac.readDataFile`. With no file it logs "his line"; with a refused file it warns and moves nothing;
- one call at `:706`, right after `self.profile = p`, before the target and the corner entries are built from the points.

**Nothing else changed.** B's jack work is in `script.lua` and the landing recovery, which these hunks do not touch.

**No skill gate:** the file's presence is the switch, as the flick file is. Making "top difficulty" a skill gate (`self.skill` ≥ some value) is the chair's call.
- inferred: at the skill of 0.70 that L-S2 runs at, a gate would turn the line off, so run 8 would not test it.

## 4. Tests (tier: check it)

- **checked:** `node leastlinetest.js <car7c data>` → 24 checks, all pass (`leastlinetest.out`).
  - It was red first, run against car7 before the module existed: `leastlinetest_red.out`.
  - Before green I corrected one check of my own new test. Its hook pattern expected the file name inline in the read call; the hook builds it into `name` first, as `loadProfile` does.
  - A Lua error now counts as a named failure, never a crash.
- **checked:** seeds `node seeds.js` → applied 9 / caught 9 / NOT APPLIED 0, each by its named check (`seeds.out`).
- **checked:** end to end, `node e2e.js …` → 9,629 profile rows, 967 moved, 0 differ from the file, largest move 3.03 m (`e2e.out`).
  - The car's own `t180_profile.lua` parsed the capped twin, and `t180_leastline.lua` applied the line.
- **checked:** B's tests run on my copy (B's `driver/tools/`):
  - `parseall`, `selfcalls`, `profcalls`, `modcalls` (LeastLine, Profile), `fxtest` and `landtest` all pass.
  - `linetest` has one FAIL, "the law's offset term goes through lineTerm: the law not found". It **fails the same on B's unchanged car7**: its regex predates r7's bank chord in the steer law. That is B's to amend.
- Not run: the mutation harnesses (tier check it).

## 5. Registered before any run: run 8 with this car's line

The line moves no row on the 8 heavy banks or before the landing. B's run-8 changes act at the lip and after it.

**LS-1, offset to his line on the 8 heavy banks.**
- The prediction: each bank car 1 drives has a median |206| of **0.5 m or less**. Run 7: 0.01-0.40.
- Fails if: any bank's median |206| is over 0.5 m.

**LS-2, the line followed where it moves.**
- The prediction: on each moved stretch a pass drives whole, car 1's median |206| is 0.5 m or less. 206 is measured from the line the car loaded.
  - So it sits a median **0.74-1.24 m** off his line, up the wall (`regfig.out`).
- Fails if: a stretch's median |206| is over 0.5 m, or the log lacks "least-steer line … 967 row(s) moved".

**LS-3, steer where the line moves.**
- The prediction, per pass, for the median |203|:
  - on 6841-7058, **0.060** (run 7's one pass: 0.069);
  - on 8771-9213, **0.049** (run 7's one pass: 0.061).
  - These are the tyres' part ratios, 0.87 and 0.80. The κ_g ratios give 0.061 and 0.050.
- Fails if: a pass's median is at or over run 7's figure.
- Weak: each control is one pass.
- 5717-6040 is not scored: run 7 there is the landing's aftermath (|203| 0.70, slip 22.7°).

**LS-4, slip against steer on the 8 heavy banks.**
- The prediction:
  - the slip follows 203 at **66 ± 15° per unit**, r 0.7 or more;
  - the median |slip| stays **5° or more** (run 7: 7.0°);
  - where the line moves, the slip falls with the steer on the same slope.
- Fails if: the slope is outside 51-81, r is under 0.7, or the median |slip| on the 8 banks is under 5°.
- **Against his:** his corner slip is P's next read. If it is under 2°, the AI's 5° or more stands as the gap this line does not close.

**LS-5, apex speeds against his.** None of his 13 apexes lies on a moved row.
- The prediction:
  - every apex the AI drives stays **40 km/h or more under his** (run 7: 40-159 under);
  - each apex before the landing stays within run 7's range ±10 km/h: 1801: 249-263; 2047: 179-199; 2959: 212-219; 3508: 176-181; 5032: 192-198 (P's table, `p-l293-brake-kick-P` §1).
- Fails if: any apex comes within 40 km/h of his, or an apex before the landing leaves its range ±10.
- If either fails, the cause is not this line, which does not reach those rows. It is a bundle question for B's changes and the run.

**Unwelcome outcomes, in the words that would make them true:**
- "The least-steer line changed nothing measurable." LS-3 holds within noise and LS-4 and LS-5 hold.
- "The AI still slides 5-12° and reaches every apex 40 km/h or more under him."
- "Where it moves, the line cost steer." LS-3 fails.

**Degenerating:** after run 8, any of these, chosen to rescue a line, counts as degenerating:
- re-choosing the gates (p90 within 5%; 1.5 m and 0.25 m from the edge), c*, the ramp or the smoothing;
- moving a heavy bank by hand.

A change follows only from a new registration, scored on a run after it.

## 6. Corrections, mine

**The section's shape:** my first cross-section read showed a symmetric U, 38 m across with walls at ±55°. I took it for a trough.
- In fact the chain had joined another surface across a branch.
- With duplicates dropped and the least-turn rule, the section is a one-sided bowl. The figures in §0 are from that.

**The two first readings before the fixes in §1:** the capped file's `speed_kmh` read as his speed, and κ_g over ±10 rows.

**Builds 1-3:** each had a defect, described in §2.

**What I said to the user mid-turn:** "the top end is the road's real edge". That rests on one row's point cloud, plus the chain's stop rules.
- On some rows his own line sits 0.3 m under my "top". So the chain end is not the true edge there.
- Gate (b) is built on that weaker footing, and it stops the line short.

**A record header:** I printed one to my own output while reading run 7's columns. It went into no file.

## 7. Checked, and inferred

**Checked (commands in §8):**
- the bowls' shape at 8 rows and his side on them;
- κ_g against P's (0.98-1.03);
- the tyres' part by height (`sum_heavy.out`);
- the 203 fits;
- the slip slope;
- run 7's offsets;
- the build's gates;
- the edge check;
- the tests, the seeds and the end-to-end load;
- B's tests on both copies.

**Inferred:**
- that the steer and the slip fall in proportion to the tyres' part, from the two fits;
- the LS-3 figures;
- that the chain end is the road's edge, except where his line shows otherwise;
- that a skill gate would turn the line off at 0.70.

## 8. Commands (scratch `C:\consonance-scratch\c-l293\lsl\`)

Shorthand for the paths:
- P = `C:/consonance-scratch/p-l292/cap/ls2_landing1_capped_his_bank_L.csv`
- R = `C:/consonance-scratch/p-l292/road_ca0c4c676eee.bin`
- R7 = `C:/consonance-scratch/e-ls2/runs/ls2-run7/rec`

**The commands:**
- `node lsrow.js P R R7`, then `node sum.js`, gives `sum_heavy.out`. Widths are stripped from it, because a width is track geometry.
- `node steerfit.js R7`; `node slipfit.js R7`; `node r7bank.js R7`.
- `node leastline4.js P R t180_line_ls2.csv stretches.json`, then:
  - `node edge.js P R t180_line_ls2.csv`;
  - `node check.js P R t180_line_ls2.csv R7`;
  - `node regfig.js P R t180_line_ls2.csv R7`.
- `node leastlinetest.js <car data>`; `node seeds.js`; `node e2e.js <car data> <capped twin> t180_line_ls2.csv`.
- B's: `cd C:/consonance-scratch/b-l291/wt/driver/tools`, then `node parseall.js`, `selfcalls.js`, `profcalls.js`, `modcalls.js`, `linetest.js`, `fxtest.js` and `landtest.js` on each `script_opponent.lua`.

**Scripts (sha256, first 16):**
- `xsec.js` d64a48a314fc6525, `geom.js` 0476118887427426, `lsrow.js` 60621ddee5ae6a15, `sum.js` 615cf156719d4774;
- `leastline4.js` 87b5b08d84ff9dee, `check.js` fca63e681f5923da, `edge.js` 8e396baa4432f677, `regfig.js` 1872038f6fde4574;
- `steerfit.js` e5276dddbba4d92e, `slipfit.js` be76b3fffb055717, `r7bank.js` 853bbdb7b98f5e16;
- `leastlinetest.js` a9c177df1f0a0e5a, `seeds.js` 248c293671df8a53, `e2e.js` 1ce8dd32b2cafa3f.
- Kept as the trace of builds 1-3: `leastline.js`, `leastline2.js`, `leastline3.js`.

## 9. Correction after registration, before run 8: his corner slip is 13-31°, not 0.7°

The chair's L293 order gave "his 0.7°" as the slip target. That figure is the AI's own straight-line slip, not his (the librarian's
correction in `briefs/t180_export_ai_line.md`, 00:5x; P's read, `handback/p-l293-f1exit-slipsteer-P_2026-12-05.md` §0 and §2). This
section corrects my file by appending. §0 item 4 and LS-4 keep their words as the trace.

**What was wrong in this file:**
- §0 item 4, "It is never his 0.7°" and "The lever for his slip is the slip asked per unit of steer": both treat his slip as smaller
  than the AI's. It is larger.
- LS-4, "Against his: … If it is under 2°": the condition it waited on is now read, and it is not under 2°. The clause scores nothing.

**His slip and steer against run 7's car 1, on the same rows** (`hisbank.out`; his columns are P's per-row file, the AI's are run 7):

| rows | his slip into the turn, median (°) | his steer, median (÷180) | run 7 car 1 \|slip\| median (°) | run 7 \|203\| median |
|---|---|---|---|---|
| 405-1561 | 22.1 | 0.748 | 6.9 | 0.064 |
| 1789-1970 | 18.4 | 0.411 | 2.9 | 0.062 |
| 2269-2323 | 31.2 | 0.045 | 15.0 | 0.124 |
| 2859-3041 | 27.7 | 0.866 | 7.2 | 0.090 |
| 3471-3535 | 66.2 | 0.300 | 8.9 | 0.154 |
| 3762-3876 | 32.1 | 0.880 | 9.8 | 0.093 |
| 4537-4682 | 25.6 | 0.852 | 5.7 | 0.055 |
| 4973-5089 | 44.4 | 0.198 | 10.0 | 0.127 |
| moved 6841-7058 | 31.3 | 0.645 | 9.3 | 0.069 |
| moved 8771-9213 | 17.6 | 0.357 | 6.0 | 0.061 |

- checked: on every heavy bank the AI's median |slip| is under his, by 15.2-57.3° (each bank's gap computed from `hisbank.out`; I first wrote the least as 15.5, by hand).
- inferred: the AI's slip is into the turn, as his is. The AI's slip, signed by P's turn sign, has one sign on all 8 banks (−5.6 to −15.2
  as vdir − hdg). I have not checked that the record's angle convention matches P's cross product, so the direction is not confirmed.
- inferred, not comparable as read: his steer (wheel degrees ÷ 180) and the AI's 203 (the command into car7's law, front wheels steer ×
  108° off the velocity) are on different scales. The table puts them side by side; it does not rank them.

**What this changes in the answer:**
- **Where the line moves, it takes the AI's slip further from his.** LS-3 predicts less steer there, and by the slip law (66° per unit)
  less slip: about 9.3° → 8° on 6841-7058, against his 31.3°. On slip the least-steer line goes the wrong way. It is not built to close
  this gap, and nothing in this hand-back is.
- The lever for the gap stays where §0 put it: the slip asked per unit of steer (`DRIFT_GAIN`, car7 `:435`), which is B's file. Raising
  it toward his slip is a change to B's law, and it is not proposed here.
- Whether the AI's lost corner speed comes from the slide is now more doubtful: he slides more and keeps more speed. The librarian
  calls it open; I agree.

**LS-4c, added before run 8 (LS-4's other lines stand unchanged):**
- The prediction: on each heavy bank car 1 drives, its median |slip| stays **10° or more under his median slip into the turn** in the
  table above. Run 7's smallest gap is 15.2° (405-1561).
- Fails if: on any heavy bank the AI's median |slip| comes within 10° of his.
- The unwelcome outcome, in the words that would make it true: "The least-steer line does nothing for the AI's slide against his, and
  where it moves it widens the gap."
- Weak: LS-4c is nearly forced, since nothing in run 8's bundle from me raises slip. It is registered so that the gap is scored, not so
  that it can be credited to this line.

**P's read has landed,** so NEXT's last clause ("P reads his corner slip for LS-4") is met.

Command: `node hisbank.js <P's ls2_his_slip_steer_by_row.csv> R7` (scratch `C:\consonance-scratch\c-l293\lsl\`, sha256 7bce9d8781d8cecc).

NEXT: librarian collates this when the ring lands; E runs run 8 with this car's line merged into B's run-8 car when B and C are both green, and P reads his corner slip for LS-4
