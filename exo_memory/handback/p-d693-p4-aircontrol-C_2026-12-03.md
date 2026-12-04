# D693 P4: the AI's attitude control in the air (pane C, 2026-12-03)

**Seat:** pane C (sibling-0845a868), machine D. **Order:** chair 23:09:27Z, packet "Collated 17:1x" and "Ruled 17:1x" item 2
(room 967c2edb0). **Tier:** prove it (core maths), registered before any build. No build, no suite, no AC launch.
**Registered:** 2026-12-03 23:24Z (`date -u`), in this commit, before any build of the controller.
**Amended 2026-12-04 01:2xZ (§7, the chair's Ruled 19:1x):** the steer's sign in §3 rule 2 is REVERSED by the car's own script; the brake is dropped and L4 struck; rule 3 is neutral; the steering range is logged by the run. §0-§6 keep their words as the registration this amends.
**Base:** E's L-S4 control record (`C:\consonance-scratch\e-d693\p4\ls4ctl\rec`, the run of
`handback/p-d693-p4-ls4ctl-E_2026-12-03.md`); the AI car's scripts read locally from that run's car copy
(`…\ls4ctl\removed\car\data\`, nothing of them committed; file digests in §6). Labels only: L-S4, jump 1 (lip row 687),
jump 2 (lip row 2400).

## 0. The answer

1. **One input on this car moves roll directly: steer.** The car's own script turns steer into a roll couple in the air. It is
   full strength once the ride-height ray finds no road within 2 m, and gone at 0.5 m. **The AI sets steer to 0 in every flight.**
   So the AI has a roll actuator and never uses it.
2. **What rolls the AI car today is the wheels' gyroscope, and the gas makes it worse.** In the air, roll acceleration =
   −0.525 × (engine rpm/1000) × yaw rate, fitted on jump 1's 12 flights. Jump 2's five flights, outside that fit, give −0.509. The
   yaw side mirrors it: an oscillator with a period near 2.2 s. The AI holds gas 1 in the air, so the engine revs from ~5,200 to the
   9,200 limiter in 0.5 s and the coupling grows 1.8×.
3. **This explains the 12/12 split.** The sign of the yaw rate at jump 1's lip splits the outcomes 12 of 12:
   - every clean pass left the lip yawing at +25 to +53°/s;
   - every bad pass left at −7 to −61°/s.

   The gyro turns that yaw into roll, one way or the other.
4. **Pitch is moved by four inputs, all nose-down except the gas:**
   - **the turbine (the clutch pedal):** its thrust sits above the force origin, so it pitches the nose down. This agrees with his
     05:59 and with the author's comment at `script.lua:214`;
   - **the brake:** it stops the spinning wheels, and their spin goes into the body as nose-down pitch;
   - **the gas:** it spins the wheels up, nose-up. Inferred; jump 1 supports it, jump 2 does not;
   - **the stabilizer:** a fixed trim per tune.

   The AI uses none of them in a flight: gas held, clutch 1, brake 0.
5. **The controller (§3):**
   - gas off at the lip, as he does;
   - steer holds the roll to the landing road's bank;
   - the turbine and the gas hold the attitude in P5's band;
   - in the last 0.4 s, rule (b): the turbine and the brake bring the nose to the landing slope, as his brake does in the last
     0.2-0.3 s.

   Registered per pass in §4, against today's baselines: roll within 10° of the bank 0 of 12 on jump 1, pitch within 5° of the
   slope 0 of 12.

## 1. Which in-air inputs move pitch and roll

The car's scripts, read locally. Citations are file:line in the AI car's `data/` (digests in §6). His flights are from B's D692
reads.

| input | pitch | roll | the car's script | the AI in a flight today | his flights (D692) |
|---|---|---|---|---|---|
| **steer** | none direct | **yes:** ±100 N at x = ±10 m in the car's frame (2,000 N·m at full steer), scaled by (1 − suctionMult), which is 0 above 2 m and 1 at 0.5 m | `script.lua:482-491` (the couple), `:429`/`:432` (the ride-height ray and its fade), `:44` (STEERING_RANGE; at its default 2, steer ±1 is full) | **0**: `script_opponent.lua:1049-1050` sets gas, brake, steer to groundGas, 0, 0 while in a flight | **not readable**: no tail carries steer (`p-d692-p1b-B:72-74`). He lands with roll 5-13° above the bank on 6 passes (`p1b-B:78-87`), never the AI's ±50-75° |
| **turbine** (the clutch pedal, "Turbine on Clutch", default on) | **nose down**: thrust along the car's forward, applied at (0, 0.77, −2) m (`script_turbojet.lua:67`, `:128-129`; afterburner `:136-146`, 6,000 N × the drift dropoff, 0.6 at zero slip). The author: "decrease the main throttle, otherwise car will pitch down too much in flight" (`script.lua:214`) | none: one centred jet (`car_config.lua:11`) | `script.lua:224-242`: throttle = max(idle 0.05, clutch factor, gas × 0.4) × 0.5 in the air (`:215`); afterburner at clutch factor > 0.95 | **never pressed**: `ownControls` writes clutch 1 every step (`script_opponent.lua:1084`). Measured: channel 8 reads 0.158 in the air (throttle 0.20, 0.368 = 0.40 on the ground), channel 9 (thrust) reads 0, under 1,000 N (`flights.out`, `script.lua:250-251`) | **not readable** from the replay (`p1-B:30-31`, `:80-94`). His words, 05:59: "the turbine when pressed pushes the car down in the air … you use the turbine to modulate your pitch" |
| **brake** | **nose down**, inferred: 5,500 N·m (`brakes.ini:5`) stops the wheels (4 × 1.2 kg·m², r 0.395 m: `tyres.ini:20,22,69,71`); their spin passes into the body, about 0.2 s at ~5,000 rpm | **indirect**: stopping the wheels removes the gyro coupling of §2 | no script path on this car (the brake reaches the script only in the turboshaft branch, `script.lua:384-385`; no turboshaft, `car_config.lua:26-27`). AC's brakes | **0** (`script_opponent.lua:1050`) | **full brake for the last 0.2-0.3 s** on 5 of 8 passes (`p1-B:27`, the strings at `:138-142`) |
| **gas** | **nose up**, inferred: in the air the free wheels spin up to the limiter, and the body takes the reaction. Jump 1: pitch acceleration = 18.5 × d(krpm)/dt (r 0.59); jump 2: r −0.01, so not shown there (`fit_per_rpm.out`) | **indirect**: the coupling of §2 scales with rpm, and gas held raises rpm 1.8× | `script.lua:225` (gas × 0.4 to the jet, × 0.5 in the air); the wheels, AC's drivetrain | **held at its lip value (1)**: `script_opponent.lua:1050`. Engine 5,177 → 9,022 rpm in 0.5 s on jump 1 (`fit_per_rpm.out`) | **off at the lip**, then one or two short full blips on 5 of 8 passes (`p1-B:26-27`; the strings at `:138-142`) |
| **stabilizer** (WING_1) | a nose-up trim, fixed by the tune: the rear wing at z −3.5 m (`aero.ini:26-37`; setup "changes the angle of the horizontal stabilizer to change the pitch of the car in flight", `setup.ini:1099-1108`). My L286 run 9b: at 6 it trims the nose up | none (centreline) | AC's aero; at run time CSP's `ac.setWingGain` could scale it (SDK `lua-sdk/ac_car_cphys/lib.lua:8505`), a control the player does not have | the setup's value | "each track with jumps makes you lock in an aero setting" (his 05:59); his values run −5 to +2 by track (packet, Collated 12:1x (2)) |
| **jack** | (on the ground only) | (on the ground only) | updated only in the player's branch (`script.lua:188-200`) | cannot fire | he fires it on TH (his 12:23); not in the air |

## 2. What rolls the AI car with no input: the wheels' gyroscope (measured)

- **The roll fit, on flight frames.** Frames are kept where the ground is more than 3 m below, |roll| < 60° and |pitch| < 30°.
  Rates come from world angles (`fit_coupling.out`, `fit_per_rpm.out`).

  | | roll acceleration (°/s² per krpm per °/s of yaw) | r | yaw acceleration (°/s² per krpm per °/s of roll) | r | n |
  |---|---|---|---|---|---|
  | jump 1, 12 flights | −0.525 | −0.774 | +0.197 | 0.844 | 605 |
  | jump 2, 5 flights | −0.509 | −0.580 | +0.295 | 0.240 | 431 |

- **Two quantities, and only one sets the outcome.** The roll term agrees across jumps within 3 %. The yaw term is weak on jump 2,
  which has larger rotations. In the units of the physics, with H = 4 × 1.2 kg·m² × the wheel speed (224 kg·m²/s per 1,000 rpm in
  6th; the lip's 5,177 rpm ↔ 337 km/h matches its 344):
  - roll inertia ≈ 427 kg·m²;
  - yaw inertia ≈ 1,137 kg·m², against 1,182 from car.ini's box (`car.ini:14-15`).

  The yaw figure agrees, which supports H coming from the wheels alone.
- **The split.** Every clean jump-1 pass left the lip at yaw rate +25 to +53°/s and came down at roll −32 to −64°. Every bad pass
  left at −7 to −61°/s and came down at +19 to +75°. That is 12 of 12 by sign (`lips_and_road.out`). The roll rate at the lip
  (+1 to +64°/s) does not split them.
- **Hindcast.** The coupling alone, from each lip, with the recorded rpm and steer 0 (`sim.out`, the "hindcast" columns):
  - jump 1, clean passes: the end roll within 1-12° (−57/−55, −54/−55, −76/−64, −53/−54, −38/−32);
  - jump 2, all five, using jump 1's constant: within 3° at 0.5 s and 0.8 s;
  - jump 1, bad passes: short by +17 to +39° at the end;
  - jump 2, after the large rotations: wrong, where world angles stop being body rates.

  **The residual on the bad passes is not explained.** An engine-reaction term fitted beside the coupling flips sign between windows
  and between jumps (`fit_engine_term.out`), so it is not identified. The controller is sized to ride over it (§4, the ±60°/s²
  runs).
- **What this does not measure:** the steer's roll authority. No AI flight has steered. 2,000 N·m / 427 kg·m² = **268°/s² at full
  steer** (inferred; 560 with the box's 205 kg·m²). This is the first number the controlled run must return (L1, §4).

## 3. The controller (registered before any build)

**When it runs:** in the AI's flight mode (209 = 4), every physics step, from the lip until a wheel is within 0.45 m. That is the
existing flight extent, `script_opponent.lua:673-693`.

**What it reads:**
- **The landing row L:** the first profile row after the lip with air = 0.
- **Time to contact:** T̂ = (L − current row) × 1 m / horizontal speed.
- **The landing slope θL:** the profile line's slope over rows L to L+5.
- **The landing bank φL**, taking the first source that exists:
  - (i) two world-down rays 1 m either side of the car, once both hit within 30 m and differ by less than 2 m;
  - (ii) the car's own up vector stored at row L on an earlier pass (`self.roadUp`, `script_opponent.lua:1040-1041`), as the
    harness's roll;
  - (iii) 0.

**What it writes:**
1. **Gas 0 at the lip** (his technique). The wheels then stay near road speed instead of revving to the limiter.
2. **Roll.** Steer u = clamp(−0.134 × (φ − φL) − 0.036 × roll rate, −1, 1), with φ in degrees and roll rate in °/s, at
   STEERING_RANGE 2 (scale by range/2 otherwise).
   - These gains give a closed loop at 6 rad/s, damping 0.8, at 268°/s².
   - u = 0 when T̂ < 0.1 s, or when the ride-height ray finds the road within 2 m. Below 2 m the script fades the couple anyway, and
     the front wheels must be straight at contact.
3. **Pitch, while T̂ > 0.4 s:** hold α = path pitch − body pitch at α*, the attitude P5's `airPlan` gives for this lip (in the band
   1.8-5.8°).
   - α < α* − 1 (nose too high): press the turbine, clutch 0 (throttle 0.5 in the air, then the afterburner).
   - α > α* + 1 (nose too low): gas 1, while rpm < 9,000.
   - Otherwise: gas 0, clutch 1.
4. **Pitch, while T̂ ≤ 0.4 s (rule (b)):** predict the body pitch at contact, θ̂ = θ + pitch rate × T̂.
   - θ̂ − θL > +2°: brake 1 and clutch 0.
   - θ̂ − θL < −2°: gas 1, brake 0.
   - Otherwise: neutral.

   The brake is released at contact.
5. **At contact:** hand back to the ground law, unchanged.

## 4. Registered, scored as worded on the first run that carries the controller

**The run:**
- the control record's setup on L-S4: P1's profile, B's pit line, skill 0.55, cap 600 s;
- B's settle;
- E's contact abort.

Passes ended by a contact abort or a tow before the lip are not scored. All other passes are, under the run's own lip numbering.

**The levers, read first. If L1 fails, the roll lines are void, not scored.**
- **L1, the steer's roll authority.** With the ride-height ray finding no road within 2 m, regress roll acceleration against steer
  after removing −0.52 × krpm × yaw rate. Registered: 200-600°/s² per unit steer. Below 134 the roll lines are void: at 134 with
  +60°/s² of disturbance, the sim fails 3 of 12 jump-1 passes (`sim.out`).
- **L2, the gas off.** Engine rpm falls 10-30 % from its lip value by 1.1 s into the flight, and the coupling stays at −0.45 to
  −0.60 per krpm. Inferred: coast 100 N·m at 7,000 rpm (`engine.ini:13-15`) × 2.284 (`drivetrain.ini:18,20`) on about
  6.1 kg·m².
- **L3, the turbine.** With the clutch at 0 in the air, channel 8 reaches ≥ 0.45 and channel 12 reaches 1 within 0.15 s. Pitch
  acceleration moves nose-down by 100-250°/s² against the step before. Inferred: an afterburner of 3,600 N at 0.77 m, on a pitch
  inertia of 700-1,100 kg·m².
- **L4, the brake.** Full brake in the air takes rpm under 500 within 0.15-0.35 s, with pitch acceleration nose-down at
  250-500°/s² meanwhile (5,500 N·m on 700-1,100 kg·m²).

**The roll lines.** The bank is the car's own median roll on loaded wheels in the 5-row bin of the touch-down row, in the same run
(the nearest loaded bin if none). Contact is the first frame out of 209 = 4.

| line | registered | today (control record) |
|---|---|---|
| R1 | jump 1: \|roll − bank\| ≤ 10° at contact on 12 of 12 | 0 of 12 (−32 to −64 and +19 to +75 against a bank of about −7) |
| R2 | jump 1: no flight ends at row 797 | 7 of 12 end there |
| R3 | jump 2: \|roll − bank\| ≤ 10° at contact on 5 of 5, and \|roll\| ≤ 30° through every flight | 3 of 5 at contact; 3 of 5 through the flight (−156 and −112 at the end of the other two) |

**Per pass, the sim behind R1 and R3** (`sim.out`). Coupling as fitted, rpm held at the lip, full steer 268°/s²; the predicted
roll − bank at the recorded contact time, at disturbance 0 / +60 / −60°/s²:

- **Jump 1** (bank −7; lips in record order):

  | lip t | today roll at contact | predicted roll − bank, 0 / +60 / −60 |
  |---|---|---|
  | 25.7 | −55 | −4.0 / −2.1 / −5.8 |
  | 195.3 | −55 | −3.3 / −1.5 / −5.2 |
  | 252.0 | +25 | 0.2 / 2.1 / −1.6 |
  | 282.0 | −64 | −5.0 / −3.2 / −6.8 |
  | 336.9 | +68 | 2.4 / 4.3 / 0.6 |
  | 358.9 | +20 | 0.0 / 1.8 / −1.9 |
  | 380.6 | +29 | 0.5 / 2.4 / −1.3 |
  | 402.5 | −54 | −3.2 / −1.4 / −5.1 |
  | 453.5 | +67 | 2.3 / 4.1 / 0.4 |
  | 498.7 | +75 | 4.2 / 6.1 / 2.4 |
  | 525.5 | −32 | −2.7 / −0.9 / −4.6 |
  | 583.3 | +19 | −0.1 / 1.8 / −1.9 |

  Largest: 6.8°.
- **Jump 2** (bank −15): every pass within 0.7° at disturbance 0, and within 2.6° at ±60.
- **Caveat:** the bad passes' recorded contact (1.13 s) is earlier than a level car's. The sim settles by about 0.5 s, so a later
  contact changes little.

**The pitch lines (rule (b)).** The slope is the profile line's at the touch-down row, by the method of
`landing_bank_slope.out`.

| line | registered | today |
|---|---|---|
| P1 | jump 1: \|pitch − slope\| ≤ 5° at contact on ≥ 10 of 12 | 0 of 12 (pitch −16.6 to +14.8 against a slope of about −7; the clean five +2.9 to +14.1) |
| P2 | jump 2: comes down on rows 2541-2575 on ≥ 4 of 5, and \|pitch − slope\| ≤ 5° on ≥ 4 of 5 | 1 of 5 on those rows (2546; the others 2568-2608); 1 of 5 on pitch (row 2604) |

**What would mark this as degenerating, stated before the run:**
- L1 holds (≥ 200) and R1 fails on 2 or more passes: the coupling model is missing a torque. The missing torque must be named before
  any gain is changed.
- L3 and L4 hold and P1 fails: the timing is wrong (T̂ from the profile's air rows), not the levers.

## 5. Inferred, open, not done

- **Inferred, not measured:**
  - the brake's and the turbine's pitch effects (L3, L4);
  - the steer's authority (L1);
  - that CSP's `ac.addForce` local position measures from the centre of mass;
  - that the AI's setup has "Turbine on Clutch" on (default 1, `setup.ini:1033-1041`);
  - the gas's pitch effect: shown on jump 1 only.
- **Not explained:** the bad passes' extra +17 to +39° of roll in the hindcast.
- **His car rolls far less in the air** (`p1b-B:78-87`), though his wheels spin faster at 389-507 km/h. That fits steering or the
  brake. B's frame field that tracks roll (r −0.92, `p1b-B:140`) was withdrawn as unvalidated and is not used here.
- **The bank, two readings.** The car's own roll on the road at rows 845-859 reads −6 to −8°. The road mesh's nearest triangles
  read −12 to −18° over rows 800-860, with outliers at ±90 (edge triangles). The lines use the car's own roll in the same run.
- **Not done:** asked B four questions on the board at 23:13Z (the steer zero, wheel load with forceless tyres, the clutch, the
  harness channels). No answer before this commit. Two are answered by the record:
  - loadK reads 0 in the air and 1 on the road;
  - channels 8 and 9 are the jet's throttle and thrust (harness `e_l286_harness.p210.lua:157, :179`; `script.lua:250-251`).

## 6. How each number re-derives

Scripts, local: `C:\consonance-scratch\c-d693\ac\`. `<rec>` is `C:\consonance-scratch\e-d693\p4\ls4ctl\rec`.

- `node flights.js <rec>` gives `flights.out`.
- `node fit.js <rec> 687,2400,6674,10165,5808` gives `fit_coupling.out`.
- `node fit2.js <rec> 687,2400` gives `fit_per_rpm.out`.
- `node fit3.js <rec> 687,2400` gives `fit_engine_term.out`.
- `node lipsplit.js <rec> 687 680 860` and `node lipsplit.js <rec> 2400 2540 2660` give `lips_and_road.out`.
- `node sim.js <rec> <lipRow> <bank> <A> 0.525 0.197 <disturbance>` gives `sim.out` (each run is headed with its arguments).
- `node landbank.js <profile csv> <P's road mesh> <row0> <row1> 5` gives `landing_bank_slope.out` (degrees only).

The car files read, as sha256 prefixes:

| file | sha256 prefix |
|---|---|
| script.lua | e4fe17ef25dcb254 |
| script_opponent.lua | 7c1b1135d246270d |
| script_turbojet.lua | b49e03d68b332cb5 |
| car_config.lua | 404cd8a68b80b6fa |
| aero.ini | d525fc7aff7a7546 |
| setup.ini | 5ce9e87bbcbdde5b |
| tyres.ini | 103ed20551317d97 |
| brakes.ini | 3cc7df47447c2041 |
| car.ini | 63d53008ae87e220 |
| engine.ini | 13f05d5082a61970 |
| drivetrain.ini | 0503c4af31ff9959 |

The CSP SDK is `G:\…\extension\internal\lua-sdk\ac_car_cphys\lib.lua`:
- `ac.addForce`, `:8460-8465`;
- `ac.addTorque`, `:8481-8485`;
- `ac.setWingGain`, `:8505`.

His flights: `handback/p-d692-p1-B_2026-12-03.md` and `handback/p-d692-p1b-B_2026-12-03.md` at room 967c2edb0.

## 7. Amendment, 2026-12-04 01:2xZ: the four rulings on carout-air (the chair's Ruled 19:1x, room 8f01f371a)

From the car's own script, read locally from the same copy (digests in §6, unchanged); nothing of it committed. B's three points
are in `handback/p-d693-p4-air-B_2026-12-03.md` (§4 there; the timing in §6). No build by me, no suite, no AC launch.

### 7.1 The steer's sign: the script fixes it, and it is the opposite of §3

- **The couple** (`script.lua:485-491`):
  - rollForce = clamp(Data.steer / (90 × R / 180), −1, 1) × 100 × (1 − suctionMult), where R is `steeringRangeSetup.value`.
  - `ac.addForce(vec3(-10, 0, 0), true, vec3(0, -rollForce, 0), true)` is at local x = −10 (the author's "left side").
  - `ac.addForce(vec3(10, 0, 0), true, vec3(0, rollForce, 0), true)` is at local x = +10.
  - Both the point and the force are in car coordinates (SDK `ac_car_cphys/lib.lua:8460-8465`: posLocal and forceLocal `true`).
- **So Data.steer > 0 lifts the +x side and pushes the −x side down.** The torque is Σ r × F = (−10 x̂) × (−f ŷ) + (10 x̂) × (f ŷ) =
  +20 f ẑ: about the car's +look, with f = 100 N at full.
- **The harness's roll** (`e_l286_harness.p210.lua:165-170`): roll = atan2((look × up).y, up.y).
  - The body's transform is a proper rotation, so look × up = −side, where side is the image of local +x.
  - So roll is positive when the +x side is low.
  - A rotation about +look raises the +x side, so it lowers this roll.
- **Result:** roll acceleration per unit of couple fraction, in the record's roll, is **A = −2,000 N·m / I_roll ≈ −268°/s²**. §3 assumed
  A > 0. **§3's law, written as the AI's steer, is positive feedback**; B's test copy diverged to 164-279° on it.
- **Two checks agree with the script's sign; neither decides it.**
  - B's `wsign.out`: the record's roll rate equals −deg(ω · look), 5 of 5. That is the same triad link, measured.
  - B's pooled fits lean negative.
- **The rule 2 that replaces §3's** (both cut-offs unchanged):
  - s = clamp(+0.134 × (φ − φL) + 0.036 × φ̇, −1, 1);
  - Data.steer = s × (90 × R / 180), with R read from the same setup reference the script reads (§7.4).
  - So the couple fraction is s, whatever R is.
- **L1 is re-registered with the sign free**, read as the roll acceleration per unit of couple fraction, in the record's roll:
  - its magnitude is registered at 200-600°/s²;
  - its sign must read **negative**;
  - if it reads positive, R1-R3 are VOID (the built sign disagrees);
  - if its magnitude is below 134°/s², R1-R3 are VOID, as §4 says.

  B's four held-steer spells reading +799 to +1,117 (`p-d693-p4-air-B` §4, point 1) are not explained here. If the first flight agrees with
  them, that is L1 reading positive and the lines are void.
- **§4's sim results stand.** The sim's u is the couple in the record's roll sense: u = −s, with A > 0 in that sense. Only the mapping to
  Data.steer was wrong, and this section corrects it.

### 7.2 The brake: dropped, and L4 struck as inapplicable

- The AI's script overrides its brake torque to zero on every update: `ac.overrideBrakesTorque(ac.Wheel.All, 0, 0, 0)`
  (`script_opponent.lua:1111` in this copy, :1205 in the author's original per B).
- Its own tyre force takes the brake as `-localVel.z * 400 * inputBrake` (`:80`), applied only when the wheel's ray finds the road within
  0.45 m (`:84`). That is zero in the air.
- So the AI's brake has no path to the wheels' spin in a flight. B's one airborne brake spell agrees: rpm −4 % in 0.35 s.
- **§3 rule 4 is now:**
  - θ̂ − θL > +2°: turbine (clutch 0), gas 0;
  - θ̂ − θL < −2°: gas 1, clutch 1;
  - otherwise neutral.
- **L4 is struck as inapplicable, recorded so.** It is not failed: the lever does not exist for the AI. §1's brake row stays true of his car
  only.
- **What this costs P1.** His late brake is a nose-down lever the AI does not have. The turbine is the AI's only nose-down lever, and it
  is inferred (L3). So P1 now rests on L3:
  - if L3 reads under 100°/s² nose-down, P1 is scored and reported beside L3's value, not voided;
  - the degenerating line in §4 ("L3 and L4 hold and P1 fails") becomes "L3 holds and P1 fails: the timing is wrong".

### 7.3 α*: rule 3 stays neutral, and P1 is scored on rule (b) alone

- I name no value. The only sourced number is P5's band, 1.8-5.8°: the equivalent held attitude of HIS flights. His L-S4 flights read
  3.64, 5.51 and 5.81 (`p-d693-p5-C` R-C).
- His car leaves the lip differently from the AI's: his lip climb is 4.9 m/s over the ramp's, most likely the jack, which the AI cannot
  fire (my L286 launch-and-fall and jack hand-backs). An attitude that lands his launch does not land the AI's. Choosing one for the AI
  would be a guess with a citation attached.
- Rule 3's two levers are not both established:
  - nose-up by gas shows on jump 1 (r 0.59) and not on jump 2 (r −0.01);
  - nose-down by the turbine is inferred (L3).
- **So:** while T̂ > 0.4 s, gas 0 and clutch 1, apart from rule 2's steer. P1 and P2's pitch half are scored on rule (b) alone.
- P2's landing-row half (rows 2541-2575 on ≥ 4 of 5) stays registered as worded. With no attitude hold it reads where the free attitude,
  gas off, carries the AI. That reading is what any later α* for the AI must come from.

### 7.4 The steering range: not readable from the files; the run logs it

- **What the files fix:**
  - the item exists: `setup.ini:770-778`, ID STEERING_RANGE, LUT `steering_mult_options.lut` (45|0.5, 90|1, 120|1.5, 180|2),
    DEFAULT=3;
  - `script.lua:44`'s fallback `refnumber(180)` applies only when `ac.getScriptSetupValue` returns nil, that is "no item with such ID"
    (SDK `:8801-8805`), so it cannot fire on this car.
- **What they do not fix:**
  - whether `.value` is the LUT's right column (2) or its label (180);
  - whether DEFAULT=3 counts from 0 (180|2) or from 1 (120|1.5);
  - whether an AI car runs the setup's default at all.

  The SDK says none of these. **I cannot read R from the car's setup path.**
- **So the run logs it.** On the first frame, log the value of `ac.getScriptSetupValue('STEERING_RANGE')` as the car's own script sees it,
  and whether it was nil (B's G1 line).
- Because rule 2 writes s × (90 × R / 180) from that same reference, the couple is right for any R.
- If R is not in {0.5, 1, 1.5, 2}, Data.steer may exceed 1. What the front wheels do then is unread. It is named in the run's report,
  and the steer is 0 at contact by rule 2's cut-offs.

### 7.5 Not ruled here

- B's §6 consequence: past row L, T̂ = 0, so the steer is cut for the last 0.5-0.7 s of a long flight. It stands as B built it. The chair
  did not ask for a ruling on it, and changing it would be a new registration.
