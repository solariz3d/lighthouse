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

SOURCES: the chair's 00:18:06Z; research/realtyre_synthesis_2026-12-07.md; librarian/2026-12-06.md "18:17" (both); research/realtyre_fable_2026-12-07/1_ilc.md, 3_hishands.md, 4_limitfirst.md, 5_instrument.md, 6_skeptic.md, 7_hisreplays.md, 8_hisinputs.md; realtyre summary_output.txt (head), summarize.js, analyze.js (series), per_corner_timeseries.csv (header); tech0/maprows.js → maprows.out (run this turn, laps A and B on TH's profile); t180-ai-driver 30fd82a59 lines/sections_ls2.json; car21-B car21s/ps.out
NEXT: librarian reads it now; the build waits on 0a (C's stationary arm) and the chair's order
