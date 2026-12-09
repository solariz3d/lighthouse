# Content Manager's UI structure, read from its source: a map for the T-180 launcher (L312, pane A, on L, 2026-12-09)

LAP: L312, Launcher R1, research and mockup only. Order: chair 07:33:28Z. Brief `exo_memory/briefs/t180_home_launcher.md` :24-28
(his 01:31). Plan `exo_memory/loop/plan_t180_launcher_2026-12-05.md` §3.1 (CM's launch routes, not redone here).

## Source and method (checked)

- **Repository:** gro-ove/actools, licence MS-PL. A shallow sparse clone at `C:\consonance-scratch\a-l312\actools`, HEAD `e5e5c94`
  (2026-06-17). Every `file:line` below is at that commit. **Structure only: no code, XAML or art was copied into any repository.**
  The labels quoted are CM's English UI strings, given so the mock can match the words.
- **Labels:** the XAML names them as `{x:Static g:AppStrings.X}`. They are resolved from `AcManager/AppStrings.resx`,
  `AcManager.Tools/ToolsStrings.resx` and `AcManager.Controls/ControlsStrings.resx` at the same commit.
- **Controls:** listed by `C:\consonance-scratch\a-l312\controls.js`, which reads each page and prints its controls in source order
  with the binding each sets. XAML comments are blanked first, so a control CM has commented out is not listed.
  - Outputs: `qd.out` (the Quick Drive page) and `modes.out` (the nine mode pages), in the same folder.
  - Correction to myself: the first pass listed a commented-out checkbox (`QuickDrive_Trackday.xaml:114-118`, "Fixed opponents strength").
    Fixed before anything was written here.
- **Nothing was run.** CM was not started; this is the source, not a screenshot. Where the source alone cannot say how a thing
  looks, the row says so.

## 1. The main window: its groups and links, in order

### How CM's window is built

- **Two rows of navigation.** `AcManager/Pages/Windows/MainWindow.xaml`:
  - the top row is `ModernWindow.TitleLinks` (:723-934): one upper-case word per group (DRIVE, LAP TIMES, …), each with a
    right-click menu of its pages;
  - the second row is `ModernWindow.MenuLinkGroups` (:541-721): the pages of the selected group, tied to it by `GroupKey`.
- **The landing page is Quick Drive:** `DefaultContentSource="/Pages/Drive/QuickDrive.xaml"` (:8).
- **Hotkeys:** F1 Drive, F2 Lap times, F3 Results, F4 Media; Ctrl+F1 the Cars list, Ctrl+F2 server presets (`MainWindow.xaml.cs`:140-149).
- **Groups the user can hide:** every group but Drive can be hidden in CM's settings (`MainWindow.xaml.cs`:69-80,
  `GetTitleLinksEntries`). Drive's line there is commented out, so Drive is always shown. Off by default: Server (`false`, :80), the original-launcher
  link (:83) and the FPS readout (:84). Server's title link is also `IsEnabled="False"` (:860).
- **A "filterable" group** (`LinkGroupFilterable`) carries a search box. Typing a filter in it adds a pinned link for that filter
  (`FilterHint`). The fixed links listed under such a group are its preset filters.

### The groups, in title order

| # | Title (top row) | GroupKey, title link | Second-row links, in order (`MenuLinkGroups`) |
|---|---|---|---|
| 1 | **DRIVE** | `drive`, :724 → QuickDrive.xaml | **Single** (:545): Quick (`Drive/QuickDrive.xaml`, :547) · Career (`KunosCareer.xaml`, :548) · Championships (`UserChampionships.xaml`, :549). **Challenges**, filterable (:552, `SpecialEvents.xaml`): Hotlaps · Races · Drift · Drag · Time Attack · Rarest to be won · Not passed yet · Something to improve (:555-564). **Live** (:568): Grid Finder · RSR · SRS · World Sim Series · Configure (:570-575). **Online**, filterable (:587, `Online.xaml`): Kunos (:590) |
| 2 | **LAP TIMES** | `lapTimes`, :748 → LapTimes_Recent | Recent (:595) · Table (:597) · Sources (:601), each filterable |
| 3 | **RESULTS** | `stats`, :764 → PlayerStats | Results (`RaceResults.xaml`, :605) · **Stats**, filterable (:606): Kunos cars only · Kunos cars & tracks only · Mods only (:608-612) · Most used (:615) · Top Speed (:616) |
| 4 | **MEDIA** | `media`, :779 → **ReplaysListPage** | Screenshots (`Lists/ScreenshotsListPage.xaml`, :619) · Replays (`Lists/ReplaysListPage.xaml`, :621). The title link opens Replays, though Screenshots is listed first |
| 5 | **CONTENT** | `content`, :823 → CarsListPage | Cars (:654; the label's "C" is Cyrillic "С" in AppStrings.resx, `Main_Cars`) · Tracks (:656) · **Miscellaneous** (:658): Python Apps · Lua Apps · Driver models · Fonts · PP filters · Showrooms · User championships (disabled, :666) · Weather (:660-667) · Mods (:671) · **Tools** (:672): Collector tools · Creator tools · **Get new mods** (:683): Manage Sources |
| 6 | **DOWNLOADS** | `downloads`, :859 | Downloads & Installations (:690-693). Shown when the "Get new mods" browser is moved here (`MainWindow.xaml.cs`:398, `BrowserLinkGroup.GroupKey`) |
| 7 | **SERVER** | `server`, :860, disabled | Presets (:697) · Banned drivers (:699) |
| 8 | **SETTINGS** | `settings`, :861 → SettingsPage | Settings, filterable search (:702): Content Manager · Assetto Corsa · Custom Shaders Patch (:704-706) |
| 9 | **ABOUT** | `about`, :876 | About · Release notes · Important tips · Everything about filtering (:711-716) |
| – | right side of the title row | :893-933 | "original launcher" (link to AC's own launcher, :893) · the licence-key link (:894) · the last session's average FPS (`settings/video`, :895-933) |

- **Commented out in the source** (so not in CM as built): a Workshop group (:625-651, :793-822), a CSP-modes link (:567), RaceU
  (:571, :582-586), the lap-times grid (:599-600), Shaders Patch under Content (:670).

### What it means for the launcher (opinion, for C's mock)

- **CM's structure fits.** A top row of a few words with a second row of pages under each is already the shape his 01:31 asks for
  ("its own tabs"). The launcher's top row would be CM's own groups, trimmed, plus his new tabs:
  - DRIVE (Quick Drive as the landing page);
  - RESULTS;
  - MEDIA;
  - CONTENT;
  - **TRACK BUILDER**, then later **SKINS** and **TEXTURES**;
  - SETTINGS (links out to CM's own settings).
- **What does not fit, and should be a link to CM:**
  - Live (third-party race services);
  - Online's server browser;
  - Server presets;
  - Downloads;
  - Lap-times Sources.
  - These are CM's own services, which the brief leaves with CM ("CM does settings, content install, CSP and the online lobby").
  - inferred: a launcher that rebuilds them takes on CM's job.

## 2. Quick Drive: every control in order

### The page around the modes (`AcManager/Pages/Drive/QuickDrive.xaml`, 1,043 lines)

**Layout** (:264-276): four rows, from top to bottom.
1. **Top row** (:272): car cell · track cell · a 3×2 grid of conditions.
2. A drag splitter (:895-896).
3. **Middle row** (:899): a 180 px left panel, then the mode tabs.
4. **Bottom row** (:1003): presets, Share, Fix car and Go.

**Top row, column 0: the car cell** (:279-383, 160 px wide)

| :line | control | sets |
|---|---|---|
| :323-331 | card, 120 px high: the selected skin's preview image, with the car's name at the bottom | shows `SelectedCar`; drag-and-drop accepts a car |
| :336-347 | hover overlay (when "fast access buttons" is on): **Change car** (the big round button, :336), **Open in showroom** (:339), **Manage setups** (:343), **Manage car** (:347) | opens the car picker; showroom; setups; the car's content page |
| :380 | ⋯ menu button, bottom right | the car's context menu |
| :282 | small combo, 44 px: **tunable version** (the car's upgrades, with an upgrade icon) | `SelectedCar` from `TunableVersions` |
| :311 | combo: **skin**, each row with its livery swatch | `SelectedCar.SelectedSkin` |

**Top row, column 1: the track cell** (:385-565, 160 px, with a splitter so the two cells can be widened)

| :line | control | sets |
|---|---|---|
| :509-520 | card: the track's preview image with its outline drawn over it and the name at the bottom | shows `SelectedTrack` |
| :525, :528 | hover overlay: **Change track**, **Manage track** | the track picker; the track's content page |
| :562 | ⋯ menu button | the track's context menu |
| :391 | small combo: **layout**, each row with its outline | `SelectedTrack` from `MultiLayouts` (shown only for a track with layouts, :390) |
| :410 | combo: **track skins**, a checkbox per skin (:459), many can be on | each skin's `IsActive` |

**Top row, column 2: conditions, a 3×2 grid** (:567-893, columns at least 124 px each)

| cell | :line | control | sets |
|---|---|---|---|
| row 0, col 0: **Time** | :619, :636 | "Time" value and a slider, ticks each hour | `Time`, through `TimeSliderMapper` |
| | :581-604 (⋯ popup) | Random time · Time multiplier (log slider, 0-60×) · Specific date with a date picker | `RandomTime`, `TimeMultiplier`, `UseSpecificDate`, `SpecificDateValue` |
| row 1, col 0 | :644, :647 | **Real conditions** · **Ideal conditions** checkboxes; ⋯ menu :642 | `RealConditions`, `IdealConditions` |
| row 0, col 1: **Weather** | :669-672 | "Weather:" and a weather combo (allows random, and weather by type) | `SelectedWeather` |
| row 1, col 1: **Temperature** | :737, :773 | "Temperature" value and slider; road temperature in the tooltip | `Temperature` |
| | :685-703 (⋯ popup) | Random temperature · Custom road temperature with its slider · "Recommended:" | `RandomTemperature`, `CustomRoadTemperature`, `CustomRoadTemperatureValue` |
| row 0, col 2: **Track state** | :791-793 | "Track:" and a preset picker (grip and so on); ⋯ popup with the track-state editor (:785-787) | `TrackState` |
| row 1, col 2: **Wind** | :858-886, :818 | "Wind" min-max range slider (0-35) and a round dial for direction (0-360°) | `WindSpeedMin`, `WindSpeedMax`, `WindDirection` |
| | :805-815 (right-click) | m/s · relative range · degrees · random speed · random direction | display units; `RandomWindSpeed`, `RandomWindDirection` |

**Middle row, left panel** (:905-984, 180 px)

| :line | control |
|---|---|
| :906 | best laps for this car on this track |
| :907-908 | "Best lap on this track:" (any car) |
| :913, :919 | "Driven in car:" and "Driven on track:" distances |
| :922 | assists preset picker; ⋯ popup (:927-934) with "Load assists with Quick Drive presets (global)" and the full assists editor |
| :939 | Tyre blankets |
| :944, :948 | Car-specific controls, with a controls-preset picker when on (:185) |
| :949 | Fanatec per-car panel (only when Fanatec override is enabled; :202-212) |
| :962 | Use unpacked data if exists (only when CM allows it) |
| :977 | Use extended physics (only with the CSP feature) |

**Middle row, the mode tabs** (:986-1001)
- Three tabs are always shown: **Practice · Hotlap · Race** (:996-998).
- The other modes sit in a drop-down at the end of the tab strip (:73, `AllModesList`, built in `QuickDrive.xaml.cs`:365-370):
  **Track Day · Weekend · Drift · Drag Race · Time Attack**, then CSP's "Custom modes" if any are installed (:372-383).
- A mode from the drop-down can be pinned as a tab (:66, `PinnedSaveKey=".qs.pinned"`).
- The tab strip also carries a tooltip: "Additional racing modes have been moved here. Please pin the ones you’re using often." (:127).

**Bottom row** (:1003-1041, right-aligned)

| :line | control |
|---|---|
| :1004 | Quick Drive preset picker (save, load), min 300 px |
| :1005 | **Share link** (Ctrl+Page Up) |
| :1008 | **Fix car** (red; shown only when the car has repair suggestions) |
| :1016 | **Go!** (Ctrl+G; tooltip "Start race (Ctrl+G)") |

- **A simple version of the page also exists** (:218-260): three cards side by side, car · track · Go. The source does not say when CM
  shows it (it is a resource, `SimpleVersion`); inferred: a compact layout. Not read further.

**What a saved preset holds** (`QuickDrive.xaml.cs`:251-323, `SaveableData`): `Mode`, `ModeData` (the mode page's own settings,
serialised), `CarId`, `TrackId`, `WeatherId`, `RealConditions`, `Temperature`, `Time`, `TimeMultiplier`, the specific date, track
properties, assists, `IdealConditions`, wind speed min-max and direction, random wind speed and direction, the real-conditions options,
`RandomTemperature`, `RandomTime`, `CustomRoadTemperature` and its value.
- This answers part of plan §3.1's "not confirmed: the fields inside `ModeData`": `ModeData` is the mode page's own serialised
  view-model (`ModeData = SelectedModeViewModel?.ToSerializedString()`, :750). Its fields per mode are not read here.

### Each mode page (`AcManager/Pages/Drive/QuickDrive_<mode>.xaml`), controls in order

| Mode (tab label) | file, lines | controls in order: label → what it sets |
|---|---|---|
| **Practice** | `QuickDrive_Practice.xaml`, 44 | Penalties (:23) → `Penalties` · "Start from:" (:29-30) → `SelectedStartType` (from `Game.StartType`; its values not read) · Ballast 0-200 kg (:34-35) → `PlayerBallast` · Restrictor 0-100% (:39-40) → `PlayerRestrictor` |
| **Hotlap** | `QuickDrive_Hotlap.xaml`, 57 | Penalties (:24) · Ghost car (:30) → `GhostCar` · Do not record ghost car (:36) → `DoNotRecordGhostCar` · Ballast (:42-43) · Restrictor (:47-48) · Ghost car advantage 0-5 s (:52-54) → `GhostCarAdvantage` |
| **Race** | `QuickDrive_Race.xaml`, 183. Two columns, 2:1 (:20-22); the right one is the grid | Race duration, laps on a log slider 1-40-120 (:37-47) → `LapsNumber` · **Opponents strength**, a min-max range slider (:51, label :88) → `AiLevelMin`, `AiLevel`; ⋯ popup (:59-84): AI arrange order · Arrange AI strength based on P/W ratio · Randomization · Show AI level in driver's name · Show relative range · **Opponents aggression**, a range slider (:93, label :124) → `AiAggressionMin`, `AiAggression`, with the same ⋯ popup (:99-119) · Penalties (:130) · "Penalty for jump start" (:136-137) → `JumpStartPenalty` · "Grid type:" (:142-143) → `RaceGridViewModel.Mode` · opponents count (:151-153) → `OpponentsNumberLimited`, tooltip "Limited by number of pits available" · Starting position (:167-177) → `StartingPositionLimited` · **the grid column** (:181, `RaceGridEditorColumn`) |
| **Track Day** | `QuickDrive_Trackday.xaml`, 154 | Opponents strength (:37, :74) and Opponents aggression (:79, :110), each with its ⋯ popup · Penalties (:122) · "Grid type:" (:128-129) · opponents count (:137-140) · Speed limit for opponents, 0-200 km/h, 0 is off (:145-148) → `SpeedLimit` · grid column (:152). No laps, no starting position |
| **Weekend** | `QuickDrive_Weekend.xaml`, 174 | Race duration (:38-41) · Opponents strength (:53, :90) · Opponents aggression (:95, :126) · Penalties (:131) · "Grid type:" (:137-138) · opponents count (:146-148) · "Penalty for jump start" (:152-153) · **Practice**, 0-90 min (:159-162; inferred from its `IntegerOrZeroLabel` mode: 0 shows as a label, likely off) → `PracticeDuration` · **Qualification**, 5-90 min (:166-168) → `QualificationDuration` · grid column (:172) |
| **Drift** | `QuickDrive_Drift.xaml`, 43 | Penalties (:22) · "Start from:" (:28-29) · Ballast (:33-34) · Restrictor (:38-39) |
| **Drag Race** | `QuickDrive_Drag.xaml`, 51 | Total rounds 1-20 (:25-27) → `MatchesCount` · "Grid type:" (:31-32) · Penalties (:37) · one AI-level slider (:44) → `AiLevel` · grid column (:49) |
| **Time Attack** | `QuickDrive_TimeAttack.xaml`, 39 | Penalties (:23) · Ballast (:29-30) · Restrictor (:34-35) |
| **Custom (CSP modes)** | `QuickDrive_Custom.xaml`, 315 | The mode's own settings, drawn from its definition: checkbox, slider, text, combo, file picker (:34-113) · then the Race set: Race duration (:158), Penalties (:172), Opponents strength (:179, :216), Opponents aggression (:222, :253), jump-start penalty (:260-261), grid type (:267-268), opponents count (:278-280), Starting position (:295-305), grid column (:312) |

**The grid ("Grid type:" and the grid column)** (`AcManager.Controls/ViewModels/RaceGridViewModel.cs`:396-400, `RaceGridMode.cs`:20-28)
- The grid-type choices, in order:
  - **Same car**;
  - **Random ▸**: Same group · Filtered by… · Manual, plus any saved grid types (:686-691);
  - **Custom**;
  - Presets.
- The grid column (`AcManager/UserControls/RaceGridEditorColumn.xaml`, 294 lines):
  - a candidates list with a "Filter:" box (:162, :176);
  - a per-candidate priority box, "Random chance multiplier" (:213);
  - an add-opponent popup with a car picker (:136-149);
  - a ⋯ popup (:79-104): Arrange way · Car variety limit 0-25 · Pick skins sequentially · Avoid cars without skin numbers · Use skins'
    names if available.

**For the launcher (opinion):**
- His 01:31 asks for "the play menu exactly how it is within content manager". That is this page: car card, track card and the
  conditions grid on top; then the left panel, the mode tabs and Go.
- Every field above is something CM itself turns into a race. The launcher's Go would write the same race.ini (plan §3.1,
  `race/config`).
- inferred: the AI-strength and AI-count rows are where the T-180 AI driver ("Race the AI") would sit, as a grid type beside Same car,
  once that work is unparked.

## 3. How Media and Content list their items

### Most lists share one page: a list on the left, the selected item on the right

- **Used by** Replays, Cars and Tracks, and every Content list (Python Apps, Fonts, Weather and so on). Screenshots is the exception
  (below).
  - Each page is a one-line `<c:AcListPage ItemsSource="{Binding MainList}" …/>`: `AcManager/Pages/Lists/ReplaysListPage.xaml`:1-5,
    `TracksListPage.xaml`:1-4.
  - Their look is the shared template `AcManager.Controls/Themes/AcListPage.xaml`.
- **Three columns** (`AcListPage.xaml`:124-129):
  - the list, 50-400 px wide;
  - a 9 px splitter whose position is saved (:275);
  - the selected item's page in a frame (:276). The frame's page is chosen by the object's type (`AcListPage.cs`:59,
    `AcObjectsUriManager.GetUri`): a car opens `Pages/Selected/SelectedCarPage.xaml`, and so on.
- **The list** (:144-148):
  - one row per item: its name, with small icons on the right for favourite, rating and notes, and a dot for new items
    (`AcManager.Controls/Assets/AcItemWrapperSpecific.xaml`:54-100). A disabled item shows greyed;
  - no columns, no thumbnails;
  - it can be grouped: Replays groups by category, with "Autosave" for auto-saved replays (`ReplaysListPage.xaml.cs`:38-50);
  - the filter is the search box of the second-row group (§1, "filterable").
- **Under the list, a 33 px status bar** (:200-210):
  - the count (`Status`);
  - right to left: a ⋯ menu, **+** (create new; only where the type allows it), **Save all** (Ctrl+Shift+S), **Scroll to selected**.
- **Selecting many:** with more than one row selected, an accent-coloured panel slides up over the list's foot (:212-271; it slides in over 0.22 s, :313). It holds a
  batch-action picker, the action's description, **Run** and **Close**; an action with settings shows them over the frame (:284-292).
  - Every list's batch actions (`AcManager.Tools/Helpers/CommonBatchActions.cs`:24-40): Add to favourites · Remove from favourites
    · Set rating.
  - Content objects add Remove (to the Recycle Bin) · Enable · Disable · Compress; JSON-described content adds Add tag and Replace
    names.
  - Cars add their own (`CarsListPage.xaml.cs`:99-109): fix brand, fix class, recalculate curves and weight, tags, P/W ratio, specs
    format, brand badge, logo, pack. Each has a settings template in `CarsListPage.xaml`:9-158.
  - Replays add Remove and, with autosave on, "Keep replay" (`ReplaysListPage.xaml.cs`:57-80).
- **Double-click on a row:**
  - a track opens Quick Drive with that track (`TracksListPage.xaml.cs`:73-77);
  - a replay plays it in AC (`ReplaysListPage.xaml.cs`:83-92).
- **An empty list** shows "Nothing to display" and, where allowed, "Create new" (`AcListPage.xaml`:356-366).

### Media: Screenshots, a tile grid of its own

- **Not the shared list page.** `AcManager/Pages/Lists/ScreenshotsListPage.xaml`, 34 lines: a ListBox (:7) on a virtualising tile
  panel, tiles 196×112 (:11-12).
- **Each tile** is 192×108 (:17): the image (:26), with its file name on a dark strip along the bottom (:27-28). The tooltip gives
  Name, Date and Size (:21-23).
- **Click:** opens a full-window image viewer that steps through all the screenshots, up to 3840 px wide
  (`ScreenshotsListPage.xaml.cs`:160-170).
- **Right-click:** Open in system · Show in folder · Remove to the Recycle Bin (:172-179).
- **No** selection panel, batch actions, filter or grouping here.

### Media: a replay's page (`AcManager/Pages/Selected/SelectedReplayPage.xaml`)

- **Toolbar** (:16-60): Folder · Reload · **Drive** (with a menu; Quick Drive with the replay's car and track, :23-40) · Upload & share
  (:41-50) · **Play** (:52) · Rename (:56) · Delete (:58).
- **Body:**
  - category, with Clear and Change (:67-68);
  - rating (:74);
  - the car cell: its skin's preview and brand badge (:89-100);
  - the track cell: preview with outline (:108-115);
  - Date and Size (:123-141);
  - "Keep replay" for an auto-saved one (:245).

### Content: a car's and a track's page

- **Car** (`AcManager/Pages/Selected/SelectedCarPage.xaml`):
  - **Toolbar** (:22-97): Folder · Reload · Showroom (menu, :29) · CM Showroom (:41) · **Drive** (menu, :43) · Analyze · Skins ·
    Setups · Disable or Enable · Save · Delete · Find information · Update previews (:74) · Pack data · Unpack data · Replace sound.
  - **Body:**
    - the selected skin's preview, with the upgrade icon at the top right (:112-115);
    - a strip of 32 px livery swatches, one per skin (:121-133);
    - Brand · Country · Class · Year · Parent · version · Specs (:182-272).
- **Track** (`AcManager/Pages/Selected/SelectedTrackPage.xaml`):
  - **Toolbar** (:27-77): Folder · Reload · **Drive** (menu, :34) · "Apply AI lane" (shown when new AI-lane candidates are found,
    :40) · Skins · Disable or Enable · Save · Delete · Find information · Copy values (disabled) · Update preview · Update outline ·
    Update map (:63-73).
  - **Body:**
    - a row of layout outlines, 80×60 each, for a track with layouts (:91-103);
    - the preview, 355×200, with the outline over it (:124-126);
    - two property columns: Country, City, geo tags, version (:139-194), and more at :200;
    - Notes (:284);
    - best laps on this layout (:320);
    - a column of track skins, each with a preview and its description (:323-345).
- **Not read:** the rest of the Content pages (Python Apps, Fonts, Weather and so on). By §1 they are the same `AcListPage` shape
  (`Lists/*ListPage.xaml`).
  - inferred: a list and a selected page like the two above.

### For the launcher (opinion)

- **Content and Replays:** the list + splitter + item page is CM's one pattern for everything it owns. The launcher's Content tab can
  take it as it is: Cars, Tracks, and the T-180 tracks the builder exported.
  - The track page's toolbar is where the builder would sit: "Open in Track Builder" beside Drive.
- **Screenshots:** a tile grid with a viewer, not a list. It is the simpler of the two and needs no item page.
- **Two of CM's habits the mock can keep cheaply:**
  - double-click a track or car to go to Quick Drive with it;
  - a Drive button on every item page.
