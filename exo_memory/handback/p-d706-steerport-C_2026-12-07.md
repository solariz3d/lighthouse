# D706 C: his steering controller, spec'd from its file, and a port plan for the AI car (read only, 2026-12-07, D)

The chair's 17:48:31Z order (librarian/2026-12-06.md "11:4x"; his 11:48, "can use agents if you need help"): READ-ONLY groundwork, in
parallel with P's car22c-r2 score. TIER: check it. No AC was run, nothing was built, no agent was used. G: was read, never written.

**Sources.**
- His installed G#200 (v0.12.0), as extracted in `b-d693/installed_acd`:
  - `script_wheelsteerctrlr.lua`, sha256 11faaee4b20333e8. It is byte-equal in the AI copy.
  - `script_pid.lua`, sha256 00de4e1539e797d2.
  - `script_threesixtyctrlr.lua`, sha256 329259b26aa7d068.
  - `script.lua`, sha256 9dd5504be0da2e6f.
  - `ctrl_steer_*.ini`.
- The AI side: car22c-r2's built `data/script_opponent.lua`, sha256 7300e12c97480e11 (driver `b-d706-car22c-r2` at 662ff54). Lines below
  without a file name are in `script_wheelsteerctrlr.lua`; "opp:" is the copy's `script_opponent.lua`.
- His setup's steer items were read from his TH setups (s06 = s08, the WING_1 pin setups) into scratch only (`steerset.js` →
  `steerset.local.out`; the evaluation is `steerport.local.out`). No value of his goes in here: items are named, and relations are given.

## 0. Answer

- **His steering is a yaw-rate command feeding four slip-angle servos.** It is not a steer-angle map.
  - The column asks a yaw rate.
  - A P-only loop turns the yaw error into a target slip on each wheel: front and rear opposite, plus the press's same-sign push.
  - Each wheel is then servoed so its own slip, measured against its own velocity, meets that target.
  - The wheel's angle is whatever does that, moved at most 200°/s.
- **It ports, as a pure function of the column, the press, the yaw rate and each wheel's own slip.** The output is four wheel angles
  for the AI's scripted wheels (opp:`Wheel:update`), in place of today's two (opp:`updateSteer`).
  - The joint path (actuator pistons, `ctrl_steer_*.ini`) does not port. That is my aisteer finding.
  - The FFB does not port.
  - Everything that shapes the response does port.
- **The measurements it must match:**
  - P §21's yaw per unit 203: −1.36 / −1.87 / −3.28 at 20-80 / 80-150 / 150-250 km/h, his band being the fit ±30% (B's car22 row Y);
  - the course lag of 0.26-0.60 s.
- **One thing the port cannot bring is the AI's drift target.** His car has no drift-angle loop (§1.6).
  - car21's ±10° drift rows were met by the AI's own drift PID, which the port removes.
  - So the law above the controller must change too (§3.3). That part is the AI's, not his file's.

## 1. The spec (his file, what each part does)

### 1.1 The column → u
- `:208`: `u = clamp(steer / (maxSteer/180), −1, 1)`. `steer` is the column, `car_cphys.steer`, published as 203.
- `maxSteer` starts at 180 (`:24`). It is set to `90 × Steering Range` (item 20) only inside `calculateFFB` (`:75`). His `script.lua:362-366`
  calls that every step after `update` (`:166`).
- **On the AI it is never called.** The copy's `script.lua:389` runs it only `if wheelSteerCtrlr and not aiDriver`. So a port must set
  `maxSteer` itself, or u is wrong by the range factor.
- **The press curve** (item 12, `:205`, `:209-220`): a sigmoid on u, used only for the press term (§1.3). His pin takes the linear branch
  (`:216-218`).

### 1.2 The yaw-rate command and its loop
- `:222`: the target yaw rate is `−12 × u` rad/s. Per unit column that is `−12 × 2/R`, R being his Steering Range.
- `:223`: the measured yaw rate is `car.localAngularVelocity.y`.
- `:225`, with `:26` and `:151`: `Y = PID(target, actual)`. Here kP = item 7 / 150, kI = kD = 0, the output is clamped to ±1, and the
  damping factor is 1, so `script_pid.lua:63` does no smoothing. **P-only, with no integral.** Y is in radians of slip target.
- **No gain is scheduled by speed.** The gain that grows with speed in P §21 is the car's (§1.6).

### 1.3 The slip target per wheel (`:239-242`)
- **Front:** `s*_F = −0.5·Y·D·(1 + press·M)·A + press·(−sig(u))·gF`.
- **Rear:** `s*_R = +0.5·Y·D·(1 + press·M)·A + press·(−sig(u))·gR`.
- **The yaw part:** equal and opposite front/rear targets, which give a yaw moment.
- **The press part** (`:202-204`): the same sign on both axles, a sideways push. `press = 1 − car_cphys.clutch`, the "corner control"
  pedal, as his code reads it. gF = item 10 / 20 and gR = item 11 / 20; at his pin the rear gain is 1.6× the front.
  - The same press lights his burner (`script.lua:173`, `:186`), so on his car one pedal is both thrust and a slide.
- **M** = item 15 / 2 (`:206`): the press's boost of the yaw part. At his pin it has no effect.
- **D** (`:227`): `mapRange(|β|·sign(u), 90°, 180°, 1, 8, clamped)`, the yaw part ×1 to ×8 past 90° of drift.
  - As written it acts only for a positive column. A negative u gives a negative argument, which clamps to 1.
  - The port keeps this asymmetry byte for byte. The target is his car as it is.
- **A** (`:239`): `mapRange(car.acceleration.y, 3, 6, 1, 0.5, clamped)`, with `acceleration` in G (CSP `ac_car_cphys/lib.lua:3893`).
  A vertical 3-6 g, in landings and compressions, halves the yaw part.

### 1.4 The per-wheel servo (`:229-237`, `:245-248`, gains `:153-172`)
- **The measurement:**
  - `−clamp(α̃, −0.5, 0.5)` with `α̃ = α · mapRange(speed, 2, 20 km/h, 0, 1) · clamp(load, 0, 1)`;
  - α is the wheel's slip angle in radians (`lib.lua:9051`);
  - a reading of exactly 0 holds the last value (`:229`);
  - `clamp(load, 0, 1)` is a loaded-or-not switch, since the load is in N.
- **The output:** `steerState = clamp(lowpass(Kp·(s* + α̃)), ±item 16) · mapRange(speed, 10, 60 km/h, 0.1, 1)`.
  - Kp = item 13 / 12.
  - The low-pass is `script_pid.lua:63` with factor item 14 / 40.
  - steerState 1 is 180°. At his pin the ±item 16 clamp never binds (scratch).
- **Its one-step loop:** his script runs before the physics step, on the previous step's slip.
  - With K = π·Kp, the loop is `δ_n+1 = d·K·(s* + θ − δ_n) + (1 − d)·δ_n`, θ being the wheel's own velocity angle.
  - At his pin its pole is within 0.01 of 0, so it settles in about one step (scratch). At 10 km/h, where the ramp is 0.1, it is
    slower (scratch).
- **In steady state the wheel does not fully follow its velocity:** `α = (θ − K·s*) / (1 + K)`. So 1/(1 + K) of each wheel's own
  velocity angle stays on as slip. That is the term §1.6 rests on.

### 1.5 The actuator (`script_threesixtyctrlr.lua:52-91`) and the joints
- The angle is `steerState × 180°`, wrapped to ±180, taking the shortest way. It is **slew-limited at 200°/s** (`:24`, `:76-77`).
- The pistons (`:28-50`) encode that angle. The eight `ctrl_steer_*.ini` pass it through unchanged: linear LUT, `FILTER=0`.
- FR and RR are passed negated (`:283`, `:285`), which inferred is the right-side linkage's mirror.
- **Inversion** (`:183-200`, `:250-267`): when the drift crosses ±180°, the wheels blend over 1/3 s to fixed angles
  (front `4u` half-turns, rear `−2u`). The blend is enabled by item 17, which is **off at his pin**.
  - The flag itself still runs, and while it is set `script.lua:353` forces the clutch to 0.
- **Reverse gear** (`:269-275`): fixed angles. **The lock buttons** (`:277-280`): the player's, never pressed by an AI.
- `:292-295`: a NaN in any state resets the controller.

### 1.6 What the loop does (inferred from §1.2-1.5, not measured)
- **Why the yaw gain grows with speed.** The yaw part asks opposite slips, but each wheel keeps 1/(1 + K) of its own velocity angle as
  slip.
  - A yaw rate turns the front and rear velocity angles opposite ways, by about (a, b)·r/v. That residual is a restoring moment, and
    it is weaker the faster the car goes.
  - So the realized gain has the form `r/col = −A_col · g/(1 + g)`, with `A_col` the per-column ask and g growing with v.
  - P §21's three grip bands give g/v constant to within 1.55× (scratch). That is a consistent form, not a fit.
  - The 250-320 band is departure frames (P §21) and is not used.
- **Why the course lags 0.26-0.60 s.** The tyres see only 1/(1 + K) of the body's slip, so the car's effective cornering stiffness is
  1/(1 + K) of the tyre's. The lateral (course) time constant is then about (1 + K)× a fixed-wheel car's.
  - Against car19f's 0.06-0.18 s, the ratio to his 0.26-0.60 s is 1.4-10×. 1 + K at his pin falls inside it (scratch).
- **Where his drift comes from:**
  - a yaw ask beyond what the path turns;
  - the press (the rear gain above the front), with the 1/(1 + K) residual letting the body slip.
  - Nothing in his file holds a drift angle. β is read only for D, past 90°, and for inversion.

### 1.7 The gains by speed and state, in one table

| term | where | form |
|---|---|---|
| drift angle fade | `:183` | ×0.1 → 1 over 2-20 km/h |
| slip measurement fade | `:229-232` | ×0 → 1 over 2-20 km/h, × loaded |
| servo output ramp | `:245-248` | ×0.1 → 1 over 10-60 km/h |
| yaw part past 90° drift | `:227` | ×1 → 8 over 90-180°, positive column only |
| yaw part under vertical g | `:239-242` | ×1 → 0.5 over 3-6 g |
| press | `:202`, `:239-242` | the push −press·sig(u)·g_axle; the yaw part ×(1 + press·M) |
| actuator | 360 `:76-77` | at most 200°/s |
| the yaw P gain | `:151` | item 7 / 150, flat in speed |

### 1.8 What does not port
- **`calculateFFB` (`:66-140`):** there is no wheel on an AI. Its one side effect, `maxSteer` (`:75`), must be set by the port (§1.1).
- **The pistons and joints:** no route moves an AI-slot car's joints (`p-d706-aisteer-C` §0). The angle they encode ports to the
  scripted wheel.
- **The lock buttons.**

## 2. The AI car today (car22c-r2), where it differs

- **Two angles, not four:**
  - front = β + u·108° (`FRONT_STEER_GAIN` 0.6 × 180; opp:`:1361`);
  - rear = β + the drift PID × 180 (opp:`:1343-1346`, `:1361`);
  - ×ρ (opp:`:1352-1360`).
- **The column asks a drift angle:** the drift PID's setpoint is −u rad (57° per unit), or car21's turn-rate angle (opp:`:1344`).
  There is no yaw loop.
- **The angles are taken from the body's velocity angle β, not from each wheel's own:**
  - the yaw-rate geometry is not followed;
  - the front's offset is a direct, large slip command;
  - so the course answers at once.
- **The result** is C's emulate row 2: yaw per unit 1.4-6.1× his, and a course lag of 0.06-0.18 s.
- car22b's servo (opp:`Wheel:update` `:136-147`) clips any wheel past his peak toward its velocity.
- The line law's plant is the AI's: `ICPT_K_G` 2.6 rad/s per unit per g (opp:`:588`, `:1139`).

## 3. The port plan

### 3.1 Each part and where it goes

| # | his part (§) | where in the AI's script | ports? |
|---|---|---|---|
| P1 | u from the column, `maxSteer = 90·R` (1.1) | new `t180_steer.lua`, called from opp:`updateSteer` (`:1329`), with `Data.steer` (203), as his reads it | yes |
| P2 | yaw command and P loop (1.2) | `t180_steer.lua`; yaw rate `car.localAngularVelocity.y` | yes |
| P3 | slip targets, D, A, press (1.3) | `t180_steer.lua`; press = `1 − Data.clutch` (the AI's `commandClutch`, opp:`:2118`) | yes |
| P4 | per-wheel servo (1.4) | `t180_steer.lua`. **Its measurement is each scripted wheel's own slip and load from the PREVIOUS step**, stored by opp:`Wheel:update` after its force (to keep his one-step loop), in AC's sign of slip (row S) | yes, on the scripted wheel's slip |
| P5 | 200°/s slew and the wrap (1.5) | `t180_steer.lua`, per wheel | yes |
| P6 | inversion flag, clutch 0 while set, reverse gear (1.5) | `t180_steer.lua`; the clutch rule in opp:`ownControls` (`:2118`) | yes (the blend is off at his pin) |
| P7 | four angles to four wheels | opp:`:2173-2177`: each wheel's own angle, in place of one front and one rear | yes |
| P8 | his setup at his pin | the copy's `setup.ini`, items 12 and 17 pinned to his s06/s08 clicks (MIN = MAX = DEFAULT, the WING_1 pin's way); the other steer items already equal his pin. Read once on the first frame and logged, nil logged, as the wing pin is | yes |
| — | FFB, pistons and joints, lock buttons (1.8) | nothing | no |

**Retired by the port (inferred):**
- ρ (opp:`:1352-1360`), because the targets are now in radians of slip and no longer a command unit;
- the AI's drift PID as a wheel-angle maker;
- car22b's clip. Its S1 count stays as a reading. His car does pass his tyre's peak, since a 50° body slip leaves about
  50°/(1 + K) on the wheel. A clip would make the AI unlike him. If the run spins, the clip is a control arm, not the candidate.

**Built as one pure function.** It is checked against his unchanged file (row W), never retyped from memory. The function is
`steer(col, press, r, β, v, a_y, gear, α[4], load[4], dt, state)`, returning four angles.

### 3.2 The rows it must meet (proposed for B's registration; P §21's reader `why0c2.js` part 1, `CAR=1`, on the timed laps)

- **W, wiring (bench, offline, before any build):**
  - Setup: his unchanged `script_wheelsteerctrlr.lua`, driven through stubs of `game.car_cphys`, `car` and `ac.getScriptSetupValue`
    at his pin, beside the port's function, on the same input stream of 10,000+ steps.
  - Pass: the same four steer states to 1e-9.
  - Red first: the same row on a port with one constant changed (the −12, or a gain divisor).
  - **Wrong if** any step differs.
- **S, sign (bench):** with s* = 0 and a wheel velocity angle θ, the servo settles at slip θ/(1 + K) of θ's sign. That is negative
  feedback.
  - **Wrong if** the slip grows. That would be AC's slip sign against the scripted wheel's; flip it once, and say so.
- **Y, yaw per unit 203:** inside his band (P §21's fit ±30%) in at least 2 of 20-80, 80-150 and 150-250 km/h.
  - Predicted: inside in 2 of 3 (inferred, §1.6).
  - **Wrong if** inside in fewer than 2. Then the gap is the tyre, the lift or the load, not the controller.
- **C, the course lag:** 0.26-0.60 s in at least 2 of the 3 bands.
  - Predicted: inside (inferred: 1 + K, §1.6).
  - **Wrong if** under 0.26 s in 2 or more.
- **L, the yaw lag:** reported against P §21's 0.42 / 0.18 / 0.02 s. No bar.
- **H, car21's rows:** NOT predicted held. The drift rows need §3.3.
  - Unwelcome outcome, named: the car grips and runs wide where car21 slid.

### 3.3 What must change around it (the AI's law, not his file; inferred)
- **The line law's plant:** opp:`ICPT_K_G` (`:588`) and `KS` (`:1139`) model the AI's present plant. Under the port the plant is his:
  P §21's bands, a gain rising with speed. P §21 already says it: close on the yaw rate, not the course, with a gain that falls with
  speed.
- **The drift target:** his file holds no β, so car21's turn-rate angle (opp:`:1344`, Grip.K_DRIFT) can act only through his two
  controls.
  - **(a) The column:** an outer loop asking `r = ω_path + k·(β* − β)`.
  - **(b) The press:** his own press by row from his TH laps, as a feed-forward. This is a per-row cap from a record, the way car22c
    capped its speed by row from car21's record. P §21 shows his press bins ≥ 0.5 at rows 191-210.
  - **My recommendation is (a) first.** It needs no new data of his, and (b) also fires the burner. Then (b), only if the drift rows
    stay short.
- **The press in the air:** the AI's pitch hold uses the clutch (opp: rule (b)), so under P3 its press also sets the wheels' slip
  targets at touchdown. His car does the same with his foot, so it is kept. Flagged only so a landing change is read against it.

## 4. Correction to my a8ec30f65 §0 (`p-d706-aisteer-C` §0, "the earlier order")

I wrote "1.8-2.7 rad/s per unit column against the 12 it asks" and "'column = −r / 12' is off by about 5×".
- The 12 is per unit **u**. Per unit **column** the ask is `12 × 2/R` (§1.2), R being his Steering Range.
- At his pin the factor is below 5× (the figure is in scratch, since it would give R).
- The conclusion stands: A's law is off by several times, and A's §6 falsifier still fires.
- What was wrong was the ask's unit.

## 5. Evidence and commands

- **His file, read whole:**
  `sed -n 1,379p b-d693/installed_acd/script_wheelsteerctrlr.lua`, likewise `script_pid.lua`, `script_threesixtyctrlr.lua`,
  `ctrl_steer_lf_one.ini`, `ctrl_steer_lf_two.ini`.
- **The units:** CSP `ac_car_cphys/lib.lua` (his install) `:3893` (acceleration in G), `:9051` (slip angle in radians).
- **The AI side:** car22c-r2's built tree, `b-d706/run22c2/cars/car22c-r2/b_d691_t180_ai/data/` (`script.lua:20-30`, `:174-183`, `:389`;
  `script_opponent.lua` as cited).
- **His pin:** `node c-d706/carfolder/steerset.js` → `steerset.local.out`; the evaluation is `steerport.local.out`. Both are in scratch
  and are never copied.
- **P §21:** `p-d706-scorecard-P_2026-12-07.md` §21.1. **B's band definition:** `p-d706-car22-B_2026-12-07.md` row Y.

NEXT: librarian reads handback/p-d706-steerport-C_2026-12-07.md when C rings; B registers the port's rows W, S, Y, C and H before any build if the chair routes the port
