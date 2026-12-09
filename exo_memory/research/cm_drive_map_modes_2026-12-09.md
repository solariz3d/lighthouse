# Content Manager's Quick drive, every mode and the conditions: a source map for the T-180 hub (L317, pane A, on L, 2026-12-09)

LAP: L317, the full Drive and Settings map, phase 1: maps only, read-only. A's third: the Quick drive controls in every mode, and the
conditions. Order: chair 12:50:44Z. TIER: just do it (a source map). His words: brief `exo_memory/briefs/t180_home_launcher.md`:162-174
(06:49, "we are missing so many functions from the drive screen, we need to replicate every function"). Still out by his word: career,
championships, challenges (01:52), a server list (03:14). B maps the rest of the drive screen and E the settings; where a control sits on
both sides of the line, it is named here and left to B (see "The line with B").

## Source and method (checked)

- **CM:** gro-ove/actools (MS-PL), the L312 clone `C:\consonance-scratch\a-l312\actools` at `e5e5c94` (2026-06-17), as in L312 and L314.
  - Sparse paths added for this map: `AcTools/Processes`, `AcManager.Tools/SemiGui`.
  - Files outside the sparse paths were read with `git show e5e5c94:<path>`: `AcManager.Controls/ViewModels/RaceGridViewModel.cs`, `RaceGridMode.cs`, `TrackStateViewModelBase.cs`; `AcManager.Tools/GameProperties/{WeatherDetails,WeatherSpecificDate,CustomTrackState,NewModeDetails}.cs`; `AcManager.Tools/Data/PatchHelper.cs`.
- **The hub:** `src-tauri/src/launch.rs` on the builder's `origin/p-l315-land` at `7d32915` (2026-12-09 06:06), blob `git-blob 9328c84a…`
  (`git ls-tree origin/p-l315-land src-tauri/src/launch.rs`). RaceSpec is `launch.rs`:36-54; the whole race.ini is written at :190-228.
- **Labels** are CM's English strings: `AppStrings.resx` / `ToolsStrings.resx` resolved by `C:\consonance-scratch\a-l317\lab.js` (read only;
  it prints a XAML file with every `{x:Static …Strings.Key}` replaced by its English text).
- **Structure only.** No CM code was copied into any repository. This map quotes CM's labels, ini section and key names (AC's own format),
  and file:line pointers.
- **CM was not run.** This is CM's source, not a saved race.ini.

**Short names used in the tables** (all paths under the clone):

| short | file |
|---|---|
| GP | `AcTools/Processes/Game.Properties.cs` (the race.ini writer) |
| QD / QDcs / QDC | `AcManager/Pages/Drive/QuickDrive.xaml` / `QuickDrive.xaml.cs` / `QuickDrive.Conditions.cs` |
| Practice, Hotlap, Race, … | `AcManager/Pages/Drive/QuickDrive_<mode>.xaml` (`.cs` = its `.xaml.cs`) |
| Single | `AcManager/Pages/Drive/QuickDriveSingleModeViewModel.cs` (Practice, Hotlap, Drift, Time attack) |
| RG | `AcManager.Controls/ViewModels/RaceGridViewModel.cs` |
| TSE / TSVM | `AcManager/UserControls/TrackStateEditor.xaml` / `AcManager.Controls/ViewModels/TrackStateViewModelBase.cs` |
| CAC | `AcTools/CommonAcConsts.cs` |
| L | the hub's `launch.rs` at `7d32915` |

**The RaceSpec column:** **yes** = RaceSpec carries it; **fixed** = launch.rs writes the key with one value the user cannot change; **no** =
launch.rs does not write the key at all.

## How a mode reaches race.ini (checked)

- GO calls `QDcs`:1092 `Go()`. It builds four parts and hands them to the mode's `Drive(...)` (`QDcs`:1133-1153):
  - basic: car, skin, track, layout (`GP`:93-99, `[RACE] MODEL SKIN TRACK CONFIG_TRACK`);
  - assists (B's half);
  - conditions (`GP`:475-499, below);
  - track state (`GP`:594-622, below);
  - extras: the specific date, the weather details, the custom track state.
- Each mode adds its own mode-properties class (`GP`:136-473). Every one of them writes `[RACE] FIXED_SETUP=0`, `PENALTIES`,
  `JUMP_START_PENALTY` (`GP`:146-152), and `[HEADER] __CM_FEATURE_SET=2` (`GP`:154).
- Session TYPE numbers (`GP`:21-46): Practice 1, Qualification 2, Race 3, Hotlap 4, Time attack 5, Drift 6, Drag 7.
- Start types (`GP`:56-60): Pits `PIT`, Starting Line `START`, Hotlap Start `HOTLAP_START`.

## The mode picker

| control | label | range / default | writes | RaceSpec |
|---|---|---|---|---|
| tab | Practice | `QD`:996 | Practice's `SESSION_0` | yes, `session:"practice"` (L:128) |
| tab | Hotlap | `QD`:997 | Hotlap's `SESSION_0` | yes, `"hotlap"` (L:128) |
| tab | Race | `QD`:998 | Race's `SESSION_0` | yes, `"race"` (L:128) |
| drop-down (his "MORE ▸") | Track day, Weekend, Drift, Drag, Time attack, then "Custom modes" | `QD`:73; list `QDcs`:364-384 | each mode's own | no for all five; L has a `"qualify"` session CM's Quick drive does not offer |
| default mode | — | Race (`QDcs`:874) | — | — |

## Mode rows

### Shared by several modes

| control | label | range / default | writes (file:line) | RaceSpec |
|---|---|---|---|---|
| check box | Penalties (Practice:23, Hotlap:24, Drift:22, TimeAttack:23, Race:130, Trackday:122, Weekend:131, Drag:37, Custom:172) | on (`Single`:59; `Race.cs`:250) | `[RACE] PENALTIES` (`GP`:151; Race-family :399) | fixed: `PENALTIES=1` (L:207) |
| ↳ in Drag | the box is drawn but not passed: `Drag.cs`:92-98 sets no Penalties, and `GP`:344 writes `PENALTIES=true` | — | `GP`:344 | fixed, as CM (by effect) |
| value + slider | Ballast, kg (Practice:34-35, Hotlap:42-43, Drift:33-34, TimeAttack:29-30) | 0-200, default 0 | `[CAR_0] BALLAST` (`GP`:110) | **B's** (see "The line with B") |
| value + slider | Restrictor, % (Practice:39-40, Hotlap:47-48, Drift:38-39, TimeAttack:34-35) | 0-100, default 0 | `[CAR_0] RESTRICTOR` (`GP`:111) | **B's** |

### Practice (`Practice.xaml`, `Practice.cs`, `GP`:248-266)

| control | label | range / default | writes | RaceSpec |
|---|---|---|---|---|
| combo | Start from: | Pits / Starting Line / Hotlap Start; default Pits (`Practice.cs`:29, :44) | `[SESSION_0] SPAWN_SET` (`GP`:264) | fixed: `PIT` (L:197) |
| (none) | session length | **CM has no control.** `Duration` stays 0 (`GP`:144), so `DURATION_MINUTES=0` (`GP`:263) | `[SESSION_0] DURATION_MINUTES` | L requires `minutes ≥ 1` (L:44, :131) |
| (none) | name, type | "Practice", TYPE 1 | `GP`:261-262 | same (L:197) |
| (none) | groove | 10 / 30 / 0 | `[GROOVE]` (`GP`:256 → :167-172) | fixed 10 / 1 / 1 (L:212) |

### Hotlap (`Hotlap.xaml`, `Hotlap.cs`, `GP`:268-292)

| control | label | range / default | writes | RaceSpec |
|---|---|---|---|---|
| check boxes + slider | Ghost car / Do not record ghost car / Ghost car advantage (Hotlap:30-54) | on / off / 0-5 s, 0 (`Hotlap.cs`:35) | `[GHOST_CAR] PLAYING RECORDING LOAD SECONDS_ADVANTAGE` (`GP`:157-165, via :281) | **B's** ("ghosts"); L fixes all to 0 (L:210) |
| (none) | spawn, type | `HOTLAP_START`, TYPE 4, groove 10/1/1 | `GP`:282, :288-290 | same (L:200), groove same (L:212) |

### Race (`Race.xaml`, `Race.cs`, grid in `RG`, `GP`:378-413)

| control | label | range / default | writes | RaceSpec |
|---|---|---|---|---|
| value + log slider | Race duration (laps) (:37-46) | slider 1-120, log, middle 40 (:43); typed: clamp 1-200, or 999 with "expand bounds" (`Race.cs`:108, :118); default 2 (`Race.cs`:252) | `[RACE] RACE_LAPS` (`GP`:397); `[SESSION_0] LAPS` (`GP`:409) | yes, `laps` (L:46) |
| range slider | Opponents strength (:51-89) | min..max; floor 70, or 30 with "expand bounds", shown from 50 (`RG`:1070-1072); clamp to the AI-level-minimum setting and 100 (`RG`:1079, :1098); default 85-95 (`RG`:436-437) | `[RACE] AI_LEVEL` = the max when the range is one value, else 100 (`Race.cs`:364, `GP`:395); each `[CAR_n] AI_LEVEL` spread over the range (`RG`:1397, `GP`:182) | partly: one `ai_level` for all (L:48, :206, :223); no range |
| toggle | AI arrange order: Ascending/Descending (:62-65) | default Descending (`RG`:439) | order of the levels over the grid | no |
| check box | Arrange AI strength based on P/W ratio (:68-69) | off (`RG`:440) | the same | no |
| slider | Randomization: (:73-75) | 0-100 %, default 10 % (`RG`:438) | the same | no |
| check box | Show AI level in driver's name (:78-79) | a CM setting (`RG`:1133-1140) | `[CAR_n] DRIVER_NAME` "Name (95%)" (`RG`:1433-1448, `GP`:184) | no (L names "AI n", L:222) |
| check box | Show relative range (:83) | stored UI flag | nothing | — |
| range slider | Opponents aggression (:93-125) | 0-100 both ends (`RG`:1148, :1167); default 0-0 (`RG`:442-443) | each `[CAR_n] AI_AGGRESSION` (`RG`:1398, `GP`:183) | fixed: `AI_AGGRESSION=0` (L:223) |
| toggle, check box, slider | arrange order / Randomization / Show AI aggression in driver's name (:102-115) | as for strength; random 10 % (`RG`:444) | as for strength | no |
| combo | Penalty for jump start (:136-137) | None / Teleport to pits / Drive-through (`Race.cs`:59-63, values 0/1/2 `GP`:47-50); default None (`Race.cs`:251) | `[RACE] JUMP_START_PENALTY` (`GP`:400) | fixed: 0 (L:207) |
| combo | Grid type: (:142-144) | Same car, Same group, Filtered by, Manual, Custom, plus saved grid presets (`RaceGridMode.cs`:20-28); default Same car (`RG`:451) | `[CAR_n] MODEL SKIN` (`GP`:178-179) | partly: `ai_car`, one car for all, skins cycled (L:50, :153) |
| value + slider | opponents (:147-153) | 1 to the track's pit count − 1 (`RG`:1027, :1325); default 7 (`RG`:452) | `[RACE] CARS` = n+1 (`GP`:394); one `[CAR_n]` each | yes, `ai_count` 0-31 (L:47, :31) |
| value + slider | Starting position (:167-177) | 0 (random) to opponents+1 (`RG`:1328, :1350); default 7 (`RG`:453) | `[SESSION_0] STARTING_POSITION`; 0 becomes a random place (`Race.cs`:367-368, `GP`:410) | fixed: last, n+1 (L:226) |
| side column | the grid editor (`RaceGridEditorColumn.xaml`) | Arrange way: Shuffle/Random (:82-84), Car variety limit (:87-88), Pick skins sequentially (:93-94), Avoid cars without skin numbers (:97-99), Global: Use skins' names (:103-104), Add a car (:114, :148), a filter (:162), save/share a grid preset (:182-183), and per entry: delete, clone (:193-256) | `[CAR_n] MODEL SKIN DRIVER_NAME NATIONALITY BALLAST RESTRICTOR AI_LEVEL AI_AGGRESSION EXT_AI_RESTRICTIONS` (`GP`:176-189) | no, beyond `ai_car` |
| (per-entry popup) | a car's own AI level, aggression, ballast, restrictor, name, nationality, skin | `RG`:336-375, :1452-1462 | the same `[CAR_n]` keys | no; **not opened here** (see "Not mapped") |
| (none) | spawn, type, name | `START`, TYPE 3, "Quick Race"; groove 10/30/0 | `GP`:379, :386, :404-411 | same spawn and type (L:199); groove 10/1/1 (L:212) |

### Drift (`Drift.xaml`, `Drift.cs`, `GP`:358-376)

| control | label | range / default | writes | RaceSpec |
|---|---|---|---|---|
| combo | Start from: (:28-29) | as Practice; default Pits (`Drift.cs`:31, :46) | `[SESSION_0] SPAWN_SET` (`GP`:374) | no (no drift session) |
| (none) | type, name, length | TYPE 6, "Drift Session", `DURATION_MINUTES=0` | `GP`:371-373 | no |
| (none) | drift mode | `[RACE] DRIFT_MODE` is written **false** (`GP`:149); the session type carries drift | `GP`:149 | fixed 0 (L:206) |

### Drag (`Drag.xaml`, `Drag.cs`, `GP`:312-356)

| control | label | range / default | writes | RaceSpec |
|---|---|---|---|---|
| value + slider | Total (rounds) (:25-27) | slider 1-20; clamp 0-50 (`Drag.cs`:47); default 10 (`Drag.cs`:76) | `[SESSION_0] MATCHES` (`GP`:353) | no |
| combo | Grid type: (:31-33) | as Race; one opponent (`Drag.cs`:77) | `[CAR_1]` (`GP`:325-335) | no |
| value + slider | Opponents strength (:43-45) | floor as Race, to 100 | `[RACE] AI_LEVEL` (`GP`:341; `Drag.cs`:94) | no |
| side column | the grid editor | as Race | `[CAR_1]` | no |
| (none) | type, start | TYPE 7, `START` (`GP`:316, :351-352); `CARS=2` (`GP`:340) | — | no |

### Time attack (`TimeAttack.xaml`, `TimeAttack.cs`, `GP`:294-310)

| control | label | range / default | writes | RaceSpec |
|---|---|---|---|---|
| (only Penalties, Ballast, Restrictor: see above) | — | needs a track tagged "circuit" (`TimeAttack.cs`:19) | TYPE 5, "Time Attack", `START`, `DURATION_MINUTES=0` (`GP`:304-308) | no |

### Track day (`Trackday.xaml`, `Trackday.cs`, `GP`:415-434)

| control | label | range / default | writes | RaceSpec |
|---|---|---|---|---|
| strength, aggression, Penalties, Grid type, opponents | as Race (:37-140) | as Race | as Race; the player's start is fixed at 1 (`Trackday.cs`:84) | no |
| check box | Fixed opponents strength (:116-117) | bound to `AiLevelFixed`, a get-only property (`RG`:1142) | nothing of its own | no. inferred: the box shows the state and cannot set it. |
| value + slider | Speed limit for opponents (:145-148) | slider 0-200 km/h, 0 = disabled; clamp 0-400 (`Trackday.cs`:76); shown only with CSP's track-day speed-limit feature (:144) | `[SESSION_0] __SPEED_LIMIT` (`GP`:431) | no |
| (none) | the session | one session: 720 min, `PIT`, TYPE 2 (Qualification), or 1 when CM's "track day via practice" setting is on (`Trackday.cs`:87, `GP`:426-432) | — | no |

### Weekend (`Weekend.xaml`, `Weekend.cs`, `GP`:436-473)

| control | label | range / default | writes | RaceSpec |
|---|---|---|---|---|
| Race duration, strength, aggression, Penalties, Grid type, opponents, Penalty for jump start | as Race (:38-154) | as Race | as Race; the start comes from qualifying: STARTING_POSITION is not written (`GP`:461-467) | no |
| value + slider | Practice (minutes; 0 = no practice) (:159-162) | 0-90 (`Weekend.cs`:50); default 15 (`Weekend.cs`:105) | `[SESSION_0]` "Practice", TYPE 1, `PIT`, `DURATION_MINUTES` (`GP`:443-449); skipped at 0 (`GP`:442) | no (one session only) |
| value + slider | Qualification (minutes) (:166-168) | 5-90 (`Weekend.cs`:62); default 30 (`Weekend.cs`:106) | next `[SESSION_n]` "Qualifying", TYPE 2, `PIT` (`GP`:452-458) | no |
| (none) | the race | last `[SESSION_n]` "Race", TYPE 3, `START`, LAPS (`GP`:461-467) | — | no |

### Custom (CSP's scripted modes; `Custom.xaml`, `Custom.cs`)

- **Where they come from:** each is a folder with a `manifest.ini` (`Custom.cs`:130), listed under "Custom modes" in the drop-down
  (`QDcs`:373-383).
- **What `[RULES]` BASE_MODE picks:** PRACTICE, RACE or TRACK_DAY (`Custom.cs`:131-141). That base decides which writer runs: Practice,
  Race or Track day (`Custom.cs`:381-411).
- **Shown or fixed:** a rule present in the manifest fixes the value. A rule absent shows the control, as in Race:
  - PENALTIES → Penalties (:163);
  - AI_LIMIT and AI_LEVEL → strength (:185);
  - LAPS_COUNT → Race duration (:196);
  - JUMP_START_PENALTY (:203);
  - STARTING_POSITION (:208);
  - START_TYPE (Practice);
  - SPEED_LIMIT (Track day).
- **The mode's own settings:** a mode with a `settings.ini` gets its own settings panel (`Custom.xaml`:152; `Custom.cs`:239-258). CM
  publishes them to the mode (`Custom.cs`:377).
- **Extra keys:**
  - `[RACE] __CM_CUSTOM_MODE`;
  - forced weather to `[LIGHTING] __CM_WEATHER_TYPE`;
  - forced date to `__CM_DATE`, `__CM_DATE_USE_TIME`;
  - forced wind to `[WIND]`.
  - All four from `NewModeDetails.cs`:21-36.
- **RaceSpec:** no.

## Conditions (`QD`:570-892, `QDC`, `GP`:475-622)

| control | label | range / default | writes (file:line) | RaceSpec |
|---|---|---|---|---|
| value + slider | Time (`QD`:619, :636-638) | 08:00-18:00, or 00:00-23:59 with CSP's 24-hour feature (`CAC`:28-34, `QDC`:383-389), widened to what installed weathers allow (`QDC`:391-404); step 15 min; default 12:00 (`QDcs`:887) | `[LIGHTING] SUN_ANGLE`, (t − 13:00) × 16° per hour (`GP`:488, :501-511) | yes, `hour` 8-18 (L:52, :139, :159) |
| check box | Random time (`QD`:584-585) | off (`QDcs`:899) | a random time inside the weather's range at GO (`QDC`:511-529) | no |
| value + slider | Time multiplier (`QD`:587-596) | slider 0-60, log, middle 10; clamp 0-3600 (`QDcs`:675-684); default 1 (`QDcs`:888) | `[LIGHTING] TIME_MULT` (`GP`:489) | fixed 1 (L:211) |
| check box + date | Specific date (`QD`:597-601) | shown only with CSP's specific-date feature (`QDcs`:721); off (`QDcs`:895) | `[LIGHTING] __CM_DATE`, Unix seconds (`WeatherSpecificDate.cs`:17) | no |
| check box | Real conditions (`QD`:644-645) | off (`QDcs`:867); turns Ideal off (`QDC`:40-43) | nothing itself; at the track's place it sets time, temperature, weather type and wind, and the time and wind controls go read-only (`QDC`:647-675) | no |
| menu | Local weather, Set wind manually, Set time manually, Consider timezones (`QD`:175-183) | off, off, off, on (`QDcs`:869-872) | the same keys, filled from elsewhere | no |
| check box | Ideal conditions (`QD`:647-648) | off (`QDcs`:868); turns Real off (`QDC`:58-61) | sets 26 °C, 12:00, the default weather, track state "Optimum", wind 0 (`QDC`:625-638) | no; L's fixed values sit near it, not on it (22 °C, `DYNAMIC_TRACK` 100/0/1/100) |
| combo | Weather: (`QD`:669-673) | installed weathers, a random one, or a weather by type (`QD`:672); default CM's default weather (`QDcs`:876) | `[WEATHER] NAME` (`GP`:492-493); `[LIGHTING] __CM_WEATHER_TYPE __CM_WEATHER_CONTROLLER` (`WeatherDetails.cs`:22-44) | yes, `weather` folder name, default `3_clear` (L:53) |
| value + slider | Temperature (`QD`:737-775) | 0-36 °C, or 0-72 with "expand bounds"; step 0.1 (`CAC`:36-37, `QDC`:309-313); default 12 (`QDcs`:886) | `[TEMPERATURE] AMBIENT` (`GP`:484) | fixed 22 (L:213) |
| check box | Random temperature (`QD`:688-689) | off | a random value inside the weather's range at GO (`QDC`:338-345) | no |
| check box + value + slider | Custom road temperature / Road temperature (`QD`:691-703) | 0-60 °C (`CAC`:39-40, `QDC`:372-379); off: CM writes no ROAD value. inferred: AC then works it out (`QDcs`:1127-1128); "Recommended" is shown from the formula at `GP`:517-534 | `[TEMPERATURE] ROAD` (`GP`:483) | fixed 28 (L:213) |
| track-state picker | Track: (`QD`:783-793) | the track-state presets; default built-in "Green" (`QDcs`:879) | `[DYNAMIC_TRACK]` (`GP`:608-622) | fixed 100/0/1/100 (L:216) |
| ↳ editor popup | Initial grip (`TSE`:31-33) | 85-100 %; default 95 (`TSVM`:104) | `SESSION_START` (`GP`:618) | fixed 100 |
| ↳ | Grip transfer (`TSE`:38-40) | 0-100 %; default 90 (`TSVM`:107) | `SESSION_TRANSFER` (`GP`:621) | fixed 100 |
| ↳ | Grip randomization (`TSE`:45-46) | 0-100 % on the slider; default 2 (`TSVM`:110) | `RANDOMNESS` (`GP`:619) | fixed 0 |
| ↳ | Lap gain (`TSE`:51-53) | 0-700 laps; built-in default 132 (`TSVM`:213) | `LAP_GAIN` (`GP`:620) | fixed 1 |
| ↳ | Description (`TSE`:23-24) | text | nothing; preset text only | — |
| value + double slider | Wind (`QD`:842-890) | 0-35 km/h, min and max; step 0.1 (`QDC`:571-590); shown in m/s, ft/s or km/h (`QD`:854-880); default 10-10 (`QDcs`:889-890) | `[WIND] SPEED_KMH_MIN SPEED_KMH_MAX` (`GP`:496-497) | fixed 0 / 0 (L:215) |
| round slider | wind direction (`QD`:818-840) | 0-360, snaps to 22.5° unless shown in degrees; drawn flipped 180° (`QDC`:564-567); default 0 (`QDcs`:891) | `[WIND] DIRECTION_DEG` (`GP`:498) | fixed 0 (L:215) |
| menu | Random wind speed / Random wind direction (`QD`:811-814) | off; random speed writes 2-40 km/h (`QDcs`:1146-1147), random direction 0-360 (`QDcs`:1145) | `[WIND]` | no |
| menu | Wind speed in m/s / in relative range / Wind direction in degrees (`QD`:807-810) | display only | nothing | — |
| (none) | cloud speed | always 0.2 (`QDcs`:1144) | `[LIGHTING] CLOUD_SPEED` (`GP`:490) | fixed 0.200, as CM (L:211) |

## What RaceSpec carries today, in one list (checked: L:36-54)

- **Carried:** car, skin, track, layout, session (practice / qualify / race / hotlap), minutes, laps, ai_count, ai_level (one value), ai_car
  (one car), hour (8-18), weather.
- **Written fixed, where CM has a control:**
  - PENALTIES 1; JUMP_START_PENALTY 0;
  - TIME_MULT 1;
  - AMBIENT 22, ROAD 28;
  - WIND 0 / 0 / 0;
  - DYNAMIC_TRACK 100 / 0 / 1 / 100;
  - every AI_AGGRESSION 0;
  - STARTING_POSITION last;
  - GHOST_CAR all 0, BALLAST and RESTRICTOR 0 (both B's).
- **Not written at all:**
  - the specific date (`__CM_DATE`);
  - CM's weather type and controller keys;
  - `__SPEED_LIMIT`, `MATCHES`;
  - a second or third session (Weekend);
  - TYPE 5, 6 and 7 (Time attack, Drift, Drag);
  - `__CM_CUSTOM_MODE`;
  - `[HEADER] __CM_FEATURE_SET`.
- **Where they differ in kind:**
  - L's practice needs `minutes ≥ 1` (L:131), while CM's Practice has no length and writes 0.
  - L's `"qualify"` session has no CM Quick drive tab.
  - L's hour stops at 8-18, while CM goes to 0-24 with CSP.

## The line with B (named here, left to B)

- **Ballast and Restrictor:**
  - Practice, Hotlap, Drift and Time attack draw them in the mode panel.
  - Race, Track day, Weekend, Drag and Custom take them from the grid (`RG`:198-216, `Race.cs`:345-346). `[CAR_0] BALLAST RESTRICTOR`.
  - B owns them.
- **Penalties:** on both sides of the line.
  - B's map carries Penalties for Practice and Hotlap (`cm_drive_map_screen_2026-12-09.md`:116, at `6741866ea`), and on those two modes they are B's.
  - The two maps agree: `[RACE] PENALTIES` (`GP`:151), default on (`Single`:59), and L fixes it to 1 (L:207).
  - This map's row covers the other seven modes, and Drag, where the box has no effect.
- **Ghost car, Do not record ghost car, Ghost car advantage:** in Hotlap's panel. `[GHOST_CAR]`. B owns them ("ghosts").
- **Grid presets** (save/share in the grid column, `RaceGridEditorColumn.xaml`:182-183): listed above as controls. Preset saving as such is
  B's.
- **Not in this map at all, B's by the order:**
  - the assists and their preset;
  - tyre blankets (`QD`:939);
  - car-specific controls;
  - extended physics;
  - unpacked data;
  - stats and best laps (`QD`:906-908);
  - the Quick drive preset;
  - Share link (`QD`:1005-1006).

## Not mapped (said, not hidden)

- **The per-entry popup of the grid editor** (each AI car's own level, aggression, ballast, restrictor, name, nationality and skin) was not
  opened. Its keys are the `[CAR_n]` row above (`GP`:176-189). Its controls live in the grid editor's entry templates, not read.
- **The values of the built-in track-state presets** were not traced: "Green" is the default, "Optimum" is Ideal's. inferred: they come from
  an AC or CM data file.
- **`CustomTrackState.Set`** is empty (`CustomTrackState.cs`:12): the weather's own `track_state.ini` reaches AC by a path not traced here.
- **AI limitations** (`EXT_AI_RESTRICTIONS`, `GP`:189; `RG`:1463-1470) were not opened.
- **Real conditions' weather lookup** (`RealConditionsHelper`) was not opened: it fills the same controls and writes no key of its own.

## Corrections

- **Line pointers.** Before the commit, a script printed every cited line, and 20 pointers were 1-15 lines off. All 20 were set to the printed line; none changed a value or a key. The script: a `sed -n <line>p` over each cited line, run in this turn.

- **The Hotlap and Practice line numbers.** My first index of `Practice.cs`, `Hotlap.cs` and `Drift.cs` numbered the lines after I had
  dropped blank lines and `using` lines, so every number was off. I re-ran `grep -n` on the raw files, and the tables carry those.
  checked: `grep -n 'new Game\.[A-Za-z]*Properties' QuickDrive_Practice.xaml.cs` → :62.
