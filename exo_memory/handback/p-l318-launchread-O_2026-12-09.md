# L318: O's non-author read of B's launch piece (PARTIAL: paused on the chair's order)

Pane O, machine L, 2026-12-09, about 07:35 local.

- **Order:** L318 (13:28:33Z). Addendum 1 (13:33:40Z) set the close; addendum 2 (13:34:17Z) paused the read: "Stop the b-l318-launch read where it is".
- **What was read:** t180-track-builder `b-l318-launch`.
  - checked: `git ls-remote origin refs/heads/b-l318-launch` → `acec523ece51fbdb86296391c79cc49959c3c3b8`.
  - checked: `git diff --stat 7d3291585 acec523ec` → `MAP.md` 2 lines, `src-tauri/src/launch.rs` 414 lines (+383 −33).
- **Read against:** B's hand-back `exo_memory/handback/p-l318-launch-B_2026-12-09.md`, the plan `exo_memory/loop/plan_l318_drive_parity_2026-12-09.md` (his answers at :68-85), and my table `exo_memory/research/cm_drive_parity_table_2026-12-09.md`.
- **CM source:** gro-ove/actools at `e5e5c94b`. B's clone was used read-only: `C:\consonance-scratch\b-l317\actools` (gc.auto 0), with `C:\consonance-scratch\a-l312\actools` for the Pages files.
- **No live AC run, and none was asked for.** No window was opened on his desktop.

## Verdict so far: 0 BLOCKING, 2 NIT, 6 FYI

Nothing found blocks the branch. Two items need his word before C's page shows them: N1, the temperature ranges, and F1, the track state.

## Findings

### NIT N1: "extended" does not mean doubled tops. His current setup is air 0-36 and road 0-60 (B §5.2)

- **His CM has "expand bounds" off.**
  - checked: my own decode of a copy of B's copy (sha256 `4707a2fd…`, identical to B's) has no `Settings.DriveSettings.ExpandBounds` key.
  - checked: CM reads that key with default false (`SettingsHolder.Drive.cs`:806-808).
- **CM's sliders never show the doubled tops, even with expand bounds on.**
  - checked: the road slider's Maximum is `CommonAcConsts.RoadTemperatureMaximum` (`QuickDrive.xaml`:701).
  - checked: the air slider's Maximum is `CommonAcConsts.TemperatureMaximum` (`QuickDrive.xaml`:773). These are 60 and 36 (`CommonAcConsts.cs`:36-40).
  - checked: only the setters allow ×2 when expand bounds is on (`QuickDrive.Conditions.cs`:312-313, :375-376).
  - checked: the only CM text that says "expand" is the setting's own label, "Expand bounds" ("Allows to set up to 999 laps and stuff, use on your own risk", `AppStrings.resx`:693-694, :762-763). No "extended" label sits next to road temperature.
- **Reading.** His words were "Even the road temperature extended or whatever like how I have my current setup in content manager".
  - inferred: "extended" names CM's custom road temperature control, the extra slider under air. "How I have my current setup" is custom road on at 36, within 0-60 and 0-36.
  - The plan itself says both things: "its 'expand bounds' ranges", and "The ranges match his current CM setup".
- **Harm: none at today's values.** His values (air 0, road 36) sit inside both readings; the doubled range only lets the hub accept more than his CM would.
- **Fix, if he agrees:** `AIR_MAX` 72 → 36 and `ROAD_MAX` 120 → 60 (launch.rs consts), plus the two range cases in `every_kept_value_out_of_its_range_is_refused`. Otherwise keep 72/120 and tell C the page's sliders should still stop at 36/60, as CM's do. His call.

### NIT N2: §3 says "ABS 1, TC 1". In CM those values mean Factory, not on, so the lock changes only fuel and tyre wear on a T-180

- **CM's enum.** checked: `AssistState { Off = 0, Factory = 1, On = 2 }` (`AcTools/Processes/AssistState.cs`:3-7).
- **What CM writes to AC.** checked: CM writes `ABS = (int)Abs` and `TRACTION_CONTROL = (int)TractionControl` into `cfg\assists.ini` (`Game.Properties.cs`, the AssistsProperties ToIniFile, the 700-742 block).
- **The cars.** checked: all 14 T-180 `electronics.ini` (unpacked at L317, `C:\consonance-scratch\o-l317\cars\`) carry `[ABS] PRESENT=0` and `[TRACTION_CONTROL] PRESENT=0`. Each line's own comment reads "1 if present in car, 0 if not present (ABS always work if ABS assist is activated from realism menu UI)".
- inferred, from that comment: Factory on a car with PRESENT=0 gives no ABS or TC, so he drives T-180s today with none. Only "On" (2) would force them.
- **So what the lock actually changes on a T-180:**
  - ABS and TC: none (Factory → Off, both absent).
  - Auto clutch: none (the car forces it on, AUTOCLUTCH FORCED_ON=1).
  - Auto-blip: none (the car's AUTOBLIP ELECTRONIC=1).
  - The changes he would feel: **fuel 0.02× → his setting (default 1×)**, and **tyre wear 0× → his setting (default 1×)**.
- **This bears on the question the librarian is holding for him ("his ABS/TC today").** Ask it as "Factory", not as "on".

### FYI F1: CM drives his races today at DYNAMIC_TRACK 200/200/132/200. The hub's Green is a change from that, not parity (B §5.6)

- **His CM's last race.ini.** checked: a copy of `OneDrive\Documents\Assetto Corsa\cfg\race.ini` (mtime 2026-12-05 03:52, CM-written: `__CM_FEATURE_SET=2`; mach6 on thunderhead_raceway; hotlap).
  - It carries `SESSION_START=200 RANDOMNESS=200 LAP_GAIN=132 SESSION_TRANSFER=200`.
  - The copy is at `C:\consonance-scratch\o-l318\race.ini.copy`, sha256 `851e6cef…`. It holds a [REMOTE] section with a server address and his GUID, so it stays out of the repo.
- **Where the 200s come from.** checked: `__QuickDrive_Main.TrackPropertiesData` = `{"s":2.0,"t":2.0,"r":2.0,"g":132}`, with the preset filename `…\Presets\Track States\Green.cmpreset`. That file does not exist; the folder is empty. checked: `ls` → total 0.
  - checked: CM's `ToProperties` multiplies by 100 (`TrackStateViewModelBase.cs`, ToProperties, RoundIfNeeded), so 2.0 → 200.
  - inferred: the 2.0s are CM's percent-scale SaveableData defaults (95/90/2) clamped by the 0-2 setters (`TrackStateViewModelBase.cs` SaveableData `s = 95d`, setters `Clamp(0d, 2d)`). That would make it an old-format leftover, as B guessed, but CM still writes it to AC today.
- **B's substitution of CM's built-in Green (95/2/132/90) is the sensible choice.** The values are checked against `Game.Properties.cs`:660-700, and they are also what CM's own reset loads (`QuickDrive.xaml.cs`:879, `LoadBuiltInPreset(... "Green")`).
- **But it is a change to his races, so it is his to hear:** grip start 200 → 95, randomness 200 → 2, transfer 200 → 90.
- A second stored state, `TrackStateVM.sd`, reads Old's values (0.89/0.8/0.03/50). Quick drive does not use it at present.

### FYI F2: §3's account of "what a hub race leaves in his CM" holds, and B's one inference is now checked

- **The path.** checked: `race/config` reads `assistsFile` with `File.ReadAllText` (`ArgumentsHandler.Race.cs`:39-44 GetSettings; :67-79 ProcessRaceConfig).
  - Then `UserPresetsControl.LoadSerializedPreset("qdassists", …)`, or, when no Quick drive control instance exists, `AssistsViewModel.Instance.ImportFromPresetData`. That calls `Saveable.FromSerializedString(data)` with saving on (`SaveHelper.cs`:152-166).
  - Then `GameWrapper.StartAsync` with `AssistsProperties` null, filled by `DefaultAssistsFactory` → `AssistsViewModel.Instance.ToGameProperties()` (`GameWrapper.cs`:255-256; `DefaultAssistsFactory.cs`).
  - So the file does reach AC's assists through CM's in-memory Quick drive assists, before the start.
- **One addition to B's list.** `:142` also sets `__userpresets_c_qdassists` to false (B: "marks the preset unchanged"; this is the key it writes).
- **B's "inferred: picking Pro again brings his values back" is now checked.** His `Presets\Assists\Pro.cmpreset` is a user file (254 B, 2026-03-05). It is not CM's built-in Pro: the built-in `c@AssistsPreset_Pro.cmpreset` has fuel 1.0 and tyre wear 1.0.
  - checked: its content equals today's `qdassists` value exactly (`cmp` → equal).
- **Key order and types in `assists_json` match CM's `ToJson`** (`AssistsViewModelBase.cs`:384-404): Abs and TC as ints (0 = Off), and FuelConsumption as a number, which `JsonBoolToDoubleConverter` takes.

### FYI F3: his race.ini agrees with B's defaults on the conditions

From the race.ini copy (F1), checked:
- AMBIENT 0 and ROAD 36 (B: air 0, custom road 36);
- WIND 0/0/0;
- PENALTIES 1;
- BALLAST 0 and RESTRICTOR 0;
- GHOST RECORDING/PLAYING/LOAD 1;
- `[WEATHER] NAME=3_clear` (B §5.3's default).

Two small differences, from his stored time and ghost values:
- SUN_ANGLE -23.83 against the hub's -24.00. His time is 41438 s = 11:30:38, against the hub's 11.5 h. At B's 16°/h from 13:00, 11.5106 h gives -23.83.
- SECONDS_ADVANTAGE 0.501 against the hub's default 0.5. His stored value is 0.50079…, written `0.###`.

### FYI F4: in races the hub writes `[GHOST_CAR] SECONDS_ADVANTAGE=0`, where CM writes no such key

- checked: CM's `SetGhostCar(file)` passes `advantage = null`, and `IniFileSection.Set(key, double?, format)` returns without writing on null (`IniFileSection.cs`:380-383; `Game.Properties.cs`:157-164, race-mode callers :206, :255, …).
- Harmless: LOAD and PLAYING are 0. It is noted only because the hub's race.ini is no longer key-for-key CM's.

### FYI F5: the AI spread matches CM's code

- checked: `GenerateGameEntries_AiLevels` is `AiLevelMin + ((n<2 ? 1 : 1 - i/(n-1)) * (AiLevel - AiLevelMin)).RoundToInt()` (`RaceGridViewModel.cs`:1526-1531), with `RoundToInt` = `(int)Math.Round(v)` (`MathUtils.cs`:60, ties to even). B's `ai_levels` is the same expression with `round_ties_even`.
- B leaves out CM's shuffle (his `AiLevelArrangeRandom` 0.1) and says so (§5.5).
- checked: the floor is 70 when bounds are off (`RaceGridViewModel.cs`:1070; `SettingsHolder.Drive.cs`:896 `AiLevelMinimum => QuickDriveExpandBounds ? 30 : 70`).

### FYI F6: B's `road_temperature` drops CM's out-of-hours branch, which can't be reached

- checked: CM's `GetRoadTemperature` interpolates only when `seconds` is outside `TimeMinimum`..`TimeMaximum` = 8 h..18 h (`Game.Properties.cs`:517-527; `CommonAcConsts.cs` TimeMinimum/TimeMaximum).
- checked: launch.rs refuses an hour outside 8-18, so the branch is never needed. The curve itself matches term for term (`Game.Properties.cs`:529-531 against launch.rs `road_temperature`).

## His CM's values: B's figures checked against my own decoder (B §4)

- **The decode.** I made a copy of B's copy and decoded it with my own LZF reader (below), not B's `cmvalues.js`.
  - checked: byte 0 = 11, then `version: 2`, 100 keys.
- **Every figure B used matches:**
  - Hotlap: GhostCar true, DoNotRecord false, advantage 0.50079…, Penalties true, ballast 0, restrictor 0.
  - Main: Temperature 0, Time 41438, WeatherId `*15`, wind 0/0/0, `crt` true, `crtv` 36.
  - RaceGrid: OpponentsNumber 7, StartingPosition 7, AiLevel 95, AiLevelMin 85, ArrangeRandom 0.1, aggression 0/0.
  - qdassists: Abs 1, TC 1, AutoBlip false, AutoClutch false, TyreWear 0.0, FuelConsumption 0.02.
  - `__userpresets_p_qdassists` → `…\Assists\Pro.cmpreset`.
  - `ExpandBounds` and `AlwaysRecordGhost` are both absent. The only `DriveSettings` keys are the two player names.
- The reader, which D can re-run on any *copy* of Values.data:

```js
// node vals.js <copy of Values.data> <out.txt>   (byte 0 = 11 → liblzf body; then "key<TAB>value" lines)
const fs=require('fs');const b=fs.readFileSync(process.argv[2]);
function lzf(s){const o=[];let i=0;while(i<s.length){const c=s[i++];if(c<32){for(let k=0;k<=c;k++)o.push(s[i++]);}
 else{let n=c>>5;if(n===7)n+=s[i++];let r=o.length-((c&31)<<8)-s[i++]-1;for(let k=0;k<n+2;k++)o.push(o[r++]);}}return Buffer.from(o);}
fs.writeFileSync(process.argv[3],(b[0]===11?lzf(b.subarray(1)):b).toString('utf8'));
```

## NOT checked (paused here)

1. **The probe test (not run).** It was meant to vary B's checks: build the hub's race.ini for his exact Quick drive values (hotlap, 2 laps, hour 11.5106) and diff it key by key against his CM's race.ini.
   - It was written as an uncommitted test in my scratch worktree `C:\consonance-scratch\o-l318\wt` (detached at acec523ec, `src-tauri/src/launch.rs`, fn `o_probe_print_for_his_quick_drive`). It also prints `assists_json` with fuel 0.02 and tyre wear 0, and `ai_levels` for six grids.
   - It never compiled: it was waiting on the heavy-run lock (E's L318 run held slot 2) when the pause came, and it was ended.
   - F3 does the same comparison by hand from source, for the condition keys only.
   - **What it would take:** one `cargo test --lib o_probe_print` under heavy-run with its own CARGO_TARGET_DIR, about 3-8 min on a warm target.
2. **The 18 refusal cases and B's red/green figures** were not re-run, as the order asked ("vary, don't re-run").
3. **The rest of B §2's rows against CM source were not sampled:** ballast 0-200 and restrictor 0-100 (`QuickDrive_Hotlap.xaml`:43, :48); ghost advantage 0-5 (:54); fuel 0-50 and tyre wear 0-5 (`AssistsViewModelBase.cs`:330, :311); the untimed practice `DURATION_MINUTES=0`; and the single-level AI path (`QuickDrive_Race.xaml.cs`:364, `RaceGridViewModel.cs`:1397).
   - Sampled and holding: the temperatures, the road curve, wind 0-35 at 0.1 (`QuickDrive.xaml`:886; `QuickDrive.Conditions.cs`:573, :588), the ghost keys, the track states, the AI spread and floor, and the assists path.
4. **Whether `race/config`'s PreparedConfig run re-writes our race.ini keys or keeps them.** This matters for F4 and for N1's range. It would need either CM's `GameWrapper`/`Game.StartAsync` PreparedConfig path, read through, or the live run.
5. **Live:** that CM imports `assistsFile=` and that AC then runs with the T-180 set. This is held by the librarian (the order). B §6 proposes the run of record.

## Next step for D (desktop)

- **D has no copy of these.** The scratch folders `C:\consonance-scratch\o-l318\`, `b-l318\` and `b-l317\actools` are on L. The facts D needs are in this file: the figures, the source lines, and the reader above.
- **To finish the read on D:**
  1. Clone gro-ove/actools and check out `e5e5c94`. Read items 3 and 4 above at the lines named.
  2. Fetch `b-l318-launch` (still `acec523ec` unless B moved it), then run B's `launch::` set once and the probe from item 1. Paste the test from this file's description: a `spec_with({session: hotlap, aiCount: 0, laps: 2, hour: 11.5106})` → `race_ini`, diffed against the keys listed in F3.
  3. Take N1 and F1 to him in one question: "temperature tops 36/60 as your CM, or 72/120?" and "Track state: CM's Green (95/2/90), or what your CM sends today (200/200/200)?"
  4. Give N2 to the librarian's held ABS/TC question: his CM runs T-180s with Factory ABS/TC, which is none on these cars. The lock's felt change is fuel and tyre wear only.
- **Clean-up on L (not done, harmless):**
  - the worktree `C:\consonance-scratch\o-l318\wt`, which holds the probe edit (`git worktree remove --force` from the t180 checkout);
  - the copies in `C:\consonance-scratch\o-l318\`.

## Corrections

- My first ruling on the Pro preset was going to be "built-in, values lost". A look at his Presets folder showed a user `Pro.cmpreset` equal to qdassists, so B's inference holds (F2).
- The "Green.cmpreset" his CM names is not a file on L. CM resolves the name, but the folder is empty, so CM's Green values come from source only (`Game.Properties.cs`), as at L317.

## Map line

Appended to `exo_memory/map/O.md` in this commit.
