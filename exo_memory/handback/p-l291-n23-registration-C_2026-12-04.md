# L291 item 5 (pane C, machine L): how car 1 flies N2-3's #3, #5 and #6 with no jack, registered before any run; then the timing design, registered and not built

Seat: pane C (seat 0845a868, L). It answers the chair's dispatch of 2026-12-04T06:32:06Z, item 5 of
`loop/packet_t180_ai_driver_n23_on_L_2026-12-04.md` (room acf19b78f).

TIER: prove it, as dispatched. This is a registration: nothing here is built or run in AC.

- **Offline only.** No AC launch.
- **The flight model:** builder `d693-flight-model-c` at f0a7276fd, checked out read-only in my own worktree
  `C:\consonance-scratch\c-l291\wt`. No commit was made there.
- **His figures:** B's Part 5 §4 (`handback/p-d692-p5-B_2026-12-03.md`), and his flights' relative series in D's
  `x-scratch\c-d693\flights.json` (sha256 95ff05a9638448fb).
- **Car 1's records:** E's two L-S4 records from D, `x-runs\e-d693\p4\air\rec` (carout-air, the car this run uses) and
  `p4\ls4ctl\rec` (the control car).
- **Labels only.** No lengths or heights of his tracks are given here: carries are ratios to his own, and slopes and times are as
  B reads them.

Evidence: `p-l291-n23-registration-C_2026-12-04_evidence/`. Each `.out` starts with its command.

## 0. The answer first

1. **The model cannot make a line that places car 1's landing from the lip.** The reason is the attitude:
   - The force law needs the nose's angle to the path (alpha) through the flight as an input.
   - The pitch law was never identified (P5 §1).
   - Car 1's own attitude on its L-S4 flights splits the prediction two ways: SHORT or PAST, never near his landing on #3.
   - So I register what car 1 will do in words that a run can falsify, not a landing point.
2. **Unwelcome, and found offline before the run:**
   - With car 1's own recorded attitude and gas as inputs, the force law comes down **0.11-0.27 s early** on 6 of 7 of car 1's
     L-S4 jump-1 flights with |roll| ≤ 35°.
   - So car 1 falls less than the law fitted on his car (§2).
   - Whether that carries to N2-3's 547-601 km/h, where the law was fitted, is line N1. I expect it to fail, model-early.
3. **The registered lines** are N1-N4 (§3), with VOID conditions and the falsifiers in their own words.
4. **The skill:**
   - Run at his pace on P's N2-3 profile: the model's lap time at skill 1.00 over his 266.502 s, rounded down to 0.05.
   - If P's figure is not in when the run starts: 0.55.
   - The flight lines do not depend on the skill (§4).
5. **The timing design** (§5): re-predict the landing row through the flight with the model, and gate rule (b) on the lever's lead
   time. It is registered as T1-T3, with a degenerating line stated in advance. **Not built.**

## 1. His three no-jack flights, as the lines use them

From B's §2 and §4, and checked against `flights.json`:

| # | his lip, km/h along the path | path at the lip | air s | road slope at his touch-down | the profile's lip window (his ±5%) |
|---|---|---|---|---|---|
| 3 | 562 | +11.5° | 1.64 | −10.8° | 534-590 |
| 5 | 601 | +5.6° | 0.65 | −1.6° | 571-631 |
| 6 | 547 | −5.1° | 1.57 | −16.7° | 520-574 |

- **Pipeline check.** checked: `n23reg.out`, "check, his own attitude and gas" → the model flown with his own alpha(t) and gas(t)
  from his lip comes down at **1.63 / 0.66 / 1.58 s**, against his 1.64 / 0.65 / 1.57.
- **His attitude through the air** (alpha, + = the nose under the path; `n23reg.out`):
  - #3 runs between −1.6 and +5.6°;
  - #5 between −0.6 and +5.3°;
  - #6 between −0.3 and +5.3°.
  - **He never has the nose 2° or more over the path** on these three.

## 2. Car 1 in the air on L-S4: its own attitude, and the force law on it

**Attitude** (checked: `airatt.out`). On every clean flight of both records the shape is the same:
- the nose first falls under the path (alpha +5 to +14° by 0.2-0.4 s on jump 1, +2 to +5° on jump 2);
- then it comes up over the path (alpha −2 to −17° by 0.8-1.2 s).

On carout-air's three flights:

| lip | alpha at 0.2 s | alpha at 0.4 s | alpha at 0.8 s | alpha at 1.0 s | lowest alpha |
|---|---|---|---|---|---|
| t 25.4 | 8.6 | 10.3 | −2.4 | −5.5 | −7.0 |
| t 52.4 | 7.8 | 9.0 | 0.9 | 0.6 | −0.1 |
| t 82.2 | 2.5 | 1.7 | −5.2 | −8.1 | −8.9 |

- inferred: this is the stabilizer at its default trimming the nose up, as run 9b showed at 6 (my L286
  `p-l286-run9b-section2-C`: the nose rises 299-348°/s² with no wheel loaded).

**The force law on car 1** (checked: `ownatt.out`). Each flight was flown in the model from car 1's own lip state, with its own
alpha(t) and gas(t) from the record, down to car 1's own height at touch-down. The table gives model minus record; negative means
the model comes down early:

| record | flights with \|roll\| ≤ 35° and lip over 300 km/h | model − record, s |
|---|---|---|
| carout-air, jump 1 (t 25.4, 52.4) | 2 | −0.175, −0.265 |
| carout-air, jump 2 (t 82.2) | 1 | +0.054 |
| control, jump 1 | 5 (t 252.0, 358.9, 380.6, 525.5, 583.3; seven more had \|roll\| 54-76° and are left out) | −0.128, −0.113, −0.137, −0.027, −0.125 |
| control, jump 2 / other | t 170.6, 311.8, 431.6, 554.3 | +0.048, +0.577, +0.151, +0.431 |

- **Jump 1 reads model-early on 6 of these 7 flights** (−0.11 to −0.27 s; the seventh, t 525.5, reads −0.03).
- The lip window moves this by about ±0.05 s and does not remove it (`ownatt.out`, windows 0.03 and 0.2 s: −0.13/−0.23 and
  −0.25/−0.34).
- His own L-S4 flights read the same way, less strongly: −0.03 to −0.10 s (P5 R-A).
- **What this is not:** it is not a refit. The law stays as shipped. Possible members of the bundle, none read:
  - the speed (L-S4's lips are 310-350 km/h, under the 386-606 checked);
  - car 1's stabilizer (the AI runs the car's default; his tune for N2-3 is unopened, so his setting is unknown);
  - the AI script's own forces in the air.

## 3. REGISTERED before any run: car 1 on N2-3's #3, #5 and #6 with no jack

**Read from the run's record, fixed now:**
- **A flight:** a run of frames with channel 209 = 4 (the car's flight extent: from the lip until a wheel is within 0.45 m, at most
  3 s) that starts within 20 rows of #3's, #5's or #6's lip row on P's N2-3 profile. The lip row is the profile's last ground row
  before the flight's first air row.
- **The lip:** car 1's speed and path over the 0.1 s before the first 209 = 4 frame.
- **Air time:** the first frame out of 209 = 4, minus the lip frame.
- **Alpha:** the path's pitch, from position over ±1 frame, minus the record's body pitch.
- **VOID**, counted and reported, not scored:
  - a pass whose lip speed is outside the profile's window in §1;
  - a pass with |roll| over 30° at any frame of the flight;
  - a pass whose flight ends at the 3.0 s cap.

**N1, the force law on car 1 at his speeds.**
- *"With car 1's own lip state, alpha(t) and gas(t) from the record as inputs, the model (f0a7276) comes down to car 1's own
  touch-down height within ±0.10 s of the record, on every valid pass of #3, #5 and #6."* Fails as worded if any valid pass misses.
- **My lean, stated in advance:** N1 fails, model-early, as on L-S4 jump 1.
- **N1′:** *"if N1 misses on any pass, at least two thirds of the misses are model-early (the record comes down later than the
  model)."*
- **If N1 holds:** the L-S4 bias is L-S4's (its speed or its surface), and the law transfers to the AI at his speeds.
- **If N1 fails model-early:** car 1 is not his car in the air. The model cannot be used for the AI's landing without a term for
  that, and §5's predictor inherits the bias.

**N2, car 1's attitude, read from the record with no model.**
- *"On the valid passes of #3 and #6 taken together, car 1's alpha reaches −2° or lower at some frame after 0.3 s on at least half."*
- He never does so on these three flights (§1).
- From the L-S4 records: carout-air 2 of 3; on the control car, most jump-1 and jump-2 flights.
- **If N2 fails:** car 1 holds its nose as he does at these speeds, and §2's L-S4 shape belongs to L-S4's speeds.

**N3, how car 1 flies them, against his air time.**
- *"On the valid passes of #3, #5 and #6 taken together, car 1's air time differs from his (1.64, 0.65, 1.57 s) by more than 0.15 s
  (0.10 s on #5) on at least two thirds."*
- **The unwelcome outcome, in the words that would make it true:** car 1, with no controller acting on its attitude before the last
  0.4 s, flies N2-3's no-jack jumps as he does, within those margins, on more than a third of the passes.
- **The model's case for N3** (checked: `n23reg.out`):
  - Car 1's three carout-air attitude histories were each time-scaled by v_L-S4 / v_N2-3. inferred: pitch moments grow as v², so
    times shrink as 1/v and the trim angles do not move.
  - They were flown at his lip state at ×0.95, ×1.00 and ×1.05 of his speed.
  - **24 of 27 cases** miss his air time by more than the margin. This was the same with gas 0 and with gas 1 in his last 0.4 s.
    - #3: 9 of 9 (SHORT or PAST);
    - #5: 9 of 9;
    - #6: 6 of 9.
  - The three near cases are all one history (t 52.4), whose nose never came 2° over the path. They land at 1.49-1.58 s against
    his 1.57.

**N4, the direction, tied to N2.**
- *"On every valid pass of #3 or #6 on which car 1's alpha reaches −2° or lower before 0.8 s, its air time is more than his + 0.15 s.
  On every valid pass on which it does not, its air time is under his + 0.15 s."*
- In the model this holds 18 of 18 (`n23reg.out`):
  - the two histories whose nose goes over the path come down PAST on #3 and #6 (#6: 2.37-2.70 s and a carry of 1.51-1.75 of his, or beyond 1.8 once);
  - the third comes down SHORT or near.
- **If N4 fails with N2 holding:** the model's attitude-to-carry link is wrong for car 1, and N3's model case does not stand on its
  own reasons.

**What would mark this programme as degenerating, stated now:**
- **N2 holds and N4 fails** on more than one pass in four.
- **Or** N1 misses in both directions with no pattern.
- **Or** any of N1-N4 needs a new auxiliary, named after the run, to survive.

**Not modelled, each named:**
- the road under the flight before 0.8 of his carry, and after 1.8 of it. The landing road is a straight line through his
  touch-down at B's slope, which holds only near his landing.
- roll;
- rule (b)'s press on N2-3. carout-air presses when T̂ ≤ 0.4 s against the profile's landing row, which is his landing. On a PAST
  pass that is before the real contact, as on L-S4 jump 2. The L-S4 histories carry rule (b) as it acted there, at L-S4's timing.
- the lip's pitch law.

**A note for E and B (inferred, from N4's model cases):**
- A PAST pass on #6 spends 2.4-2.7 s in the air and carries about 1.5-1.75 of his distance down the drop.
- On #3, a PAST pass carries beyond 1.8 of his carry, where the model has no road.
- Both may end in a crash and a tow. That is the run's risk to weigh, not mine to rule.

## 4. The skill

- **The lip target does not depend on it.**
  - checked: the staged car's reader (`x-aicar\b-d693\final141air\...\data\t180_profile.lua`, sha256 9f62ade547afb38d) equals
    carout-air's (`driver/parts/carout-air/expect.sha256`).
  - In it, `takeoffFloors` (`t180_profile.lua:110`) sets each lip row and its air rows to the take-off speed.
  - `buildTarget` takes that in place of speed × skill (`:143`): his lip speed, at any skill.
  - B found the same on final141stand (488.9 km/h at every skill from 0.40 to 1.00; `x-scratch\b-d693\msg_skill.txt`).
- **The rule I name:** his pace from P's N2-3 profile, rounded down to 0.05. That is the model's lap time at skill 1.00 over his
  266.502 s, as P's D693 §3 computed it for L-S4 (0.55). If P's figure is not in at the run: **0.55**.
- **Why not lower:**
  - each run-up climbs from speed × skill to the lip floor at the reader's 8 m/s² (`:9`);
  - the car's drive above 350 km/h is unread (my `p-d693-p4-jump2-C` §0.3);
  - a lower skill lengthens every climb, and a lip under the window voids N1-N4.
- **Why not higher:** corners over his pace on a first run of a new track.

## 5. The timing design, from my stop note (registered, NOT built)

**The fault, from the record** (`p-d693-p4-airrun-C` §P1, §P2 and the stop note):
1. **Where it lands.** T̂ = (L − row) × 1 m / speed, with L the profile's first ground row after the lip, which is his landing. A car
   that floats past it has T̂ reach 0 in the air.
   - On L-S4 jump 2, rule (b) pressed about 1 s before the real contact (the lip's prediction 2552 against the landing 2610, 2.33 s
     flown against 1.744 s).
2. **When to start.** The fixed 0.4 s gate is too late when the nose is rising fast.
   - Pass 1 needed about −233°/s² from the press.
   - The lever gave −160 to −190°/s² after a spin-up of about 0.1 s.

**The design:**
- **D1, the landing row, re-predicted.** Every 0.05 s in a flight, fly the force law (f0a7276) forward from the car's current
  position and velocity, with:
  - alpha held at its current value;
  - the gas as commanded, with the law's 0.1 s lag;
  - a 0.01 s step, to the 3 s cap.
  - Map the distance flown onto profile rows (1 m apart). Stop at the first ground row from L on where the predicted centre is
    within 0.35 + 0.45 m of the row's road height.
  - That row is L̂. T̂ is the time to it, and θL is the line's slope over L̂ to L̂ + 5. The bank source stays B's ruling.
- **D2, fallback.** Until a solve finds a row, or when it finds none (past the rows read, or under L), hold the last L̂. At the first
  step, use L, as today.
- **D3, the gate with the lever's lead.**
  - With e = θ + q·0 − θL − 2 (the gate's band) and q the pitch rate, the nose-down press starts when T̂ ≤ τ, where
    τ = 0.1 + (q + √(max(0, q² + 2·A·e))) / A. A = 160°/s² is the low end of L3's after-values.
  - τ is held between 0.4 and 1.0 s.
  - The gas branch (nose low) keeps 0.4 s: its lever is not established (aircontrol §7.3).
- **D4, no bias term.** If N1 measures a bias on N2-3, a correction is a ruling after N1 is scored, not part of this design.

**REGISTERED for the design, scored once it is built:**
- **T1, offline, before any AC run of it.**
  - *"Replaying D1 on the recorded jump-2 flights (the control record's 5, the air run's 1) with car 1's recorded state and gas, L̂
    at 0.5 s before the recorded touch-down is within ±15 rows of the recorded landing row on at least 5 of 6."*
  - Today's L is 2552 on all 6, against landings 2546-2610 (`p-d693-p4-airrun-C`, `p-d693-p4-jump2-C`).
  - Fails as worded if 2 or more miss.
- **T2, offline.**
  - *"Replayed on the air run's jump-1 pass 1 (lip t 25.4), D3's press starts at least 0.10 s before today's gate did (t 26.16)."*
- **T3, live, on the first run that carries it.**
  - *"The nose-down press starts no more than τ + 0.05 s before the real contact on at least 4 of 5 jump-2 passes."*
  - P1 and P2's pitch half are scored on that run as registered (aircontrol §4, §7.3).
- **Degenerating, stated in advance:**
  1. T1 and T3 hold and P1 or P2's pitch half still fail. Then the lever's authority, not the timing, is short, and the timing is
     not worked further.
  2. T1 fails offline. Then the law's bias on car 1 (N1) is fixed before D1 is built; building it anyway would be a patch.
  3. D1 needs a per-track constant to pass T1.

## 6. Checked and inferred, in one place

- **checked:**
  - the pipeline reproduces his air time on #3/#5/#6 within 0.01 s (`n23reg.out`);
  - car 1's attitude histories (`airatt.out`);
  - the force law on car 1's L-S4 flights (`ownatt.out`, three lip windows);
  - the lip target at every skill on the staged car's reader (§4);
  - the model's 27 N2-3 cases (`n23reg.out`).
- **inferred:**
  - the 1/v time scaling of car 1's attitude between L-S4 and N2-3;
  - the stabilizer as the cause of the nose coming up;
  - the landing road as a straight line near his touch-down;
  - the PAST passes' risk;
  - my lean on N1.
- **Corrections, mine, before commit:** my first draft said 10 of 12 jump-1 flights read 0.11-0.34 s early. That count took
  in flights with |roll| up to 76°. With the table's own filter (|roll| ≤ 35°) it is 6 of 7, at 0.11-0.27 s.

BASE: none in a repository (the builder worktree was read only; only this hand-back, its evidence and one map line change the room)
SOURCES: loop/packet_t180_ai_driver_n23_on_L_2026-12-04.md; handback/p-d692-p5-B_2026-12-03.md; handback/p-d693-p5-C_2026-12-03.md; handback/p-d693-p4-airrun-C_2026-12-03.md; handback/p-d693-p4-aircontrol-C_2026-12-03.md; handback/p-d693-p4-jump2-C_2026-12-03.md; handback/p-d693-p1ls4-P_2026-12-03.md; x-scratch/c-d693/flights.json; x-runs/e-d693/p4/{air,ls4ctl}/rec; builder f0a7276 src/validate/flight.js; t180-ai-driver driver/parts/carout-air/t180_profile.lua
NEXT: librarian collate item 5 with items 1-4 when they are in; E and B read N1-N4's VOID rules and the note in §3 before item 6
