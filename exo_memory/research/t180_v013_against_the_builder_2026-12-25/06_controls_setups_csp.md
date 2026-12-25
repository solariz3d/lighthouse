# 06. Driving the car: controllers, controls, setup items, telemetry, the dash, and CSP

Reader 6 of 6. Written 2026-12-25. Read-only work on the mod's exported source.

Versions compared: v0.12.0 (old), v0.13.0 (new), and `main` at 484bb5d (three commits after v0.13.0).
File names are the mod's own, as `Source/base/data/setup.ini:NN (v0.13.0)`.
"inferred" marks what I concluded but did not see stated. "not found" says where I looked.
Nothing here was run in the game. Every statement about behaviour comes from reading the code.

## The short list

1. Saved setups do not carry over. Every script setup item got a new section name. The author says so in the commit.
2. Classic steering law is the same, with one addition: steering output fades in over one second after every reset.
3. The corner pedal (clutch channel) drives the jet differently: softer curve, a 1 % dead zone, afterburner starts at about 77 % pedal instead of about 35 %.
4. All eight old control ids are unchanged. Three new ones exist, for the Active controller only.
5. The car now publishes 23 values (jack charge, jet throttle, afterburner, drift angle, downforce and more) to a CSP shared struct. v0.12.0 published none of these.
6. Jet temperatures are now in replays. That changes the replay schema, and the CSP wiki says a schema change breaks playback of the extra data in older replays.
7. The mod still asks only for CSP build 3435 (0.2.9). It has no version check in Lua. One line in v0.13.0 fails on CSP 0.2.11 and was fixed after release; on 0.3.x CSP itself fixed the function.
8. One open point that needs a look in the game: which controller the default setup really selects (section 2.4).

---

## 1. Classic controller

Files: `Source/base/data/script_wheelsteerctrlr.lua` (379 lines in v0.12.0, 382 in v0.13.0). The v0.13.0 file and the `main` file are identical (diffed, no output).

### 1.1 What changed, line by line

| # | v0.12.0 | v0.13.0 | Effect on how the car answers the stick |
|---|---|---|---|
| a | Header "Type B" (:1) | "Version 1.1" (:1) | None. |
| b | `require('script_acConnection')`, reads `game.car_cphys.*` (:5, :20, :71, :78-83, :97, :181-183, :202, :208, :229-232, :282-285) | One global handle to the physics structure, set in `script.lua:7`; same fields | None. Old `game.car_cphys` was also `ac.accessCarPhysics()` (`script_acConnection.lua:14 (v0.12.0)`). |
| c | `require('script_pid')` (:7) | `require('pid_v1')` (:6) | None. The two files differ only in blank lines and comment spacing (diffed). |
| d | Class name `WheelSteerCtrlr` (:10) | `WheelSteerCtrlr_v1` (:9) | None. |
| e | Setup values read by index, `CUSTOM_SCRIPT_ITEM_0` … `_21` (:75, :86-91, :151-175, :203-206) | Read by id through a `setup` table (:16-39) | Same numbers, new lookup. See section 4. |
| f | Yaw power, servo power, damping, limit, inversion, FFB gain and smoothing refreshed once every 333 ticks (:143-175) | Read every tick (:150, :160, :210, :230-237, :246) | A setup change in the pits takes effect at once instead of within about one second. No change while driving. |
| g | Steering range: 90 times the setup value (:75), and the stick divided by that over 180 (:208) | the stick divided by half the setup value (:193) | Same number. |
| h | No fade | New `resetFade` (:68, :272-277, :335). All four wheel commands are multiplied by `smootherstep(resetFade)`, and `resetFade` runs 0 → 1 over one second after every `reset()` | **Yes.** For the first second after spawn, pit teleport or any reset, the wheels answer weakly and ramp up. CHANGELOG.md:339 (v0.13.0): "Fade in reset steering angle command when car is reset to pits". |
| i | `ac.debug` calls always on, keys `steerctrl.*` (:107-114, :297-328) | Behind `if DEBUG`, keys `steerctrl_v1.*`, four new `slipOffset` lines (:125-134, :294-331) | None for driving. A tool that read these values from the Lua Debug app no longer sees them unless the car is named "T-180 Chassis DEV" (`script.lua:4 (v0.13.0)`). |
| j | FFB function called by name (`script.lua:363 (v0.12.0)`) | Called through a name the controller sets (:82; `script.lua:236 (v0.13.0)`) | None. Same FFB law. |
| k | `self.inversionEnabled` cached (:56, :163) | Read from setup each tick (:246) | None. |

The control law itself is unchanged: target yaw rate, the normalised stick times 12 (:207 new, :222 old by the same text), the four slip-offset lines (:225-228 new), the PID targets (:240-243), the inversion blend (:246-262) and the reverse-gear override (:264-270). The author's commit 1f6d34d is titled "Restore exact v0.12 classic algo".

So "remains unchanged" in the release notes is true for the law, with two real differences: the one-second fade (h) and the instant setup refresh (f).

### 1.2 Order of work in the main loop (around Classic)

| | v0.12.0 `script.lua` | v0.13.0 `script.lua` |
|---|---|---|
| Who runs steering, controls and jacks | Every car (:162-166, :355-367) | Only the player's car. `if car.isAIControlled` takes a different branch (:217-241) |
| Order | controls → steering → jet → clutch zero → jacks → FFB | controls → jacks → steering + FFB → jet → clutch zero |
| `ac.awakeCarPhysics()` every tick | Yes (:158) | Removed. CHANGELOG.md:330 |
| Brake auto hold | Yes (:56-66, :160) | Removed. CHANGELOG.md:331 |
| `ac.onCarJumped(0, script.reset)` | Yes (:152) | Not present (searched `script.lua`) |
| Controller loaded when | Always, unless `traditionalSteering` (:11-14, :69) | On first use, picked by a setup item (:21-34). See 2.4 |

The car no longer holds itself on the brakes at rest, and a car using AC's own AI gets none of the player code.

### 1.3 The corner control (clutch channel)

Two things read the clutch. They changed differently.

**Steering side (Classic).** Unchanged. Corner control is one minus the clutch (:202 old, :187 new). Gains front/rear, curve and yaw multiplier are the same items with the same divisors (:203-206 old, :188-191 new). The code fallback for the curve is `or 1` in both; the setup default is 2 in both (`setup.ini:433-441 (v0.12.0)`, `:1069-1077 (v0.13.0)`).

**Jet side.** Changed. This is the release note "Tuned corner pedal curve to turbojet throttle/afterburner" (CHANGELOG.md:329).

| | v0.12.0 `script.lua` | v0.13.0 `script.lua` |
|---|---|---|
| Pedal → jet factor | the pedal to the power 0.1, zero in the pit (:173) | the pedal to the power 0.2, and zero unless it is over 1 % and the car is not in pit or menu (:260-261) |
| Factor at 2 % / 10 % / 50 % pedal | 0.68 / 0.79 / 0.93 | 0.46 / 0.63 / 0.87 |
| Jet throttle | `max(base, clutchFactor, gas*0.4)` (:175) | `max(base, clutchFactor)` only if `CORNER_TURBINE_ON_CLUTCH ≠ 0`, then `max(…, gas*0.4)` (:263-266) |
| Afterburner from pedal | On when factor > 0.9, i.e. pedal > 34.9 % (:186) | On when factor > 0.95, i.e. pedal > 77.4 %, and only if the option is on (:277) |
| Afterburner level | 1 (:186) | `CORNER_AFTERBURNER_LEVEL / 10` (:277) |
| In the air | No change | Main throttle × 0.5 when no wheel has load (:244, :279). CHANGELOG.md:312 |
| Drift angle used for the throttle helper | `atan(vx / |vz|)` (:171) | `atan2(vx, vz)`, scaled 0.1 → 1 between 2 and 20 km/h (:258) |

The pedal percentages are my arithmetic from the exponents (0.9^10 = 0.349, 0.95^5 = 0.774).

**What this means for a driver that worked on v0.12.0** (inferred from the above): a pedal position between 35 % and 77 % used to light the afterburner and now does not. Any recorded lap or learned policy that held the corner pedal in that band gets less thrust on v0.13.0.

Both versions zero the clutch input while the car slides backwards (`script.lua:353 (v0.12.0)`, `:467 (v0.13.0)`).

### 1.4 The two new corner-pedal setup options

| Id | Name | Range | Default | Read at | Does |
|---|---|---|---|---|---|
| `CORNER_AFTERBURNER_LEVEL` | Afterburner Level | 0-10, step 1 | 10 | `script.lua:45, :277 (v0.13.0)` | Scales the afterburner the pedal commands. 10 is full. `setup.ini:1019-1030` |
| `CORNER_TURBINE_ON_CLUTCH` | Turbine on Clutch | False/True | 1 (True) | `script.lua:46, :263, :277 (v0.13.0)` | When off, the pedal has no effect on jet throttle or afterburner. `setup.ini:1032-1041` |

With defaults the pedal still spools the jet and still lights the afterburner, at the new threshold.

---

## 2. Modern and Active

### 2.1 Modern, in plain words

File: `Source/base/data/script_wheelsteerctrlr_v2.lua` (233 lines, new in v0.13.0).

The stick asks for a drift angle, not a yaw rate. All four wheels are first pointed along the direction the car is travelling. The fronts then add a share of the stick. The rears add whatever a PID says is needed to bring the measured drift angle to the asked one. There is no corner pedal, no inversion assist and no servo limit. The release notes call it "easier to drive normally, harder to do tricks with" (CHANGELOG.md:322).

By the code:

- Measured drift angle: `-atan2(vx, vz)`, faded in between 2 and 20 km/h (:151).
- Stick: divided by the range value and held between -1 and 1 (:153). Note the divisor is the range value itself; Classic divides by half of it (`script_wheelsteerctrlr.lua:193`). With range 180 (value 2) Modern needs twice the `Data.steer` for the same normalised input. I report the text; I did not test what `Data.steer` spans.
- Target drift angle: the stick times (a quarter of `V2_DRIFT_GAIN`, plus 1) radians, sign turned (:155-156). Default gain 7 gives 2.75 rad at full input.
- Rear command: `driftAngle/180° + PID(target, measured)`, PID kP 0.2, kD 0.02, output ±1, from `pid_v2` (:36-43, :157, :162-163).
- Front command: the drift angle as a share of 180°, plus the stick times a gain that moves from a twentieth of `V2_FRONT_STEER_GAIN` at 0 km/h to a twentieth of `V2_FRONT_STEER_GAIN_AT_SPEED` at `V2_FRONT_STEER_GAIN_SPEED` km/h (:159-161).
- Reverse gear: same fixed override as Classic (:166-171).
- Same one-second reset fade and the same lock-fronts / lock-rears switches (:174-179).
- FFB: Classic's method with front slip ×-10 instead of ×-5, rear slip effect set to 0, and a steer-limit term twice as strong (:82, :88, :93-94).

**Inputs Modern reads:** `Data.steer`, `car.steer` (FFB only), `Data.localVelocity`, `Data.speedKmh`, `car.gear`, wheel slip angles and `Data.gForces.x` (FFB only), `state.control.lockedFronts/lockedRears`. It does **not** read `Data.clutch`. The pedal still drives the jet through `script.lua` (section 1.3).

### 2.2 Active, in plain words

File: `Source/base/data/script_wheelsteerctrlr_active.lua` (705 lines, new in v0.13.0). Credited to roun12 and ohyeah2389 (:2). "torque vectoring has been removed" (:4).

It works out where each wheel hub is actually moving, points each wheel along that, and then adds a common turning offset of up to 25° chosen by a yaw-rate controller. It can be driven with one stick, or with two: left for steering, right for the angle the body holds. The clutch pedal has three selectable jobs. The release notes call it "easier to drive on controller, easier to do tricks with" (CHANGELOG.md:323).

By the code:

- Car geometry read from `suspensions.ini` and `tyres.ini` at start (:104-117).
- Stick: divided by 90 times `STEERING_RANGE` and held between -1 and 1 (:338-339). It uses `car.steer` (degrees), not `Data.steer`.
- Target yaw rate, "Strict" steering style (default): turn the travel direction toward half a turn at full stick, gain 3.2, limit ±2.5π rad/s (:463-464). "Loose": 1.2 times that (:465-466).
- Yaw PID on a smoothed yaw rate (:334-335), gain scaled by `ACTIVE_YAW_RATE_POWER/15`, by load and by speed (:560-570 single stick, :524-535 twin stick). Its output, ±1, becomes a wheel offset of up to 25° (:536, :571).
- Each wheel: hub velocity from car velocity plus yaw (:621). Command = `-(atan2(hub velocity) ± momentOffset)/π + gripOffset/π` (:656). `gripOffset` is a slip allowance that grows with drift angle, 0 → 9° → 15° (:470-484).
- Below about 35 km/h it blends to a plain static steer (:615-616, :647-661).
- Servo slew rate scaled by `ACTIVE_SERVO_DAMPING/15` and wheel load (:596, :670). Command scaled by `ACTIVE_SERVO_POWER/25` (:589, :668).
- Clutch (`ACTIVE_CLUTCH_STEER_MODE`): 0 = nothing. 1 = "Spin Mode" (default): the pedal blends the yaw target to a full turn a second at full stick and removes the grip offset (:556-559, :518-522). 2 = "Corner Control": the Classic corner offset with the same gains and curve (:575-586, :657-659).
- Twin stick (`ACTIVE_CONTROL_TYPE = 1`): the right stick sets a body angle to hold ("Strict") or a spin rate ("Loose", default) (:384-427, :489-512). A button toggles auto-centering (:343, `script_controls.lua:42-47`).
- Inversion: `driftInversion` is true when `cos(beta) < -0.2` and the assist is on (:675). In `script.lua:467` that zeroes the clutch.
- FFB: "Legacy" (Classic's method, :176-223) or "New" physical model (:226-294), chosen by `FFB_MODE`. Setup default is 0 = Legacy (`setup.ini:743-752`); the code fallback is 1 (:45).
- Same one-second reset fade (:599-600).

**Inputs Active reads:** `car.steer`, `Data.steer` (FFB), `Data.clutch`, `Data.localVelocity`, `car.speedKmh`, `car.localAngularVelocity.y`, `car.mass`, `car.gear`, wheel loads, suspension travel (new FFB), `Data.gForces.x`, `state.control.rightStick`, `twinStickSpinSteer`, `autoCenter`, `captureCurrentAngle`, `lockedFronts/lockedRears`.

### 2.3 Side by side

| | Classic | Modern | Active |
|---|---|---|---|
| Stick means | Yaw rate | Drift angle | Heading / yaw rate, plus body angle on a second stick |
| Steer source | `Data.steer / (range/2)` | `Data.steer / range` | `car.steer / (90·range)` |
| Reads clutch for steering | Yes (corner control) | No | Yes (spin, corner control or nothing) |
| Inversion assist | Yes | No | Yes (different rule) |
| Servo limit item | `SERVO_LIMIT` | none | `ACTIVE_SERVO_LIMIT` |
| Reset fade | Yes | Yes | Yes |
| Own setup tab | STEER 1 CLASSIC | STEER 2 MODERN | STEER 3 ACTIVE |

### 2.4 How a car picks its controller

- Setup item id `STEER_CONTROLLER_MODEL`, section `[CUSTOM_SCRIPT_ITEM_10592772]`, tab "STEER 0 SETTINGS", `LUT=steer_ctrlr_models.lut`, `DEFAULT=1` (`setup.ini:758-767 (v0.13.0)`).
- The table: `Classic|1`, `Modern|2`, `Active|3` (`steer_ctrlr_models.lut:1-3`).
- `script.lua:21-34 (v0.13.0)`: the value indexes a Lua list of three loaders (1 = Classic, 2 = Modern, 3 = Active). A controller's file is loaded the first time its number is selected. If the item is missing the fallback is 0, which matches no loader, so no steering controller runs.
- It is read every tick (:232), so changing it in the pits switches controller without a restart (inferred from the code; not tested).

**Open point, needs one look in the game.** The release notes say Classic is the default. That holds if CSP reads `DEFAULT=1` as the table's value (1 = Classic). If CSP reads `DEFAULT` as a zero-based row, row 1 is Modern. The mod's own files point both ways: `STEERING_RANGE` has `DEFAULT=3` with a table whose values are 0.5, 1, 1.5, 2 (`setup.ini:769-775`, `steering_mult_options.lut:1-4`), which only makes sense as a row; `FFB_MODE` `DEFAULT=0` and `STEER_CONTROLLER_MODEL` `DEFAULT=1` fit the value reading. The CSP wiki page on physics scripts shows `DEFAULT` only with `MIN`/`MAX`, not with `LUT` (link 7). Not found: any statement of the rule. Opening the car's setup screen once on a fresh install settles it.

**Traditionally steered cars** (`ma_proto_typer`, `ma_proto_uniron`, `ohyeah2389_proto_mach4`; `car_config.lua:13`, `:13`, `:8`). In v0.12.0 the steering controller was not loaded for them (`script.lua:11-14, :69`). In v0.13.0 the `traditionalSteering` flag only gates the active suspension (`script.lua:36-39`), and their `setup.addon.ini` deletes the FFB, range and Classic items but not `STEER_CONTROLLER_MODEL` (`Source/ma_proto_uniron/data/setup.addon.ini:14-54`). Inferred: on these three cars the selected T-180 controller now runs and writes controller inputs 0-7 and FFB. I did not check whether those inputs are wired to anything on those cars.

---

## 3. Controls

### 3.1 Every control id the physics script declares

`Source/base/data/script_controls.lua` (48 lines old, 114 new). `Source/base/extension/ext_car_controls.ini` (103 lines old, 133 new; lines 1-103 identical).

| Control id | Script, v0.12.0 | Script, v0.13.0 | Bound in ext_car_controls.ini | Name shown | Mode | What it does |
|---|---|---|---|---|---|---|
| `__EXT_LIGHT_A` | :14 | :13 | :9 both | Jump Jacks / All | HOLD_MODE=0 | All four jacks |
| `__EXT_LIGHT_JUMPJACK_LEFT` | :10 | :9 | :19 both | Left | 0 | Left pair (see note) |
| `__EXT_LIGHT_JUMPJACK_RIGHT` | :11 | :10 | :29 both | Right | 0 | Right pair (see note) |
| `__EXT_LIGHT_JUMPJACK_FRONT` | :12 | :11 | :39 both | Front | 0 | Front pair |
| `__EXT_LIGHT_JUMPJACK_REAR` | :13 | :12 | :49 both | Rear | 0 | Rear pair |
| `__EXT_LIGHT_B` | :17 | :16 | :62 both | Turbine / Afterburner | 0 | Jet to full, afterburner once throttle > 0.9 (`script.lua:178-184` old, `:269-275` new) |
| `__EXT_LIGHT_TURBINE_FUELPUMP` | :18 | :17 | :72 both | Turbine Fuel Pump Cutoff | 0 | Toggles the fuel pump (:29-31 old, :30-32 new) |
| `__EXT_LIGHT_STEERMODE_LOCKFRONTS` | :22 | :21 | :85 both | Lock Fronts | 0 | Toggle |
| `__EXT_LIGHT_STEERMODE_LOCKREARS` | :21 | :20 | :95 both | Lock Rears | 0 | Toggle |
| `__EXT_LIGHT_STEERMODE_ANTICRAB` | :23 | :22 | not bound, both | - | - | Declared, never read (searched both trees) |
| `__EXT_LIGHT_STEERMODE_SPINMODE` | :24 | :23 | not bound, both | - | - | Declared, never read |
| `__EXT_LIGHT_STEERMODE_SPIN_LEFT` | - | :24 **new** | :105 | Spin Steer Left | HOLD_MODE=1 | Right stick X = -1 (:88-92). Active, twin stick |
| `__EXT_LIGHT_STEERMODE_SPIN_RIGHT` | - | :25 **new** | :115 | Spin Steer Right | HOLD_MODE=1 | Right stick X = +1. Active, twin stick |
| `__EXT_LIGHT_STEERMODE_AUTOCENTER` | - | :26 **new** | :125 | Toggle Auto-Centering | 0 | Toggles `autoCenter` (:42-47). Active, twin stick |

Note on Left/Right: "left" drives the FR and RR jacks and "right" drives FL and RL, in both versions (:42-45 old, :107-110 new). Unchanged, so nothing to adapt; I only record it.

The "turbine override" in the README (`README.md:16`, both versions: "Turbine Throttle Override") is `__EXT_LIGHT_B`. The app shows it as "Afterburner" (`ext_car_controls.ini:64`); it was renamed in v0.12.0 (CHANGELOG.md:274).

Also read, outside the control ids:

- `ac.isControllerGearUpPressed()` / `ac.isControllerGearDownPressed()` add 0.75 throttle to the front / rear turboshaft on dual-turboshaft cars (`script.lua:268-269` old, `:377-378` new). Unchanged.
- **New:** the right stick. `script_controls.lua:53-77 (v0.13.0)` first asks XInput pads 0-7 for `RightThumbX` and locks onto the first pad that shows more than 0.5. If none, it asks DirectInput devices for the axis chosen by `ACTIVE_RIGHT_STICK_AXIS` (default row "Axis 3 (Rx / U)", `setup.ini:932-941`, `setup_right_stick_axis.lut`). This runs every tick for the player's car whatever controller is selected (:106-112), but only Active in Twin Stick mode uses the result (`script_wheelsteerctrlr_active.lua:384`). This is the "gamepad axis polling code by roun12" (CHANGELOG.md:343).

### 3.2 What happens to a player's existing bindings

- All nine bound ids from v0.12.0 exist in v0.13.0 with the same id, the same tab and the same hold mode. Inferred: bindings a player made in Extended Controls keep working without rebinding, because the binding is stored against the id.
- The three new ids start unbound. They matter only for Active in Twin Stick mode.
- Nothing was removed or renamed.
- On CSP 0.3.0 the way `controls.ini` is parsed for these custom buttons changed ("INI parser no longer does INIpp stuff when loading `controls.ini`", link 2). The log says this lets names use more characters. Not found: any note that existing custom bindings are lost. A tool that writes `controls.ini` sections for these ids should be checked once on 0.3.1.

### 3.3 Jacks, for whoever presses the button

Not my part in depth, but it changes what a press does. Charge builds over 2 s while held and fires on release in both versions. v0.12.0 force was the base force times the charge to the power 0.001, close to full force for any press (`script_jumpjack.lua:110`). v0.13.0 force is the base force times the charge, proportional to how long it was held (`script_jumpjack.lua:288`). A short tap that jumped the car on v0.12.0 gives a small push on v0.13.0.

---

## 4. Setup items

### 4.1 How an item is found now

**Old.** The section name was the handle. `ac.getScriptSetupValue("CUSTOM_SCRIPT_ITEM_10")` (`script_wheelsteerctrlr.lua:203 (v0.12.0)`). Indices were small hand-picked numbers, 0-21.

**New, two changes.**

1. Each section has an `ID=` line and the Lua asks by id: `ac.getScriptSetupValue("CORNER_FRONT_GAIN")` (`script_wheelsteerctrlr.lua:16-39 (v0.13.0)`, `script.lua:21, :43-46`, `script_controls.lua:5`). Commit 539f9af, "Update all setup items to use IDs". If the call returns nothing, the code falls back to a fixed number through `refnumber(default)` (CHANGELOG.md:337).
2. The number in the section name is now a hash of the id. `hash_setup_items.py:16-17 (v0.13.0)`:
   the CRC-32 of the id, its last eight decimal digits, written as `[CUSTOM_SCRIPT_ITEM_<index>]`.
   The tool rewrites `Source/base/data/setup.ini` and then every `Source/*/data/setup.addon.ini`, and stops if two ids collide (:40-68). It is a build-time tool; the game never runs it. Commit 9b120cf, whose message reads: "This WILL break existing setups, but ensures better setup stability post-v0.13".

I checked the rule on eight ids with a plain CRC-32 and it matches the file: `FFB_GAIN` → 59744405, `STEER_CONTROLLER_MODEL` → 10592772, `INVERSION_ASSIST` → 79937994, `CORNER_FRONT_GAIN` → 44208951, `CORNER_REAR_GAIN` → 17157036, `CORNER_CURVE` → 19942537, `CORNER_YAW_POWER` → 97910558, `LINKAGE_RATIO` → 79495315.

So a tool has two stable handles in v0.13.0: the id (for Lua), and the section name computed from the id (for anything that reads or writes ini files).

Not found: CSP's own description of the `ID=` key. The wiki example has an `ID=` line but still calls the item by section name (link 7). The mod's v0.13.0 code relies on lookup by id.

### 4.2 Script items: old index against new id

Range is MIN-MAX, step 1 unless said. "table" means a `LUT=` item.

| Old section (v0.12.0) | Old line | New id | New section (v0.13.0) | New line | Name | Tab old → new | Range | Default |
|---|---|---|---|---|---|---|---|---|
| `CUSTOM_SCRIPT_ITEM_0` | :237 | `FFB_GAIN` | `…_59744405` | :639 | FFB Gain | FORCE FEEDBACK | 0-50 | 10 |
| `…_1` | :249 | `FFB_SMOOTHING` | `…_61580935` | :652 | FFB Smoothing | FORCE FEEDBACK | 0-100 | 10 |
| `…_2` | :261 | `FFB_FRONT_ANGLE_GAIN` | `…_41845861` | :665 | Front Angle Gain | FORCE FEEDBACK | -50-50 | 0 |
| `…_3` | :273 | `FFB_FRONT_SLIP_GAIN` | `…_61521294` | :678 | Front Slip Gain | FORCE FEEDBACK | -50-50 | 10 |
| `…_4` | :285 | `FFB_REAR_ANGLE_GAIN` | `…_50087459` | :691 | Rear Angle Gain | FORCE FEEDBACK | -50-50 | 0 |
| `…_5` | :297 | `FFB_REAR_SLIP_GAIN` | `…_85503659` | :704 | Rear Slip Gain | FORCE FEEDBACK | -50-50 | 10 |
| `…_6` | :309 | `FFB_LATERAL_G` | `…_75114987` | :717 | Lateral G Effect | FORCE FEEDBACK | -50-50 | 0 |
| `…_21` | :321 | `FFB_STEER_LIMIT_GAIN` | `…_74812911` | :730 | Steer Limit Gain | FORCE FEEDBACK | 0-30 | 10 |
| - | - | `FFB_MODE` **new** | `…_86380350` | :743 | FFB Mode | FORCE FEEDBACK | table: Legacy 0, New 1 | 0 |
| - | - | `STEER_CONTROLLER_MODEL` **new** | `…_10592772` | :758 | Steering Controller Model | STEER 0 SETTINGS | table: Classic 1, Modern 2, Active 3 | 1 (see 2.4) |
| `…_20` | :337 | `STEERING_RANGE` | `…_35717868` | :769 | Steering Range | STEER CONTROL → STEER 0 SETTINGS | table: 45→0.5, 90→1, 120→1.5, 180→2 | 3 |
| `…_7` | :347 | `YAW_RATE_POWER` | `…_28281513` | :782 | Yaw Rate Power | STEER CONTROL → STEER 1 CLASSIC | 0-20 | 6 |
| `…_13` | :359 | `SERVO_POWER` | `…_5084963` | :795 | Servo Power | → STEER 1 CLASSIC | 0-30 | 9 |
| `…_14` | :371 | `SERVO_DAMPING` | `…_61944453` | :808 | Servo Damping | → STEER 1 CLASSIC | 0-30 | 12 |
| `…_16` | :383 | `SERVO_LIMIT` | `…_21196259` | :821 | Servo Limit | → STEER 1 CLASSIC | table: 180deg 0.5, 360deg 1, Unlimited 2 | 2 |
| `…_17` | :393 | `INVERSION_ASSIST` | `…_79937994` | :832 | Inversion Assist | → STEER 1 CLASSIC | table: False 0, True 1 | 1 |
| - | - | `V2_DRIFT_GAIN` **new** | `…_42606507` | :845 | Drift Gain | STEER 2 MODERN | 0-16 | 7 |
| - | - | `V2_FRONT_STEER_GAIN` **new** | `…_70220721` | :858 | Base Front Steer Gain | STEER 2 MODERN | 0-10 | 8 |
| - | - | `V2_FRONT_STEER_GAIN_AT_SPEED` **new** | `…_79445933` | :871 | Front Steer Gain At Speed | STEER 2 MODERN | 0-10 | 6 |
| - | - | `V2_FRONT_STEER_GAIN_SPEED` **new** | `…_92850202` | :884 | Front Steer Gain Speed Setpoint | STEER 2 MODERN | 50-600, step 50 | 200 |
| - | - | `ACTIVE_CONTROL_TYPE` **new** | `…_29288320` | :899 | Control Type | STEER 3 ACTIVE | table: Single Stick 0, Twin Stick 1 | 0 |
| - | - | `ACTIVE_STEERING_STYLE` **new** | `…_8696255` | :910 | Steering Style | STEER 3 ACTIVE | table: Strict 0, Loose 1 | 0 |
| - | - | `ACTIVE_SPIN_STYLE` **new** | `…_6865526` | :921 | Spin Style | STEER 3 ACTIVE | table: Strict 0, Loose 1 | 1 |
| - | - | `ACTIVE_RIGHT_STICK_AXIS` **new** | `…_94047502` | :932 | Right Stick Axis | STEER 3 ACTIVE | table: None 0, Axis 0-7 → 1-8 | 4 |
| - | - | `ACTIVE_CLUTCH_STEER_MODE` **new** | `…_2551859` | :943 | Clutch Steer Mode | STEER 3 ACTIVE | table: Neither 0, Spin Mode 1, Corner Control 2 | 1 |
| - | - | `ACTIVE_YAW_RATE_POWER` **new** | `…_91701209` | :954 | Yaw Rate Power | STEER 3 ACTIVE | 0-20 | 15 |
| - | - | `ACTIVE_SERVO_POWER` **new** | `…_75477100` | :967 | Servo Power | STEER 3 ACTIVE | 0-30 | 25 |
| - | - | `ACTIVE_SERVO_DAMPING` **new** | `…_93441809` | :980 | Servo Damping | STEER 3 ACTIVE | 0-30 | 15 |
| - | - | `ACTIVE_SERVO_LIMIT` **new** | `…_96679340` | :993 | Servo Limit | STEER 3 ACTIVE | table: as Servo Limit | 2 |
| - | - | `ACTIVE_INVERSION_ASSIST` **new** | `…_63596822` | :1004 | Inversion Assist | STEER 3 ACTIVE | table: False 0, True 1 | 1 |
| - | - | `CORNER_AFTERBURNER_LEVEL` **new** | `…_19433908` | :1019 | Afterburner Level | CORNER CONTROL | 0-10 | 10 |
| - | - | `CORNER_TURBINE_ON_CLUTCH` **new** | `…_28121539` | :1032 | Turbine on Clutch | CORNER CONTROL | table: False 0, True 1 | 1 |
| `…_10` | :407 | `CORNER_FRONT_GAIN` | `…_44208951` | :1043 | Front Gain | CORNER CONTROL | 0-20 | 5 |
| `…_11` | :420 | `CORNER_REAR_GAIN` | `…_17157036` | :1056 | Rear Gain | CORNER CONTROL | 0-20 | 8 |
| `…_12` | :433 | `CORNER_CURVE` | `…_19942537` | :1069 | Curve | CORNER CONTROL | -8-8 | 2 |
| `…_15` | :446 | `CORNER_YAW_POWER` | `…_97910558` | :1082 | Yaw Power Multiplier | CORNER CONTROL | -5-40 | 0 |
| `…_9` (add-on, 2 cars) | addon :1 | `LINKAGE_RATIO` | `…_79495315` (add-on, 3 cars) | addon :1 | Linkage Ratio | REAR STEERING | -6-6 | 0 |

For the tools named in the task: old items 10, 11, 12, 15 are now `CORNER_FRONT_GAIN`, `CORNER_REAR_GAIN`, `CORNER_CURVE`, `CORNER_YAW_POWER`, sections 44208951, 17157036, 19942537, 97910558. Ranges and defaults are unchanged.

Old indices 8, 18 and 19 are not present in v0.12.0 `setup.ini` (searched).

One oddity: the header at `setup.ini:832 (v0.13.0)` is `[CUSTOM_SCRIPT_ITEM_79937994] ` with a trailing space. A strict line match on the bare header will miss it.

### 4.3 Standard AC items

| Section | v0.12.0 line | v0.13.0 line | Name | Range | Change |
|---|---|---|---|---|---|
| `PRESSURE_LF/RF/LR/RR` | :11-44 | :11-44 | Pressure | 9-40 | none |
| `FUEL` | :59 | :59 | Fuel | 5-200 | none |
| `FRONT_BIAS` | :70 | :70 | Brake Bias | 0-100 | none |
| `SPRING_PRELOAD_xx_C0` ×4 | :85-121 | :85-121 | Spring preload | 0-5000 → **-10000-10000**, step 100 | range widened; controller file renamed `ctrl_susp_*.ini` → `ctrl_susp_height_*.ini` |
| `CAMBER_LF/RF/LR/RR` | - | :137-173 **new** | CAMBER_xx | -200-200 | driven by `ctrl_camber_*.ini` |
| `DJ0/DJ1_LENGTH_OFFSET_xx` ×8 | :137-221 | :189-273 | Custom Steering | -100-100, step 2 | none |
| `SPRING_RATE_xx_C0` ×4 | - | :289, :322, :355, :388 **new** | Spring Rate | 40000-160000, step 5000 | |
| `BUMPSTOP_xx_C0` ×4 | - | :300, :333, :366, :399 **new** | Bumpstop Rate | 0-4 | |
| `BUMPSTOP_GAP_xx_C0` ×4 | - | :311, :344, :377, :410 **new** | Bumpstop Gap | 0-100 | |
| `ARB_FRONT`, `ARB_REAR` | - | :421, :432 **new** | ARB | 0-30000, step 1000 | |
| `DAMPER_BUMP_xx_C0` ×4 | - | :447, :495, :543, :591 **new** | Slow Bump | 0-30 | default 14 |
| `DAMPER_FAST_BUMP_xx_C0` ×4 | - | :458, :506, :554, :602 **new** | Fast Bump | 0-30 | default 2 |
| `DAMPER_REBOUND_xx_C0` ×4 | - | :469, :517, :565, :613 **new** | Slow Rebound | 0-30 | default 10 |
| `DAMPER_FAST_REBOUND_xx_C0` ×4 | - | :480, :528, :576, :624 **new** | Fast Rebound | 0-30 | default 2 |
| `WING_1` | :462 | :1099 | Stabilizer Angle | -10-30 | **none**. Same section name, tab FLIGHT CONTROL, range and step |
| `GEAR_1`…`GEAR_6`, `FINAL_GEAR_RATIO` | :477-519 | :1114-1156 | Gears | ratio files | none here |
| `BRAKE_POWER_MULT` | :526 | :1163 | Brake power | 80-100 | none |
| `FRONT/CENTER/REAR_DIFF_POWER/COAST/PRELOAD` ×9 | :539-627 | :1176-1264 | Diffs | 0-100 / 0-200 | none |
| `AWD_FRONT_TORQUE_DISTRIBUTION` | :638 | :1275 | Torque Split | 20-80, step 5 | none |

`WING_1` is still the flight stabilizer. A tool that reads it by section name needs no change. Its default lives outside `setup.ini` (no `DEFAULT=` line in either version); I did not look at `aero.ini`, which is another reader's part.

### 4.4 A setup saved on v0.12.0, loaded on v0.13.0

- Standard items (`WING_1`, pressures, fuel, gears, diffs, brake bias) keep their section names. Inferred: they load as before.
- Script items: none of the old names `CUSTOM_SCRIPT_ITEM_0` … `_21` exist in v0.13.0 `setup.ini` (searched). Inferred: those 22 saved values match nothing and the items take their defaults. I did not see how CSP treats the unmatched entries (ignored or reported); not found in the changelog or wiki. The author's own words: "This WILL break existing setups".
- Spring preload saved in the old 0-5000 range sits inside the new range.
- New items (dampers, springs, bumpstops, ARB, camber, Modern, Active, the two corner options) are absent from an old file and take defaults.
- Setups saved on v0.13.0 or later should survive later reordering, because the section name depends only on the id.

The practical result for a tool: a v0.12.0 setup file with corner-control or steering values in it silently loses them on v0.13.0. Re-create the file under the new section names.

---

## 5. Telemetry

### 5.1 The shared struct (new in v0.13.0)

`Source/base/data/script_telemetry.lua:4-29 (v0.13.0)`: `ac.connect` with key `<carID>_t180_telem_<car.index>`, namespace `ac.SharedNamespace.Shared`, 23 floats. Written every physics tick from `script.lua:526-543` for every car, AI cars included (the call sits outside the player branch). v0.12.0 has no such struct: its only `ac.connect` is an empty placeholder (`script_sharedData.lua:11-13 (v0.12.0)`).

| Field | Value written | Unit | Source line (`script.lua`, v0.13.0) |
|---|---|---|---|
| `turbineRPM` | shaft speed of the centre or left jet | rpm | :531 |
| `turbineThrottle` | jet throttle after lag | 0-1 | :532 |
| `turbineAfterburner` | afterburner throttle after lag and derate | 0-1 | :533 |
| `turbineFuelPump` | pump on | 0 or 1 | :534 |
| `turbineThermalDerate` | lower of the jets' heat derate | 0-1 | :535 |
| `turbineCoreThrust` | core thrust, both jets | N | :527, :536 |
| `turbineAfterburnerThrust` | afterburner thrust, both jets | N | :528, :537 |
| `systemTotalThrust` | jet thrust along the car plus tyre drive force | N | :529, :538 |
| `driftAngle` | `deg(atan2(vx, vz))`, not speed-scaled | deg | :503, :539 |
| `syntheticDownforce` | `-aeroForce` | N | :512, :540 |
| `controlPedal` | `1 - clutch` | 0-1 | :214, :541 |
| `jackChargeFL/FR/RL/RR` | jack charge | 0-1 | :542, `script_telemetry.lua:33-36, :54-57` |
| `jackForceFL/FR/RL/RR` | actuator force while firing | N | same |
| `jackPosFL/FR/RL/RR` | jack extension | m | same |

For AC-AI cars the jack fields stay at rest values, because the jack system is not updated for them (`script.lua:217-229`).

### 5.2 The Telemetrick file

`Source/base/extension/data_override/telemetrick_connection.lua` (168 lines, new). It connects to the same struct for car 0 only (:7-32) and gives the Telemetrick app 29 logged channels (:58-124, written at :127-168).

| Channel | Unit | Rate | Comes from |
|---|---|---|---|
| Turbine Core Temp | K | 10 Hz | controller input 21 (:130) |
| Turbine Frame Temp | K | 10 Hz | controller input 22 (:131) |
| Turbine Fuel Pump | - | 10 Hz | struct |
| Turbine Thermal Derate | % (×100) | 10 Hz | struct |
| Turbine RPM | rpm | 20 Hz | struct |
| Turbine Throttle | % (×100) | 20 Hz | struct |
| Turbine Afterburner | % (×100) | 20 Hz | struct |
| Turbine Core Thrust | N | 20 Hz | struct |
| Turbine Afterburner Thrust | N | 20 Hz | struct |
| System Total Thrust | N | 20 Hz | struct |
| Drift Angle | deg | 20 Hz | struct |
| Synthetic Downforce | N | 20 Hz | struct |
| Control Pedal | % (×100) | 20 Hz | struct |
| Steer FL / FR / RL / RR | deg | 20 Hz | computed from each wheel's `look` against the car's axes (:34-38) |
| Jump Jack Charge FL/FR/RL/RR | % (×100) | 20 Hz | struct |
| Jump Jack Force FL/FR/RL/RR | N | 20 Hz | struct |
| Jump Jack Pos FL/FR/RL/RR | m | 20 Hz | struct |

Inferred from the folder name and the `extCar.loadExtChannels` / `extCar.updateLogExt` hooks: the Telemetrick app loads this file; the car does not run it by itself. Commit 9ef08b2, "Add Telemetrick support"; CHANGELOG.md:328.

### 5.3 Controller-input channels (both versions)

Written to `controllerInputs[n]`, readable by Lua apps as `ac.getCarPhysics(i).scriptControllerInputs[n]`. Single-jet car:

| n | Meaning | v0.12.0 `script.lua` | v0.13.0 `script.lua` |
|---|---|---|---|
| 0-7 | steering piston commands, two per wheel | `script_wheelsteerctrlr.lua:282-285` | `:279-282` |
| 8 | jet throttle, 0-1 from min throttle | :195 | :288 |
| 9 | thrust, 1000-8000 N mapped to 0-1 | :196 | :289 |
| 10 | jet rpm | :197 | :290 |
| 11 | fuel pump | :198 | :291 |
| 12 | afterburner thrust, 0-2000 N mapped to 0-1 | :199 | :292 |
| 18 | heat "damage" 0-1 | :200 | :293 |
| 20 | linkage ratio setup value | :370 | :470 |
| 21 | core heat | :203 | :296 |
| 22 | frame heat | :204 | :297 |

Note on 12: afterburner thrust was raised to 6 kN (CHANGELOG.md:310; `script_turbojet.lua:149`) but the mapping still tops out at 2000 N. Inferred: input 12 now reads 1.0 from about a third of afterburner upward. Use `turbineAfterburner` from the struct for a true level.

### 5.4 "Store turbojet temperatures in replay data": how

One line in `Source/base/data/car.ini:6`. Commit 709872a.

- v0.12.0: twelve inputs are kept, 10 and 15 in two bytes, the rest in one; 8 is named twice
- v0.13.0: the same, plus `, 21:half, 22:half`

So inputs 21 and 22 (core and frame heat) are stored as 16-bit floats in the replay. Index 8 is listed twice and 16 is absent in both versions; I only record it.

The CSP wiki on this feature says a changed schema breaks playback of the extra data in replays recorded under the old schema (link 8). Inferred: a replay recorded on v0.12.0 loses its jet channels (throttle, rpm, afterburner) when played with v0.13.0 installed. Car motion is not part of this data.

The 23 struct fields are **not** in the replay. Only the controller inputs listed in that line are.

### 5.5 What an outside recorder can read now that it could not on v0.12.0

"Outside" here means a CSP Lua app or script that connects to the struct. Inferred: a program outside the game cannot read the struct directly and would need such an app as a bridge; I did not verify how `ac.SharedNamespace.Shared` is exposed to other processes.

| State | v0.12.0 | v0.13.0 |
|---|---|---|
| Jack charge | not exported | `jackCharge*` 0-1 |
| Jack release | not exported | seen as `jackForce*` going above 0 and charge falling at 10 per second (`script_jumpjack.lua:285-296`) |
| Jack extension | not exported | `jackPos*` m |
| Jet throttle | input 8, normalised | plus `turbineThrottle`, raw |
| Afterburner level | input 12 (thrust-based) | plus `turbineAfterburner`, raw 0-1, and `turbineAfterburnerThrust` N |
| Override button itself | not exported | not exported. It shows as throttle target 1 and afterburner rising; there is no field for the button |
| Corner pedal | AC's own clutch value | plus `controlPedal` |
| Drift angle | not exported | `driftAngle` deg |
| Downforce | not exported (`ac.debug` only, `script.lua:388`) | `syntheticDownforce` N |
| Thrust | input 9, clipped | `turbineCoreThrust`, `systemTotalThrust` N |
| Heat derate | not exported | `turbineThermalDerate` |
| Heat | inputs 21, 22 live | same live, and now in replays |
| Wheel steer angles | computable from wheel vectors | same; Telemetrick gets them ready-made |

`Source/base/data/script_perfTracker.lua` is only built when `DEBUG_PERFTRACKER` is true, and it is set false (`script.lua:5, :147 (v0.13.0)`). In v0.12.0 it always ran (`script.lua:129`). It exports nothing in either version; its changes are the switch to the global `Data` (diffed).

`Source/base/data/script_state.lua` gained Active-only fields: `autoCenter`, `captureCurrentAngle`, `twinStickSpinSteer`, `heldSpinAngle`, `leftStick`, `rightStick` (:9-27 (v0.13.0)). It is internal to the physics script, not exported.

`Source/base/extension/physics_object.lua` gained a `reset()` and a soft end-stop mode (:44-57, :120-168 (v0.13.0)). No telemetry in it.

---

## 6. OneEightyDash

`Apps/OneEightyDash/` : a CSP Lua app, "Displays extra info needed for drivers of T-180s and similar vehicles" (`manifest.ini:3`). Version 0.1.0 → 0.1.1 (`manifest.ini:5`).

Two windows:

- **Wheels** (`OneEightyDash.lua:272-313`): for each wheel, steer angle from the wheel's `look` vector against the car's side vector (:277-280), whether the wheel spins backwards (`angularSpeed < -1`, :282-285), slip angle (:287-290), contact from load (:292-295), slip ratio (:297-300). All from `ac.getCar(0)`.
- **Heat bars** (:315-334): core and frame temperature from `ac.getCarPhysics(0).scriptControllerInputs[21]` and `[22]` (:320-321).

Both draw only when not in replay mode (:337, :343).

What changed: the windows are now ordinary movable app windows of fixed size (300×300 and 400×60, `manifest.ini:15-17, :26-28`) instead of being placed by the script at a computed screen position (`OneEightyDash.lua:339-355 (v0.12.0)` → `:338, :344 (v0.13.0)`). What it reads did not change. It does not read the new struct. It always shows car 0.

---

## 7. CSP

### 7.1 What the mod asks for

- `README.md:35`, same text in v0.12.0 and v0.13.0: "Custom Shaders Patch public version v0.2.8 or preview version v0.2.9p1 or higher". Not updated for v0.13.0.
- `Source/base/data/car.ini:5`, same in v0.12.0, v0.13.0 and main: `[_EXTENSION] REQUIRED_VERSION=3435`. Build 3435 is CSP 0.2.9 (link 1). CHANGELOG.md:179 (v0.10.0): "Lockout CSP version to v0.2.9public".
- Version check in Lua: not found. Searched every `.lua`, `.ini`, `.toml`, `.py` under `new_v0.13.0` for `getPatchVersion`, `patchVersion` and version strings.
- `CHANGELOG.md` v0.13.0 section (:288-390) names no CSP version.

Build numbers, from the changelog archive (link 1): 0.2.9 = 3435, 0.2.11 = 3465, 0.3.0 = 4293 (published 2026-10-28), 0.3.1 = 4302 (published 2026-10-29). So 0.3.1 passes the mod's own gate.

### 7.2 Commit 673e8a9, "Convert to numeric for CSP v0.2.11"

One file, `Source/base/data/script_opponent.lua`.

- v0.13.0 (:90): the trait's name with the car's number behind it, a string seed.
- main (:90-92): builds a whole number from the car's number and the letters of the name, and seeds with that.

This is in the opponent's trait roll, which runs for AI-controlled cars. Inferred from the commit title: on CSP 0.2.11 the string form fails or misbehaves, so v0.13.0 as released has a fault in the AI opponent on 0.2.11, fixed in the next commit and shipped as 0.13.1 (`Source/info.toml`, commit 42ab1e5).

On 0.3.x: the 0.3.0 log lists "`math.seededRandom()` fixed" under Lua Runtime (link 2). It does not say what was wrong. Inferred: the string form may work on 0.3.1, but I have no evidence either way; the numeric form on main is the safe one on both.

The other two commits after the tag are a version bump (42ab1e5) and a skin material value (484bb5d). Neither touches driving.

### 7.3 CSP 0.2.11 → 0.3.1: what touches this job

Source for all of this: the unofficial changelog archive, pages for 0.3.0 and 0.3.1 (links 2-5). The 0.3.0 page is one long list; it does not say it is cumulative since 0.2.11, but it carries every section and is about 160,000 characters, so I treat it as the full 0.3.0 log (inferred). The 0.3.1 page lists seven items, none about physics, AI, tracks or replays. 0.3.1-preview1 "was identical to" 0.3.0 apart from a missing module, and preview2 restored it. So the real distance is 0.2.11 → 0.3.0. The tool that read these pages for me returned restatements for long lines; the wording below is restated unless in quotes.

The download page labels 0.2.11 "recommended", 0.3.0 "buggy" and 0.3.1 "untested" (link 6).

**Car physics scripts**

- Custom setup items are now part of saved car state: car state saving was rewritten to store turbos, controllers, ERS/KERS, cosmic damage and custom setup items.
- "Editing custom physics setup sliders triggers ride height reevaluation as well".
- `ac.accessCarPhysics().brake` reporting 0 in pits: fixed. New wheel fields (`angularVelocity`, `surfaceGrip`, `surfacePitlane`, `surfaceValidTrack`), `targetGear`, `turboBoost`.
- `CUSTOM_SCRIPT_ITEM` can take its default from another ini file or another `setup.ini` section. New `EXT_LOOK = CHECKBOX`, `EXT_VISIBLE_WITH`, `EXT_ENABLED_WITH` for setup items. New `ac.configureSetupItems()`, `ac.configureSetupTabs()`.
- `ac.getSetupValue()` now returns a real `nil` for a missing value.
- `math.nan`, `math.isnan()` and `math.seededRandom()` fixed.
- `shared/…` Lua libraries now load from CSP's internal storage first; a script with its own same-named `shared/` files "might break". The mod's physics scripts require only their own `script_*` and `pid_*` files (read), so this does not touch them.
- Exceptions raised on the C++ side of the Lua API now stop the script entirely. Inferred: a call that used to fail quietly can now stop the car's physics script. This is the kind of fault 7.2 would produce.
- `__dirname` of physics scripts in packed data now points to `/data`; `ac.readDataFile()` works with relative paths in packed data.
- "Awake physics in pits" tweak changed: wheels no longer rotate. The mod removed its own forced awake in v0.13.0 (section 1.2).
- `physics.raycastTrack()` got an argument for backface culling, and raycasts got an argument for procedural surface noise. The mod's ride-height ray for downforce is `physics.raycastTrack(origin, dir, 2.0)` (`script.lua:487 (v0.13.0)`). Not found: whether the default behaviour of the three-argument call changed.
- A new threadpool for car physics and a rewritten main physics thread.

**AI and opponents**

- "A general issue with AI that has been around for a while affecting things has been fixed" (no detail given).
- Steering physically smoother below 7 km/h. Trajectories fixed (the "cautious steering" tweak had been breaking them). Impatient behaviour reworked.
- A custom lateral-grip estimation tweak is on by default. A grip-multiplier smoothing tweak. A tweak that disables stability assist unless sliding.
- "Adaptive AI" replaced by a different experimental tweak. Alternative AI updated. "Custom AI disabled by default".
- Many AI spline functions rewritten "to improve accuracy and stability". A crash with unusual AI splines fixed; a crash when AI cars use malformed splines fixed.
- Teleporting an AI through the physics API resets its time-to-start to 0; new `physics.setAITimeToStart()`. `physics.setAISpline()` takes an AI-hints file. New `physics.setAILapsToComplete()`, `physics.overrideAIRequestedFuel()`.
- New general options to disable lap invalidation by AI or by the physics API; lap invalidation from the AI functions happens less often.
- New events `ac.onCarAIToggle()`, `ac.onReplay()`.
- The 0.3.0 AI debug app shows real AI inputs, not smoothed ones.

**Track surfaces and track configs**

- Surface noise reworked: applied to each contact point on its own, better car placement on noisy surfaces. The automatic Sine → Perlin upgrade for invalid surfaces now goes to Simplex. New `_EXT_PERLIN_NOISE=SIMPLEX`.
- "Cars occasionally exploding on certain surfaces fixed".
- Collision engine: some colliders upgraded to convex (experiment); walls with no thickness and other odd geometry "should work better"; car-track contacts get stiffer with depth so cars do not pass through walls or ground; a fix for original physics on tracks with double-sided surfaces.
- "New KN5 loader is always active, physics meshes data stripping enabled by default". The old KN5 loader is no longer supported.
- The check for whether the track mesh can be altered during loading now follows the original logic and honours `[_EXTENSION] ALTERNATIVE_PHYSICS_MESH_DETECTION=1`.
- `physics.addTrackSurface()` fixed; live surfaces are now handled by ODE, not Embree. A new experiment uses ODE batch raycast instead of Embree for tyres.
- Track configs: `[SURFACE_WAV_OVERRIDE_…]`, `COG_OFFSET=AUTO` for track objects, `COLLIDER_DEBUG` removed (moved to the debug app), box guessing for track object colliders improved, a crash on malformed `WAV` values in `surfaces.ini` fixed, `FREQUENT_TRACK_CHANGES` works with layouts. KN5 streaming (experimental, per track config).
- "Physics setup for tracks no longer waits for textures to load".
- Pits check thresholds can be equalised (experiment).
- "Finished physics experiments can no longer be disabled online".

**Replays**

- Replay saving and loading made sturdier; watch the CSP log for "Couldn't load the entire replay".
- Missing cars load as pink boxes. Extended replay data loads from replays above 2 GB.
- A rare crash "related to cars storing custom physics values in replays with `car.ini` config" fixed. That is the feature the mod uses (5.4).
- Interpolation between states and state precision improved.
- AC loads the actual track and car ids when loading a replay.
- New `ac.getReplayFilename()`; `ac.onCarCollision()` works in replays.

**Controls**

- `controls.ini` is no longer parsed with INIpp, so `ac.ControlButton()` names can use more characters. `ac.ControlButton:setDisabled()` now works with hold mode. Unbinding every input of a button removes its section.
- New "Monitor connected devices" tweak (controllers plugged in while running).
- Axis remapping removed from the Gamepad FX module, moved to the Controller Tweaks app.
- New `LUT_LINEAR` flag for axes in `controls.ini`.
- "headless mode disables all the input (keyboard, gamepad and wheel)".

**Shared memory**

- "New fields for `ndSlip` in `acpmf_physics` at offset 0x250, zeroing shared memory files should be more reliable". A recorder that reads the physics shared-memory page by fixed size or offset should be checked against this.
- "Loaded best lap time shouldn't show up in shared memory or in race output".

Not found in the 0.3.0 or 0.3.1 logs: any line naming `ac.getScriptSetupValue`, `SCRIPT_INPUTS_REPLAY`, `ac.connect`, `ac.getGamepadAxisValue` or `ac.getJoystick*`. So I have no evidence that 0.3.x changed the calls the v0.13.0 controls and telemetry code depends on, and no evidence that it did not.

Not read: the thirty-odd 0.3.0 preview pages and 0.2.12-preview1 one by one. Not found: the official changelog on acstuff.club (its patch page lists versions and labels only) or a GitHub wiki changelog page.

---

## 8. Where I looked and did not find

- A Lua-side CSP version check in the mod: not found (7.1).
- The CSP rule for `DEFAULT=` on a `LUT=` item: not found (2.4).
- CSP documentation of lookup by `ID=`: not found (4.1).
- What CSP does with unmatched entries of an old setup file: not found (4.4).
- Whether the struct is readable from outside the game process: not found (5.5).
- A field that reports the afterburner button directly: there is none (5.5).
- Old `CUSTOM_SCRIPT_ITEM` indices 8, 18, 19: not present in v0.12.0.
- Per-item CSP changes to `ac.getScriptSetupValue`, `ac.connect`, gamepad and joystick calls between 0.2.11 and 0.3.1: not found (7.3).

## 9. Sources

Mod source, read at tags v0.12.0, v0.13.0 and commit 484bb5d: https://github.com/ohyeah2389/Assetto-T-180
Commits cited: 539f9af, 9b120cf, 9ef08b2, 709872a, 1f6d34d, 78d61a3, c455f6e, 19ef6c5, 673e8a9, 42ab1e5, 484bb5d.

Web:

1. CSP changelog archive (unofficial), version list with build numbers: https://c1xtz.github.io/csp-logs/
2. CSP 0.3.0, build 4293: https://c1xtz.github.io/csp-logs/0-3-0 (plain text: https://c1xtz.github.io/csp-logs/0-3-0.md)
3. CSP 0.3.1, build 4302: https://c1xtz.github.io/csp-logs/0-3-1
4. CSP 0.3.1-preview1, build 4294: https://c1xtz.github.io/csp-logs/0-3-1p1
5. CSP 0.3.1-preview2, build 4295: https://c1xtz.github.io/csp-logs/0-3-1p2
6. CSP download page with version labels: https://acstuff.club/patch/
7. CSP wiki, "Cars – Physics scripts": https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/Cars-%E2%80%93-Physics-scripts
8. CSP wiki, "Cars – Extra Replay Data": https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/Cars-%E2%80%93-Extra-Replay-Data
9. Telemetrick, as linked from the mod's changelog: https://www.overtake.gg/downloads/assetto-corsa-telemetrick.73265/
