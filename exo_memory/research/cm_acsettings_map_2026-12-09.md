# Content Manager's AC-settings fields: a source map for the T-180 hub (L314, pane A, on L, 2026-12-09)

LAP: L314, close the two unknowns before P1 (A's half: CM's AC-settings fields). Order: chair 08:07:40Z. TIER: just do it (a source
map). Brief `exo_memory/briefs/t180_home_launcher.md` (:42 the empty Video preset folder; :56-59 his 02:07). Structure map before it:
`exo_memory/research/cm_structure_map_2026-12-09.md` (L312).

## Source and method (checked)

- **Repository:** gro-ove/actools (MS-PL), the L312 clone at `C:\consonance-scratch\a-l312\actools`, re-fetched first:
  - `git fetch --depth 1 origin` → still `e5e5c94` (2026-06-17), so every `file:line` below is at that commit, as in L312;
  - sparse paths added: `AcManager/Pages/AcSettings`, `AcManager.Tools/Helpers/AcSettings`,
    `AcManager.Tools/Helpers/AcSettingsControls`, `AcManager/UserControls`.
- **Structure only. No code was copied into any repository.** This map quotes CM's English labels, ini section and key names (AC's own
  format), and file:line pointers.
- **Two scripts join the halves.** Both are in `C:\consonance-scratch\a-l314\` and only read.
  - `inimap.js`: for every class deriving from `IniSettings`, it records:
    - its ini file (`base("name")`), and whether it is in AC's `system\cfg` (`systemConfig: true`) or `Documents\Assetto Corsa\cfg`;
    - every read in `LoadFromIni` and `Load*FromIni` (`Prop = <section>.GetX("KEY", default)`);
    - every write in `SetToIni` and `Save*ToIni`;
    - every `SettingEntry[]` choice list.
    - Outputs: `inimap.json`, and `inimap.out` (265 lines, 202 reads).
  - `fields.js`: walks each page's XAML in source order. Headings, labels and bound controls are listed, each binding is followed to
    its settings class and its ini read, and the class comes from the page view-model's `public XSettings Name =>
    AcSettingsHolder.Y`.
    - XAML comments are blanked first.
    - On the Controls pages only, a binding with no root is matched to the one settings class that reads a property of that name. Those
      pages set `DataContext` to `AcSettingsHolder.Controls` (e.g. `AcSettingsControls_Wheel_Buttons.xaml`:14). The eight bindings
      matched this way all land in `ControlsSettings`.
    - Outputs: `pages.out` and `controls.out`, turned into the tables below by `md.js` (`pages.md`, `controls.md`).
- **How to read a table row:**
  - `:line` is the line in that page's XAML;
  - **writes** is the ini file, then `[SECTION] KEY`, then `(r:N)`, the line of the read in the settings class's `.cs` (the class
    for each file is listed under "Files" below). The write sits in the same class's `SetToIni`, by the same key, unless a note says
    otherwise;
  - `w:` means the property has no plain read and the key is found only in the writer (a computed field; see the notes);
  - **¹** means the label is the nearest `Label` before the control in its row (the `DockPanel` pattern), not the control's own
    `Content`.
- **Checked by hand** (each in the notes): every row the scripts could not resolve, every computed or inverted field, the Controls
  entry classes, and the preset formats.
- **CM was not run, and no AC file on L was read.** This is CM's source, not a saved file.

## Files: where each settings class writes

- **The base folder** (`AcManager.Tools/Helpers/AcSettings/IniSettings.cs`:37-42):
  - `systemConfig: true` → `<AC root>\system\cfg\<name>.ini`;
  - otherwise → `Documents\Assetto Corsa\cfg\<name>.ini`.

| ini (folder) | class, file:line | pages that show it |
|---|---|---|
| `cfg\video.ini` | `VideoSettings`, `VideoSettings.cs`:23, :102 | Video; View (hide arms and steering wheel) |
| `system\cfg\graphics.ini` | `GraphicsSettings`, `GraphicsSettings.cs`:6-7 | Video ("System") |
| `cfg\oculus.ini` | `OculusSettings`, `OculusSettings.cs`:5-6 | Video, Audio |
| `cfg\audio.ini` | `AudioSettings`, `AudioSettings.cs`:8-11 | Audio |
| `cfg\launcher.ini` | `LauncherSettings`, `LauncherSettings.cs`:12-13 | Miscellaneous (language) |
| `cfg\exposure.ini` · `cfg\replay.ini` · `system\cfg\pitstop.ini` | `ExposureSettings`:4-5 · `ReplaySettings`:8, :21 · `PitStopSettings`:2-3 | Miscellaneous |
| `system\cfg\assetto_corsa.ini` | `SystemSettings`, `SystemSettings.cs`:8-9 | System; wheel FFB (soft lock, low-speed FFB, experimental) |
| `system\cfg\options.ini` | `SystemOptionsSettings`, `SystemSettings.cs`:230-231 | System |
| `system\cfg\camera_onboard_free.ini` · `mouse_hider.ini` · `pitstop.ini` · `proximity_indicator.ini` · `session_info.ini` · `skidmarks.ini` · `name_displayer.ini` · `ghost_car.ini` | `CameraOrbitSettings`:2-3 · `MouseHiderSettings`:4-5 · `PitMenuSettings`:2-3 · `ProximityIndicatorSettings`:2-3 · `SessionInfoSettings`:4-5 · `SkidmarksSettings`:4-5 · `DriverNamesSettings`:5-6 · `GhostSettings`:5-6 | System |
| `cfg\gameplay.ini` · `cfg\camera_onboard.ini` · `cfg\camera_manager.ini` · `system\cfg\messages.ini` | `GameplaySettings`:5, :11 · `CameraOnboardSettings`:6-7 · `CameraManagerSettings`:5-6 · `MessagesSettings`:2-3 | View & UI |
| `system\cfg\chase_cam.ini` | `CameraChaseSettings`, `CameraChaseSettings.cs`:8-9 | Chase camera |
| `cfg\controls.ini` | `ControlsSettings`, `ControlsSettings.cs`:35, :65 | Controls (all sub-pages) |
| `cfg\ff_post_process.ini` | `FfPostProcessSettings`, `FfPostProcessSettings.cs`:11-12 | Controls → wheel → Force feedback |

## CM's settings menu, in order (`AcManager/Pages/AcSettings/AcSettingsPage.xaml`:8-20)

1. Video
2. View & UI
3. Audio
4. Controls
5. Miscellaneous (the order's "General", `AcSettingsGeneral.xaml`)
6. System
7. Python Apps
8. Python App Settings
9. App windows
10. Chase camera
11. Damage displayer
12. Fanatec
13. Presets per mode

- **Mapped here:** the seven the order names, 1-6 and 10.
- **Not mapped:** Python Apps, App windows, Damage displayer, Fanatec and Presets per mode.
- **Controls has sub-pages by input method:**
  - Wheel (`AcSettingsControls_Wheel.xaml`:8-12): Axis · Buttons · System · Patch · Force feedback;
  - Keyboard (`_Keyboard.xaml`:6-9): Main · Additional · System · Patch;
  - Gamepad (`_Controller.xaml`:6-9): Main · Additional · System · Patch.
  - System and Patch are the wheel's pages, shared by all three.

## Where CM computes, converts or keeps a field itself (checked by hand)

The order allows "CM computes this field, it doesn't write one key". These are those fields, page by page.

### Video (`VideoSettings.cs`: reads :692-757, writes :761-823)

- **Resolution** (page :103) is not one key. Choosing an entry from AC's own list writes five (:763-768):
  - `[VIDEO] WIDTH`, `HEIGHT`, `REFRESH` and `INDEX`;
  - `[REFRESH] VALUE`.
  - On load it looks the entry up by `INDEX`, then by size (:702-713).
  - With fullscreen on and a size AC doesn't list, CM's "fix resolution automatically" (its own setting) picks the closest and saves.
- **Limit framerate and Framerate** (:135-142, 30-240 FPS) are one key:
  - `[VIDEO] FPS_CAP_MS` = 1000 / FPS, or 0 when off (:777);
  - read back as `1e3 / limit` (:722-724).
- **Triple buffering** writes `[TRIPLE_BUFFER] ENABLED=1` when on and **removes the whole section** when off (:779-783).
- **Shadows:**
  - CM writes `[VIDEO] SHADOW_MAP_SIZE` and deletes `__CM_ORIGINAL_SHADOW_MAP_SIZE` (:775-776);
  - on load it prefers that `__CM_ORIGINAL…` key when it exists (:717-719). inferred: another CM feature stores the user's size there
    while it overrides it.
- **Reflections** (:812-823):
  - with resolution Off (`[CUBEMAP] SIZE=0`), CM writes `FACES_PER_FRAME=0` and `FARPLANE=0`, and keeps the user's values in
    `__ORIG_FACES_PER_FRAME` and `__ORIG_FARPLANE`;
  - otherwise it writes the two keys and removes the `__ORIG_` pair.
- **Filter** (:259) is the PP-filter object. It writes `[POST_PROCESS] FILTER` (read :743, written :800). The script missed it because
  the page binds `PostProcessingFilterObject`.
- **Rendering mode** (:88), `[CAMERA] MODE`: `DEFAULT` Single screen · `TRIPLE` Triple screen · `OCULUS` Oculus Rift · `OPENVR` OpenVR,
  then any CSP video modes (:112-119).
- **Choices with no list of their own:**
  - Overall quality uses the World-details list (:175);
  - Depth of field uses the Glare list (:186);
  - MSAA's 8x is labelled "8x (experimental)" (:135-140).
- **Show on screen** (:154, `ForceScreen`) and **Previous session's performance** (:55) are CM's own:
  - the performance block is `LastSessionPerformanceData`, kept in CM's `ValuesStorage` (:661-670), not in an AC ini;
  - `ForceScreen` is not bound to any settings class. inferred: CM's own setting.

### Audio (`AudioSettings.cs`: reads :117-139, writes :141-162)

- **Every level is shown 0-100 % and stored 0-1** (`× 100` on read, `/ 100` on write, :121-129 and :145-153).
- **Brakes and Dirt (bottom)** (`[LEVELS] BRAKES` and `DIRT_BOTTOM`) are read and written but **not on the page**.
- **Device name** (:28) writes `[SETTINGS] DRIVER_NAME` = the device's display name (`AcSettingsAudio.xaml.cs`:116-127, the view-model
  sets `Audio.EndPointName`).
- **The unlabelled sliders at :112-113** are CSP's extra audio levels (`PatchHelper.GetExtraAudioLevels()`,
  `AcSettingsAudio.xaml.cs`:96-97). Each writes `[LEVELS_EXT] <id>` as 0-1 (`AudioSettings.cs`:106-112, :158-161).
- **Tyres offset** is `[SKIDS] ENTRY_POINT`, 0-200, stored as is.

### Miscellaneous (`AcSettingsGeneral.xaml`)

- **Language** (:18): the panel's `DataContext` is `AcSettingsHolder.Launcher` (:16).
  - It writes `cfg\launcher.ini [WINDOW] LANGUAGE`, default `en` (`LauncherSettings.cs`:77-83).
- **Replay quality** (:57), `[QUALITY] LEVEL`: 0 Minimum (8 Hz) · 1 Low (12 Hz) · 2 Medium (16 Hz) · 3 High (33 Hz) · 4 Ultra (67 Hz)
  (`ReplaySettings.cs`:9-20).

### System (`SystemSettings.cs`: reads :203-213, writes :216-227)

- **Logging (recommended)** is the inverse of `[LOG] SUPPRESS` (:209, :222).
- **Show nearest opponents** is the inverse of `proximity_indicator.ini [SETTINGS] HIDE` (`ProximityIndicatorSettings.cs`:12-18).
- **Simulation value** is shown 0-100 % and stored as a fraction (:206).
- **VR camera shake** is `assetto_corsa.ini [VR] ENABLE_CAMERA_SHAKE`, read in the FFB loader (:159).
- **Hide mouse after** is `mouse_hider.ini [SETTINGS] HIDE_INTERVAL` in ms, shown as `HIDE_INTERVAL / 2000` seconds
  (`MouseHiderSettings.cs`:15), as the source has it.
- **Session information:** each colour and its opacity share one key (`FONT_COLOR` and `BACKGROUND_COLOR`; `GetColor(…, out
  opacity)`, `SessionInfoSettings.cs`:62-66, :74-75). The opacity slider writes into the colour value.
- **Screenshots format**, `[SCREENSHOT] FORMAT`: `JPG` JPEG · `BMP` Bitmap (without compression) · `PNG` "PNG (requires Custom
  Shaders Patch)" (:11-14). An unknown value is kept as "… (not supported)" (:211).

### View & UI

- **G-forces** write two files:
  - `camera_onboard.ini [GFORCES] MIX` is a three-value vector: the defaults × the % (`CameraOnboardSettings.cs`:130-160);
  - `camera_manager.ini [SHAKE] GFORCEX`, `GFORCEY`, `GFORCEZ` (`CameraManagerSettings.cs`:63-80). The onboard setters push the value
    across (`CameraOnboardSettings.cs`:81, :95).
  - **Locked** is CM's own (`ValuesStorage` "AcSettings.CameraOnboard.GForceBinded", :52-56). When on, Vertical and Longitudinal follow
    Lateral (:60-61, :76-78).
  - That is why rows :109-117 show no read: the onboard class reads the vector, not three keys.
- **High speed shaking** writes `camera_onboard.ini [SHAKE] SCALE` (a vector, the defaults × %) and `camera_manager.ini [SHAKE]
  SHAKEMULT` (`CameraOnboardSettings.cs`:123, :137, :159).
- **Units**, `gameplay.ini [OPTIONS] USE_MPH`: 0 Metrical (km/h) · 1 Imperial (mph).

### Chase camera (`AcSettingsChaseCamera.xaml`, `CameraChaseSettings.cs`)

- **The list at :14** holds two cameras, "First camera" and "Second camera" (:60-61). Each slider writes the selected one's section
  in `system\cfg\chase_cam.ini`:

| page :line | field | First camera | Second camera | value |
|---|---|---|---|---|
| :27-28 | Distance | `[CHASE_0] DISTANCE` | `[CHASE_1] DISTANCE` | 0-5 m, default 3 (`CameraChaseSettings.cs`:48) |
| :33-34 | Height | `[CHASE_0] HEIGHT` | `[CHASE_1] HEIGHT` | 0-5 m, default 1.4 (:49) |
| :39-40 | Pitch | `[CHASE_0] PITCH` | `[CHASE_1] PITCH` | shown −90..90°, **stored in radians** (`PitchDeg`, :42-45), default 0.035 (:50) |

- Loaded and saved at :63-70.

### Controls (`cfg\controls.ini`, `ControlsSettings.cs`: loader :1517-1632, writer from :1669)

**File level**

- `[HEADER] INPUT_METHOD`: `WHEEL` Wheel · `X360` Gamepad · `KEYBOARD` Keyboard & mouse (:781-785, read :1522).
- `[CONTROLLERS]`: the device list, `CON<n>` (name), `PGUID<n>` (product GUID) and `__IGUID<n>` (instance GUID). Each entry's `JOY`
  is an index into this list (:1536-1569).
- `[ADVANCED] COMBINE_WITH_KEYBOARD_CONTROL` (:1523).
- `[SHIFTER] ACTIVE`, the H-shifter (:1524).
- `[STEER] DEBOUNCING_MS`, default 50 (:1525).

**Axes** (`AcSettingsControls_Wheel_Main.xaml`, items `WheelAxleEntries`, template `AxisEntryTemplate`)

- **The entries:**
  - `STEER` (Steering, :824);
  - `THROTTLE`, `BRAKES`, `CLUTCH`, `HANDBRAKE` (:71-74).
- **Keys in each axis's own section** (`WheelAxleEntry.cs`:207-278):
  - `JOY` (the device), `AXLE` (the axis);
  - **pedals:** `MIN` and `MAX` as −1..1, shown as a 0-100 % range (`v × 50 + 50`, :219-220), swapped in sign when inverted
    (:266-267); `GAMMA`;
  - **steering:** `LOCK` (degrees, default 900); `SCALE` (negative when inverted, :275); `STEER_GAMMA`, `STEER_FILTER`,
    `SPEED_SENSITIVITY`.
  - CM prefers `__CM_ORIGINAL_LOCK` and `__CM_ORIGINAL_SCALE` on load when present (:238-239).

**Buttons** (one ini section per action id)

- **Wheel button** (`WheelButtonEntry.cs`:39-60):
  - `JOY` and `BUTTON`;
  - or, for a hat, `BUTTON=-1` with `__CM_POV` and `__CM_POV_DIR`;
  - a modifier uses `JOY_MODIFICATOR` and `BUTTON_MODIFICATOR`.
- **Second binding for gear up and down:** `__CM_ALT_JOY`, `__CM_ALT_BUTTON`, `__CM_ALT_POV`, `__CM_ALT_POV_DIR`
  (`WheelButtonAltEntry.cs`:17-36).
- **Keyboard:** `KEY` as a hex virtual-key code, e.g. `0x41`, or `-1` (`KeyboardButtonEntry.cs`:23-43). Custom entries add
  `KEY_MODIFICATOR`, a list (`CustomButtonEntry.cs`:112-149), and `HOLD_MODE` (read :1590, written :1702).
- **Gamepad:** `XBOXBUTTON`, a button name (`ControllerButtonEntry.cs`:26-35).
- **H-shifter:** `[SHIFTER] JOY`, then `GEAR_1` … `GEAR_7` and `GEAR_R` each set to a button number (`WheelHShifterButtonEntry.cs`:15-27;
  ids :864-873).

**The action ids, in page order**

- **Wheel**
  - Gears: `GEARUP` · `GEARDN` (:834-837).
  - Car: `KERS` · `DRS` · `HANDBRAKE` · `ACTION_HEADLIGHTS` · `ACTION_HEADLIGHTS_FLASH` · `ACTION_HORN` (:875-882).
  - Brake balance: `BALANCEUP` · `BALANCEDN` (:884-887).
  - Turbo: `TURBOUP` · `TURBODN` (:889-892).
  - Traction control: `TCUP` · `TCDN`.
  - ABS: `ABSUP` · `ABSDN`.
  - Engine brake: `ENGINE_BRAKE_UP` · `_DN`.
  - MGU-K: `MGUK_DELIVERY_UP` · `_DN` · `MGUK_RECOVERY_UP` · `_DN` · `MGUH_MODE` (:894-915).
  - View: `GLANCELEFT` · `GLANCERIGHT` · `GLANCEBACK` · `ACTION_CHANGE_CAMERA` (:917-922).
- **Gamepad:** the same ids, each with a keyboard twin (`ControllerButtonCombined`, :91-133).
- **Keyboard main:** `GAS` · `BRAKE` · `RIGHT` · `LEFT` (:78-81). With CSP: `[__EXT_KEYBOARD_GAS_RAW]` `KEY_MODIFICATOR` and `KEY`
  (:85-86).
- **System** (the shared System page, `AcSettingsControls_Wheel_System.xaml`, groups Race · Online · Car · UI · Replay · Discord at
  :170-188): ids such as:
  - `__CM_PAUSE` · `__CM_START_SESSION` · `RESET_RACE` · `__CM_EXIT`;
  - `HIDE_APPS` · `DRIVER_NAMES` · `IDEAL_LINE`;
  - `START_REPLAY` … `REV`;
  - `MOUSE_STEERING` · `ACTIVATE_AI` · `AUTO_SHIFTER`;
  - `ABS` · `TRACTION_CONTROL` · `__CM_MGU_1` …
  - Each has a default key (:195-277).
  - They are sections of the same `controls.ini`: the `Entries` list that loads and saves every entry includes the system and custom
    entries (:1353-1368).
  - `__CM_` ids are CM's own commands. inferred: AC itself does not read them.

**Force feedback** (`ControlsSettings.cs` `LoadFfbFromIni` :1453-1477 and its writer)

- **Gain** and **Invert FFB** share one key: `[STEER] FF_GAIN` is the gain as a fraction, negative when inverted (:1455-1457, :1480).
- **Filter:** `[STEER] FILTER_FF`.
- **Minimum force, center boost:** `[FF_TWEAKS] MIN_FF`, `CENTER_BOOST_GAIN`, `CENTER_BOOST_RANGE` (× 100 shown).
- **Effects:** `[FF_ENHANCEMENT] CURBS`, `ROAD`, `SLIPS`, `ABS`.
- **Enhanced understeer:** `[FF_ENHANCEMENT_2] UNDERSTEER`.
- **Skip FFB steps:** `[FF_SKIP_STEPS] VALUE`.
- **Soft lock, gyro, damper and low-speed FFB** are in `system\cfg\assetto_corsa.ini` (`SystemSettings.cs`:158-173):
  `[SOFT_LOCK] ENABLED`, `[FF_EXPERIMENTAL] ENABLE_GYRO` · `DAMPER_GAIN` · `DAMPER_MIN_LEVEL`, `[LOW_SPEED_FF] SPEED_KMH` · `MIN_VALUE`.
- **FFB post-processing** is its own file, `cfg\ff_post_process.ini`: `[HEADER] ENABLED` and `TYPE` (`GAMMA` or `LUT`),
  `[GAMMA] VALUE`, `[LUT] CURVE`.

**CM's own keys inside `controls.ini`**

- `[__EXTRA_CM]` (:1621-1628):
  - `AUTO_ADJUST_SCALE`, `DELAY_SPECIFIC_SYSTEM_COMMANDS`, `SHOW_SYSTEM_DELAYS`, `SYSTEM_IGNORE_POV_IN_PITS`, `HARDWARE_LOCK`;
  - **`FF_POST_PROCESS` and `SYSTEM`, base64 copies of the FFB post-process settings and the system FFB settings.** So a controls
    profile carries them with it.
- `[__LAUNCHER_CM] PRESET_NAME`: the profile last loaded (:1630-1632).

**Fields that are not a key of their own**

- **Gamepad ID, DualShock and DualSense** (`AcSettingsControls_Controller_Main.xaml`:18-26) are one key, `[X360] JOYPAD_INDEX`
  (read :1619, written :1731):
  - the pad number 1-4 is stored as 0-3;
  - DualSense adds 4;
  - DualShock adds 8 (:1084-1097).
- **The Logitech hardware-lock options** (`AcSettingsControls_Wheel_ForceFeedback.xaml`:91-160: overall, spring and damper gain, center
  spring, handle mode, "Use CM's handle", "Detect … automatically") are not AC ini keys.
  - They belong to the wheel's `HardwareLockOptions` object, set when a supported wheel is found (`ControlsSettings.cs`:384-392).
  - They are kept through `IWheelSteerLockOptionsStorage` (`AcTools.WheelAngles`).
  - inferred: CM's own storage. Its implementation was not located.
- **"Scanning…"** (`AcSettingsControls.xaml`:42) is a state display, not a setting.
- **Controls profiles** are AC's own `.ini` copies in `cfg\controllers\savedsetups` (the brief, from `ControlsSettings.cs`:40-47), not
  `.cmpreset` files.

## The .cmpreset format CM saves (Video, Audio, Assists)

- **Where and how a file is written:**
  - each preset type has a category name: `"Video Settings"` (`AcSettingsHolder.cs`:110), `"Audio Settings"` (:166), `"Assists"`
    (`AssistsViewModelBase.cs`:26);
  - the file is `<presets folder>\<category>\<name>.cmpreset` (`PresetsManager.cs`:19, :82);
  - its bytes are the UTF-8 text the preset type exports (`PresetsManager.cs`:152, :188, `File.WriteAllBytes`).
  - The presets folder itself is set when CM starts. The brief's `%LOCALAPPDATA%\AcTools Content Manager\Presets\` is the brief's,
    not re-read here.
- **Video** (`AcSettingsHolder.cs`:113-140):
  - JSON with three string fields:

    ```
    { "VideoData": "<the whole video.ini as text>", "GraphicsData": "<graphics.ini as text>", "OculusData": "<oculus.ini as text>" }
    ```

  - Each string is `IniPresetableSettings.Export()` (`IniPresetableSettings.cs`:20-24): a copy of the current ini with CM's values
    written over it, so **every key in the file travels, including ones CM never shows**.
  - Loading replaces each whole ini with the stored text (`Import`, :11-14).
- **Audio** (`AcSettingsHolder.cs`:169-194): `{ "AudioData": "<audio.ini as text>" }`, the same way.
- **Assists** (`AssistsViewModelBase.cs`:365-410):
  - JSON written field by field (`IJsonSerializable.ToJson`, :386-404), in this order: `IdealLine`, `AutoBlip`, `StabilityControl`,
    `AutoBrake`, `AutoShifter`, `SlipSteam`, `AutoClutch`, `Abs`, `TractionControl`, `VisualDamage`, `Damage`, `TyreWear`,
    `FuelConsumption`, `TyreBlankets`;
  - `Abs` and `TractionControl` are 0 Off, 1 Factory, 2 On (`AcTools/Processes/AssistState.cs`:4-6);
  - `FuelConsumption` defaults to 1 and also accepts an old true/false (:379-382);
  - **it is not an ini copy.** At race start CM writes these to AC's assists ini (`Game.Properties.cs` `AssistsProperties.ToIniFile`,
    :706-745), section `[ASSISTS]`: `IDEAL_LINE`, `AUTO_BLIP`, `STABILITY_CONTROL`, `AUTO_BRAKE`, `AUTO_SHIFTER`, `ABS`,
    `TRACTION_CONTROL`, `AUTO_CLUTCH`, `VISUALDAMAGE`, `DAMAGE`, `FUEL_RATE`, `TYRE_WEAR`, `TYRE_BLANKETS`, `SLIPSTREAM`;
  - the file name is `AcPaths.GetAssistsIniFilename()`. inferred: `cfg\assists.ini`; `AcPaths.cs` not opened.
- **For the hub (opinion):**
  - a Video or Audio preset the hub saves in CM's format is just the ini text inside a JSON string, so the hub can read and write
    CM's presets without knowing every key;
  - an Assists preset is the 14-field JSON above.
  - No saved file was read (the brief :42: L's Video folder is empty). One preset saved by CM and compared against this is still the
    check before the hub writes any.

## Not mapped, said plainly

- **Wheel → Patch** (`AcSettingsControls_Wheel_Patch.xaml`, 161 lines): CSP's custom-button sections, built from CSP's own lists
  (`CustomButtonEntrySections`, `ControlsSettings.cs`:1211-1218). Only its structure is listed (one section per custom action, with a
  `HOLD_MODE` toggle).
- **The per-button templates on the button pages:** the ini keys per entry type are given above; the templates themselves were not
  read.
- **The pages outside the order:** Python Apps, App windows, Damage displayer, Fanatec, Presets per mode.

## The field tables, page by page

Generated by `fields.js` + `md.js` from the XAML at `e5e5c94`. Every row whose writes column says "no ini read matched (see notes)" is
covered in the notes above.

### Video, View & UI, Audio, Miscellaneous, System, Chase camera

#### `AcSettingsVideo.xaml` (392 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :21 | **Performance hit: ** | heading | | |
| :55 | Previous session’s performance: | ReferenceSwitch | cfg/video.ini no ini read matched (see notes) — `Video.LastSessionPerformanceData` |  |
| :84 | **Resolution and FPS** | heading | | |
| :88 | Rendering mode: ¹ | BetterComboBox | cfg/video.ini [CAMERA] MODE (r:726) — `Video.CameraMode` | items from `Video.CameraModes` |
| :97 | Fullscreen | CheckBox | cfg/video.ini [VIDEO] FULLSCREEN (r:695) — `Video.Fullscreen` |  |
| :103 | Resolution: ¹ | BetterComboBox | cfg/video.ini w: [VIDEO] WIDTH :764, [VIDEO] HEIGHT :765, [VIDEO] REFRESH :766, [REFRESH] VALUE :767, [VIDEO] INDEX :768 — `Video.Resolution` | items from `Video.Resolutions` |
| :115 | Custom resolution: ¹ | BetterTextBox | cfg/video.ini [VIDEO] WIDTH (r:698) — `Video.CustomResolution.Width` |  |
| :118 | Custom resolution: ¹ | BetterTextBox | cfg/video.ini [VIDEO] HEIGHT (r:699) — `Video.CustomResolution.Height` |  |
| :121 | Custom resolution: ¹ | BetterTextBox | cfg/video.ini [REFRESH] VALUE (r:700) — `Video.CustomResolution.Framerate` |  |
| :127 | Vertical synchronization | CheckBox | cfg/video.ini [VIDEO] VSYNC (r:714) — `Video.VerticalSynchronization` |  |
| :131 | Triple buffering | CheckBox | cfg/video.ini [TRIPLE_BUFFER] ENABLED (r:720) — `Video.TripleBuffer` |  |
| :135 | Limit framerate | CheckBox | cfg/video.ini w: [VIDEO] FPS_CAP_MS :777 — `Video.FramerateLimitEnabled` |  |
| :140 | Framerate | ValueLabel | cfg/video.ini w: [VIDEO] FPS_CAP_MS :777 — `Video.FramerateLimit` | unit FPS |
| :142 | Framerate ¹ | Slider | cfg/video.ini w: [VIDEO] FPS_CAP_MS :777 — `Video.FramerateLimit` | range 30..240 |
| :154 | Show on screen: ¹ | BetterComboBox | ? no ini read matched (see notes) — `ForceScreen` | items from `Screens` |
| :169 | **Quality** | heading | | |
| :174 | MSAA: ¹ | BetterComboBox | cfg/video.ini [VIDEO] AASAMPLES (r:715) — `Video.AntiAliasingLevel` | choices (:135): 1=Off \| 2=2x \| 4=4x \| 8=string.Format(ToolsStrings.AcSettings_ExperimentalValue, @"8x" |
| :181 | Anisotropic filtering: ¹ | BetterComboBox | cfg/video.ini [VIDEO] ANISOTROPIC (r:716) — `Video.AnisotropicLevel` | choices (:127): 0=Off \| 2=2x \| 4=4x \| 8=8x \| 16=16x |
| :188 | World details: ¹ | BetterComboBox | cfg/video.ini [ASSETTOCORSA] WORLD_DETAIL (r:733) — `Video.WorldDetails` | choices (:157): 0=Minimum \| 1=Low \| 2=Medium \| 3=High \| 4=Very high \| 5=Maximum |
| :195 | Shadows resolution: ¹ | BetterComboBox | cfg/video.ini [VIDEO] __CM_ORIGINAL_SHADOW_MAP_SIZE (r:718), [VIDEO] SHADOW_MAP_SIZE (r:719) — `Video.ShadowMapSize` | choices (:142): -1=Off \| 32=32×32 \| 64=64×64 \| 128=128×128 \| 256=256×256 \| 512=512×512 \| 1024=1024×1024 \| 2048=2048×2048 \| 3072=3072×3072 \| 4096=4096×4096 \| 6144=@"6144×6144 (not recommended \| 8192=@"8192×8192 (not recommended |
| :207 | Smoke generation: ¹ | BetterComboBox | cfg/video.ini [EFFECTS] SMOKE (r:737) — `Video.SmokeLevel` | choices (:166): 0=Off \| 1=Minimum \| 2=Low \| 3=Medium \| 4=High \| 5=Maximum |
| :211 | Show smoke in mirrors | CheckBox | cfg/video.ini [EFFECTS] RENDER_SMOKE_IN_MIRROR (r:736) — `Video.SmokeInMirrors` |  |
| :216 | **Reflections** | heading | | |
| :221 | Reflection resolution: ¹ | BetterComboBox | cfg/video.ini [CUBEMAP] SIZE (r:755) — `Video.CubemapResolution` | choices (:196): 0=Off \| 256=256×256 \| 512=512×512 \| 1024=1024×1024 \| 2048=2048×2048 |
| :228 | Rendering frequency: ¹ | BetterComboBox | cfg/video.ini w: [CUBEMAP] __ORIG_FACES_PER_FRAME :816, [CUBEMAP] FACES_PER_FRAME :820 — `Video.CubemapRenderingFrequency` | choices (:204): 0=Static \| 1=One face per frame \| 2=Two faces per frame \| 3=Three faces per frame \| 4=Four faces per frame \| 5=Five faces per frame \| 6=Six faces per frame |
| :234 | Rendering distance | ValueLabel | cfg/video.ini w: [CUBEMAP] __ORIG_FARPLANE :817, [CUBEMAP] FARPLANE :821 — `Video.CubemapDistance` | unit m |
| :236 | Rendering distance ¹ | Slider | cfg/video.ini w: [CUBEMAP] __ORIG_FARPLANE :817, [CUBEMAP] FARPLANE :821 — `Video.CubemapDistance` | range 0..2400 |
| :246 | **Post-Processing** | heading | | |
| :250 | Enable post-processing effects | CheckBox | cfg/video.ini [POST_PROCESS] ENABLED (r:741) — `Video.PostProcessing` |  |
| :259 | Filter: ¹ | BetterComboBox | cfg/video.ini no ini read matched (see notes) — `Video.PostProcessingFilterObject` | items from `Enabled` |
| :267 | Overall quality: ¹ | BetterComboBox | cfg/video.ini [POST_PROCESS] QUALITY (r:742) — `Video.PostProcessingQuality` | items from `Video.PostProcessingQualities` |
| :274 | Glare quality: ¹ | BetterComboBox | cfg/video.ini [POST_PROCESS] GLARE (r:744) — `Video.GlareQuality` | choices (:177): 0=Off \| 1=Low \| 2=Medium \| 3=High \| 4=Very high \| 5=Maximum |
| :281 | Depth of field: ¹ | BetterComboBox | cfg/video.ini [POST_PROCESS] DOF (r:745) — `Video.DepthOfFieldQuality` | items from `Video.DepthOfFieldQualities` |
| :287 | Motion blur | ValueLabel | cfg/video.ini [EFFECTS] MOTION_BLUR (r:735) — `Video.MotionBlur` |  |
| :289 | Motion blur ¹ | Slider | cfg/video.ini [EFFECTS] MOTION_BLUR (r:735) — `Video.MotionBlur` | range 0..12 |
| :293 | Saturation | ValueLabel | cfg/video.ini [SATURATION] LEVEL (r:749) — `Video.ColorSaturation` | unit % |
| :294 | Saturation ¹ | Slider | cfg/video.ini [SATURATION] LEVEL (r:749) — `Video.ColorSaturation` | range 0..120 |
| :299 | Heat shimmering | CheckBox | cfg/video.ini [POST_PROCESS] HEAT_SHIMMER (r:747) — `Video.HeatShimmering` |  |
| :306 | Sunrays | CheckBox | cfg/video.ini [POST_PROCESS] RAYS_OF_GOD (r:746) — `Video.Sunrays` |  |
| :313 | FXAA | CheckBox | cfg/video.ini [POST_PROCESS] FXAA (r:748) — `Video.Fxaa` |  |
| :320 | **Mirrors** | heading | | |
| :325 | Mirror resolution: ¹ | BetterComboBox | cfg/video.ini [MIRROR] SIZE (r:752) — `Video.MirrorsResolution` | choices (:188): 0=Off \| 256=64×256 \| 512=128×512 \| 1024=256×1024 \| 2048=512×2048 |
| :331 | High quality | CheckBox | cfg/video.ini [MIRROR] HQ (r:751) — `Video.MirrorsHighQuality` |  |
| :337 | **Oculus** | heading | | |
| :339 | Pixels per display | ValueLabel | cfg/oculus.ini [SETTINGS] PIXEL_PER_DISPLAY (r:35) — `Oculus.PixelPerDisplay` |  |
| :341 | Pixels per display ¹ | Slider | cfg/oculus.ini [SETTINGS] PIXEL_PER_DISPLAY (r:35) — `Oculus.PixelPerDisplay` | range 1..2.5 |
| :344 | Mirror texture | CheckBox | cfg/oculus.ini [MIRROR_TEXTURE] ENABLED (r:37) — `Oculus.MirrorTexture` |  |
| :349 | **System** | heading | | |
| :350 | Allow unsupported DirectX 10 (use on your own risk; doesn’t work?) | CheckBox | system/cfg/graphics.ini [DX11] ALLOW_UNSUPPORTED_DX10 (r:54) — `Graphics.AllowUnsupportedDx10` |  |
| :356 | Skybox reflection | ValueLabel | system/cfg/graphics.ini [DX11] SKYBOX_REFLECTION_GAIN (r:56) — `Graphics.SkyboxReflectionGain` | unit % |
| :357 | Skybox reflection ¹ | Slider | system/cfg/graphics.ini [DX11] SKYBOX_REFLECTION_GAIN (r:56) — `Graphics.SkyboxReflectionGain` | range 0..300 |
| :362 | Mip LOD bias | ValueLabel | system/cfg/graphics.ini [DX11] MIP_LOD_BIAS (r:55) — `Graphics.MipLodBias` |  |
| :363 | Mip LOD bias ¹ | Slider | system/cfg/graphics.ini [DX11] MIP_LOD_BIAS (r:55) — `Graphics.MipLodBias` | range -4..0 |
| :372 | (no label) | Slider | system/cfg/graphics.ini [DX11] MAXIMUM_FRAME_LATENCY (r:57) — `Graphics.MaximumFrameLatency` | range 0..6 |

#### `AcSettingsAudio.xaml` (127 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :20 | Tyres offset | ValueLabel | cfg/audio.ini [SKIDS] ENTRY_POINT (r:132) — `Audio.SkidsEntryPoint` | unit % |
| :22 | Tyres offset ¹ | Slider | cfg/audio.ini [SKIDS] ENTRY_POINT (r:132) — `Audio.SkidsEntryPoint` | range 0..200 |
| :25 | **Output device** | heading | | |
| :28 | Device name: ¹ | BetterComboBox | ? no ini read matched (see notes) — `SelectedAudioDevice` | items from `AudioOutputDevices` |
| :67 | Automatically select Oculus audio device | CheckBox | cfg/oculus.ini [SETTINGS] AUTOSELECT_RIFT_AUDIO_DEVICE (r:36) — `Oculus.AutoselectRiftAudioDisplay` |  |
| :71 | **Levels** | heading | | |
| :73 | Master | ValueLabel | cfg/audio.ini [LEVELS] MASTER (* 100d) (r:121) — `Audio.LevelMaster` | unit % |
| :75 | Master ¹ | Slider | cfg/audio.ini [LEVELS] MASTER (* 100d) (r:121) — `Audio.LevelMaster` | range 0..100 |
| :78 | Tyres | ValueLabel | cfg/audio.ini [LEVELS] TYRES (* 100d) (r:122) — `Audio.LevelTyres` | unit % |
| :80 | Tyres ¹ | Slider | cfg/audio.ini [LEVELS] TYRES (* 100d) (r:122) — `Audio.LevelTyres` | range 0..100 |
| :83 | Engine | ValueLabel | cfg/audio.ini [LEVELS] ENGINE (* 100d) (r:124) — `Audio.LevelEngine` | unit % |
| :85 | Engine ¹ | Slider | cfg/audio.ini [LEVELS] ENGINE (* 100d) (r:124) — `Audio.LevelEngine` | range 0..100 |
| :88 | Surface | ValueLabel | cfg/audio.ini [LEVELS] SURFACES (* 100d) (r:125) — `Audio.LevelSurfaces` | unit % |
| :90 | Surface ¹ | Slider | cfg/audio.ini [LEVELS] SURFACES (* 100d) (r:125) — `Audio.LevelSurfaces` | range 0..100 |
| :93 | Wind | ValueLabel | cfg/audio.ini [LEVELS] WIND (* 100d) (r:126) — `Audio.LevelWind` | unit % |
| :95 | Wind ¹ | Slider | cfg/audio.ini [LEVELS] WIND (* 100d) (r:126) — `Audio.LevelWind` | range 0..100 |
| :98 | Opponents | ValueLabel | cfg/audio.ini [LEVELS] OPPONENTS (* 100d) (r:127) — `Audio.LevelOpponents` | unit % |
| :100 | Opponents ¹ | Slider | cfg/audio.ini [LEVELS] OPPONENTS (* 100d) (r:127) — `Audio.LevelOpponents` | range 0..100 |
| :103 | UI | ValueLabel | cfg/audio.ini [LEVELS] UISOUNDS (* 100d) (r:129) — `Audio.LevelUi` | unit % |
| :105 | UI ¹ | Slider | cfg/audio.ini [LEVELS] UISOUNDS (* 100d) (r:129) — `Audio.LevelUi` | range 0..100 |
| :112 | (no label) | ValueLabel | ? no ini read matched (see notes) — `Value` | unit % |
| :113 | (no label) | Slider | ? no ini read matched (see notes) — `Value` | range 0..100 |

#### `AcSettingsGeneral.xaml` (114 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :14 | **Language** | heading | | |
| :18 | Language: ¹ | BetterComboBox | ? no ini read matched (see notes) — `LanguageEntry` | items from `LanguageEntries` |
| :28 | **Exposure** | heading | | |
| :31 | Value | ValueLabel | cfg/exposure.ini [EXPOSURE] VALUE (r:20) — `Exposure.Value` | unit % |
| :32 | Value ¹ | Slider | cfg/exposure.ini [EXPOSURE] VALUE (r:20) — `Exposure.Value` | range 0..200 |
| :36 | **Pit stops** | heading | | |
| :38 | Use mouse pit stop | CheckBox | system/cfg/pitstop.ini [SETTINGS] USE_MOUSE_PITSTOP (r:28) — `PitStop.UseMouse` |  |
| :42 | Keep camera in the car | CheckBox | system/cfg/pitstop.ini [SETTINGS] STAY_IN_CAR (r:29) — `PitStop.StayInCar` |  |
| :47 | Presets count | ValueLabel | system/cfg/pitstop.ini [SETTINGS] PRESETS_COUNT (r:30) — `PitStop.PresetsCount` |  |
| :49 | Presets count ¹ | Slider | system/cfg/pitstop.ini [SETTINGS] PRESETS_COUNT (r:30) — `PitStop.PresetsCount` | range 1..5 |
| :53 | **Replays** | heading | | |
| :57 | Quality: ¹ | ComboBox | cfg/replay.ini [QUALITY] LEVEL (r:122) — `Replay.Quality` | choices (:13): 0=$"{ToolsStrings.AcSettings_Quality_Minimum} ({GetQualityFrequency(0 \| 1=$"{ToolsStrings.AcSettings_Quality_Low} ({GetQualityFrequency(1 \| 2=$"{ToolsStrings.AcSettings_Quality_Medium} ({GetQualityFrequency(2 \| 3=$"{ToolsStrings.AcSettings_Quality_High} ({GetQualityFrequency(3 \| 4=$"{ToolsStrings.AcSettings_Quality_Ultra} ({GetQualityFrequency(4 |
| :67 | Maximum size | ValueLabel | cfg/replay.ini [REPLAY] MAX_SIZE_MB (r:121) — `Replay.MaxSize` | unit MB |
| :69 | Maximum size ¹ | Slider | `Replay.MaxSizeMaximum} Value=Replay.MaxSize -> cfg/replay.ini [REPLAY] MAX_SIZE_MB r:121`: no ini read matched (see notes) | range 10..{Binding |
| :84 | **Replays autosave** | heading | | |
| :86 | Autosave replays | CheckBox | cfg/replay.ini [AUTOSAVE] ENABLED (r:125) — `Replay.Autosave` |  |
| :91 | Minimum time | ValueLabel | cfg/replay.ini [AUTOSAVE] MIN_TIME_SECONDS (r:129) — `Replay.MinTimeSecond` | unit sec |
| :93 | Minimum time ¹ | Slider | cfg/replay.ini [AUTOSAVE] MIN_TIME_SECONDS (r:129) — `Replay.MinTimeSecond` | range 0..120 |
| :97 | Limit for races | ValueLabel | cfg/replay.ini [AUTOSAVE] RACE (r:126) — `Replay.RacesLimit` |  |
| :98 | Limit for races ¹ | Slider | cfg/replay.ini [AUTOSAVE] RACE (r:126) — `Replay.RacesLimit` | range 0..20 |
| :102 | Limit for qualifications | ValueLabel | cfg/replay.ini [AUTOSAVE] QUALIFY (r:127) — `Replay.QualifyLimit` |  |
| :104 | Limit for qualifications ¹ | Slider | cfg/replay.ini [AUTOSAVE] QUALIFY (r:127) — `Replay.QualifyLimit` | range 0..20 |
| :108 | Limit for other sessions | ValueLabel | cfg/replay.ini [AUTOSAVE] OTHERS (r:128) — `Replay.OthersLimit` |  |
| :110 | Limit for other sessions ¹ | Slider | cfg/replay.ini [AUTOSAVE] OTHERS (r:128) — `Replay.OthersLimit` | range 0..20 |

#### `AcSettingsSystem.xaml` (279 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :15 | Simulation value | ValueLabel | system/cfg/assetto_corsa.ini [ASSETTO_CORSA] SIMULATION_VALUE (r:206) — `System.SimulationValue` | unit % |
| :16 | Simulation value ¹ | Slider | system/cfg/assetto_corsa.ini [ASSETTO_CORSA] SIMULATION_VALUE (r:206) — `System.SimulationValue` | range 0..100 |
| :19 | Developer apps | CheckBox | system/cfg/assetto_corsa.ini [AC_APPS] ENABLE_DEV_APPS (r:207) — `System.DeveloperApps` |  |
| :23 | Allow free camera | CheckBox | system/cfg/assetto_corsa.ini [CAMERA] ALLOW_FREE_CAMERA (r:208) — `System.AllowFreeCamera` |  |
| :27 | Orbit mode for F5 camera | CheckBox | system/cfg/camera_onboard_free.ini [CAMERA_SETTINGS] SPHERICAL_COORDS (r:13) — `CameraOrbit.SphericalCoordinates` |  |
| :31 | Logging (recommended) | CheckBox | system/cfg/assetto_corsa.ini [LOG] SUPPRESS (r:209) — `System.Logging` |  |
| :35 | Hide driver | CheckBox | system/cfg/assetto_corsa.ini [DRIVER] HIDE (r:210) — `System.HideDriver` |  |
| :39 | Automatically recover car if flipped | CheckBox | system/cfg/options.ini [OPTIONS] AUTOFLIP_RECOVERY (r:249) — `SystemOptions.AutoflipRecovery` |  |
| :44 | Hide mouse after | ValueLabel | system/cfg/mouse_hider.ini [SETTINGS] HIDE_INTERVAL (/ 2e3) (r:15) — `MouseHider.HideTimeout` | unit s |
| :45 | Hide mouse after ¹ | Slider | system/cfg/mouse_hider.ini [SETTINGS] HIDE_INTERVAL (/ 2e3) (r:15) — `MouseHider.HideTimeout` | range 1..15 |
| :52 | VR camera shake | CheckBox | system/cfg/assetto_corsa.ini [VR] ENABLE_CAMERA_SHAKE (r:159) — `System.VrCameraShake` |  |
| :58 | Screenshots format: ¹ | ComboBox | system/cfg/assetto_corsa.ini [SCREENSHOT] FORMAT (r:211) — `System.ScreenshotFormat` | items from `System.ScreenshotFormats` |
| :70 | **Pits menu** | heading | | |
| :72 | Stay in car | CheckBox | system/cfg/pitstop.ini [SETTINGS] STAY_IN_CAR (r:42) — `PitMenu.StayInCar` |  |
| :76 | Use pitstop menu for mouse | CheckBox | system/cfg/pitstop.ini [SETTINGS] USE_MOUSE_PITSTOP (r:41) — `PitMenu.UseMousePitstop` |  |
| :80 | Show app in pits automatically | CheckBox | system/cfg/pitstop.ini [SETTINGS] AUTO_APP_ON_PITLANE (r:43) — `PitMenu.AutoAppOnPitlane` |  |
| :86 | Number of presets | ValueLabel | system/cfg/pitstop.ini [SETTINGS] PRESETS_COUNT (r:45) — `PitMenu.PresetsCount` |  |
| :88 | Number of presets ¹ | Slider | system/cfg/pitstop.ini [SETTINGS] PRESETS_COUNT (r:45) — `PitMenu.PresetsCount` | range 2..8 |
| :92 | Maximum visibility time | ValueLabel | system/cfg/pitstop.ini [SETTINGS] VISIBILITY_MAX_TIME (r:44) — `PitMenu.VisibilityMaxTime` | unit s |
| :94 | Maximum visibility time ¹ | Slider | system/cfg/pitstop.ini [SETTINGS] VISIBILITY_MAX_TIME (r:44) — `PitMenu.VisibilityMaxTime` | range 2..8 |
| :98 | **Proximity indicator** | heading | | |
| :100 | Show nearest opponents | CheckBox | system/cfg/proximity_indicator.ini [SETTINGS] HIDE (r:13) — `ProximityIndicator.IsEnabled` |  |
| :105 | **Session information** | heading | | |
| :108 | Practice | CheckBox | system/cfg/session_info.ini [OPTIONS] PRATICE_VISIBLE (r:58) — `SessionInfo.Practice` |  |
| :111 | Qualification | CheckBox | system/cfg/session_info.ini [OPTIONS] QUALIFY_VISIBLE (r:59) — `SessionInfo.Qualify` |  |
| :114 | Race | CheckBox | system/cfg/session_info.ini [OPTIONS] RACE_VISIBLE (r:60) — `SessionInfo.Race` |  |
| :122 | Text color: ¹ | ColorPicker | system/cfg/session_info.ini [OPTIONS] FONT_COLOR (r:65) — `SessionInfo.ForegroundColor` |  |
| :125 | Text opacity | ValueLabel | system/cfg/session_info.ini w: [OPTIONS] FONT_COLOR :75 — `SessionInfo.ForegroundOpacity` | unit % |
| :127 | Text opacity ¹ | Slider | system/cfg/session_info.ini w: [OPTIONS] FONT_COLOR :75 — `SessionInfo.ForegroundOpacity` | range 0..100 |
| :134 | Background color: ¹ | ColorPicker | system/cfg/session_info.ini [OPTIONS] BACKGROUND_COLOR (r:62) — `SessionInfo.BackgroundColor` |  |
| :137 | Background opacity | ValueLabel | system/cfg/session_info.ini w: [OPTIONS] BACKGROUND_COLOR :74 — `SessionInfo.BackgroundOpacity` | unit % |
| :139 | Background opacity ¹ | Slider | system/cfg/session_info.ini w: [OPTIONS] BACKGROUND_COLOR :74 — `SessionInfo.BackgroundOpacity` | range 0..100 |
| :149 | **Skidmarks** | heading | | |
| :152 | Quantity | ValueLabel | system/cfg/skidmarks.ini [GRAPHICS] QUANTITY_MULT (r:34) — `Skidmarks.QuantityMultiplier` | unit % |
| :153 | Quantity ¹ | Slider | system/cfg/skidmarks.ini [GRAPHICS] QUANTITY_MULT (r:34) — `Skidmarks.QuantityMultiplier` | range 0..250 |
| :157 | Relative height | ValueLabel | system/cfg/skidmarks.ini [GRAPHICS] HEIGHT_FROM_GROUND (r:33) — `Skidmarks.Height` | unit m |
| :159 | Relative height ¹ | Slider | system/cfg/skidmarks.ini [GRAPHICS] HEIGHT_FROM_GROUND (r:33) — `Skidmarks.Height` | range 0..0.04 |
| :163 | **Driver name tags** | heading | | |
| :167 | Style ¹ | ComboBox | system/cfg/name_displayer.ini [MAIN] SIMPLE_LABEL (r:55), [MAIN] RENDER_FLAG (r:56) — `DriverNames.Mode` | choices (:8): simple=Simple label \| withFlag=With flag \| withoutFlag=Without flag |
| :172 | Color: ¹ | ColorPicker | system/cfg/name_displayer.ini [MAIN] FONT_COLOR (r:52) — `DriverNames.Color` |  |
| :176 | Scale | ValueLabel | system/cfg/name_displayer.ini [MAIN] SCALE (r:54) — `DriverNames.Scale` | unit % |
| :177 | Scale ¹ | Slider | system/cfg/name_displayer.ini [MAIN] SCALE (r:54) — `DriverNames.Scale` | range 20..240 |
| :182 | Maximum distance | ValueLabel | system/cfg/name_displayer.ini [MAIN] MAX_DISTANCE (r:51) — `DriverNames.MaxDistance` | unit m |
| :183 | Maximum distance ¹ | Slider | system/cfg/name_displayer.ini [MAIN] MAX_DISTANCE (r:51) — `DriverNames.MaxDistance` | range 40..400 |
| :187 | Add a name tag to the selected car | CheckBox | system/cfg/name_displayer.ini [MAIN] DRAW_FOCUSEDCAR (r:53) — `DriverNames.DrawFocusedCar` |  |
| :192 | **Mirrors** | heading | | |
| :201 | Field of view | ValueLabel | system/cfg/assetto_corsa.ini [MIRRORS] FOV (r:212) — `System.MirrorsFieldOfView` | unit ° |
| :202 | Field of view ¹ | Slider | system/cfg/assetto_corsa.ini [MIRRORS] FOV (r:212) — `System.MirrorsFieldOfView` | range 5..55 |
| :212 | Rendering distance | ValueLabel | system/cfg/assetto_corsa.ini [MIRRORS] FAR_PLANE (r:213) — `System.MirrorsFarPlane` | unit m |
| :214 | Rendering distance ¹ | Slider | system/cfg/assetto_corsa.ini [MIRRORS] FAR_PLANE (r:213) — `System.MirrorsFarPlane` | range 100..1100 |
| :218 | **Ghost car** | heading | | |
| :222 | Color: ¹ | ColorPicker | system/cfg/ghost_car.ini [GHOST_CAR] COLOR (r:95) — `Ghost.Color` |  |
| :226 | Recording limit | ValueLabel | system/cfg/ghost_car.ini [GHOST_CAR] MAX_MINUTES_RECORDING (r:96) — `Ghost.MaxMinutesRecording` | unit min |
| :235 | (no label) | Slider | system/cfg/ghost_car.ini [GHOST_CAR] MAX_MINUTES_RECORDING (r:96) — `Ghost.MaxMinutesRecording` | range 5..45 |
| :239 | Start showing at | ValueLabel | system/cfg/ghost_car.ini [GHOST_CAR] MIN_DISTANCE (r:97) — `Ghost.MinDistance` | unit m |
| :248 | (no label) | Slider | system/cfg/ghost_car.ini [GHOST_CAR] MIN_DISTANCE (r:97) — `Ghost.MinDistance` | range 0..120 |
| :252 | Max opacity at | ValueLabel | system/cfg/ghost_car.ini [GHOST_CAR] MAX_DISTANCE (r:98) — `Ghost.MaxDistance` | unit m |
| :261 | (no label) | Slider | system/cfg/ghost_car.ini [GHOST_CAR] MAX_DISTANCE (r:98) — `Ghost.MaxDistance` | range 0..120 |
| :265 | Opacity | ValueLabel | system/cfg/ghost_car.ini [GHOST_CAR] MAX_OPACITY (r:99) — `Ghost.MaxOpacity` | unit % |
| :273 | Opacity ¹ | Slider | system/cfg/ghost_car.ini [GHOST_CAR] MAX_OPACITY (r:99) — `Ghost.MaxOpacity` | range 0..100 |

#### `AcSettingsView.xaml` (206 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :16 | Units: ¹ | ComboBox | cfg/gameplay.ini [OPTIONS] USE_MPH (r:91) — `Gameplay.Units` | choices (:6): 0=Metrical (km/h) \| 1=Imperial (mph) |
| :19 | Show time gap to opponents | CheckBox | cfg/gameplay.ini [TIME_DIFFERENCE] IS_ACTIVE (r:93) — `Gameplay.DisplayTimeGap` |  |
| :23 | Show damage (GUI) | CheckBox | cfg/gameplay.ini [DAMAGE_DISPLAYER] IS_ACTIVE (r:94) — `Gameplay.DisplayDamage` |  |
| :27 | Show leaderboard | CheckBox | cfg/gameplay.ini [OVERLAY_LEADERBOARD] ACTIVE (r:95) — `Gameplay.DisplayLeaderboard` |  |
| :31 | Show virtual mirror | CheckBox | cfg/gameplay.ini [VIRTUAL_MIRROR] ACTIVE (r:96) — `Gameplay.DisplayMirror` |  |
| :35 | Show drivers’ names | CheckBox | cfg/gameplay.ini [DRIVER_NAME_DISPLAYER] IS_ACTIVE (r:97) — `Gameplay.DisplayDriverNames` |  |
| :39 | Allow in-game apps overlapping | CheckBox | cfg/gameplay.ini [GUI] ALLOW_OVERLAPPING_FORMS (r:98) — `Gameplay.AllowOverlapping` |  |
| :43 | Display downshift protection notification | CheckBox | cfg/gameplay.ini [DOWNSHIFT_PROTECTION_NOTIFICATION] ACTIVE (r:99) — `Gameplay.DownshiftProtectionNotification` |  |
| :48 | **Camera** | heading | | |
| :51 | Field of view | ValueLabel | cfg/camera_onboard.ini [MODE] FOV (r:131) — `CameraOnboard.FieldOfView` | unit ° |
| :53 | Field of view ¹ | Slider | cfg/camera_onboard.ini [MODE] FOV (r:131) — `CameraOnboard.FieldOfView` | range 10..120 |
| :56 | Lock onboard camera to horizon | CheckBox | cfg/camera_onboard.ini [MODE] IS_WORLD_ALIGNED (r:132) — `CameraOnboard.WorldAligned` |  |
| :61 | Glancing speed | ValueLabel | cfg/camera_onboard.ini [ROTATION] SPEED (r:133) — `CameraOnboard.GlancingSpeed` | unit % |
| :63 | Glancing speed ¹ | Slider | cfg/camera_onboard.ini [ROTATION] SPEED (r:133) — `CameraOnboard.GlancingSpeed` | range 5..35 |
| :67 | Glancing angle | ValueLabel | cfg/camera_onboard.ini [ROTATION] HEAD_MAX_DEGREES (r:134) — `CameraOnboard.GlancingAngle` | unit ° |
| :69 | Glancing angle ¹ | Slider | cfg/camera_onboard.ini [ROTATION] HEAD_MAX_DEGREES (r:134) — `CameraOnboard.GlancingAngle` | range 10..90 |
| :73 | High speed shaking | ValueLabel | cfg/camera_onboard.ini w: [SHAKE] SCALE :159 — `CameraOnboard.HighSpeedShaking` | unit % |
| :76 | High speed shaking ¹ | Slider | cfg/camera_onboard.ini w: [SHAKE] SCALE :159 — `CameraOnboard.HighSpeedShaking` | range 0..200 |
| :84 | **G-Forces** | heading | | |
| :86 | Locked | CheckBox | cfg/camera_onboard.ini w: [GFORCES] MIX :160 — `CameraOnboard.GForcesBinded` |  |
| :91 | Lateral | ValueLabel | cfg/camera_onboard.ini w: [GFORCES] MIX :160 — `CameraOnboard.GForceX` | unit % |
| :92 | Lateral ¹ | Slider | cfg/camera_onboard.ini w: [GFORCES] MIX :160 — `CameraOnboard.GForceX` | range 0..300 |
| :103 | Lateral | ValueLabel | cfg/camera_onboard.ini w: [GFORCES] MIX :160 — `CameraOnboard.GForceX` | unit % |
| :105 | Lateral ¹ | Slider | cfg/camera_onboard.ini w: [GFORCES] MIX :160 — `CameraOnboard.GForceX` | range 0..300 |
| :109 | Vertical | ValueLabel | cfg/camera_onboard.ini no ini read matched (see notes) — `CameraOnboard.GForceY` | unit % |
| :111 | Vertical ¹ | Slider | cfg/camera_onboard.ini no ini read matched (see notes) — `CameraOnboard.GForceY` | range 0..300 |
| :115 | Longitudinal | ValueLabel | cfg/camera_onboard.ini no ini read matched (see notes) — `CameraOnboard.GForceZ` | unit % |
| :117 | Longitudinal ¹ | Slider | cfg/camera_onboard.ini no ini read matched (see notes) — `CameraOnboard.GForceZ` | range 0..300 |
| :123 | **View** | heading | | |
| :127 | Fade color: ¹ | ColorPicker | cfg/camera_manager.ini [FADE] COLOR (r:64) — `CameraManager.FadeColor` |  |
| :130 | Hide driver arms | CheckBox | cfg/video.ini [ASSETTOCORSA] HIDE_ARMS (r:730) — `Video.HideArms` |  |
| :134 | Hide steering wheel | CheckBox | cfg/video.ini [ASSETTOCORSA] HIDE_STEER (r:731) — `Video.HideSteeringWheel` |  |
| :138 | Lock steering wheel | CheckBox | cfg/video.ini [ASSETTOCORSA] LOCK_STEER (r:732) — `Video.LockSteeringWheel` |  |
| :143 | Steering wheel limit | ValueLabel | cfg/gameplay.ini [STEER_ANIMATION] MAX_DEGREES (r:100) — `Gameplay.SteeringWheelLimit` | unit ° |
| :147 | Steering wheel limit ¹ | Slider | cfg/gameplay.ini [STEER_ANIMATION] MAX_DEGREES (r:100) — `Gameplay.SteeringWheelLimit` | range 0..540 |
| :151 | **Messages** | heading | | |
| :155 | New ghost | CheckBox | system/cfg/messages.ini [SYSTEM] NEW_GHOST (r:105) — `Messages.NewGhost` |  |
| :158 | Control locked due to penalty | CheckBox | system/cfg/messages.ini [PENALTY] LOCK_CONTROL (r:118) — `Messages.PenaltyLockControl` |  |
| :161 | ABS | CheckBox | system/cfg/messages.ini [SYSTEM] ABS (r:112) — `Messages.Abs` |  |
| :164 | Traction control | CheckBox | system/cfg/messages.ini [SYSTEM] TC (r:113) — `Messages.TractionControl` |  |
| :167 | Turbo | CheckBox | system/cfg/messages.ini [SYSTEM] TURBO (r:114) — `Messages.Turbo` |  |
| :170 | Brake bias | CheckBox | system/cfg/messages.ini [SYSTEM] BRAKE_BIAS (r:115) — `Messages.BrakeBias` |  |
| :173 | Brake engine | CheckBox | system/cfg/messages.ini [SYSTEM] BRAKE_ENGINE (r:116) — `Messages.BrakeEngine` |  |
| :176 | MGU | CheckBox | system/cfg/messages.ini [SYSTEM] MGU (r:117) — `Messages.Mgu` |  |
| :181 | Online: player joined | CheckBox | system/cfg/messages.ini [SYSTEM] SERVER_PLAYER_JOINED (r:106) — `Messages.ServerPlayerJoined` |  |
| :184 | Online: player disconnected | CheckBox | system/cfg/messages.ini [SYSTEM] SERVER_PLAYER_DISCONNECTED (r:107) — `Messages.ServerPlayerDisconnected` |  |
| :187 | Online: player kicked | CheckBox | system/cfg/messages.ini [SYSTEM] SERVER_KICKED_MSG (r:108) — `Messages.ServerKickedMsg` |  |
| :190 | Online: voting for next session | CheckBox | system/cfg/messages.ini [SYSTEM] SERVER_SESSION_VOTING (r:109) — `Messages.ServerSessionVoting` |  |
| :193 | Online: voting for kick | CheckBox | system/cfg/messages.ini [SYSTEM] SERVER_KICK_VOTING (r:110) — `Messages.ServerKickVoting` |  |
| :196 | Online: vote results | CheckBox | system/cfg/messages.ini [SYSTEM] SERVER_VOTE (r:111) — `Messages.ServerVote` |  |

#### `AcSettingsChaseCamera.xaml` (49 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :14 | (no label) | ListBox | ? no ini read matched (see notes) — `SelectedCamera` | items from `Cameras` |
| :24 | **Params** | heading | | |
| :27 | Distance | ValueLabel | ? no ini read matched (see notes) — `SelectedCamera.Distance` | unit m |
| :28 | Distance ¹ | Slider | ? no ini read matched (see notes) — `SelectedCamera.Distance` | range 0..5 |
| :33 | Height | ValueLabel | ? no ini read matched (see notes) — `SelectedCamera.Height` | unit m |
| :34 | Height ¹ | Slider | ? no ini read matched (see notes) — `SelectedCamera.Height` | range 0..5 |
| :39 | Pitch | ValueLabel | ? no ini read matched (see notes) — `SelectedCamera.PitchDeg` | unit ° |
| :40 | Pitch ¹ | Slider | ? no ini read matched (see notes) — `SelectedCamera.PitchDeg` | range -90..90 |

### Controls

#### `AcSettingsControls.xaml` (238 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :30 | Input method: ¹ | ComboBox | cfg/controls.ini [HEADER] INPUT_METHOD (r:1522) — `Controls.InputMethod` | choices (:781): WHEEL=Wheel \| X360=Gamepad \| KEYBOARD=Keyboard & mouse |
| :40 | **Controllers** | heading | | |
| :42 | (no label) | BooleanSwitch | cfg/controls.ini no ini read matched (see notes) — `Controls.IsScanningInProgress` |  |
| :73 | **{Binding DisplayName}** | heading | | |
| :130 | **{Binding ShortName}** | heading | | |

#### `AcSettingsControls_Wheel_Main.xaml` (16 lines)


#### `AcSettingsControls_Wheel_Buttons.xaml` (84 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :16 | Combine with keyboard | CheckBox | cfg/controls.ini [ADVANCED] COMBINE_WITH_KEYBOARD_CONTROL (r:1523) — `CombineWithKeyboardInput` |  |
| :20 | **Shifters** | heading | | |
| :23 | Use H-shifter | CheckBox | cfg/controls.ini [SHIFTER] ACTIVE (r:1524) — `WheelUseHShifter` |  |
| :42 | Gear shift debouncing | ValueLabel | cfg/controls.ini [STEER] DEBOUNCING_MS (r:1525) — `DebouncingInterval` | unit ms |
| :44 | Gear shift debouncing ¹ | Slider | cfg/controls.ini [STEER] DEBOUNCING_MS (r:1525) — `DebouncingInterval` | range 0..250 |
| :50 | **Brake balance** | heading | | |
| :53 | **Turbo** | heading | | |
| :56 | **Traction control** | heading | | |
| :59 | **ABS** | heading | | |
| :62 | **Engine brake** | heading | | |
| :71 | **MGU-K** | heading | | |
| :74 | **Miscellaneous** | heading | | |
| :77 | **View** | heading | | |

#### `AcSettingsControls_Wheel_ForceFeedback.xaml` (262 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :15 | Gain | ValueLabel | cfg/controls.ini w: [STEER] FF_GAIN :1480 — `Controls.WheelFfbGain` | unit % |
| :16 | Gain ¹ | Slider | cfg/controls.ini w: [STEER] FF_GAIN :1480 — `Controls.WheelFfbGain` | range 0..200 |
| :19 | Invert FFB | CheckBox | cfg/controls.ini w: [STEER] FF_GAIN :1480 — `Controls.WheelFfbInvert` |  |
| :24 | Filter | ValueLabel | cfg/controls.ini [STEER] FILTER_FF (r:1458) — `Controls.WheelFfbFilter` | unit % |
| :25 | Filter ¹ | Slider | cfg/controls.ini [STEER] FILTER_FF (r:1458) — `Controls.WheelFfbFilter` | range 0..99 |
| :29 | Minimum force | ValueLabel | cfg/controls.ini [FF_TWEAKS] MIN_FF (* 100d) (r:1461) — `Controls.WheelFfbMinForce` | unit % |
| :31 | Minimum force ¹ | Slider | cfg/controls.ini [FF_TWEAKS] MIN_FF (* 100d) (r:1461) — `Controls.WheelFfbMinForce` | range 0..30 |
| :35 | **Effects** | heading | | |
| :38 | Kerb effect | ValueLabel | cfg/controls.ini [FF_ENHANCEMENT] CURBS (r:1466) — `Controls.WheelFfbKerbEffect` | unit % |
| :39 | Kerb effect ¹ | Slider | cfg/controls.ini [FF_ENHANCEMENT] CURBS (r:1466) — `Controls.WheelFfbKerbEffect` | range 0..150 |
| :43 | Road effect | ValueLabel | cfg/controls.ini [FF_ENHANCEMENT] ROAD (r:1467) — `Controls.WheelFfbRoadEffect` | unit % |
| :44 | Road effect ¹ | Slider | cfg/controls.ini [FF_ENHANCEMENT] ROAD (r:1467) — `Controls.WheelFfbRoadEffect` | range 0..150 |
| :48 | Slip effect | ValueLabel | cfg/controls.ini [FF_ENHANCEMENT] SLIPS (r:1468) — `Controls.WheelFfbSlipEffect` | unit % |
| :49 | Slip effect ¹ | Slider | cfg/controls.ini [FF_ENHANCEMENT] SLIPS (r:1468) — `Controls.WheelFfbSlipEffect` | range 0..150 |
| :53 | ABS effect | ValueLabel | cfg/controls.ini [FF_ENHANCEMENT] ABS (r:1469) — `Controls.WheelFfbAbsEffect` | unit % |
| :54 | ABS effect ¹ | Slider | cfg/controls.ini [FF_ENHANCEMENT] ABS (r:1469) — `Controls.WheelFfbAbsEffect` | range 0..150 |
| :58 | **Miscellaneous** | heading | | |
| :60 | Enhanced understeer effect | CheckBox | cfg/controls.ini [FF_ENHANCEMENT_2] UNDERSTEER (r:1472) — `Controls.WheelFfbEnhancedUndersteer` |  |
| :64 | Soft lock | CheckBox | system/cfg/assetto_corsa.ini [SOFT_LOCK] ENABLED (r:158) — `System.SoftLock` |  |
| :69 | Skip FFB steps | ValueLabel | cfg/controls.ini [FF_SKIP_STEPS] VALUE (r:1475) — `Controls.WheelFfbSkipSteps` |  |
| :70 | Skip FFB steps ¹ | Slider | cfg/controls.ini [FF_SKIP_STEPS] VALUE (r:1475) — `Controls.WheelFfbSkipSteps` | range 0..5 |
| :73 | Hardware lock (experimental) | CheckBox | cfg/controls.ini [__EXTRA_CM] HARDWARE_LOCK (r:1626) — `Controls.HardwareLock` |  |
| :85 | Hardware lock (experimental) ¹ | BooleanSwitch | cfg/controls.ini [__EXTRA_CM] HARDWARE_LOCK (r:1626) — `Controls.HardwareLock` |  |
| :91 | **Logitech hardware lock options** | heading | | |
| :97 | Use CM’s handle instead of the one of AC | CheckBox | cfg/controls.ini no ini read matched (see notes) — `Controls.UseOwnHandle` |  |
| :101 | Detect Logitech settings automatically | CheckBox | cfg/controls.ini no ini read matched (see notes) — `Controls.DetectSettingsAutomatically` |  |
| :111 | Logitech: overall gain | ValueLabel | cfg/controls.ini no ini read matched (see notes) — `Controls.OverallGainPercentage` | unit % |
| :112 | Logitech: overall gain ¹ | Slider | cfg/controls.ini no ini read matched (see notes) — `Controls.OverallGainPercentage` | range 0..150 |
| :117 | Logitech: spring gain | ValueLabel | cfg/controls.ini no ini read matched (see notes) — `Controls.SpringGainPercentage` | unit % |
| :118 | Logitech: spring gain ¹ | Slider | cfg/controls.ini no ini read matched (see notes) — `Controls.SpringGainPercentage` | range 0..150 |
| :123 | Logitech: damper gain | ValueLabel | cfg/controls.ini no ini read matched (see notes) — `Controls.DamperGainPercentage` | unit % |
| :124 | Logitech: damper gain ¹ | Slider | cfg/controls.ini no ini read matched (see notes) — `Controls.DamperGainPercentage` | range 0..150 |
| :127 | Logitech: center spring | CheckBox | cfg/controls.ini no ini read matched (see notes) — `Controls.PersistentSpringEnable` |  |
| :134 | Logitech: center spring gain | ValueLabel | cfg/controls.ini no ini read matched (see notes) — `Controls.DefaultSpringGainPercentage` | unit % |
| :135 | Logitech: center spring gain ¹ | Slider | cfg/controls.ini no ini read matched (see notes) — `Controls.DefaultSpringGainPercentage` | range 0..150 |
| :141 | **Logitech G29 hardware lock options** | heading | | |
| :148 | Handle mode: ¹ | ComboBox | cfg/controls.ini no ini read matched (see notes) — `Controls.Handle` | items from `Controls.HandleOptions` |
| :167 | **Post-processing** | heading | | |
| :170 | Center boost gain | ValueLabel | cfg/controls.ini [FF_TWEAKS] CENTER_BOOST_GAIN (* 100d) (r:1462) — `Controls.WheelFfbWheelCenterBoostGain` | unit % |
| :172 | Center boost gain ¹ | Slider | cfg/controls.ini [FF_TWEAKS] CENTER_BOOST_GAIN (* 100d) (r:1462) — `Controls.WheelFfbWheelCenterBoostGain` | range 0..100 |
| :176 | Center boost range | ValueLabel | cfg/controls.ini [FF_TWEAKS] CENTER_BOOST_RANGE (* 100d) (r:1463) — `Controls.WheelFfbWheelCenterBoostRange` | unit % |
| :178 | Center boost range ¹ | Slider | cfg/controls.ini [FF_TWEAKS] CENTER_BOOST_RANGE (* 100d) (r:1463) — `Controls.WheelFfbWheelCenterBoostRange` | range 0..20 |
| :181 | Enable FFB post-processing | CheckBox | cfg/ff_post_process.ini [HEADER] ENABLED (r:114) — `FfPostProcess.Enabled` |  |
| :187 | Mode: ¹ | ComboBox | cfg/ff_post_process.ini [HEADER] TYPE (r:115) — `FfPostProcess.Type` | choices (:16): GAMMA=Gamma \| LUT=LUT |
| :190 | Mode: ¹ | Switch | cfg/ff_post_process.ini [HEADER] TYPE (r:115) — `FfPostProcess.Type.Id` |  |
| :194 | Gamma | ValueLabel | cfg/ff_post_process.ini [GAMMA] VALUE (r:116) — `FfPostProcess.Gamma` | unit % |
| :196 | Gamma ¹ | Slider | cfg/ff_post_process.ini [GAMMA] VALUE (r:116) — `FfPostProcess.Gamma` | range 0..2 |
| :206 | LUT: ¹ | BetterComboBox | cfg/ff_post_process.ini [LUT] CURVE (r:117) — `FfPostProcess.LutName` | items from `FfPostProcess.LutNames` |
| :225 | **Lower speeds FFB reduction** | heading | | |
| :228 | Low speed threshold | ValueLabel | system/cfg/assetto_corsa.ini [LOW_SPEED_FF] SPEED_KMH (r:172) — `System.FfbLowSpeedThreshold` | unit km/h |
| :229 | Low speed threshold ¹ | Slider | system/cfg/assetto_corsa.ini [LOW_SPEED_FF] SPEED_KMH (r:172) — `System.FfbLowSpeedThreshold` | range 0..10 |
| :233 | Low speed FFB strength | ValueLabel | system/cfg/assetto_corsa.ini [LOW_SPEED_FF] MIN_VALUE (r:173) — `System.FfbLowSpeedMult` | unit % |
| :234 | Low speed FFB strength ¹ | Slider | system/cfg/assetto_corsa.ini [LOW_SPEED_FF] MIN_VALUE (r:173) — `System.FfbLowSpeedMult` | range 0..100 |
| :238 | **Experimental** | heading | | |
| :244 | Gyroscopic effect | CheckBox | system/cfg/assetto_corsa.ini [FF_EXPERIMENTAL] ENABLE_GYRO (r:163) — `System.FfbGyro` |  |
| :250 | Damper gain | ValueLabel | system/cfg/assetto_corsa.ini [FF_EXPERIMENTAL] DAMPER_GAIN (r:165) — `System.FfbDamperGain` | unit % |
| :251 | Damper gain ¹ | Slider | system/cfg/assetto_corsa.ini [FF_EXPERIMENTAL] DAMPER_GAIN (r:165) — `System.FfbDamperGain` | range 0..100 |
| :255 | Minimum damper level | ValueLabel | system/cfg/assetto_corsa.ini [FF_EXPERIMENTAL] DAMPER_MIN_LEVEL (r:164) — `System.FfbDamperMinLevel` | unit % |
| :256 | Minimum damper level ¹ | Slider | system/cfg/assetto_corsa.ini [FF_EXPERIMENTAL] DAMPER_MIN_LEVEL (r:164) — `System.FfbDamperMinLevel` | range 0..100 |

#### `AcSettingsControls_Wheel_System.xaml` (266 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :51 | (no label) | ReferenceSwitch | `SystemButton`: no ini read matched (see notes) |  |
| :170 | **Race** | heading | | |
| :173 | **Online** | heading | | |
| :176 | **Car** | heading | | |
| :179 | **UI** | heading | | |
| :185 | **Replay** | heading | | |
| :188 | **Discord** | heading | | |
| :192 | **Options** | heading | | |
| :195 | Delay race-terminating commands by half a second | CheckBox | cfg/controls.ini [__EXTRA_CM] DELAY_SPECIFIC_SYSTEM_COMMANDS (r:1623) — `DelaySpecificSystemCommands` |  |
| :198 | Show overlay progress while delaying | CheckBox | cfg/controls.ini [__EXTRA_CM] SHOW_SYSTEM_DELAYS (r:1624) — `ShowSystemDelays` |  |
| :201 | Ignore POV1 buttons in pits | CheckBox | cfg/controls.ini [__EXTRA_CM] SYSTEM_IGNORE_POV_IN_PITS (r:1625) — `SystemIgnorePovInPits` |  |

#### `AcSettingsControls_Wheel_Patch.xaml` (161 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :91 | + ¹ | LabeledToggleButton | `HoldMode`: no ini read matched (see notes) |  |
| :141 | **{Binding DisplayName, StringFormat=ColonConverter.FormatNoSpaceAfterwards}** | heading | | |

#### `AcSettingsControls_Keyboard_Main.xaml` (127 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :20 | **Keyboard steering** | heading | | |
| :22 | Steering speed | ValueLabel | cfg/controls.ini [KEYBOARD] STEERING_SPEED (r:1597) — `Controls.KeyboardSteeringSpeed` |  |
| :24 | Steering speed ¹ | Slider | cfg/controls.ini [KEYBOARD] STEERING_SPEED (r:1597) — `Controls.KeyboardSteeringSpeed` | range 0.4..3 |
| :27 | Opposite lock speed | ValueLabel | cfg/controls.ini [KEYBOARD] STEERING_OPPOSITE_DIRECTION_SPEED (r:1598) — `Controls.KeyboardOppositeLockSpeed` |  |
| :29 | Opposite lock speed ¹ | Slider | cfg/controls.ini [KEYBOARD] STEERING_OPPOSITE_DIRECTION_SPEED (r:1598) — `Controls.KeyboardOppositeLockSpeed` | range 1..5 |
| :32 | Return rate | ValueLabel | cfg/controls.ini [KEYBOARD] STEER_RESET_SPEED (r:1599) — `Controls.KeyboardReturnRate` |  |
| :34 | Return rate ¹ | Slider | cfg/controls.ini [KEYBOARD] STEER_RESET_SPEED (r:1599) — `Controls.KeyboardReturnRate` | range 1..5 |
| :36 | **Mouse steering** | heading | | |
| :37 | Enable mouse steering | CheckBox | cfg/controls.ini [KEYBOARD] MOUSE_STEER (r:1600) — `Controls.KeyboardMouseSteering` |  |
| :40 | Use mouse buttons for throttle and brakes | CheckBox | cfg/controls.ini [KEYBOARD] MOUSE_ACCELERATOR_BRAKE (r:1601) — `Controls.KeyboardMouseButtons` |  |
| :44 | Steering speed | ValueLabel | cfg/controls.ini [KEYBOARD] MOUSE_SPEED (r:1602) — `Controls.KeyboardMouseSteeringSpeed` |  |
| :46 | Steering speed ¹ | Slider | cfg/controls.ini [KEYBOARD] MOUSE_SPEED (r:1602) — `Controls.KeyboardMouseSteeringSpeed` | range 0.01..1 |
| :51 | **Forced throttle (with Custom Shaders Patch)** | heading | | |
| :62 | Enable forced throttle | CheckBox | cfg/controls.ini [__EXT_KEYBOARD_GAS_RAW] OVERRIDE (r:1605) — `Controls.KeyboardPatchThrottleOverride` |  |
| :67 | Lag up | ValueLabel | cfg/controls.ini [__EXT_KEYBOARD_GAS_RAW] LAG_UP (r:1606) — `Controls.KeyboardPatchThrottleLagUp` | unit % |
| :81 | Lag down | ValueLabel | cfg/controls.ini [__EXT_KEYBOARD_GAS_RAW] LAG_DOWN (r:1607) — `Controls.KeyboardPatchThrottleLagDown` | unit % |
| :102 | Forcing modifier: ¹ | BetterComboBox | cfg/controls.ini [__EXT_KEYBOARD_GAS_RAW] MOUSE_MODIFICATOR (r:1609) — `Controls.CustomGasRawMouseModifier` | items from `Controls.CustomGasRawMouseValues` |
| :113 | Forced throttle: ¹ | BetterComboBox | cfg/controls.ini [__EXT_KEYBOARD_GAS_RAW] MOUSE (r:1608) — `Controls.CustomGasRawMouse` | items from `Controls.CustomGasRawMouseValues` |

#### `AcSettingsControls_Keyboard_Buttons.xaml` (53 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :16 | **Brake balance** | heading | | |
| :20 | **Turbo** | heading | | |
| :24 | **Traction control** | heading | | |
| :28 | **ABS** | heading | | |
| :32 | **Engine brake** | heading | | |
| :36 | **MGU-K** | heading | | |
| :40 | **Miscellaneous** | heading | | |
| :44 | **View** | heading | | |

#### `AcSettingsControls_Controller_Main.xaml` (96 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :18 | Gamepad ID | ValueLabel | cfg/controls.ini no ini read matched (see notes) — `Controls.DisplayControllerDeviceIndex` |  |
| :20 | Gamepad ID ¹ | Slider | cfg/controls.ini no ini read matched (see notes) — `Controls.DisplayControllerDeviceIndex` | range 1..4 |
| :22 | Use PlayStation 4 DualShock gamepad | CheckBox | cfg/controls.ini no ini read matched (see notes) — `Controls.ControllerUseDualShock` |  |
| :26 | Use PlayStation 5 DualSense gamepad | CheckBox | cfg/controls.ini no ini read matched (see notes) — `Controls.ControllerUseDualSense` |  |
| :36 | Combine with keyboard | CheckBox | cfg/controls.ini [ADVANCED] COMBINE_WITH_KEYBOARD_CONTROL (r:1523) — `Controls.CombineWithKeyboardInput` |  |
| :44 | **Steering and FFB** | heading | | |
| :48 | Steer thumb: ¹ | BetterComboBox | cfg/controls.ini [X360] STEER_THUMB (r:1612) — `Controls.ControllerSteeringStick` | items from `Source` |
| :53 | Speed sensitivity | ValueLabel | cfg/controls.ini [X360] SPEED_SENSITIVITY (r:1615) — `Controls.ControllerSpeedSensitivity` | unit % |
| :55 | Speed sensitivity ¹ | Slider | cfg/controls.ini [X360] SPEED_SENSITIVITY (r:1615) — `Controls.ControllerSpeedSensitivity` | range 0..1 |
| :60 | Steering speed | ValueLabel | cfg/controls.ini [X360] STEER_SPEED (r:1617) — `Controls.ControllerSteeringSpeed` | unit % |
| :62 | Steering speed ¹ | Slider | cfg/controls.ini [X360] STEER_SPEED (r:1617) — `Controls.ControllerSteeringSpeed` | range 0.01..1 |
| :67 | Steering gamma | ValueLabel | cfg/controls.ini [X360] STEER_GAMMA (r:1613) — `Controls.ControllerSteeringGamma` | unit % |
| :69 | Steering gamma ¹ | Slider | cfg/controls.ini [X360] STEER_GAMMA (r:1613) — `Controls.ControllerSteeringGamma` | range 1..4 |
| :74 | Steering filter | ValueLabel | cfg/controls.ini [X360] STEER_FILTER (r:1614) — `Controls.ControllerSteeringFilter` | unit % |
| :76 | Steering filter ¹ | Slider | cfg/controls.ini [X360] STEER_FILTER (r:1614) — `Controls.ControllerSteeringFilter` | range 0..1 |
| :81 | Steering deadzone | ValueLabel | cfg/controls.ini [X360] STEER_DEADZONE (r:1616) — `Controls.ControllerSteeringDeadzone` | unit % |
| :83 | Steering deadzone ¹ | Slider | cfg/controls.ini [X360] STEER_DEADZONE (r:1616) — `Controls.ControllerSteeringDeadzone` | range 0..0.45 |
| :88 | Rumble effects | ValueLabel | cfg/controls.ini [X360] RUMBLE_INTENSITY (r:1618) — `Controls.ControllerRumbleIntensity` | unit % |
| :90 | Rumble effects ¹ | Slider | cfg/controls.ini [X360] RUMBLE_INTENSITY (r:1618) — `Controls.ControllerRumbleIntensity` | range 0..1 |

#### `AcSettingsControls_Controller_Buttons.xaml` (59 lines)

| :line | field (label) | control | writes (ini [SECTION] KEY, the read at its source line) | values |
|---|---|---|---|---|
| :15 | Combine with keyboard | CheckBox | cfg/controls.ini [ADVANCED] COMBINE_WITH_KEYBOARD_CONTROL (r:1523) — `CombineWithKeyboardInput` |  |
| :22 | **Miscellaneous** | heading | | |
| :25 | **Brake balance** | heading | | |
| :28 | **Turbo** | heading | | |
| :31 | **Traction control** | heading | | |
| :34 | **ABS** | heading | | |
| :37 | **Engine brake** | heading | | |
| :46 | **MGU-K** | heading | | |
| :49 | **Miscellaneous** | heading | | |
| :52 | **View** | heading | | |
