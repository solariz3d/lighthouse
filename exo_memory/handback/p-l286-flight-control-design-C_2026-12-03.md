# L286 design note (pane C, L): a flight control for the AI's car, built on how he flies a jump

Seat: pane C (seat 0845a868, L). It answers the chair's order of 2026-12-03T12:10:00Z, "Ruled 06:1x", C's item, in
`loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md` (librarian 49d7230).
- TIER: check it (a design note).
- **A note, not code. Nothing is built.** B reads it before anything is built. No car code is in it; the car's lines are cited by
  file and line in `carout-pub/b_d691_t180_ai/data/` (B's scratch), as in my flight read.
- The track is "L-S4" here.

**Built on:**
- my flight read and its ADDED section: `handback/p-l286-flight-read-C_2026-12-03.md`, with the correction in §7 below;
- P's read of his flight over L-S4's first jump: `handback/p-l286-ls4-flight-P_2026-12-03.md`, room 7d86d4a25;
- run 8 as collated: packet "Collated 06:1x: run 8";
- A's jump-window read: `handback/p-l286-jumpwindow-A_2026-12-03.md`, d19df406f;
- the setups note: `research/ac_setups_for_ai_cars_2026-12-03.md`;
- his words at 05:59 (packet :1155-1157).

## 0. The design in one screen

**His method, in his words:** "Usually each track with jumps makes you lock in an aero setting, then if it needs, you use the turbine
to modulate your pitch to land as smooth as possible."

So there are two levers, set at two different times:
1. **The trim: the stabilizer (`WING_1`), chosen per track before the race.**
   - It sets the attitude the car drifts to in the air with no press.
   - It is AC's own wing. A car script cannot move it during a race (§4).
2. **The active lever: the turbine's pedal (the clutch).**
   - A press pushes along the nose from 0.77 m above the car's centre, so it can only turn the nose **down**.
   - Letting the jet down to idle removes that moment. That is the only nose-up move the controller has; the rest of nose-up comes
     from the trim.
   - So the trim is set so the unpressed car would end a flight nose-high, and the press brings it down onto the landing. That is
     his order of operations.

**What his flight looks like** (P §3, his first jump on L-S4, from the ghost; no throttle in any file):
- the lip at 485 km/h, nose +7.8°;
- 0.9 s in the air, 120 to 135 m;
- **the nose falls steadily, about −25°/s**, from +7.8° to −14.5°, slowing near the end;
- the body is 4 to 11° nose-down of its own flight path throughout;
- at touch-down **the flight path meets the landing road within about 2°**, and the nose is about 7° steeper than the road;
- the fall is 4 to 5 g down, not 1 g;
- the speed rises 486 → 495 km/h in the air, so a forward force beats drag (inferred by P: throttle on).

**The AI's car today** (my read; run 8):
- it reads no attitude, holds the last ground gas and steer 0, never presses the clutch (`script_opponent.lua:787-789`, `:822`);
- its throttle is halved off the ground (`script.lua:215`, `:242`), which his installed car does not do;
- it flew the ladder's jump at 583 to 595 km/h, under the window (B is fixing the run-up), landed straight, and **bounced into a
  second flight of 40 to 55 m every time**.

## 1. What it reads

All from what the car script can already read, as the AI's script does today (`script_opponent.lua:147`, `:220`, `:238`, `:248`,
`:726`; the ray at `:45`, `:448`, `:679`). Each is computed every physics step while the controller is armed (§3).

| quantity | from | note |
|---|---|---|
| **body pitch θ** | the car's look vector against the world's up | nose-up positive; the sign is checked on the first run (§5, R0) |
| **pitch rate q** | the angular velocity about the car's side axis | same sign as θ |
| **flight-path angle θp** | the velocity's vertical part against its horizontal part | so the attitude relative to the path is θ − θp; his is −4 to −11° |
| **height h** | the ray straight down from the car, as `:679` does, up to its range | with the vertical speed, the time to contact |
| **the landing road's slope γ, and its height** | the profile's rows ahead: the landing row is the first row past the flight's air rows (`t180_profile.lua:117-123` finds it); γ is the rows' rise over their run for the first ~10 m past it | the CSV carries x, y, z per row (`t180_profile.lua:76`). Where a flight is long, the road under the path is not the landing (P: L-S4's first jump passes 22 to 36 m over another road), so time to contact uses the landing row's height, not the ray, until the ray finds a surface within 2 m of that height |
| **roll φ** | the car's up vector against the landing road's up | the landing road's up from the rows' run and the stored road up (`script_opponent.lua:779`) where the car drove before; flat where neither gives one |
| **time in the air predicted, T** | the lip speed, the landing row's distance and height, at the fall measured for that car (run 8: 3.9 to 4.1 g; P: 4 to 5 g) | sets the pitch schedule below. **Not 1 g**: both cars fall at about 4 g. The cause is unread |

## 2. What it commands

**The pitch command is one number, a press p from 0 to 1, from the attitude error:**
- **The target attitude** is a schedule from the attitude at the lip to the touch-down attitude, over the predicted time T.
  - The touch-down attitude is taken from his flight: **the nose 7° steeper than the landing road (band ±4°), with the pitch rate
    under 10°/s at contact.** His rate near the end was about −1° a sample, ≈ −8°/s.
- **The error** is the body's pitch against the schedule, plus a rate term against the schedule's rate (a PD).
  - **Nose above the schedule:** press. p rises with the error and saturates at 1 at about 10° of error. The gains come from the
    measured authority (below), not from guesses.
  - **Nose at or below the schedule:** no press, and the gas to the floor of the jet. That leaves the jet's least moment.
- **How p becomes pedals** (the car's own throttle law, `script.lua:221-242`):
  - The clutch pedal sets the turbine's throttle floor at the pedal's travel to the power 0.2 (`:224`, `:227`). So a wanted
    throttle T needs a pedal of T⁵.
  - Past 0.95 of travel the afterburner lights at full (`:240`, "Afterburner Level" 10).
  - The gas alone gives at most 0.4 × gas (`:225`, `:229`).
  - In the air both are halved by `:242`, but the afterburner is not (`:241`).
  - So the press is: **the clutch, as T⁵, for p up to 0.95; the afterburner by holding the pedal past 0.95 at p = 1;** the gas
    stays at the ground value it had, unless the nose is low.
  - The clutch is written back to 1 (released) before contact (§3). On this car the wheels' drive is the script's own hub
    forces (`:66-72`); whether a pressed clutch at contact changes them is not read, so it is not allowed.
- **Roll: the steer.** `script.lua:485-491` turns the steer into ±100 N at ±10 m, up to ±2,000 N·m of roll, scaled by
  1 − suctionMult, so full only past about 2 m of ride height.
  - A PD on φ against the landing road's up, with the steer limited to ±1.
  - inferred: the roll inertia from `car.ini:14-15` (850 kg, box 1.5 × 0.8 × 3.8 m) by AC's box rule is ≈ 205 kg·m², so full
    steer is ≈ 9.8 rad/s² of roll.
  - The sign is checked on the first run (R0). The steer has no yaw effect in the air: the wheels touch nothing.
- **Not commanded:** the brake (in the air it only zeros the gas, B's read) and any torque by script. The AI's script can add a
  torque, as the tow does (`script_opponent.lua:726`). Using one to fly would be a hand from outside the car, not a driver, and
  **is not part of this design**; if it is ever wanted, that is his call.

**The authority, sized (inferred; measured in the first test):**
- the pitch inertia by AC's box rule: 850/12 × (0.8² + 3.8²) ≈ **1,068 kg·m²**;
- the afterburner in a straight flight: 6,000 N × 0.6, because `script_turbojet.lua:125` and `:136` scale it by the slide-angle
  factor, which is 0.6 at no slide. That is 3,600 N, ≈ **2,772 N·m nose-down**, ≈ 2.6 rad/s²;
- the core thrust's moment: 0.77 m × the core force. The car's published thrust (channel 9, `script.lua:251`) is the core force ×
  that same 0.6 (`script_turbojet.lua:130`), so **the applied core force is channel 9's thrust ÷ 0.6** in a straight flight;
- the stabilizer at 808.3 km/h: about **1,405 N·m per click** (my flight read §2), ≈ 1.3 rad/s² per click.

What follows (inferred):
- **On the ladder's jump (0.32 s in the air in run 8) the press can turn the car only a few degrees** (2.6 rad/s² for 0.3 s from
  rest, ≈ 7°, before the lag). There, the trim and the lip decide the landing.
- **On a 0.9 s flight like his L-S4 first jump the press is worth tens of degrees.** That is where his turbine work shows.

## 3. When it acts, and the landing: no second flight

**Armed** when the driver is in a flight (channel 209 at 4): the profile's air row and no wheel within 0.45 m
(`script_opponent.lua:586-588`). Disarmed at contact. Re-armed only by the profile's next air row, never by a bounce.

**Three phases:**
1. **The flight** (§2).
2. **Before contact:** when the time to contact is under about 0.15 s, or the ray finds the landing surface within 1.5 m:
   - the press is released, and the gas returns to the profile's value for the landing row, so no moment or thrust step arrives
     with the contact;
   - the steer stays on roll until a wheel is within 0.45 m.
3. **Settle, from the first wheel within 0.45 m, for 0.5 s or until all four are loaded for 3 samples in a row:**
   - no clutch, the profile's gas, no brake;
   - the steer from the profile driver, rate-limited, so a heading correction does not lift one side;
   - the stuck check's "no ground" timer runs as it does now.

**What the driver cannot do, said before the test:** the second flight may not be the driver's at all.
- The hover spring that catches the landing is a per-wheel push of 200,000 N per metre under 0.4 m, with kD 0.15 and no kI, capped
  at 80 kN and push only (`script_opponent.lua:31-37`, `:45-48`).
- inferred: with mass 850 kg on four such springs, that is ≈ 4.9 Hz with almost no damping, so a landing's sink speed comes back
  as a rebound. The ground suction (`script.lua:427-456`) adds down-force within 2 m and turns to lift under its 0.4 m sensor
  reading (`:434`).
- The attitude control removes the rocking: one axle first, then a pitch kick. It cannot remove a vertical rebound; nothing the
  driver commands pushes the car down on a level landing.
- So R3 below separates the two, and **a rebound that survives a good attitude goes to B as a car change** (damping in the
  hover spring during a landing window). It is not tuned away in the driver.

## 4. How a stabilizer angle reaches the AI's car: the setup route (for E)

What is known:
- No script reads or writes `WING_1`. `ac.setScriptSetupValue` writes only script items (research note §3).
- AC runs an AI-setup step for every AI car: "Looking for AI setups in:", "Could not find any AI setup files", "AI SETUP FOUND",
  "Checking: WING_8" in the log (research note §2).
- Whether a user tune reaches an AI car, and whether its aero does, is unsettled; one forum summary says AI ignores aero.

**Three routes, in the order to try:**

| route | how | settles | risk |
|---|---|---|---|
| **A. the car copy's own wing** | E's harness places a car copy per run; set `aero.ini` `[WING_1] ANGLE` in that copy (6 today, −3 his) | no AI-setup unknown: the default setup is the copy's own | inferred: a `WING_1` setup item with no DEFAULT takes the aero angle as its default, and AC's AI step may still set wings ("Checking: WING_8"). **The route is good only if the check below reads it.** It also changes the wing on the ground, so the run-up's speeds may move; the run-up is scored with the setting named |
| B. an AI setup file | `setups\b_d691_t180_ai\<track folder>\ai_default.ini` with `[WING_1] VALUE=` | whether AC's AI step takes a tune's aero | forum claims conflict; the log line "Could not find any AI setup files" should change |
| C. race.ini | `[CAR_1] SETUP=<name>` | whether a named setup reaches an AI car | unknown; `RACEINI_SETUP_SUPPORT=1` in CSP's manifest is unexplained |

**The check that makes any route count: the car reports what it got.**
- B adds one published channel, 210, the car script's own reading of `WING_1` (`ac.getSetupValue`, research note §3,
  `lib.lua:8824-8828`), and E records it.
- That reading is the setup value, not the wing in force, so the route is **confirmed only when channel 210 reads the set value
  AND R1's pitch difference appears.**
- E runs the route probe at the two ends, −10 and 30, on one straight, no jump: the pitch at speed on the ground differs, and 210
  reads the value.
- For E to answer, before route A is used:
  1. whether the harness can place two copies that differ only in `aero.ini`;
  2. whether 210 goes in the recorder beside 200 to 209, 8 and 9;
  3. whether B or C is tried first, if A fails.

**Per track, as he does:** one setting per track, carried by that track's car copy or setup file. Never changed in a race.

## 5. The test, and the registered lines

Each line is registered here before any of this is built. "His band" means the touch-down attitude of §2: nose 7° ± 4° steeper
than the landing road, and |q| under 10°/s at contact.

**R0. The signs and the route (the first run, before anything is judged).**
- On one ladder-jump run with the controller off:
  - channel 210 reads the set `WING_1` on every sample;
  - the recorder's pitch rises when the nose rises;
  - a press of the clutch in a flight, done once by a test switch, turns the nose down.
- **If channel 210 does not read the set value, the route has failed and nothing below is scored.** If a press turns the nose up,
  my statics are wrong and §2 is rebuilt before anything else.

**R1. The stabilizer is a lever (the ladder's jump, controller OFF, at 6 and at −3, after B's run-up fix: lip ≥ 786.9 km/h).**
- The pitch change from the lip to contact differs between the two settings by **at least 5°**, the same way on every crossing.
- inferred, the size I expect: at 808 km/h the 9 clicks between them are about 12,600 N·m, ≈ 11.8 rad/s². Over a 0.32 s flight
  that is tens of degrees if nothing opposes it.
- **If the difference is under 5° with channel 210 reading both values, the wing does not move this car in the air as my arithmetic
  says.** The design's trim lever is then gone, and the note is rebuilt on the jet alone.
- The sign (which setting is nose-up) is read here and fixes §0's trim rule.

**R2. The controller on the ladder's jump, at the setting R1 shows to be nose-up of the band.**
- On every crossing with a lip speed in the window:
  - the touch-down attitude is in his band;
  - the clutch press is above 0 during the flight;
  - the landing is within run 8's line, unchanged ("within 15 m of the CSV's last air row with |lat| under 0.5, and drives on
    with no stuck line").
- **If the attitude is outside the band on more than one crossing in four, the authority is not what §2 sized, or the schedule is
  wrong.** The record's channels 8, 9 and pitch rate say which.

**R3. No second flight.**
- After each contact, no span of more than 10 m with all four wheels over 0.45 m before the next air row of the profile.
  - Run 8 had 40 to 55 m.
- **If a second flight remains on crossings where R2's attitude is in the band, it is the hover spring's rebound (§3), not the
  driver's,** and it goes to B as a car change. No driver gain is tuned for it.

**R4. Against him, on L-S4's first jump.**
- Preconditions:
  - an AI line for L-S4 (E's read on an empty `ai` folder);
  - A's L-S4 profile with that jump's landing on the road level with the lip, which P found the walk misread (P §2: the walk's
    660 m marker points at a road 22 to 36 m below);
  - the setting he used there, −3, by the route R0 confirmed.
- **If the profile lands that jump on the road below, R4 is void**, and the void is A's to fix, not the controller's.
- On every crossing at a lip speed within 5% of his 485 km/h:
  - the body pitch is within ±5° of his at each tenth of the flight time;
  - the touch-down attitude is in his band;
  - the flight path meets the road within 4° (his: within 2°);
  - no second flight, as R3.
- His throttle is not in any file (P §0), so the press is not compared, only what it does. When a lap by him with E's recorder
  exists, the press is compared too.

**The abuse condition (the room's rule for a claim of progress):**
- The design is **degenerating** if passing R2 or R4 needs gains or targets set per jump after seeing that jump's record.
- The trim per track is his method and is allowed. Per-jump gains are not.
- Written now, before the first run.

## 6. What this note does not settle

- **What gives both cars a 4 to 5 g fall in the air.** The suction is off past 2 m, and the stabilizer at his −3 is small at 485
  km/h (≈ −430 N at the tail, inferred). The body wing (`aero.ini:4-24`, CL 0.68 at 0° on 2 m²) at 485 km/h is ≈ 15 kN, under
  2 g, if positive CL is down-force. Unread, and the schedule uses the measured fall, so it does not block the design.
- Whether his speed rise in the air is the jet (P's inference). Only a lap of his with the recorder shows it.
- Whether to remove the AI copy's off-ground halving (`script.lua:215`, `:242`) so the press matches his car's. It doubles the core
  thrust's authority in the air. It is a car change, B's, and the first test measures the authority with the halving in place.
- Whether a press of the clutch disturbs the AI's driven wheels at contact. Not read, so the design releases it first.

## 7. Correction, mine (to my flight read §2, also in the collation's sizes)

- **"The afterburner's full 6,000 N at 0.77 m is 4,620 N·m nose down" was too high for a straight flight.**
  - The afterburner's force is scaled by the slide-angle factor (`script_turbojet.lua:122-125`, used at `:136`). That factor is a
    lerp from 1 to 0.6 by |cos slide|, so at no slide it is 0.6.
  - In a straight flight it is 3,600 N, **≈ 2,772 N·m**.
- The same factor is in the published thrust (`:130`, channel 9), but not in the core force applied at `:129`. So channel 9 reads 0.6
  of the applied core force at no slide. E's reading of channel 9 needs the ÷ 0.6.
- A correction line is appended to the flight read.

BASE: none (a design note; no repository changed but this room's hand-back)

---

## ADDED 12:2xZ: the note held against his trace (P §3, blob f99e49d9; "Ruled 06:2x", librarian bef76ad). Three lines change

This answers the chair's order of 12:18:20Z. P's file is the one the note was built on: checked, `git hash-object` →
f99e49d9, unchanged since 7d86d4a25.

**His trace, worked from P's §3 table** (pitch only; dt 0.129 s; arithmetic on the table's columns; the road at touch-down falls
about 7°):

| sample | t from the lip, s | body − path, ° | pitch rate, °/s |
|---|---|---|---|
| 52 | −0.03 | +0.7 | — |
| 53 | 0.10 | −4.1 | −40 |
| 54 | 0.23 | −8.1 | −49 |
| 55 | 0.36 | −9.9 | −35 |
| 56 | 0.49 | −10.3 | −25 |
| 57 | 0.62 | −8.5 | −7 |
| 58 | 0.75 | −6.7 | −5 |
| 59 (contact) | 0.87 | −5.8 | −12 |

**What the trace shows that the note's wording did not:**
- **The 25°/s is an average, not a steady rate.** The nose goes down at 40 to 49°/s in the first quarter-second, and slows to
  5 to 12°/s in the second half.
- **What he holds is the body against the flight path,** not a lip-to-landing line. The nose is about 10° under the path from
  0.3 s to 0.5 s. Then the path curves down under the 4 to 5 g fall and closes on the nose, to −5.8° at contact. The path meets
  the road within about 2°, and the nose is 7.5° steeper than the road.
- **A correction to the note's §0, from P's prose:** "the body is 4 to 11° nose-down of its own flight path throughout" used P's
  column "body forward vs velocity", which is the whole 3D angle, heading included. The pitch-only gap is the column above: +0.7
  at the lip, −10.3 at most, −5.8 at contact.

**The lines that change:**
1. **§2's target becomes his:**
   - the body held at **about 10° under the flight path from 0.3 s after the lip** (band ±3°);
   - entered at no faster than his 40 to 50°/s;
   - then let the path close on it, so the press eases as the gap falls.
   - In place of "a schedule from the attitude at the lip to the touch-down attitude, over the predicted time T". T is kept only to
     time the release before contact.
2. **His band** (R2, R4) widens in its rate. **Touch-down: the nose 7° ± 4° steeper than the landing road, and |q| under 15°/s at
   contact** (was 10°/s). His own contact rate is about 12°/s, so the old line would have failed him.
3. **R4 is rewritten against the trace and the new route:**
   - **Precondition, changed** ("Ruled 06:2x"): L-S4 is driven on the line from his ghost lap (P's driven line, then A's profile
     from it), not on A's walk profile. That profile is ruled not driven. **R4 is void if the driven profile's first jump lands
     anywhere but the road level with the lip.** Then the void is the profile's, not the controller's.
   - On every crossing at a lip speed within 5% of his 485 km/h:
     - **at each of his samples 53 to 59, by time from the lip, the AI's body − path is within ±4° of his** (in place of "the body
       pitch within ±5° at each tenth": his trace has 7 samples in the air, so tenths cannot be compared);
     - the touch-down band as in 2;
     - the path meets the road within 4°;
     - no second flight.

**Lines held as written:** R0, R1, R3 and the abuse condition. They are on the ladder's jump and do not depend on his trace.
- The fall the note uses (3.9 to 5.1 g, his; 3.9 to 4.1 g, car 1's) agrees with the trace.
- So does "his speed rises in the air". The note keeps the ground gas through a flight.

**One thing seen beside the trace, which may change §0 and is not ruled here:**
- P's L-S1 replay read (`handback/p-l286-ls1-flight-P_2026-12-03.md`, room 96867dedc) is the one flight on L with his pedals.
  There:
  - a flag bit P infers is the clutch is held through the whole flight;
  - he works the gas in the air (off, a burst, off, then full);
  - with full gas the nose comes **up** 2° over the path.
- inferred: if that bit is the clutch, his turbine is held through a flight and the gas is his nose-up lever. On his car the gas in
  the air would spin the driven wheels against the body. The AI's copy drives its wheels by the script's hub forces on forceless
  tyres (`script_opponent.lua:72`, `:850`), so that lever may not exist on the AI's car at all.
- So **§0's "trim, then press to bring the nose down" is his words and fits L-S4's trace, but L-S1's pedals may show a second
  lever (gas, nose up).**
  - Added to R0 as **R0b**: on the first ladder run, a short full-gas burst in a flight (test switch) moves the nose by more than
    2° within 0.3 s, or it does not.
  - **If it does not, the AI has no nose-up lever but the trim,** and §2's one-sided design stands as written.
  - If it does, the gas becomes the nose-up half of the same loop.

## ADDED 13:1xZ: his L-S2 flight taken in ("Ruled 07:0x: track 6 is built now; … the design takes L-S2's flight", librarian b13a9af; P's read, blob dbb9bc95). The in-flight target is restated against the landing road; R5 registers track 6 against his L-S2 samples

**His L-S2 flight, sample by sample** (P's local note `jump.json` "hisFlight", read in place; only times from the lip and angles are
copied here, as P's hand-back does; the ghost's dt is 0.129 s):

| t from the lip, s | 0.07 | 0.20 | 0.33 | 0.46 | 0.59 | 0.72 | 0.85 | 0.97 | 1.10 | 1.23 | 1.36 | 1.49 (last in the air) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| body − path, ° | −1.61 | −0.57 | −0.91 | −2.60 | −4.10 | −4.89 | −4.81 | −4.48 | −4.39 | −4.20 | −3.97 | −4.76 |

- **At the last air sample:** body −16.77°, path −12.01°, against a landing road of −10.35° (P's note).
  - So **body − road −6.4°** (the librarian's 6.4 to 7.0 holds) and **path − road −1.7°**.
  - The body's rate over the last two intervals is −14.2 and −14.3°/s.
- **The shape:**
  - he holds the nose near its lip attitude for about 0.3 s;
  - he turns it down at about 22 to 26°/s to 0.72 s;
  - from there he follows the path, 4 to 5° under it, to the landing.
- **On L-S4** (P §3) he turned the nose down at 40 to 49°/s at once, to −10.3° under the path by 0.49 s, and let the path close to
  −5.8° at contact.

### 1. The in-flight target, restated against the landing road

**What both of his jumps share is the end, not the middle:**

| | L-S4 first jump | L-S2's jump |
|---|---|---|
| body − path in mid-flight | −10.3° at most (0.49 s) | −4.0 to −4.9°, held |
| body − path at contact | −5.8° | −4.8° |
| body − road at contact | −7.5° | −6.4° |
| path − road at contact | within about 2° (P §3) | −1.7° |
| body rate at contact | about −12°/s (P §3) | about −14°/s |

**So the target is the touch-down state against the landing road, and the middle is free within his limits:**
1. **The end (what is scored):**
   - body − road = −7° ± 4°;
   - |q| under 15°/s;
   - path − road within 4°.
2. **The schedule's end value in flight:** at the predicted contact, body − path = (−7°) − (the predicted path − road).
   - Both of his jumps put that near −5° (−5.8° and −4.8°), because his path meets the road about 2° steep.
   - The landing road's pitch comes from the profile's heights, so it is known before the jump. The predicted path comes from the
     lip and the measured fall.
3. **The middle is not a target.** "About 10° under the path" was L-S4's own, and on L-S2 it is 4 to 5°. **It is withdrawn as a
   target** (the ADDED 12:2xZ line 1). In its place, his limits:
   - **body − path never more than 10.5° under**, his most;
   - **entered at no more than 50°/s of body rate**, his most;
   - **the last 0.15 s before the predicted contact at no more than 15°/s.**
   - Between those, the controller takes the shortest path to the end value.
- **Why the road and not the path:** his body − path in mid-flight differs by a factor of two between the two jumps. His body − road
  at contact differs by 1.1°.
  - inferred: the path's curvature depends on the fall and the speed, which vary jump to jump. The landing road is the jump's fixed
    geometry.
  - A target against the road is one number for both of his jumps. A target against the path would be a per-jump number, which the
    abuse condition forbids.

### 2. R5, track 6 against his L-S2 flight (registered before the first run on track 6), as R4 is for L-S4

**On every crossing of track 6's jump with the controller on (R2 on track 6), at a lip speed within 5% of his 452 km/h (429.4 to
474.6 km/h):**
1. **At each of his samples from 0.33 to 1.49 s, by time from the lip, car 1's body − path is within ±4° of his.**
   - Read from car 1's flight trace (`T180FLT`, pitch_deg − path_deg) at the same times.
   - That is these 10 values: −0.91, −2.60, −4.10, −4.89, −4.81, −4.48, −4.39, −4.20, −3.97, −4.76.
   - Before 0.33 s is not compared: the lip's own dip, about 2° in 0.08 s, belongs to the hover springs (run 9b).
   - The trace's t = 0 is the first step with no wheel within 0.45 m. His is the ghost's lip crossing, with his last sample on the
     ramp at −0.05 s (P). inferred: the two clocks differ by under 0.06 s, under 1.5° of body at his rates, less in body − path.
2. **At touch-down** (the trace's `contact_t`):
   - body − road between −11° and −3° (his −6.4°);
   - |q| under 15°/s (his about 14);
   - path − road within 4° (his −1.7°).
3. **No second flight:** R3's rule. No span over 10 m with all four wheels over 0.45 m between the contact and the next air row.

**R5 is void on a crossing if:**
- car 1's lip speed is outside the window;
- or track 6 is not A's replica (CSV sha256 `66fd0bf46a7ba7b2`, its lip pitch 7.46° and landing road −10.35°, as P's note gives).

**If R5 fails on more than one crossing in four** with the lip in the window, the controller does not fly L-S2's jump as he does.
That failure is the controller's.

**Before any controller run, the controller-off runs on track 6 are scored against the same samples only as a reading,** not a
pass or fail:
- My track-6 value, −9, carries its own registered predictions (`p-l286-jack-track6-C_2026-12-03.md` §0.5): the mean body − path
  between −1° and −7°, and no setting inside his whole band with the controller off.
- The model's flight at −9 beside his samples is in the evidence of this ADDED (`trim/vs_his.out`), as a prediction, not a line.
- **Corrected 13:2xZ (`p-l286-launch-fall-C_2026-12-03.md` §4):**
  - −9 is withdrawn; car 1's value is −1. `trim/vs_his.out` used his launch (+9.1° at the lip, with the jack's climb in it). It
    shows the model can fly his flight, not that car 1 without a jack can.
  - Without the jack, car 1 comes down short at −9.
  - R5's lines above do not change: they are scored with the controller on, against his samples, whatever the trim.

### 3. Also taken into §0 and §2 from today's reads (each is its own hand-back; pointers, not copies)

- **The stabilizer's direction:** a higher number trims the nose up. Its size is about 0.6 of §2's "1,405 N·m per click" (or the
  inertia is about 1.6 times the box rule's). From run 9b's every-frame samples, `p-l286-run9b-section2-C_2026-12-03.md` §0.
- **§2's "the gas to the floor of the jet" is worth nothing on car 1:** its jet already idles in the air. The press is the
  controller's only active lever, and all nose-up comes from the trim. Same hand-back.
- **The trim is chosen per track for its prominent jump,** his word. My value for track 6 is −9 (`p-l286-jack-track6-C_2026-12-03.md`
  §0.5).
- **The jump jack** is a take-off lever the AI has no hand on today. Wiring it is a car change, named for the chair (same hand-back,
  §0.1).

**Corrections in this ADDED:** the ADDED 12:2xZ target ("about 10° under the flight path from 0.3 s after the lip") is withdrawn, as
above. It was L-S4's middle, read as a rule.
