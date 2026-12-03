# Car setups (tunes) for the AI car: where they live, how an AI gets one, and what the script can read

Reader for the librarian, 2026-12-03, on L. Read only; nothing changed, nothing run but greps and small reads
(acs.exe was running, count 1, so every command was kept light). Each statement is marked **read:** (a file:line
or URL actually opened) or **inferred:**.

## Five-line answer

1. A tune is a plain INI file at `Documents\Assetto Corsa\setups\<car folder>\<track folder or generic>\<name>.ini`; each section is one setup item with `VALUE=` (read: his folder, below).
2. Stock AC gives AI cars their own setup lookup ("Looking for AI setups in: / Could not find any AI setup files / AI SETUP FOUND" in tonight's log); community reports name `ai_default.ini` as the file, with mixed results; `[CAR_n] SETUP=` exists in race.ini but whether it reaches an AI car is **unknown** (no source opened says).
3. A CSP car physics script CAN read the live gear ratios (`ac.getCarPhysics(i).gearRatios`, `finalRatio`), the rev limiter (`rpmLimiter`), tyre radius, any setup item (`ac.getSetupValue(id)`), and an estimate of top speed per gear (`ac.getCarMaxSpeedWithGear`), and can write its own `CUSTOM_SCRIPT_ITEM`s.
4. Top speed in a gear = rev limit × 2π × tyre radius ÷ (60 × gear ratio × final ratio), × 3.6 for km/h; for this car it is a cap only if the limiter binds before thrust runs out.
5. Simplest design: drop his tune into the AI car's own setups folder (keyed by the AI car's folder name, `b_d691_t180_ai`, not his car's), then measure the cap on one calibration lap with the script logging `getCarMaxSpeedWithGear` and actual speed, rather than trusting either the file or the forum.

## 1. Where a setup is stored, its format, how it is keyed

- read: CSP's SDK names the folder: `ac.FolderID.UserSetups` = "…/Documents/Assetto Corsa/setups" (`lua-sdk/ac_car_cphys/lib.lua:320`, `:356`).
- read: the shape on this laptop, `C:\Users\zackn\OneDrive\Documents\Assetto Corsa\setups\`: 12 car folders, 45 files, 56 track folders at depth 2. Every file is `setups/<car folder>/<track folder>/<name>.ini`, usually with a same-named `.sp` beside it (19+2+3 `.ini`, 16+2+3 `.sp` in the counted names). Track folder `generic` is the any-track slot (e.g. `abarth500/generic/last.ini`); `last.ini` is the auto-saved last setup.
- read: his car `ohyeah2389_t180_mach6` has 13 track folders (among them L-S1, L-S2 and L-S4 by label, our own test tracks `e_l286_2b`, `t180b_apron_test_banking_test`, `t180b_laniakea` and `t180b_test_track_100`, a `generic` folder, and five other authors' tracks, not named here), 22 files, including one named `top speed.ini`. So some of his tunes are already on L, not only on D. Values were not printed. (Mended 2026-12-03 07:5x: the folder list named other authors' tracks; the list itself is in his `setups` folder on L.)
- read: the `.sp` file is an INI with `[PRESET_0..2]` holding `COMPOUND`, `FUEL`, `PRESSURE_*` keys: these are the quick-pit presets, not the tune.
- read: section names (values not printed) of `ohyeah2389_t180_mach6/coast/1.ini`: `[INTERNAL_GEAR_2]` … `[INTERNAL_GEAR_7]` (six forward gears), `[FINAL_RATIO]`, `[WING_1]`, `[TYRES]`, `[PRESSURE_LF/RF/LR/RR]`, `[FUEL]`, `[BRAKE_POWER_MULT]`, `[FRONT_BIAS]`, front/rear/centre diff coast/power/preload, `[AWD_FRONT_TORQUE_DISTRIBUTION]`, `[CUSTOM_SCRIPT_ITEM_0..7, 10..17, 20, 21]`, `[CAR]`, `[__EXT_PATCH] VERSION`. A stock GT3 (`ks_ferrari_488_gt3/generic/last.ini`) adds springs, dampers, packers, rod lengths, camber, toe, ARBs, `[ENGINE_LIMITER]`, `[WING_2]`. A road car (`abarth500/generic/last.ini`) has only tyres, pressures, fuel, TC, ABS, camber, toe, brake power.
- inferred: the sections present are exactly the items the car's own `data/setup.ini` declares adjustable (the abarth vs GT3 difference fits this); gear and final-ratio `VALUE=`s are most likely indices into ratio lists that `setup.ini` points at, not ratios. Not checked: car data was out of bounds.
- read: the `CUSTOM_SCRIPT_ITEM_n` sections are CSP script setup items; a physics script reads them with `ac.getScriptSetupValue(id)` ("ID from section in setup.ini", `lib.lua:8801-8805`). inferred: on this car the thrust or jet settings likely sit in those items, so a tune can change thrust as well as gearing.
- read: CSP flag `SKIP_CREATING_SETUP_FOLDERS=1` (`extension/config/general.ini:224`): AC only creates the track folder for the track in use.

## 2. How an AI car gets a setup

- read: this laptop's `Documents\Assetto Corsa\cfg\race.ini`: `[RACE] FIXED_SETUP=0` (`:46`), `[CAR_0] SETUP=` empty (`:61`), and the AI car `[CAR_1] MODEL=b_d691_t180_ai` with `SETUP=` empty (`:110-112`), `AI_LEVEL=80`.
- read: tonight's AC log `Documents\Assetto Corsa\logs\log.txt`: `:125` "[RACE] FIXED_SETUP: 0"; `:620` "AI GENOME: 1.001 1.000Looking for AI setups in:" (path printed empty); `:621` "Could not find any AI setup files"; `:628` "AI SETUP FOUND"; `:629` "RATIO 0: 3.000000"; `:630` "Checking: WING_8"; `:622` "AI changeDnRPM=7200 chup=6000.000000". So stock AC runs an AI-specific setup step for every AI car: it looks for AI setup files, found none tonight, then applied something it calls an AI setup.
- inferred: "AI SETUP FOUND" after "Could not find any AI setup files" is probably AC's built-in fallback (the car's default setup, or an AI-chosen gearing). That would explain why the AI copy is not running his tune. It does not by itself explain why the AI went faster than his car.
- read: no folder named `b_d691_t180_ai` exists under `setups\`, and no file named `ai*` exists anywhere under `setups\` (find, tonight). The AI copy is a separate car folder, so any per-car setup lookup keys on `b_d691_t180_ai`, not on `ohyeah2389_t180_mach6`.
- Community claim, NOT opened (overtake.gg and gtplanet returned 403 to the fetcher): the search summary of a forum thread (https://www.racedepartment.com/threads/ai-setups.141364/, which redirects to overtake.gg) says a setup saved as `ai_default.ini` in `setups/<car>/<track>/` is picked up by the AI, a user saw the log say it was found, but the AI still ran stock gearing, and `FIXED_SETUP=0` was suspected. Another thread's summary says the AI uses gearing from `ai_default` but ignores aero. **Treat as unverified and contradictory.**
- read: CSP's feature manifest lists `RACEINI_SETUP_SUPPORT=1` (`extension/config/data_manifest.ini:36`). What it covers (player car only, or each `[CAR_n]`) is **unknown**: no doc on disk explains it.
- read: CSP exposes `fixedSetup` as a sim flag (`lib.lua:4293`). read: the apps SDK's `ac.loadSetup` "Works only from setup menu, and only if setup is not fixed" and paths are relative to `setups\<car ID>` (`lua-sdk/ac_apps/lib.lua:15108-15112`); the spinner calls (`ac.getSetupSpinners`, `ac.setSetupSpinnerValue`, `:15062-15091`) act on the player's setup menu, not an AI car.
- Content Manager: nothing opened shows a per-opponent setup option. **Unknown**; the one search summary said a user found none.
- Summary: whether `SETUP=` under an AI `[CAR_n]` is applied, and whether `ai_default.ini` applies gearing, are both unsettled. One test settles each (section 5).

## 3. What a CSP car physics script can read at run time

All read from `lua-sdk/ac_car_cphys/lib.lua` (9,263 lines):
- `ac.getCarPhysics(index)` returns `ac.StateCarPhysics` (`:3719`; graphics rate, "might be a few physics frames late", `:3712-3713`) with `gearRatio`, `finalRatio` (`:4149-4150`) and `gearRatios number[]`, items start at 0 (`:4162`).
- `ac.getCarMaxSpeedWithGear(carIndex, gearIndex)`: "an estimate of maximum speed for a given gear in km/h, -1 if it can't be computed … 0 if there is no such gear" (`:3250-3255`).
- `ac.StateCar.gearCount` (excluding N and R, `:3853`), `rpmLimiter` (`:3912`), `drivetrainSpeed` (`:3917`).
- Wheel `tyreRadius` in metres (`ac.StateWheel`, `:3774`).
- Physics-rate state `ac.accessCarPhysics()` → `ac.StateCphysCar` (`:8446`, class `:9078`): `rpmLimit` (change with `ac.setEngineRPMLimit`, `:8845`), `gearsFinalRatio` (`:9101`), `speedKmh`, `requestedGearIndex`.
- Setup items: `ac.getSetupValue(id)` returns a reference to any setup item by its setup.ini ID (`:8824-8828`); `ac.getScriptSetupValue(id)` for custom script items (`:8801-8805`); `ac.setScriptSetupValue(id, value)` writes one (`:8830-8835`); `ac.onSetupValueChange` fires only on user changes (`:8818-8822`); `ac.INIConfig.currentSetup()` returns the loaded or saved setup INI, not unsaved pit changes (`:5893-5898`); `ac.reportIncompatibleSetup` (`:8814-8816`); `ac.getCarSetupState()` is the player's car only (`:3370-3372`).
- Writers: `ac.setGearsFinalRatio(finalRatio)` "can be overriden by setup if available" (`:8507-8509`).
- **Absent** from this lib (grep returned nothing): `ac.getCarSetup`, `ac.setSetupSpinnerValue`, `SetupItem`, `ac.getCarMaxSpeed` (only the `…WithGear` form exists), and any call that writes an individual gear ratio.
- inferred: `getSetupValue("INTERNAL_GEAR_6")` most likely returns the spinner value (an index), so the ratio itself should be read from `gearRatios`. inferred: on an AI car the script reads that AI car's own setup. Both untested.

## 4. Top speed per gear

    v_max(gear) [km/h] = 3.6 × (2π × r × RPM_limit / 60) / (g_gear × g_final)

r = tyre rolling radius in m, RPM_limit = limiter, g = ratios (engine turns per wheel turn = g_gear × g_final).

Worked, made-up numbers: limiter 10,000 rpm, r = 0.35 m, 6th = 0.80, final = 3.00.
Wheel rpm = 10,000 / (0.80 × 3.00) = 4,166.7. Wheel circumference = 2π × 0.35 = 2.199 m.
v = 4,166.7 × 2.199 / 60 = 152.7 m/s = **549.8 km/h**.

inferred caveats: the loaded radius is smaller than nominal and wheel slip adds speed, so measured speed differs by a few percent; and it is a cap only if the limiter binds. For a thrust car, top speed is min(gear cap, speed where thrust = drag); tonight's 646 km/h "in 6th at the rev limit" says the gear cap binds for his car and tune. Acceleration below the cap comes from thrust (likely a script item) minus drag, which the gear file does not give.

## 5. Simplest workable design (six lines)

1. He copies each per-track tune into `setups\b_d691_t180_ai\<track>\` (the AI car's folder), saved twice: as his name and as `ai_default.ini`.
2. The AI physics script, at start, logs `gearRatios`, `finalRatio`, `rpmLimiter`, `tyreRadius`, its `CUSTOM_SCRIPT_ITEM` values, and `getCarMaxSpeedWithGear(i, n)` for every gear, to a file.
3. The offline model takes its top-speed cap from that log (the formula above as a cross-check), not from a constant.
4. Acceleration and real top speed come from one calibration lap, the AI flat out on the longest straight, logging speed vs time; fit thrust and drag from it.
5. Uncertain: does the AI read `ai_default.ini`? Test: one run with an extreme final ratio in that file; the log line "Could not find any AI setup files" should disappear and the logged `finalRatio` should change.
6. Uncertain: does `[CAR_1] SETUP=<name>` in race.ini apply to the AI? Test: same extreme tune named there with no `ai_default.ini`; compare logged `finalRatio`. Also uncertain whether script items (thrust) apply to the AI the same way; the same log answers it.

## 6. What cannot be promised

- That stock AC or CSP applies a user tune to an AI car at all: the forum record conflicts, and no official source was opened.
- That a tune applies whole: one report says AI ignores aero; AC's own AI step ("Checking: WING_8", "RATIO 0") may override parts.
- That the AI car matches his car on the same tune: it is a separate car folder (`b_d691_t180_ai`) whose data may differ, and tonight it was faster on no tune.
- That the gear-ratio formula gives his car's real top speed: slip, loaded radius, and thrust running out before the limiter can each move it.
- That his desktop tunes reach L: the transfer path is the room's business, not covered here; note some of his tunes are already on L.

## Searches used (3 of 5); pages opened

- Search 1–3 returned forum results only. Fetch attempts: racedepartment.com thread 141364 (301 to overtake.gg), overtake.gg 141364 (403), overtake.gg 160012 (403), gtplanet post 13574521 (403). **No web page was successfully opened; every web claim above is a search-summary claim and is labelled so.**
