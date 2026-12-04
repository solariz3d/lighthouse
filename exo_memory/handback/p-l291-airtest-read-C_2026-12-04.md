# L291: the read of B's six amended airtest cases and five new seeds (pane C, machine L, 2026-12-04)

The order: the chair's message of 08:04:12Z, "Ruled 02:0x", last item (`exo_memory/loop/packet_t180_ai_driver_n23_on_L_2026-12-04.md`).
TIER: prove it. BASE: room main cd3359238.

**What was read**, in B's worktree `<scratch>\b-l291\wt`, uncommitted, read only:
- `driver/tools/airtest.js`, sha256 3b966999a069ccf8 (B's `p-l291-merge2-B` §1);
- `driver/tools/seeds_air.js`, sha256 133dd51c2d40fc9c. That is the file as it stood at 08:1xZ, with the five `'pitch'` seeds. B's §2 sha (13651f95)
  is the earlier, three-line version.

**Conditions:**
- Offline; every run was gated on no `acs` in the same command.
- B's files were run as they are and never edited.
- My copies, scripts and outputs are in `C:\consonance-scratch\c-l291\run2\read\` (`rederive.*`, `at\`), with the evidence copies beside this file.

## 0. The answer

**CLEAN: the six cases assert my law's real output, and the five seeds are faults the hold could really have. Every seed is caught by airtest
alone.**

Two notes. Neither is a wrong case:
1. **All six cases sit where the command saturates** (u 2.6 to 11.6 before the clamp). airtest therefore tests the hold's presence and sign, not its
   gain or aim; B says so in §1.
   - checked: with the gain halved (KP 0.5), airtest stays 96/0.
   - checked: my module test catches that copy, 3 of 31 failing. The gain and aim are guarded there, and not in airtest.
2. **P at T̂ 0.375, pitch 1, does not test what its label says** ("rule (b)'s neutral zone, where C's step keeps the hold"). Its clutch 0 has two
   causes: the neutral branch keeping the hold, and the floor bound, because alpha −1 is under −1.6 + 1.5 = −0.1.
   - checked: with the neutral branch made to drop the hold, airtest stays **96/0**, and my module test catches it (1 of 31, "rule (b) neutral:
     the hold, 0.375").
   - The value is right; only the label claims more than the case can show.
   - A case that would show it: pitch −1 at the same row. Alpha is then +1, d is −1, and the hold gives u 1.875 → 1, so clutch 0. With the neutral
     branch dropping the hold, clutch is 1, and the floor bound does not apply at alpha +1.
   - B's call. The guard exists either way.

## 1. The six amended cases, re-derived

checked: `node rederive.js` (`rederive.out`). It codes the law from `t180_airpitch.lua` by hand:
- alpha = atan2(vy, vh) − body pitch;
- u = clamp(0.75·(3.5 − alpha) − 0.2·rate, 0, 1), with clutch = 1 − u⁵;
- rule (b) at T̂ ≤ 0.4 with d = θ + θ̇·T̂ − slope, and its bounds at 5.6 − 1.5 and −1.6 + 1.5;
- T̂ = (151 − row) / 80 on airtest's flat profile.

The rate is 0, because each case is one state: the first step of a flight, where `rate` returns 0 with no previous alpha (`t180_airpitch.lua:33`).

| case | T̂ (s) | rule (b) | alpha | u before the clamp | my result | B's expectation |
|---|---|---|---|---|---|---|
| G, the lip (row 100, body 0, level) | 0.6375 | no | 0.00 | 2.625 | gas 0, clutch 0 | gas 0, brake 0, clutch 0 ✓ |
| A, body 3 | 0.575 | no | −3.00 | 4.875 | gas 0, clutch 0 | clutch 0, gas 0, brake 0 ✓ |
| A, body 12 | 0.575 | no | −12.00 | 11.625 | gas 0, clutch 0 | ✓ |
| A, path −15 m/s on 80 | 0.575 | no | −10.62 | 10.590 | gas 0, clutch 0 | ✓ |
| P, row 121, pitch 1 | 0.375 | yes, d 1.00 (neutral) | −1.00 | 3.375 | gas 0, clutch 0 | ✓ (see note 2) |
| P, row 118, pitch 5 | 0.4125 | no | −5.00 | 6.375 | gas 0, clutch 0 | ✓ |

**The unamended neighbours still hold under my law** (same file):
- A at body −6, −12 and path +15 give alpha +6, +12 and +10.62, so u is 0 and the case is neutral;
- P at pitch 5 and at rate +10 press;
- P at pitch −5 and at rate −10 give gas.
- At rate −10, alpha is 0, above the floor bound (−0.1), so rule (b)'s gas stands and the hold's u of 2.625 is not used.
- Row 118 at pitch −5 gives alpha +5, so it is neutral.

**Run, not inferred: B's airtest, unchanged, on copies of carout-pitch's parts with my module broken one way each** (`at\mkparts.js`; outputs
`at\<name>.out`). My predictions were written before each run.

| module copy | airtest | predicted |
|---|---|---|
| as is (81e1d3ae…) | 96 passed, 0 failed | 96/0 ✓ |
| the hold's sign flipped | 85 / **11 failed** (the six and five neutral cases) | red ✓ |
| no hold (`return 0`) | 90 / **6 failed**, exactly the six | red ✓ |
| aim −20 | 90 / **6 failed**, exactly the six | red ✓ |
| aim 0 | 94 / **2 failed** (G, P pitch 1) | G and P pitch 1 ✓ |
| gain 0.5 | 96 / 0 | survives ✓ (note 1) |
| rule (b) neutral drops the hold | 96 / 0 | **I predicted red; wrong** (note 2) |

## 2. The five new seeds

checked: `node at/seeds5.js`. It copies B's five needles by hand and applies each to carout-pitch's `20_driver.lua` (LF, as seeds_air writes it).
- Each needle is found **exactly once**, and all five sit in `Opponent:airControl` (`20_driver.lua:832-891`).
- The broadest needle, `  local brake = 0`, is at `:870` only.
- Then B's airtest, unchanged, on each seeded copy (`at\seed1.out` … `seed5.out`).

| seed | a real fault? | airtest |
|---|---|---|
| 1. `ruleB = tHat <= 0.3` | yes: rule (b)'s gate constant drifted from `AIR_RULE_B_S` | **caught**, 2 failed: P pitch −5 and P rate −10 at T̂ 0.375 get the hold, not the gas |
| 2. `ruleB = true` | yes: the gate lost | **caught**, 4 failed: A at −6 (both rpm) and −12, and P row 118 at −5, get gas 1 |
| 3. `d` without `thetaRate * tHat` | yes: the prediction loses its rate term | **caught**, 1 failed: P at rate −10, where d becomes 0 and the hold presses. P at rate +10 cannot see it, because the hold presses there too at alpha 0. One case carries this seed. |
| 4. the brake with the press | yes as a regression of the ruling (no brake in any flight step). inferred: physically inert in the game, as the AI's brake torque is overridden to 0 in the air (C §7.2) | **caught**, 42 failed: every press case, C, and 33 record flights |
| 5. the ground gas held into the flight | yes: `self.groundGas` is set on every ground step (`:770`, `:979`) and was 1 before G | **caught**, 14 failed, G first |

So B's "airtest catches all five" holds, checked by running each, not by hand. B's own seeds_air run is the record of it.

**Faults these seeds do not cover, already covered elsewhere:**
- the wiring lines only my `aircontrol_test.lua` sees (alpha not stored, the rate not passed, the stabilizer's log line, the NaN warning);
- the module's own lines.
- My mutants cover both, and B ran them on the merged car: applied 21 / caught 21 / NOT APPLIED 0 (`p-l291-merge2-B` §0.3).

**A nit on the retirement, not a defect.** The nine `'old'` seeds are retired by their tag whenever the module is present, without checking that
their needle is gone.
- On carout-pitch each is gone (B §0.2(b): 0 matches there, 1 on carout-land), so today's count is right.
- A car that carried the module and still had an old line would print RETIRED for a fault still in it.
- Retiring only when the needle count is 0 would close that. B's call.

## 3. Corrections made in this read

- **My prediction for the neutral-zone copy was wrong** (red predicted, 96/0 run). The floor bound at alpha −1 explains it, and it became note 2.
- **I first read B's airtest diff as the whole file changing** (741 lines out, 766 in) and took it for a line-ending flip. That came from my own
  `-c core.autocrlf=false`. The worktree has `core.autocrlf true`, and B's plain `git diff --stat` shows 41 lines changed. Not a finding.

## 4. Not done

- No edit to B's files. B's seeds_air run is B's; I ran airtest only, five seeded copies and seven module copies.
- Nothing under d693-transfer\. AC was not started.

NEXT: librarian collate with B's seeds_air run and commit when both are in; E starts run 2 when the chair rules both green
