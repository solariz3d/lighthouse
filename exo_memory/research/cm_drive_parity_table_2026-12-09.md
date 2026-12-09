# The Drive page parity table: what he kept, for T-180s (L317, pane O, on L, 2026-12-09)

LAP: L317, the non-author read of the three maps, as ONE table of what he kept, with addendum 1 folded in (his 07:06 ruling). TIER: check it.
His words: brief `exo_memory/briefs/t180_home_launcher.md`:162-174 (06:49), :175-190 (07:02 "content manager is for all cars, so some options
dont apply"; 07:04, his crossed-out screenshot). Ruling: `exo_memory/librarian/2026-12-09.laptop.md`:295-305.
The maps: A `cm_drive_map_modes_2026-12-09.md`, B `cm_drive_map_screen_2026-12-09.md`, E `cm_settings_map2_2026-12-09.md`, and A's L314
`cm_acsettings_map_2026-12-09.md`. The read of them (pointer checks, map errors) is the hand-back, `exo_memory/handback/p-l317-read-O_2026-12-09.md`.

## Sources (checked)

- **CM:** gro-ove/actools at `e5e5c94` (A's clone `C:\consonance-scratch\a-l312\actools`, E's `C:\consonance-scratch\e-l317\actools`). Pointers below are the maps'.
  Where I re-read one, the hand-back §1 says so.
- **The hub:** t180-track-builder `origin/p-l315-land` at `7d32915`, `src-tauri/src/launch.rs` (`git-blob 9328c84a…`; copy at
  `C:\consonance-scratch\o-l317\launch.rs`). RaceSpec is :36-54, and race.ini is written at :188-229. B read `dc8ee7e`.
  checked: `git diff --stat dc8ee7e 7d32915 -- src-tauri/src/launch.rs` → empty, so B's line numbers hold.
- **The T-180 cars:** the 14 car folders on L with `t180` in their id (`ma_t180_*` ×7, `ohyeah2389_t180_*` ×7).
  - Each keeps its data in `data.acd` (no `data\` folder). I read all 14 into scratch (`C:\consonance-scratch\o-l317\cars\`) with the
    room's read-only reader `t180-ai-driver/driver/tools/acdread.js` (L286).
  - On every key below, the 14 cars carry the same value, except `[AUTO_SHIFTER] UP/DOWN` (8200/5000 to 19500/13000).
  - checked: the dump in this turn (`node` over each car's `electronics.ini`, `drivetrain.ini`, `car.ini`, `tyres.ini`, `damage.ini`); all
    14 `tire_temp_curve.lut` and `tire_wear_curve.lut` are byte-equal (one md5 each across the 14).
  - Cross-checked against the car's repo, ohyeah2389/Assetto-T-180 at `931d883f1` (2026-12-04), `Source/base/data/electronics.ini` and
    `drivetrain.ini`, by `gh api`: the same PRESENT, FORCED_ON, ELECTRONIC and SUPPORTS_SHIFTER values.
- **Column "T-180":**
  - **yes** = it does something for these cars;
  - **no** = a T-180 file shows it does nothing;
  - **his call** = no file can settle it.
  - "(file)" means a T-180 file settles it, named in the evidence; "(inferred)" means the mechanism is AC's and was not run.

## Ruled (his 07:06, the librarian's note :295-305)

- **Assists: ONE locked T-180 set** (below). The hub does not show CM's assists preset; he crossed it out.
  - How the hub makes AC run this set under `race/config` is B's: CM's GameWrapper writes `assists.ini` from its own Quick drive assists
    (B §1 :30-39).
- **The route: extend race.ini through launch.rs.** This route was live-tested at L314 and L315. The `race/quick?presetFile=` route is not
  used: it is untested, and its preset has no skin field (B §6).

## The locked T-180 assist set

The 14 keys of CM's assists set (B §1, `Game.Properties.cs`:725-738 → `cfg\assists.ini [ASSISTS]`).

| assist (`assists.ini` key) | value | settled by | evidence |
|---|---|---|---|
| ABS (`ABS`) | 0, Off | **file** | `electronics.ini [ABS] PRESENT=0`, all 14. The repo's comment: "ABS always work if ABS assist is activated from realism menu UI", so a non-zero value would add a system the car does not have |
| Traction control (`TRACTION_CONTROL`) | 0, Off | **file** | `[TRACTION_CONTROL] PRESENT=0`, all 14, with the same comment. `[EDL] PRESENT=0` too |
| Stability control (`STABILITY_CONTROL`) | 0 | ruled (librarian) | no T-180 file names it: electronics.ini has no stability section |
| Ideal line (`IDEAL_LINE`) | off | ruled (librarian) | a display aid, no car file |
| Auto clutch (`AUTO_CLUTCH`) | 1 (on) | **file** | `drivetrain.ini [AUTOCLUTCH] FORCED_ON=1`, all 14 (repo `drivetrain.ini`:57). The car forces it, so the key changes nothing; 1 says what happens. Note: `script.lua`:175, :186 read the clutch input to light the afterburner, so the clutch control still matters (see the controls marks) |
| Auto-blip (`AUTO_BLIP`) | 1 (on) | **file** | `[AUTOBLIP] ELECTRONIC=1`, all 14. The repo's comment (`drivetrain.ini`:70): "If =1 then it is a feature of the car and cannot be disabled" |
| Auto shifter (`AUTO_SHIFTER`) | proposed off | his call | `[GEARBOX] SUPPORTS_SHIFTER=0` (paddles only), 6 gears. The cars carry `[AUTO_SHIFTER]` thresholds, but the assist is a driving aid, not a car feature. Off is CM's reset default (B :83) |
| Damage (`DAMAGE`) | proposed 100 % | his call | the cars model damage: `damage.ini [DAMAGE] INITIAL_LEVEL=20` and two damage zones; `engine.ini [DAMAGE] RPM_THRESHOLD=22000`. 100 is CM's reset default |
| Visual damage (`VISUALDAMAGE`) | proposed on | his call | CM's reset default. The cars have `VISUAL_OBJECT_0/1` damage parts |
| Fuel rate (`FUEL_RATE`) | proposed 1× | his call | `car.ini [FUEL] CONSUMPTION=0.003, FUEL=30, MAX_FUEL=60`; fuel is a setup item (`setup.ini [FUEL]`). 1× is the car as built |
| Tyre wear (`TYRE_WEAR`) | proposed 1× | his call, low stakes | `tire_wear_curve.lut`: 99.8 % at 0, 100 % from 0.1 to 15, 99.5 % at 50, 99.0 % at 120, 96 % at 150, so wear costs under 1 % of grip up to 120. 1× is the car as built |
| Slipstream (`SLIPSTREAM`) | proposed 1 | his call | no car file. 1 is CM's reset default |
| Tyre blankets (`TYRE_BLANKETS`) | off | his marks | he crossed the checkbox out (07:04). The key is still written, and off is CM's default |

- Not an AC assist, so not in the set: `car.ini [CONTROLS] STEER_ASSIST=1.0` and the car's own setup "Inversion Assist". Those are the car's.

## The kept items

Range and default are CM's, from the maps' pointers. "RaceSpec today" is launch.rs at `7d32915`:
- **yes** = a RaceSpec field;
- **fixed** = written with one value the user cannot change;
- **not written** = the key is absent.

### Car and track

| item | CM: range / default | race.ini key or file | RaceSpec today | T-180 | evidence / note |
|---|---|---|---|---|---|
| Car | CM's car list | `[RACE] MODEL` | yes, `car` (:37) | yes | the 14 car folders; the hub's pin list (brief 01:4x) |
| Skin | the car's enabled skins; CM remembers the last one per car (B §7) | `[RACE] SKIN`, `[CAR_0] SKIN` | yes, `skin` (:38); empty takes the first skin | yes | the picker reads each skin's `preview.jpg` and `ui_skin.json` (B §7) |
| Track | CM's track list | `[RACE] TRACK` | yes, `track` (:39) | yes | T-180 tracks: the brief's 01:4x pin list (Thunderhead needs a stamp) |
| Layout | the track's layouts | `[RACE] CONFIG_TRACK` | yes, `layout` (:40) | yes | |

### Modes

| item | CM: range / default | race.ini key | RaceSpec today | T-180 | evidence / note |
|---|---|---|---|---|---|
| Practice | tab; **no length control**, so `DURATION_MINUTES=0` (A, `GP`:144, :263); start Pits (`Practice.cs`:29) | `[SESSION_0] TYPE=1`, `SPAWN_SET` | yes, but `minutes` must be 1 or more (:132) and spawn is fixed `PIT` | yes | **builder trip** (A): CM writes 0 and launch.rs refuses 0 |
| ↳ Start from | Pits / Starting Line / Hotlap Start; default Pits | `[SESSION_0] SPAWN_SET` | fixed `PIT` | yes | any car |
| Hotlap | tab; TYPE 4, `HOTLAP_START` | `[SESSION_0]` | yes, `"hotlap"` | yes | |
| Race | tab; laps slider 1-120, typed 1-200; default 2 (`Race.cs`:252) | `[RACE] RACE_LAPS`, `[SESSION_0] LAPS` | yes, `laps` (:46) | yes | |
| ↳ Opponents | 1 to the track's pits − 1; default 7 (`RG`:452) | `[RACE] CARS`, `[CAR_n]` | yes, `ai_count` 0-31 (:47) | yes | each car has `ai.ini`. inferred: whether AC's AI drives a T-180 well is the AI line's question (parked at L311) |
| ↳ Opponent car | grid type, default Same car | `[CAR_n] MODEL SKIN` | partly, `ai_car` (:50), one car | yes | |
| ↳ Opponents strength | a range; default 85-95 (`RG`:436-437) | `[RACE] AI_LEVEL`, each `[CAR_n] AI_LEVEL` | partly, one `ai_level` (:48), default 90 | yes | **builder trip** (A): CM spreads a range, launch.rs writes one level |
| ↳ Opponents aggression | a range; default 0-0 (`RG`:442-443) | `[CAR_n] AI_AGGRESSION` | fixed 0 (:223), which is CM's default | yes | |
| ↳ Starting position | 0 (random) to n+1; default 7 (`RG`:453) | `[SESSION_0] STARTING_POSITION` | fixed last, n+1 | yes | |
| ↳ Jump start penalty | None / Teleport / Drive-through; default None | `[RACE] JUMP_START_PENALTY` | fixed 0, which is CM's default | yes | |

### Conditions

| item | CM: range / default | race.ini key | RaceSpec today | T-180 | evidence / note |
|---|---|---|---|---|---|
| Time | 08:00-18:00, or 00:00-23:59 with CSP; step 15 min; default 12:00 (`QDcs`:887) | `[LIGHTING] SUN_ANGLE` | yes, `hour` 8-18 (:52, :139), default 13 | yes | lighting, any car |
| Weather | installed weathers; default CM's default weather | `[WEATHER] NAME` | yes, `weather` (:53), default `3_clear` | yes | any car |
| Track state | presets; default built-in "Green" (`QDcs`:879). Editor: initial grip 85-100, transfer, randomization, lap gain | `[DYNAMIC_TRACK] SESSION_START RANDOMNESS LAP_GAIN SESSION_TRANSFER` | fixed 100 / 0 / 1 / 100 (:216) | yes (inferred) | the road's grip, so every car. "Green"'s own values were not traced (A). CM's fallback when the weather names none is 95 / 2 / 132 (`TrackStateViewModelBase.cs`:211-215), not launch.rs's |
| Temperature | 0-36 °C (0-72 with "expand bounds"), step 0.1; default 12 (`QDcs`:886); **written as a whole number** (`GP`:484, format `F0`) | `[TEMPERATURE] AMBIENT` | fixed 22 (:213) | **yes (file)** | the tyres' grip curve: `tire_temp_curve.lut` 0 °C 0.80, 20 °C 0.90, 40-80 °C 1.0 (all 14, `tyres.ini [THERMAL_FRONT/REAR] PERFORMANCE_CURVE`). The engine: `script_turbojet.lua`:46 reads `game.sim.ambientTemperature`. inferred: AC starts the tyres near ambient |
| Road temperature | off: CM writes CM's computed value (A: "Recommended", `GP`:517-534); with the box 0-60 °C | `[TEMPERATURE] ROAD` | fixed 28 (:213) | yes (inferred) | the same tyre curve. inferred: the road heats the tyres through `SURFACE_TRANSFER=0.02` (`tyres.ini`:115) |
| Wind speed | 0-35 km/h, min and max; default 10-10 (`QDcs`:889-890) | `[WIND] SPEED_KMH_MIN SPEED_KMH_MAX` | fixed 0 / 0 (:215) | yes (inferred) | the cars carry three aero wings with drag (`aero.ini` WING_0 BODY CD_GAIN 0.6, WING_1 REAR_LATERAL 1.0, FIN 0.2). inferred: AC's wind acts on them; not run |
| Wind direction | 0-360°; default 0 (`QDcs`:891) | `[WIND] DIRECTION_DEG` | fixed 0 (:215) | yes (inferred) | as wind speed |

### Hotlap and practice options, ballast and restrictor

| item | CM: range / default | race.ini key | RaceSpec today | T-180 | evidence / note |
|---|---|---|---|---|---|
| Penalties | on/off; default on (`QuickDriveSingleModeViewModel.cs`:59) | `[RACE] PENALTIES` | fixed 1 (:207), which is CM's default | yes | cutting rules, any car |
| Ghost car (Hotlap) | on/off; **default on** (`QuickDrive_Hotlap.xaml.cs`:35) | `[GHOST_CAR] PLAYING LOAD` | fixed 0 (:210): **off, unlike CM's default** | yes | any car |
| Do not record ghost car | on/off; default off | `[GHOST_CAR] RECORDING` = off if set, else CM's "always record" setting, else Ghost car (`.xaml.cs`:78 with `GP`:281) | fixed 0 | yes | |
| Ghost car advantage | 0-5 s, two decimals; default 0 | `[GHOST_CAR] SECONDS_ADVANTAGE` (`GP`:161) | **not written** | yes | |
| Ballast | 0-200 kg; default 0 | `[CAR_0] BALLAST` (`GP`:110) | fixed 0 (:219) | yes | mass, any car. The cars weigh `TOTALMASS=850`, so 200 kg is +24 % |
| Restrictor | 0-100 %; default 0 | `[CAR_0] RESTRICTOR` (`GP`:111) | fixed 0 (:219) | **his call** | inferred: AC's restrictor cuts the engine's power curve. These cars' jet thrust comes from Lua (`script_turbojet.lua`, `script_turboshaft.lua`), which it may not reach. Not run; a test drive settles it |

### Stats

| item | CM reads | Hub today | T-180 | note |
|---|---|---|---|---|
| Best lap (this car, this track) | `Docs\personalbest.ini [CARID@TRACKID] TIME` and CM's own lap-time store (B §5) | nothing | yes | a reader for `personalbest.ini`. Its track key form was not checked (B) |
| Best lap on this track (any car) | the same, fastest over all cars | nothing | yes | inferred: on a T-180 track, "any car" is mostly T-180s |
| Driven in car | CM `Progress\Profile.data`, `distancePerCar:<id>`, LZF-packed (B §5) | nothing | yes | an LZF reader is a new dependency, to ask first (B) |
| Driven on track | the same file, `distancePerTrack:` | nothing | yes | |

### Presets and Go

| item | CM | Hub today | T-180 | note |
|---|---|---|---|---|
| Save preset | CM's `Presets\Quick Drive\*.cmpreset` | none | yes | with the race.ini route ruled, the narrow form is the hub's own store, RaceSpec as JSON (B §6) |
| Share link | uploads to CM's server; the link format is in a closed dll (B §6) | none | **his call** | a design of our own, or none |
| Go | `QDcs`:1092 | yes, `acmanager://race/config` | yes | |

## Settings (step 3)

**E's split** (re-counted by `grep` over E's map: 28 rows marked `| SAFE |`, 261 marked `| CM-OWN`, plus E's bold by-hand Language row,
SAFE):

- **SAFE: AC's own files, which the hub may write.**
  - In Documents: `cfg\replay.ini` (quality, size, autosave limits), `cfg\gameplay.ini [PYTHON] ENABLE_PYTHON`, `cfg\python.ini` and
    `cfg\acos.ini` (app windows), `cfg\launcher.ini [WINDOW] LANGUAGE`.
  - In the AC install folder: `system\cfg\assetto_corsa.ini [AC_APPS] ENABLE_DEV_APPS`, `damage_displayer.ini`, `fanatec.ini [SETTINGS]`.
  - Plus each Python app's own ini.
  - With A's L314 pages, that is the whole AC side.
- **CM-OWN: CM's private `Values.data`.** This is CM's whole own tab (15 pages), plus 2 of CM's keys inside `fanatec.ini`. The hub
  mirrors the pages and links to CM; it does not write the store (E).
- **CSP:** out, by his 01:44.

**For a T-180 player, E's SAFE rows:**
- **yes:** the replay settings; app windows; language; damage displayer (the cars model damage); Fanatec LEDs and gear display (any
  player with that wheel).
- **his call:** Python apps on/off and developer apps.

**A's AC tab (L314 map), every row marked.**
- The order's "381 rows" is A's `grep -c '^| :'`, which counts the 18 table header lines (`| :line |`).
- The rows are **363**: 275 yes, 23 no, 9 his call, 56 headings. checked: `node marks.js` (`C:\consonance-scratch\o-l317\`) over the
  map's rows.
- None is cut; the full list is the appendix.
- The rules, first match wins:

| rule | mark | rows it takes | evidence (T-180 files) |
|---|---|---|---|
| F1 | no | Use H-shifter | `drivetrain.ini [GEARBOX] SUPPORTS_SHIFTER=0`: paddles only |
| F2 | no | ABS and Traction control (button groups, FFB "ABS effect", the HUD messages) | `electronics.ini` ABS and TC `PRESENT=0`, and the locked set has them off |
| F3 | no | Turbo (button groups, message) | `engine.ini [TURBO_0] COCKPIT_ADJUSTABLE=0` |
| F4 | no | Engine brake (button groups, message) | no engine-brake section in `engine.ini` |
| F5 | no | MGU-K / MGU | no ERS or KERS file or section |
| F6 | yes | Brake balance, brake bias | `brakes.ini [DATA] COCKPIT_ADJUSTABLE=1` |
| H1 | his call | Display downshift protection notification | no `[DOWNSHIFT_PROTECTION]` in the cars' `drivetrain.ini`. AC's default was not checked |
| H2 | his call | the online messages, and the Online button group | online is CM's; the server list is out (his 03:14) |
| H3 | his call | Developer apps | not a driving setting |
| Y | yes | everything else: video, audio, FFB, keyboard, gamepad, camera, HUD, replays, ghost display | any player, whatever the car. The clutch axis stays: the cars' `script.lua`:186 uses the clutch for the afterburner |

## For him (the choices left, with evidence)

Assists and the route are ruled (above). What no file settles:
1. **The values in the assist set that are his:** auto shifter, damage, visual damage, fuel rate, tyre wear, slipstream (proposals in the set's table).
2. **Restrictor:** keep it or not. These cars are jet-driven by script, and whether AC's restrictor touches that is one test drive.
3. **Share link:** our own design, or none (CM's is closed).
4. **Online messages and developer apps** in the hub's settings.
- **Not his, for the builder** (A's trips, plus one more):
  - Practice length: CM has none and launch.rs refuses 0.
  - Strength is a range in CM and one value in launch.rs.
  - Ghost car is on by default in CM and fixed off in launch.rs.
  - CM's defaults differ from launch.rs's fixed values for temperature (12 against 22), wind (10 against 0) and track state.

## Appendix: the 363 AC-tab rows, marked (by `:line` in each XAML page of `cm_acsettings_map_2026-12-09.md`)

- **AcSettingsVideo**
  - heading: :21 :84 :169 :216 :246 :320 :337 :349
  - yes: :55 :88 :97 :103 :115 :118 :121 :127 :131 :135 :140 :142 :154 :174 :181 :188 :195 :207 :211 :221 :228 :234 :236 :250 :259 :267 :274 :281 :287 :289 :293 :294 :299 :306 :313 :325 :331 :339 :341 :344 :350 :356 :357 :362 :363 :372
- **AcSettingsAudio**
  - yes: :20 :22 :28 :67 :73 :75 :78 :80 :83 :85 :88 :90 :93 :95 :98 :100 :103 :105 :112 :113
  - heading: :25 :71
- **AcSettingsGeneral**
  - heading: :14 :28 :36 :53 :84
  - yes: :18 :31 :32 :38 :42 :47 :49 :57 :67 :69 :86 :91 :93 :97 :98 :102 :104 :108 :110
- **AcSettingsSystem**
  - yes: :15 :16 :23 :27 :31 :35 :39 :44 :45 :52 :58 :72 :76 :80 :86 :88 :92 :94 :100 :108 :111 :114 :122 :125 :127 :134 :137 :139 :152 :153 :157 :159 :167 :172 :176 :177 :182 :183 :187 :201 :202 :212 :214 :222 :226 :235 :239 :248 :252 :261 :265 :273
  - his call (H3): :19
  - heading: :70 :98 :105 :149 :163 :192 :218
- **AcSettingsView**
  - yes: :16 :19 :23 :27 :31 :35 :39 :51 :53 :56 :61 :63 :67 :69 :73 :76 :86 :91 :92 :103 :105 :109 :111 :115 :117 :127 :130 :134 :138 :143 :147 :155 :158
  - his call (H1): :43
  - heading: :48 :84 :123 :151
  - no (F2): :161 :164
  - no (F3): :167
  - yes (F6): :170
  - no (F4): :173
  - no (F5): :176
  - his call (H2): :181 :184 :187 :190 :193 :196
- **AcSettingsChaseCamera**
  - yes: :14 :27 :28 :33 :34 :39 :40
  - heading: :24
- **AcSettingsControls**
  - yes: :30 :42
  - heading: :40 :73 :130
- **AcSettingsControls_Wheel_Buttons**
  - yes: :16 :42 :44
  - heading: :20 :74 :77
  - no (F1): :23
  - yes (F6): :50
  - no (F3): :53
  - no (F2): :56 :59
  - no (F4): :62
  - no (F5): :71
- **AcSettingsControls_Wheel_ForceFeedback**
  - yes: :15 :16 :19 :24 :25 :29 :31 :38 :39 :43 :44 :48 :49 :60 :64 :69 :70 :73 :85 :97 :101 :111 :112 :117 :118 :123 :124 :127 :134 :135 :148 :170 :172 :176 :178 :181 :187 :190 :194 :196 :206 :228 :229 :233 :234 :244 :250 :251 :255 :256
  - heading: :35 :58 :91 :141 :167 :225 :238
  - no (F2): :53 :54
- **AcSettingsControls_Wheel_System**
  - yes: :51 :195 :198 :201
  - heading: :170 :176 :179 :185 :188 :192
  - his call (H2): :173
- **AcSettingsControls_Wheel_Patch**
  - yes: :91
  - heading: :141
- **AcSettingsControls_Keyboard_Main**
  - heading: :20 :36 :51
  - yes: :22 :24 :27 :29 :32 :34 :37 :40 :44 :46 :62 :67 :81 :102 :113
- **AcSettingsControls_Keyboard_Buttons**
  - yes (F6): :16
  - no (F3): :20
  - no (F2): :24 :28
  - no (F4): :32
  - no (F5): :36
  - heading: :40 :44
- **AcSettingsControls_Controller_Main**
  - yes: :18 :20 :22 :26 :36 :48 :53 :55 :60 :62 :67 :69 :74 :76 :81 :83 :88 :90
  - heading: :44
- **AcSettingsControls_Controller_Buttons**
  - yes: :15
  - heading: :22 :49 :52
  - yes (F6): :25
  - no (F3): :28
  - no (F2): :31 :34
  - no (F4): :37
  - no (F5): :46
