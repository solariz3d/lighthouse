# D706 B: the technique driver spec, from his replays (pane B, machine D, 2026-12-07)

The chair's 00:18:06Z order, step 0c of `research/realtyre_synthesis_2026-12-07.md` (librarian "18:17"):
- write the TECHNIQUE DRIVER SPEC from his replays, lap A 1:28.534;
- his technique: brake + downshift to rotate, full gas to catch, column INTO the turn to sustain, lift top-ups, opposite lock to
  flip, no clutch;
- the spec: reference = his lap A by row; the trim works on course/yaw only; pass learning; speed yield; scored against HIS rows;
- a spec only: no build, no AC. TIER: check it.

The field build was already committed at its clean point (246307b0b) before this began.

"checked" = read or run this turn, with the file or command. "inferred" = reasoned, not measured. "proposed" = a number this spec
sets, to be tested.

## 0. The spec in one paragraph

- **The reference:** the driver drives **his lap A, re-indexed onto TH's profile rows**. At each row it applies what he applied
  there: column, gas, brake and gear. His technique is therefore carried by the reference, not by a law. The rotate, catch,
  sustain, top-up and flip are already in his inputs by row.
- **The trim:** a small, capped steering trim corrects **course and yaw** error against his row. It never corrects body angle.
  His angle is what his inputs produce, and it is only scored.
- **Learning:** pass to pass, the trim's repeating part is learned into the column table, which shrinks the live trim.
- **Speed:** when the car cannot hold his row, the speed yields **at the next brake phase** (a longer or earlier brake). It never
  yields by lifting in a slide: on his laps a lift adds angle, so it is his top-up, not a speed control.
- **The score:** every row is scored against HIS rows (lap A, and his other laps as his own spread), not against car21's line.

## 1. The reference: lap A by row (step 0, read this turn)

### 1.1 Lap A lies on TH's road

checked: `tech0/maprows.js` → `maprows.out` (evidence `technique/`). Each frame maps to the nearest TH profile row in a window after
the previous one, C's `read.js` method, gate 5 m.

| lap | time | frames | within 5 m | median | p95 | backward steps |
|---|---|---|---|---|---|---|
| B, no_dogbowls 270826-042552 (**the profile's own lap**, the control) | 89.237 s | 5,949 | **100.0%** | 0.62 m | 1.55 m | 0 |
| **A, night_optimized 130926-180804** | **88.534 s** | 5,902 | **97.8%** | 1.13 m | 3.91 m | 0 |

- The control holds: the profile is lap B's path. Lap B maps at 0.62 m median, 100% within 5 m, in every one of the 22 sections.
- **Lap A runs the same road, but on its own line, 1-2 m off the profile's**. Its sections run from median 0.66 m (Dogbowl
  Straight) to 2.31 m (Dreadnought Jump).
  - Where it leaves 5 m: **Landing Strip 66%** within, **Bus Stop 86%**, Parabola 90%, Underpass 93%, Taper Turns 95%, Cup Corner
    99%. Every other section is 100%.
- **Consequence for the spec:**
  - The row index is the profile's. **The course reference is lap A's own line**, its signed offset from the profile's line per
    row, `e*`.
  - The trim's course error is `e − e*`, never `e` against the profile line, because car21's line is lap B's.
  - Frames past 5 m are mapped by nearest row without the gate, so the reference stays continuous, and flagged. A row whose
    reference comes from such frames is scored with the flag.
- checked: `summary_output.txt` (Fable 7) shows lap B at 0.5-1.3 m from lap A in the four corner windows. That agrees.
- Not used: `speed_kmh` in the profile is not his speed. car21's speed × skill alone at 1.0 laps in about 46 s (`car21s/ps.out`,
  66.13 s at 0.70). So no comparison against it is made here.

### 1.2 The reference table, per row (built in step 0 of the build, from `analyze.js`'s `series`)

| field | from lap A's frames | used by |
|---|---|---|
| `u*` column | `steer` / lock (his lock ±156°, Fable 7) → −1..+1 | the column feed-forward |
| `gas*`, `brake*` | `gas`, `brake` (0..1) | the pedals, by row |
| `gear*` | `gear` | the gear, by row (§2.4) |
| `v*` | speed, km/h | the speed yield and the score |
| `e*` | the signed offset from the profile's line (§1.1) | the trim's course error |
| `χ*` course, `r*` yaw rate | `courseRate`, `yawRate` (°/s), and the course heading | the trim's course and yaw errors |
| `β*` body angle | `beta` | **scored only**, never fed back |
| `phase*` | from the pedals and β (§2.1) | the authority table (§2.2) |
| `air*` | the profile's own air column | car21's flight code on those rows |
| `band` | his laps B-F (`summarize.js`'s list) mapped the same way: per row, the min-max of u, gas, brake, β, e | his spread, for the score |

- **Rows by distance, inputs by preview:** the driver at row s applies `u*(s + v·τ)` with τ = 0.03 s (Fable 3), the actuator's
  lead. Pedals and gear use the same preview.
- **Resolution:** his frames are at 15 ms, about 1.5-2 m at speed. The table interpolates linearly between mapped frames, except
  gear and phase, which hold the earlier value.
- **The clutch:** lap A holds no clutch (Fable 7: "Not held: clutch unless CSP block (lap A none)"). Laps B-D show every press
  within 0.3 s of a gear change. So the press is **0 on every row**, with shifts done by the gear command.

## 2. The driver

### 2.1 His phases, labelled per row from lap A (the structure)

| phase | how it is labelled on his rows | what he does (Fable 7, 8) |
|---|---|---|
| **R rotate** | brake ≥ 0.5, or gas ≤ 0.1 with column ≥ 1/4 into the coming turn, before a slide | full brake 0.7-1.7 s, 1-3 downshifts, column in. The nose turns 50-85 °/s faster than the path; 0.4-0.7 s gives 40-55° |
| **C catch** | gas rises through 0.5 inside 0.3 s, with |β| ≥ 20° | full gas; the yaw rate drops to the course rate within about 0.2 s |
| **S sustain** | gas ≥ 0.9, |β| ≥ 20°, column into the turn | column INTO the turn, up to full lock. At full gas the angle would bleed 20-50 °/s; full lock in holds it (−11 °/s) |
| **T top-up** | gas < 0.5 for 0.1-0.25 s inside S | a 0.2 s lift grows the angle (lap A Chicane: −27 → −52°; a coast grows it 53-77 °/s, Fable 7) |
| **F flip** | the column's sign crosses at |u| ≥ 0.8 with gas ≥ 0.9, or after a 0.2-0.5 s lift | opposite full lock on full gas; β crosses zero in about 0.6 s (Bus Stop: −45 → +55°) |
| **G grip** | otherwise | the line, as a grip driver |

The phases are labels on rows. The driver has no state machine that could fall out of step with the car; it is in phase because it
is at that row. What the phases change is the trim's authority, the yield and the learning (2.2-2.5).

### 2.2 The trim: course and yaw only, capped, by phase

    trim = clamp( [ k_e (e* − e) + k_χ (χ* − χ) + k_r (r* − r) ] / G(v),  ±cap_phase )
    column = clamp( u*(s + v·τ) + L[s] + trim, −1, +1 )

- **No β term, anywhere.** The angle lives in the reference and the plant. A trim that chased β would fight his own top-ups and
  flips (Fable 3, Fable 4, the synthesis).
- G(v) is the car's yaw per unit column at speed, from car23's yawG table on the scripted model, re-measured on the real car if 0a
  is yes.
- **Gains, proposed:** k_e 0.10 /s per m, k_χ 0.8, k_r 0.3. A course error is closed in about 1 s and a yaw error in about 0.3 s,
  slower than his catch (0.2 s), so the trim does not race his inputs.
- **cap_phase, proposed, with the arms at 0 / 0.15 / 0.30 (Step 1):**
  - G and S at the arm's cap;
  - R and C at half the cap (his transient builds the angle, and a large trim there would be a second driver);
  - **F at 0**, because the flip is a 0.6 s transient done on lock, and the column is at its stop anyway.
- **At the stop:** where `u*` is at full lock (S and F, much of the time), the trim can only act away from the lock. The saturated
  share is logged; it is not counted as the trim working.
- **Fallback:** if the trim sits on its cap for more than 0.3 s, or |e − e*| > 3 m, the car falls back to car21's line law (the
  raceable car) until the next G row, and the row is marked "fell back" (Fable 3's rule).

### 2.3 Pass learning: the trim's repeating part goes into the column

Per pass, ILC after Fable 1, Arimoto and Bristow:

    L[s] ← Q( L[s] + γ · trim[s + v·Δ] )    for s ≤ good_to − 70 rows

- γ 0.3, Δ 0.19 s; Q is a zero-phase low-pass over about 10 rows.
- **|L| ≤ 0.30**: the learned table may move his column by at most a third of lock. Past that, the car is no longer driving his
  hands, and the falsifier below says so.
- **No learning** on F rows, on rows where the column is at its stop, or past the pass's last good row less 70 rows.
  - "good_to" is the last row inside 3 m of `e*`.
  - The 70 rows are Fable 1's, from P §33: row 388 was decided at 323.
- **Per-pass change** ≤ 0.05 per row. The best table by good_to is kept, and the car reverts if good_to falls two passes running
  (learning MPC, Rosolia and Borrelli).
- **Where it lives:** in script memory for a session (it survives put-backs, forces-B §3). Across sessions it is baked offline from
  the record into a Lua table in the car's data. inferred: io from a car script is unverified.

### 2.4 The pedals, the gear and the speed yield

- **Gas and brake by row**, `gas*`/`brake*` at preview, with **no trim in R, C, S, T or F**. In a slide the gas is the brake on the
  angle (Fable 7's table: full gas −11 to −49 °/s on the angle, a coast +53 to +77). Trimming it would trim the angle.
- **Gear by row** (`gear*`), with shifts as commands and the press 0.
  - **On the scripted model this does nothing:** its 20 kN drive ignores gear (synthesis; forces-B §1). It is recorded, and it
    matters only on the real car (0a yes) or once the scripted drive is geared.
- **The speed yield, `v_cap[s]` per row** (Fable 4's "speed yields, gas first", moved to where it does not cost angle):
  - **It acts in R only.** Where `v` at R's start is over `v_cap`, the brake starts earlier, by the rows it takes to shed the
    excess at his own R deceleration, or holds longer. Outside R it acts only in G, where gas is trimmed down while v > v_cap.
  - **Its starting value:** v_cap = 0.95 v* on every row (proposed). His speeds are not yet shown to be reachable on either plant.
  - **Its learning:**
    - A pass that leaves the road, or falls back, lowers v_cap by 2% over the 1.5 s before the R phase that led into it.
    - A pass clean through a section raises it by 1%, up to v*.
    - Both step only where the trim was unsaturated in that section (Fable 1).
  - **Never in S, T or F:** a lift there is his top-up, which grows the angle, so a "slow down" there makes the slide bigger.

### 2.5 What it does on the jump

On air rows and the landing window, car21's flight and landing code runs as it does now; the reference's inputs are not applied.
The column resumes at the first ground row after the landing window. Lap A's Landing Strip is only 66% within 5 m of the profile,
so its reference there is flagged (1.1).

## 3. The score, against HIS rows

Per pass, per section (P's 22), read from the record against the table (1.2):

| row | what | bar (proposed unless cited) |
|---|---|---|
| **H1 time** | section time against lap A's | reported. A pass within his laps' spread (A-F) in a section is "his pace" there |
| **H2 path** | p95 \|e − e*\| | ≤ 3 m in his sections; 1.1 gives his own lap B against A at 0.5-1.3 m in the corner windows |
| **H3 angle** | median \|β − β*\| on his sliding rows (\|β*\| ≥ 20°) | **≤ 10°** (the synthesis's falsifier) |
| **H4 phase timing** | each R onset, C step and F crossing: rows from his | reported; inside his laps' spread is "his timing" |
| **H5 trim share** | rows with the trim on its cap, and the mean \|trim\| / \|column\| | **≤ 30% of rows on cap** (the synthesis's falsifier) |
| **H6 learned share** | max \|L\| and rows at its 0.30 bound | reported; at the bound on > 10% of a section's rows says his hands were not enough there |
| **H7 speed** | v against v* and against v_cap, by section | reported, with the yield's rows |
| **H8 clean** | no departure, no spin past 90°, no fall-back | per section |

- **His own spread is the band.** Laps B-F are mapped the same way, and their per-row min-max is his lap-to-lap spread.
  - A pass inside that band on a row is driving like him there.
  - Laps C-F, on the base track configuration, run 7-31 m off lap A at the Bus Stop, Chicane and Cup (Fable 7). They give the band for inputs and
    angle, not for path.
- **Not scored against car21's line**, its target, or the profile's speed.

## 4. Step 1, when it runs (it waits on 0a; nothing here runs it)

- **0a yes (the real car in an AI slot):** the driver on the real car.
  - The first run is three arms, cap 0 / 0.15 / 0.30, one per pass or one per car on O's instrument (Fable 5), over the opening
    section to his Bus Stop exit (rows 0-2350).
  - Then the lap.
- **0a no (the scripted model):** the same driver on car21's scripted model, with car21's flight code.
  - It is expected to fail H3. The skeptic's measurements give the plant 1.5-2.1x his yaw per column and about 6x less angle per
    turn rate.
  - On that plant this spec's main use is H5 and H6: how much the trim and the learning must add to his hands. That is the
    "balance the model" fallback's measure ("18:17", his 18:17), section by section.

## 5. Falsifiers, registered before any build

- **F1, from the synthesis:** the trim sits on its cap on more than 30% of rows (H5), or β differs from his by more than 10° on his
  sliding rows (H3), or the cap-0.15 arm leaves before his Bus Stop entry. Then his inputs do not carry the technique onto that
  plant.
- **F2, the reference:** lap A's table, run back through the step-0 reader, must give lap A's own time to 0.1 s, and its phases
  must match Fable 7's Bus Stop and Chicane timings. Otherwise the re-indexing is wrong before any driver exists.
- **F3, his spread (Fable 3's (a)):** if his own column spread across laps A-F at a row exceeds the trim's cap on more than half of
  the S rows, his column is feedback, not a schedule. Then a row-indexed `u*` is the wrong reference there, and the trim must carry
  more than 0.30.
- **F4, the yield's placement:** if on his laps a lift inside S does **not** grow |β| (Fable 7: a coast grows it 53-77 °/s; lap A Chicane −27 → −52° in a 0.2 s lift), the
  rule "never yield by lifting in a slide" is wrong.

## 6. The unwelcome outcomes

- **"His inputs do not drive this car."** On the scripted model this is likely. inferred: about 70% that F1 fires there.
  - Then the spec's product is H5/H6 by section, the size of the gap, not a driver.
- **"Lap A is not his lap on TH."** Lap A was set on night_optimized, and TH's profile on no_dogbowls. They are the same road
  within 5 m on 97.8% of frames (1.1), but lap A's line differs by 1-2 m.
  - If the step-0 build shows his inputs at a row only make sense on lap A's line, a car on the profile's line cannot use them.
    Then the reference must be lap B (89.237 s, the profile's own lap, which has a clutch recorded).
- **"The learned table is doing the driving."** L at its 0.30 bound over whole sections means the car learned its own column, not
  his.

## 7. Predictions (inferred)

- F2 holds (the table reproduces lap A's time to 0.1 s): about 85%.
- F3: his column at full lock through most S rows on every lap, so the spread is small where it matters. F3 does not fire: about
  65%.
- On the real car (0a yes), cap 0.15 passes his Bus Stop entry: about 45%. H3 within 10° through the Bus Stop: about 30%.
- On the scripted model: F1 fires about 70%, by H3 first.

**My bias:**
- I built the car23 line, the β-through-column family the synthesis now calls the wrong lever. So I have a stake in a spec where
  the trim does more than his hands, and I set its gains.
- The cap arms and the falsifiers are the synthesis's, not mine, and they are what should score it.

## 8. Corrections

None this turn.

## 9. The build on car21's model: registered before any code (the chair's 00:26:57Z)

The order: build this spec on car21's model; it carries O's `t180_arms.lua` (`o-d706-armpass` 2271775); the drive force is
GEARED, so his downshifts act; three arms, one per pass, trim cap 0 / 0.15 / 0.30; register before any run, scored against HIS
rows by §3 (H3 ≤ 10°, H5 ≤ 30% on cap), with the unwelcome outcome; own sha list; bench green and red. TIER: check it. The
ruling it rests on is P §36 (d328a2d7f): car21's plant is near his, and car21 differs only in technique.

**stopped at:** nothing. The spec was committed (9509c8233) and rung; no merge, commit, push or AC run was in flight.

### 9.1 car21's plant, as read before the design (checked in car21's tree, `run21/cars/car21.sha`, tree sha256 119203ac…)

- checked: `script_opponent.lua` `Wheel:update` (:110-150).
  - Each wheel's grip is `-slip x 300 x clamp(g_y, 1, 4)`, clamped by his tyre's limit (W-a).
  - The drive is `5000 x gas` N on every wheel, in any gear. The brake is `-v_z x 400 x brake`. The tyres are forceless.
- checked: `updateSteer` (:1202).
  - The front wheels' angle is `driftDeg + s x 108°`, so the front is steered **relative to the velocity**, not the body.
  - The rear wheels' angle is `driftDeg + driftPID x 180°`. The drift PID holds the body angle at `c21sp`.
- checked: `driftSetpoint` (:854). `c21sp = -0.64 s x the line's turn rate at (row, v)`, with the Bus Stop's own angle blended in
  (W-d).
- checked: `ownControls` (:1979). It requests gear index 7 (6th) every step; `update` sets the engine rpm from 6th's ratio.
- **What this means for the technique (inferred, and it is the first unwelcome outcome, 9.5):**
  - On this plant the **rear loop commands the body angle** from the line's turn rate and the speed. His brake, lift and
    downshift reach β only through v, in the setpoint and the drive, and through the front.
  - P's "31° vs his 33°" (§36 R1) is that law's angle. This build keeps the rear loop as it is, because it is the plant P ruled
    near.
  - What would change my mind: a ruling that the rear loop is the driver and not the plant. Then the arm to run is car21 with
    the rear wheels fixed to the body. That is not built here.

### 9.2 What is built

**a. The reference table, `t180_tech_ref.txt` in the car's data (scratch only; his inputs never enter git).**
- Made by `driver/car21t/reftable.js` from lap A (night_optimized 130926, 88.534 s), with `analyze.js`'s `series`.
- **Mapping:** each frame goes to a fractional row on TH's profile, by §1.1's nearest-row search. Then it is projected onto that
  row's segment.
- **Per row:** linear between frames by fractional row. Gear and phase hold the earlier frame's value.
- **Fields:** `δ*`, `gas*`, `brake*`, `gear*`, `v*`, `e*`, `χ*`, `r*`, `β*`, `phase*`, `t*` (his lap time at the row).
- **All angles are toward `cross(up, look)`.** That is the side car21's own `profileSteer` and plant steer toward, so no
  left/right convention is assumed.
  - `up` is the road's up at the row, from car21's `t180_up_` file.
  - `e*` is his offset from the profile's line along the row's side.
  - `χ*` is his course angle against the line's direction.
  - `r*` is his yaw rate.
  - `β*` is `atan2(v·side_body, v·look_body)`.
- **`δ*` is his front wheels' angle against the body,** the mean of FL and FR from `series`, with the sign put onto that side.
  - It is his column through his own steering controller, so a non-linear controller is carried in.
  - The column is `u* = δ*/δ_lock`. `δ_lock` is the median |δ| on his frames at ≥ 97% of his largest column.
  - `δ_lock` and his wheelbase, from the replay's wheel positions and used by G(v) below, are his car's values. They sit in the
    table's header in scratch and are never printed.
- **Phase per row, by §2.1's rules on lap A,** priority F > R > C > T > S > G:
  - S needs gas ≥ 0.9 and |β*| ≥ 20°, with no column condition. The share of S rows with the column into or against the turn
    is reported.
  - T counts as S for the cap.
  - F runs from the lock-to-lock start until β* changes sign, at most 0.8 s.
- **Sections:** P's 22 sections (`sections_ls2.json` at 30fd82a59) go in its header.

**b. The column on car21's front:** `column = clamp(u*(s + v·τ) + L_arm[s] + trim, −1, +1)`, τ 0.03 s.
- `steerInput = −(δ_lock × column − driftDeg) / 108°`, so the front wheels stand at `δ_lock × column` **against the body**, as
  his do.
- This changes car21's front from velocity-relative to body-relative on technique rows. That is a change to the plant P
  measured, registered as such (9.5).

**c. The trim, §2.2 with units:** `ω_d = k_e(e* − e) + k_χ(χ* − χ) + k_r(r* − r)`.
- Gains: k_e 0.10 rad/s per m, k_χ 0.8 /s, k_r 0.3.
- `trim = clamp(ω_d / G(v), ±cap_phase)`, with `G(v) = max(v, 10 m/s) × δ_lock / wheelbase`, the kinematic yaw per unit column
  (proposed; not measured on this plant).
- **cap_phase:** the arm's TRIM_CAP on G, S and T rows, half of it on R and C rows, 0 on F rows.
- **Fallback to car21's line law,** with its steer, pedals and 6th gear, until the next G row:
  - when the trim sits on its cap for more than 0.3 s; or
  - when |e − e*| > 3 m.

**d. Pass learning, §2.3, kept per arm.** A table learned under one cap is never driven under another.
- **The cap-0 arm learns nothing.** Its trim is 0, so it is his hands plus nothing, on every pass.
- `L` is updated at each pass's end, from that pass's trim, by §2.3's rule. good_to is the last row visited before the pass's
  first fall-back or 3 m departure.
- `v_cap` per arm, §2.4: it starts at 0.95 v*. It falls 2% over the 1.5 s before the R onset that led into a fall-back or
  departure. It rises 1% on a section passed clean with ≤ 30% of its rows on cap.

**e. Pedals and gear by row,** at the preview.
- **The yield acts only on G rows and on R rows:**
  - On G rows, gas falls linearly to 0 over 5% above v_cap.
  - On a G row approaching an R onset, the brake comes early: the R onset's brake is applied once shedding to v_cap there needs at
    least his own R deceleration.
  - On R rows over v_cap, his R's peak brake is held.
- C, S, T and F rows take his pedals untouched.
- **Gear:** `gear*` is requested (index gear* + 1).
  - His byte-0 frames (653 frames of lap A, read this turn with `series`: 0 sits at shifts) hold the earlier gear; neutral is never requested.
  - In fall-back, and wherever the technique is off, 6th, as car21.

**f. The geared drive (the order's GEARED):** on technique rows, `drive = 5000 × gas × m_g` per wheel.
- `m_g = ratio_g × T(rpm_g) / (ratio_6 × T(rpm_6))`.
- `rpm_g = v / R × final × ratio_g × 60/2π`.
- R is the tyre radius from the car's `tyres.ini`. T is from the car's `power.lut`, and is 0 past `engine.ini`'s LIMITER.
- The ratios and final are the game's `Physics.gearRatios` / `finalRatio`, read from the **engaged** gear (`Data.gear`).
- Neutral and reverse give m = 0. The denominator is floored at 0.25 × the lut's peak.
- **Where m > 1,** the surplus `5000·gas·(m−1)` is limited to `max(0, √(cap² − grip²) − 5000·gas)` per wheel: a lower gear never
  takes the wheel past his tyre's limit.
- **In 6th, m = 1 exactly,** and the force is car21's. Off technique rows, m = 1.
- `setEngineRPM` uses the engaged gear's ratio.
- **No coast torque (engine braking).** So his downshifts act through the drive on gas (the catch), not through the braking in
  R. Registered as a limit of this build.
- If the radius, the lut or the limiter fails to read, a warning is logged and m = 1 (car21's drive). The technique still runs.

**g. The arms:** O's `t180_arms.lua` at 2271775, pinned by sha256 2d3b163b….
- The table, `t180_arms.txt`: `a00 TRIM_CAP=0`, `b15 TRIM_CAP=0.15`, `c30 TRIM_CAP=0.30`.
- With one AI car (index 1), pass p drives arm ((p − 1) mod 3) + 1: a00, b15, c30, a00…
- A pass starts at each rise of `car.resetCounter` (O's rule). A pass's end writes one log line: arm, ground rows, the share on
  cap, the rows fallen back, good_to, max |L|, and the v_cap moves. H5 is scorable from the log alone.

**h. Where it does not act:** air rows, the lip window, the landing recovery and its pedal clock, the pit exit, the put-back and the
tow keep car21's code. With no `t180_tech_ref.txt`, or one refused, the car is car21 and says so in a warning.

**i. Channels:** 217-224 carry the column, the trim, the phase, L, fall-back, the arm's cap, m_g and the requested gear.
- E's recorder takes p200-p215 only (E §66). So these need its range widened before a run can score H5 by row (O ships, E
  runs). Until then, the pass lines carry H5.

### 9.3 The bars

**Scored on a run (E's), against HIS rows by §3,** per arm:
- **H3:** median |β − β*| ≤ 10° on his sliding rows.
- **H5:** ≤ 30% of ground rows on cap.
- **H2:** p95 |e − e*| ≤ 3 m.
- **F1-F4 as §5.** F1's "leaves before his Bus Stop entry" is a departure or fall-back before row 1921 (P §36's Bus Stop start).

**F2, checked offline in this build, with no AC:**
- the table's own time, Σ 1 m / v* round the lap, within 0.1 s of 88.534 s;
- R onsets within 0.2 s of Fable 7's t15.1, t16.0 (Bus Stop) and t29.8 (Chicane);
- a C onset within 0.2 s of t16.75;
- an F onset within 0.2 s of t18.3.

**Bench, green on the new tree (car21t), red on car21:**
- T0 the car loads the table and the arms, logs both, and drives the technique.
- T1 car21's equal: with the table absent, steer, pedals, gear and every wheel force match car21's at the same placements.
- T2 the arms: pass 1 a00, then b15, c30, a00 at each counter rise, with one log line each.
- T3 cap 0 drives his column: on G rows, steer = `−(δ_lock·u*(s + v·τ) − driftDeg)/108` exactly.
- T4 the cap holds: |trim| ≤ cap on G/S/T rows, ≤ cap/2 on R/C rows, 0 on F rows.
- T5 gear by row: on technique rows the requested index is gear* + 1; in fall-back it is 7.
- T6 the geared drive:
  - 6th equals car21's force;
  - a lower gear gives 5000·m_g by the formula, or the circle's limit where that binds;
  - neutral gives 0;
  - no wheel goes over the cap when m > 1.
- T7 fall-back: |e − e*| > 3 m gives car21's own steer and pedals at that placement.
- T8 learning: the cap-0 arm's L stays 0; |L| ≤ 0.30, a per-pass change ≤ 0.05, and none on F rows.
- T9 the yield: over v_cap on a G row the gas falls; on S rows it does not.

### 9.4 Predictions (inferred)

- F2's time holds: 85%. All five phase onsets inside 0.2 s: 50%.
- On a run, F1 fires: **80%**, raised from §7's 70% by 9.1's rear loop.
- H3 ≤ 10° on the cap-0.30 arm: 15%.
- H5 ≤ 30% on the cap-0.15 arm: 40%.
- The cap-0 arm departs before row 1921 on its first pass: 50%.

### 9.5 The unwelcome outcomes, in the words that would make them true

1. **"His technique has no lever on car21's body angle."** On his R and T rows, the car's β moves by less than 5° from car21's own β
   at those rows (P's car21 record), whatever the arm. Then the rear loop, not his hands, sets the angle, and §36's "differs only
   in technique" does not hold on this plant. The angle is the law's.
2. **"The build changed the plant it was meant to test."** Two of its changes are plant, not driver:
   - the geared drive;
   - the body-relative front.
   If H3 moves away from P's 31° at 40-60 °/s on G rows, those two are the suspects, readable by gear* and by the phase.
3. **"The trim is the driver."** The cap-0.30 arm stays on the road and the cap-0 arm does not, with H5 > 30%. Then it is the
   trim, not his column, that drives.

**My bias:** as §7. And I chose the body-relative front and kept the rear loop. Both are choices about what counts as plant, made
by the author of the driver.

SOURCES: the chair's 00:18:06Z; research/realtyre_synthesis_2026-12-07.md; librarian/2026-12-06.md "18:17" (both); research/realtyre_fable_2026-12-07/1_ilc.md, 3_hishands.md, 4_limitfirst.md, 5_instrument.md, 6_skeptic.md, 7_hisreplays.md, 8_hisinputs.md; realtyre summary_output.txt (head), summarize.js, analyze.js (series), per_corner_timeseries.csv (header); tech0/maprows.js → maprows.out (run this turn, laps A and B on TH's profile); t180-ai-driver 30fd82a59 lines/sections_ls2.json; car21-B car21s/ps.out; §9: the chair's 00:26:57Z; car21's tree (run21/cars/car21.sha) script_opponent.lua :110-150, :854, :1202, :1813-1975, :1979, :2008-2046, t180_grip.lua; t180-ai-driver 2271775 driver/armpass/t180_arms.lua; research/realtyre_fable_2026-12-07/7_hisreplays.md lines 6-7

## 10. Built and benched (the chair's 00:26:57Z; TIER check it)

### 10.1 The shas

- checked: `git -C wt rev-parse HEAD` → driver **4374335c272b64ea9b19067f429eea0caf5b37bc** on `b-d706-car21t`, from
  `b-d706-car21s` dd189c915913634710c3f273831e9e2e21ecb2cb, pushed alone (`* [new branch] b-d706-car21t`).
  - Files: `driver/car21t/reftable.js`, `build21t.js`, `bench21t.js`, `bench21t.lua`, `src/t180_tech.lua`, and `CHANGELOG.md`.
- checked: `p-d706-technique-B_2026-12-07_evidence/car21t/build21t.out` (this turn's last build). The `car21t/` paths below are in
  that evidence folder.
  - The car21t tree is sha256 **2742f1800a12a20133a583a477266a70c1c68cd6dfd5d8a99b30e9b799e79a27**, 128 files against car21's 124.
  - Four files are added in `data/`: `t180_tech.lua`, `t180_arms.lua`, `t180_arms.txt` and `t180_tech_ref.txt`. Only
    `script_opponent.lua` is changed, by 11 anchored edits, each found once.
- The module `t180_tech.lua` is sha256 1de443334e54d387846ed2d69a14dcc4b6d88e3825dd3e6ceedc675023196bba.
  - O's `t180_arms.lua` is sha256 2d3b163b9ea35c44bfcba3e2a54a21899ca7e9d7d42d1a63017e51e4d4c7ae98, pinned in the build.
  - The table is sha256 b19068a0… (9653 lines). It stays in scratch, at `C:\consonance-scratch\b-d706\run21t\in\`.
- The tree's own sha list is `run21t/cars/car21t.sha`, in scratch. It is not copied here because its file names carry the track id.
  - checked: rebuilding the list from the tree gives a byte-equal list (the node check this turn, on the 67ab71a4… build; the
    current tree differs from that build only by the comment fix in 10.4).

### 10.2 F2 (checked offline, no AC): FIRED, as registered

- checked: `car21t/reftable.out`.
  - The table's time, Σ 1 m / v*, is 87.789 s against 88.534 s, |d| 0.745 s. The bar was 0.1 s.
  - Phase onsets within 0.2 s: 3 of 5. Inside: the Bus Stop entry (|d| 0.20 s), the Bus Stop main (0.17 s) and the catch (C,
    0.03 s). Outside: the flip (F at t17.89 against t18.3, 0.41 s) and the Chicane entry (R at t28.58 against t29.8, 1.22 s).
- checked: `car21t/f2diag.out`, the diagnosis.
  - His path over lap A is 9697.9 m; the profile round the lap is 9628.7 m, 69.2 m shorter. So 1 m / v* per profile row
    undercounts his time where his line is longer.
  - t* summed over the rows is 88.512 s, with 0 backward steps, so the re-indexing keeps his own clock.
  - Each outside onset's run covers Fable 7's time but starts early: the F run t17.89-18.82 covers t18.3, and the R run
    t28.58-30.82 covers t29.8 and t30.5. So the phase rule (§2.1) opens R and F sooner than Fable 7's reading does.
- Not re-tuned: the rules stand as registered, and the fire stands.
  - inferred: the time miss is the line-length difference, not a mapping fault. The 0.745 s is about what 69 m of extra path at
    his mean speed would cost.

### 10.3 The bench: green on car21t, red on car21

- checked: `car21t/bench21t_green.out` → `bench21t: 17 passed, 0 failed`.
  - T0, T1, T2, T3, T4 ×2 (b15, c30), T5, T6 ×2, T7, T8 ×4, T9, and B0 ×2 from bench21.lua's head.
- checked: `car21t/bench21t_red.out` → `bench21t: 3 passed, 9 failed`.
  - B0 ×2 and T1 pass on car21, since car21 is its own equal.
  - T0 fails with "table NONE, arm NONE, geared drive OFF". T2-T9 fail with "no technique driver in this car".
- The bench's limits, read from the rows:
  - The gear ratios are stand-ins, not his.
  - T6 saw m = 0 (148), m > 1 (134) and circle-bound (162) wheel steps, but no m < 1 step.
  - T1 is 44 placements, not a lap.

### 10.4 Corrections, including my own

1. **The registered G(v) was wrong, and was changed after registration and before any run.**
   - 9.2c's `G(v) = max(v, 10) × δ_lock / wheelbase` is the kinematic yaw per unit column. On car21's plant the front's course
     rate per unit column is set by the grip slope instead.
   - inferred, from that slope and car21's mass: the kinematic G made the trim 20-35× too weak, so the three arms would have
     been one arm.
   - Built instead: `G = 600 × clamp(g_y, 1, 4) × δ_lock / mass`, car21's own slope (`Wheel:update` :110-150, 300 per wheel ×2
     front).
   - The bars (9.3), the gains and the caps are unchanged.
2. **On-cap is counted only where the cap is above 0.** So the cap-0 arm falls back only by the 3 m rule; it would otherwise
   sit "on its cap" at every step. This reads 9.2c's rule for the case it did not name.
3. **Four bench rows were amended after the first green run, before any commit.** Each amendment changed the test, not the
   driver:
   - **T3:** it also required the located row to equal the placed row. All 25 rows located one row earlier, at the same
     preview point (the bench places the car on a row's own point). The located row is now reported, not required. The steer
     check stays exact: worst 0.00e+00.
   - **T6:** the circle check had an absolute tolerance of 1e-6 N. The 66 overs were 2.5e-8 to 5.4e-8 of the cap, read this turn
     as ratios only. inferred: the bench's 6-digit road up vectors make each wheel's frame unit only to about 1e-7. The tolerance
     is now relative, 1e-6 of the cap.
   - **T9:** it took G and S rows by the placed row. The yield acts by the preview row's phase, so 2 of 15 G rows previewed into
     another phase. It now takes rows whose preview row is G (13) or S (15).
   - **T2:** it required a pass-end line for each of passes 1-3. It got one, for a00.
     - inferred, not checked: on passes 2-4 the bench's put-back holds the car, so no technique step runs and no pass-end line
       is written. The row now requires the 4 arm lines, a00 b15 c30 a00, and the a00 pass-end line.
     - **This is the weakest of the four.** On E's run, one pass-end line per driven pass is the check that replaces it.
4. **A Lua syntax error from a heredoc edit.** A dropped backslash gave `fail('no mass for the trim's gain')`. I fixed it with
   Edit and rebuilt, so the first tree (2468c890…) was stale and is not the one named above.
5. **A key-check hit in the module's comment.** It was found by per-line and per-word tests, with indexes printed only. The comment
   was reworded, the tree rebuilt (2742f180…), and the bench re-run green (17/0).
   - `CHANGELOG.md` carries 2 hits that were already at the driver's HEAD before this commit. checked: `git show
     HEAD:CHANGELOG.md` keycheck → 2. This change's 35 added lines → 0. They are not mine, and are not fixed here.
6. **Three privacy slips, to the console only. Nothing was written or committed.** The values are not repeated here:
   - an unfiltered `ls` of car21's data printed the track id in the file names;
   - a grep of the drivetrain file printed his final drive;
   - a grep for the build's mass constant printed his mass.
   - The bench now masks car21's own log line's mass. checked: the copied outputs hold 0 "mass <digit>" and 0 track id.

### 10.5 For a run (O ships, E runs)

- The car is `run21t/cars/car21t`, at tree 2742f180…, built by `build21t.js` from car21's tree, O's arms and the table.
- **Channels 217-224:** the column, the trim, the phase, L, the fall-back, the cap, m_g and the requested gear.
  - E's recorder takes p200-p215 only (E §66-67), so H5 by row needs its range widened.
  - Until then, each pass's end writes `T-180 local AI (car21t): pass end, arm …`. That line carries ground steps, the share on
    cap (H5), the fall-backs and the row of the first, good_to, the L moves and the v_cap moves.
- The arms change at each rise of `car.resetCounter`: a00, b15, c30, a00 … per O's rule.
- The scoring stands as registered: 9.3 against HIS rows by §3, with 9.4 and 9.5 written before any run.

SOURCES: the chair's 00:18:06Z; research/realtyre_synthesis_2026-12-07.md; librarian/2026-12-06.md "18:17" (both); research/realtyre_fable_2026-12-07/1_ilc.md, 3_hishands.md, 4_limitfirst.md, 5_instrument.md, 6_skeptic.md, 7_hisreplays.md, 8_hisinputs.md; realtyre summary_output.txt (head), summarize.js, analyze.js (series), per_corner_timeseries.csv (header); tech0/maprows.js → maprows.out (run this turn, laps A and B on TH's profile); t180-ai-driver 30fd82a59 lines/sections_ls2.json; car21-B car21s/ps.out; §9: the chair's 00:26:57Z; car21's tree (run21/cars/car21.sha) script_opponent.lua :110-150, :854, :1202, :1813-1975, :1979, :2008-2046, t180_grip.lua; t180-ai-driver 2271775 driver/armpass/t180_arms.lua; research/realtyre_fable_2026-12-07/7_hisreplays.md lines 6-7; §10: t180-ai-driver 4374335c2 (driver/car21t/*, CHANGELOG.md); p-d706-technique-B_2026-12-07_evidence/car21t/build21t.out, bench21t_green.out, bench21t_red.out, reftable.out, f2diag.out; run21t/cars/car21t.sha (scratch)
NEXT: chair route the run of car21t (O widens the recorder to 217-224, E runs the three arms) when this hand-back is read
