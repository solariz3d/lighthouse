# R. Can Assetto's physics be rebuilt outside the game, as Rocket League's was? (L, 31 December)

**Yes, for this car. Sure of the push of the tyres (tested tonight); fairly sure of the rest (about 3 in 4); not yet sure of how the nose turns.** He was right: we had not tried hard enough. The game itself I found no way to speed up.
**The new fact (checked, `R/fit2.py`):** the textbook brush tyre, fed only with the author's own files and nothing fitted, gives the game's sideways push on five drives, 1,918 moments. Size of the push against the game: **Sakura 0.99, Centrifuge 0.99, Thunderhead 1.01**; with the nose 15 degrees and more out 0.99, 1.01, 1.00. Single moments miss by 5.6 to 7.1 m/s2 where the push is 45 to 52.
**And the game hands us its tyre's own answer, wheel by wheel (section 3). So the rest can be measured, not guessed.**

## 1. Rocket League
- **Seer** (thesis, full text searched, checked: nevillewalo.ch/assets/docs/MA_Neville_Walo_Seer_RLRL.pdf): one net with a memory (LSTM 512, 2,015,127 numbers), 30 copies of the REAL game run faster than life through a plug-in, a month and a half, about 20 years of play. Came out Platinum I, top half of players. That is about 160 times real time (my sum). Later Seers are said to be far better (search summary).
- **Necto, Nexto:** "several games playing at super speeds" (their page, github.com/Rolv-Arild/Necto). A transformer kind of net (Seer thesis). Nexto about Grand Champion 1. Years, hardware, size: **not found** from the makers; the press says other things.
- **So before RocketSim the real game WAS sped up.** We lack that door. They then rebuilt it anyway.
- **RocketSim** (its README, checked): "not a perfectly accurate replication", errors add up, good "with consistent feedback". 20 minutes of game a second on one thread. No code of the game in it; the arena's shape is dumped from the game. **How it was checked against the game, and how the numbers were got: not found.**
- **The nearest case to ours** (arxiv.org/abs/2205.05061, through a page reader): a rebuild in Unity, numbers tuned by doing the same manoeuvres in both. A goalkeeper crossed over at nearly 100 %, a striker at 75 %; leave out any ONE of the matched pieces and the striker broke down. So a rebuild need not be perfect, but may not miss a piece.

## 2. This car, piece by piece (`e_d418_throw08/data`)
**Ours to run as it is (the author's Lua, readable):** turbine and override with heat, steering of the four wheels, jacks, downforce (`script.lua`:475-525, 150 N for each m/s, fading with height), own drivetrain and turboshaft code. His licence allows it: use and change, credited, not sold, under the same licence (CC BY-NC-SA 4.0, github.com/ohyeah2389/Assetto-T-180, LICENSE.txt; so a simulator with his code in it carries that licence). Our trial already runs his turbine and steering outside the game; swarm page 4 found his steering exact to 0.01 to 0.14 degree.
**Rebuildable from the numbers:** mass and turning weights (`car.ini`:14-15), wings, engine, gears, brakes, tyre, springs. The body solver is ODE, open source: CSP's page on COSMIC says so (cup.acstuff.club/docs/csp/cars/cosmic-suspension) and gives its softness figures (0.9 and 0.3).
**Inside the closed game:** the exact tyre sum, its heat, the step order, the differentials, the contact of a rolling wheel with the mesh, body against road.
**Known of the game:** physics 333 times a second (CSP's Lua reference, `ac_apps/lib.lua`:15009). The maker's tyre formula is not published: I found only what each key means.

### tyres.ini against the textbook. "Pinned" = one meaning, one form
| number | what it is | state |
|---|---|---|
| DY_CURVE, DX_CURVE | grip by load, sideways and along | pinned, tables |
| FRICTION_LIMIT_ANGLE 9.5 | slip where it pushes most ("slip angle peak", the maker's comment, `sdk/dev/v1.5_tyres_ac`) | pinned |
| FLEX_GAIN 0.12, FZ0 3000 | that slip grows with load: 9.5 x (1 + 0.12 (load/3000 - 1)) | **pinned by our drives:** left out, the push is 1.4 to 1.5 times too big |
| the rise to the peak | brush: 1-(1-x)^3; or 1-(1-x)^2 | **brush:** the other needs a scale of 1.15 to 1.31 and misses more, 11.3 for 8.5 past 20 degrees |
| the road's 0.82 | on grip alone, or on the peak slip too | **both, as a brush says:** 0.89 of the push or 1.01 |
| SPEED_SENSITIVITY 0.002 | grip / (1 + 0.002 x slide speed) | worth 2 to 3 %; other forms open |
| COMBINED_FACTOR 2.2 | slip along and across together: circle (2) or squarer | open: our drives cannot tell 2 from 2.2 |
| FALLOFF_LEVEL 0.7, SPEED 2 | what is left past the peak, and how soon | level pinned; **form open** (1/(1+..), exp, bell) |
| RELAXATION_LENGTH 0.1 m | slip builds over 0.1 m rolled: 1 ms at 100 m/s | pinned; matters at a crawl only |
| CAMBER_GAIN, DCAMBER_LUT | lean as extra slip; grip by lean | pinned; sign and sum to check |
| RATE 270000, DAMP 700, RADIUS_ANGULAR_K | tyre as spring and damper; radius grows with turning | pinned |
| PRESSURE_*, thermal | grip loss off 37 psi; 0.98 to 1.0 from 40 to 180 degrees | heat flow form open, effect small |
| BRAKE_DX_MOD 0.06, CX_MULT 1, ROLLING_* | more grip on the brake; stiffness along; drag | meaning known, exact place open |
| DROPOFF_FACTOR_0, _1 | **no page I found explains it** | open |
**The thrown nose is easier than we thought:** the author turns all four wheels, so with the nose 20 to 30 out the wheels slip only 6.8 degrees in the middle, 10.2 nine times in ten. Of 7,672 wheel moments **50 were past the peak.** So past-peak form hardly shows there, and **our records cannot decide it**; it rules the spin.
**suspensions.ini:** each corner is a turning body of 10 kg on a hinge, a hub of 20 kg on a second hinge, one spring-damper of 80,000 N/m, stops, anti-roll 10,000. Textbook parts, all numbers given; how the steering rod bends is the open one. Page 2's "hop" of 0.28 s that no model foretells: body on these springs should beat at 0.32 s up and down, 0.21 s nose up and down (my sum, inferred). It looks like plain springs.
**Not right yet:** turning of the nose. The same sum says 12 to 13 rad/s2 too much at 8 to 25 degrees out. That is only some 6 % between front and rear, or under a degree of wheel; our log has the wheels as told, not as the springs hold them.
**Differs from the record:** `build/WITNESS.md` finds the game holds 1.02 to 1.35 of the car file on the gas. I took the push along the car's own side, so no thrust is in it; that may be why. One of the two should be run again before anyone builds on it.

## 3. The game tells its own tyre: so it is
- `fx`, `fy`, `mz`, `ndSlip`, load, slips, spring travel and speed stand in the game's reference (`ac_car_cphys/lib.lua`:10108-10138). **The author's own script reads `fx` and `fy` in the running game** (`script.lua`:195-207), so they exist for this car (checked by reading). No record of ours has them; that they add up is to be checked first.
**ONE recording drive, a car on a string, no driver:** a flat wide road, our copy of the car. Its script holds it with `ac.addForce` and `ac.addTorque` at a chosen speed and nose, and presses it down at will.
- **Log each step, in blocks, not log lines (the patch drops those after 1,000, `t180_real.lua`:155), four wheels:** fx, fy, mz, ndSlip, slipRatio, slipAngle, load, dx, dy, depth, angularSpeed, suspensionTravel, damperSpeed, surfaceGrip, the wheel's own direction, lean, contact point, heat, pressure. **Car:** place, directions, speed, turning, every push and press put in, rpm, boost, thrust.
- **Do:** (1) stand, then press 0 to 12 g and let go: springs, dampers, stops. (2) Straight at 30, 60, 100, 150 m/s, wheels turned slowly 0 to 40 degrees, at four weights: rise, peak, **past the peak**. (3) The same with brake and gas: along and across together. (4) Held nose out 0 to 90 degrees: the spin. (5) Drop from 0.2, 0.5, 1 m, flat and one wheel first: contact. (6) Let go of the string at 20, 30, 45, 60 degrees with set presses: **the exam, never used for the fit.**
- About 10 minutes; 80,000 wheel moments a minute. **First check:** the four pushes plus thrust and downforce must equal mass times what the car did. If not, stop.

## 4. What we had
A sketch, not a rebuild. `lap_trial.lua` says itself (:1-12): fitted tyres, a rule for the brake, flights skipped, no jacks; plus a pull home that no tyre has. The car file is a fair table of what was seen: it follows real laps (page 2), weak on light wheels, on the brake with the nose out, over 33 degrees.
**The proof:** same presses in, same start, no help, on drives never fitted.
| after | car file today (page 2, middle) | a rebuild must |
|---|---|---|
| 1 s | nose 1.0 deg, 1.3 m | 1 deg, 0.5 m, thrown ones too |
| 3 s | 1.0 deg, 14 m | 3 deg, 3 m |
| 10 s | not known | no worse than the game against itself |
**First let the game repeat itself twice:** the same files did not drive the same (librarian's note, 03:59). That spread is the floor. My bars are chosen, not measured.

## 5. The other door: the real game quicker or fuller
- **Quicker: no switch found.** Searched whole this time: 180 files, `lua-sdk` and `config`, 855 hits (`R/hits.txt`). Time scales there are for weather, replay and film. Others say the same: "runs only in real-time" (arxiv.org/abs/2407.16680), and they ran copies on different machines.
- **Without a picture, or on the server: nothing found.** But Los Setto runs the game hidden behind another game and drives on (github.com/Hebe007/LosSetto): out of sight works, still at life's speed.
- **Several copies on one machine: not known.** I found no lock and no report. They would share one set of files in Documents. Not tried.
- **Several cars in one session: yes, two were run (December).** Page 7 plans 4, then 10. Good for teaching data and exams, not for years of practice.
- **Somebody has already done it all: rustyAC** (github.com/thesupersupersigma/rustyAC): claims bit-exact physics. **It is not a clean rebuild: by its own words it is ported from the game's own program.** Not said to be leaked, but it is the maker's code translated. I read its front and licence pages only, no code and none of its physics notes, and used nothing. It would not run this car anyway: no CSP scripts, CSP physics "not exact yet". Whether we ever touch it is the player's word. We do not need it.

## 6. Cost
1. Recording drive and its first check. 2. Tyre and springs fitted to it. 3. Body, four corners, road from the mesh. 4. The author's Lua carried over and checked beside itself. 5. Jacks, flight, landing. 6. The exam.
**One night can show 1, 2 and the exam on flat ground.** Bumps, landings and jacks come after. Walls and other cars: leave out.
- **Speed, measured (`R/bench.rs`):** a bare four-wheel car with brush tyres, 81 ns a step: 37,000 times real time on one core, 143,000 on four. No road, no turbine, no author's code in it, and it is only a cost test. With all of it I expect 10 to 30 times slower: 1,000 to 3,000 a core (inferred).
- **Then the network is the brake, not the car.** Page 5 reckons 60,000 to 150,000 decisions a second: at 48 a second that is **50 to 130 days of driving an hour**. Seer's 20 years would be 2 to 6 days on this laptop. One track should need far less (inferred).
- **RTX 5070 Ti (laptop, 12 GB):** nothing here can run on it yet (no PyTorch, no CUDA tools), so no figure. Rocket League people moved their rebuild onto the card and claim 4.4 million steps a second (github.com/BLMChoosen/GigaLearn-CUDA, their word). Start on the processor.

**What I would do:** go on with the car file tonight, make the recording drive the next opening of the game, build the rebuild beside it, and change over when it wins the exam. Practise with grip, lateness and bumps drawn anew each time all the same.

## What would show me wrong
- `fx`, `fy` do not add up to what the car did. - The tyre past its peak follows no simple curve. - The nose still turns wrong when the wheels' true direction is logged. - The game does not repeat itself within a few metres in 3 s: then no rebuild can be proven that far.
**Weak:** my tyre test is moment by moment, the car's real weight, slip and wheels put in, not a rolled drive. Only 11 moments past 30 degrees. Heat, pressure and lean left out. The same five drives chose the brush form and the road's 0.82; the sizes came out by themselves.
**Not found:** Necto's and Nexto's hours, RocketSim's checking, what DROPOFF_FACTOR does. overtake.gg refused me. A leaked training library for Rocket League bots (GigaLearnCPP-Leak) turned up; front page seen, left alone.
**Again:** in `R/`: `node dump.js`, `python fit.py`, `python fit2.py`, `bench.exe`.
