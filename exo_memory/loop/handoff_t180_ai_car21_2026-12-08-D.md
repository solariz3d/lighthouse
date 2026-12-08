# T-180 AI, car21 line: where it stands, 2026-12-08 06:2x D (librarian), under the usage hold

His 06:26: "we are 20% away from using up our whole week usage till friday afternoon". The room is held: no orders until he says.

## What works
- Plain car21 (arm c21) laps TH and lands the jump. It is the base. Lap ~101-102 s vs his lap A 88.534 s, ideal 87.861 s (P envelope, 360049392).

## What tonight found (each with its hand-back)
- The 12-14 s gap is the car, not the driver's inputs: car21b's input edits moved tenths (P §38, 4f01c16d6).
- car21's slides drag ~1.7x his: wheels turned past peak with grip held at the cap (C grip §0, 9316ce0ef).
- That drag is what holds car21 ~40 km/h under its own speed target. Remove it and the car drives AT the target and overcooks the first crest (P §40, 9e2e25c18; C §10.8, dd927dd1d predicted it). Any drag fix needs per-corner target speeds from what the crest can carry, on the MEASURED load.
- Gears: car21 runs the engine from 6th always (his "barely revving"); he is in 6th 1.4% of the lap (B §11.9, 88018ca41). The geared drive works, but D.stepDown steps INTO gears he never drives and AC never shifts out of first; fix (a)+(b) named, red bench row G3 at driver e429d5e6f (B §12.10, 9bc4e0d7f local).
- Braking: car21's brake grows with speed; his pedal fed to it brakes ~4.9x as hard as he does. Feed his deceleration, not his pedal (C §10.4-10.5).
- Sliding where he drives straight: 3.9-4.7 s a lap, worst sections 13, 22, 21, 17, 9, Cup Exit (P §39, 5e67dbc43). The gate (setpoint 0 under his 10°) crossed the crest safely alone (P §40).

## The ladder for the next session (one change at a time on c21; each must lap TH clean before the next)
1. Gears: B's (a)+(b), G3 green, G1 amended. Arms: gear vs c21. Fixes the revs he hears.
2. The angle gate. Arms: gate vs c21. Check the spin P saw at rows 5150-5199 on the gate pass.
3. Braking by his deceleration.
4. Grip (V3, law to cap at his peak) ONLY with targets re-derived on the measured load; C's falsifier (rows 200-320 given/asked >= 0.9 per bin).
Score each against lap A, the ideal and the envelope (P). No stacked builds.

## Open for him
- Wipe the suction figure and his mass from public git history, or current files only? (asked 05:36; current files are clean, count 0, 4e9d530d4)
- Where his TH setup is saved, if any (B §10.7 found none).
- Local, unpushed: B's cce3561d5 and 9bc4e0d7f; the librarian's notes since 2a46e96df.

NEXT: the chair routes step 1 to B when he lifts the hold
