# L286 flight read (pane C, L): the jet pushes along the nose from a point 0.77 m above the car's centre, so pressing the turbine pitches the nose down and then pushes the car down; the tune's "Stabilizer Angle" is AC's own rear wing (WING_1, −10 to 30, base 6); the AI's car never presses the turbine, holds steer 0 (which in the air is a roll control), and reads no pitch

Seat: pane C (seat 0845a868, L). It answers the chair's order of 2026-12-03T12:00:46Z, "Ruled 06:0x, at his word on how a jump is
flown", C's item, in `loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md` (librarian ccecc48). I read that section with the run-8
and in-air sections above it (:1003-1025, :1084-1171).
- TIER: check it (a read).
- I read B's scratch `carout-pub` only:
  `C:\Users\zackn\AppData\Local\Temp\claude\fdb7d12f3434a8ed\12fb81f6-f4c0-4ef8-aad8-f0cdce091925\scratchpad\l286\carout-pub\b_d691_t180_ai\data\`.
  - checked: its `script_opponent.lua` sha256 head is ea4e06d4dc922f26, the packet's. `script.lua` is e4fe17ef25dcb254,
    `script_turbojet.lua` b49e03d68b332cb5, `setup.ini` 5ce9e87bbcbdde5b, `aero.ini` d525fc7aff7a7546 and `car_config.lua`
    404cd8a68b80b6fa.
  - Nothing was written there. None of his saved tunes was opened. Nothing ran but one arithmetic line (§2).
- No car code is in this file. Cites are by file and line, all in that `data\` folder.

## 0. The answer first

1. **The jet** pushes straight along the car's nose. checked: the core thrust (`script_turbojet.lua:129`) and the afterburner
   (`:146`) are both applied as a local force along the car's z axis.
   - checked: `car_config.lua` sets no thrust angle, so `:138-142` keeps the afterburner on the nose too.
   - Both act at the default point, 0.77 m up and 2 m back from the car's origin (`script_turbojet.lua:67`).
     checked: `car_config.lua:9-25` gives no point of its own.
   - **So pressing the turbine, in the air:**
     - inferred (statics, with the origin as the centre of mass): a push along the nose from 0.77 m above the centre **pitches the
       nose down**, with a moment of 0.77 m × the thrust;
     - it also adds speed along the nose, which lifts while the nose is up and **pushes the car down once the nose is below
       level**.
   - His "pushes the car down" and B's "along the nose" are both right: it is the pitch.
   - checked: the car's author says the same at `script.lua:214`. In the author's words, the throttle is cut off the ground
     "otherwise car will pitch down too much in flight". That cut is the 0.5 factor at `:215` and `:242`.
2. **The tune's flight control** is the item `[WING_1]` at `setup.ini:1099-1108`.
   - Tab FLIGHT CONTROL, name "Stabilizer Angle". MIN −10, MAX 30, STEP 1, shown in clicks. It has no DEFAULT line.
   - Its help text: it changes the angle of the horizontal stabilizer, to change the car's pitch in flight.
   - It changes **AC's own aero**, not the script. checked: no script reads a wing value; the scripts' only setup reads are
     `script.lua:21`, `:43-46`, `script_controls.lua:5` and the steer controllers'.
   - The wing is `aero.ini:26-46`, `[WING_1]` NAME=REAR_LATERAL:
     - chord 1 and span 1;
     - at 0, 0.6, −3.5, so **3.5 m behind** the origin;
     - lift from `wing_fin_AOA_CL.lut` (0 at 0°, 0.13 at 10°, 0.2 at 20°, 0.4 at 40°, the same with minus below), drag from
       `wing_fin_AOA_CD.lut`, CD_GAIN 1;
     - **base ANGLE=6** (`:37`).
   - **The value the AI's car runs with today:** inferred, **6**, the base angle.
     - checked: run 1 and run 1b's race.ini give `[CAR_1]` an empty SETUP (my L286 crash read, `p-l286-crash-read-C_2026-12-03.md`
       §2), and nothing in `carout-pub` sets a wing.
     - inferred: AC gives an AI car its default setup, and a wing item with no DEFAULT takes the wing's aero.ini angle.
     - Neither of the inferred steps is read from a file. The car publishes no wing angle, so no record shows it either.
3. **What the script gives a driver in a flight:**
   - **Pitch and pitch rate:** the car script can read them, and the AI's driver reads neither in a flight.
     - checked: the AI's script already reads the car's look, up, side, velocity and angular velocity (`script_opponent.lua:147`,
       `:220`, `:238`, `:248`, `:726`), and a ray down to the road (`:45`, `:448`, `:679`).
     - inferred: the pitch follows from look's vertical part, the pitch rate from the angular velocity about the side axis, and the
       height from the ray.
     - checked: in a flight the driver keeps its last ground gas, with brake 0 and steer 0 (`script_opponent.lua:787-789`).
       `profileInFlight` (`:586-588`) uses only the profile's air row and whether a wheel is within 0.45 m.
   - **Controls besides the gas,** in what the car script does with them:
     - **the corner pedal (the clutch) is the turbine's own pedal.** With "Turbine on Clutch" on (`setup.ini:1032-1040`, DEFAULT
       1), pressing it raises the turbine's target throttle to the pedal's travel (`script.lua:223-227`), and past 95% it adds the
       afterburner at "Afterburner Level"/10 (`:240`; `setup.ini:1019-1030`, DEFAULT 10).
       - **The AI's car never presses it.** checked: it writes the clutch as 1 (pedal up) every step (`script_opponent.lua:822`),
         so `clutchDepressed` is false (`script.lua:223`).
       - checked: the gas alone gives the turbine only the larger of 0.05 and 0.4 × gas while the slide is under 30°
         (`script.lua:222`, `:225`, `:229`; the 30° and 60° are `car_config.lua:12-13`). Off the ground that is halved (`:242`).
       - inferred: in a straight flight the AI's turbine target is at most 0.2, and full throttle with the afterburner is the
         pedal it holds up.
     - **the steer is a roll control in the air.** checked: `script.lua:485-491` applies an up force at one side and a down force
       at the other, ±100 N at ±10 m (so up to ±2,000 N·m of roll), scaled by the steer and by how far the car is from the ground
       (`1 − suctionMult`, full past about 2 m, `:428-431`). The AI holds steer 0 in a flight, so it uses none of this.
     - **the brake** is not a flight control. B's read has it zeroing the gas (`p-l286-air-B_2026-12-03.md`, item 2). checked:
       the AI sets brake 0 in a flight (`script_opponent.lua:788`).
     - **The jump jacks and the burner button** run only on the player's car or through his buttons. checked: the jacks are
       inside the player branch (`script.lua:190-200`); the burner is `ac.ControlButton("__EXT_LIGHT_B")`
       (`script_controls.lua:16`), read at `script.lua:232`.
       - Not settled from the files: `:232` is read for every car, so whether a press of that button on his wheel also reads
         "down" in car 1's script is open. It bears on his reference jump, run with car 1 on track.
   - **There is no pitch control as such.** Pitch in a flight is moved by the jet's nose-down moment (the throttle: gas, or the
     corner pedal), by the stabilizer (fixed by the tune for the race) and by AC's body wing. checked: `aero.ini:4-24`, at 0, 0,
     −0.05, almost at the origin.
   - checked: the AI's script can apply a torque itself, and does during a tow (`script_opponent.lua:726`). That is a script's
     hand, not a driver's control. Which of these a flight controller uses is the design's, after run 8.

## 1. The other forces in a flight, as far as the files go

- **The ground-effect suction** (`script.lua:427-456`) is an up or down force at the origin. It fades to nothing between 0.5 m
  and 2.0 m of the ray's reading, and it is 0 with no road in 2 m. inferred: in a 30 m jump's flight it is off except at the lip
  and the landing.
- **The hover spring and the wheels' grip** act only near a surface (B's read: 0.4 m and 0.45 m).
- **The throttle's off-ground halving reads the wheels' load** (`script.lua:215`, the sum of `Data.wheels[n].load`).
  - Not read: whether that load reads 0 on the AI's car on the ground too, since `ForcelessTyres` is set every step
    (`script_opponent.lua:850`).
  - If it does, the AI's jet runs halved everywhere. The car publishes the turbine's throttle as channel 8 and its thrust as
    channel 9 (`script.lua:250-251`, thrust mapped from 1,000 to 8,000 N). E's recorder can read both beside 200 to 209 and
    settle it.

## 2. Sizes (inferred; one arithmetic line, nothing in AC)

The stabilizer at the profile's lip speed, 808.3 km/h, assuming AC's lift is CL × ½ρv² × chord × span with ρ 1.225 and the wing
level:
- q is 30,878 Pa. Each degree near 0 is about 401 N at the tail, **≈1,405 N·m of pitch per click**.
- At the base 6° the tail force is 2,408 N, ≈8,430 N·m. At 30° it is 9,263 N, ≈32,422 N·m. At −10° it is −4,014 N.
- The afterburner's full 6,000 N (`script_turbojet.lua:136`) at 0.77 m is **4,620 N·m** nose down. The core thrust's size is not
  read; channel 9 gives it.

**Not settled by the files: which way a click turns the car.** inferred: AC's convention makes a positive CL downforce, so more
angle pushes the tail down and lifts the nose. How the wing's angle of attack changes as the car pitches, and so whether the
stabilizer steadies the pitch or feeds it, is not read. The check is run 8's pitch column, or the same jump at two settings.

## 3. Corrections

- None to others. B's "the jet pushes along the car's nose" stands. What this adds is the 0.77 m height of the push, so a press is
  also a nose-down turn.

BASE: none (reads only; no repository changed but this room's hand-back)
