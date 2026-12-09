# CM Quick drive, the rest of the screen: a source map (L317, B)

Pane B wrote this, machine L, 2026-12-09. Read-only: no code was written and AC was not run.

## Scope

- **Covered here:** the Quick drive items in his 06:49 list (brief `t180_home_launcher.md` :162-174) that are neither mode controls nor conditions:
  - the assists preset and every assist field;
  - tyre blankets, car-specific controls and extended physics;
  - ballast and restrictor;
  - the hotlap ghost options and penalties;
  - the four stats;
  - the Quick drive preset and share link;
  - the skin picker.
- **Covered by the other two maps:** A maps the mode tabs and the conditions; E maps the settings. Their items appear below only where one of mine depends on them.

## Source

- **CM source:** Content Manager at commit `e5e5c94b8dee7511def0b670bfd5dbb233831c11`. This is the commit of A's local clone, `C:\consonance-scratch\a-l312\actools`.
- **Files A's clone doesn't hold:** that clone is a sparse, blobless checkout of `AcManager/Pages/*` and parts of `AcManager.Tools/Helpers`. It does not hold `AcManager.Controls`, `AcManager.Tools/Objects`, `AcManager.Tools/Profile`, `AcManager/Tools` or `AcTools/Processes`. Every line cited from those folders was read from my own sparse clone, `C:\consonance-scratch\b-l317\actools`, checked out at the same commit.
  - checked: `git rev-parse HEAD` in both → `e5e5c94b8dee…`.
- **Path convention:** paths below are relative to the CM repo root.
- **Folders named below:**
  - "Docs" means `Documents\Assetto Corsa`.
  - "CM data" means CM's own folder, `AcTools Content Manager` in the user's local application-data folder.
  - "the car folder" means `content\cars\<car id>` under the AC root.

## The one finding that governs the rest

**Go already runs with assists today, but the hub doesn't choose them. CM applies its own.**

- **How the route works:**
  - The hub's route is `acmanager://race/config?configFile=…` (L314, L315).
  - CM handles it in `AcManager/Tools/ArgumentsHandler.Race.cs:67-79`: `ProcessRaceConfig` parses our ini and calls `GameWrapper.StartAsync` with only `PreparedConfig`.
  - `AcManager.Tools/SemiGui/GameWrapper.cs:255-256` then fills the missing assists from `_defaultAssistsFactory`.
  - `AcManager/Tools/DefaultAssistsFactory.cs:7` returns `AssistsViewModel.Instance.ToGameProperties()`, which is whatever his CM's Quick drive assists are set to at that moment.
  - `AcTools/Processes/Game.Properties.cs:743-744` writes those values to `Docs\cfg\assists.ini`.
- **What that means:** every Go writes his `cfg\assists.ini`, and the values come from his CM, not the hub. L315's backup and restore covered cfg, so the file came back afterwards.
  - checked: line 18 of CM's main log for the L315 run → `[GameWrapper:262] StartAsync_PrepareRace(): Assists: (TyreBlankets=False, ABS=1, TC=1)`.
- **CM adds its own helpers on that route.** Line 19 of the same log lists the helpers CM attached to our race:
  - `TrackDetails`, `WeatherProceduralHelper`, `WeatherSpecificLightingHelper`, `WeatherSpecificCloudsHelper`, `WeatherSpecificTyreSmokeHelper`;
  - `ModeSpecificPresetsHelper`, `WeatherSpecificVideoSettingsHelper`;
  - `CarSpecificControlsPresetHelper`, `CarSpecificFanatecSettingsHelper`;
  - `CarRaceTextures`, `ExtraHotkeysRaceHelper`, `DriverName`.
  - checked: CM log line 19 → that `Additional=[…]` list.
  - Source: `GameWrapper.cs:181-242`.
- **The same link takes assists.** `race/config` reads an optional `assists`, `assistsData` (cut base64) or `assistsFile` parameter. It applies them by importing them into `AssistsViewModel.Instance` (`ArgumentsHandler.Race.cs:70-73`, `GetSettings` :39-44).
  - That instance saves itself (`AssistsViewModel.cs:14-18`, key `qdassists`).
  - inferred: so passing assists through the link also changes what his CM's Quick drive shows next time. A hub that passes assists this way is editing his CM's state.
- **A second CM route also exists.** It isn't used yet. `race/quick?presetFile=<.cmpreset>` (or `preset` / `presetData`) runs CM's own Quick drive from a preset (`ArgumentsHandler.Race.cs:46-65`).
  - That route carries everything CM's screen carries, including assists (with `loadAssists`), extended physics and custom data. It needs only the preset format below.
  - It does not carry the skin (see §7).
  - inferred: it was not run. It may write CM's Quick drive state the way `race/config` does; check that before using it.

The table rows below say for each item which file holds it and what launch.rs would need. "RaceSpec today" is read from t180-track-builder `b-l315-launch` at `dc8ee7e`, `src-tauri/src/launch.rs`.

## 1. The assists preset and every assist field

| Field (CM name) | CM source | Written to | Range / values | RaceSpec today | launch.rs would need |
|---|---|---|---|---|---|
| Preset picker ("Pro") | `AcManager/Pages/Drive/QuickDrive.xaml:922` (`UserPresetsControl` over `AssistsViewModel`, no save button there); default name `AcManager.Controls/ViewModels/AssistsViewModel.cs:30` | reads `CM data\Presets\Assists\*.cmpreset` (on L: one user file, `Pro.cmpreset`) and CM's built-in presets | a name | no | a list of presets read from CM data, or the hub's own presets |
| Assists dialog (the ⋯ button) | `QuickDrive.xaml:925-937` → `AcManager/UserControls/AssistsEditor.xaml` | — | — | no | — |
| Ideal line `IdealLine` | `AssistsViewModelBase.cs:120-131`; editor `AssistsEditor.xaml:47` | `cfg\assists.ini [ASSISTS] IDEAL_LINE` (`Game.Properties.cs:725`) | bool | no | a field, and see "how" below |
| Auto-blip `AutoBlip` | `:135-148`; editor :42 | `AUTO_BLIP` (:726) | bool | no | same |
| Stability control `StabilityControl` | `:150-166`, clamped 0-100; editor :70-71 | `STABILITY_CONTROL` (:727) | int 0-100 | no | same |
| Auto brake `AutoBrake` | `:169-184`; **not in the editor** | `AUTO_BRAKE` (:728) | bool | no | same (hidden in CM) |
| Auto shifter `AutoShifter` | `:186-199`; editor :31 | `AUTO_SHIFTER` (:729) | bool | no | same |
| Slipstream `SlipsteamMultiplier` | `:201-216`, 0-10, rounded to 0.1; editor :106-107 | `SLIPSTREAM` (:738) | 0-10 | no | same |
| Auto clutch `AutoClutch` | `:218-233`; editor :36 | `AUTO_CLUTCH` (:732) | bool | no | same |
| ABS `Abs` | `:235-251`; editor :63 | `ABS` (:730) as int | `AcTools/Processes/AssistState.cs:4-6`: Off=0, Factory=1, On=2 | no | same |
| Traction control `TractionControl` | `:253-269`; editor :56 | `TRACTION_CONTROL` (:731) as int | Off/Factory/On as above | no | same |
| Visual damage `VisualDamage` | `:271-285`; **not in the editor** | `VISUALDAMAGE` (:733) | bool, default true | no | same (hidden in CM) |
| Damage `Damage` | `:287-304`, 0-100, rounded to 0.1; editor :88-89 | `DAMAGE` (:734) | 0-100 % | no | same |
| Tyre wear `TyreWearMultiplier` | `:306-323`, 0-5, rounded to 0.01; editor :94-95 | `TYRE_WEAR` (:736) | 0-5 × | no | same |
| Fuel `FuelConsumption` | `:325-343`, 0-50, rounded to 0.01; the editor slider is 0-5 (:80-81) | `FUEL_RATE` (:735) | 0-50 × | no | same |
| Tyre blankets `TyreBlankets` | `:345-361`; editor :100-102 | `TYRE_BLANKETS` (:737) | bool | no | same |
| "Load assists with Quick drive presets" | `QuickDrive.xaml:929-932` → `SettingsHolder.Drive.LoadAssistsWithQuickDrivePreset` (`AcManager.Tools/Helpers/SettingsHolder.Drive.cs:754`) | CM settings | bool | no | a hub preference, if the hub keeps presets (E's area for the setting itself) |

**Preset file shape.** An assists `.cmpreset` is one JSON object with 14 keys, in this order: `IdealLine, AutoBlip, StabilityControl, AutoBrake, AutoShifter, SlipSteam, AutoClutch, Abs, TractionControl, VisualDamage, Damage, TyreWear, FuelConsumption, TyreBlankets`.

- Source: `AssistsViewModelBase.cs:365-408`, the writer. Note the key `SlipSteam` and the key `TyreWear` (not `TyreWearMultiplier`).
- checked: `Presets\Assists\Pro.cmpreset` on L → those 14 keys. The values are his and are not copied here.
- Reset defaults (`:453-468`): everything off except ABS and TC at Factory, slipstream 1, visual damage on, damage 100, tyre wear 1, fuel 1, blankets off.

**How launch.rs could carry assists.** There are two ways. Neither is a recommendation here; the choice is for the plan.

- **(a) Pass the assists through the link.** Add `&assistsData=<cut base64 of that JSON>` to the URL. This is one string. The cost is the state change in his CM named above.
- **(b) Let CM keep choosing.** The hub shows CM's current assists, read from CM's storage under key `qdassists`, and leaves them alone. That is what Go does today, without saying so.

A third way, the hub writing `cfg\assists.ini` itself, is no use: CM overwrites that file on every start (`Game.cs:391-392` applies `AssistsProperties` first).

- inferred: this is from the order of `.Prepend(AssistsProperties?.Set())`. It was not run.

## 2. Tyre blankets, car-specific controls, extended physics

| Item | CM source | Reads / writes | RaceSpec today | launch.rs would need |
|---|---|---|---|---|
| Tyre blankets (the checkbox beside the assists) | `QuickDrive.xaml:939-941`, bound to `AssistsViewModel.TyreBlankets` | `cfg\assists.ini TYRE_BLANKETS` (see §1) | no | an assists field, as in §1 |
| Car-specific controls (checkbox + preset combo) | `QuickDrive.xaml:944-948`; combo :185-188. The flag is `CarObject.SpecificControlsPreset`, stored per car in CM's values under `CarObject:<id>:SpecificControlsPreset` / `…:ControlsPresetFilename` (`AcManager.Tools/Objects/CarObject.Controls.cs:13-14, 22-33`) | `AcManager.Tools/GameProperties/CarSpecificControlsPresetHelper.cs:36-122` swaps `Docs\cfg\controls.ini` for the car's preset, with a backup `_backup_cm_carspec` (:16, :39), writes `[__EXTRA_CM] CAR_SPECIFIC / PRESET_OVERRIDE` (:44-50), and can change `[STEER] LOCK` or `SCALE` and a wheel's hardware lock (:63-114). It is reverted after the race (:18-34) | no | nothing to make it run: CM attaches this helper to **every** start, ours included (`GameWrapper.cs:234`; checked: L315 CM log line 19). Showing or setting the per-car flag means reading or writing CM's values: a change to his CM, for him to rule on |
| Fanatec per car (appears under the controls) | `QuickDrive.xaml:202, 949-950` | `CarSpecificFanatecSettingsHelper`, attached on every start (`GameWrapper.cs:235`) | no | as above; E's settings map holds Fanatec |
| Use extended physics (checkbox, shown only when CM's setting allows and CSP has `FeatureFullDay`) | `QuickDrive.xaml:967-983`. The flag is `CarObject.UseExtendedPhysics`, per car, falling back to a global flag (`CarObject.CustomData.cs:145-186`) | **writes into the car folder**: `CarObject.CustomData.cs:48-99` copies `data.acd` to `data.acd~cm_bak_ep` and rewrites `car.ini [HEADER] VERSION` to `extended-N`, then restores both after the race (`CarExtendedPhysicsHelper.cs:14-37`) | no | **not reachable from `race/config`**: CM attaches `CarExtendedPhysicsHelper` only in its own Quick drive modes (`QuickDrive_Hotlap.xaml.cs:83`, `_Practice.xaml.cs:69`, `_Race.xaml.cs:357` …), never in `ProcessRaceConfig`. `GameWrapper.cs:166` reverts any leftover on every start. The hub could carry it only through `race/quick` with a preset. **For his car this writes his car's own files; his car stays untouched, so this needs his word, not a plan line** |
| Use unpacked data if it exists (sits in the same column, not on his list) | `QuickDrive.xaml:952-965`; `CarObject.CustomData.cs:23-46, 101-143` | writes into the car folder: renames `data.acd` to `data.acd~cm_bak` so AC reads the unpacked `data\` folder | no | same as extended physics: Quick drive modes only, and it touches the car's files |

## 3. Ballast and restrictor

| Item | CM source | Written to | RaceSpec today | launch.rs would need |
|---|---|---|---|---|
| Player ballast | sliders in `QuickDrive_Practice.xaml:34-35` and `QuickDrive_Hotlap.xaml:42-43`, 0-200 kg; model `QuickDriveSingleModeViewModel.cs:32-43` (saved :58-74); Race takes `RaceGridViewModel.PlayerBallast` (`QuickDrive_Race.xaml.cs:345`), set in `AcManager.Controls/Themes/RaceGridEditorTable.xaml` | `race.ini [CAR_0] BALLAST` (`Game.Properties.cs:110`) | no: launch.rs writes `BALLAST=0` (`launch.rs:218-219`) | `ballast_kg: u32` in RaceSpec (0-200 to match CM), written in place of the `"0"` |
| Player restrictor | `QuickDrive_Practice.xaml:39-40`, `QuickDrive_Hotlap.xaml:47-48`, 0-100 %; model :45-56; Race :346 | `race.ini [CAR_0] RESTRICTOR` (`Game.Properties.cs:111`) | no: `RESTRICTOR=0` (`launch.rs:219`) | `restrictor_pct: u32` (0-100), same place |
| AI ballast and restrictor | race grid, `Game.Properties.cs:185-186` | `[CAR_n] BALLAST / RESTRICTOR` | no: AI rows write 0 (`launch.rs:222`) | the grid is A's (mode controls); named so the two maps meet |

## 4. Ghost car and hotlap penalties

| Item | CM source | Written to | RaceSpec today | launch.rs would need |
|---|---|---|---|---|
| Penalties (on Practice and Hotlap) | `QuickDrive_Hotlap.xaml:24-25`, `QuickDrive_Practice.xaml:23-24`; model `QuickDriveSingleModeViewModel.cs:20-30`, default true (:59) | `race.ini [RACE] PENALTIES` (`Game.Properties.cs:151`) | no: hard-coded `PENALTIES=1` (`launch.rs:207`) | `penalties: bool` (default true) |
| Ghost car | `QuickDrive_Hotlap.xaml:30-31`; model `QuickDrive_Hotlap.xaml.cs:12-17`, default true (:35) | `race.ini [GHOST_CAR] PLAYING`, `LOAD`; `FILE=""`, `ENABLED=0` (`Game.Properties.cs:157-165`) | no: all ghost keys 0 (`launch.rs:210`) | `ghost: bool` for Hotlap |
| Do not record ghost | `QuickDrive_Hotlap.xaml:36-37` (disabled when Ghost car is off); model `.xaml.cs:19-24` | `[GHOST_CAR] RECORDING` = `DoNotRecordGhostCar ? false : SettingsHolder.Drive.AlwaysRecordGhost ? true : GhostCar` (`QuickDrive_Hotlap.xaml.cs:78` with `Game.Properties.cs:281`); `AlwaysRecordGhost` is `SettingsHolder.Drive.cs:885` | no | `ghost_record: bool`, with the same rule written out |
| Ghost advantage | `QuickDrive_Hotlap.xaml:51-54`, 0-5 s, two decimals | `[GHOST_CAR] SECONDS_ADVANTAGE`, format `0.###` (`Game.Properties.cs:161`) | no | `ghost_advantage_s: f64` (0-5) |
| Hotlap session itself | `Game.Properties.cs:268-291`: also `SetGroove(file)` with defaults 10/1/1, and `SPAWN_SET=HOTLAP_START` | `race.ini` | partly: launch.rs's Hotlap writes `TYPE=4`, `HOTLAP_START` | GROOVE values per mode are A's (mode controls) |

Ghost file location: `FILE` stays empty and `LOAD` follows play-or-record.

- inferred: AC keeps the ghost per car and track on its own. Where it keeps it is not mapped here.

## 5. Stats (best lap, best lap on this track, driven in car, driven on track)

| Stat | CM source | Reads | Hub today | What the hub would need |
|---|---|---|---|---|
| Best lap (this car, this track) | `QuickDrive.xaml:906`, `BestLapsList CarId TrackId`; `AcManager.Controls/BestLapsList.cs:136-142` reads `LapTimesManager.Instance.Entries` | `LapTimesManager` (`AcManager.Tools/Profile/LapTimesManager.cs:61-100`) merges sources, the main ones: AC's own `Docs\personalbest.ini` (`AcTools.LapTimes/AcLapTimesNewReader.cs:49`), sections `[CARID@TRACKID]` with `DATE` (ms since 1970) and `TIME` (ms) (:55-87); and CM's own `CM data\Progress\Lap Times (Content Manager).data` (`LapTimesStorage.cs:29-30`), filled from shared memory or race results (`LapTimesManager.cs:64`). Others: Sidekick, RaceEssentials, OV1Info (:77-100) | nothing (launch.rs reads only race_out.json) | a reader for `personalbest.ini`. inferred: the track key is AC's `<track>-<layout>` form, as in race_out.json's `track`; check one section before relying on it. `race_out.json`'s `sessions[].bestLaps` holds a race's laps afterwards (L314 §2, answer 5; its inner fields were not seen there, no lap was driven) |
| Best lap on this track (any car) | `QuickDrive.xaml:907-908`: the same list with `TrackId` only, `Limit=1`, `FastestFirst` | the same sources | nothing | the same reader, the fastest entry for the track over all cars |
| Driven in car | `QuickDrive.xaml:910-914`, `SelectedCar.TotalDrivenDistance` in km (×1e-3); `CarObject.Stats.cs:14` → `PlayerStatsManager.GetDistanceDrivenByCar` (`PlayerStatsManager.cs:519-520`) | `CM data\Progress\Profile.data` (`PlayerStatsManager.cs:214`), key `distancePerCar:<car id>` (:24) in metres | nothing | a reader for CM's storage file. Format (`FirstFloor.ModernUI/Helpers/Storage.cs:85-109`): first byte 11 means LZF-compressed, 0 means deflate, otherwise plain text; then `version: 2` and one key/value per line (checked: `Profile.data` on L starts with byte 0x0B). inferred: the key/value separator is a tab, from `Storage.cs:342-371`; check on a copy. An LZF decoder is not in the hub's dependencies; adding one needs asking |
| Driven on track | `QuickDrive.xaml:916-920`; `TrackObjectBase.Stats.cs:12` → `GetDistanceDrivenAtTrack(IdWithLayout)` | the same file, key `distancePerTrack:` (:25) | nothing | the same reader |

The distances are counted only while CM is watching the game through shared memory (`PlayerStatsManager.cs:340-375`, `WatchingSessionStats`). Launches through CM's link are watched by CM, so they count; a launch that bypassed CM would not.

- inferred: this is from `GameWrapper` running for `race/config`. That a distance grew after L315 was not checked.

## 6. Save preset and Share

| Item | CM source | Reads / writes | RaceSpec today | launch.rs would need |
|---|---|---|---|---|
| Quick drive preset bar (save / load) | `QuickDrive.xaml:1004`, `UserPresetsControl UserPresetable="{Binding}"`; category `"Quick Drive"` (`QuickDrive.xaml.cs:68, 963-975`) | `CM data\Presets\Quick Drive\*.cmpreset` (empty on L) plus built-ins in `CM data\Data\Built-in Presets\Quick Drive` | no | the hub's own preset store: RaceSpec as JSON in the app's data folder is the narrow form. Or CM's format, if presets should open in CM too |
| Quick drive preset format | `QuickDrive.xaml.cs:251-324` (fields) and :742-770 (writer) | one JSON object. `Mode` (a page URI) and `ModeData` (the mode's own serialized string: §4 fields, ballast and restrictor live there); `CarId`, `TrackId` (with layout), `WeatherId`; conditions (`RealConditions`, `Temperature`, `Time`, `TimeMultipler` sic, `udt`/`dtv` date, `ico`, `wsf`/`wst`/`wd`/`rws`/`rwd` wind, `rte`, `rti`, `crt`/`crtv`, `rc*`); `TrackPropertiesData` / `tpc` / `TrackPropertiesPresetFilename`; `AssistsData` / `asc` / `AssistsPresetFilename` | no | only for the `race/quick` route or for CM-compatible export. **It has no skin field** (see §7) |
| Share | `QuickDrive.xaml:1005-1006` → `ShareCommand` (`QuickDrive.xaml.cs:1164-1172`) → `AcManager.Controls/Helpers/SharingUiHelper.cs:46-150` → `AcManager.Tools/Miscellaneous/SharingHelper.cs:304-314` | uploads the preset JSON as type `QuickDrivePreset`, extension `.cmpreset` (:179-187), to CM's server. The upload call and the URL it returns live in `InternalUtils`, from `Libraries/AcManager.Internal/AcManager.Internal.dll`, **a binary with no source in the repo**. It copies the link to the clipboard (`SharingUiHelper.cs:108-147`) and keeps history in CM's values, key `SharedHistory` (`SharingHelper.cs:277-301`) | no | the link format is not in source. The receiving side is: `acmanager://shared?id=<id>[&go]` (`ArgumentsHandler.Commands.cs:285-290`), and a web link `<CM api domain>/s/q:<rest>` is rewritten to `acmanager://<rest>` (`ArgumentsHandler.cs:193-199`). A shared Quick drive preset opens with Save / Apply / Just go (`ArgumentsHandler.Shared.cs:328-353`). A hub share would need either CM's server (closed) or its own form; not chosen here |

## 7. The skin picker

| Item | CM source | Reads | RaceSpec today | launch.rs would need |
|---|---|---|---|---|
| Skin combo + preview | `QuickDrive.xaml:311` (`BetterComboBox` over `SelectedCar.EnabledOnlySkins`, `CarObject.Skins.cs:65`); preview images :224, :328 bound to `SelectedSkin.PreviewImage` | each skin folder `<car folder>\skins\<skin id>\`: `preview.jpg` (or `preview.png` when CM's setting says so, `CarSkinObject.cs:156-160`), `ui_skin.json` (name and metadata, :153), `livery.png` (:154) | **yes, the id**: `skin` (`launch.rs:38`), checked against the folders (`skins_of`); empty takes the first skin | nothing for the launch. The picker needs the preview path and the name from `ui_skin.json` (a read the UI can do itself). Disabled skins: `EnabledOnlySkins` filters CM-disabled ones. inferred: CM disables a skin by moving its folder out of `skins\`, so a folder scan already matches; not checked |
| Remembered skin per car | `CarObject.Skins.cs:75-99`: stored in CM's `LimitedStorage` (`LimitedSpace.SelectedSkin`, keyed by car id), removed when it is the first skin | CM values | no | the hub's own memory of the last skin per car, if wanted. Note: `QuickDrive.xaml.cs:1135` sends `SelectedSkin`, but the Quick drive preset (§6) does not store it, so `race/quick` uses whatever CM last remembered for that car (inferred from `SaveableData` having no skin field) |
| Random skin (Ctrl+Alt+R) | `QuickDrive.xaml.cs:156, 630-640` | — | no | a UI action picking from the skin list |

## What carrying the whole column costs launch.rs

The fields that live in our own `race.ini` are cheap: the writer already writes every key, as zeros or constants. These are:

- ballast and restrictor;
- penalties;
- ghost car, ghost record and ghost advantage;
- the skin, which is done.

Each is a RaceSpec field, a bound check, and a value in place of a constant at `launch.rs:207, 210, 218-219`. CM's own `race/config` handler passes them through.

- checked: L315 §7.1, CM re-writes our ini with the same keys and values.

The rest each need a ruling first, because they touch his CM's state or his car's files:

- the assists and tyre blankets (§1 a or b);
- car-specific controls (CM's per-car flag);
- extended physics and unpacked data (the car folder);
- presets and share (format and server).

The stats are reads only: `personalbest.ini`, plus CM's LZF storage for the distances.

## Corrections

- **I added files to A's clone.** My first search here was `git grep` over `HEAD` in A's clone. That clone is blobless, so every blob the search touched was fetched from GitHub into A's `.git`, and git ran its automatic repack four times. I stopped the search.
  - checked afterwards: no lock files in `.git`, `git status --short` empty, HEAD unchanged at `e5e5c94…`.
  - A's working tree did not change; its object store grew. Every later read used my own clone, with `gc.auto 0`.
