# p-d703-brakepass-A: the close read of the first bank's brake, for D704 (pane A, machine D, 2026-12-07 04:0x-04:2xZ)

The order: the chair's 04:01:09Z, "D703 same lap: the close read (you, the non-builder). No AC, no build". The collation it reads is
`exo_memory/librarian/2026-12-06.md` "22:00". TIER: check it. No AC was run and nothing was built; these are reads of E's records.

## Ruling

**Neither, as asked. It is the brake still applied when the car lands from a small hop at rows 47-51.**

- **Q1, does the brake cause the slide? Yes, but the brake that matters is the one AC applied as the front wheels came back down.
  How hard the law braked on rows 50-79 does not decide it.**
  - All seven runs with slip recorded leave the road for 2-5 rows at rows 47-52, and OL1, which has no slip recorded, rises the same
    0.10 m. The fronts land at rows 49-52.
  - Landing under AC's brake at 0.45-0.69 (v5p, v5s, v5t), the fronts locked and stayed locked for 27-37 rows, through the turn-in.
    The car under-turned while they were locked, and the law's yaw loop wound the steer to -48° to -53°.
  - When the fronts started rolling again, the car snapped the other way: rBody - ask reached +1.26 to +1.99 rad/s, and the slide
    reached 18.7-47.6°.
  - Landing under AC's brake at 0.07-0.11 (OL2, OL3, v5o, inp2b), no front locked, and the slide stayed at 8.8° or less. Yet the law's
    own brake on rows 50-64 was almost the same in those runs (0.80-0.85) as in the three that slid (0.99-1.00).
  - B's falsifier cannot fire at speed: every run that reached the bank above 200 km/h had a braking law there. §4 reads the two
    slow runs that did not brake.
- **Q2, does the braking pass leave grip for the turn? On the ground, yes. Over the hop, no deceleration is available at all.**
  - The target falls at the pass's slope, 27.5-30.0 m/s², in all eight runs over rows 44-56. I found no sharp ceiling drop on rows 20-84.
  - Across the hop the car manages only 6.9-9.3 m/s², because its wheels are light and then in the air. So it falls 19-31 km/h behind
    the target by row 56 in every run, and the law's pedal (0.05 per km/h of error) asks a full brake just as the turn-in starts.
  - Whether that ask is applied at the landing depends on when the law began braking. v5o's plan began at row 40, so AC's brake was
    0.03 at row 47. v5p's plans began at rows 8-23, so AC's brake was 0.36-0.64 at row 47.
  - On the ground, inp2b followed the 30 m/s² pass within 7.0-9.9 km/h (rows 64-80), with its fronts rolling (slip -0.02 to -0.04,
    rows 68-100) and its tyres giving 40.5-83.7 m/s² sideways (rows 64-112). The pass and the turn fitted together there.
- **Do not build:** another ceiling, or any change that brings the applied brake higher at rows 47-51. §6 is my view of the lever.

## §1 Inputs

- **The records:** E's `C:\consonance-scratch\e-d700\p1\<run>\rec` for ol1, ol2, ol3, v5k, v5o, v5ob (inp2b), v5p, v5s, v5t and slip.
  - E's lag run reached only row 47 and is not used.
  - Each run's profile is the car's profile csv in `<run>\removed\car\data`. All ten are the same file (sha256 bbe7c148252b4aff).
- **The edges:** E's `bprobe\ls4_edges_D.v5.local.csv`. They are carried into the reader's columns but not used in this read.
- **The law:** `C:\consonance-scratch\b-d703\law_v5s_1a5638f.lua` (sha256 80d33a2b6428f94e), lines 446-480, the yaw loop.
- **The record's own columns** (the harness `e_l286_harness.lua` :293-321 in `v5s\removed\app`):
  - `brake` and `gas` are AC's applied pedals, `car.brake` and `car.gas`. p202 and p201 are what the law wrote.
  - `steer` is AC's, in degrees.
  - `st0-3` is suspension travel and `sr0-3` is AC's slipRatio, both in wheel order FL FR RL RR.
  - `ground` is the car's height above the road straight below it, less 1 m.
  - `lk0-3` reads 2.00 kN flat on his car and is not used.
- **Readers**, all in `C:\consonance-scratch\a-d703\brakepass\`:

| reader | sha256 | what it does | outputs |
|---|---|---|---|
| `bankyaw2.js` | f56a5f61cf9ccc6d | A's D702 `bankyaw.js` (d5b1e3ae19b8e040), plus p202, p201 and p204 per frame. It skips frames before the law has a row, and frames at rest. Run as `node bankyaw2.js <rec> <profile csv> <edges csv> 0 70 0.02`; for slip, 16.4 50 0.02. | `by_<run>.out` |
| `tab.awk` | 026f4b9dbd9d9167 | One line per run over rows 40-130, first pass. Beta and rBody-ask count only frames with \|ground\| ≤ 0.5. Run as `awk -v RUN=<run> -v T0=<0, 37 for slip> -f tab.awk by_<run>.out`. | `tab_bank1.out` b5402e9f74f7d5cd |
| row print | (command in §2) | Rows 50-124, every 2nd row. | `rows_50_124.out` 48f2c1f9db823541 |
| `wheels.awk` | a2bad1c95ca40ad8 | The law's against AC's pedals, the steer and the slip ratios, rows 40-100. | `wheels_40_100.out` b409224d42010880 |
| `air.awk` | fda362a1e74570f6 | Every frame on rows 42-58. Printed to screen; its reading is in §3. | — |
| `lock.awk` | 8fb317f1bf8a30ed | The hop, the touchdown, the front lock and the release. | `lock_bank1.out` 9a88785ee9ab6732 |
| `onset.awk` | 2539a1f52858367d | Where the brake starts, AC's ramp, and the hop against the pass. | `onset_bank1.out` 8e0be3778fc2734d |
| `hopline.js` | 2994bb7f0fc8f615 | The line's vertical curvature at 2, 5 and 10 rows; curvatures only. | `hopline_36_60.out` 859943d69a9af749 |
| `susp.awk` | 3c82874d1667e733 | Suspension travel and slip ratios, rows 34-60. | `susp_34_60.out` 2913c0a7c4b6a550 |

## §2 Q1: the table

Sources:
- `tab_bank1.out` gives the law's brake means and the worst beta and rBody-ask on the ground, rows 60-130.
- `lock_bank1.out` gives the touchdown and the lock.
- `onset_bank1.out` gives the start of the law's brake and AC's brake at row 47.

| run | law's brake (p202), mean on rows 50-64 / 65-79 | law brakes from row | AC's brake at row 47 | fronts land (row, AC's brake) | fronts locked (slip ≤ -0.9) | AC's steer when they let go | worst \|beta\| on the ground (row) | worst rBody - ask |
|---|---|---|---|---|---|---|---|---|
| OL1 | 0.78 / 0.50 | 40 | 0.04 | slip not recorded | — | — | 2.4° (77) | 0.07 |
| OL2 | 0.80 / 0.51 | 40 | 0.03 | 49, 0.07 | 0 rows | — | 2.4° (77) | 0.03 |
| OL3 | 0.85 / 0.23 | 40 | 0.03 | 52, 0.11 | 0 rows | — | 7.5° (66) | 0.67 |
| v5o | 0.83 / 0.24 | 40 | 0.03 | 51, 0.09 | 0 rows | — | 8.8° (79) | 0.73 |
| inp2b (v5ob) | 0.81 / 0.40 | 40 | 0.03 | 51, 0.09 | 0 rows | — | 5.7° (80) | 0.43 |
| v5p | 1.00 / 0.96 | 8 | 0.64 | 50, 0.69 | 37 rows, 50-88 | -53.1° (row 89) | 19.7° (110) | 1.26 |
| v5s | 0.99 / 0.73 | 23 | 0.36 | 50, 0.45 | 27 rows, 52-78 | -50.5° (row 79) | 18.7° (100) | 1.32 |
| v5t | 0.99 / 0.69 | 18 | 0.48 | 50, 0.55 | 28 rows, 50-77 | -47.6° (row 78) | 47.6° (129) | 1.99 |

- **OL1 and OL2 did not slide on the bank.**
  - |beta| stayed at 2.4° or less while on the ground. They drifted to the low side (offH -5.47 at row 100) and left the road near
    row 106: ground 21.88 m at row 108.
  - Their 43-44° in an unfiltered pass of the same reader is the car after it left the road.
- **The steps for v5s**, from `rows_50_124.out` and `wheels_40_100.out`:
  - **Rows 52-78: locked.** The fronts' slip is -0.73 to -1.00 while AC's brake rises 0.48 → 0.82.
    - The car under-turns: rBody - ask is -1.10 at row 66 and -1.19 at row 68.
    - The written steer goes -0.315 → -0.433 (rows 66-76), and AC's steer -23.4° → -42.6° (rows 64-76).
  - **Rows 79-84: they let go.** The front-left goes -0.786 at row 80 → -0.058 at row 84, with AC's brake still at 0.79-0.74.
    rBody - ask goes +1.24 at row 80 and +1.12 at row 84.
  - **To row 100:** beta goes -3.8° (row 80) → -18.7° (row 100).
- **v5t has the same shape:**
  - locked to row 77, with rBody - ask -0.86 to -1.03 on rows 66-72;
  - the front-left -0.642 at row 80, then -0.005 at row 84;
  - rBody - ask +0.70 (row 78), +1.80 (row 82) and +1.99 (row 84).
- **v5p has the same shape:**
  - rBody - ask -0.68 to -0.84 on rows 68-74;
  - the front-right lets go first (-0.684 at row 80), with AC's brake at 0.96;
  - rBody - ask +0.90 at row 80 and +1.11 at row 84.
- **inp2b, for contrast:**
  - Its fronts slipped -0.38 to -0.45 for rows 51-58 after landing, under AC's brake at 0.10-0.27. They were -0.116 at row 64, and
    -0.02 to -0.04 from row 68 to 100 under AC's brake at 0.41-0.52.
  - Its rBody - ask stayed between -0.78 and +0.43. AC's steer grew to -68.4° by row 100 with the fronts rolling the whole way.
  - So a large steer alone does not snap the car. The snap comes when a locked front starts rolling again at a large steer.
- **The law winds the steer while the front is locked:**
  - The steer is `uFF - (kp e + yawI)` with `e = rWant - r` (`law_v5s_1a5638f.lua`:453, :477-480).
  - Its anti-windup stops the integral only when the steer is at its cap (:479).
  - A locked front turns no yaw, so e stays positive and the integral grows.
  - inferred: how much of the -48° to -53° is integral and how much is the line's own kinematic steer is not split in the record; the
    record carries only the summed steer.

## §3 The hop at rows 47-51

`susp_34_60.out` and `air.awk` (every frame, rows 42-58) give:
- **All four suspension travels go to full droop**, from 0.10-0.15 m to 0.005-0.008 m, at rows 48-52 in inp2b and in v5s.
- **The slip ratio is exactly 0.000 on every wheel at the same time.**
  - In inp2b that runs from 17.154 s at row 48 to 17.190 s at row 51; in v5s from 17.599 s at row 48 to 17.629 s at row 50.
  - The rears stay at 0 until row 56-57.
- **ground rises from about -0.08 to +0.12 m.**
- `lock_bank1.out` finds the same in OL2, OL3, v5o, inp2b, v5p, v5s and v5t: 2-23 frames with no wheel slipping, on rows 47-52,
  hop 0.10-0.13 m, at 252-323 km/h.

inferred:
- The car is off the road there: no wheel slips, every spring is at full droop, and the car stands 0.2 m higher.
- A wheel braked in the air slows with nothing to spin it back up. It lands slipping -0.38 under a light brake (inp2b) or locked under
  0.45 or more (v5s).

**Not the line.** `hopline_36_60.out` reads the line's vertical second difference as 0 or positive on rows 36-51 at 2, 5 and 10 rows: a
dip, not a crest. Its first negative values are at row 52 (2 rows) and row 53 (5 rows). So the hop comes from the road's surface under
the car, or from the car's own response to it. Which one is unread.

## §4 B's falsifier: the runs that did not brake on rows 50-79

B's words, `p-d703-law-B_2026-12-06.md` §12.4: "a record showing the 19° slide in v5p and v5s came from something other than the
brake, for example the same slide in a run that did not brake on rows 50-79."

**At speed, no such run exists.** Every run that reached row 50 above 200 km/h had the law braking there, at 0.78-1.00 (mean, rows
50-64). Two slow runs did not brake. Both are in `tab_bank1.out`.

- **v5k: no brake, 104-127 km/h on rows 77-100.** Worst |beta| 4.6° (row 65), rBody - ask 0.19 at most. No slide.
- **slip (E's D700 slip run, the pass from 37 s on): no brake, 77-83 km/h.** |beta| reached 22.6° at row 66 (23.4° the frame
  maximum) and rBody - ask +1.05 to +1.12. **That is a slide on the same rows without a brake.** I do not count it as the same slide:
  - It ran at a third of the bank's speed, inside the recovery hold's 80 km/h target.
  - The ask was 0.14 rad/s, against 0.5-0.9 in the v5p-plan runs.
  - The tyres pushed the car up the slope: tyre -5.7 m/s² against gravity's +4.8 at row 66. In the v5p-plan runs the tyres pushed
    toward the inside of the turn at +20 to +77.
  - The over-rotation began at row 48 (rBody 0.71 against an ask of 0.17) while the written steer still turned into the bend
    (-0.28). After it, the steer swung to +0.71.
  - inferred: a car too slow for the bank, sliding down it. The chair may weigh it otherwise; its frames are in `by_slip.out`.
- **What the records give instead of B's test:**
  - Five runs braked hard by the law's column and did not slide: OL1, OL2, OL3, v5o and inp2b, 0.78-0.85 on rows 50-64.
  - What separates them from the three that slid is AC's applied brake at the landing: 0.07-0.11 against 0.45-0.69. Whether the fronts
    locked follows that one value in all seven runs with slip recorded.

## §5 Q2: the pass, the hop and the pedal

From `onset_bank1.out`, over rows 44-56:

| run | the target's slope (pass) | the car's deceleration | km/h over the target at row 56 | AC's brake ramp (0.1 → 0.4) |
|---|---|---|---|---|
| OL1, OL2, OL3, v5o | 27.5 m/s² | 7.0-9.3 m/s² | 19.0-19.8 | 2.14-2.31 per s |
| inp2b | 30.0 | 6.9 | 21.0 | 2.29 |
| v5p, v5s, v5t | 27.5-30.0 | 7.9-9.1 | 27.6-31.3 | 1.63-1.70 |

- **No sharp drop.** On rows 20-84 the v5p target falls 271.9 → 167.5 km/h, which is 27.7 m/s² over 64 m.
  - inferred: worked by hand from those two printed values, (75.53² - 46.53²) / 128.
  - v5s and v5t fall at the same slope (`by_*.out`, the p204 column).
- **The full ask comes from the hop.** The car cannot decelerate with its wheels light or in the air, while the target keeps falling at
  the pass's slope. The law's pedal, want = (target - kmh) x 0.05 (`law_v5s_1a5638f.lua`:19 GAS_PER_KMH 0.05, :512;
  filtered at 30 Hz, :20 and :513-514), reaches 0.95 at a 19 km/h error. The law's own filter is fast, so the 1.6-2.3 per second
  ramp below is not the law's (where it comes from is unread; it was C's item at step 0).
- **Applied brake lags the law's.**
  - AC's brake reached 0.1 eleven to twelve rows after the law's started in the v5o plans (law row 40, AC row 51-52). After that it
    rose at 1.6-2.3 per second.
  - The v5p plans started braking at rows 8-23, so their applied brake had climbed to 0.36-0.64 by row 47.
  - inferred: inp2b's light landing was timing, not design. Its plan began braking late enough that AC's pedal had not yet risen.
- **AC's gas runs with its brake:** in v5s at row 52, AC's gas is 0.29 and its brake 0.48 together, while the law writes gas 0
  (`wheels_40_100.out`). Observed only; this is the overlap A's step 0 left with C.

## §6 For D704, my view

**The lever.** What locks the fronts is the applied brake at the landing. The pass's slope does not lock them on the ground. Three
levers, in my order:

1. **A front-lock limit on the written brake**, easing it while a front slip ratio is past about -0.15.
   - The record carries sr0-3. Whether the law can read slip ratio is unread.
   - It is general: any hop on the lap does this again, and the lap is long.
2. **The yaw loop's integral held while a front is locked.** The integral should not grow against an axle that cannot turn the car.
3. **The plan's pass given no deceleration over the hop**, so the brake is done before row 44 or starts after row 56.
   - It needs the hop's rows, which the line cannot give (§3). E's ground and droop columns can.

**What would change my mind:**
- a run that lands with AC's brake at 0.45 or more and keeps its fronts rolling; or
- a run whose fronts lock at the landing and that does not slide.

v5r and the second bank wait, as the chair ruled; nothing here touches them.

## §7 Not done

- Which surface feature makes the hop (§3) is unread. It would need E's mesh probe at rows 44-56.
- The split of the steer at the release into integral and kinematic parts.
- Why the fronts let go while AC's brake was still 0.74-0.96 (v5p, v5s, v5t at rows 78-84). inferred: the bank's growing push
  (roll 31-34°) loads the tyres; this is unchecked.
- The pre-D702 records (OL1, v5k, slip) carry no slip ratio.

## §8 Corrections and additions

- **To my own D703 step 0** (`p-d703-brake-A_2026-12-06.md` §3, 25f1cdd12): I wrote that k·n ≥ 0 on all 185 grounded rows 36-220,
  "so no speed lifts it".
  - That holds for the line's curvature over ±10 rows only.
  - The car leaves the road at rows 47-51 in every run here, at 252-323 km/h.
  - `crestframe.js` counted those rows as grounded, because its test was |ground| ≤ 0.5 m and they read 0.04-0.12.
  - Corrected: there is no lift-off from the line's curvature at any speed, but the road lifts the car at rows 47-51 regardless of
    speed.
- **An addition to B's §12 table, not a correction.** Its brake columns are the law's p202. AC's applied brake differs by up to 0.6 on
  the hop's rows: inp2b at row 52 is law 0.71 against AC 0.10. "inp2b braked 0.74-0.94 on rows 50-64" is the law's; AC applied 0.10-0.41
  on rows 52-64 (`wheels_40_100.out`).
- **On the librarian's 22:00 candidate** ("wherever a ceiling drops sharply before a turn-in, the plan asks a full brake while the line
  asks the turn"): the records do not show a sharp drop, and on the ground the 30 m/s² pass left grip for the turn (§5). The full
  brake is asked over the hop. The candidate's half about the pass having no grip budget is right in kind. It bites only where the car
  has no grip at all, in the air.
- **My own, in this read:**
  - My first table counted frames off the road, which gave OL1 and OL2 43-44°. Fixed with the ground filter.
  - The wheel-load columns read 2.00 kN flat and are dropped.
  - The reader gained its at-rest guard after the first runs. Every record was re-run on the final version (f56a5f61cf9ccc6d), and
    `tab_bank1.out` and `rows_50_124.out` came out byte-identical.
