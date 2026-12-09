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

## D707: the read finished on D (pane O, machine D, 2026-12-09, about 10:25 local)

- **Order:** D707 (16:21:37Z), with the addendum (16:22:08Z). Item (3) was dropped because the librarian had already put N1 and F1 to him. Item (4) is settled: N2 is accepted, so B is not blocked on ABS/TC. Items (1) and (2) are done below.
- **Source:** gro-ove/actools cloned fresh on D.
  - checked: `git log -1` → `e5e5c94b8dee7511def0b670bfd5dbb233831c11`.
  - Location: `C:\consonance-scratch\o-d707\actools`.
- **Branch:**
  - checked: `git rev-parse origin/b-l318-launch` → `acec523ece51fbdb86296391c79cc49959c3c3b8` (unmoved).
  - Worktree: `C:\consonance-scratch\o-d707\wt`, detached at acec523ec, with `_probe.patch` applied (`git apply --check` passed; 1 file, +15).
- **No AC, no window on his screen.** D's own CM race.ini was copied read-only into scratch for a key-name check (below). Its values are not printed here.

### Verdict: 0 BLOCKING. B's set holds: 29 of 29, plus the probe

- **The run.**
  - The command: `heavy-run.js --run --priority belownormal --cmd "o-d707 cargo test --lib launch:: (B set + O probe)" -- cargo.exe test --lib launch::`, run with `CARGO_TARGET_DIR=C:\consonance-scratch\o-d707\target`.
  - checked: `run.log` → "test result: ok. 30 passed; 0 failed", "Finished … in 1m 32s". Of the 30, 29 are B's `launch::` tests and 1 is `o_probe_print_for_his_quick_drive`.
- **One correction to my own run:** the first attempt exited 2 ("spawnSync cargo ENOENT", because cargo is not on the Bash PATH on D). It was re-run with cargo's full path. The lock was free both times.

### Item 1 of L's "Next step": the probe against F3

- **The probe's hotlap race.ini (fixture car and track), checked key by key against F3's values, all equal:**
  - AMBIENT 0 and ROAD 36;
  - WIND 0/0/0;
  - PENALTIES 1;
  - BALLAST 0 and RESTRICTOR 0;
  - GHOST RECORDING, PLAYING and LOAD all 1;
  - `3_clear`;
  - **SUN_ANGLE -23.83**, his race.ini's value exactly, at hour 11.510555…
- **The two known differences:**
  - DYNAMIC_TRACK 95/2/132/90, which is F1;
  - SECONDS_ADVANTAGE 0.5. This is expected: the probe's spec passed no `ghostAdvantage`, and his value is 0.501.
  - checked: `C:\consonance-scratch\o-d707\probe\race.ini`.
- **The assists, with his fuel 0.02 and tyre wear 0.**
  - checked: `race.ini.assists` → 14 keys, ABS and TC 0, `"TyreWear":0.0,"FuelConsumption":0.02`.
  - The defaults file `race.ini.assists1` is the same with 1.0 and 1.0.
- **The AI spread, six grids, each recomputed by hand from CM's expression with ties to even (F5):**
  - 7/85-95 → 95 93 92 90 88 87 85;
  - 5/70-100 → 100 92 85 78 70 (22.5 → 22 and 7.5 → 8);
  - 9/85-95 → 95 94 93 91 90 89 87 86 85;
  - 4, 2 and 1 cars also equal.
  - Every grid gives [RACE] AI_LEVEL 100.
  - checked: `race.ini.levels`.
- **Key presence against D's own CM race.ini.**
  - The copy: `probe\cm_race.ini.copy`, sha256 `b8957d75…`, CM-written (`__CM` keys present), TYPE 4.
  - checked: `node probe\keydiff.js race.ini cm_race.ini.copy`:
    - 0 keys in the hub's race.ini and not in CM's.
    - Two CM keys the hub lacks: `CAR_0.NATION_CODE` (CM's DriverName helper adds it at start, see item 4) and `REPLAY.FILENAME`.
    - Skipped from the check: CM's `__` markers and its stale `[REMOTE]` block (names only, 19).
  - D's file is a different session from L's 12-05 copy: 8 of the 31 compared values differ. So it is not his Quick drive state, and F3 (L's copy) stays the reference for values.

### Item 3 (L): B §2's remaining rows against CM source, all hold

- **Ballast and restrictor.**
  - checked: ballast 0-200 and restrictor 0-100 are slider bounds (`QuickDrive_Hotlap.xaml`:43, :48).
  - checked: CM's setters do not clamp (`QuickDriveSingleModeViewModel.cs`:34-53).
  - The hub refuses 201 and 101 (`launch.rs`:235-236).
- **Ghost advantage.**
  - checked: 0-5 is a slider bound (`QuickDrive_Hotlap.xaml`:54); the setter does not clamp (`QuickDrive_Hotlap.xaml.cs`:28-31).
  - The hub refuses outside 0-5.
- **Fuel and tyre wear.**
  - checked: CM's setters clamp fuel to 0-50 and tyre wear to 0-5, and round both to 2 decimals (`AssistsViewModelBase.cs`:311, :330).
  - The hub refuses outside the same ranges.
- **Untimed practice.**
  - checked: Quick drive practice sets no Duration (`QuickDrive_Practice.xaml.cs`:62-65).
  - `Duration` defaults to 0 and is written as DURATION_MINUTES (`Game.Properties.cs`:144, :263).
  - The hub writes 0 (B's test at `launch.rs`:1006).
- **The single-level AI path.**
  - checked: `AiLevelFixed => AiLevel <= AiLevelMin` (`RaceGridViewModel.cs`:1142).
  - When fixed, [RACE] AI_LEVEL = AiLevel (`QuickDrive_Race.xaml.cs`:364) and each car gets 100 (`RaceGridViewModel.cs`:1397; the generator returns null at :1527).
  - B's `ai_levels` does the same: it returns `(strongest, [100; n])` when weakest ≥ strongest.

**New FYI F7: weakest above strongest.**
- CM can't hold that state: its `AiLevelMin` setter raises AiLevel to the weakest (`RaceGridViewModel.cs`:1105-1107), so CM would run fixed at the *weakest* value.
- The hub accepts it and runs fixed at the *strongest*.
- It is reachable only if C's page lets the weakest exceed the strongest. Either refuse it in the hub or let the page push the other value, as CM's UI does. Not blocking.

**New FYI F8: decimals in fuel and tyre wear.**
- CM rounds fuel and tyre wear to 2 decimals when it imports the assists file.
  - checked: `ImportFromPresetData` → the setters (`AssistsViewModelBase.cs`:450-451).
- The hub accepts any decimals and writes them unrounded (`{:?}`). A hub value of 0.025 would therefore show in CM as 0.02 (C#'s `Math.Round` rounds ties to even).
- Harmless if C's page steps by 0.01.

### Item 4 (L): what `race/config` does to the hub's race.ini, read through

- **CM keeps the prepared file as given.**
  - checked: `ProcessRaceConfig` starts with `PreparedConfig = IniFile.Parse(config)` (`ArgumentsHandler.Race.cs`:67-78).
  - checked: `StartProperties.Set` skips `ClearUpIniFile`, `SetDefaultProperties` and every Basic, Mode, Condition and Track writer when PreparedConfig is set (`Game.cs`:350-382).
- **What does write into it is the `RaceIniProperties` helpers GameWrapper adds** (`Game.cs`:384-386; `GameWrapper.cs`:153-250, :439-445):
  - **DriverName** overwrites `CAR_0` DRIVER_NAME, NATIONALITY and NATION_CODE from CM's own player settings (`DriverName.cs`:24-50; added at `GameWrapper.cs`:118). So the hub's `Player` reaches AC only as CM's name.
  - **TrackDetails** adds the `__TRACK_GEOTAG_*` and `__TRACK_TIMEZONE_*` keys. It uses `__CM_DATE`, which the hub doesn't write, so it uses `DateTime.Now` (`TrackDetails.cs`:13-48).
  - **WeatherProceduralHelper** is made with `updateRoadTemperature` false, because ConditionProperties is null under PreparedConfig (`GameWrapper.cs`:182-183). So the hub's ROAD reaches AC as written, with no CM clamp or recompute (`WeatherProceduralHelper.cs`:36-43).
  - The RSR temperature floor also needs ConditionProperties, so it is skipped (`GameWrapper.cs`:135-142).
  - The other helpers read the file or apply settings presets; none rewrites a hub key: CarRaceTextures, CarSpecific*, ModeSpecificPresetsHelper.
- **race.ini restoration is off unless CM is started with its flag** (`Game.cs`:17, :346; `App.xaml.cs`:279), so the hub's race.ini stays in `cfg` after the race.
- **What this settles:**
  - F4: the hub's `SECONDS_ADVANTAGE=0` reaches AC. It stays harmless, since LOAD and PLAYING are 0.
  - N1: the hub's own range check is the only bound on the temperatures AC receives. CM adds none on this path, so 72/120 would reach AC as sent.

### Clean-up

- Left in place, all scratch:
  - `C:\consonance-scratch\o-d707\` (actools, the worktree `wt` with the probe edit, `target`, `probe\`);
  - `probe\cm_race.ini.copy` holds a stale [REMOTE] block, so it stays in scratch.
- To remove the worktree: `git -C C:\Users\nname\Downloads\t180-fresh worktree remove --force C:\consonance-scratch\o-d707\wt`.

## D707 landing: the notes batch, merged and HELD at the key scan (pane O, D)

Ordered 19:18:45Z: land the lighthouse notes batch, merge origin/main, run the checks, push. TIER: prove it.

- Merge: `git fetch origin` brought 3 commits (37f4f0e31, f0f26d085, 61d254f85), all under exo_memory.
  - checked: incoming paths against `git status --short` → 0 dirty files, 0 under dirty directories, 0 paths changed on both sides.
  - Merged as 21d5c9781 (parents e8874d0b0, 37f4f0e31). checked: `git rev-list --left-right --count origin/main...HEAD` → 0 23; dirty count still 61, none touched.
- The work check: `git diff --stat origin/main...HEAD -- . ':!exo_memory' | wc -l` → 0.
- The private-project grep (PRIV_PATTERN's project name) over the 555 added lines → 0; over the 26 range paths → 0.
- The four-name grep over the added lines → **1**: one line of `exo_memory/librarian/2026-12-09.laptop.md` (the 10:09 "D current" entry) names [TH]'s 13 night files.
  - checked: `git log -S night_optimized origin/main..HEAD -- <that file>` → added by 167dd8fb0, the librarian's "current on L's 12-09 handoff".
  - For scale, not as an excuse: `git grep -c` on origin/main finds that name in 317 files under exo_memory already, 7 of them in exo_memory/librarian. This push would still add a new one.
- keyscan.js over the added lines → **{"T1":1}**, joined form {"T1":1}; split per file, the one hit is the same note; every other file reads {}. Range paths → {}.
- The credential scan: not run. It runs inside the push gate at push time, and no push was made.

**HELD, not pushed.** The order's gate is keyscan {} and it reads {"T1":1}, as at D706 §76. The §77 fix (the librarian amending the commit) isn't available here: 167dd8fb0 has 16 of the librarian's commits on top, and rewriting them would need a rebase that the dirty tree refuses.
Two ways forward, for the chair:
- (a) The librarian masks that line in a new commit. The net diff then reads {}, but 167dd8fb0 still carries the name in the pushed history.
- (b) Rewrite the 22 local commits so the name never reaches origin. That needs a clean checkout, not the Desktop one with 61 entries.
The order's NEXT (the librarian, when the batch is on origin) doesn't apply yet, so this rings the chair.

State left: lighthouse main at 21d5c9781 plus this section's commit, 0 behind and 24 ahead of origin, not pushed. Nothing stashed, reset or cleaned.

## D707 landing: ruled (a), re-scanned and pushed (pane O, D)

Chair 19:21:21Z: ruled (a). The librarian masked the line forward in d56ab5931; re-scan the net diff, then push.

- checked: `git rev-list --left-right --count origin/main...HEAD` after fetch → 0 26; `git status --short | wc -l` → 61, none touched.
- Non-exo diff (`git diff --stat origin/main...HEAD -- . ':!exo_memory'`) → empty.
- Over the net diff's 584 added lines:
  - the four-name grep → 0;
  - keyscan.js → {}; joined form → {}; over the 26 range paths → {}.
- The private-project grep over the net diff → **1, and the hit was mine**. My previous section, in 53ce2cbd8, named that grep by the project's own name.
  - Correction: masked forward in this commit, which rewords the line to "the private-project grep (PRIV_PATTERN's project name)". Under (a)'s terms the name stays in 53ce2cbd8's own patch. Origin already carries it in 19 files.
  - Re-scanned after the mask: see the ring and the reply for the counts at this commit.
- History, as ruled under (a): 167dd8fb0's patch still names [TH] in `git log -p`, flagged for his word.
- The credential scan runs in the push gate. Its row in C:\Consonance\data\push-gate.jsonl is quoted in the ring.
- The push sends HEAD, the commit that carries this section. Its sha is in the ring.
