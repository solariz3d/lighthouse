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

---

## ADDED 12:1xZ: his L-S4 tune. The flight control is WING_1, and he set it to −3 (the AI's car flies at 6, inferred)

This answers the chair's order of 12:05:10Z, "Ruled 06:0x, at his word: his own flight over L-S4's first jump" (packet :1203,
librarian 9767384).
- I opened ONE of his tunes, his L-S4 tune on L, `1.ini` (1,352 B, 2026-03-21, sha256 head 3cbdd7bcdc932674). Its path is the one
  the local key names for L-S4. Read only; his other tunes stay unopened.
- To map it I read his installed car's own data, unpacked by B into `<B's scratch>\l286\acd\installed_data\`.

**The answer:**
- **The flight control is `[WING_1]`, and he set it to −3.** checked: `1.ini:133-134`.
  - **It is no CUSTOM_SCRIPT_ITEM.** checked: his installed car's `setup.ini` has exactly one item on the FLIGHT CONTROL tab,
    `[WING_1]` at `:462-471`. Its name, Stabilizer Angle, range −10 to 30 by 1, and help text are word for word `carout-pub`'s
    `setup.ini:1099-1108`.
  - checked: the installed `aero.ini` is the same file as `carout-pub`'s (sha256 head d525fc7aff7a7546 both), and so is
    `wing_fin_AOA_CL.lut` (66e240126d154426 both). So it is the same rear wing: 3.5 m behind the origin, base ANGLE 6.
  - inferred: the 3 is degrees, not a click count. A click count cannot be negative, and −3 sits inside −10 to 30.
  - inferred: the tune was saved against the car installed now. His car's `data.acd` is dated 2026-03-02, before the tune's
    2026-03-21.
- **Against the AI's car:** he flies the stabilizer at −3, and the AI's car at 6 (inferred, §0 item 2), so 9° apart.
  - inferred, as in §2, at 808.3 km/h: his −3 is about −1,204 N at the tail, **≈4,215 N·m the other way from the AI's ≈8,430
    N·m**, so about 12,644 N·m between the two.
  - Which way is nose-up is still the open sign in §2. If a positive angle lifts the nose, he runs the tail light, set more
    nose-down than the AI's car.
- **The other items, for the count.** checked: the tune has **18** `CUSTOM_SCRIPT_ITEM_n` values, not 20 (n = 0–7, 10–17, 20, 21;
  `1.ini:19-71`). It also has `FINAL_RATIO` 4 and six `INTERNAL_GEAR_n` items (2 to 7). His installed `setup.ini` has 18
  `CUSTOM_SCRIPT_ITEM` sections, from `[CUSTOM_SCRIPT_ITEM_0]` at `:237`.

**Two differences between his car and the AI's copy that bear on flying a jump** (checked, his installed `script.lua` and
`script_turbojet.lua`; no code here):
1. **His car does not halve the jet in the air.** The installed `script.lua` has no wheels-on-ground factor: a search for "load",
   "ground" and "flight" finds none, and the throttle is set at `:175` and `:187`. The AI's copy, from the car's GitHub head,
   halves it (`carout-pub` `script.lua:215`, `:242`). So the same press gives the AI's car about half his thrust in a flight.
2. **On his car the clutch IS the turbine, with no setting.** `:172`: the clutch's travel (to the power 0.1) is a floor on the
   turbine's throttle; `:186`: past 0.9 it lights the afterburner. The AI's copy has the "Turbine on Clutch" item (default on), so
   the effect is the same.
   - inferred: this is "the turbine when pressed" in his words. The AI's car never presses it (clutch held at 1,
     `script_opponent.lua:822`).
- The thrust point is the same on both: 0.77 m up and 2 m back (installed `script_turbojet.lua:53`, the addForce calls at `:102`
  and `:119`; no point in the installed config). So the nose-down moment of a press holds for his car too.

**Correction (to the packet's count, not to a finding):** the packet's "20 `CUSTOM_SCRIPT_ITEM_n` values" is 18 by the file.

---

## Correction, 12:2xZ (mine, found while writing the design note `p-l286-flight-control-design-C_2026-12-03.md` §7)

- §2's "the afterburner's full 6,000 N at 0.77 m is 4,620 N·m nose down" holds only at a 90° slide.
  - The afterburner is scaled by the slide-angle factor (`script_turbojet.lua:122-125`, used at `:136`), which is 0.6 at no slide.
  - **In a straight flight it is 3,600 N, ≈ 2,772 N·m.**
- The same factor is in the published thrust (channel 9, `:130`), but not in the core force applied at `:129`. So channel 9 reads 0.6
  of the applied core force at no slide.
