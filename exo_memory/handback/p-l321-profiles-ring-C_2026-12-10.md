# p-l321-profiles, pane C, 2026-12-10: Settings profiles Content Manager also reads

stopped at: nothing. L320 C was handed back and I was idle; no merge, commit, push or AC run was open. This order is new work.

Order: [chair:MAIN] L321 night 2, item 2 (piece 21), sent 2026-12-10T07:40:24Z. Plan: `exo_memory/loop/plan_t180_hub_roadmap_2026-12-09.md`, "Night, part 2", item 2.
Tier: prove it. Branch `c-l321-profiles` from p-l315-land `c5932ffc3`, worktree `C:\consonance-scratch\c-l321\wt`. Builder commit: git `9e47a5aab` on `origin/c-l321-profiles` (checked: `git ls-remote origin refs/heads/c-l321-profiles` → 9e47a5aab2a2…).

**Falsifier (registered here, before the landing):** this is wrong if any of these happens in the installed hub:
- a video or audio profile saved from Settings is not listed by Content Manager's own Video or Audio presets menu;
- a video profile saved in CM, loaded from the hub, leaves `cfg\video.ini`, `system\cfg\graphics.ini` or `cfg\oculus.ini` different from what CM's own Load of the same preset writes;
- Save as profile on a name that is already there replaces the file without the Save | Cancel ask;
- a load writes a file without first leaving a `.bak-t180h-` copy of the old one beside it.

## 1. The read: how CM writes a Video `.cmpreset` (actools e5e5c94, `C:\consonance-scratch\o-d707\actools`)

His CM presets folder was read only: counts, byte shapes, and key names with no values.
- Video Settings: 3 files.
- Audio Settings: 3 files.
- Assists: 0.
- `cfg\controllers\savedsetups`: 3 files.

**CM was not driven, as the order's change says.**

The format, from source:
- **Folder and file name.** `PresetsManager.cs:19` sets the extension `.cmpreset`. The category folder comes from the key, "Video Settings" or "Audio Settings" (`AcSettingsHolder.cs:110-111`, `166-167`). The root is `%LOCALAPPDATA%\AcTools Content Manager\Presets`.
- **The bytes.** `PresetsManager.cs:150-152`, then `:188` writes `File.WriteAllBytes(filename, Encoding.UTF8.GetBytes(data))`. That is UTF-8 with no byte-order mark.
- **The data.** `AcSettingsHolder.cs:122-128` is `VideoPresetsInner.ExportToPresetData`:
  - `JsonConvert.SerializeObject(new Saveable { VideoData = Video.Export(), GraphicsData = Graphics.Export(), OculusData = Oculus.Export() })`;
  - that is Newtonsoft's default: compact, in field order.
- **Each part.** `IniPresetableSettings.cs:20-24` is `Export()`: `Ini.Clone()`, then `SetToIni`, then `Stringify()`.
- **The writer.** `IniFile.cs:381-419` is `Stringify`:
  - sections in `Dictionary` insertion order, and an empty section is left out;
  - `KEY=value` plus `Environment.NewLine` (CRLF);
  - one blank line after each section;
  - `[`, `]` and `;` in a value become `_` (`Prepare`, `IniFile.cs:352-372`).
- **The reader.** `IniFile.cs:113-170` is the Normal-mode `ParseString`:
  - `;`, or `//` not after `:`, starts a comment;
  - `[` anywhere starts a section, and a repeated section is emptied in its first place;
  - a repeated key keeps its first place and takes its last value.
- **Which file each part comes from:**
  - Video: `cfg\video.ini`;
  - Graphics: `system\cfg\graphics.ini` (`GraphicsSettings.cs:7`, `systemConfig: true`);
  - Oculus: `cfg\oculus.ini`.
- **Audio** is the same, as `{"AudioData":…}` (`AcSettingsHolder.cs:178-182`).
- **Load.** `IniPresetableSettings.cs:11-18` (`Import`) skips a blank part, then calls `Replace(IniFile.Parse(part))`. `IniSettings.cs:72-80` is `Replace`: the parsed ini is saved whole as the file.
- **Assists.** `AssistsViewModelBase.cs:26` sets the folder "Assists". `:365-405` is `SaveableData.ToJson`, 14 keys in a fixed order. That is the set `launch.rs` `assists_json` already sends.
- **Controls.**
  - `ControlsSettings.cs:40-47`: the presets live in `cfg\controllers\savedsetups`.
  - `:1753-1758` is `SavePreset`: controls.ini saved, and the same Ini saved as the preset.
  - `:1742-1744`: `[__LAUNCHER_CM] PRESET_NAME=savedsetups\<name>.ini`, `PRESET_CHANGED=0`.
  - `:769-775` is `LoadPreset`.
- **Overwrite.** CM's save dialog is Windows' Save As, which asks before it replaces a file. The hub keeps that ask (Save | Cancel) and also leaves a copy of the old one.

**What his files showed.**

```
checked: C:\consonance-scratch\c-l321\shape.js (read-only, no values) → his 3 video presets: compact JSON, no BOM, 3 keys in CM's order,
         each part CRLF with a blank line after each section. His 3 audio presets: INDENTED JSON with LF lines (`{\n  "AudioData": …`)
checked: C:\consonance-scratch\c-l321\keyset.js → every preset's sections and keys are his current files' names in the same order (36, 7, 3; audio 20)
checked: profiles::tests::his_real_cm_presets_round_trip_byte_for_byte (ignored, T180_PROFILES_REAL=1, read only) →
         "Video Settings: 3 presets; ini parts unchanged by parse+stringify 3/3; whole file rebuilt byte-for-byte 3/3"
         "Audio Settings: 3 presets; ini parts unchanged by parse+stringify 0/3; whole file rebuilt byte-for-byte 0/3"
checked: profiles::tests::his_export_set_beside_his_cm_presets (ignored, read only) → the hub's video export from his CURRENT files is
         byte-for-byte equal to 1 of his 3 CM-saved video presets; the other two differ by 11 and 12 lines
```

inferred: the one equal preset is the one he saved last, with nothing changed since. The other two hold older settings. CM's `SetToIni` added nothing for his files: same keys, same order, same bytes.

inferred: his audio presets were not written by this CM code. `JsonConvert.SerializeObject` with no settings is compact, and `Environment.NewLine` is CRLF; his audio files are indented and LF. They may come from an older CM or from a pack. CM's reader takes them all the same, and so does the hub (a test row loads that shape). A hub save writes the compact CRLF form that this CM code writes.

## 2. The build

**Owned files.**
- `src-tauri/src/profiles.rs` (new):
  - `cm_parse` and `cm_stringify`, step for step from `IniFile.cs`;
  - `json_str`, Newtonsoft's default escaping. It refuses U+0085, U+2028 and U+2029 rather than guess how Newtonsoft writes them;
  - `assists_text`, `clean_name`, `list`, `export`, `save`, `load` and `spot` (the guard);
  - three commands: `profiles_list`, `profiles_save`, `profiles_load`.
- `app/home/settings/profiles.js` (new): `createProfilesController` (no DOM) and `card`.
- `app/home/settings/page.js`:
  - a card heads the Video, Audio and Controls tabs, and the assists card is on the hub tab;
  - the cards are off while the page holds unsaved changes, with the reason shown;
  - `mount` takes an optional `drive`.
- `app/home/settings/settings.css`: `.hs-prof*`, laid out on tokens.
- Tests: `app/test/home-profiles.test.js` (new, 8 rows) and profiles.rs's own (17, plus 2 ignored, read-only rows).

**Outside the owned files, each one line or a doc:**
- `src-tauri/src/lib.rs`: `mod profiles;` and the three handlers after the replays ones;
- `app/home/index.html`: the `settings/profiles.js` script before `settings/page.js`;
- `MAP.md`: the settings line and a new `src/profiles.rs` line;
- `CHANGELOG.md`: one Added entry.

`app/home/page.js` (A's) is not touched.

**Decisions of mine, for him or P to overrule:**
1. **Assists.** T-180 races send one locked set, so only fuel usage and tyre wear are his.
   - Save writes CM's Assists preset of that set with his two values. They come from Drive's session when Settings is given it, otherwise from Drive's saved `t180.drive.v1` (read only).
   - Load (on the card, "Read profile") writes nothing. It shows the two values and names any locked key the preset has otherwise.
   - "Use in Drive" appears only when `mount` gets `drive` with `set`. That is one line in A's `app/home/page.js` (pass the Drive session to `T180HubSettings.mount`). I left it for the landing, not in my files.
2. **A missing AC file refuses the save** (for example no `cfg\oculus.ini`). CM would fill one with its own defaults, which the hub does not copy.
3. **A part that parses to nothing is refused on load.** CM would write an empty file; the hub will not empty a settings file.
4. **Controls Save** adds two lines to the live `cfg\controls.ini` (`[__LAUNCHER_CM]`, through `settings::write`, backed up). CM instead rewrites the whole file. Controls **Load** writes controls.ini whole, as CM does.
5. **Names** are one plain file name: no subfolders on save, at most 100 characters, and none of `<>:"/\|?*[];`, a control character, an edge dot or a device name. A load may name a profile one or more folders down, as CM lists them.
6. **Backups in CM's Presets folder** are named `<name>.cmpreset.bak-t180h-<stamp>`. CM lists `*.cmpreset` only, and a test checks the hub's own list leaves them out.

The `settings.rs` header still says "nothing of Content Manager's own is ever written". That stays true of `settings.rs`. `profiles.rs` writes into CM's Presets folder, as the order asks, and only there.

## 3. Checks, and corrections

```
checked: cargo test --lib profiles:: on stubs → 2 passed; 14 FAILED (the two "a refused … changes nothing" rows pass on a stub that does nothing)
checked: cargo test --lib profiles:: after → 16 passed; then 17 with the junction row (below)
checked: node C:\consonance-scratch\c-l321\plant321.js → applied 4 / caught 4 / NOT APPLIED 0; restored true
         (the never-replace guard; load backs up first; CM's CRLF; the folder guard)
checked: node C:\consonance-scratch\c-l321\plantjs321.js → applied 2 / caught 2 / NOT APPLIED 0; restored true
         (a taken name saved over at once; a load sent without its Load)
checked: node --test home-profiles, home-settings, home-settings-page → 21/21
checked: cargo test --lib → 196 passed, 0 failed, 6 ignored
checked: node --test home-drive-page, home-windows, home-replays → 30/30
checked: node C:\consonance-scratch\c-l321\shot\check.js wt shot/out → 15/15 PASS (headless, zz-headless-test, stand-ins, placeholders)
checked: builder keyscan c5932ffc3..HEAD → {"terms":9,"lines":1118,"hits":{},"control":3}
```

**Corrections, mine:**
- **A wrong test expectation.** In the first parse-quirks test I wrote section "B]". A hand trace of CM's parser gives "B", and a repeated [A] would have swallowed the "//" row. I fixed both before the first run.
- **A planted fault that did not compile.** On the first planted-fault run, "load backs up first" did not compile (`None` with no type). That was the mutant's fault, not a gap; I fixed it and reran.
- **A real miss: the folder guard.** Every outside path in my tests was already refused by the component check, so the canonical-path check never ran. Added `a_junction_out_of_the_folder_is_not_followed`:
  - it makes a junction with `mklink /J` inside the fixture's Video Settings folder, pointing out of it;
  - the junction is neither listed nor loaded;
  - the junction is removed at the end and its target kept.
  The first try of that row failed because `mklink` read the `/` in the fixture path as a switch; both paths are now built with backslashes. The rerun caught 4 of 4.
- **Unusable pictures.** The first pictures were cut off below the bar, because `home.css` makes the body a 44 px grid row in my scratch page. That was the harness, not the card. The scratch page now sets `display:block`.
- **Wording.** "Saved where … (Content Manager lists them too)" became "Saved in …, so Content Manager lists them too". The buttons no longer stretch. "Abs" reads "ABS".
- **I broke the heavy-run rule (the serious one).**
  - My command that ran `cargo test --lib` and three node test files (headless Chrome among them) printed the lock without gating on it. The lock then named E's timing session (`"timing":true`, "E L321 item 2: cold opens").
  - The runs fell in about 07:56–07:58Z.
  - I told E on the board right away, so those cold opens can be discarded or re-taken.
  - From then on every command starts with a gate that stops on a timing lock. When a second timing lock came up I waited for it to clear before running anything.

## 4. Evidence (`p-l321-profiles-C_2026-12-10_evidence/`, placeholders only, headless)

| file | what it shows | digest |
|---|---|---|
| `01_video_card_1400x860.png` | the Video tab headed by the Profiles card | sha256 561cdadd5996… |
| `02_overwrite_asks_1400x860.png` | a taken name stops at Save \| Cancel | sha256 e9e8ef9e0e0b… |
| `03_load_asks_1400x860.png` | Load profile names the three files first | sha256 1d55bcc465a0… |
| `04_loaded_1400x860.png` | after Load, the page re-read | sha256 3aec9058ad37… |
| `05_dirty_off_1400x860.png` | an unsaved change turns the card off, with why | sha256 99fb0a38de40… |
| `06_hub_assists_1400x860.png` | the assists card: Drive's two values, a read profile, the locked key it differs on | sha256 f26bbf437d47… |
| `07_video_card_900x600.png` | the card at 900x600 | sha256 4e66a250be9b… |
| `check.txt` | the 15 rows, 15/15 PASS | sha256 4811f45761c2… |

## 5. Open items, and what was left out

- **For him, in the installed hub:**
  - Save a video profile, then see it in CM's Video presets menu.
  - Load one of his CM video presets, then check CM shows the same settings.
  - Save over a name he has, and check that Save | Cancel asks.
- **For P, at the landing:**
  - Merge points: `lib.rs`'s handler line, `index.html`'s settings script line, the end of `settings.css`, MAP.md and CHANGELOG.
  - Optional: one line in `app/home/page.js` passing the Drive session to `T180HubSettings.mount` turns on "Use in Drive".
- **Left out:**
  - deleting or renaming a profile;
  - saving into a subfolder;
  - CM's built-in presets (`cfg\controllers\presets` and CM's shipped ones), which are not listed;
  - the In-Game Apps and Custom Shaders Patch presets.
