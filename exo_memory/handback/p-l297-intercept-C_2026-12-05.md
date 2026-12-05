# L297 (pane C, machine L): an interception steering law for the AI, proposed against car11's steer path. It fits this controller; in it, the chasing comes from the terms on the present error, not from the pursuit geometry

Seat: pane C (L). This answers the chair's L297 order (sent 10:42:58Z, delivered 10:51:19Z), taken after the override-path read
(`p-l296-car13-C` §6, 581f3e78c).
- BASE: room a8dc40cad.
- TIER: check it. Read only: nothing was built, and no car file changed. No build until car11 is scored.
- Only small node readers ran over existing records. AC was not touched.
- Car code stays in scratch. This file cites by file and line, and states the law as equations, not code.
- Line numbers are car11's `script_opponent.lua` (`C:\consonance-scratch\c-l297\car11\`).

## 0. The answers

- **The law (§3):** steer the curvature that brings the car's predicted course, D = V × 0.6 s ahead, onto the line there.
  - The prediction assumes the car bends as the line bends. Only the miss of that predicted course is corrected, and only past a
    0.3 m deadband.
  - It has no term on the present offset and no gain that grows with it. The present offset enters only through the predicted miss,
    at weight 2/D² (about 1/1800 per m at 360 km/h, against the 0.065 rad per m the pull to the line has now).
  - The nose's drift target follows the line's turn, not each correction.
- **What it replaces (§4):**
  - in `profileSteer` (:816-888): the two aim points, the pull to the line (`lineTerm` :804-814), and the steer PID with its
    offset-scheduled kP;
  - in car11's own `updateSteer` (:984-1000): the drift target taken from the steer;
  - the drift loop's two gain sets, and the reset at each zone change.
  - The head's `updateSteer` at :174 stays: it runs only with no profile (:985).
- **Does it fit?** Yes, better than it would on most cars (§2):
  - in this car the steer sets the front tyres' lateral force directly, whichever way the nose points;
  - so the steer is a command of lateral acceleration, which is what proportional navigation commands.
  - The honest part: the pursuit geometry already in the car is the same family. What chases is around it: the pull to the line on
    the present offset, a gain that grows with the present offset, a short lookahead, and a nose that follows every steer correction.
- **Registered rows (§5):** the nose band, and the slow offset mode I measured (§1). Apex speeds are held to run 10's, since pace is
  the profile's, not the steer's.
- **Unwelcome outcomes:**
  - **"the chasing is the nose, not the course":** the offset mode goes but the nose band stays;
  - **"too slow for the corners":** an apex falls more than 10 km/h under run 10, or the car leaves its line.

## 1. What the records say the present law does (checked)

- **The slow mode, the course weaving about the line:** `C:\consonance-scratch\c-l297\intercept\offband.js` (sha256
  e9d33be617a66e89) → `offband.out` (bba699dc0b9407e8).
  - It reads car 1's line offset (p206) on ground frames in mode 1, smoothed 0.1 s, with a 3 s trend removed, on 4 s blocks.

  | record | blocks | offset p2p p50 (p90) | frequency p50 (p10-p90) | r(offset, steer) |
  |---|---|---|---|---|
  | F1, f1split95p (car7's driver) | 54 | **0.95 m** (1.55) | **0.63 Hz** (0.13-0.88) | 0.48 |
  | L-S2 run 9 | 3 | 0.53 m (0.88) | 1.13 Hz (0.63-1.63) | 0.30 |
  | L-S2 run 10 (car10) | 5 | 0.49 m (0.96) | 1.13 Hz (0.88-1.38) | 0.26 |

  - L-S2 gives few blocks: few ground spells there are 7 s long in mode 1. With "any wheel loaded" as ground, F1 reads the same
    either way.
- **The fast band, the nose (B's `b-l293\band.js`, df8f90710ef8e7a3, run here unchanged):**
  - f1split95p: all blocks p50 **5.61°** (p90 15.76), zone 0 5.23° (B's `band_zone.out`);
  - L-S2 run 9: 5.55° (p90 8.99), zone 0 4.31°, zone 1 6.92°;
  - L-S2 run 10: **5.07°** (p90 8.70), zone 0 3.70°, zone 1 6.70°. The nose band's zero-crossing frequency is 3.0 Hz on L-S2 and
    1.5 Hz on F1.
- **Apex speeds, run 10 (car10) against his:** checked, P's `p-l296\score8.js` on `ls2-run10\rec` (its LS-5: the least km/h within ±30
  rows of his apex):

  | apex row | his | run 10, each pass |
  |---|---|---|
  | 237 | 317.5 | 287 286 288 290 |
  | 1801 | 407.5 | 259 264 259 267 |
  | 2047 | 281.8 | 208 220 200 216 |
  | 2959 | 322.4 | 220 220 214 214 |
  | 3508 | 236.1 | 187 186 184 188 |
  | 5032 | 237.6 | 191 198 197 192 |
  | 5784 | 303.4 | 238 106 216 (the landing) |
  | 6156 | 267.4 | 215 217 210 |
  | 6387 | 283.6 | 202 198 190 |
  | 7297 | 384.8 | 262 255 |
  | 7601 | 259.6 | 189 195 |
  | 8247 | 303.6 | 223 225 |
  | 8619 | 281.7 | 192 197 |

## 2. The plant, from the code, and why the law fits it

- **The steer sets the path, not the nose:**
  - car11's `updateSteer` (:984-1000) sets the front wheel angle to the drift angle plus steer × 0.6 × 180°, and the rear to the drift
    angle plus the drift loop's offset × 180°;
  - the drift angle is the velocity's angle in the car's frame (:986);
  - so each wheel points along the travel, turned by its own offset;
  - the head's `Wheel:update` (:109-144) gives a lateral force of −300 × clamp(g_y, 1, 4) × the wheel's lateral velocity. That is
    linear, and does not saturate.
  - inferred: the front axle's lateral force is about 2 × 300 × g × V × sin(1.885 s) on 850 kg (`car.ini` TOTALMASS). It is set by
    the steer s alone, whatever the nose does. The course's turn rate is then about **1.33 × g × s rad/s, at any speed**, and the
    curvature per unit steer is about 1.33 g / V. That excludes the rear and the yaw-rate lever terms.
- **The nose is driven, not driving:**
  - the drift loop's target is the steer itself, in radians (`driftPID:update(steerNormalized × −DRIFT_GAIN, …)`, :993), so every
    steer correction also asks the nose to rotate (s = 0.036, F1's in-band steer p2p, is 2.1°);
  - the nose moves the path only through the jet, whose thrust acts along the body (`script_turbojet.lua:129`): T × sin(drift).
- **So the steer is a lateral-acceleration command on a plant with no tyre lag.** Proportional navigation commands lateral
  acceleration from the predicted miss, so the law maps onto the steer with nothing in between.
- **Where the present law chases (inferred, from the code; the frequency is checked in §1):**
  - the pursuit angle to the mean of two points 30 × scale and 45 × scale m ahead (:402, :833-850). At 360 km/h scale is 0.9, so
    those are 27 and 40.5 m: a lookahead of 0.27-0.40 s;
  - `lineTerm`: −0.065 rad per m of the present offset (:804-814, :475). That is about 2.2 × the pursuit's own offset weight at
    34 m (1/34);
  - the PID's kP = clamp(|offset| / 2, 1, 4) (:879-881). The bigger the present miss, up to 4 × harder each step: the "last mistake"
    sets the gain;
  - kD 0.1 on the measurement, with 0.05 s output damping (:153-159).
  - A linear model of the course loop: the turn rate is 1.33 × kP × (angle to the aim − 0.065 × offset), and the offset rate is
    V × course error. At 100 m/s this gives a lightly damped mode at **0.56 Hz (ζ 0.19) at kP 1 and 1.1 Hz (ζ 0.38) at kP 4**.
    F1's measured offset mode is 0.63 Hz (§1). I registered nothing on this model; I use it here only to say the mode it predicts is
    the one the records show.

## 3. The law (C-I1, the bearing law), as equations

Each ground step in mode 1, outside the lip window and the landing recovery, which keep their own steer (§4). V is the planar speed.
t̂ and n̂ are the travel direction and its left normal in the car's plane.

1. **The lookahead:** D = max(20 m, V × T_L), with T_L = 0.6 s. That is about 60 m at 360 km/h, against the head's 27-40 m.
2. **The line's turn over the lookahead:** κ_L is the line's mean in-plane curvature from the car's row to D ahead. The code already
   computes this on banks, as the chord × 2 mean(d) / mean(d²) (:860-877). Here it is used on every row, not weighted by the bank.
3. **The predicted course:** the car carried D along its travel, bending as the line bends: P = p + D t̂ + ½ κ_L D² n̂. No measured
   turn rate and no nose angle enter it.
4. **The miss:** Q is the line's point D ahead of the car's row (row i + f + D), and ν̂_Q is the line's normal there.
   m = (P − Q) · ν̂_Q.
5. **Act only on drift:** m̃ = sign(m) × max(0, |m| − M0), with M0 = 0.3 m. While the predicted course meets the line within 0.3 m,
   the correction is 0 and the steer is the feed-forward alone.
6. **The curvature commanded:** κ* = κ_L − 2 m̃ / D². This is the constant bend that closes the miss over D. Linearised on a straight
   (m = y + D ψ): κ* = −2ψ/D − 2y/D², which gives ω_n = √2 / T_L (2.36 rad/s, 0.375 Hz) and ζ = 0.71, with no dependence on speed.
7. **The steer:** s = K_S × κ*, with K_S = V / (1.33 × clamp(g_y, 1, 4)) from §2.
   - inferred: that inversion leaves out the rear's force. **It is fitted before any build** (§5, gate G1). B's bank fit, 10.8 m of
     steer per unit of in-plane curvature (`BANK_FF_K_M`, :450, from run 6's 203 on banked rows), is the same quantity on banks.
   - A wrong K_S is not fatal: the miss is measured, so an under-steering K_S shows as a larger m, which is corrected. But the
     deadband then lets 0.3 m stand.
8. **The nose:** the drift loop's target becomes K_S × κ_L, the line's turn, in place of s, the steer with its corrections.
   - It is rate-limited at 1 per s, the landing recovery's own window rate (LAND_STEER_RATE, :446).
   - The loop keeps the straight gains (0.2, 0, 0.02, :441) everywhere. There is no entry set and no zone reset: κ_L rises up to
     0.6 s before a corner, which is the lead the entry gains and TURNIN_LEAD_S (:440) supplied.
   - **This item is the least sure.** The entry gains were earned at the oval's turn-in (:442). The fallback is to keep both gain sets
     and make the switch bumpless instead of resetting (my L297 diff's item 3b, `p-l297-steer-diff-C` :57).

**What it does not have:**
- no `lineTerm`;
- no aim angle;
- no PID on a composite angle;
- no measured course rate or nose angle in the command. The nose's jet wobble on the path is a disturbance the 0.6 s prediction
  averages, not one it answers.

## 4. What it replaces in car11, and what it keeps

| car11 | now | under C-I1 |
|---|---|---|
| `profileSteer` :816-888 | the two aim points (:402, :833-850), `angleToTarget`; the bank chord taken off (:860-877) | the miss m at D (§3.1-3.5); the chord machinery kept as κ_L on every row |
| `lineTerm` :804-814; LINE_GAIN, LINE_RATE_T_S, its filter and cap (:475-478) | −0.065 × (offset + T × its rate) | removed |
| `steerPID` (:153-159), its use :879-881 | kP = clamp(\|offset\|/2, 1, 4), kD 0.1 | removed. s = K_S κ* |
| BANK_FF_* (:448-450), `ff` | a feed-forward on banks only | replaced by K_S κ_L on every row |
| car11's `updateSteer` :984-1000 | drift target = s (rad); entry/straight gains (:441-442); reset at each zone change (:989) | drift target = K_S κ_L, rate-limited; straight gains throughout; no reset (§3.8) |
| the head's `updateSteer` :174 | runs only with no profile (:985) | unchanged |

**Kept:**
- the pit exit's call (:1394, the pit line with `noBackFrame`), and below 100 km/h: the old law. The prediction at walking speed is
  noise (the D693 standstill notes at :825-827);
- the lip window (`lipStep`, mode 2, the drift loop frozen, :1628-1633);
- the landing recovery's cap and rate (:1635-1649), applied to the new s;
- the flight's air control, untouched.

## 5. Registered before any build

**Gates before building:**
- **G0:** car11 is scored first. car11 is the weave test (the rate part off), and C-I1's comparison base is whichever of car10 and
  car11 drives better on its rows.
- **G1:** P fits K_S from the records: 203 against the travel's measured curvature, on flat rows with steady steer. If the fit's r is
  under 0.8, or its K_S differs from V/(1.33 g) by more than 2 ×, the plant reading in §2 is wrong. Then I re-derive before any build.

**The rows.** On the car built as C-I1 over the G0 base. F1 is parked as f1split95p was set up. L-S2 is as run 10 was. One run each.

| # | row | instrument | baseline | pass |
|---|---|---|---|---|
| R1 | nose swing, 2.5-7 Hz band, F1 | `b-l293\band.js`, all blocks | 5.61° p50 (p90 15.76); car11 when scored | **p50 ≤ 3.0°, p90 ≤ 8.0°**, and at least 30 % under car11's p50 |
| R2 | nose swing, 2.5-7 Hz band, L-S2 | the same | run 10: 5.07° (p90 8.70) | **p50 ≤ 3.5°, p90 ≤ 7.0°** |
| R3 | the course's chasing mode, F1 | `intercept\offband.js` | 0.95 m at 0.63 Hz | **offset p2p p50 ≤ 0.6 m, frequency p50 ≤ 0.45 Hz** (C-I1's mode is 0.375 Hz) |
| R4 | apex speeds, L-S2 | P's `score8.js`, LS-5 | run 10 (§1) | at every apex but 5784 (the landing), **the lowest pass ≥ run 10's lowest − 10 km/h** |
| R5 | holding the line, L-S2 and F1 | p206 | — | **\|p206\| ≤ 3 m on every ground frame in mode 1**; no stuck or put-back the run before did not have |

- R4 holds the steer to the profile's pace. Against his, the AI stays 27-149 km/h under at those apexes in run 10. That margin
  belongs to the profile and the pace cap (0.70, the brief at 54321f7e2), not to this law. A steer law can lose pace but not make it.

**The unwelcome outcomes, in their own words:**
- **"the chasing is the nose, not the course."** True if R3 passes and R1 reads ≥ 4.5° on F1. Then the law fixed the slow mode, and
  his twerk is the drift loop and the plant's nose, which C-I1 only stops feeding. The next thing is the nose loop itself, not the
  steer.
- **"too slow for the corners."** True if R4 or R5 fails. Then the 0.6 s horizon or K_S is wrong. A car off its line weaves for
  other reasons, so R1-R3 are void on that run.
- **Between them:** if R3 passes and R1 is between 3.0° and 4.5°, both the course and the nose are in his twerk.

## 6. What I don't know

- inferred: that the slow mode at 0.63 Hz is the "subtle chasing" he sees. His words fit a slow weave of the path as well as the
  3 Hz nose. P's records side, or his eye on a car with each fixed alone, would say which.
- inferred: the plant gain in §2 leaves out the rear's force and the yaw-rate lever terms. G1 is there for that.
- The deadband can hold a slow wander of ±0.3 m. That is below 0.1 Hz by the linear model, outside both bands. It is the price of
  "only when it drifts", and R5 bounds it.
- I have no record of his own nose band. R1 and R2 are therefore set against the AI's own, not his.

## 7. Corrections

- The order cites `updateSteer :174` and `profileSteer :814`. In car11, :174 is the head's `updateSteer`, which runs only with no
  profile. The one in force is car11's own at :984. `profileSteer` starts at :816, and :814 is `lineTerm`'s end. Both are named in §4.
- My first draft of this file cited the constants 2-7 lines off, read from a listing that began mid-block. Every line number here
  was then re-checked with `grep -n` on car11.
- My own model's first pass counted `lineTerm` as a fraction of the pursuit's offset weight. It is 2.2 × it (0.065 against 1/34 rad
  per m), and §2 says so.

## 8. car17: C-I1 built on car14 (the chair's L297 order of 11:29:15Z)

**Tier:** check it, offline. One airtest case, no suite. No AC was launched. The acs.exe count was 0 before each run, with no lock and no run marker.

### 8.1 What was built (checked)

- **The car:** `C:\consonance-scratch\c-l297\car17\`, copied whole from car14 (`b-l296\car14`).
  - Before any edit, its list equalled car14.sha.
  - Then `c-l297\edit_c17.js` (sha256 7d988cc50c52e5f9) changed `data\script_opponent.lua` only. Each anchor matches once, or nothing is written.
- **car17.sha:** `C:\consonance-scratch\c-l297\car17.sha`, 121 files, by `c-l296\tools\treesha.js`; sha256 of the list ff113d060a4954356dba5d45a74189d8e3fa850bfac6db2fb08c0b10de433262.
  - Keyed by path against car14.sha, the only file that differs is `data/script_opponent.lua`: e2a7aaa9e6c273e8, where car14 has 11ccbb7fe269dd4f.
- **Against car15** (car14 plus LAND_REC_S 2.0 and LINE_RATE_T_S 0): car17 equals car15 except C-I1's own lines (`diff`: 81 lines, of which 3 are car15's, replaced, all in `updateSteer`'s drift-loop block). It compiles under LuaJIT, as car14 does.
- **What the edit does:**
  1. **LAND_REC_S 2.0**, carried from car15 as ordered.
  2. **LINE_RATE_T_S is moot under C-I1, and set to 0 anyway.**
     - On the profile at or over 100 km/h, `lineTerm` is not called at all.
     - The old law still runs under 100 km/h and on the pit line. There it takes car15's 0, so car17 equals car15 (car11's law) on those steps.
  3. **The constants:** ICPT_MIN_KMH 100, ICPT_T_L_S 0.6, ICPT_D_MIN_M 20, ICPT_M0_M 0.3, **ICPT_K_G 2.6**, ICPT_NOSE_RATE 1.0, and ICPT_KAPPA_POINTS 3 (κ_L is the chord to the mean of the points at D/3, 2D/3 and D).
  4. **`Opponent:interceptSteer`, as §3:**
     - D = max(20, V × 0.6);
     - κ_L by the bank chord's own formula, on every row;
     - P = p + D t̂ + ½ κ_L D² n̂, with t̂ the travel in the car's plane;
     - m against the line's point and normal at D, then the deadband;
     - κ* = κ_L − 2m̃/D²;
     - **steer = −K_S κ\***, with **K_S = V / (2.6 × clamp(gForces.y, 1, 4))**.
     - **The sign** is the bank feed-forward's (`ff = −K κ`, curvature toward cross(up, t̂)).
     - **2.6 is P's F1 fit** (`p-l297-weave-P` §5.2: 2.53-2.65 rad/s per unit of 203 on flat rows), not my 1.33. G1 was ruled a pass as a shape check (the librarian, 11:25Z).
     - The drift loop's target is −K_S κ_L, rate-limited at 1 per s. It is published on 213, where the bank feed-forward was.
  5. **`profileSteer`:** on the profile (not the pit line) at or over 100 km/h it returns `interceptSteer`'s steer, with the displacement still published on 206. The aim points, `lineTerm`, the PID and the bank feed-forward run only below 100 km/h and on the pit line.
  6. **`updateSteer`:** when C-I1 steered this step, the drift loop aims at that rate-limited line turn. Zone 1 runs as zone 0 for the gains and the reset, so the gains stay straight with no reset at an entry. 212 still publishes the zone. The lip window (zone 2, frozen) and the flight are unchanged.
  7. **`runProfileControl`:** a per-step flag, so the nose target restarts from the line's turn after a step C-I1 did not steer (a flight, the lip, under 100 km/h).
- **Kept:**
  - the lip window's steer (`lipStep` replaces the steer after `profileSteer`, as before);
  - the landing recovery's cap and rate, now applied to C-I1's steer, over car15's 2.0 s;
  - the flight's air control;
  - the pit exit.

### 8.2 The case (checked; driver repo `C:\Consonance\t180-ai-driver`, branch `c-l297-car17`, commit 3ce15a02d234a857d171301acc353fdbbaab7795 on ba77cae)

- **Case I** (`tools/airtest.js`, sha256 c13e6bed80ed1721).
  - Its expected values are C-I1's equations, worked in the test from the state and the driver's own ICPT_* constants.
  - It adds one stub line, `Data.gForces = vec3(0, 1, 0)`, because C-I1 reads it (as the car's `Wheel:update` does) and the harness's Data had none.
  - The worktree was added at `c-l297\wt` and removed after the commit. The branch stays, unpushed.
- **The command:** `node <wt>/driver/tools/airtest.js <parts> b-l291\in\pid_v2.lua <B's L-S4 lips profile in b-l291\in\> b-l291\in\ls4ctl-rec --orig c-l297\orig\script_opponent.lua --only I`.
  - The original is the author's `Source/base/data/script_opponent.lua` at e20c2488, CRLF: sha256 68e7aaff…, equal to build_script.js's ORIGINAL_SHA. `script_helpers.lua` comes from the same commit.
  - The parts are cut by B's `split_parts.js`. car17's reassemble to e2a7aaa9e6c273e8, and car15's to 992a17829cb1bca1 (B's own).

| row | what it checks | car15 (red first) | car17 |
|---|---|---|---|
| I1 | on the line at 40 m/s: steer 0, 213 0 | ok (steer 0) | **ok** |
| I2 | 2.0 m off: steer = −K_S κ* to 1e-4, toward the line | FAIL (steer −0.0137) | **ok: −0.090812, the law's −0.090812** |
| I3 | the same, nose 8° off the travel, yawing 20°/s: the same steer to 1e-6 | ok | **ok** |
| I4 | 0.25 m off (inside 0.3): steer 0 | FAIL (−0.0017) | **ok: 0** |
| I5 | 2.0 m off at 72 km/h: the old law, not C-I1 | FAIL (no ICPT constants) | **ok: −0.0137, against C-I1's −0.0654** |
| I6 | on CLO's corner line at 40 m/s: steer = 213 = −K_S κ_L (feed-forward alone), κ_L within 15% of the true mean curvature over D | FAIL (steer −0.0071, 213 0) | **ok: −0.191319 = 213; κ_L 0.012436 against 0.013998 (−11%)** |

- **The totals:** car15 2 passed, 4 failed (`airtestI_car15.out`, 21405bc3ef906499). car17 6 passed, 0 failed (`airtestI_car17.out`, f903fd5b3a1af79f).
- **I3 does not separate the two laws.** car15's old law also ignores the nose here, because its frame is the travel (`PROFILE_DIR_BLEND`). It stays as a property of C-I1, not a red row.
- **κ_L reads 11% low on the rising curvature.** The chord to the mean point weights the far end by d², and on a corner still tightening, the miss term picks up the rest. Here that miss stayed inside 0.3 m.
- **Not exercised by the case** (inferred from the code and the diff only): `updateSteer`'s new drift-loop target in a closed loop. The harness replays states and does not simulate the car.
- **Case X on car17, not run** (one case was ordered). inferred: its control row ("the line law steers past the cap from the start", over 0.3 in the first 20 steps, 4 m off at 40 m/s) will read red on car17. C-I1 asks 0.1976 there (15.38 × 2 × 3.7 / 576). That row's premise is the old law's size, so it is X's rule to amend by name when the suite runs on car17. It is not a fault of C-I1.
- **Found in the harness, not fixed** (B's file): CLO's stored `hdg` (90 − θ) mirrors the line's turn. CLO steps z −= sin θ, while `frame(90 − θ)` looks toward +z. Case V builds its states from it. inferred: harmless there, since V reads only zones. My I6 takes its heading from CLO's own segment instead (§8.6).

### 8.3 Registered before car17's run (re-stated on car14's base; default to refuted)

**The bases:**
- **car15's run** (car17 without C-I1: same physics, same landing recovery, car11's line law) is the comparison base for R3, R4, R5 and the lap, once scored.
- **car11's 3.24°** (run 11, P §11) is the drop rule's figure, as the chair set it.
- checked: the baselines on record (`c-l297\intercept\base17.out`, sha256 aa972ceae79ffea7: `node offband.js <rec> any`).

  | run | offset p2p p50 | frequency p50 | blocks |
  |---|---|---|---|
  | run 11 (car11) | 1.07 m | 0.75 Hz | 12 |
  | car14's fit run | 0.70 m | 0.88 Hz | 4 |
  | run 10 | 0.49 m | 1.13 Hz | 5 |

**The drop rule (the chair's):** car17 is dropped if its nose swing, 2.5-7 Hz median on L-S2 (P's measure for run 11), is worse than car11's **3.24°**.

| # | row, on L-S2 | instrument | pass |
|---|---|---|---|
| R2 | nose swing, 2.5-7 Hz | P's run-11 measure (band.js, all blocks) | **p50 ≤ 3.24°** (the drop line; my §5 R2 was ≤ 3.5°, and the chair's rule is tighter), **p90 ≤ 7.0°** |
| R3 | the course's slow mode | `c-l297\intercept\offband.js <rec> any` | **offset p2p p50 ≤ 0.6 m and frequency p50 ≤ 0.45 Hz** (C-I1's mode 0.375 Hz; run 11 reads 1.07 m at 0.75 Hz) |
| R4 | apex speeds | P's `score8.js`, LS-5 | at every apex but 5784, **the lowest pass ≥ car15's lowest − 10 km/h** |
| R5 | holding the line | p206 | **\|p206\| ≤ 3 m on every mode-1 ground frame outside the landing recovery (214 = 0)**; no stuck or put-back that car15's run did not have |
| L2 | lap 2 at pace 0.70 | the record's lap events | **lap 2 ≤ car15's lap 2 + 1.0 s** (for scale: car14's fit run read 109.188 s, with the fit file) |
| R1, R3-F1 | the same on F1 | as §5 | only if an F1 run is ordered; as §5, with car11's F1 figure when it exists |

- **R5's change from §5, named:** §5 said "every ground frame in mode 1". car17 carries car15's 2.0 s landing recovery, which caps the steer at 0.25 by design. Its frames are the recovery's to score (B §16), not C-I1's.

**Unwelcome outcomes, in their own words:**
- **"the chasing is the nose, not the course."** True if R3 passes and the nose swing stays over 3.24° (car17 then dropped). The slow mode would be gone and the twerk left. The next thing is the nose loop itself.
- **"too slow for the corners."** True if R4, R5 or L2 fails. R2 and R3 are then void on that run: a car off its line weaves for other reasons.
- **"K_S is wrong on L-S2's banks."** True if R5's misses, or R4's slow apexes, fall on banked rows (|roll| over 10°) while the flat rows hold. P's fit is from F1's flat rows. On banks the plant is clamp(g_y, 1, 4) × 2.6, and that has not been fitted.

### 8.4 For E's run

- **Stage car17 as built.** `stageq.sh` with `c-l297\car17` and `c-l297\car17.sha`, after car16, at WING_1 −5 as car14, with the 0.70 pace sweep file. No fit file.
- **The CSP log shows no new line for C-I1.** The run reads it from 206 (the offset), 213 (now the drift loop's target, −K_S κ_L, not the bank feed-forward) and 203.

### 8.5 Not done

- Case X and the rest of the suite on car17 (one case was ordered; X's expected red is above).
- A closed-loop sim of C-I1 on the AI's ground model. The airtest replays states.
- F1: no run is ordered.

### 8.6 Corrections (mine, in this build)

- **I6's first state was wrong, not the law.** I built the car's heading from CLO's stored `hdg`, which mirrors the turn (§8.2). The car then travelled 0.29 rad off the line, and the 7 m miss gave steer −0.557 against 213 −0.191 (red). `fixI6.js` (e6b90f61ea597bf3) takes the heading from the segment; I6 then read the feed-forward alone. The fault was in the test's geometry, which I can show from CLO's own step.
- **Two run failures before any figure:** the harness needs the author's `script_helpers.lua` beside the original, and Bash's `[ ]` gate ran once before that file existed. Nothing was scored from them.

**Stopped (the chair's L296 pause, 11:45:00Z):** nothing was in flight. car17 is built and not staged (`c-l297\car17`, `car17.sha`); case I is on driver branch `c-l297-car17` at 3ce15a02d, unpushed, with no worktree left; there are no uncommitted files of mine in either repo, only scratch under `c-l297\`. The librarian's ruling at e66fe621e (run car17 with the override in the car: rebase C-I1 onto car16, or list my fit file in its sha) is read and not acted on.

BASE: C:\Consonance\lighthouse c9c0b4843
SOURCES: the chair's 10:42:58Z order; `cards/watch-the-bearing.md` :26-36; the brief at a8dc40cad; car11 `script_opponent.lua` :84-196, :402-404, :436-514, :784-1006, :1610-1660, :1706-1756, `pid_v2.lua`, `car.ini`, `script_turbojet.lua` :129; my `p-l297-steer-diff-C`; `c-l297\intercept\offband.js` and `offband.out`; B's `b-l293\band.js` and `band_zone.out` (run on ls2-run9, ls2-run10); P's `p-l296\score8.js` (run on ls2-run10) and `p-l296-score-P` LS-5; E's records f1split95p, ls2-run9, ls2-run10; for §8: the chair's 11:29:15Z order, P's `p-l297-weave-P` §5 (dd1c7f2), car14, car14.sha, car15 and its `script_opponent.lua`, the author's `script_opponent.lua` and `script_helpers.lua` at e20c2488, B's `split_parts.js`, the driver repo's `tools/airtest.js` at ba77cae and my 3ce15a02d, `b-l291\in\`, `c-l297\` (edit_c17.js, addI.js, fixI6.js, airtestI_*.out, car17.sha), `c-l297\intercept\offband.js` on ls2-run10, ls2-run11 and ls2-run14fit
NEXT: librarian reads §8 (car17, car17.sha, case I and its registration) now; E stages car17 when car16's run is done; P scores it against §8.3 when its record is in.
