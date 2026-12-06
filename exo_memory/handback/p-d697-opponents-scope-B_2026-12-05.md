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
