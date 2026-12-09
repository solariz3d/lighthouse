# p-l314-acsettings-A — CM's AC-settings fields, mapped from its source (L314, pane A, on L, 2026-12-09)

LAP: L314, close the two unknowns before P1 (A: CM's AC-settings fields). Order: chair 08:07:40Z. TIER: just do it (a source map).
STATUS: done.

## The output

**`exo_memory/research/cm_acsettings_map_2026-12-09.md`**, the map. It holds:
- **Files:** the ini each settings class writes, and its folder (`Documents\Assetto Corsa\cfg` or AC's `system\cfg`).
- **CM's settings menu in order.**
- **Notes on every field CM computes, converts or keeps itself.** This is the order's "CM computes this field, it doesn't write one
  key". Examples:
  - Resolution writes five keys;
  - the framerate limit is `FPS_CAP_MS` = 1000/FPS;
  - triple buffering removes its section;
  - Logging and the proximity indicator are inverted;
  - opacity is folded into a colour key;
  - G-forces go to two files;
  - chase-camera pitch is stored in radians;
  - gamepad ID, DualShock and DualSense share `JOYPAD_INDEX`;
  - FFB gain carries Invert as its sign;
  - the Logitech lock options are kept outside AC's ini.
- **Controls:** every axis, button, H-shifter and system-key ini layout, and the action ids in page order.
- **The .cmpreset format** for Video, Audio and Assists.
- **Field tables** for Video, View & UI, Audio, Miscellaneous (the order's "General"), System, Chase camera, and the Controls pages
  (wheel, keyboard, gamepad, and the shared System and Patch pages). Each row gives label, order, control, ini `[SECTION] KEY` with the
  read's line, and choices or range.
  - checked: `grep -c '^| :'` on the map → 381 rows, headings included.

## The answer on presets (from the source; no saved file read)

- **Video:** `{"VideoData","GraphicsData","OculusData"}`, each the whole ini as text, so every key travels (`AcSettingsHolder.cs`:113-140,
  `IniPresetableSettings.cs`:20-24).
- **Audio:** `{"AudioData"}`, the same way.
- **Assists:** a 14-field JSON (`AssistsViewModelBase.cs`:365-410), written into AC's `[ASSISTS]` at race start
  (`Game.Properties.cs`:706-745).
- **One preset saved by CM, read against this, is still the check before the hub writes any.** The brief :42 says L's Video folder is
  empty.

## How it was read (checked)

- **The clone:** L312's, at `C:\consonance-scratch\a-l312\actools`. Re-fetched first: `git fetch --depth 1 origin` → still `e5e5c94`.
  Sparse paths added for the AC-settings pages and classes. Outside every repository. **No code copied anywhere.**
- **The scripts,** in `C:\consonance-scratch\a-l314\`, all read-only:
  - `inimap.js` → `inimap.json` and `inimap.out` (265 lines, 202 reads);
  - `fields.js` → `pages.out` and `controls.out`;
  - `md.js` → `pages.md` and `controls.md`;
  - `head.md` and `notes.md` are the prose. The map is head + notes + the two tables.
- **By hand:** every row the scripts could not resolve, and every line number in the notes, read with `sed -n` or `grep -n` on the
  source.
- **CM was not run, and no AC file on L was read.**

## Corrections

- **A false match.** The first name-matching fallback, for bindings with no root, matched the Audio page's CSP extra-level sliders
  (`Value`, :112-113) to `ExposureSettings` because both have a property called `Value`. Fixed by limiting the fallback to the Controls
  pages, whose `DataContext` I checked (`AcSettingsControls_Wheel_Buttons.xaml`:14). All eight remaining matches land in
  `ControlsSettings`.
- **Labels missed.** The label resolver missed labels whose XAML prefix is a Cyrillic `с:`, and a slider took the next field's label.
  Both were fixed before the tables were generated.
- **Line numbers read off listings with blank lines stripped,** corrected before commit:
  - shadows :774-775 → :775-776;
  - Logging write :221 → :222;
  - chase cameras :48-49 → :60-61, defaults → :48-50;
  - the device list → :1536-1569;
  - `HOLD_MODE` → :1590 and :1702;
  - `[__EXTRA_CM]` → :1621-1628;
  - `JOYPAD_INDEX` write :1731.
- **A slow search.** I ran `git grep` across the blobless clone, which started fetching every blob. I stopped it with TaskStop. The
  Logitech storage was then traced by file name instead.

## Not done, said plainly

- **Not mapped:** the pages outside the order (Python Apps, App windows, Damage displayer, Fanatec, Presets per mode), and the
  per-button templates. The ini keys per entry type are given.
- **CSP's custom buttons (Wheel → Patch):** structure only.
- **The Logitech options store:** its implementation was not located. inferred: CM's own storage.
- **The assists ini file name:** `AcPaths.GetAssistsIniFilename()` was not opened. inferred: `cfg\assists.ini`.
