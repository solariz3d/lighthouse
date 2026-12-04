# L292 run 6 read (pane B, machine L): the AI's jack kicks 12.0-12.6 m/s against his 4.1-6.3, and it reaches the lip yawing at 40-48 deg/s, which it carries through the air. The twerk is a 4-4.5 Hz yaw swing, and the steer command is in it, in lockstep. The heave on L-S2 is mostly the road, his car's too. Two jack proposals, not built

Seat: pane B (L). It answers the chair's order of 2026-12-04T10:09:35Z ("04:0x (2)" in
`exo_memory/loop/packet_t180_ai_driver_ls2_on_L_2026-12-04.md`). Its BASE is E's `p-l292-run6-E_2026-12-04.md` (944a657), and my
`p-l292-jack-B_2026-12-04.md`.
- TIER: check it. Offline reading only, with no AC and no car changed. The record was read in place, read only.
- Labels only.
- The readers are new and live in `<scratch>\b-l292\run6\`: `jack6.js`, `kick6.js`, `ride6.js`, `ride6b.js`, `slope6.js`, `ground6.js`.
  Their outputs sit beside them as `*.out`.
- Every figure below names its command.

R6 = `C:\consonance-scratch\e-ls2\runs\ls2-run6\rec`.
Twin = P's capped file `C:\consonance-scratch\p-l292\cap\ls2_landing1_capped_his_L.csv` (lip at driver row 5324, the ramp's last 20
rows at a 7.68° grade).

## 0. The short of it

- **Too high: yes, by about 2-3x on the kick.**
  - The AI's kick, by P's measure, is **12.04 and 12.57 m/s**. His is 4.1-6.3.
  - The holds were 1.64 and 1.70 s, so the charge was 0.82 and 0.85.
  - It peaks **16.0 m over the lip** on both passes and flies 1.89 and 1.99 s. It came down at rows 5542 and 5548, where the air
    control had planned 5503.
- **Yaw spin: yes, and it starts on the ground.**
  - At the lip the AI is yawing **−40 and −48 deg/s** (left), with the steer at +0.03.
  - In the first 0.1 s of flight that grows to −55 and −65 deg/s. It then takes about 1.75 s to die out, after a **61.5° and 70.0°**
    turn in the air.
  - On the ground before the lip the yaw rate swings **±70-80 deg/s at about 4-4.5 Hz** (−81 to +70 in the last 1 s), so the car hits
    the lip wherever that swing happens to be. It is not straight.
- **The ride: two different things.**
  - **The heave (the body over the road) is mostly the road.**
    - On L-S2 the AI's height over the road swings sd **0.026 m**, and his car's swings **0.020 m**, in the same run. His car is
      v0.12.0, on its own suspension.
    - On the oval of the run he named, the AI's is **0.006 m**.
  - **The twerk (a yaw swing at 4-4.5 Hz, the nose against the travel 3.5-6.7° p2p, against his 1.0°) has the AI's own steer
    command in it,** in lockstep (r −0.84 to −0.94 at zero lag, in every clean window). The gas is flat through it.
  - On this car no restoring force for yaw arises by itself; it comes only from the commands (§3c). And between the run he called almost
    perfect and run 6, the suspension files are byte-identical, while the drift controller's gains went up 2.5x and gained an
    integral.
  - So **I lean: the twerk is the driver's** (its steer loop together with the rear-wheel drift loop). It is not the suspension files.
    The record cannot prove which of the two loops rings. Proposal (a) doubles as the test.
- **The suspension files predict nothing about this.**
  - The AI copy's dampers, at their default clicks, come to his v0.12.0 numbers: 4000/1000 bump and 3000/1000 rebound N·s/m. The
    springs (80,000) and bumpstops (250,000, 0.05 gap) are equal.
  - And run 3's car had the same files as run 6's.
  - inferred: the interpolation between the 0 and 30 damper curves is linear; §3d.

## 1. The jack, from the record

**checked:** `node kick6.js R6 7.68 91.55 179.30`. P's kick is the vertical speed's excess over the ramp's grade at the lip frame
(the first frame with all four loads 0), less its least over −0.105..−0.06 s, as in `p-l292-n23-jack1-P`. It was taken on car 1's
every-frame A lines.

| pass | lip t | held (car log) | charge (= held / 2.0 s) | excess at the lip | least before | **kick** | yaw rate at the lip | 203 at the lip |
|---|---|---|---|---|---|---|---|---|
| 1 | 91.598 | 1.64 s, released 0.043 s before | 0.82 | 10.81 | −1.23 | **12.04 m/s** | −40.1 deg/s | 0.031 |
| 2 | 179.345 | 1.70 s, released 0.045 s before | 0.85 | 11.09 | −1.48 | **12.57 m/s** | −48.0 deg/s | 0.033 |

- **His kick is 4.1-6.3 m/s** (P, L-S2's six passes, 3.95-6.25; the profile lap 4.09). **The AI's is 1.9-3.1x his.**
- **checked**, `node jack6.js R6 <twin>`:
  - the flights are 1.89 s and 1.99 s, **peaking 16.03 m and 15.99 m over the lip**;
  - pitch −10.7..+9.0° and −20.7..+8.0°;
  - the path at the lip rises from about 7° to 13.8-14.3°.
  - The car log (E §3) gives the planned landing rows: row 5503 at 1.596 and 1.645 s against the flights' ends at rows 5542 and 5548.
- **The holds fell short of their plan by 15-18%.** The jack holds from 2.05 s before the lip at the car's speed of the moment. The
  car was gaining speed (401 to 413 and 389 to 401 km/h over the hold, car log), so it arrived early.
- **The yaw in the air** (checked, `kick6.js`; deg/s, with the heading change from the lip):
  - pass 1: +0.1 s −55.0 (−5.8°), +0.5 s −48.1 (−26.7°), +1.0 s −33.5 (−47.0°), +1.5 s −15.1 (−59.1°), +1.75 s −4.9 (−61.5°);
  - pass 2: −65.2, −57.6, −39.0, −15.4, −2.5 (−71.4°).
  - 203 in the air is +0.76 to +1.21 and opposes the turn. It is C's air couple (203's sign is the heading turn's, per the flick's
    comment in `20_driver.lua`). The turn dies out as it acts.
  - **The yaw rate grows by 15-17 deg/s in the 0.1 s after the lip** while the air steer opposes it. What adds that (the four jacks
    meeting the ramp unevenly, the lip's edge, or aero) is **not read**.
- **The flick is on.** Both passes logged `flick -0.010 from 21.9 / 21.4 m before the lip`: a left command for the last 0.20 s. Its
  sign is that of both lips' yaw.
  - inferred: at ±0.05 of swing it is a small part of the command. It is a deliberate yaw command on a jump his rule says to take
    straight, and it was built for L-S4's landing (D693 P5).
- His own pass in this run (car 0, S lines only, 0.1 s; checked `jack6.js`) is not a reference: he crossed the lip 4.0 m off the line
  with his front wheels already unloaded, and flew 4.87 s to a pitch of −57°.

## 2. The ride, from the record

**Windows.** P's measure, ported to the harness record: 1 s windows on the ground (all four loaded), over 100 km/h, and the line's
heading steady within the gate. Few windows survive on L-S2: the car flies often (58 takeoffs), and the stretches before the lips are
the straightest.

| measure (1 s straight windows) | car 1, A lines, gate 6° (4) | car 1, S lines, gate 6° (7) | his bar (P, L-S1, his replay) |
|---|---|---|---|
| nose against travel, p2p ° (p50 / p90 / max) | 3.53 / 5.42 / 5.42 | 3.74 / 4.68 / 9.53 | **1.0 / 2.6** / 6.6 |
| wheel travel p2p, m (p50 / p90) | 0.066 / 0.094 | 0.052 / 0.059 | **0.022** / 0.093 |
| pitch sd ° (p50) | 1.97 | 1.02 | 0.32-1.90 (his 15 windows) |
| roll sd ° (p50) | 0.63 | 0.70 | 0.23-1.70 |
| 203 p2p (p50 / p90) | 0.086 / 0.096 | 0.075 / 0.104 | – |
| gas p2p (p50) | 0.02 | 0.04 | – |

checked: `node ride6.js R6 <twin> A 6`, `… S 6`; P's from `p-l286-wiggle-his-P_2026-12-03.md` §0, §2.
- The wheel figures are AC's spring travel against P's wheel centre along the body's up, which E cautioned agree only if the tyre and
  hover add nothing (`p-l286-harness-E` 13:3xZ (2)).
- **The two high-speed A windows are the run-ups to the lips** (t 90.0 at 343 km/h; t 178.2 at 359 km/h). In them the nose swings
  3.5-5.4° at 5-6 Hz, and the wheels 0.060-0.103 m.
- The two slow ones (t 18.2, 236 km/h; t 107.0, 217 km/h) are calm: nose 0.30-0.36°, wheels 0.002-0.004 m, 203 0.010-0.011.

**Ground windows without the line gate,** more of them (checked: `node ride6b.js R6 200`; 1 s windows over 200 km/h, all four loaded
for 3 s before, the driver in its ground mode; 4 windows, 304-325 km/h):
- **nose p2p 3.8-9.1° (p50 6.7)**;
- **203 p2p 0.060-0.168 at 4.0-4.5 Hz** in three of four;
- **yaw rate p2p 49-155 deg/s at 4.0-5.6 Hz** (`slope6.js`);
- **gas p2p 0.15-0.86**, which is steps, not a swing: the gas crossing rate is not a 4 Hz one, and the A windows in the run-ups read
  gas p2p 0.00;
- c8 (the jet throttle) 0.00 or 0.37 as one step, and c9 0.

Over all ground blocks of 0.5 s (checked: `node bands6.js R6`), 203's swing about its mean is p2p 0.13-0.22 with **3.4-4.4 Hz
crossings in every band from 150 to 400 km/h.** One frequency, not one that scales with speed.

**The steer is in the swing, in lockstep.**
- checked, `ride6b.js`: in each of the 4 clean windows, 203 and the yaw rate correlate at **r −0.84, −0.90, −0.90, −0.94**. The
  strongest lag is **0 ± 5 ms**, which is a frame.
- checked, `slope6.js`: 203 moves **−0.0008 to −0.0018 per deg/s** of yaw rate.
- inferred: that is the size of the steer PID's derivative term, kD 0.1 on the aim angle, which is 0.0017 per deg/s.
- A zero-lag lock means the command is computed from the yaw, the same frame. A car cannot answer a steer in no time. So it shows the
  driver's steer is inside the loop. It does not show by itself which part of the loop rings.

**The heave against the oval he named** (his 04:10, "the one that had close to my 15 second time": L run 3 on 12-03, `carout-sweep`).
- Run 3's record is the old format: S lines only every 0.1 s, with none of heading, pitch, roll, spring travel or 203
  (`H cols_S` ends at `lat`). **So the measures above cannot be read on the run he named.**
- One measure all three records carry: `ground`, the car's height over the road straight below it (a ray). Its sd in 1 s ground
  windows over 150 km/h, detrended (checked: `node ground6.js <rec> <car> 150 [t0]`):

| | windows | km/h median | height-over-road sd, m (p50 / p90) |
|---|---|---|---|
| run 3, oval, car 1, laps 11 on (t ≥ 160) | 98 | 332 | **0.006 / 0.010** |
| run 6, L-S2, car 1 (the AI) | 39 | 299 | **0.026 / 0.039** |
| run 6, L-S2, car 0 (him, v0.12.0) | 30 | 269 | **0.020 / 0.042** |

- inferred: on L-S2 both cars heave about 3-4x as much as the AI did on the oval, and his car about as much as the AI. The body
  moving over the road is the road's doing, on either suspension.
- Nothing above 5 Hz shows at 0.1 s, so this says nothing about the 4-4.5 Hz swing.
- (`ground6.js` also prints two columns left over from the load reader it was made from; they are noise and are not used.
  `load6.js` itself read `loadK`, which is a 0/1 contact flag in practice, and is void as a ride measure.)

## 3. Driver or car

a. **What changed between the run he called almost perfect and run 6.**
   - checked, `diff -rq` of `e-l286\cars\run3\b_d691_t180_ai` against `b-l292\jack5\b_d691_t180_ai`: the only files that differ are
     `aero.ini` (ANGLE 6 against −2), `setup.ini`, `script.lua` (the jack's 3 lines), `script_opponent.lua`, `t180_profile.lua`,
     `ui_car.json` and the airpitch module.
   - **suspensions.ini, dampers.ini, the damper curves, bumpstops.ini, the camber files and car.ini are byte-identical.**
   - In the driver (checked, grep of both scripts):
     - the **drift controller** (which turns the rear wheels) is the head's **kP 0.2, kI 0, kD 0.02** in run 3 and **kP 0.5, kI 0.5,
       kD 0.05** in run 6 (`20_driver.lua:222`, "L286, the attitude read");
     - the aim angle is measured from the velocity (`PROFILE_DIR_BLEND = 1`), and the line pull has a rate term (`LINE_GAIN` 0.065,
       `LINE_RATE_T_S` 0.3); neither is in run 3's;
     - and the flick.
   - The front steer PID (kP 1.0 to 4.0, kD 0.1) is the same.
b. **Speed and road also changed:** the oval against L-S2 and its ramps. §2's heave table shows the road's part.
c. **Why the car cannot do this on its own** (inferred, from the head's `updateSteer`, `script_opponent.lua:100-106`, which both runs
   use).
   - Every wheel is turned to the car's own direction of travel plus a command:
     - front = drift angle + steer × 0.6 × 180;
     - rear = drift angle + the drift controller's output × 180.
   - So the tyres' slip is the commands and nothing else. A yaw upset turns the wheels with it, and no restoring force arises from the
     tyres by themselves.
   - On the ground, the body's yaw is held only by the two loops: the front steer PID on the aim angle and its rate, and the rear drift
     PID on the drift angle, now with an integral.
   - Two loops with lag, one of them stiffened and given an integral since run 3, ringing at one frequency across all speeds, is what a
     loop instability looks like.
d. **The suspension files against his v0.12.0** (checked, read only, from his `data.acd` extracted earlier to
   `<scratch>\b-l292\jack\installed-acd`).
   - His coilovers: RATE 80000, DAMP_BUMP 4000, DAMP_FAST_BUMP 1000, DAMP_REBOUND 3000, DAMP_FAST_REBOUND 1000, threshold 0.2 m/s,
     END_RATE 250000, BUMPSTOP_GAP 0.05.
   - The AI copy has the same rate, end rate and gap. It comments out the four damping lines and takes `dampers.ini` instead:
     - slow curves 100 N at 0.2 m/s (click 0) to 1600 N (click 30), which is 500-8000 N·s/m;
     - fast 500-8000 N at 1 m/s;
     - the setup's defaults, which the AI reads (checked for WING_1 by E's start line), are bump 14, fast bump 2, rebound 10, fast
       rebound 2.
   - **At those clicks the curves give 4000 / 1000 / 3000 / 1000 N·s/m, his numbers exactly**, if the clicks interpolate linearly
     between the 0 and 30 curves (inferred: not read in CSP's code).
   - **Prediction:** the springs, bumpstops and dampers ride like his. This is consistent with the heave table (0.026 against 0.020).
     The 4 Hz yaw swing is not a damper's frequency question, since §3c says yaw has no passive restoring force to oscillate against.
   - What the files could still change is the camber, tyres and car.ini (§3 of my jack hand-back lists 21 differing files). **Not read
     here.**

**So:**
- the heave is the road, on any of these suspensions;
- the twerk is the steer and drift loops, by the strongest reading the record allows;
- the gas is not in it.
- **Unwelcome outcome, named:** if the yaw swing goes on at 4-4.5 Hz with the front steer held and the rear drift loop frozen
  (proposal (a) over its window), the loops are not the cause and the car is. Then §3c is wrong about where yaw's restoring force
  comes from.

## 4. Proposals (not built; the chair's to rule)

**(a) Straight at the lip: steer to zero, with a yaw-rate damp, over the last stretch.**
- **The window:** the last **0.4 s** before a lip, about 1.7 swings at 4.25 Hz, or about 46 m at 410 km/h. That is enough to settle
  without changing the line much.
- **Front:**
  - the line law (aim points, line pull, its rate) is out;
  - the flick is out on L-S2. Make `FLICK_STEER` a per-profile setting that L-S4 keeps;
  - the command is **−K_YAW × the yaw rate**, with **K_YAW = 0.0004 per deg/s**, a quarter to a half of what the PID applies now
    (§2). It is capped at ±0.02. The yaw rate is the body's, read as `deg(car.angularVelocity · up)` with its sign checked against the
    record's heading.
- **Rear:**
  - variant **a1** freezes the drift controller: its output held at 0 and its integral reset. The rear wheels then run along the travel.
  - variant **a2** freezes only its integral.
  - a1 is the cleaner test; a2 is the gentler change.
- **Registered before any run** (pass if all three hold, on 2 or more passes):
  - (i) |yaw rate| at the lip ≤ **15 deg/s** (run 6: 40, 48);
  - (ii) the heading change in the air ≤ **20°** (run 6: 61.5, 70.0);
  - (iii) the yaw rate's p2p in the last 0.2 s at most **half** of its p2p over −0.8..−0.4 s.
- **Falsifier of the driver reading:**
  - (iii) fails under a1: the swing goes on with both loops held, so it is the car;
  - if (iii) holds and (i) fails, the swing stopped but the lip itself adds the yaw (§1's +15-17 deg/s in 0.1 s), and the next
    question is the jacks or the lip.
- **The tests (prove it, when built):**
  - airtest cases on a straight at 110 m/s with a 4 Hz yaw swing injected: the command inside the window is −K·r within the cap; the
    line law's command never reaches 203 there; the flick is off where the profile says so; the window ends at the lip; and the air
    branch is unchanged;
  - seeds for each.

**(b) The jack's charge, sized to his kick.**
- **The law** (inferred, from the head jack):
  - the force is `baseForce × charge` (`script_jumpjack.lua:288`);
  - the charge drains at 10/s after release (`:40`, `:293`), so the push lasts charge / 10 s;
  - so **the impulse goes as charge²**. The share that reaches the body through the jack's own piston (`:290`) is assumed fixed.
- checked: the two passes give **kick / charge² = 17.9 and 17.4**, consistent with it (two points).
- **The target:**
  - his middle, **5.2 m/s**, is charge **0.54**, a **1.09 s** hold;
  - his band, 4.1-6.3 m/s, is charge 0.48-0.60, a **0.97-1.20 s** hold;
  - C's +5 was chosen on his kick (Ruled 03:4x (3)), so this puts the car back where C's sim placed it.
- **The hold must start right.** Run 6's hold planned 2.0 s and got 1.64 and 1.70 s, because the reach used the speed of the moment.
  - Proposal: start the hold when the distance to the lip equals v·T + ½·a·T², with T = `JACK_CHARGE_S` + `JACK_RELEASE_S` and
    a = the filtered forward acceleration;
  - set `JACK_CHARGE_S = 1.09`;
  - fallback if that is not ruled: plan 1.31 s, which is 1.09 / 0.83, the run-6 shortfall.
  - Release stays at 0.05 s before the lip. Run 6's 0.043 and 0.045 s are one frame inside his 0.045-0.06 s.
- **Registered before any run:**
  - holds 1.05-1.13 s;
  - kick **4.4-6.0 m/s** by P's measure.
- **The law's own falsifier:**
  - if the kick at a 1.09 s hold reads about **8 m/s**, the kick goes as charge, not charge². Then the target hold is 0.71 s (charge
    0.35), and (b) is re-sized from that pass.
  - Above 9 or under 3, neither law holds, and the piston's share is not fixed.
- **The tests (prove it):**
  - airtest J amended by name: the hold length follows `JACK_CHARGE_S` with the acceleration in it (a case at +3 m/s² ends within 0.02
    s of 1.09 s);
  - still once per lip;
  - seeds for the acceleration term and the constant.

Both (a) and (b) touch the jack run's last half-second together. If both are ruled, one run reads both, because their lines are
separate: (a)'s are yaw, (b)'s are kick and height.

## 5. Corrections and limits

- `load6.js` read `loadK` as a load. It is 0/1 in practice (median sd 0.000 on every record), so it is void and is not used. That cost
  a run, nothing else.
- My ride windows near the lips are run-ups on the ramp's approach. Their wheel and pitch figures carry the ramp's change of grade
  under a straight-line detrend. The calm windows have no ramp.
- The 4 clean windows of §2 are few, and so are his 2 L-S2 windows.
- The run-3 comparison is the height ray only, at 10 Hz.
- No offline instrument here can run the car's dynamics, so §3c's leaning is from the code and the record, not from a simulation.
