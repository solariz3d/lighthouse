# Fable reader 3: the nose swing, and a smooth steer without lag (2026-12-07, D)

The librarian asked for this read at his word (05:51). His eyes, earlier the same night:
- "the steering lets me see how janky and not smooth it still is";
- "the twitchy twerk steering kept it on the track better even if the turning looked ass".

The reader was a read-only Fable subagent. It ran no AC. Its scripts are in `C:\consonance-scratch\lib-fable\steer\`.

## Finding
Checked on the records, except where marked inferred.
- **The swing is the nose against the direction of travel, near 1 Hz.** Of its variance, 92% is under 1.2 Hz and 0.7% is in
  2.5-7 Hz. The band figure of about 3.4° is mostly leakage from below 2 Hz.
- **It follows the written steer.** In 0.4-7 Hz, 87-97% of it is coherent with 203, on car16, car18b and car19.
- **The rear drift loop makes the gain large.** The rear wheels get only kP × the nose error, so the nose has to swing out
  before the rear follows. The static gain is (0.6+kP)/kP: 4 at kP 0.2. A second-order fit gives R² 0.93-0.94 at 1.4 Hz with
  damping 0.5. In steady state the rear already runs at 0.87 × the front.
- **The 18 reversals/s of 203 are not the cause.** The road is partly coherent; its share is not separated.
- **Why the output filters failed (inferred):** the nose's gain sits at 0.4-2 Hz, where line-holding lives. A cap slow enough to
  calm the nose removes the steering with it, which is P §15's 1.15 s.

## The proposed change, one line
In the profile driver's updateSteer, after the PID, in drift modes 0 and 1 only:

    driftOffset = clamp(driftOffset + 0.87 * FRONT_STEER_GAIN * steerNormalized, -1, 1)

- **Expected nose, inferred:** about 2.1-2.5° on the reader's band, against 3.40° now.
- **Expected lag, inferred:** about 0.05 s earlier than car16's law, not later.
- **Not modelled:** the closed loop, and about 5% less cornering thrust.

## Falsifiers, for one run of car16 with only that line
1. The plant: frf.js straight-mode gain at 0.4-0.8 Hz stays above 2 rad per unit (now 3.0-3.2).
2. The source: smooth706.js nose p2p stays at or above 3.4° over the whole record, while the gain did fall.
3. The lag: exit706 shows the car later than car16's law, or it leaves the road at rows 3103-3156.
