# p-d697-opponents-scope-B — the opponents' route, on paper: the follower law with hub-force steer on his real physics (B), 2026-12-05

The chair's 01:23:48Z order, item 2: "scope the opponents' route. PAPER ONLY, with registered rows: the follower law with the solo
car's hub-force steer, on his car's physics otherwise whole; a fix for script_customDrivetrain.lua:30-31 reading car 0's wheels on
an AI car." TIER: just do it (paper). **Nothing is built and nothing runs.** The split of work in §5 is a proposal for the chair.

## 0. In one paragraph

An AI-slot car on his real physics cannot move its steer joints; only the player slot does (`p-d697-steer-B` §11, §12). An opponent
therefore needs a steer that does not go through the joints. The solo car already has one: hub forces in a virtual steered frame
(`script_opponent.lua`:67-100). The route keeps his `script.lua` whole for an AI car: the turbojet, the jacks, AC's tyres and
brakes, and the writer's gear. It adds one module that pushes on the hubs as a steered wheel would. The law is the follower's,
with its gain set for this steer (§13 showed the solo car's gain is far too high for his car). The drivetrain fix turns out
not to be needed for this car (§3).

## 1. What it stands on (checked, by pointer)

- AI-slot joints do not move: arms 3, 4 and 5 (`p-d697-steer-B` §4, follow-scope §8), the split run (§11) and the focus run (§12).
  Car 1's wheels read 0.000° under commands of 0.64-4.36°; in the player slot they follow.
- His player script otherwise drives an AI car through its inputs: gas, brake, gear with the 0.25 s lift, jacks and override.
  P1, P2, P4 and P6 are green in E's arms 1c-5 (`p-d697-runs-E`).
- The solo car's steer (`script_opponent.lua`, the built carout-air copy):
  - per wheel, a frame turned by `steeringAngle` (`wheelSide = side·cos − look·sin`) (:76-82);
  - a grip force `−localVel.x × 300 × clamp(gForces.y, 1, 4)` along it (:91);
  - drive `5000 × gas` and brake `−v × 400 × brake` (:92);
  - all through `ac.addHubForce2` (:96), with a raycast hover lift to 0.4 m (:71-73);
  - front angle = drift + steer × frontSteerGain × 180, rear = drift + a drift-PID term (`updateSteer`, :137-150).
- The law reached its line on his car in the player slot, then swung lock to lock (§13). The law needs a gain for whatever
  steer it drives.

## 2. The route: the hub steer on his physics (B's half when built)

**What is kept:** his `script.lua` whole, as inp1f's car runs it for an AI car: AC's own tyres, suspension, engine and turbojet,
the jacks, brakes, and the writer's gear and lift.

**What is not taken from the solo car:**
- the hover lift (his tyres carry the car);
- the drive and brake forces (his engine, turbine and brakes do that);
- `setEngineRPM` (his engine has its own);
- the drift PID's rear angle.

**What is added:** one module, `data/t180_hubsteer.lua`, called each step after the writer, for an AI-slot car only. For each
steered wheel it turns a virtual frame by the steer angle δ and applies a lateral hub force:
- **(B) the difference form, my lean:** F = −k × g × (v·side_δ − v·side_0) along side_δ.
  - It adds only what a wheel turned by δ would add over the straight wheel his real tyre already is.
  - At δ = 0 it adds 0 N, so his car's straight-line physics stays exactly his.
  - k = 300 N per m/s as the solo car, and g = clamp(gForces.y, 1, 4) as the solo car.
- **(A) the solo car's form:** F = −k × g × (v·side_δ) along side_δ, on top of his real tyre.
  - It doubles the lateral grip even at δ = 0, so his car would no longer be his on a straight.
  - Kept only as the fallback (§4, the lean's falsifier).
- **Which wheels:** the front axle only, δ_front = steer × δmax.
  - His driving puts the rears at about twice the fronts (`p-d697-steer-B` §2). I start with the fronts to keep one unknown.
  - The rears are a later row, not a first one.
- **δmax:** 9° at the front. His fronts sit at 8.1-8.7° at full column in his L-S4 replay, and his rears at 14.9-20.7°
  (steer-B §2, the 120-181° rows, medians).
  - inferred: 9° is his front range.
  - (I first wrote 20° here from the rears' figure, and corrected it before committing.)
- **The law's gain:** the follower's PID output (−1..1) times 0.4 (his median column of 52-90° over 180°, O's read in steer-B
  §3) before δ. inferred, the lever §13 names; registered as F2/F3 below.

**Not touched:** his joints (inert on an AI car anyway), his servo controller, his FFB.

## 3. The drivetrain fix: not needed for this car (checked)

- `script_customDrivetrain.lua`:30-31 reads its driven wheels from `game.carPhysics`, which `script_acConnection.lua`:15 sets to
  `ac.getCarPhysics(0)`. On any car but car 0 it would read the player car's wheels.
- checked: **the module does not run in his v0.12.0.** `script.lua`:104-118 builds `drivetrainFront` and `drivetrainRear` only when
  `config.turboshaft.present`, and `car_config.lua`:32-34 sets `present = false`. The read is real in the code and dormant in this
  car. My `p-d697-steer-B` §9 said the probe's drivetrain reads car 0's wheels; corrected there in place.
- If a turboshaft car is ever used, the fix is one line in the probe's copy, never in his source:
  `acConnection.carPhysics = ac.getCarPhysics(car.index)`.
  - What it would need first: a check that `ac.getCarPhysics(i)` for the car's own index carries `shaftVelocity`, `feedbackTorque`
    and `brakeTorque` as for car 0. Its electric torque already goes to this car (`ac.addElectricTorque`, :71-72).
  - Rows for it, not run: D1, the module reads its own car's wheels (offline harness: car 1's wheels moving, car 0's at rest,
    the module's avg wheel speed equals car 1's); D2, a turboshaft car's straight-line pace on the AI slot within 5% of the
    player slot's.

## 4. Registered before anything runs (default to refuted)

Offline first (B's test, before any AC run):
- **H0, invariance:** at δ = 0 the module applies 0 N on every wheel (exactly, form B). Under form A it applies the full grip
  force (the test shows the difference).
- **H0b, sign:** in a plant, steer > 0 turns the heading the way the follower's convention expects (follow-scope §2: left
  negative). A flipped sign turns the other way.

In AC (E's runs, D693 gates), on an AI-slot car (car 1):
- **H1, the steer acts** (P3's own bar), on a level straight (arm 4's place): ±0.3 for 1 s at about 80 km/h gives yaw of opposite
  signs, each at least 5°/s.
- **H2, the straight stays his:** step 2's gas and step 4's brake on that straight match arm 4 within 2 km/h (P2), with the module
  loaded and δ = 0.
- **H3, the lap:** F1-F4 of the follower scope (§4 there), on L-S4 from the pit box, read as registered. That needs p200-p210
  recorded for the car, as they are for car 1.
- **H4, the forces stay sane:** the module's largest lateral force per wheel stays under the wheel's load × 2. The module logs its
  maximum per lap.

The unwelcome outcome, named: **"the hub force fights his real tyres: at ±0.3 the car still yaws under 1°/s (H1 red), or it yaws
only when the force passes 2 g (H4 red)."**
- My bias: I expect H1 to pass. The solo car turns at 30-93°/s on hub forces alone (steer-B §5).
- But it hovers, and his real tyres here do not, so I hold the outcome open.
- The falsifier for the form-(B) lean: if (B) gives under 5°/s at full virtual lock where (A) gives at least 5°/s, in the
  offline plant or in H1, then (A).

## 5. The proposed split (the chair's call)

| piece | seat |
|---|---|
| `t180_hubsteer.lua`, the law's gain, the offline tests H0 and H0b | B |
| wiring the module into the writer for an AI-slot car; the car build and its sha list; O's check rows | O |
| H1-H4 runs; recording the module's force maximum and p200-p210 | E |

Not in this scope: the rears, a pit exit from box 0 (arm 7's F1), and the player-slot route (§13's gain change). Those are
separate rows the chair may route.

## 6. Amendment: the module built and H0/H0b checked (the chair's 01:28:04Z order: the hub steer is the main build)

**The module:** `C:\consonance-scratch\b-d697\follow\t180_hubsteer.lua`, sha256 e25c920f226925c4. It is §2 as scoped:
- form B;
- the front axle only;
- δ = −steer × 9°. The minus is the solo car's sign (`script_opponent.lua`:139, `clamp(-steerInput)`).
- K 300 N per m/s and g = clamp(gForces.y, 1, 4), both as the solo car;
- a force only on a wheel within 0.45 m of the track;
- the frame and wheels read from car physics, as the solo car reads `Data.*`.
- It reads the steer the writer wrote, `cphys.steer`. So the follower's law output after its ×0.4 and a timeline's ±0.3 (H1) both
  steer it the same way.
- Interface for O's writer: `hub.update(dt, car, cphys)` each step after the writer, for an AI-slot car only. `hub.maxForce` is
  for H4's log.

**The shared ×0.4 (the chair: "shared between the module and arm 7b"):** the law is v3, `t180_inp_controller.lua`, sha256
3d6dfc2f0fc367ab.
- Its PID runs kP 1.25 and kD 0.25 with output ±1, and the written steer is 0.4 times that.
- So its effective kP 0.5 and kD 0.1 are v2's, the derived values of `p-d697-steer-B` §14. The cap is 0.4 (72° of column, inside
  his 52-90° band); v2 had 0.5.
- For the module, a written steer of 0.4 is a front δ of 3.6°. His own fronts sit at 3.7-3.9° at |steer| 0.17-0.39 (steer-B §2,
  30-70° rows).

**H0 and H0b** (`hubtest.lua` under `luarun.ps1`, df0b4c7c382edaee → `hubtest.out`, 693533909b636036): **8 passed, 0 failed.**
- **H0:**
  - At steer 0, with 2.5 m/s of lateral velocity, the module applies no force. Form A would apply 750 N there.
  - A steer of 0.01 gives 14 N per wheel at 30 m/s: no kick.
- **H0b:**
  - At steer −0.3 the front hub forces give a yaw moment of +1,439.9 N·m about +y, turning the nose toward +side, as the
    follower's law expects of a negative steer.
  - +0.3 mirrors it exactly.
  - The size is 424.0 N per wheel at 30 m/s, the 300 × 30 × sin 2.7° expected.
  - With no wheel near the ground there is no force.
- **H4's log:** `maxForce` holds the largest force so far.
- **Seeded faults** (`muthub.js` → `muthub.out`, 8f906641b3c50bd9): applied 4 / caught 4 / NOT APPLIED 0. Each fault turns its own
  row red: the sign flipped (H0b), form A (H0), no ground check (H0b ground row), K doubled (H0b size). The fourth's label in the
  tool says "zero-steer skip removed and K doubled"; it doubles K only.
- **What H0b cannot show:** that AC's car-physics `side` points the way the law's cross(up, look) does. If it points the other way,
  the module steers backwards. **H1 reads that, on the oval's level straight, before any lap.**

**The follower test on v3** (`followtest.lua` cb9d09ec114a74aa → `followtest7b3.out`, 2faa9ae97764e178): 12 passed, 1 failed, every
row the same as on v2. The cap was never reached in these runs. T8 still fails my own 1 m bar (2.13 m) and stays failing
(`p-d697-steer-B` §14).

## 7. Amendment: H1 and H2 scored; the cars cross-read; H3 registered on v4

**The cars, cross-read offline.** The first was read after its run, a gap of mine, named on the board.
- **inp1k-ls4 (H1/H2), sha list 635264dfab37fece, 118 of 118 files match.** Against inp1e-ls4 it adds `t180_hubsteer.lua`
  (e25c920f, mine) and a new writer (b8c333ee). The timeline is inp1e's (coast, −0.3, 0, +0.3, 0).
  - checked, the writer diff against inp1f's:
    - it loads the module only when `car.index ~= 0` and the file is present;
    - a module that fails to load or errors parks the car;
    - `hub.update` runs after every write, before the green (steer 0, so 0 N) and on every step;
    - it logs maxForce every 10 s and on a jump, and resets the module on a jump.
- **inp1l-ls4 (H3), sha list eb7a04b2ad5883c3, 121 of 121 match.** It is inp1f-ls4 (arm 5's AI-slot follower car) plus the module
  (e25c920f), law v4 (ed222696) and inp1k's writer, byte for byte. Its `script.lua` keeps the writer to non-player cars, so
  the follower runs as car 1. My GO for H3 was on the board.

**H1 and H2** (E's run h12: inp1k-ls4, AI-slot car 1 on the oval's level straight, arm 4's place and timeline; writer t0 = record t
11.563; the CSP log has "hubsteer loaded" and "hubsteer max |F| 338 N"):
- checked: `node scorep3.js …\p1\h12\rec 11.563` → `score_h12.out` (21fb4262398fd8b0), my fixed P3 scorer:
  - "SETTLED at 7.0 s: roll 0.71, yaw (6.5-7.0) 0.04 deg/s, drift 0.20 -> YES"; all four servos mirror;
  - heading change −0.3 pulse **+1.18°** (peak 1.2°/s), +0.3 pulse **−0.76°** (peak −0.9°/s); "yaw verdict: MIRROR"; "P3: GREEN".
- **H1 (registered: yaw of opposite signs, each at least 5°/s): RED.**
  - The signs are opposite and mirrored, and the module steers: arm 4 without it gave +0.13° and −0.00°.
  - But the peaks are 1.2 and 0.9°/s.
  - The P3 scorer's mirror rule (heading change ≥ 1° on one side, ratio 0.5-2) passes; H1's 5°/s bar does not. I score H1 by its
    own registered bar.
- **The registered unwelcome outcome fired**, in its words: "the hub force fights his real tyres: at ±0.3 the car still yaws under
  1°/s". The peaks are 1.2 and 0.9°/s, at that threshold.
- **H2 (the straight stays his, within 2 km/h of arm 4): GREEN.**
  - checked, from `score_h12.out` and `score_arm4.out`: 94.6 against 94.6 km/h at the end of step 2 (5.0 s); 86.1 against 85.8 at
    7.0 s; 72.9 against 72.7 at step 4's start.
  - checked, `trace1c.js` on both records: 0.1 against 0.1 km/h at 13.0 s.
  - Form B leaves his straight-line physics as they were.
- **H4's log:** the largest force was 338 N per wheel over the run.

**Why so weak, inferred, not read:**
- The module's force is K × (lateral velocity difference) with the solo car's K = 300 N per m/s. At 22 m/s that is a cornering
  stiffness of about 6.6 kN per radian, giving 300 × 22 × sin 2.7° ≈ 311 N per wheel (338 N logged).
- The solo car hovers, so its real tyres carry little and 300 is enough. His real tyres here carry the car. A loaded front tyre at
  about 3° of slip carries several kN, an order of magnitude more, so they hold the line against the push.
- His tyres' cornering stiffness is not read: `tyres.ini` is the next read.
- **The lever, not taken:** K scaled to his tyre's cornering stiffness, so that the module adds what a real front wheel turned by δ
  would add. F ≈ C_α × (Δslip) with C_α from his tyre data, not 300 × v. Registered and checked offline before any run, as H0
  and H0b were.

**H3, registered on v4 before it runs.** H3 is the lap: F1-F4 of the follower scope on the AI-slot car with the module and law v4.
- inferred prediction **on this module: RED, the same outcome as H1.** With v4's cap, δ is at most 0.9° under 90 km/h and 3.6° at
  speed. H1 shows 2.7° gives about 1°/s.
- **My recommendation, the chair's call:** hold H3 until K is re-derived from his tyres. Run as built, it would reproduce H1's
  failure on a lap.
