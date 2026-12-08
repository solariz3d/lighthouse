# The real-tyre AI: synthesis of eight Fable agents, 2026-12-07 ~18:20 D

At his 18:04 ("stop future laps ... spawn in fable agents ... WE NEED THE REAL TIRES") and 18:07 ("get them on my driving like you said to see my best telemetry"). Eight read-only Fable agents; each return is kept in `realtyre_fable_2026-12-07/` (1 ILC, 2 research, 3 his hands, 4 limit-first, 5 instrument, 6 skeptic, 7 his replays, 8 his recorder inputs). His lap data and the parsers stay off git, at `C:\consonance-scratch\realtyre\`. The librarian wrote this file.

## What the day got wrong (6 skeptic; forces-B §1; aisteer-C §0)
- **The "real-tyre" cars were never on AC's tyres.** The car author's opponent mode (script_opponent `:1891-1928`) turns AC's tyres and brakes off (ForcelessTyres) and moves the car with four scripted hub forces (a lift PID, linear grip, 20 kN drive at any gear, a brake). car22/23 replaced the grip force with B's reading of his tyre file; the drive still ignores gear. car21 runs on the same scripted model.
- **The reason for it:** on an AI-slot car, CSP does not move the car's own steer joints (C: `wa` 0.000 under 4.36° servo changes). So with AC's real tyres, a separate AI car cannot steer. No route has been shown; one untested candidate (R1: set the joint lengths from his physics script) and one working route outside his single-player session (R2: a LAN client's car 0) remain.
- **The emulated car does not answer like his:** yaw per column 1.5-2.1x his, yaw lag different, body angle per turn rate ~6x smaller at matched speed and g (P §28.1, replay-C §2, drift-C §3). No driver law could have made it slide like him.
- The score was against car21's line, never against his laps.

## How he drives it (7 his replays, lap A 1:28.534 and five more; 8 his recorder, 7 Bus Stop and 6 Chicane passes; his 18:14 words)
- **Builds the angle off the power:** brake (full, 0.7-1.7 s) or lift with the column into the corner; the nose turns 50-85 °/s faster than the path; 0.4-0.7 s gives 40-55°. The same brake drops him 1-3 gears ("i also brake to get into a lower gear sometimes while weight transferring", his 18:14).
- **Catches it with the throttle:** full gas brings the yaw rate down to the path's turn rate within ~0.2 s.
- **Sustains it with the column INTO the turn:** at full gas the angle would bleed 20-50 °/s; full lock in nearly cancels it (−11 °/s).
- **Tops it up** with 0.1-0.2 s lifts; **flips** with opposite full lock on full gas; countersteers only at Cup Corner's exit.
- **No clutch press:** every dip is within 0.3 s of a gear change. All four wheels follow the travel direction, so the tyres run only 12-20° of slip at 45° body angle: the angle has almost no restoring moment and is the running sum of (yaw − course), with the throttle as its brake.
- car21 does none of it: brake ≤ 0.16, gas 0.4-0.9 through entries, column within ±0.33, gear 6 all lap. P §35: car21 loses 6.57 s of its 10.35 s while sliding at part gas.

## The plan
**Step 0, three parallel reads; one short AC run:**
- **0a, the gate for everything (C, one stationary AC arm):** R1, can his physics script set an AI car's steer joint lengths so `wa` moves on AC's own tyres? If yes, a separate AI car runs his real car (tyres, brakes, gearbox, engine, controller), and the emulation is dropped.
- **0b, the plant check (P, offline):** set the car23-family records beside his replays: body angle against turn rate, yaw per column, angle growth by pedal state (7's table). It says how far the emulated car is from his, which matters only if 0a fails.
- **0c, the driver spec (B, offline):** his technique as a driver: reference = his lap A by row (column, gas, brake, gear, speed, course, yaw, body angle); feed-forward from it with a capped trim on course and yaw error, never on body angle (3); the phases above as the structure (brake+downshift → catch on full gas → column-in sustain → lift top-up → flip); pass-to-pass learning of the trim (1); speed yields when the grip budget binds (4). Scored against HIS rows, not car21's.
- **The instrument (O builds, offline):** one law per pass (cphys `reset` advances the arm) and one per car, so a run tests many arms (5).

**Step 1 depends on 0a:**
- **0a yes:** build the driver on the real car, a separate AI slot. First run: his lap A inputs replayed by row with the trim at cap 0 / 0.15 / 0.30 as three arms over the opening section, scored against his replay.
- **0a no:** the true-same-car options are (i) the benchmark lap driven from the player's seat on his real car (a ghost to chase), or (ii) a LAN client. Separate AI cars on track then stay on a scripted model fitted to his replays (7 has slip ratio, ndSlip and load per wheel) and checked against them, and he decides whether that is close enough.

**car21 (the field):** the same technique (brake + downshift entry, full gas in the low gear) aims at its 6.6 s, and it drives its real gearbox if its drive force can be geared. After the real-tyre gate.

## Falsifiers, registered before any of it runs
- 0a: `wa` stays 0.000 under a joint-length command on an AI slot → R1 is dead.
- 0c / Step 1: the trim sits on its cap on more than 30% of rows, or the body angle differs from his by more than 10° on the sliding rows, or the cap-0.15 arm leaves before his Bus Stop entry → his inputs do not carry the technique onto that plant.
- The technique reading (7, 8): if on his laps full gas does not reduce the angle's growth rate at matched column, the "throttle is the brake on the angle" reading is wrong.
