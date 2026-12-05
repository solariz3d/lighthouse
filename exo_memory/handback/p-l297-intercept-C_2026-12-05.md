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

BASE: C:\Consonance\lighthouse a8dc40cad
SOURCES: the chair's 10:42:58Z order; `cards/watch-the-bearing.md` :26-36; the brief at a8dc40cad; car11 `script_opponent.lua` :84-196, :402-404, :436-514, :784-1006, :1610-1660, :1706-1756, `pid_v2.lua`, `car.ini`, `script_turbojet.lua` :129; my `p-l297-steer-diff-C`; `c-l297\intercept\offband.js` and `offband.out`; B's `b-l293\band.js` and `band_zone.out` (run on ls2-run9, ls2-run10); P's `p-l296\score8.js` (run on ls2-run10) and `p-l296-score-P` LS-5; E's records f1split95p, ls2-run9, ls2-run10
NEXT: librarian reads p-l297-intercept-C via call_librarian when the law and its registered rows are written (they are); build only when car11 is scored (G0) and P's K_S fit (G1) is in.
