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

## 8. Amendment: K from his tyres (module v2) and H1′ registered before it runs (the chair's 01:42:22Z order)

**The module v2:** `C:\consonance-scratch\b-d697\follow\t180_hubsteer.lua`, sha256 b22d5d54e0cc337e. v1 is kept as `.v1.lua`
(e25c920f). Form B, the front axle, δ = −steer × 9° and the interface are unchanged. What changes is the force law.
- **His tyre:** `tyres.ini` (sha256 103ed20551317d97, VERSION 10) front: FRICTION_LIMIT_ANGLE 9.5°, FZ0 3000, and the lateral grip
  by load from `tire_lat_curve.lut`, read by the module at load (`ac.readDataFile`): 1.901 at 2,000 N, 1.866 at 2,500 N.
- **The static front load:** TOTALMASS 850 × 9.81 × CG_LOCATION 0.5 / 2 = 2,085 N per wheel, so μ 1.895 and a peak of 3,951 N.
- **A brush tyre peaking at α_p:** θ = tan α / tan α_p, and Fb = μFz(3θ − 3θ|θ| + θ³) for |θ| < 1, μFz beyond.
  - Its cornering stiffness is 3μFz / tan α_p, about 71 kN/rad at that load.
  - v1's K = 300 N per m/s was about 6.6 kN/rad at 22 m/s, 11 times less.
  - inferred: the brush shape is a model of AC's tyre, not a reading of it. A linear-to-peak tyre would be a third as stiff,
    24 kN/rad. That is the range the plant reads.
- **The force:** F = −Fb(α_δ)·side_δ + Fb(α_0)·side_0. It is the turned wheel's force minus the straight wheel's, each from the
  wheel's own slip and **its live load** (`cphys.wheels[w].load`, so downforce counts). It is exactly 0 at δ = 0, and nothing is
  applied below 2 m/s along the wheel.

**Offline** (`hubtest2.lua` 2b9835cc01e7ef82 → `hubtest2.out` 794f05aae6afc40b): **10 passed, 1 failed.**
- **H0:** no force at steer 0 (with 2.5 m/s of lateral velocity); the zero vector at δ = 0; 22 N at steer 0.002.
- **H0d:** steer 0.002 with 2.5 m/s lateral gives 5.7 N, only the difference. Form A would apply the straight wheel's whole force.
  H0d was added after my first seeded-fault run missed form A (below).
- **H0b:** steer −0.3 gives a yaw moment of +8,446.7 N·m (nose to +side); +0.3 mirrors it exactly.
- **H0c, the size:** 2,487 N on a straight wheel at 2.7°, 30 m/s, 2,085 N load: his brush force exactly (v1 gave 424 N).
- **No force off the ground.**
- **The plant:** a 2D car, 850 kg, a = b = 1.715 m, Iz = m a b, on brush tyres with his numbers and a static load. It runs H1's
  pulses.
  - **v1 at 22 m/s: peaks 1.6 / −1.6°/s.** H1 (1.2 / 0.9) reproduced offline.
  - **v2 at 22 m/s: 17.3 / −17.3°/s**, about the kinematic v·δ/L = 17°/s.
  - **FAIL, left failing:** at 60 m/s the −0.3 pulse spins the plant car (peaks 32.6 / 0.0).
    - inferred: the plant has no downforce and a static load. A 2.7° front steer at 60 m/s asks about 5 g, past any tyre without
      aero.
    - In AC the module reads the wheel's live load, and v4 caps the law's steer by speed, though not a timeline's.
    - **This is named as H3's high-speed risk below.**
- **Seeded faults** (`muthub2.js` → `muthub2.out` 31f71d98cd7d7695): **applied 5 / caught 5 / NOT APPLIED 0.** A catch is a row green
  at baseline turning red.
  - The faults: the sign flipped (H0b and the plant), form A (H0d), no ground check, the peak angle doubled (H0c), and the load
    ignored (H0c).
  - **Correction:** the first run caught 4 of 5 and missed form A. The H0 rows test δ = 0 exactly, where `force()` returns zero
    before either form applies. H0d was added for that, and the second run catches all 5.

**H1′ and H2′, registered before E runs them** (inp1k-ls4 with the module swapped for v2, the oval's level straight, arm 4's place
and timeline, AI-slot car 1, the D693 gates):
- **H1′:** yaw of opposite signs, each at least 5°/s, at ±0.3 at about 80 km/h. My prediction, from the plant, is about 10-20°/s.
  A linear-to-peak tyre would give about a third of the brush figure, still over 5.
- **H2′:** steps 2 and 4 within 2 km/h of arm 4. Expected green as H2, since the module adds 0 N at steer 0.
- **H4:** the module's logged maxForce under about 3 kN per wheel (the plant's 2.5 kN at 2.7°).
- **The unwelcome outcome, named:** "the module overdrives his car: at ±0.3 and 80 km/h it yaws past 60°/s or spins, or the yaw
  is one-sided because the force and his real tyre add unevenly." The other end is "still under 5°/s", which would put the
  weakness in AC's tyre, not K.
- **H3 stays HELD** until H1′ is scored. Its high-speed risk, from the plant: δ 3.6° (v4's cap of 0.4) at 200+ km/h may spin the car
  unless his downforce carries it.

## 9. H1′, H2′ and H4 scored (module v2, K from his tyres; E's run h1p on O's inp1m-ls4)

checked: the module in the run's removed car copy is sha256 b22d5d54e0cc337e (v2). The CSP log has "hubsteer loaded" and "hubsteer
max |F| 4999 N" from 10 s on. Writer t0 = record t 11.564. `node scorep3.js …\p1\h1p\rec 11.564` → `score_h1p.out`
(b5701c6d1969eb7a).
- "SETTLED at 7.0 s: roll 0.78, yaw (6.5-7.0) 0.06 deg/s, drift 0.23 -> YES"; all four servos mirror.
- The −0.3 pulse: heading **+16.71°**, peak **17.4°/s**, at 86.1 → 79.0 km/h. The +0.3 pulse: **−13.14°**, peak **−13.6°/s**, at
  79.0 → 72.4 km/h.
- The yaw steps in within the first 0.2 s row of each pulse (16.9 and −13.2°/s) and returns to 0.0-0.1 within 0.2 s of each pulse's end.

| row | registered | read | verdict |
|---|---|---|---|
| **H1′** | yaw of opposite signs, each ≥ 5°/s, at ±0.3 at about 80 km/h; predicted 10-20°/s | 17.4 and −13.6°/s | **GREEN**, inside the prediction |
| **H2′** | steps 2 and 4 within 2 km/h of arm 4 | 94.7 / 94.6 at 5.0 s; 86.1 / 85.8 at 7.0 s; 72.4 / 72.7 at 11.0 s | **GREEN** |
| **H4** | the module's largest force under about 3 kN per wheel (§8); under the wheel's load × 2 (§4) | 4,999 N | **RED** by both bars |
| unwelcome | over 60°/s or a spin at ±0.3; or one-sided | peaks 17.4 / 13.6; ratio 1.28 | **not fired** |

- inferred, on the 1.28 ratio: the + pulse ran 4-7 km/h slower (yaw scales with speed, 86 / 76 ≈ 1.13), on a car rolling −0.9 to
  −1.8° by then. Not one-sided.
- inferred, on H4: turned-minus-straight can reach up to 2μFz when the two slips sit on opposite sides, as in transients. The wheel's
  live load also rises with load transfer. The car stayed composed (drift ≤ 0.8°), but the bar was registered, so H4 is red, named.
  - A fix, not taken: clamp |F| to μ·Fz per wheel.
- **The sign, read in AC:** steer −0.3 turned the record's heading up (+16.7°), +0.3 turned it down. With module δ = −steer × 9°,
  the law's negative steer turns the record heading up.
  - Arm 7 (car 0, joints): +steer turned the heading down while the offset closed. The two routes agree on the sign.
- **So the hub steer works on his real physics:** about 17°/s at ±0.3 and 80 km/h, mirrored, the straight untouched. H1′ clears H3.

## 10. H3 scored: law v5 with hub steer v2 on the AI-slot car, L-S4 from the pit box

The car: O's inp1o-ls4, sha list 2e71cc52adf9b33c.
- checked: byte-identical to E's inp1n-ls4-v5, which I cross-read (121 of 121, my GO); 121 of 121 on disk.
- The run's removed copy carries law v5 (9498b1bf529d1c5f) and hub v2 (b22d5d54e0cc337e).
- No μ·Fz clamp. The v4 data lap never ran.
- AC closed with the track byte-equal and acs.exe 0 (`d697-h3.out`).
- checked: `node scorefollow.js …\p1\h3\rec --car 1 --log …\h3-csp.log` → `score_h3.out` (c894af3197b5cc0b). Rows from `dump0.js … 1 2`;
  events from the record.

| row | read | verdict |
|---|---|---|
| **F1** | "leaves its box along the pit line, from pit row 6 (0.0 m off it)" → "merged from the pit line at pit row 43" (15.06 s) | **GREEN**, the first merge of the lap |
| **F2** | 1,506 frames; weight agreeing 101.2, opposing 34.4 | **GREEN** |
| **F3** | 1,545 mode-1 ground frames (15.06-18.89 s); \|offset\| median 10.10 m, p95 13.47 m | **RED** |
| **F4** | no frame with neither pedal at a limit | NOT READ |
| park | "stuck (spin or steer runaway) at row 11, 3.2 m off the line, 22 km/h" (18.89 s) | the v5 guard |
| H4 | "hubsteer max \|F\| 5316 N" | over 3 kN again (no clamp) |

**What the lap did:**
- **In the lane** the steer sat at the speed cap's −0.100 (δ 0.9° at the hub) from 14.07 s.
- The pit-line offset grew −3.1 → −4.1 → −6.0 m, and on the line −7.9 → −9.9 → −11.6 m, at 58-89 km/h, with yaw 3-6°/s.
- The exit still merged by row (the merge is a pit row passed, not an offset).
- **Then airborne and a hit:** takeoff at record 14.716 s, landing 14.814, takeoff 14.901, and landing at 15.379 with five collision
  events (15.374-15.400). The speed went 88.6 → 7.8 km/h within one 0.2 s row.
- **Then a spin:** from 17.3 s, at 30-47 km/h, gas 0.66-0.97, steer at the ±0.100 cap, the yaw ran 150-199°/s, and the heading went
  through 360°.
- **The guard parked it** after 1.5 s over 2.4 rad/s. The car's wheels read 0.00° throughout (its joints inert), so the hub was its
  only steer.

**Against the registered outcomes (steer-B §18):**
- **"The steer sits at the cap while the yaw stays short (the lane …)": fired.** At 0.1, v4's cap by speed gives the hub only 0.9°
  of δ, and the car drifted 13 m off its line in the lane and the merge.
- **"Or the guard parks a run that was not a spin": not fired.** It parked a real spin (150-199°/s through 360°) after a hit.
- **F1 green is new.** For the first time the follower left its box along the pit line and merged.

**What it says, inferred:**
- **The cap by speed was set for car 0's joints (his 0.1 at 70-90 km/h), and the hub route has a different scale.**
  - At 0.1 the hub's δ is 0.9°. In his replay his own front wheels sit at 3.7-3.9° at that column (steer-B §2).
  - A cap for the hub route set from his wheel angles, not his column, would let the lane steer about 4× harder.
- That is a parameter of the shared law by route, not a new law. It is registered before any change.
- **The hub gives 17°/s per 0.3 at 80 km/h (H1′).** The lap's failure was the cap in the lane, not the module.

## 11. H3b registered before it runs: the hub route's cap from his wheel angles, and the μ·Fz clamp (the chair's 02:04:01Z order)

**Two parameters of the shared law, for the hub route only:**
- **(a) The cap from his wheel angles.** Law v5b: `C:\consonance-scratch\b-d697\follow\t180_inp_controller.lua`, sha256
  996e7c82ad5c85de (v5 kept as `.v5.lua`, 9498b1bf).
  - On the hub route the cap is min(1, 4 × the column cap(v)): 0.4 at or below 90 km/h (δ 3.6°, his fronts' 3.7-3.9° at a
    30-70° column, steer-B §2), 0.70 at 105, 0.85 at 112.5, and 1.0 (δ 9°, his 8.1-8.7° at full column) from 120 km/h.
  - The route is the hub when the car is not car 0 and its data holds `t180_hubsteer.lua`, the writer's own rule for loading it.
    Car 0 keeps the column cap.
  - Nothing else in v5 changes.
- **(b) The clamp.** Hub module v3: `C:\consonance-scratch\b-d697\follow\t180_hubsteer.lua`, sha256 bd6d347599dda609 (v2 kept as
  `.v2.lua`, b22d5d54).
  - Each wheel's force is clamped to μ(Fz)·Fz.
  - Turned-minus-straight reaches up to 2μFz when the two slips sit on opposite sides (H1′ 4,999 N, H3 5,316 N).

**Offline:**
- `followtest.lua` (f7a81cbb8eb07d83) → `followtest_v5b.out` (7ebeeac2c581d77f): **24 passed, 0 failed.**
  - **T15:** the hub route's cap at eight speeds is exact.
  - **T15b:** car 0 keeps the column cap with the module in its data.
  - **T16:** the hub route from 18 m off, median 0.08 m, p95 0.25 m, never over its cap.
  - **T16p:** the pit exit from box 0 merges, never further off the pit line than its 6.27 m start. All earlier rows hold.
  - **Correction, before commit:** my first T15 expected 0.8 at 105 km/h and 1.0 at 112.5. Those were my arithmetic, not the code's
    (4 × 0.175 = 0.70, 4 × 0.2125 = 0.85; 1.0 from 120). The controller's comment said "about 112" and now says 120. My first T16p
    label said "under 4 m" over a check of < 7; label and check now both say ≤ 6.3 m.
- `hubtest2.lua` (9f7925553dd12b04) → `hubtest3.out` (136094d785c04224): **11 passed, 1 failed.**
  - **H4c:** with slips on opposite sides, v3 holds |F| to μFz = 3,951 N where v2 gives 6,642 N.
  - The 60 m/s no-aero plant row stays red, as named in §8.
- **Seeded faults** (`mut5b.js` 0ce2f859de7ce06e → `mut5b.out` 9980f6f8eeace77d): **applied 2 / caught 2 / NOT APPLIED 0.**
  - The multiplier set to 1 fails T15 **and T16p**: with the column cap the hub drifts past its start in the lane, H3 reproduced
    offline.
  - The clamp removed fails H4c.

**Registered for H3b** (O's build: inp1o-ls4 with law v5b and hub v3; the AI slot on L-S4 from its pit box):
- **F1:** GREEN, as H3.
- **F2:** GREEN.
- **F3:** under its bars (median < 3 m, p95 < 10 m). The lane's δ is now 3.6°, not 0.9°.
- **F4:** read; the bar is 80%.
- **H4:** the logged maxForce at most μ·Fz of the most loaded front wheel, about 4-6 kN with load transfer and downforce.
- **The unwelcome outcome, named:** "the larger cap overdrives at speed: from 120 km/h a δ up to 9° spins the car, and the guard
  parks it (yaw over 2.4 rad/s for 1.5 s); or the lane still drifts because the hub cannot pull 3.6° worth of force at pit speed."
- **The first thing I'll read:** every park and its reason, the yaw against the asked yaw, and the steer against its cap in the lane.

## 12. H3b scored: law v5b with hub v3 on the AI slot, L-S4

checked: the run's removed car copy carries law v5b (996e7c82ad5c85de) and hub v3 (bd6d347599dda609). The car is O's inp1p-ls4 (sha
list 932c830283f76ca7, my cross-read and GO). AC closed with the track byte-equal and acs.exe 0 (`d697-h3b.out`).
`node scorefollow.js …\p1\h3b\rec --car 1 --log …\h3b-csp.log` → `score_h3b.out` (dfa1481462fcfb27); rows from `dump0.js … 1 3`.

| row | read | verdict |
|---|---|---|
| **F1** | "leaves its box … from pit row 6 (0.0 m off it)" → "merged from the pit line at pit row 43"; max pit offset 4.31 m (H3: 6.89 m) | **GREEN** |
| **F2** | 3,574 frames; weight agreeing 407.8, opposing 1,499.2 | **RED** |
| **F3** | 3,589 mode-1 ground frames; \|offset\| median 18.56 m, p95 57.28 m; steer at its cap on 764 | **RED** |
| **F4** | no frame with neither pedal at a limit | NOT READ |
| **H4** | "hubsteer max \|F\| 22796 N" by writer 10 s, "25840 N" by 20 s | **RED** by the registered 4-6 kN |
| park | "stuck (off the line) at row 8142, 64.6 m off the line, 223 km/h" (24.17 s) | |

**What the lap did:**
- **The lane held.** In the pit exit the steer sat at the hub route's cap of −0.400 (δ 3.6°) from 14.69 s, and the pit offset stayed
  at −3.3 to −4.2 m. The cap from his wheel angles did what H3's column cap could not.
- **The same bump as H3.** At record 15.3-16.5 s the car left the ground (ground 2.72 m) and the speed fell 63.7 → 8.2 km/h. H3 took
  off there and came down into five collisions (§10). It is a place on the pit exit's merge, met twice now.
- **A slow recovery.** From 16.5 s, at 6-50 km/h, with the steer held at −0.400, the yaw ran +11 to +24°/s in the asked direction
  once the car straightened. But the heading had been knocked to −46°, and the offset grew −6 → −33 m by 20.4 s.
- **Then an overshoot at speed.** Past 120 km/h the cap rose to 1.0.
  - The steer went to +1.000 (δ 9°) at 132-200 km/h, the yaw ran −35 to −75°/s, and the offset swung through the line to +68 m.
  - The car was parked off the line at 223 km/h.
  - The v5 guard did not fire: no yaw over 2.4 rad/s held for 1.5 s. Not a spin.
- **F2 red is the overshoot,** by the rule's reading: the steer leads the heading through a swing.

**Against the registered outcomes (§11):**
- "The larger cap overdrives at speed … spins the car and the guard parks it": **not fired** as worded, since no spin and no guard
  park. But the 9° cap did drive the overshoot at speed.
- "Or the lane still drifts": **not fired.** The lane held at 4.3 m.
- **A third failure, named here after the run:** recovering from the pit-exit bump, the outer law's offset loop overshot about
  100 m peak to peak. The inner yaw loop had sat at its cap through the slow part, so the asked and delivered yaw parted, and the
  integral was clamped at the cap when the car crossed.

**H4 red, inferred:** the clamp holds each wheel to μ(Fz)·Fz with the wheel's **live** load. 25.8 kN means a load of about 14 kN, from
the landing after the bump or from downforce at 200 km/h; not separated here. The registered 4-6 kN assumed static loads.

**What it says, inferred:**
1. The hub route's lane cap works: F1 holds and the pit offset stays at 4.3 m.
2. The pit exit's bump on L-S4 is a confound for every lap that merges there. A start on the line past it, or a hold through it,
   would read the law without it.
3. **The outer law needs its asked yaw limited by what the inner loop can deliver at that speed, or a slower ω after a disturbance.**
   - With ω 0.8 the law asked a yaw the capped steer could not give at 6-50 km/h. It then carried a heading error of 50° or more into
     speed.
   - A cap on ψ_e's term, or ω scaled with how far the car is off its line, are the candidates. Neither is taken.

## 13. v5c and H3c registered before they run; H4 re-registered (the chair's 02:12:25Z order)

**Law v5c:** `C:\consonance-scratch\b-d697\follow\t180_inp_controller.lua`, sha256 **ad2df2ecf711ff20** (v5b kept as `.v5b.lua`,
996e7c82). Two changes to v5b; nothing else changes.
- **The ask limited to what the capped steer can deliver:**
  - r_d is clamped to min(1.2, max(r_deliver, 0.05)) rad/s, with r_deliver = v·tan(9° × cap(v)) / 3.43.
  - That is a front wheel at about 9° per unit steer on both routes (the hub's δ = −9°·s; his fronts at full column, steer-B §2)
    on his 3.43 m wheelbase.
  - In H3b the law asked more than the capped steer gave at 6-50 km/h and carried a 50° heading error into speed.
- **Conditional anti-windup:** the inner integral does not grow while the steer is at its cap in the direction it would push. It
  still unwinds the other way.

**Offline** (`followtest.lua` f4ee1ba7cab721c1 → `followtest_v5c.out` 3363d7501d0102e8): **26 passed, 0 failed.** New:
- **T17, H3b's state after the bump** (10 km/h, 15 m off, pointing 50° away, hub route and plant): v5c runs out to 42.3 m, overshoots
  the line by 0.9 m, and settles to a median of 0.07 m and p95 0.24 m after 20 s, with no park.
- **T17b, v5b on the same start, for the record:** out to 36.4 m, overshoot 1.1 m.
- **What offline cannot show, said plainly:**
  - The plant does not reproduce H3b's 100 m overshoot; v5b overshoots only 1.1 m there.
  - So v5c's benefit is **not shown offline**, only that it holds F3 and does not park. Its cost is a wider first excursion (42.3 against
    36.4 m), from asking less at low speed.
  - **Seeded faults** (`mut5c.js` 8de03eae44ce9c60 → `mut5c.out` 1eb1a8551671a4a0): **applied 2 / caught 0 / NOT APPLIED 0.** The
    deliver limit off and the anti-windup off both turn no row red.
  - **Both changes are uncovered offline,** and they are read only in AC.
- **Correction, before commit:** my first T17 read the overshoot as `maxOff`. The start offset is +15 m (side = cross(up, +x) = −z),
  so the overshoot past the line is −minOff. The first run's "FAIL … to 42.3 m" was my test's sign, not the law's.

**H4, re-registered on the live load:**
- The module clamps each wheel to μ(Fz)·Fz at every step, by construction (checked offline: H4c).
- The writer logs only maxForce, not the wheel load, and E's record carries load as ratios, not newtons (E's correction at 9d664697d).
- So in AC, **H4 is read as a magnitude with no fixed bar.** The bar "at most μ·Fz" is met by construction and is not readable from the
  record. The 4-6 kN bar of §11 assumed a static load; that was a registration miss, named.

**H3c, registered before it runs.** The car is H3b's (inp1p-ls4) with law v5c swapped in (hub v3 stays); O builds it.
- **E starts car 1 on the line, past the pit-exit bump: profile s 1260 on L-S4,** at rest, heading along the line (rows 1260 → 1261).
  - checked: `startrow.js` on the car's profile, rows 100-1500. s 1260 is the gentlest stretch: tightest radius within ±50 m is 182 m,
    grade 2.26 m per 100 m, no air row from 100 m behind to 400 m ahead, target 689 km/h.
  - His track has no straight there. Rows 1040-1090 are the next best (radius 95-135 m).
  - The car is more than 10 m from the pit line, so the law does not start a pit exit. F1 is not read in H3c.
- **Rows:**
  - F2 GREEN.
  - F3 under its bars (median < 3 m, p95 < 10 m) over the first lap or until parked.
  - F4 read.
  - H4 read as a magnitude.
- **The unwelcome outcome, named:** "without the bump the law still swings: at 150-600 km/h on his banked bends the offset grows past
  10 m with the steer at the 1.0 cap, or the guard parks a spin; or v5c's limited ask leaves the car wide in the bends (a standing
  offset over 3 m)."

## 14. H3c scored: law v5c with hub v3 on the AI slot, started on the line at s 1260 past the pit-exit bump

checked: the run's removed copy carries law v5c (ad2df2ecf711ff20) and hub v3 (bd6d347599dda609). The car is O's inp1q-ls4 (b47d9118…,
my GO). AC closed with the track byte-equal and acs.exe 0 (`d697-h3c.out`). The record's "moved" at 11.132 s and "move_check" at
11.633 s; the law restarted on the move, with the car released on the line.
`scorefollow.js …\p1\h3c\rec --car 1 --log …\h3c-csp.log` → `score_h3c.out` (89164d39b153c347); rows from `dump0.js … 1 2`.

| row | read | verdict |
|---|---|---|
| F1 | not registered for H3c (the scorer's "RED" reads the box start before the move) | — |
| **F2** | 2,157 frames; weight agreeing 89.4, opposing 278.1 | **RED** |
| **F3** | 2,514 mode-1 ground frames; \|offset\| median **3.14 m**, p95 **5.24 m** | **RED**, by 0.14 m on the median; p95 inside |
| **F4** | 83 frames, 0% within 10 km/h | **RED** by the rule; inferred an artefact: the car started at rest on a 689 km/h target and was accelerating throughout |
| H4 | "hubsteer max \|F\| 19156 N" | a magnitude (§13) |
| park | "stuck (spin or steer runaway) at row 7305, 18.2 m off the line, 187 km/h" (17.46 s) | after leaving the road |

**What the lap did:**
- **From rest on the line it followed** for 4.5 s: 0 → 238 km/h (11.21-15.66 s).
  - The offset was −0.0 → −5.3 m (13.23 s) → +5.0 m (15.05 s) → −2.4 m (15.66 s), with the steer smooth at −0.34 to +0.43, never at
    its cap.
  - The yaw was under 15°/s to 14 s, then −36 to +98°/s as the speed passed 120-215 km/h.
  - **This is the first stretch on his real physics, on the AI slot, where the law held the car within about 5 m of its line from a
    standing start.**
- **[CORRECTED in §16: wrong. The car left the ground at 15.45 s, row 1366, 214.9 km/h, 1.83 m off, ON the line at a crest; the 9.1 m
  and 245 km/h below were read in the air. On the ground the peaks were −5.2 and +5.0 m and did not grow. This bullet, the next one,
  "reached 9.1 m on the road" below, and inferred point 1 are withdrawn.]**
- **The swing grew with speed:** 5.3, then 5.0, then 9.1 m, with about 2.5 s between peaks, as the speed doubled.
- **Then off an edge:** at 15.86 s, 245 km/h and 9.1 m off, the record's `ground` reads 59.9 m. The car had left an elevated part of the
  track with a drop of about 60 m beside it. It tumbled (yaw 550-811°/s, ground 2-67 m) until the guard parked it.
- **The guard parked a fall, not a road spin.**

**Against §13's registered unwelcome outcome:**
- "The offset grows past 10 m": the offset reached 9.1 m on the road, then left it. Fired in substance.
- "With the steer at the 1.0 cap": **not fired.** The steer never passed 0.56 before the edge.
- "Or the guard parks a spin": fired, on a fall.
- "Or a standing offset over 3 m": **the median 3.14 m fired it narrowly.**

**What it says, inferred:**
1. **v5c on the hub route follows his line at low and middle speed.** The swing grows past about 150 km/h.
   - The hub's yaw per unit steer rises with speed (up to 98°/s at 215 km/h on a steer of −0.31), and the outer law's ω 0.8 with ζ 0.9
     was set on plants without that growth.
   - The candidates: ω (or the outer gains) falling with speed, or the inner loop's KP and KI scaled by 1/v. Not taken.
2. **F3's bars are too loose for his track.** 9 m off was off the road at that place (a 60 m drop). A bar tied to the road's width
   (the profile's own edges) would read that row correctly. The registered bars stand for this score.
3. **F4 needs a moving start, or the frames after the car first reaches its target.** A standing start on a 689 km/h target reads 0%
   whatever the law does.

## 15. v5d and H3d registered before they run; F3 tied to the road's width, for L (the chair's 02:23:26Z order)

**Law v5d:** `C:\consonance-scratch\b-d697\follow\t180_inp_controller.lua`, sha256 **6a8b592b28fe08e1** (kept as `.v5d.lua`; v5c as
`.v5c.lua`, ad2df2ecf711ff20). Hub steer unchanged: v3, bd6d347599dda609. One change to v5c, on the hub route only:
- **The gains fall with speed above 150 km/h:** factor g = min(1, (150 km/h) / v).
  - The inner loop: KP = 0.04·g, KI = 2.0·g. The hub's yaw per unit steer grows about as v (v·tan(9°·s)/L), so the loop's gain stays
    at what held in H3c under 150 km/h.
  - The outer law: ω = max(0.8·g, 0.4). At 300 km/h it is 0.4, which is also its floor.
  - The integral holds steer, not error, so a KI that changes with speed changes its rate, never its value.
- **Car 0 keeps v5c's gains.** Its yaw per unit column is flat with speed (1.8-2.7 rad/s at 90-200 km/h, steer-B §3). With 1/v on car 0
  too, followtest T8 went red: the median rose from 0.30 to 2.24 m, a correction made before commit.

**Offline** (`followtest.lua` e298ca5d3fb395b1 → `followtest_v5d.out` 822d6fd5e0ea1d49): **33 passed, 0 failed.**
- **New plant, the bike plant:** a 2D car on his brush tyres (hubtest2's: 850 kg, a = b = 1.715 m, μ 1.895 at 2,085 N, peak 9.5°, no
  aero), with the front wheel at −9°·steer through a lag τ. Its yaw mode loses damping as v grows, which the kinematic plants lack.
  Each run starts from rest on the line of a large circle and accelerates at about 1 g to a 300 or 450 km/h target.

| row | law, plant | worst \|offset\| <150 / 150-250 / >250 km/h | verdict |
|---|---|---|---|
| T18 | v5d, τ 0.3 s, to 300 | 0.11 / 0.39 / 0.68 m, no park | PASS |
| T18c | v5d, τ 0.3 s, to 450 | 0.04 / 0.15 / 0.91 m, no park | PASS |
| T18e | v5d, τ 0.1 s, to 450 | 0.04 / 0.13 / 0.92 m, no park | PASS |
| **T18b** | **v5c, τ 0.3 s, to 300** | **0.11 / 0.36 / 378 m, parked 24.2 s** | PASS (the check is that v5c fails: **H3c's shape offline**, holding below 250 and running away above) |
| T18f | v5c, τ 0.1 s, to 450 | 0.04 / 0.09 / 0.27 m | record: the low-lag plant does not separate the laws |
| T18g | τ 0.5 s, to 300: v5d, then v5c | v5d 252 m, parked 31.1 s; v5c 229 m, parked 15.1 s | record: **the margin. A lag near 0.5 s defeats v5d too** |
| T19 | the gains at 100, 150, 300, 600 km/h | as specified | PASS |

- **inferred:** the bike plant reproduces H3c only when the steer reaches the wheel through about 0.3 s. The steer-to-wheel lag on the
  AI slot in AC is not measured. H3c's swing had about 1.8 s between opposite peaks, between the outer loop's period (about 8 s) and
  the inner loop's; and its 98°/s at 215 km/h on a steer of −0.31 is about 2× the kinematic 49°/s. Both point to a lagged, lightly
  damped plant rather than the kinematic one.
- **What v5d costs, offline:**
  - T17 (after H3b's bump, hub route): the overshoot past the line was 0.9 m on v5c and is 5.9 m on v5d, still under its 10 m bar.
  - T16 (18 m off, hub route): median and p95 went from 0.08 / 0.25 m on v5c to 0.14 / 0.76 m.
  - The slower recovery at speed is the price of lower gains there.
- **Seeded faults** (`mut5d.js` f4b4929e176248bb → `mut5d.out` c0fda1b840d4e466): **applied 4 / caught 4 / NOT APPLIED 0.**
  - No speed factor: caught by T19, T18 and T18c.
  - ω not scaled: caught by T19, T18 and T18c.
  - KP and KI not scaled: caught by T19 and T18c.
  - Scaled on car 0 too: caught by T8.
  - Unlike v5c's two changes (0 of 2), v5d's change is covered by behaviour, not only by its table.

**H3d, registered before it runs.** The car is H3c's (inp1q-ls4) with law v5d swapped in (hub v3 stays); O builds it.
- **E starts car 1 at the same place as H3c: on the line at L-S4 profile s 1260,** at rest, heading along the line (rows 1260 → 1261).
- **Rows:**
  - F2 GREEN.
  - F3 under its bars (median < 3 m, p95 < 10 m) over the first lap or until parked.
  - **S1, the row v5d answers:** the worst |offset| at 150-250 km/h is at most 5 m (H3c: 9.1 m at 245 km/h), with no park before
    250 km/h.
  - F4 read; it is **not a verdict for a standing start** (§14.3), registered here before the run.
  - H4 read as a magnitude.
- **Falsifier of "the swing came from gains that did not fall with speed":** H3d's offset peaks still grow past 150 km/h as in H3c,
  reaching 9 m or more by 250 km/h. Then the cause is the lag or the road (T18g), not (only) the gains.
- **The unwelcome outcome, named:** "v5d's lower gains above 150 km/h leave his car wide: a standing offset over 3 m in the bends past
  150 km/h, with the steer growing toward its cap; or the swing still grows with speed as in H3c, because the lag in AC is near
  0.5 s, where v5d fails offline too."

**For L: F3 tied to the road's width (F3w), registered on paper.** E's or L's scorer builds it; nothing is built here.
- **Why:** H3c's 9.1 m was off the road at that place (a drop of about 60 m beside it), yet it sat inside F3's flat 10 m p95 bar.
- **The read:** for each mode-1 ground frame, the car's signed lateral distance d from the track's own AI spline (nearest point),
  against that point's left and right widths, wL and wR.
  - inferred: these are the per-point side distances in the extra section of the track's `ai/fast_lane.ai`. Check the format on L
    before scoring; if the file or the section is absent, F3w is NOT READ, not passed.
  - The margin is the car's half width, 1.0 m.
- **Bars:**
  - (a) no frame with d outside [−(wL − 1.0), wR − 1.0] m;
  - (b) the median of |offset from the profile line| / (the half width at that point) under 0.25;
  - (c) F3's own median < 3 m and p95 < 10 m stand beside it, as a second row.
- **The unwelcome outcome, named:** "F3w reads the profile's own line as off the road in places (the line laid outside the AI spline's
  sides), so bar (a) fires on a car exactly on its line". Then read d from the profile line's own distance to the edges, and record
  the place.
- **Falsifier:** a lap that F3 passes while the car visibly leaves the road (as H3c at 15.86 s) and F3w also passes.

## 16. H3d scored: law v5d with hub v3 on the AI slot, from s 1260 as H3c; and a correction to §14

checked: E's line (board, H3d): one run, gates SAME. The car is inp1r-ls4 (44d330dde1df7cdf, 121/121 equal; my cross-read and GO).
The move matched H3c's start (dist 0.539 m, heading error 1.490°; H3c 0.546, 1.496).
- `scorefollow.js …\p1\h3d\rec --car 1 --log …\h3d-csp.log` → `score_h3d.out` (64a84f3df3431a4d). The CSP log's sha256 is
  1e20bdfa0eefd52b.
- The first stretch alone (registered: "over the first lap or until parked"): `seg.js` (1987aee76abe070a) → `seg_h3d.out`
  (00c40aad2ef66e3d). The same script on H3c's record → `seg_h3c.out` (352b438798b79645).
- **"Takeoff" is E's rule:** the first frame above 50 km/h with all four lk columns 0. The lk columns read 0 at rest too, so my first
  run of the script took 11.50 s for the takeoff; it was fixed before any figure here.

| row | H3d, the ground before takeoff | H3c, the same read | verdict (H3d) |
|---|---|---|---|
| takeoff | 15.79 s, row 1365, 214.2 km/h, **1.80 m off**, steer −0.30 | 15.45 s, row 1366, 214.9 km/h, **1.83 m off** | — |
| F2 | 2,026 frames; agreeing 90.1, opposing 249.9 | 83.8 / 228.4 | RED, as H3c |
| F3 | 2,341 frames; median **3.30 m**, p95 5.25 m, max 5.30 m | 3.26 / 5.24 / 5.30 m | **RED** by 0.30 m on the median; p95 inside |
| **S1** | worst \|offset\| at 150-250 km/h **5.26 m** (378 frames); no park on the ground; top ground speed 213.9 km/h | 5.06 m | **RED** by 0.26 m. It **cannot tell v5d from v5c** (below). |
| F4 | not a verdict from a standing start (§15) | — | — |
| H4 | "hubsteer max \|F\|" 25,840 N (H3c 19,156) | — | a magnitude |
| whole record | F1 RED by the log (the box exit gives up at E's move, as in H3c); F3 over every mode-1 frame, both starts: median 4.79 m, p95 31.73 m | — | read only |

**What the lap says:**
1. **On the ground, H3d and H3c are the same lap.** The offset peaks match within 0.2 m at the same speeds: −5.2 m at 88 km/h, then
   +5.2 m at 163 km/h (H3c +5.0 at 164). F3 differs by 0.04 m on the median.
   - v5d changes nothing below 150 km/h, and the car was above 150 km/h for only about 0.8 s (144 km/h at 14.99 s; takeoff at
     15.79 s).
   - So H3d does not read v5d. S1's 5.26 m is the tail of the weave that began below 150 km/h.
2. **Both laps leave the ground at the same crest, ON the line:** rows 1365-1366, at 214-215 km/h, 1.8 m off. This is E's reading
   (board, H3d), and the record agrees.
   - In the air they drift to 10-25 m, over a drop of about 60 m (ground 61-68 m), and the guard parks them after landing.
   - inferred (E): at row 1370 the profile asks about 720 km/h (floor 0, ceiling 970). The crest is a jump laid for far more speed than
     a car accelerating from rest 105 m before it (row 1260) can carry. At 215 km/h his car falls short.
3. **The second start (not registered, read only; `second_h3d.out` fc688dce0ddaa9b0).**
   - At 22.97 s car 1 was back in its pit box, and the law started a pit exit. E has not read what put it there.
   - On the pit line it drifted to −10.3 m at 60 km/h with the steer at −0.27 to −0.40. That is the hub cap's 0.4 under 90 km/h,
     the lane starvation of 7c and 7d.
   - The exit logged "merged" at pit row 43 about 14 m off. Then the follower's row jumped (10514 → 6 → 6523) and ran **down** through
     rows 6523 → 6410, with the steer at +1.0 and the offset swinging −34 to +33 m. It parked at 33.83 s, "going backwards".
   - **[CORRECTED in §17: the merge's hint was not the cause. The locate after the merge found the right part, row 10514. The jump
     came 1.8 s later, from the full search taken 40.0 m off row 15.]** inferred: after the merge the law locates with no hint
     (`st.hint = nil`) and found a part of the line far along the lap, so it drove that part backwards. A locate fault for L, not a
     gain fault.

**Against §15's registered outcomes:**
- **The falsifier**, "H3d's offset peaks still grow past 150 km/h as in H3c, reaching 9 m or more by 250 km/h": **not fired, and not
  readable.** On the ground the peaks did not grow in either lap (point 1), and the car reached 214 km/h, not 250.
- **The unwelcome outcome**, "a standing offset over 3 m in the bends past 150 km/h, with the steer growing toward its cap": the median
  3.30 m fired it narrowly, but from the weave below 150 km/h, as in H3c. The steer reached 0.50 of its 1.0 cap. "Or the swing still
  grows with speed as in H3c": that swing was my misread (the correction below).

**Correction to §14 (my H3c score), stated plainly.** §14 said:
- "The swing grew with speed: 5.3, then 5.0, then 9.1 m";
- "at 15.86 s, 245 km/h and 9.1 m off, … the car had left an elevated part of the track";
- and inferred point 1, "the swing grows past about 150 km/h".

All three are wrong. In H3c the car left the ground at 15.45 s, row 1366, 214.9 km/h and 1.83 m off: on the line, at a crest. The
9.1 m and the 245 km/h were read after the takeoff, with the car in the air. On the ground the weave's peaks were −5.2 and +5.0 m and
did not grow.
- The scorer's F3 counts frames with the ground column under 0.5 m; it does not read takeoff. I read the swing from the offset alone.
- **v5d was built on this misread.** The chair's order ("past about 150 km/h the swing grew") came from my §14.
- v5d's offline case (§15: on a plant with a 0.3 s lag, v5c runs away above 250 km/h) still stands as an offline result. It has **no
  support from AC.** The two laps on his car never stayed on the ground above 215 km/h for long.
- Since v5d equals v5c below 150 km/h, it costs nothing at the speeds read so far; T17 shows its slower recovery offline above them.

**What it says, inferred:**
- The lever in AC is not the gains. It is:
  1. the weave from rest, ±5 m below 150 km/h: the outer law's ω 0.8 at low speed, or the line's curvature term around s 1260-1330;
  2. the crest at rows 1365-1370, which launches his car into the drop at the speed a standing start can reach there;
  3. the locate after a merge (point 3). [CORRECTED in §17: the locate's full search, taken far off the line; fixed offline in v5e.]
- A start that tests speed must begin past the crest, or with the profile's speed.

## 17. The locate fix (v5e), offline only; and a correction to §16 point 3 (the chair's 02:42:05Z order)

The order: "Fix the locate hint after the merge, TEST-FIRST. Commit it. No run tonight." TIER: check it. No AC was run.

**The cause was not the merge's hint.** I checked it on his car's own profile and pit line before writing the test.
- `dumppos.js` (1f8d202823be447c) wrote H3d's second start, car 1 from 26.0 to 29.6 s, to `pos_h3d2.tsv` (4639fa6a48dad2a6; it
  holds coordinates, so it stays on D). `locprobe.lua` (1859d293de4d71cf) ran under LuaJIT on O's inp1r-ls4 `data/` with the car's
  `t180_profile.lua` (9f62ade547afb38d) → `locprobe.out` (de0afd6c30edf038). It prints rows and distances only.
- checked (locprobe.out): the profile has 10,534 rows and is closed; the pit line has 62. Pit row 43, the merge, lies on profile row
  10515 at 0.7 m. After the merge, the locate with no hint gave 10514 (logged at 26.9 s): **the right part of the lap.**
- checked (locprobe.out): the locate reproduces every logged row from the record. Then, at 28.72 s, the car was **40.0 m off its window
  around row 15** (it had drifted from 14 m off at the merge). That is over `Profile.FULL_SEARCH_M` (40), so `Profile.locate`
  searched the whole lap and took **row 6527 at 34.4 m**, a far part of the lap that passes nearer than the car's own. The law then
  followed that part backwards (6523 → 6410) and parked "going backwards".
- So §16's point 3 ("after the merge the law locates with no hint and found a part of the line far along the lap") is wrong. The
  chair's order repeated it. **The fault is the full-search fallback, taken by a car far off its own part, 1.8 s after the merge.**
  I fixed that fault, not the merge's hint, which was harmless here.

**The fix, v5e** (`follow/t180_inp_controller.lua`, sha256 **51e718f63f76254b**, copy `.v5e.lua`; v5d is 6a8b592b28fe08e1).
- In `place()` only; the shared `t180_profile.lua` is not touched. When the locate has a hint and its answer lies more than the window
  (BACK_ROWS + AHEAD_ROWS = 35 rows) from it, the answer came from the full search.
- The law takes that far answer only when the car is on it: within the new `RELOCATE_M` (10 m) and not moving against its direction.
  Otherwise it keeps the window's answer: it re-runs `Profile.locate` with `FULL_SEARCH_M` raised for that one call and restored after.
  It logs "kept its place at row … ; a far part of the lap at row … was not taken" once for each spell.
- A car that stays far off its own part is then parked by the stuck guard's "off the line" (over 30 m for 2 s), not driven along
  another part. inferred, not run: on H3d's second start v5e would have kept row 15 at 28.72 s (34.4 m is over 10 m, and the car was
  moving against row 6527) and parked "off the line" about 2 s later.
- The merge itself is unchanged (`st.hint = nil`). Its full search is the first locate after the pit exit and lands where the car is;
  the guard above applies only to a locate that has a hint.

**Test first** (`follow/followtest.lua`, e1ea53c99fedd1d5). It uses a hairpin fixture built in the test: straight A along +x at z 0, and
straight B back along −x at z 70. The car drives 1 s on A at x 200, the hint settles on row 200, and then the car is put at:

| row | the car put at | wants | v5d (`followtest_t20red.out`, cdf6ba1340c80614) | v5e (`followtest_v5e.out`, 529f6e1f2694149f) |
|---|---|---|---|---|
| T20 | 41 m off A (29 m from B), against B, 129 km/h: H3d's shape | stays on A | **FAIL**, row 1109 (on B) | PASS, row 200 |
| T20b | on B, moving along it | moves to B | PASS, 1109 | PASS, 1109 |
| T20c | on B, at rest | moves to B | PASS, 1109 | PASS, 1109 |
| T20d | 3 m from B, against it | stays on A | **FAIL**, 1109 | PASS, 200 |
| T20e | 25 m from B, along it | stays on A | **FAIL**, 1109 | PASS, 200 |

- checked: v5d 35 passed, 3 failed; v5e **38 passed, 0 failed**. Rows T1-T19 in `followtest_v5e.out` are byte-equal to
  `followtest_v5d.out` except T6, whose error text quotes a line number one higher (the new constant).
- My first T20 put the car 40 m off A. It passed on v5d: at exactly 40 m the full search does not run (it needs over 40 m; H3d's
  window answer was 40.0 m, just over). I moved it to 41 m before any fix; the red run above is that one.
- Tier "check it": `mut5d.js` was not run. Its four anchors each still appear exactly once in v5e (checked with a count in node).
  T20d covers the direction condition alone, and T20e the distance condition alone.

**What L carries from this** (folded into the L handoff):
- v5e is in b-d697's release (the manifest below). **O's built car inp1r-ls4 still carries v5d**, and no car with v5e has been built
  or run.
- The drift that put the car 40 m off is unchanged. The pit exit ran at the hub's 0.4 cap and drifted to −10.3 m at 60 km/h, then
  14 → 40 m off after the merge. That is the lane starvation of 7c and 7d (§16 point 3).

**The crest, read for L's first item** (`crestprobe.lua` 79b16481fa8a6c1c → `crestprobe.out` edf5ceb59b934de6, on the same profile):
- checked: rows 1355-1380 are **not air rows** (air 0 on every one; the lap has 512 air rows of 10,534). The profile asks 715.8-722.3
  km/h there with floor 0. `Profile.lipAhead` from row 1260 finds no lip within 200 m.
- checked: the line's rise per row falls from +0.21 m (row 1355) to −0.15 m (row 1380).
- inferred: that is a crest of about 70 m vertical radius (0.36 of grade change over 25 m). The follower's flight code
  (`inFlight`, from `profile.air`) and D693's lip work (`lipAhead`) both read air rows, so neither knows this crest. The car met it
  as ground and left it as a jump.

The release, re-staged: `C:\consonance-scratch\b-d697-release\`, 249 files listed, 2.5 MB. MANIFEST.txt sha256 **e8e52b1cfde9174e**
(it was 298f8df8de159238).
- The 8 files added: `follow/crestprobe.lua`, `crestprobe.out`, `dumppos.js`, `followtest_t20red.out`, `followtest_v5e.out`,
  `locprobe.lua`, `locprobe.out`, `t180_inp_controller.v5e.lua`.
- The 3 changed: `README.md`, `follow/followtest.lua`, `follow/t180_inp_controller.lua`.
- checked: `sha256sum -c MANIFEST.txt` → all OK; keycheck on the added and changed files → HITS outside the key: 0.
