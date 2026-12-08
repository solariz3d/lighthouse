# D706 C: why car21's full-gas slides shed speed, and its grip beyond his; one change, spec'd with the measurement against lap A (offline, 2026-12-08, D)

stopped at: the grip read (the 01:11:02Z order). `grip21.js` was written and its first run had refused on car21's lap count. There was no merge, commit, push or AC run. The 01:15:48Z order adds to that work, so both answers are in one read, here.

The chair's 01:11:02Z and 01:15:48Z orders (librarian/2026-12-06.md "19:1x"; P §37, 0f0e8fd85).
- TIER: check it.
- No AC was run, nothing was built, no agent was used, and nothing was written to his folders. G: was not opened.
- Inputs, read in place:
  - car21's record from E's p1 (laps 2 and 3: 101,385 mode-1 frames; lap 2 is 101.014 s);
  - car21's built car (`run21`, `script_opponent.lua` sha256 a5ba902b6b069ba2);
  - his lap A (88.534 s) from the replay P §37 scored. It is matched to car21's rows within 6 m (5,814 frames).
- **No value of his car is printed here:** no peak force or angle, fall-off level, share of his peak, mass or ρ, and no wheel angle to the travel in degrees.
  - Everything below is measured acceleration, speed, rows, counts and shares.
  - x is a ratio (a wheel's slip over his peak angle).
  - The fitted aero term and the force terms in newtons stay in scratch.

## 0. Answer

**WHY: both, as one mechanism.**
- car21's wheels are turned further from the travel than the lateral needs. Past his peak, car21's law holds the force at the cap, so the extra angle costs no grip. It tilts the side force back against the travel, and that is the drag.
- The cars are equal on a straight. The more lateral, the more car21 loses (§2):
  - at 300-400 km/h, car21's along-travel falls 0.30 m/s² per m/s² of in-plane lateral; his falls 0.17;
  - so car21's drag per unit of lateral is about 1.7× his.
- On P's rank-1 frames, the largest pull against the travel is a turned axle's side force on all but 8 of 13,178 frames. Drive lost to the turn is never the main term.
- The read cannot say which axle carries it.
  - The two mixed sign pairings fit the force balance equally (rms 8.23 and 8.25 m/s²; §1).
  - One gives the rear drift loop 62% of frames and the column 38%. The other gives 45% and 55%.
  - "The rear drift loop's drag" is therefore half the answer. The other half is the front.

**Past-peak grip is the edge, and it is also where the drag lives.**
- Past his peak on rank-1 frames: one axle on 40-52%, the other on 24-47%, depending on the pairing. x reaches p90 3.6-3.8.
- Held at the least slip the lateral needs (§5), car21's rank-1 along-travel median rises from 5.56 to 8.53 m/s². His is 9.02.
- His fall-off alone (C, V1) cuts the grip but not the drag: the drag per unit of lateral stays within 10% on 56% of the frames it cuts.
- So the change has to keep the wheel at his peak, not only lower the force past it.

**The change: every wheel kept at his peak slip against its own velocity, with his fall-off past it, on car21's linear law and cap (V3).** It is §6's one change for car21b.
- Open loop, its effect against lap A:
  - rank-1 frames at or above his along-travel rise from 32% to 53-55%;
  - A cells within 1 m/s² of his or over rise from 3 of 15 to 11-13 of 15;
  - edge bins still over 1.1× his fall from 43 to 24-25.
- It is the best of the five variants under both pairings (§4).
- Its cost: the lateral falls 5% or more on 42-51% of rank-1 frames at the same speed. Where that happens the car must come in slower or run wide. That is the edge being taken away, and it is also the risk (§7).

**The measurement against lap A is §8.**
- `slide21.js` is run on car21b's record.
- Slide speed: on P's rank-1 rows, car21b's median speed is not below his lap A's by more than 5 km/h (as built −76 km/h; 223 of 223 bins below).
- Grip: car21b's in-plane lateral p90 is over 1.1× his in at most 18 of the 703 edge bins (as built 43), and in no bin where car21b is also faster than him by 5+ km/h.

## 1. Corrections, first

**P §24.5's sign fit.**
- P fitted the command signs on the median x over car21's grip frames, and found the fit weak (0.42 against 0.57).
- On the force balance it is not weak, but P's pairing is the wrong one.
  - The force balance compares the modelled lateral the wheels make (÷ car.ini's mass) with the measured in-plane lateral, binned at 20 m/s².
  - −1/−1 (x-minimum 0.43) cancels the two axles' lateral: rms 41.68 m/s².
  - 1/1 is 42.31.
  - The two mixed pairings are 8.25 (1/−1) and 8.23 (−1/1).
- Every x P §25-§37 read under −1/−1 for car21 should be read again under a mixed pairing.
  - **Not checked here:** whether that changes any of P's verdicts.

**My own first read (`grip21.js`, in scratch, sha256 cfaf82e788657ce9).**
- It used −1/−1, and the horizontal lateral, which on TH's banks counts part of the normal force as lateral.
- Its two results are withdrawn:
  - "held either axle 42% of ground time";
  - "lateral beyond his in 66 bins".
- Everything below is the in-plane lateral, |(a + g ŷ)·L| with L across the travel in the road's plane (U from car21's up file, ±5 rows).

## 2. Measured, both cars (A)

The table compares along-travel acceleration + g × climb on full gas, on the ground, with no brake. Each cell is a mean in m/s²: car21 against his.

| km/h \ in-plane lateral m/s² | 0-20 | 20-40 | 40-60 | 60-80 | 80-100 | 100-120 |
|---|---|---|---|---|---|---|
| 200-300 | | | 8.6 / 18.6 | 2.1 / 13.4 | −6.1 / 11.8 | −22.1 / 7.1 |
| 300-400 | 19.4 / 20.0 | 12.8 / 18.9 | 9.0 / 12.7 | −1.0 / 10.2 | −9.3 / 7.6 | −6.6 / 4.3 |
| 400-500 | 16.0 / 16.6 | 15.7 / 14.3 | 7.9 / 10.9 | 2.4 / 5.7 | −9.4 / 5.5 | |

- On a straight (0-20) the two are within 0.7 m/s².
- car21 is under his by more than 1 m/s² in 12 of 15 cells.
- The slope of along-travel on in-plane lateral, car21 against his:
  - 200-300 km/h: −0.33 against −0.20;
  - 300-400 km/h: −0.30 against −0.17;
  - 400-500 km/h: −0.28 against −0.17.

## 3. Rank 1 (P §37): both cars sliding 15°+ on full gas, on the ground

- The set is 13,178 car21 frames, 12.79 s a lap.
- Medians, car21 against his at the same rows:
  - along-travel: 5.56 against 9.02 m/s²;
  - in-plane lateral: 64.6 against 97.1 m/s²;
  - speed: 313.2 against 391.2 km/h.
- **The model** reproduces car21's measured along-travel:
  - on full-gas grip frames, binned by speed: mean error 1.28 m/s², largest 2.05;
  - on rank-1 frames, binned by lateral: mean error 2.88-3.33 m/s², largest 3.89.
  - The model is car21's own law (`script_opponent.lua` Wheel:update and updateSteer), its cap, the mass, and one fitted aero term.
- **What pulls against the travel:** a turned axle's side force on all but 8-29 frames. Which axle depends on the pairing (§0).
- **His fall-off alone, open loop:**
  - it cuts a force on 5,086-5,206 frames (39-40%);
  - of those, the lateral falls 5%+ on 4,327;
  - the drag per unit of lateral stays within 10% on 56% of them.

## 4. The variants, open loop, anchored to the measured (E; both pairings)

Each variant's modelled change is divided by the mass and added to the measured along-travel. The lateral is the measured value × the modelled ratio.

| variant | rank-1 at or above his along | rank-1 lateral falls 5%+ | A cells within 1 m/s² of his or over | edge bins still over 1.1× his |
|---|---|---|---|---|
| as built (held at the cap past the peak) | 32% | 0% | 3 of 15 | 43 of 43 |
| V1 his fall-off past the peak | 42-43% | 33% | 5 of 15 | 24-26 |
| V2 the rear kept at his peak slip, fall-off past it | 50-51% | 34-40% | 9-10 of 15 | 26 |
| **V3 every wheel kept at his peak slip, fall-off past it** | **53-55%** | **42-51%** | **11-13 of 15** | **24-25** |
| V4 his tyre's shape in x × the cap, the linear law gone | 27-30% | 16-19% | 1 of 15 | 27-28 |
| V5 V4 with every wheel kept at his peak slip | 36-38% | 11% | 3-4 of 15 | 43 |

- V2 (the rear only) is not specified, because the read cannot name the axle (§0).
- V4 and V5 (his full shape) make more lateral than car21 does now: the lateral ratio is ×1.5 on rank-1 frames. That is beyond him, which is the opposite of what the order wants.

## 5. The line held (F): the quasi-static answer

For each frame and axle, F finds the least slip that makes the lateral the axle carries now. The along-travel then follows from that slip.

| law, line held | rank-1 at or above his along | rank-1 frames it cannot hold | A cells below his by 1.5+ / within 1.5 / over by 1.5+ |
|---|---|---|---|
| as built, measured (its own slips) | 32% | 0% | 12 / 3 / 0 |
| as built, the least slip | 44% | 2% | 7 / 5 / 3 |
| the linear law + his fall-off | 47% | 32-35% | 4 / 8 / 3 |
| his shape × the cap | 67-69% | 13-14% | 0 / 4 / 11 |
| linear in x to the cap at his peak, fall-off past it | 57-58% | 13-14% | 0 / 5-6 / 9-10 |
| any of these with a friction circle (drive within what the side force leaves) | lower | higher | about the same |

- Even with no change to the law, the slip the drift loop and the column ask for beyond what the line needs costs car21 about 3 m/s² of along-travel on rank-1 frames.
- The laws that reach the cap by his peak angle (his shape, or linear to the peak) put car21 over him in 9-11 of 15 cells. That is the "beyond him" the order forbids.
- The linear law plus the fall-off is the only row with the cells centred on him (4 below, 8 within, 3 over). On a third of rank-1 frames it cannot make the lateral at that speed. There the car must be slower than car21 is now.

## 6. The change (one), for B to fold into car21b

In car21's `Wheel:update` (`run21`, `script_opponent.lua` sha256 a5ba902b6b069ba2, :110-149), with nothing else changed:

1. **The servo, on every wheel.**
   - B built it for car22b: `C22B_ARM == 'servo'`, `run22b` car22b `script_opponent.lua` sha256 90d084aba29f6aa4, :141.
   - Each wheel's slip against its own velocity, modulo 180°, past its axle's peak angle turns the wheel toward that velocity by the excess.
   - The peak angle per axle comes from `Tyre.parseIni` (`t180_tyre.lua` sha256 a1a6ad50a759ba3d), read from the car's own tyres.ini.
   - It acts over 20 km/h (`C22B_V_MIN`), as in car22b.
2. **His fall-off past the peak, on car21's law.**
   - When the wheel's x is over 1 (under 20 km/h, or in the step before the servo has caught up), |gripForce| ≤ cap × `Tyre.shape(x, level, speed)`.
   - The cap is car21's W-a cap (`car21Cap`).
   - Otherwise it is car21's `-localVel.x * 300 * clamp(g_y, 1, 4)` clamped at the cap, as now.

**Not in it:**
- his rise to the peak (V4: beyond him);
- a friction circle (F: it costs along-travel and holds nothing more);
- any change to the drift loop's or the column's commands.

**Logging:** car21b writes, per lap, the frames each axle's servo acted on and the frames past x = 1, as car22b does. Without them §8's grip read cannot tell the servo working from the servo saturated.

## 7. The risk, named

- The change takes lateral away at the same speed on 42-51% of rank-1 frames, open loop.
- In the closed loop the drift loop and the column answer that. The car has to come in slower, or it runs wide or spins.
- P §25 tied car22 and car22b-d's Bus Stop spins to entry speed. P §37 says car21 does not brake into the Bus Stop.
- The Bus Stop is where car21's grip is most beyond him today: rows 2020-2179, 100% of its frames past the peak in 8 of 9 bins.
- So if car21b spins or runs wide there, the lever is car21b's entry speed into the Bus Stop, not the tyre. It is named, not built.

## 8. The measurement against lap A

**How to run it.** B runs, on car21b's record:

    node --max-old-space-size=4096 C:/consonance-scratch/c-d706/grip/slide21.js <car21b's data folder> <car21b's rec folder> <his lap A's replay>

- `PUBLIC=1` hides the scratch lines.
- `SGN=1/-1` runs the other pairing. Both pairings must pass.
- The rows and his lap A are as here.

| what | read in | pass | as built |
|---|---|---|---|
| **slide speed no longer below his** | H: P's rank-1 rows, 10-row bins with 20+ car21b frames, car21b's median speed minus his lap A's | median difference ≥ −5 km/h | −76.0 km/h; 223 of 223 bins below by 5+ |
| the along-travel behind it | A: 15 cells, car21b within 1 m/s² of his or over | 11 of 15 or more | 3 of 15 |
| **grip no longer beyond his** | D: of 703 bins where his in-plane p90 is 20+ m/s², car21b's p90 over 1.1× his | at most 18 bins | 43 bins (28 with half their frames past the peak) |
| and not faster with it | D: bins where car21b's median speed is over his by 5+ km/h | none also over 1.1× his lateral | 10 faster; 1 (2030-2039, the Bus Stop) also over |
| the servo | car21b's own per-lap counts (§6) | frames past x = 1 under 5% of ground frames on either axle | (as built: one axle past on 40-52% of rank-1 frames) |

- **Why 18:** G finds that, under the fall-off with the line held, 18-20 of the 43 bins are made at or under his peak slip. Those are inside his tyre's law. Being over his p90 there is car21's line or speed, not its tyre. The pass takes the smaller count, 18.
- **The two clauses pull against each other.**
  - If car21b passes the grip clause and fails the speed clause, the change has done what it can open loop.
  - What is left of the slide-speed loss is then car21b's commands (the drift loop and the column asking for more angle than the line needs, §5's 3 m/s²), not its tyre.
  - That would be the next read, not this one.

## 9. Evidence

The evidence is in `p-d706-grip-C_2026-12-07_evidence/` (sha256 of each file):

| file | sha256 |
|---|---|
| `slide21.js` | 1918666c648aac0a (forward-fixed 2026-12-08, §10.7; it was 51cf6495f747c1e4) |
| `slide21.public.out` (the −1/1 pairing) | 7ec5d4e91dbc951b |
| `slide21.sgn2.public.out` (1/−1) | 40a8a633dbb2fa98 |

- `slide21.js` reads his tyres.ini, his luts and car.ini in place, and since §10.7 car21's suction from the built `script_opponent.lua`; it prints none of their values with `PUBLIC=1`.
- It needs `C:/consonance-scratch/realtyre/analyze.js` (scratch) for the replay series.
- The scratch output (`slide21_scratch.out`) and `grip21.js` stay in `C:/consonance-scratch/c-d706/grip/`.

## 10. car21c FAILED: where the V3 arms left the ground, and the lap-line brake loss kept apart from it (offline, 2026-12-08, D)

stopped at: nothing. This is the chair's 11:08:58Z order (librarian/2026-12-06.md "05:0x"), and its 11:20:10Z addition ("05:19"; B §11.9, 88018ca41), answered in one read.
- TIER: check it. No AC, no rebuild, no agent, nothing written to his folders, G: not opened.
- Inputs, read in place:
  - E's record of car21c (`e-d706/p1/car21c/rec`): 6 passes by the arm index (published 217). Pass 1 is v3g (26.0 s), pass 2 v3 (9.2 s), pass 3 gear, pass 4 ped, pass 5 c21 (102.0 s, it lapped), pass 6 v3g (9.7 s);
  - its CSP log (`car21c-csp.log`), counts only;
  - car21c's built car (`b-d706/run21c`, `script_opponent.lua`, `t180_b21b.lua`);
  - his lap A, matched by row.
- The pedals read here are the ones the wheel law gets: published 201 and 202 (`autoGas`, `autoBrake`, from `runProfileControl`). The record's `gas` and `brake` columns are the game's filtered inputs, which `Wheel:update` never reads (10.1).

### 10.1 Corrections, first

1. **The brake at the lap line was 1.00, not 0.63.** B §11.9 and the order quote edit b's brake at 0.63. That is the game's filtered brake channel. The wheel law got 202 = 1.00 from 0.04 s to 0.25 s of pass 6 (the game's channel was ramping 0.11 → 0.60 meanwhile). My own first brake read used the game channel too; it is superseded here and was never published.
2. **Rows 1105 and 521 are not where the cars left.** They are the nearest rows of a car already in the air: pass 2 has 25 frames at rows 1080-1105 with no wheel on the ground (227 km/h, brake 0), and pass 6 has no frame at rows 500-521 (its airborne frames read rows 528-535). Both V3 passes left the ground at the same place, **rows 300-302**, after a spin that began at **rows 210-230**, the first corner of the lap.
3. **My §7 named the wrong place.** It put the risk at the Bus Stop (2020-2179). §5 had already shown the linear law plus his fall-off cannot make the lateral on 32-35% of rank-1 frames, and §6 still spec'd V3 with no change to the speed or the law. The first place it bit was rows 230-269.
4. **The CSP log's "x past his peak" count cannot be read as the servo saturating.** It is 49-50% of the servo's count on every V3 pass (pass 1: front 2,724 of 5,599, rear 2,615 of 5,271; pass 2: front 563 of 1,154, rear 640 of 1,276). The servo turns a wheel back to exactly x = 1, so half its frames land a rounding step over 1. The counter needs a tolerance (x > 1.001) before §8's servo criterion can be read from it.

### 10.2 The departure (timeline21c, read21c; rows 150-310 on both V3 passes and on c21)

| rows | what the V3 passes did (v3, v3g) | what c21 did |
|---|---|---|
| 150-209 | reached row 210 at 318 and 317 km/h, on a target of 318 | 316 km/h |
| 210-229 | given/asked 0.65-0.85; body slip 19-37° | given/asked 0.93-1.05; slip 15-28° |
| 230-269 | **given/asked 0.17-0.43**, at 310-313 km/h; asked over V3's ceiling in all 4 bins; body slip 43-83° (v3), 55-76° (v3g); 211 rose to 0.67-0.94 | given/asked 0.94-1.26 at 288-298 km/h; slip 28-49°; 211 0.23-0.38 |
| 270-299 | steer saturated at −1.08; offset (206) −5 → −14 m; speed 298 → 265 | steer −0.11 to −0.18; offset within 1 m |
| 300-302 | no wheel on the ground: pass 2 at t 6.2 s, 257 km/h; pass 6 at t 3.4 s, 265 km/h; 202 = 0 on both | lapped |

**1. The lateral asked against the lateral given.**
- The asked is v² × the path's in-plane curvature (a reference path from the ped and c21 passes, per row).
- The given is the measured in-plane lateral.
- Over rows 230-269 the V3 cars gave a fifth to two-fifths of what the path asked, at the speed they carried. c21 gave about all of it (0.94-1.26), 15-22 km/h slower.
- At rows 230-269, the asked is over what car21's law can make with every wheel held at his peak slip (V3's ceiling), in every bin, on both passes.
- **car21's law at his peak slip is under the cap on both axles in 51 of 51 bins** of the three windows. So the servo held every wheel at his peak angle, where car21's linear law (`300 × v_side × clamp(g_y, 1, 4)`) makes less than the cap. On the crest at rows 230-269 g_y is 1, and the law falls furthest below the cap there (its share stays in scratch).

**2. The speed V3 must give up to hold his peak slip.**
- The holdable speed is the speed at which V3's ceiling meets the asked on that row's path.
- On rows 230-269 it is **49%, 59%, 35% and 42%** of the speed the car carried (both passes alike).
- Over the lap, at c21's own speeds: 195 of 943 bins of 10 rows ask more than V3 can make (holdable median 75% of the speed, lowest 16%). As built (no servo): 16 of 943.

**3. Did the driver's speed target ignore it?** Yes, by construction.
- The target (published 204) is the profile's, the same on every arm. V3 minus c21 on rows 150-310: median 0.0 km/h; largest 5.2 (v3), 2.2 (v3g).
- c21 met that target to row 219 and then fell under it: its slide drag kept it 11-39 km/h under the target at rows 220-269 (and 10+ km/h under in 705 of 943 bins over the lap).
- V3 removed that drag (the excess angle past his peak was what slowed c21, §3). So the V3 cars were 7-22 km/h faster than c21 at rows 220-269, on the same target, with a fifth to two-fifths of the lateral the path asked (c21 about all of it).
- The pedals did what the target asked: gas (201) was lower on the V3 passes at rows 220-239 (0.10-0.26 against c21's 0.43-0.90), and 1.00 from row 240 on all three. The profile's brake touched on rows 200-209 on the V3 passes (bin values 0.14 and 0.24; c21 0.02), and 202 was 0 from row 225 to the take-off.

**The edits on these rows (218):**
- **Edit b** (bit 2) was on at rows 140-199 on both V3 passes (its run rows), with brake 0. It was off from row 200 to the take-off.
- **Edit a** (bit 1, full gas on slide rows) came on at about row 245 on both passes, after the spin had begun (body slip about 40° at row 233). Its gas was 1.00, which is what c21's own profile gave on the same rows.
- **Edit d** (gear) was on pass 6 only. Pass 2 left at the same rows without it.
- None of the edits changed the speed into row 210 (318, 317 against c21's 316).

### 10.3 Cause

The servo held each wheel at his peak slip, but car21's linear law at that slip makes less than its cap. On the crest at rows 230-269, where g_y is 1, it falls furthest below. V3 also took away the slide drag that had kept c21 15-20 km/h under its target, and the target did not change. So the car came into the first corner at the target with a fifth to two-fifths of the lateral the path asked for, ran wide, spun, and left the ground at rows 300-302.

### 10.4 The lap-line brake loss, kept apart from V3 (brake21c; the order's addition)

**At the lap line (pass 6, rows 9628 → 29, the first 0.6 s):**
- 503 → 337 km/h, measured (337 at 0.31 s).
- While 202 was 1.00 (0.27 s), 190 km/h were lost. While it was 0 (0.33 s), with gas 1.00, the car gained 24.
- The mask was 26 (V3 16, gear 8, edit b 2). **Edit b applied his brake input, 1.00, on his braking-run rows, at car21's speed.**
- car21's brake law (`−localVel.z × 400 × brake`, per wheel on the ground) accounts for all of the measured loss: integrated, it predicts more than was lost (the share needs the mass and stays in scratch).
- **What V3 did there: nothing measurable.** The loss is along the travel. The body slip was 8-14°, all four wheels down, and the law's along-force already accounts for the whole loss. V3 acts only on a wheel's lateral slip.

**Measured on both cars at full brake on these rows (9600 → 40):**
- v3g decelerated **4.9×** as hard as he did (113 frames of v3g at a median 412 km/h; his 17 frames at 571 km/h).
- car21's law grows with speed (400 × v × input) and his brake does not. So at his speed, his input asks car21 for even more (the law's figure at his speed stays in scratch).

**After the lap line, edit b toggles at minAhead.**
- From row 29 to row 181, 202 was 1.00 on 122 of 991 steps and gas 1.00 on 631.
- The car was held at 336-340 km/h while the target fell 485 → 342. It met the target at about row 194.
- So for 165 rows the lap-line car ran under the target, on edit b's floor.

**Kept apart from the departure:**
- pass 2 (v3) never had it. It came from a standing start after the tow at row 11 (mask 18 on rows 140-199: edit b on, brake 0).
- Both passes reached row 210 at the same speed as c21 and left at the same rows.
- The lap-line loss cost speed early on pass 6; it did not cause the departure.
- **At rows 1080-1105 (pass 2) and 500-521 (pass 6)**, neither the brake nor V3 could act. car21's forces are multiplied by the raycast hit, and no wheel was on the ground on any frame there. 202 was 0 on every frame.
- c21 at its own lap line also braked hard (695 → 461 km/h, target 493 → 466), but its target asked for it. ped was not braking at rows 9610-9619 (692 km/h).

### 10.5 The fix (named; B builds; no rebuild until the librarian collates)

1. **Under V3, the law reaches the cap at his peak slip:** `G = sign × cap × min(x, 1)`, with his fall-off past x = 1.
   - This is §5's "linear in x to the cap at his peak". It held rank-1 at or above his along on 57-58% of frames and could not hold 13-14% (as built: 2%).
   - With it, V3's ceiling at rows 230-249 is the as-built car's. c21 held the path there at 293-298 km/h, 15-20 km/h under the V3 cars.
2. **Cap the target per row at the speed the cap's ceiling holds the path at.**
   - Over the lap, at c21's speeds, the target is above that speed in 33 bins of 943 (give-up median 10%, largest 43%). Without half 1 (V3 as built) it would be 252 bins (median 24%, largest 90%).
   - The 33 bins: 31-40, 51-60, 241-250, 2031-2050, 2361-2370, 2721-2740, 3181-3190, 3981-3990, 5081-5100, 6201-6210, 6381-6400, 6661-6670, 6711-6720, 6901-6930, 6951-6960, 7721-7740, 8281-8320, 8351-8360, 8471-8480, 8501-8510, 8621-8630, 8641-8650, 8881-8890.
   - Row 241-250 is the departure corner. (§10.8: on the bin's median path it holds at about the target. This list reads one row's geometry per bin, the row at its middle, so a single bin of it is noisy.)
3. **Edit b's brake asks for his deceleration, not his pedal.**
   - The input is his measured deceleration on that row over car21's law's deceleration per unit input at car21's speed, clamped to 0-1.
   - On rows 9600-40 that would ask for about a fifth of the input it got (4.9× measured).
4. **The servo counter gets a tolerance** (x > 1.001), per 10.1.4.

**The falsifier, registered for the run (proposed):** on TH, the V3 arm passes rows 200-320 with
- given/asked ≥ 0.9 in every 10-row bin;
- |offset (206)| ≤ 2 m;
- body slip no more than c21's + 10°;
- all four wheels down;
- and it laps.
Then §8's measurement against lap A, as written.

### 10.6 Evidence

In `p-d706-grip-C_2026-12-07_evidence/` (sha256 of each file):

| file | sha256 |
|---|---|
| `read21c.js` | 5c2eadb39b03c596 |
| `read21c.public.out` | 9811e081cd4590d5 |
| `brake21c.js` | d066b934de0cd2c3 |
| `brake21c.public.out` | 176e086304361199 |
| `timeline21c.js` | 19ea9704dfb21783 |
| `timeline21c.p2.out` | 7135296d6425ca5f |
| `timeline21c.p6.out` | 39ababdea349ed29 |

- Each script reads the record, the built car and his lap in place.
- With `PUBLIC=1` they print no value of his car: the ceilings, the law over the cap and the brake law's figures stay in scratch lines (`[scratch]`), and the public outputs hold none.
- `timeline21c.js` reads the record only; `timeline21c.p2.out` is pass 2 at 4.5-6.75 s and `timeline21c.p6.out` pass 6 at 0-3.75 s, every 0.25 s.
- `read21c.js` reads car21's suction from the built `script_opponent.lua` in place. (~~§9's `slide21.js` writes that figure as a literal; car21's script names it as his car's suction, so it may be a newton figure on origin; flagged in the ring for a ruling.~~ Ruled and forward-fixed: §10.7.)
- `read21c.js` and `brake21c.js` need `C:/consonance-scratch/realtyre/analyze.js` (scratch) for the replay series.
- The scratch outputs (`read21c_scratch.out`, `brake21c_scratch.out`) stay in `C:/consonance-scratch/c-d706/v3/`.

### 10.7 Forward fix: `slide21.js` reads car21's suction in place (the chair's 11:31:43Z; librarian/2026-12-06.md "05:3x")

- **Before** (51cf6495f747c1e4, committed at 9316ce0ef): line 44 wrote car21's suction, its `C21_SUCTION`, as a number.
- **After** (1918666c648aac0a): it reads `C21_SUCTION` from the built `script_opponent.lua` in place, with `read21c.js`'s pattern. It refuses (exit 1) when the constant is missing or not a positive number. No line it prints holds the figure.
- Re-run on §9's own inputs: car21's data folder (run21), car21's record (p1/car21), lap A. The before run was made first and reproduced the committed outputs.

| output | before | after |
|---|---|---|
| `PUBLIC=1`, the −1/1 pairing (`slide21.public.out`) | 7ec5d4e91dbc951b | 7ec5d4e91dbc951b |
| `PUBLIC=1 SGN=1/-1` (`slide21.sgn2.public.out`) | 40a8a633dbb2fa98 | 40a8a633dbb2fa98 |
| scratch, not committed | 67f4e359c87f785d | 67f4e359c87f785d |

- All three are byte-identical. The value read in place is the one the literal held, so no figure in §2-§9 moves and the committed outputs stand.
- The literal stays in this file's history at 9316ce0ef. History is not rewritten.
- The same figure is written out in other seats' files on origin. They are not this order's to change and are listed in the ring.

### 10.8 O's rows 230-269 hold, checked (the chair's 11:54:54Z; O 5b0344320 §72-§73)

stopped at: waiting for O's number, nothing open. Not blocking: car21d runs. **I disagree with O's figures on all four bins**, and with my own §10.5.2 at 241-250.

**The numbers.** asked / the cap's ceiling at O's V3 speeds (313.0, 312.5, 311.5, 310.5 km/h), on the c21 pass of car21c:

| rows | O (line load) | C, path load | C, the load the c21 car measured | C: the ceiling holds, share of the V3 speed (measured load) |
|---|---|---|---|---|
| 230-239 | 0.69 | 0.90 | **1.04** | 0.98 |
| 240-249 | 0.60 | 0.97 | **1.11** | 0.94 |
| 250-259 | **1.02** | 0.89 | 0.85 | holds |
| 260-269 | 0.71 | 0.95 | **1.07** | 0.95 |
| 241-250 | — | 0.94 | 0.98 | holds |

**Why they differ: the load on the crest.**
- Rows 230-249 and 260-269 are a crest. The c21 car measured a load per unit mass 14-17% under what the reference path's own curvature gives (column "path load / measured load" in `ceil230.public.out`), and well under the line's.
- O's ceiling is on the profile line's load. Taking the curvature out (below), it is 1.4-1.6 times the ceiling on the measured load at 230-249 and 260-269, and 0.92 of it at 250-259, where the road compresses and the measured load is over the path's.
- O's curvature is the asked in my public table over (c21 km/h)². Against the bin's median per-row curvature it is +4%, −17%, +10% and −6% on the four bins: the table's asked is noisy row to row. The +10% at 250-259 and the line's load there make O's 1.02; the −17% at 240-249 helps make its 0.60.
- **The measured load is the check:** at c21's own speed, c21 gave 0.95 and 1.03 of the ceiling on the measured load at 230-249. It was at its ceiling there, as §10.5.1 said ("c21 held the path there at 293-298 km/h").

**What it predicts for d-all** (inferred: a car on its ceiling, at O's expected speed):
- It gives 1/1.04, 1/1.11 and 1/1.07 of the asked, that is **0.96, 0.90 and 0.93**, at 230-239, 240-249 and 260-269, against the falsifier's 0.9.
- 240-249 sits on the bar. The ceiling is an upper bound (the drive's share and the tilt left out), so a reading under 0.9 there is the likelier outcome.
- The speed the ceiling holds the path at is 0.94-0.98 of the V3 speed: about c21's speed. That means the drag V3 removed is speed the crest cannot carry.
- **For O's falsifier:** its clause "while its lateral is under 0.9 of the cap's ceiling" must be read on the measured load. On the line's load, a car at its true ceiling at 230-249 reads 0.6-0.7 of the ceiling, and the law would be blamed for the crest.

**Corrections.**
1. My §10.5.2 put 241-250 over the cap's ceiling at the target, with a 13% give-up. That came from one row's geometry, the bin's middle row. On the bin's median curvature it holds at the V3 speed (0.94 path, 0.98 measured) and at about the target. The 33-bin list carries the same one-row noise in every bin. It is marked, not recomputed here.
2. My earlier "c21 held it at 293-298, the ceiling is about c21's speed" stands, now on the measured load.

**How it was read.** `ceil230.js` is `read21c.js` (5c2eadb39b03c596) unchanged, plus three blocks at the end. Its `PUBLIC=1` output's first lines are byte-equal to `read21c.public.out`.
- Per bin: the median of the per-row in-plane curvature.
- The load three ways: the path's (v² ku + G u_y), the measured one (the record's f · u), and the measured normal curvature carried to the V3 speed. Each gets the suction read in place.
- The ceiling is 4 × cap(load) / m, as `read21c.js`'s as-built ceiling, with the cap read in place.
- `PUBLIC=1` prints shares and measured speeds only. The ceilings, the loads in m/s² and the holdable km/h stay in scratch lines.

| file | sha256 |
|---|---|
| `ceil230.js` | fc1702d107832c21 |
| `ceil230.public.out` | 8dfee91d65ae80f6 |

Run: `[PUBLIC=1] node --max-old-space-size=4096 ceil230.js <car21c data dir> <car21c rec dir> <his lap A replay>`. No AC.
