# Content Manager's settings, the rest: CM's own tab, the CSP tab, and the AC pages A's map left (L317, pane E, on L, 2026-12-09)

LAP: L317, the full Drive and Settings map, phase 1 (maps only, read only). Order: chair 12:50:56Z. TIER: just do it (a source map).
His words: "also for the settings we copy everything and then add our own section for the hub settings in the global content manager
settings within the wrapper" (06:49, brief `exo_memory/briefs/t180_home_launcher.md` :164, :173). CSP stays out for now (his 01:44,
brief :44).
Prior art: A's L314 map, `exo_memory/research/cm_acsettings_map_2026-12-09.md`, the Assetto Corsa tab's first seven pages in 381 rows.
This map covers what its "Not mapped" section (:318-325) left, and CM's own tab and the CSP tab. A maps the Quick drive modes and B the
rest of the drive screen (L317); **CM's "Drive" settings page below is a settings page, not the drive screen.**

## Source and method (checked)

- **Repository:** gro-ove/actools (MS-PL) at **`e5e5c94`** (2026-06-17), the commit A's L312 and L314 maps use. It is my own sparse,
  blob-less clone at `C:\consonance-scratch\e-l317\actools`, fetched by that full sha (`git fetch --depth 1 --filter=blob:none origin
  e5e5c94b8dee7511def0b670bfd5dbb233831c11`). A's clone was not touched. Files outside the sparse set were read with `git show HEAD:<path>`
  into `C:\consonance-scratch\e-l317\src\`.
- **Structure only. No code was copied into any repository.** The map quotes CM's English labels, ini section and key names, CM's storage
  key names, and `file:line` pointers.
- **Three scripts**, all in `C:\consonance-scratch\e-l317\`, reading only:
  - `inimap.js`: A's L314 script copied unchanged except for where it reads the string tables. Run over the 30 AC settings classes
    (`AcManager.Tools/Helpers/AcSettings/*.cs`) → `inimap.json`; the same 30 classes as A's run.
  - `cmfields.js`: for each page, every control bound to a setting (`IsChecked`, `SelectedItem`, `Value`, `Text`, …), its label, and
    the property behind it:
    - a page view-model root (`public SettingsHolder.DriveSettings Drive => SettingsHolder.Drive;`), or a static source
      (`Source={x:Static t:AcSettingsHolder.Gameplay}`), or a manager (`AppAppearanceManager.Instance`);
    - for CM's classes, the property's `ValuesStorage` key, or the `Stored.Get("…")` field just above it;
    - for AC's classes, the ini section and key from `inimap.json`.
    - Output: `cmfields.json`, **384 bound controls**.
  - `md.js`: the tables below, from `cmfields.json`.
- **Counts** (`node md.js`, `counts.json`):
  - 384 bound controls, 270 resolved by the scripts: **239 CM-OWN, 28 SAFE, 2 CM-OWN inside an AC file, 1 that writes nothing**;
  - the other 114 are list-item templates and display text (a name, a description, a version, an error line: not settings), and the
    real settings the scripts could not follow, which are **checked by hand** under each page ("By hand").
- **How to read a row:**
  - `:line` is the line in that page's XAML;
  - **writes** is the store and key:
    - `Values.data` `<key>` is CM's own key–value store (below);
    - `cfg\x.ini` is AC's file under `Documents\Assetto Corsa\cfg`;
    - `system\cfg\x.ini` is AC's file under the AC install folder;
  - **source** is the line of the key in the class (for `Values.data`) or of its ini read (for an ini; the write is in the same class's
    `SetToIni`, by the same key);
  - **¹** means the label is the nearest one before the control in its row, not the control's own;
  - **heading** is the page's section heading, or CM's search category for that block.
- **CM was not run, and no file on L was read.** This is CM's source, not saved data.

## The marks

- **SAFE**: AC's own ini file, which both apps read and write. The hub may write the same key the same way.
  - `system\cfg\*.ini` (`assetto_corsa.ini`, `damage_displayer.ini`, `fanatec.ini`) is in the **AC install folder**
    (`AcSettingsHolder` classes with `systemConfig: true`). It needs write access there, and a Steam file check may put it back.
  - The Python apps' own settings files are marked SAFE too: they are the app's ini, read by the app in the game and by CM.
- **CM-OWN**: CM's own state.
  - Almost all of it is `Values.data`: CM's key–value store (`ValuesStorage.Initialize(FilesStorage.Instance.GetFilename("Values.data"), …)`,
    `App.xaml.cs`:119), in `%LOCALAPPDATA%\AcTools Content Manager\` unless CM runs with a storage-location flag or from an exe named
    "…local…" (`EntryPoint.cs`:83-90).
  - `Stored.Get` fields are the same store (`StoredValue.cs`:49, :53).
  - It is binary and private to CM, so **the hub should link to CM's page, or leave it, not write it.**
  - Two rows are CM's own keys written into AC's `fanatec.ini`, in its `[__CM_SETTINGS]` section (`FanatecSettings.cs`:54-55, :64-65).
- **CSP**: CSP's own files (the Custom Shaders Patch tab). Out for now, by his 01:44.

## The Settings menu (`AcManager/Pages/Windows/MainWindow.xaml`:702-706)

1. **Content Manager** → `Pages/Settings/SettingsPage.xaml`
2. **Assetto Corsa** → `Pages/AcSettings/AcSettingsPage.xaml` (A's L314 map has pages 1-6 and Chase camera)
3. **Custom Shaders Patch** → `Pages/Settings/SettingsShadersPatch.xaml`

### Content Manager, its pages in order (`SettingsPage.xaml`:8-23)

General · Appearance · Content · Custom Showroom · Drive · Generic mods (enabled only in CM's own build, `:13`
`IsEnabled="{x:Static in:InternalUtils.IsAllRight}"`) · Integrated · Lap times · Language · Online · Plugins · Quick switches ·
Replays · Sharing · Web. ("Live" is commented out at `:16`. `SettingsDev`, `SettingsDebug` and `SettingsLive` exist in the folder but
are not in this menu.)

### Assetto Corsa, the pages this map adds (`AcSettingsPage.xaml`:14-20)

Python Apps (`AcSettingsPython.xaml`) · Python App Settings (`Pages/Settings/PythonAppsSettings.xaml`) · App windows
(`AcSettingsPython_detailed.xaml`) · Damage displayer · Fanatec (`IsNew`) · Presets per mode.

## The field tables, page by page

Generated by `cmfields.js` + `md.js` at `e5e5c94`. Each page's hand-checked rows follow in "By hand" below.

#### Content Manager ▸ General (`SettingsGeneral.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :36 | General | Launch Steam automatically when Content Manager starts | `Common.LaunchSteamAtStart` | `Values.data` `Settings.CommonSettings.LaunchSteamAtStart` | CM-OWN | `SettingsHolder.Common.cs`:155 |
| :41 | General | Reduce priority when Content Manager is in background | `Common.LowerPriorityInBackground` | `Values.data` `Settings.CommonSettings.LowerPriorityInBackground` | CM-OWN | `SettingsHolder.Common.cs`:205 |
| :45 | General | Check if Assetto Corsa is flagged to use Fault Tolerant Heap and offer to fix the issue | `Common.CheckForFaultTolerantHeap` | `Values.data` `Settings.CommonSettings.CheckForFTH` | CM-OWN | `SettingsHolder.Common.cs`:167 |
| :50 | General | Developer mode | `Common.DeveloperMode` | `Values.data` `Settings.CommonSettings.DeveloperMode` | CM-OWN | `SettingsHolder.Common.cs`:179 |
| :82 | App | Windows Registry ¹ | `Common.RegistryMode` | `Values.data` `Settings.CommonSettings.RegistryMode` | CM-OWN | `SettingsHolder.Common.cs`:109 |
| :94 | Auto updates | Check for updates ¹ | `Common.UpdatePeriod` | `Values.data` `Settings.CommonSettings.UpdatePeriod` | CM-OWN | `SettingsHolder.Common.cs`:84 |
| :110 | Auto updates | Recent changes notification | `Common.ShowDetailedChangelog` | `Values.data` `Settings.CommonSettings.ShowDetailedChangelog` | CM-OWN | `SettingsHolder.Common.cs`:143 |
| :150 | Testing access | Update to non-tested versions | `Common.UpdateToNontestedVersions` | `Values.data` `Settings.CommonSettings.UpdateToNontestedVersions` | CM-OWN | `SettingsHolder.Common.cs`:130 |

#### Content Manager ▸ Appearance (`SettingsAppearance.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :15 | Appearance |  | `AppAppearanceManager.AccentColor` | `Values.data` `appearance_accentColor` | CM-OWN | `AppAppearanceManager.cs`:650 |
| :40 | Appearance | Theme ¹ | `AppAppearanceManager.SelectedTheme` | `Values.data` `appearance_theme` | CM-OWN | `AppAppearanceManager.cs`:708 |
| :50 | Appearance |  | `AppAppearanceManager.ThemeError` | `Values.data` (computed: see notes) | CM-OWN | `AppAppearanceManager.cs`:67 |
| :54 | Appearance | Small font | `AppAppearanceManager.SmallFont` | `Values.data` `appearance_smallFont` | CM-OWN | `AppAppearanceManager.cs`:540 |
| :57 | Appearance | Center content | `AppAppearanceManager.CenterContent` | `Values.data` `Settings.AppAppearanceManager.LimitWindowWidth` | CM-OWN | `AppAppearanceManager.cs`:740 |
| :84 | Appearance | Popup toolbars | `AppAppearanceManager.PopupToolBars` | `Values.data` `appearance_popupToolBars` | CM-OWN | `AppAppearanceManager.cs`:732 |
| :88 | Appearance | Large search boxes | `AppAppearanceManager.LargeSubMenuFont` | `Values.data` `AppAppearanceManager.LargeSubMenuFont` | CM-OWN | `AppAppearanceManager.cs`:597 |
| :108 | Appearance | Transition animation ¹ | `AppAppearanceManager.FrameAnimation` | `Values.data` `AppAppearanceManager.FrameAnimation` | CM-OWN | `AppAppearanceManager.cs`:816 |
| :114 | Title links and menu | Show downloads & installations list in that menu in the upper right corner | `AppAppearanceManager.DownloadsInSeparatePage` | `Values.data` `AppAppearanceManager.DownloadsInSeparatePage` | CM-OWN | `AppAppearanceManager.cs`:836 |
| :118 | Title links and menu | Automatically navigate to downloads page when new download is started | `AppAppearanceManager.DownloadsPageAutoOpen` | `Values.data` `AppAppearanceManager.DownloadsPageAutoOpen` | CM-OWN | `AppAppearanceManager.cs`:843 |
| :122 | Title links and menu | Larger font | `AppAppearanceManager.LargerTitleLinks` | `Values.data` `appearance_biggerTitleLinks` | CM-OWN | `AppAppearanceManager.cs`:559 |
| :126 | Title links and menu | Bold font | `AppAppearanceManager.BoldTitleLinks` | `Values.data` `appearance_boldTitleLinks` | CM-OWN | `AppAppearanceManager.cs`:578 |
| :130 | Title links and menu | Stick main menu at the top in fullscreen mode | `AppearanceManager.ForceMenuAtTopInFullscreenMode` | `Values.data` `__uiScale_2` | CM-OWN | `AppearanceManager.cs`:228 |
| :159 | Background | Dynamic background | `FancyBackgroundManager.Enabled` | `Values.data` `FancyBackgroundManager.KeyEnabled` | CM-OWN | `FancyBackgroundManager.cs`:79 |
| :175 | Background |  | `AppAppearanceManager.BackgroundFilename` | `Values.data` `appearance_backgroundImage` | CM-OWN | `AppAppearanceManager.cs`:313 |
| :188 | Background | Change picture every ¹ | `AppAppearanceManager.SlideshowChangeRateMode` | `Values.data` (computed: see notes) | CM-OWN | `AppAppearanceManager.cs`:386 |
| :200 | Background | Placement ¹ | `AppAppearanceManager.BackgroundStretchMode` | `Values.data` (computed: see notes) | CM-OWN | `AppAppearanceManager.cs`:398 |
| :210 | Background | Opacity | `AppAppearanceManager.BackgroundOpacity` | `Values.data` `appearance_backgroundImageOpacity` | CM-OWN | `AppAppearanceManager.cs`:351 |
| :213 | Background |  | `AppAppearanceManager.BackgroundOpacity` | `Values.data` `appearance_backgroundImageOpacity` | CM-OWN | `AppAppearanceManager.cs`:351 |
| :224 | Background | Blur | `AppAppearanceManager.BackgroundBlur` | `Values.data` `appearance_backgroundImageBlur` | CM-OWN | `AppAppearanceManager.cs`:333 |
| :227 | Background |  | `AppAppearanceManager.BackgroundBlur` | `Values.data` `appearance_backgroundImageBlur` | CM-OWN | `AppAppearanceManager.cs`:333 |
| :273 | Interface | Show back button in the main window | `AppAppearanceManager.ShowMainWindowBackButton` | `Values.data` `AppAppearanceManager.ShowMainWindowBackButton` | CM-OWN | `AppAppearanceManager.cs`:857 |
| :277 | Interface | Show details tooltip in selection dialogs | `AppAppearanceManager.ShowSelectionDialogToolTips` | `Values.data` `AppAppearanceManager.ShowSelectionDialogToolTips` | CM-OWN | `AppAppearanceManager.cs`:864 |
| :281 | Interface | Show details tooltip in lists in content section | `AppAppearanceManager.ShowContentToolTips` | `Values.data` `AppAppearanceManager.ShowContentToolTips` | CM-OWN | `AppAppearanceManager.cs`:871 |
| :285 | Interface | Semi-transparent tools in Custom Showroom and DirectX-specific tools | `AppAppearanceManager.SemiTransparentAttachedTools` | `Values.data` `AppAppearanceManager.SemiTransparentAttachedTools` | CM-OWN | `AppAppearanceManager.cs`:850 |
| :289 | Interface | Show draggable areas next to search boxes | `AppAppearanceManager.ShowSubMenuDraggableIcons` | `Values.data` `AppAppearanceManager.ShowSubMenuDraggableIcons` | CM-OWN | `AppAppearanceManager.cs`:616 |
| :294 | Interface | Fast-access buttons over car and track in Quick Drive | `Interface.QuickDriveFastAccessButtons` | `Values.data` `Settings.InterfaceSettings.QuickDriveFastAccessButtons` | CM-OWN | `SettingsHolder.Interface.cs`:13 |
| :298 | Interface | Open skins and setups lists in new window | `Interface.SkinsSetupsNewWindow` | `Values.data` `Settings.InterfaceSettings.SkinsSetupsNewWindow` | CM-OWN | `SettingsHolder.Interface.cs`:25 |
| :310 | Image viewer | Blur Image Viewer’s background | `AppAppearanceManager.BlurImageViewerBackground` | `Values.data` `appearance_blurImageViewerBackground` | CM-OWN | `AppAppearanceManager.cs`:497 |
| :315 | Image viewer | Hide buttons in Image Viewer’s unless there is a mouse pointer on top | `AppAppearanceManager.HideImageViewerButtons` | `Values.data` `appearance_hideImageViewerButtons` | CM-OWN | `AppAppearanceManager.cs`:521 |
| :322 | System | Disable windows transparency | `AppAppearanceManager.DisallowTransparency` | `Values.data` `appearance_disallowTransparency` | CM-OWN | `AppAppearanceManager.cs`:509 |
| :330 | System | Disable hardware acceleration for UI | `AppAppearanceManager.SoftwareRenderingMode` | `Values.data` `appearance_softwareRendering` | CM-OWN | `AppAppearanceManager.cs`:457 |

#### Content Manager ▸ Content (`SettingsContent.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :15 | Content | Mark as new ¹ | `Holder.NewContentPeriod` | `Values.data` `Settings.ContentSettings.NewContentPeriod` | CM-OWN | `SettingsHolder.Content.cs`:386 |
| :21 | Content | Loading concurrency ¹ | `Holder.LoadingConcurrency` | `Values.data` `Settings.ContentSettings.LoadingConcurrency` | CM-OWN | `SettingsHolder.Content.cs`:104 |
| :25 | Content | Confirm before removal | `Holder.DeleteConfirmation` | `Values.data` `Settings.ContentSettings.DeleteConfirmation` | CM-OWN | `SettingsHolder.Content.cs`:401 |
| :29 | Content | Automatically scroll to selected item | `Holder.ScrollAutomatically` | `Values.data` `Settings.ContentSettings.ScrollAutomatically` | CM-OWN | `SettingsHolder.Content.cs`:296 |
| :33 | Content | While packing, mention in description that packed content might be installed by dragging it onto Content Manager | `Holder.MentionCmInPackedContent` | `Values.data` `Settings.ContentSettings.MentionCmInPackedContent` | CM-OWN | `SettingsHolder.Content.cs`:79 |
| :37 | Content | Mark objects (such as cars or tracks) with notes with a special icon | `Holder.ShowNotesIconInLists` | `Values.data` `Settings.ContentSettings.ShowNotesIconInLists` | CM-OWN | `SettingsHolder.Content.cs`:154 |
| :41 | Content | Compress files in background | `Holder.CompressFilesInBackground` | `Values.data` `Settings.ContentSettings.CompressFilesInBackground` | CM-OWN | `SettingsHolder.Content.cs`:512 |
| :48 | Power and torque curves | Show curves in Drive section | `Holder.CurversInDrive` | `Values.data` `Settings.ContentSettings.CurversInDrive` | CM-OWN | `SettingsHolder.Content.cs`:117 |
| :52 | Power and torque curves | Smooth curves | `Holder.SmoothCurves` | `Values.data` `Settings.ContentSettings.SmoothCurves` | CM-OWN | `SettingsHolder.Content.cs`:129 |
| :61 | Information search | Search engine ¹ | `Holder.SearchEngine` | `Values.data` `Settings.ContentSettings.SearchEngine` | CM-OWN | `SettingsHolder.Content.cs`:425 |
| :65 | Information search | Limit search to Wikipedia | `Holder.SearchWithWikipedia` | `Values.data` `Settings.ContentSettings.SearchWithWikipedia` | CM-OWN | `SettingsHolder.Content.cs`:439 |
| :72 | Origin icons | Show origin icons in lists (such as Kunos or RSS icon) | `Holder.MarkKunosContent` | `Values.data` `Settings.ContentSettings.MarkKunosContent` | CM-OWN | `SettingsHolder.Content.cs`:66 |
| :88 | Downloading content | Temporary files location ¹ | `Holder.TemporaryFilesLocation` | `Values.data` `Settings.ContentSettings.TemporaryFilesLocation` | CM-OWN | `SettingsHolder.Content.cs`:308 |
| :94 | Downloading content | Search missing content via ¹ | `Holder.MissingContentSearch` | `Values.data` `Settings.ContentSettings.MissingContentSearch` | CM-OWN | `SettingsHolder.Content.cs`:474 |
| :128 | Cars | Change brand’s icon automatically | `Holder.ChangeBrandIconAutomatically` | `Values.data` `Settings.ContentSettings.ChangeBrandIconAutomatically` | CM-OWN | `SettingsHolder.Content.cs`:271 |
| :132 | Cars | Add year postfix to cars’ names | `Holder.CarsYearPostfix` | `Values.data` `Settings.ContentSettings.CarsYearPostfix` | CM-OWN | `SettingsHolder.Content.cs`:179 |
| :136 | Cars | Four digit for year postfix | `Holder.CarsYearPostfixAlt` | `Values.data` `Settings.ContentSettings.CarsYearPostfixAlt` | CM-OWN | `SettingsHolder.Content.cs`:192 |
| :140 | Cars | Hide symbols like ™ from car names | `Holder.CarsDisplayNameCleanUp` | `Values.data` `Settings.ContentSettings.CarsDisplayNameCleanUp` | CM-OWN | `SettingsHolder.Content.cs`:142 |
| :144 | Cars | Show car previews in tooltips | `Holder.ShowCarPreviewInToolTips` | `Values.data` `Settings.ContentSettings.ShowCarPreviewInToolTips` | CM-OWN | `SettingsHolder.Content.cs`:167 |
| :148 | Cars | Fix missing spaces in specs in Drive section | `Holder.CarsFixSpecs` | `Values.data` `Settings.ContentSettings.CarsFixSpecs` | CM-OWN | `SettingsHolder.Content.cs`:234 |
| :154 | Cars | Tyres replacement filter ¹ | `Holder.CarReplaceTyresDonorFilter` | `Values.data` `Settings.ContentSettings.CarReplaceTyresDonorFilter` | CM-OWN | `SettingsHolder.Content.cs`:490 |
| :160 | Cars | P/W ratio format ¹ | `Holder.CarsDisplayPwRatioFormat.SelectedItem` | `Values.data` `Settings.ContentSettings.ChangeBrandIconAutomatically` | CM-OWN | `SettingsHolder.Content.cs`:271 |
| :164 | Cars | Display steer lock | `Holder.DisplaySteerLock` | `Values.data` `Settings.ContentSettings.DisplaySteerLock` | CM-OWN | `SettingsHolder.Content.cs`:40 |
| :170 | Cars | LOD generation tool ¹ | `Holder.CarsLODGeneratorTool.SelectedItem` | `Values.data` `Settings.ContentSettings.ChangeBrandIconAutomatically` | CM-OWN | `SettingsHolder.Content.cs`:271 |
| :191 | Car skins | Display skin IDs instead of names | `Holder.CarSkinsDisplayId` | `Values.data` `Settings.ContentSettings.CarSkinsDisplayId` | CM-OWN | `SettingsHolder.Content.cs`:204 |
| :195 | Car skins | Display skin IDs instead of names ¹ | `Holder.SkinsSkipPriority` | `Values.data` `Settings.ContentSettings.SkinsSkipPriority` | CM-OWN | `SettingsHolder.Content.cs`:337 |
| :201 | Car skins | Use “preview.png” instead of “preview.jpg” if exists | `Holder.CarSkinsUsePngPreview` | `Values.data` `Settings.ContentSettings.CarSkinsUsePngPreview` | CM-OWN | `SettingsHolder.Content.cs`:349 |
| :205 | Car skins | Use “preview.png” instead of “preview.jpg” if exists ¹ | `Holder.SkinsCacheNames` | `Values.data` `Settings.ContentSettings.SkinsCacheNames` | CM-OWN | `SettingsHolder.Content.cs`:361 |
| :214 | Car skins | Sort by ¹ | `Holder.CarSkinsSorting.SelectedItem` | `Values.data` `Settings.ContentSettings.CarsFixSpecs` | CM-OWN | `SettingsHolder.Content.cs`:234 |
| :221 | Showrooms | Download previews of common showrooms | `Holder.DownloadShowroomPreviews` | `Values.data` `Settings.ContentSettings.DownloadShowroomPreviews` | CM-OWN | `SettingsHolder.Content.cs`:284 |
| :230 | Fonts | Font’s icon symbol ¹ | `Holder.FontIconCharacter` | `Values.data` `Settings.ContentSettings.FontIconCharacter` | CM-OWN | `SettingsHolder.Content.cs`:324 |
| :239 | Mods auto-update | Registries ¹ | `Holder.CupRegistries` | `Values.data` `Settings.ContentSettings.CupRegistries` | CM-OWN | `SettingsHolder.Content.cs`:21 |

#### Content Manager ▸ Custom Showroom (`SettingsCustomShowroom.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :21 | Custom Showroom | Use Custom Showroom instead of the original one in some cases | `Holder.CustomShowroomInstead` | `Values.data` `Settings.CustomShowroomSettings.CustomShowroomInstead` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:77 |
| :29 | Previews | Use Custom Showroom for previews | `Holder.CustomShowroomPreviews` | `Values.data` `Settings.CustomShowroomSettings.CustomShowroomPreviews` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:90 |
| :33 | Previews | Use CSP for final previews render | `Holder.CspPreviews` | `Values.data` `Settings.CustomShowroomSettings.CspPreviews` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:102 |
| :38 | Previews | Add extended information in EXIF data | `Holder.DetailedExifForPreviews` | `Values.data` `Settings.CustomShowroomSettings.DetailedExifForPreviews` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:117 |
| :42 | Previews | Move previous preview to the Recycle Bin | `Holder.PreviewsRecycleOld` | `Values.data` `Settings.CustomShowroomSettings.PreviewsRecycleOld` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:129 |
| :63 | Controls | Auto-adjusting camera pivot | `Holder.SmartCameraPivot` | `Values.data` `Settings.CustomShowroomSettings.SmartCameraPivot` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:141 |
| :67 | Controls | Invert mouse buttons | `Holder.AlternativeControlScheme` | `Values.data` `Settings.CustomShowroomSettings.AlternativeControlScheme` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:154 |
| :78 | Quality | Use the old version | `Holder.UseOldLiteShowroom` | `Values.data` `Settings.CustomShowroomSettings.UseOldLiteShowroom` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:14 |
| :85 | Quality | Use HDR | `Holder.LiteUseBloom` | `Values.data` `Settings.CustomShowroomSettings.LiteUseBloom` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:50 |
| :89 | Quality | Use MSAA | `Holder.LiteUseMsaa` | `Values.data` `Settings.CustomShowroomSettings.LiteUseMsaa` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:38 |
| :93 | Quality | Use FXAA | `Holder.LiteUseFxaa` | `Values.data` `Settings.CustomShowroomSettings.LiteUseFxaa` | CM-OWN | `SettingsHolder.CustomShowroom.cs`:26 |

#### Content Manager ▸ Drive (`SettingsDrive.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :20 | Drive | Game starter ¹ | `Drive.SelectedStarterType` | `Values.data` `Settings.DriveSettings.SelectedStarterType` | CM-OWN | `SettingsHolder.Drive.cs`:122 |
| :36 | Drive | Fallback to Official Starter if original launcher isn’t running | `Drive.StarterFallbackIfNotAvailable` | `Values.data` `Settings.DriveSettings.FallbackIfNotAvailable` | CM-OWN | `SettingsHolder.Drive.cs`:145 |
| :41 | Drive | Stop service on CM exit | `Drive.AcServiceStopAtExit` | `Values.data` `Settings.DriveSettings.AcServiceStopAtExit` | CM-OWN | `SettingsHolder.Drive.cs`:158 |
| :46 | Drive | Try to start Steam if not running when starting a race (recommended) | `Drive.RunSteamIfNeeded` | `Values.data` `Settings.DriveSettings.RunSteamIfNeeded` | CM-OWN | `SettingsHolder.Drive.cs`:687 |
| :51 | Drive | Use 32-bit version | `Drive.Use32BitVersion` | `Values.data` `Settings.DriveSettings.Use32BitVersion` | CM-OWN | `SettingsHolder.Drive.cs`:674 |
| :55 | Drive | Start race immediately | `Drive.ImmediateStart` | `Values.data` `Settings.DriveSettings.ImmediateStart` | CM-OWN | `SettingsHolder.Drive.cs`:462 |
| :159 | Drive | Keep results of the last | `Drive.RaceResultsLimit` | `Values.data` `Settings.DriveSettings.RaceResultsLimit` | CM-OWN | `SettingsHolder.Drive.cs`:605 |
| :181 | Quick Drive | Load assists with Quick Drive presets | `Drive.ShowExtraComboBoxes` | `Values.data` `Settings.DriveSettings.ShowExtraComboBoxes` | CM-OWN | `SettingsHolder.Drive.cs`:1175 |
| :185 | Quick Drive | For Track Day, use Practice as a session type | `Drive.QuickDriveTrackDayViaPractice` | `Values.data` `Settings.DriveSettings.QuickDriveTrackDayViaPractice` | CM-OWN | `SettingsHolder.Drive.cs`:769 |
| :190 | Quick Drive | Show extra drop-down lists for skins, car modification and track layout | `Drive.ShowExtraComboBoxes` | `Values.data` `Settings.DriveSettings.ShowExtraComboBoxes` | CM-OWN | `SettingsHolder.Drive.cs`:1175 |
| :195 | Quick Drive | Expand bounds | `Drive.QuickDriveExpandBounds` | `Values.data` `Settings.DriveSettings.ExpandBounds` | CM-OWN | `SettingsHolder.Drive.cs`:808 |
| :200 | Quick Drive | Check if track fits selected mode | `Drive.QuickDriveCheckTrack` | `Values.data` `Settings.DriveSettings.QuickDriveCheckTrack` | CM-OWN | `SettingsHolder.Drive.cs`:874 |
| :205 | Quick Drive | Always record ghost in hot lap mode | `Drive.AlwaysRecordGhost` | `Values.data` `Settings.DriveSettings.AlwaysRecordGhost` | CM-OWN | `SettingsHolder.Drive.cs`:887 |
| :210 | Quick Drive | Use skins’ names if available | `Drive.QuickDriveUseSkinNames` | `Values.data` `Settings.DriveSettings.QuickDriveUseSkinNames` | CM-OWN | `SettingsHolder.Drive.cs`:861 |
| :214 | Quick Drive | Show AI level in driver’s name | `Drive.QuickDriveAiLevelInName` | `Values.data` `RaceGrid.AiLevelInDriverName` | CM-OWN | `SettingsHolder.Drive.cs`:835 |
| :222 | Quick Drive | Local address ¹ | `Drive.LocalAddress` | `Values.data` `Settings.DriveSettings.LocalAddress` | CM-OWN | `SettingsHolder.Drive.cs`:989 |
| :225 | Quick Drive | Allow decimal values for track state | `Drive.AllowDecimalTrackState` | `Values.data` `Settings.DriveSettings.AllowDecimalTrackState` | CM-OWN | `SettingsHolder.Drive.cs`:1227 |
| :232 | Quick Drive | Filter for random tracks ¹ | `Drive.QuickDriveRandomizeTrackFilter` | `Values.data` `Settings.DriveSettings.QuickDriveRandomizeTrackFilter` | CM-OWN | `SettingsHolder.Drive.cs`:1256 |
| :237 | Quick Drive | Filter for random cars ¹ | `Drive.QuickDriveRandomizeCarFilter` | `Values.data` `Settings.DriveSettings.QuickDriveRandomizeCarFilter` | CM-OWN | `SettingsHolder.Drive.cs`:1270 |
| :242 | Quick Drive advanced tweaks | Enable AI limitations | `Drive.QuickDriveAiLimitations` | `Values.data` `Settings.DriveSettings.QuickDriveAiLimitations` | CM-OWN | `SettingsHolder.Drive.cs`:822 |
| :252 | Quick Drive advanced tweaks | Enable AI limitations ¹ | `Drive.QuickDriveAllowCustomData` | `Values.data` `Settings.DriveSettings.QuickDriveAllowCustomData` | CM-OWN | `SettingsHolder.Drive.cs`:782 |
| :263 | Quick Drive advanced tweaks | Allow to use patch car’s data to activate extended physics | `Drive.QuickDriveAllowExtendedPhysics` | `Values.data` `Settings.DriveSettings.QuickDriveAllowExtendedPhysics` | CM-OWN | `SettingsHolder.Drive.cs`:795 |
| :279 | Player’s name | Name ¹ | `Drive.PlayerName` | `Values.data` `Settings.DriveSettings.PlayerName` | CM-OWN | `SettingsHolder.Drive.cs`:700 |
| :284 | Player’s name | Nationality ¹ | `Drive.PlayerNationality` | `Values.data` `Settings.DriveSettings.PlayerNationality` | CM-OWN | `SettingsHolder.Drive.cs`:715 |
| :290 | Player’s name | Online name ¹ | `Drive.DifferentPlayerNameOnline` | `Values.data` `Settings.DriveSettings.DifferentPlayerNameOnline` | CM-OWN | `SettingsHolder.Drive.cs`:729 |
| :291 | Player’s name |  | `Drive.PlayerNameOnline` | `Values.data` `Settings.DriveSettings.PlayerNameOnline` | CM-OWN | `SettingsHolder.Drive.cs`:742 |
| :297 | Kunos career | Allow to change AI level | `Drive.KunosCareerUserAiLevel` | `Values.data` `Settings.DriveSettings.KunosCareerUserAiLevel` | CM-OWN | `SettingsHolder.Drive.cs`:902 |
| :301 | Kunos career | Allow to change car’s skin | `Drive.KunosCareerUserSkin` | `Values.data` `Settings.DriveSettings.KunosCareerUserSkin` | CM-OWN | `SettingsHolder.Drive.cs`:915 |
| :312 | Real Head Motion | RHM integration | `Drive.RhmIntegration` | `Values.data` `Settings.DriveSettings.RhmIntegration` | CM-OWN | `SettingsHolder.Drive.cs`:1042 |
| :319 | Real Head Motion | RHM location ¹ | `Drive.RhmLocation` | `Values.data` `Settings.DriveSettings.RhmLocation` | CM-OWN | `SettingsHolder.Drive.cs`:1056 |
| :324 | Real Head Motion | Keep alive for ¹ | `Drive.RhmKeepAlivePeriod` | `Values.data` `Settings.DriveSettings.RhmKeepAlivePeriod` | CM-OWN | `SettingsHolder.Drive.cs`:1098 |
| :331 | AC’s shared memory | Hibernate CM while racing | `Drive.HideWhileRacing` | `Values.data` `Settings.DriveSettings.HideWhileRacing` | CM-OWN | `SettingsHolder.Drive.cs`:213 |
| :335 | AC’s shared memory | Terminate loading immediately if Escape is pressed | `Drive.ImmediateCancel` | `Values.data` `Settings.DriveSettings.ImmediateCancel` | CM-OWN | `SettingsHolder.Drive.cs`:475 |
| :339 | AC’s shared memory | Continue race if Escape pressed | `Drive.ContinueOnEscape` | `Values.data` `Settings.DriveSettings.ContinueOnEscape` | CM-OWN | `SettingsHolder.Drive.cs`:488 |
| :344 | AC’s shared memory | Show CSP settings with Ctrl+Alt+~ shortcut | `Drive.ShowCspSettingsWithShortcut` | `Values.data` `Settings.DriveSettings.ShowCspSettingsWithShortcut` | CM-OWN | `SettingsHolder.Drive.cs`:501 |
| :348 | AC’s shared memory | Show CSP settings with Ctrl+Alt+~ shortcut ¹ | `Drive.MonitorFramesPerSecond` | `Values.data` `Settings.DriveSettings.MonitorFramesPerSecond` | CM-OWN | `SettingsHolder.Drive.cs`:1240 |
| :357 | AC’s shared memory | Beep if race is cancelled ¹ | `Drive.CrashBeepingNoise` | `Values.data` `Settings.DriveSettings.CrashBeepingNoise` | CM-OWN | `SettingsHolder.Drive.cs`:1148 |
| :369 | AC-related events | Automatically check and fix controllers order before the race | `Drive.CheckAndFixControlsOrder` | `Values.data` `Settings.DriveSettings.CheckAndFixControlsOrder` | CM-OWN | `SettingsHolder.Drive.cs`:1162 |
| :373 | AC-related events | Override default PP filter in VR | `Drive.CopyFilterToSystemForOculus` | `Values.data` `Settings.DriveSettings.CopyFilterToSystemForOculus` | CM-OWN | `SettingsHolder.Drive.cs`:239 |
| :386 | AC-related events | Pre-race event command ¹ | `Drive.PreCommand` | `Values.data` `Settings.DriveSettings.PreCommand` | CM-OWN | `SettingsHolder.Drive.cs`:394 |
| :398 | AC-related events | Post-race event command ¹ | `Drive.PostCommand` | `Values.data` `Settings.DriveSettings.PostCommand` | CM-OWN | `SettingsHolder.Drive.cs`:407 |
| :410 | AC-related events | CM launch event command ¹ | `Drive.CmLaunchCommand` | `Values.data` `Settings.DriveSettings.CmLaunchCommand` | CM-OWN | `SettingsHolder.Drive.cs`:420 |
| :419 | Extended weather | Replace clouds by weather clouds if exist | `Drive.WeatherSpecificClouds` | `Values.data` `Settings.DriveSettings.WeatherSpecificClouds` | CM-OWN | `SettingsHolder.Drive.cs`:1003 |
| :423 | Extended weather | Use custom weather PP-filter | `Drive.WeatherSpecificPpFilter` | `Values.data` `Settings.DriveSettings.WeatherSpecificPpFilter` | CM-OWN | `SettingsHolder.Drive.cs`:1016 |
| :427 | Extended weather | Use custom weather particles | `Drive.WeatherSpecificTyreSmoke` | `Values.data` `Settings.DriveSettings.WeatherSpecificTyreSmoke` | CM-OWN | `SettingsHolder.Drive.cs`:1029 |

#### Content Manager ▸ Generic mods (`SettingsGenericMods.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :16 | Generic mods | Use hard links to save disk space (recommended) | `GenericMods.UseHardLinks` | `Values.data` `Settings.GenericModsSettings.UseHardLinks` | CM-OWN | `SettingsHolder.GenericMods.cs`:14 |
| :21 | Generic mods | Extend content installation | `GenericMods.DetectWhileInstalling` | `Values.data` `Settings.GenericModsSettings.DetectWhileInstalling` | CM-OWN | `SettingsHolder.GenericMods.cs`:27 |

#### Content Manager ▸ Integrated (`SettingsIntegrated.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :27 | Steam | Connect to Steam API at launch (restart required) | `Integrated.SteamIntegration` | `Values.data` `Settings.IntegratedSettings.SteamIntegration` | CM-OWN | `SettingsHolder.Integrated.cs`:31 |
| :44 | Discord | Discord Rich Presence (restart required) | `Integrated.DiscordIntegration` | `Values.data` `Settings.IntegratedSettings.DiscordIntegration` | CM-OWN | `SettingsHolder.Integrated.cs`:47 |
| :51 | RSR | Limit lower temperature by 10 °C to avoid being banned on RSR | `Integrated.RsrLimitTemperature` | `Values.data` `Settings.IntegratedSettings.RsrLimitTemperature` | CM-OWN | `SettingsHolder.Integrated.cs`:59 |
| :56 | RSR | Enable RSR Live Timing tab | `Live.RsrEnabled` | `Values.data` `Settings.RsrSettings.RsrEnabled` | CM-OWN | `SettingsHolder.Live.cs`:153 |
| :61 | RSR | Custom style | `Live.RsrCustomStyle` | `Values.data` `Settings.RsrSettings.RsrCustomStyle` | CM-OWN | `SettingsHolder.Live.cs`:165 |
| :67 | RSR | RSR name ¹ | `Live.RsrDifferentPlayerName` | `Values.data` `Settings.LiveTimingSettings.RsrDifferentPlayerName` | CM-OWN | `SettingsHolder.Live.cs`:191 |
| :69 | RSR |  | `Live.RsrPlayerName` | `Values.data` `Settings.LiveTimingSettings.RsrPlayerName` | CM-OWN | `SettingsHolder.Live.cs`:203 |
| :72 | RSR | Automatically toggle RSR app | `Live.RsrDisableAppAutomatically` | `Values.data` `Settings.LiveTimingSettings.RsrDisableAppAutomatically` | CM-OWN | `SettingsHolder.Live.cs`:178 |
| :79 | SRS | Enable Sim Racing System (SRS) tab | `Live.SrsEnabled` | `Values.data` `Settings.LiveSettings.SrsEnabled` | CM-OWN | `SettingsHolder.Live.cs`:20 |
| :84 | SRS | Custom style | `Live.SrsCustomStyle` | `Values.data` `Settings.LiveSettings.SrsCustomStyle` | CM-OWN | `SettingsHolder.Live.cs`:92 |
| :88 | SRS | Collect race combinations for quick testing and training | `Live.SrsCollectCombinations` | `Values.data` `Settings.LiveSettings.SrsCollectCombinations` | CM-OWN | `SettingsHolder.Live.cs`:104 |
| :104 | Track Titan | Enable Track Titan | `Live.TrackTitanEnabled` | `Values.data` `Settings.LiveSettings.TrackTitanEnabled` | CM-OWN | `SettingsHolder.Live.cs`:56 |
| :110 | United Racing Data | Enable United Racing Data | `Live.UnitedRacingDataEnabled` | `Values.data` `Settings.LiveSettings.UnitedRacingDataEnabled` | CM-OWN | `SettingsHolder.Live.cs`:68 |
| :116 | World Sim Series | Enable World Sim Series | `Live.WorldSimSeriesEnabled` | `Values.data` `Settings.LiveSettings.WorldSimSeriesEnabled` | CM-OWN | `SettingsHolder.Live.cs`:32 |
| :122 | RaceU | Enable RaceU | `Live.RaceUEnabled` | `Values.data` `Settings.LiveSettings.RaceUEnabled` | CM-OWN | `SettingsHolder.Live.cs`:80 |
| :156 | Camber Extravaganza | Add missing tyres information | `Drive.CamberExtravaganzaIntegration` | `Values.data` `Settings.DriveSettings.CamberExtravaganzaIntegration` | CM-OWN | `SettingsHolder.Drive.cs`:252 |
| :162 | Sidekick | Extend Sidekick’s tyres information if needed | `Drive.SidekickIntegration` | `Values.data` `Settings.DriveSettings.SidekickIntegration` | CM-OWN | `SettingsHolder.Drive.cs`:265 |
| :165 | Sidekick | Update entries for Kunos cars if different | `Drive.SidekickUpdateExistingKunos` | `Values.data` `Settings.DriveSettings.SidekickUpdateExistingKunos` | CM-OWN | `SettingsHolder.Drive.cs`:278 |
| :168 | Sidekick | Update entries for mods if different | `Drive.SidekickUpdateExistingMods` | `Values.data` `Settings.DriveSettings.SidekickUpdateExistingMods` | CM-OWN | `SettingsHolder.Drive.cs`:291 |
| :174 | Sidekick | Import driven distance from Sidekick app if bigger | `Drive.SidekickOdometerImportValues` | `Values.data` `Settings.DriveSettings.sidekickOdometerImportValues` | CM-OWN | `SettingsHolder.Drive.cs`:304 |
| :178 | Sidekick | Export driven distance to Sidekick app if bigger | `Drive.SidekickOdometerExportValues` | `Values.data` `Settings.DriveSettings.sidekickOdometerExportValues` | CM-OWN | `SettingsHolder.Drive.cs`:317 |
| :184 | Race Essentials | Extend RaceEssentials’s tyres information if needed | `Drive.RaceEssentialsIntegration` | `Values.data` `Settings.DriveSettings.RaceEssentialsIntegration` | CM-OWN | `SettingsHolder.Drive.cs`:330 |
| :187 | Race Essentials | Update entries for Kunos cars if different | `Drive.RaceEssentialsUpdateExistingKunos` | `Values.data` `Settings.DriveSettings.RaceEssentialsUpdateExistingKunos` | CM-OWN | `SettingsHolder.Drive.cs`:343 |
| :190 | Race Essentials | Update entries for mods if different | `Drive.RaceEssentialsUpdateExistingMods` | `Values.data` `Settings.DriveSettings.RaceEssentialsUpdateExistingMods` | CM-OWN | `SettingsHolder.Drive.cs`:356 |
| :199 | Odometer by Stereo | Import driven distance from Odometer app if bigger | `Drive.StereoOdometerImportValues` | `Values.data` `Settings.DriveSettings.stereoOdometerImportValues` | CM-OWN | `SettingsHolder.Drive.cs`:369 |
| :203 | Odometer by Stereo | Export driven distance to Odometer app if bigger | `Drive.StereoOdometerExportValues` | `Values.data` `Settings.DriveSettings.stereoOdometerExportValues` | CM-OWN | `SettingsHolder.Drive.cs`:382 |
| :218 | Real Head Motion | RHM integration | `Drive.RhmIntegration` | `Values.data` `Settings.DriveSettings.RhmIntegration` | CM-OWN | `SettingsHolder.Drive.cs`:1042 |
| :225 | Real Head Motion | RHM location ¹ | `Drive.RhmLocation` | `Values.data` `Settings.DriveSettings.RhmLocation` | CM-OWN | `SettingsHolder.Drive.cs`:1056 |
| :231 | Real Head Motion | RHM settings location ¹ | `Drive.RhmSettingsLocation` | `Values.data` `Settings.DriveSettings.RhmSettingsLocation` | CM-OWN | `SettingsHolder.Drive.cs`:1070 |
| :236 | Real Head Motion | Keep alive for ¹ | `Drive.RhmKeepAlivePeriod` | `Values.data` `Settings.DriveSettings.RhmKeepAlivePeriod` | CM-OWN | `SettingsHolder.Drive.cs`:1098 |
| :246 | D-BOX | D-BOX integration | `Integrated.DBoxIntegration` | `Values.data` `Settings.IntegratedSettings.DBoxIntegration` | CM-OWN | `SettingsHolder.Integrated.cs`:71 |
| :262 | D-BOX | D-BOX location ¹ | `Integrated.DBoxLocation` | `Values.data` `Settings.IntegratedSettings.DBoxLocation` | CM-OWN | `SettingsHolder.Integrated.cs`:84 |
| :266 | D-BOX | D-BOX delay | `Integrated.DBoxDelay` | `Values.data` `Settings.IntegratedSettings.DBoxDelay` | CM-OWN | `SettingsHolder.Integrated.cs`:115 |
| :267 | D-BOX |  | `Integrated.DBoxDelay` | `Values.data` `Settings.IntegratedSettings.DBoxDelay` | CM-OWN | `SettingsHolder.Integrated.cs`:115 |

#### Content Manager ▸ Language (`SettingsLocale.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :22 | Language & regional | Temperature units ¹ | `Common.TemperatureUnitMode` | `Values.data` `Settings.CommonSettings.TemperatureUnitMode` | CM-OWN | `SettingsHolder.Common.cs`:19 |
| :31 | Language & regional | Use imperial units | `Common.UseImperialUnits` | `Values.data` `Settings.CommonSettings.UseImperialUnits` | CM-OWN | `SettingsHolder.Common.cs`:31 |
| :35 | Language & regional | Use 12-hour clock | `Common.Use12HrTimeFormat` | `Values.data` `Settings.CommonSettings.Use12HrTimeFormat` | CM-OWN | `SettingsHolder.Common.cs`:43 |
| :66 | Content Manager | Locale ID ¹ | `Locale.LocaleName` | `Values.data` `Settings.LocaleSettings.LocaleName_` | CM-OWN | `SettingsHolder.Locale.cs`:15 |
| :79 | Auto updates | Check for updates ¹ | `Locale.UpdatePeriod` | `Values.data` `Settings.LocaleSettings.UpdatePeriod` | CM-OWN | `SettingsHolder.Locale.cs`:55 |
| :92 | Auto updates | Update locale before start up | `Locale.UpdateOnStart` | `Values.data` `Settings.LocaleSettings.UpdateOnStart` | CM-OWN | `SettingsHolder.Locale.cs`:69 |
| :124 | Custom translations | Overwrite strings with unpacked locale if exists | `Locale.ResxLocalesMode` | `Values.data` `Settings.LocaleSettings.ResxLocalesMode` | CM-OWN | `SettingsHolder.Locale.cs`:40 |
| :127 | Custom translations | Overwrite strings with unpacked locale if exists | `Locale.LoadUnpacked` | `Values.data` `Settings.LocaleSettings.LoadUnpacked` | CM-OWN | `SettingsHolder.Locale.cs`:28 |

#### Content Manager ▸ Online (`SettingsOnline.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :16 | Online | Online name ¹ | `Drive.DifferentPlayerNameOnline` | `Values.data` `Settings.DriveSettings.DifferentPlayerNameOnline` | CM-OWN | `SettingsHolder.Drive.cs`:729 |
| :17 | Online |  | `Drive.PlayerNameOnline` | `Values.data` `Settings.DriveSettings.PlayerNameOnline` | CM-OWN | `SettingsHolder.Drive.cs`:742 |
| :22 | Online | Auto-refresh selected ¹ | `Online.RefreshPeriod` | `Values.data` `Settings.OnlineSettings.RefreshPeriod` | CM-OWN | `SettingsHolder.Online.cs`:35 |
| :31 | Online | Fix names ¹ | `Online.FixNamesMode` | `Values.data` `Settings.IntegratedSettings.FixNamesMode` | CM-OWN | `SettingsHolder.Online.cs`:173 |
| :42 | Display | Compact UI | `Online.CompactUi` | `Values.data` `Settings.OnlineSettings.CompactUi` | CM-OWN | `SettingsHolder.Online.cs`:103 |
| :46 | Display | Show brand badges in cars list | `Online.ShowBrandBadges` | `Values.data` `Settings.OnlineSettings.ShowBrandBadges` | CM-OWN | `SettingsHolder.Online.cs`:115 |
| :50 | Display | Load images in server descriptions | `Online.LoadDescriptionImages` | `Values.data` `Settings.OnlineSettings.LoadDescriptionImages` | CM-OWN | `SettingsHolder.Online.cs`:213 |
| :54 | Display | Participate in community server rating | `Online.UseCommunityRating` | `Values.data` `Settings.OnlineSettings.UseCommunityRating` | CM-OWN | `SettingsHolder.Online.cs`:225 |
| :62 | Passwords | Remember passwords | `Online.RememberPasswords` | `Values.data` `Settings.OnlineSettings.RememberPasswords` | CM-OWN | `SettingsHolder.Online.cs`:127 |
| :66 | Passwords | Always allow to use password | `Online.AlwaysAllowToUsePassword` | `Values.data` `Settings.OnlineSettings.AlwaysAllowToUsePassword` | CM-OWN | `SettingsHolder.Online.cs`:188 |
| :75 | Connection | Server ¹ | `Online.OnlineServer` | `Values.data` `Settings.OnlineSettings.OnlineServerId` | CM-OWN | `SettingsHolder.Online.cs`:64 |
| :78 | Connection | Might be faster. Better to use with direct information loading to speed things up even more. | `Online.UseCachingServer` | `Values.data` `Settings.OnlineSettings.UseCachingServer` | CM-OWN | `SettingsHolder.Online.cs`:91 |
| :91 | Connection | Load server information directly | `Online.LoadServerInformationDirectly` | `Values.data` `Settings.OnlineSettings.LoadServerInformationDirectly` | CM-OWN | `SettingsHolder.Online.cs`:201 |
| :95 | Connection | Pause pinging during the race | `Online.PausePingingInRace` | `Values.data` `Settings.OnlineSettings.PausePingingInRace` | CM-OWN | `SettingsHolder.Online.cs`:237 |
| :99 | Connection | Ping servers once | `Online.PingOnlyOnce` | `Values.data` `Settings.OnlineSettings.PingOnlyOnce` | CM-OWN | `SettingsHolder.Online.cs`:249 |
| :103 | Connection | Show extended information if content is missing | `Online.LoadServersWithMissingContent` | `Values.data` `Settings.OnlineSettings.LoadServersWithMissingContent2` | CM-OWN | `SettingsHolder.Online.cs`:140 |
| :110 | Connection | Search for missing content ¹ | `Online.SearchContentMode` | `Values.data` `Settings.OnlineSettings.SearchContentMode` | CM-OWN | `SettingsHolder.Online.cs`:383 |
| :167 | Pinging | Ping with a single socket | `Online.PingingSingleSocket` | `Values.data` `Settings.OnlineSettings.PingingSingleSocket` | CM-OWN | `SettingsHolder.Online.cs`:261 |
| :172 | Pinging | Use threads instead of asynchronous API | `Online.ThreadsPing` | `Values.data` `Settings.OnlineSettings.ThreadsPing` | CM-OWN | `SettingsHolder.Online.cs`:273 |
| :178 | Pinging | Ping concurrency | `Online.PingConcurrency` | `Values.data` `Settings.OnlineSettings.PingConcurrency` | CM-OWN | `SettingsHolder.Online.cs`:285 |
| :180 | Pinging |  | `Online.PingConcurrency` | `Values.data` `Settings.OnlineSettings.PingConcurrency` | CM-OWN | `SettingsHolder.Online.cs`:285 |
| :186 | Pinging | Ping concurrency | `Online.PingConcurrency2` | `Values.data` `Settings.OnlineSettings.PingConcurrency2` | CM-OWN | `SettingsHolder.Online.cs`:298 |
| :188 | Pinging |  | `Online.PingConcurrency2` | `Values.data` `Settings.OnlineSettings.PingConcurrency2` | CM-OWN | `SettingsHolder.Online.cs`:298 |
| :192 | Pinging | Ping timeout | `Online.PingTimeout` | `Values.data` `Settings.OnlineSettings.PingTimeout` | CM-OWN | `SettingsHolder.Online.cs`:311 |
| :194 | Pinging |  | `Online.PingTimeout` | `Values.data` `Settings.OnlineSettings.PingTimeout` | CM-OWN | `SettingsHolder.Online.cs`:311 |
| :198 | Pinging | Ping attempts | `Online.PingAttempts` | `Values.data` `Settings.OnlineSettings.PingAttempts` | CM-OWN | `SettingsHolder.Online.cs`:397 |
| :200 | Pinging |  | `Online.PingAttempts` | `Values.data` `Settings.OnlineSettings.PingAttempts` | CM-OWN | `SettingsHolder.Online.cs`:397 |
| :208 | Adding by IP | Scan ports ¹ | `Online.PortsEnumeration` | `Values.data` `Settings.OnlineSettings.PortsEnumeration` | CM-OWN | `SettingsHolder.Online.cs`:335 |
| :212 | Adding by IP | Scan timeout | `Online.ScanPingTimeout` | `Values.data` `Settings.OnlineSettings.ScanPingTimeout` | CM-OWN | `SettingsHolder.Online.cs`:323 |
| :214 | Adding by IP |  | `Online.ScanPingTimeout` | `Values.data` `Settings.OnlineSettings.ScanPingTimeout` | CM-OWN | `SettingsHolder.Online.cs`:323 |
| :222 | LAN | Scan ports ¹ | `Online.LanPortsEnumeration` | `Values.data` `Settings.OnlineSettings.LanPortsEnumeration` | CM-OWN | `SettingsHolder.Online.cs`:349 |
| :246 | Server presets manager | Presets folder ¹ | `Online.ServerPresetsDirectory` | `Values.data` `Settings.OnlineSettings.ServerPresetsDirectory` | CM-OWN | `SettingsHolder.Online.cs`:423 |
| :248 | Server presets manager | Write server logs in files | `Online.ServerLogsSave` | `Values.data` `Settings.OnlineSettings.ServerLogsSave` | CM-OWN | `SettingsHolder.Online.cs`:489 |
| :251 | Server presets manager | Copy server configuration to “cfg” folder before starting | `Online.ServerCopyConfigsToCfgFolder` | `Values.data` `Settings.OnlineSettings.ServerCopyConfigsToCfgFolder` | CM-OWN | `SettingsHolder.Online.cs`:464 |
| :255 | Server presets manager | Use CM format for logs | `Online.ServerLogsCmFormat` | `Values.data` `Settings.OnlineSettings.ServerLogsCmFormat` | CM-OWN | `SettingsHolder.Online.cs`:501 |
| :263 | Server presets manager | Logs folder ¹ | `Online.ServerLogsDirectory` | `Values.data` `Settings.OnlineSettings.ServerLogsDirectory` | CM-OWN | `SettingsHolder.Online.cs`:513 |
| :267 | Server presets manager | Keep old logs for ¹ | `Online.ServerKeepLogsDuration` | `Values.data` `Settings.OnlineSettings.ServerKeepLogsDuration` | CM-OWN | `SettingsHolder.Online.cs`:538 |
| :270 | Server presets manager | Update server’s data automatically before starting server | `Online.ServerPresetsUpdateDataAutomatically` | `Values.data` `Settings.OnlineSettings.ServerPresetsUpdateDataAutomatically` | CM-OWN | `SettingsHolder.Online.cs`:451 |

#### Content Manager ▸ Quick switches (`SettingsQuickSwitches.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :48 |  | Enable Quick Switches | `Drive.QuickSwitches` | `Values.data` `Settings.DriveSettings.QuickSwitches` | CM-OWN | `SettingsHolder.Drive.cs`:928 |
| :51 |  | Use right mouse button to toggle quick switches too | `Drive.QuickSwitchesRightMouseButton` | `Values.data` `Settings.DriveSettings.QuickSwitchesRightMouseButton` | CM-OWN | `SettingsHolder.Drive.cs`:943 |

#### Content Manager ▸ Replays (`SettingsReplays.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :16 | Replays | Load information about replays | `Drive.TryToLoadReplays` | `Values.data` `Settings.DriveSettings.TryToLoadReplays` | CM-OWN | `SettingsHolder.Drive.cs`:619 |
| :24 | Replays | Automatically add “.acreplay” to new replays | `Drive.AutoAddReplaysExtension` | `Values.data` `Settings.DriveSettings.AutoAddReplaysExtension` | CM-OWN | `SettingsHolder.Drive.cs`:645 |
| :42 | AC settings | Quality ¹ | `Replay.Quality` | `cfg\replay.ini` `[QUALITY] LEVEL` | SAFE | `ReplaySettings.cs`:122 |
| :49 | AC settings | Maximum size | `Replay.RecommendedSize` | nothing: a computed limit, read only (`ReplaySettings.cs`:40) | — | `ReplaySettings.cs`:40 |
| :52 | AC settings | Maximum size | `Replay.MaxSize` | `cfg\replay.ini` `[REPLAY] MAX_SIZE_MB` | SAFE | `ReplaySettings.cs`:121 |
| :54 | AC settings |  | `Replay.MaxSize` | `cfg\replay.ini` `[REPLAY] MAX_SIZE_MB` | SAFE | `ReplaySettings.cs`:121 |
| :72 | Replays autosave | Autosave replays | `Replay.Autosave` | `cfg\replay.ini` `[AUTOSAVE] ENABLED` | SAFE | `ReplaySettings.cs`:125 |
| :79 | Replays autosave | Minimum time | `Replay.MinTimeSecond` | `cfg\replay.ini` `[AUTOSAVE] MIN_TIME_SECONDS` | SAFE | `ReplaySettings.cs`:129 |
| :81 | Replays autosave |  | `Replay.MinTimeSecond` | `cfg\replay.ini` `[AUTOSAVE] MIN_TIME_SECONDS` | SAFE | `ReplaySettings.cs`:129 |
| :85 | Replays autosave | Limit for races | `Replay.RacesLimit` | `cfg\replay.ini` `[AUTOSAVE] RACE` | SAFE | `ReplaySettings.cs`:126 |
| :86 | Replays autosave |  | `Replay.RacesLimit` | `cfg\replay.ini` `[AUTOSAVE] RACE` | SAFE | `ReplaySettings.cs`:126 |
| :90 | Replays autosave | Limit for qualifications | `Replay.QualifyLimit` | `cfg\replay.ini` `[AUTOSAVE] QUALIFY` | SAFE | `ReplaySettings.cs`:127 |
| :92 | Replays autosave |  | `Replay.QualifyLimit` | `cfg\replay.ini` `[AUTOSAVE] QUALIFY` | SAFE | `ReplaySettings.cs`:127 |
| :96 | Replays autosave | Limit for other sessions | `Replay.OthersLimit` | `cfg\replay.ini` `[AUTOSAVE] OTHERS` | SAFE | `ReplaySettings.cs`:128 |
| :98 | Replays autosave |  | `Replay.OthersLimit` | `cfg\replay.ini` `[AUTOSAVE] OTHERS` | SAFE | `ReplaySettings.cs`:128 |
| :107 | Autosave replays (old approach) | Autosave replays (with approach used before 1.14 update) | `Drive.AutoSaveReplays` | `Values.data` `Settings.DriveSettings.AutoSaveReplays` | CM-OWN | `SettingsHolder.Drive.cs`:632 |
| :120 | Autosave replays (old approach) | Replays name format ¹ | `Drive.ReplaysNameFormat` | `Values.data` `Settings.DriveSettings.ReplaysNameFormat` | CM-OWN | `SettingsHolder.Drive.cs`:660 |
| :135 | Replay-related events | Pre-replay event command ¹ | `Drive.PreReplayCommand` | `Values.data` `Settings.DriveSettings.PreReplayCommand` | CM-OWN | `SettingsHolder.Drive.cs`:434 |
| :147 | Replay-related events | Post-replay event command ¹ | `Drive.PostReplayCommand` | `Values.data` `Settings.DriveSettings.PostReplayCommand` | CM-OWN | `SettingsHolder.Drive.cs`:448 |

#### Content Manager ▸ Sharing (`SettingsSharing.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :25 | Sharing | Show message with a link after sharing | `Sharing.ShowSharedDialog` | `Values.data` `Settings.SharingSettings.ShowSharedDialog` | CM-OWN | `SettingsHolder.Sharing.cs`:37 |
| :29 | Sharing | Copy link to clipboard automatically | `Sharing.CopyLinkToClipboard` | `Values.data` `Settings.SharingSettings.CopyLinkToClipboard` | CM-OWN | `SettingsHolder.Sharing.cs`:49 |
| :35 | Sharing | Sharing nickname ¹ | `Sharing.SharingName` | `Values.data` `Settings.SharingSettings.SharingName` | CM-OWN | `SettingsHolder.Sharing.cs`:86 |
| :38 | Sharing | Share anonymously | `Sharing.ShareAnonymously` | `Values.data` `Settings.SharingSettings.ShareAnonymously` | CM-OWN | `SettingsHolder.Sharing.cs`:61 |
| :42 | Sharing | Disable custom names for sharing | `Sharing.ShareWithoutName` | `Values.data` `Settings.SharingSettings.ShareWithoutName` | CM-OWN | `SettingsHolder.Sharing.cs`:73 |
| :46 | Sharing | Verify params before sharing | `Sharing.VerifyBeforeSharing` | `Values.data` `Settings.SharingSettings.VerifyBeforeSharing` | CM-OWN | `SettingsHolder.Sharing.cs`:25 |
| :54 | Special | Custom IDs | `Sharing.CustomIds` | `Values.data` `Settings.SharingSettings.CustomIds` | CM-OWN | `SettingsHolder.Sharing.cs`:13 |

#### Content Manager ▸ Web (`SettingsWebBlocks.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :22 | Staying alive in background | Keep alive | `WebBlocks.KeepInMemory` | `Values.data` `Settings.WebBlocksSettings.KeepInMemory` | CM-OWN | `SettingsHolder.WebBlocks.cs`:49 |
| :24 | Staying alive in background | Use this option to set how many recently used browsers should be kept alive when you switch to a different section ¹ | `WebBlocks.KeepInMemory` | `Values.data` `Settings.WebBlocksSettings.KeepInMemory` | CM-OWN | `SettingsHolder.WebBlocks.cs`:49 |
| :26 | Staying alive in background | Always keep important browsers alive, such as SRS one | `WebBlocks.AlwaysKeepImportantInMemory` | `Values.data` `Settings.WebBlocksSettings.AlwaysKeepImportantInMemory` | CM-OWN | `SettingsHolder.WebBlocks.cs`:37 |
| :29 | Staying alive in background | Before the race, unload browsers in background | `WebBlocks.UnloadBeforeRace` | `Values.data` `Settings.WebBlocksSettings.UnloadBeforeRace` | CM-OWN | `SettingsHolder.WebBlocks.cs`:24 |
| :34 | Saving | Save URL in the main tab | `WebBlocks.SaveMainUrl` | `Values.data` `Settings.WebBlocksSettings.SaveMainUrl` | CM-OWN | `SettingsHolder.WebBlocks.cs`:61 |
| :37 | Saving | Save extra tabs | `WebBlocks.SaveExtraTabs` | `Values.data` `Settings.WebBlocksSettings.SaveExtraTabs` | CM-OWN | `SettingsHolder.WebBlocks.cs`:73 |
| :42 | Downloads | Show a notification for new downloads | `WebBlocks.NotifyOnWebDownloads` | `Values.data` `Settings.WebBlocksSettings.NotifyOnWebDownloads` | CM-OWN | `SettingsHolder.WebBlocks.cs`:12 |
| :47 | Auto-downloads | For supported file storages, capture new tabs and download file immediately | `WebBlocks.CaptureViaFileStorageLoaders` | `Values.data` `Settings.WebBlocksSettings.CaptureViaFileStorageLoaders` | CM-OWN | `SettingsHolder.WebBlocks.cs`:125 |
| :53 | Load rules suggested by community automatically | For newly added websites | `WebBlocks.ModsAutoLoadRuleForNew` | `Values.data` `Settings.WebBlocksSettings.ModsAutoLoadRuleForNew` | CM-OWN | `SettingsHolder.WebBlocks.cs`:86 |
| :57 | Load rules suggested by community automatically | Load extra parameters as well | `WebBlocks.ModsAutoLoadExtraForNew` | `Values.data` `Settings.WebBlocksSettings.ModsAutoLoadExtraForNew` | CM-OWN | `SettingsHolder.WebBlocks.cs`:99 |
| :61 | Load rules suggested by community automatically | For loading, if website is unknown | `WebBlocks.ModsAutoLoadRuleForUnknown` | `Values.data` `Settings.WebBlocksSettings.ModsAutoLoadRuleForUnknown` | CM-OWN | `SettingsHolder.WebBlocks.cs`:112 |

#### Assetto Corsa ▸ Python Apps (`AcSettingsPython.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :100 |  | Enable Python apps | `AcSettingsHolder.Gameplay.EnablePythonApps` | `cfg\gameplay.ini` `[PYTHON] ENABLE_PYTHON` | SAFE | `GameplaySettings.cs`:92 |
| :104 |  | Developer apps | `AcSettingsHolder.System.DeveloperApps` | `system\cfg\assetto_corsa.ini` `[AC_APPS] ENABLE_DEV_APPS` | SAFE | `SystemSettings.cs`:207 |
| :109 |  | Keep developer apps flag with apps presets | `SettingsHolder.Drive.SaveDevAppsInAppsPresets` | `Values.data` `Settings.DriveSettings.SaveDevAppsInAppsPresets` | CM-OWN | `SettingsHolder.Drive.cs`:226 |

#### Assetto Corsa ▸ App windows (`AcSettingsPython_detailed.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :100 |  | Developer apps | `AcSettingsHolder.System.DeveloperApps` | `system\cfg\assetto_corsa.ini` `[AC_APPS] ENABLE_DEV_APPS` | SAFE | `SystemSettings.cs`:207 |
| :103 |  | Keep developer apps flag with apps presets | `SettingsHolder.Drive.SaveDevAppsInAppsPresets` | `Values.data` `Settings.DriveSettings.SaveDevAppsInAppsPresets` | CM-OWN | `SettingsHolder.Drive.cs`:226 |
| :127 |  | Selected desktop in-game | `Forms.SelectedDesktop` | `cfg\acos.ini` `[HEADER] DESKTOP_SELECTED` | SAFE | `FormsSettings.cs`:99 |
| :129 |  |  | `Forms.SelectedDesktop` | `cfg\acos.ini` `[HEADER] DESKTOP_SELECTED` | SAFE | `FormsSettings.cs`:99 |

#### Assetto Corsa ▸ Damage displayer (`AcSettingsDamageDisplayer.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :47 | Params | X | `DamageDisplayer.X` | `system\cfg\damage_displayer.ini` `[MAIN] POSITION_X` | SAFE | `DamageDisplayerSettings.cs`:45 |
| :48 | Params |  | `DamageDisplayer.X` | `system\cfg\damage_displayer.ini` `[MAIN] POSITION_X` | SAFE | `DamageDisplayerSettings.cs`:45 |
| :52 | Params | Y | `DamageDisplayer.Y` | `system\cfg\damage_displayer.ini` `[MAIN] DISTANCE_FROM_CENTER_Y` | SAFE | `DamageDisplayerSettings.cs`:46 |
| :53 | Params |  | `DamageDisplayer.Y` | `system\cfg\damage_displayer.ini` `[MAIN] DISTANCE_FROM_CENTER_Y` | SAFE | `DamageDisplayerSettings.cs`:46 |
| :57 | Params | Time visible | `DamageDisplayer.Time` | `system\cfg\damage_displayer.ini` `[MAIN] TIME` | SAFE | `DamageDisplayerSettings.cs`:43 |
| :58 | Params |  | `DamageDisplayer.Time` | `system\cfg\damage_displayer.ini` `[MAIN] TIME` | SAFE | `DamageDisplayerSettings.cs`:43 |
| :63 | Params | Max damage at | `DamageDisplayer.MaxDamageSpeed` | `system\cfg\damage_displayer.ini` `[MAIN] MAX_DAMAGE_KMH` | SAFE | `DamageDisplayerSettings.cs`:44 |
| :65 | Params |  | `DamageDisplayer.MaxDamageSpeed` | `system\cfg\damage_displayer.ini` `[MAIN] MAX_DAMAGE_KMH` | SAFE | `DamageDisplayerSettings.cs`:44 |

#### Assetto Corsa ▸ Fanatec (`AcSettingsFanatec.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :23 | View & UI | Enable LEDs | `Fanatec.Enabled` | `system\cfg\fanatec.ini` `[SETTINGS] ENABLED` | SAFE | `FanatecSettings.cs`:51 |
| :27 | View & UI | Show next gear | `Fanatec.ShowNextGear` | `system\cfg\fanatec.ini` `[SETTINGS] SHOW_NEXT_GEAR` | SAFE | `FanatecSettings.cs`:53 |
| :32 | View & UI | Show current gear | `Fanatec.DisplayGearMaxTime` | `system\cfg\fanatec.ini` `[SETTINGS] GEAR_MAX_TIME` (10 s or more is saved as 99999, "always") | SAFE | `FanatecSettings.cs`:60 |
| :49 | View & UI | Allow to override settings per car | `Fanatec.AllowToOverridePerCar` | `system\cfg\fanatec.ini` `[__CM_SETTINGS] ALLOW_TO_OVERRIDE_PER_CAR` | CM-OWN (CM's own section inside AC's file) | `FanatecSettings.cs`:54 |
| :53 | View & UI | Guess settings per car based on class and year | `Fanatec.GuessPerCar` | `system\cfg\fanatec.ini` `[__CM_SETTINGS] GUESS_PER_CAR` | CM-OWN (CM's own section inside AC's file) | `FanatecSettings.cs`:55 |

#### Assetto Corsa ▸ Presets per mode (`PresetsPerMode.xaml`)

| :line | heading | label | binding | writes | mark | source |
|---|---|---|---|---|---|---|
| :135 |  | Update presets if some settings changed during the race | `SettingsHolder.Drive.PresetsPerModeAutoUpdate` | `Values.data` `Settings.DriveSettings.PresetsPerModeAutoUpdate` | CM-OWN | `SettingsHolder.Drive.cs`:187 |

## By hand: the settings the scripts could not follow

The 114 rows the scripts left are mostly list-item templates and display text: a name, a description, a URL, a version, an error line.
The ones below are real settings, each read in its XAML and, where named, in its class.

### Content Manager tab

| page | :line | setting | writes | mark | source |
|---|---|---|---|---|---|
| General | :57 | Show occasional hints | `FancyHintsService.Instance.Enabled`; store not traced (`FancyHintsService.cs` not opened) | CM-OWN | `SettingsGeneral.xaml`:57 |
| General | :76 | Start Menu shortcut (for modern notifications) | creates or removes a Windows Start Menu shortcut (`AppShortcutExists`), not a setting store | CM-OWN | `SettingsGeneral.xaml`:76 |
| General | :19 | Assetto Corsa folder | display only; CM's AC root, chosen at first start | CM-OWN | `SettingsGeneral.xaml`:19 |
| Appearance | :34 | Accent color | `Values.data` `appearance_accentColor` | CM-OWN | `AppAppearanceManager.cs`:29, :650 |
| Appearance | :81 | Image scaling quality | `Values.data` `appearance_bitmapScaling` (page proxy `BitmapScaling`, `SettingsAppearance.xaml.cs`:88) | CM-OWN | `AppAppearanceManager.cs`:45, :438 |
| Appearance | :74 | Text rendering | `AppAppearanceManager.IdealFormattingMode` through the page proxy (`SettingsAppearance.xaml.cs`:89-90) | CM-OWN | `SettingsAppearance.xaml`:74 |
| Appearance | :63, :68 | UI scale | `AppearanceManager.Instance.AppScale` (`SettingsAppearance.xaml.cs`:49; `AppearanceManager.cs`:239); store not traced | CM-OWN | `SettingsAppearance.xaml`:63 |
| Appearance | :93, :97, :233, :259, :264, :268 | Narrow scrollbars · Popup scrollbars · (manage windows' location) · Open new windows on the same screen · Force fullscreen mode · Fullscreen over taskbar | `AppearanceManager` properties; store not traced | CM-OWN | `SettingsAppearance.xaml` at those lines |
| Appearance | :245 | Bind to screen | `AppearanceManager.Instance.ForceScreenName` (`SettingsAppearance.xaml.cs`:79) | CM-OWN | `SettingsAppearance.xaml`:245 |
| Appearance | :142 | Links (title-bar links on or off) | each link's `IsEnabled` | CM-OWN | `SettingsAppearance.xaml`:142 |
| Appearance | :306 | Blur buttons' background | `BlurredPiece.IsActive` | CM-OWN | `SettingsAppearance.xaml`:306 |
| Appearance | :188, :200 | Change picture every · Placement | computed proxies of `SlideshowChangeRate` and `BackgroundStretch`, both `ValuesStorage` (`AppAppearanceManager.cs`:180-181, :384-398) | CM-OWN | as said |
| Content | :101-115 | Mega account: sign in, signed as, log out | CM's own sign-in to a file host. **An account credential: the hub never touches it.** | CM-OWN | `SettingsContent.xaml`:101-115 |
| Drive | :61, :109 | Skip results (a list of check boxes) | `Drive.SkipCategories`, each entry's `Value` | CM-OWN | `SettingsDrive.xaml`:61, :109 |
| Integrated | :131-137 | Services (user-added live services: name and URL) | `Live.UserEntries` | CM-OWN | `SettingsIntegrated.xaml`:131-137 |
| Lap times | :18 | Lap-time sources, each on or off | each source's `IsEnabled` | CM-OWN | `SettingsLapTimes.xaml`:18 |
| Language | :44 | Content Manager's language | `SettingsHolder.Locale.LocaleName` (`SettingsLocale.xaml.cs`:200) | CM-OWN | `SettingsLocale.xaml`:44 |
| **Language** | **:101-103** | **Assetto Corsa's language** | **`cfg\launcher.ini` `[WINDOW] LANGUAGE`** (`DataContext` `AcSettingsHolder.Launcher`, :101) | **SAFE** | `LauncherSettings.cs`:78 |
| Online | :125 | Extra built-in lobbies, each on or off | each lobby's `IsEnabled` | CM-OWN | `SettingsOnline.xaml`:125 |
| Online | :138-147 | User lobbies (name, description, URL) | `LobbiesUser` | CM-OWN | `SettingsOnline.xaml`:138-147 |
| Plugins | :14 | CM's plugins, each installed or not | a list of CM plugin entries (`PluginItemTemplate`) | CM-OWN | `SettingsPlugins.xaml`:14 |

### Assetto Corsa tab (the pages A's map left)

- **Python Apps** (`AcSettingsPython.xaml`):
  - :100 Enable Python apps → `cfg\gameplay.ini` (in the table), SAFE.
  - :104 Developer apps → `system\cfg\assetto_corsa.ini` (in the table), SAFE.
  - :109 Keep the developer-apps flag with apps presets → `Values.data` (in the table), CM-OWN.
  - **:117 the app list, each app on or off** → `cfg\python.ini`, one section per app id, `ACTIVE` (`PythonSettings.cs`:43-45 read,
    :58 write; the page calls `SetActivated`, `AcSettingsPython.xaml.cs`:117). **SAFE.**
  - Apps presets (`AcSettingsHolder.AppsPresets`, `AcSettingsPython.xaml.cs`:28) are CM's preset files, CM-OWN, like A's Video and Audio
    presets (A's map "The .cmpreset format").
- **Python App Settings** (`Pages/Settings/PythonAppsSettings.xaml`): one tab per settings file of the selected app.
  - CM scans the app's folder and one level down for at most 10 `*.ini` (`PythonAppConfigs.cs`:18-30).
  - A `<name>_defaults.ini` is the form, and the values go to `<name>.ini` beside it (`PythonAppConfig.cs`:446-459).
  - **SAFE**, with a care: these are each app's own files under `<AC>\apps\python\<app>\`, read by the app in the game. Their keys are
    the app's, not AC's, so the hub can only write what a `_defaults.ini` describes.
  - :98 each app's on/off is the same `python.ini` `ACTIVE` as above.
- **App windows** (`AcSettingsPython_detailed.xaml`): every in-game app window, per desktop.
  - `cfg\acos.ini`, one section per desktop and window, `[DESK_<n>_FORM_<id>]`, with `POSX` (:220), `POSY` (:223), `VISIBLE` (:321),
    `BLOCKED` (:340) and `SCALE` (:298; a percentage saved as a fraction) (`AcFormEntry.cs`:21-25 read, :28-33 and :195-197 write).
  - `[HEADER] DESKTOP_SELECTED` (`FormsSettings.cs`:99, :121).
  - "Scale all" (:114-116) is a command that rewrites every window's `SCALE` (`AcSettingsPython_detailed.xaml.cs`:43-57).
  - **SAFE.** (inferred: `acos.ini` is the file AC itself keeps window positions in. It is `base(@"acos")`, `FormsSettings.cs`:14; AC
    was not run.)
- **Damage displayer**: all 8 rows `system\cfg\damage_displayer.ini`, SAFE (table).
- **Fanatec**: 3 rows SAFE in `system\cfg\fanatec.ini` `[SETTINGS]`. 2 rows are CM's own `[__CM_SETTINGS]` keys in the same file (table).
- **Presets per mode** (`PresetsPerMode.xaml`): CM's rules for "in this mode, use these presets". **CM-OWN.**
  - Each rule: a condition (a mode, or a script, :45-65), Enabled (:68), and a preset each for Apps (:73-76), Audio (:81-84), Video
    (:89-92), Controls (:97-101) and CSP (:108-111), plus Rear view mirror (:115, three-state).
  - Stored as one list under `Values.data` `PresetsPerMode.sd` (`PresetsPerModeBase.cs`:483, :490; `SaveHelper` is `ValuesStorage`,
    `SaveHelper.cs`:33).
  - **At race start CM applies them by copying the chosen preset file over AC's live cfg file and adding `[__EXTRA_CM]` `CAR_SPECIFIC`
    and `PRESET_OVERRIDE`** (`PresetsPerModeBase.cs`:315-326).
  - So a race the hub starts gets none of these rules unless the hub applies them itself. A race CM starts may overwrite AC cfg the hub
    has just written.

## Custom Shaders Patch tab (`SettingsShadersPatch.xaml`, model `AcManager.Tools/Miscellaneous/PatchSettingsModel.cs`): structure only

Every setting here is **CSP**: his 01:44 keeps it out for now. Its structure:

- **State switch** (:17, `MainModel.Mode`): not installed · installed with no configs · ready.
- **Left list of pages** (:72), in two groups:
  - seven fixed pages, in order (`PatchSettingsModel.cs`:508-522): About & Updates · Cars configs · Cars textures · Cars VAO · Tracks
    configs · Tracks VAO · Backgrounds. Each is a page of its own under `Pages/ShadersPatch/`;
  - **one page per CSP config file**, built at run time. The pages are not in CM's source; CSP ships them:
    - the form: every `*.ini` in `<AC>\extension\config\`, except `data_*` (`PatchSettingsModel.cs`:82, :352-357; the folder is
      `extension`, `PatchHelper.cs`:27);
    - the values: `Documents\Assetto Corsa\cfg\extension\<same file>.ini`, **only the keys that differ from the default**
      (`SaveOnlyNonDefault`, :359; the path, :401 and `PatchHelper.cs`:98);
    - a section can belong to another page by a `; module: <name>` comment in the form (`PatchSettingsModel.cs`:402-410).
- **Presets**: "Custom Shaders Patch Presets", `.ini` files (`PatchSettingsModel.cs`:560), CSP's settings as one preset.
- **Share link** for one page's settings (:183).
- For the hub, later: CSP's settings are user overrides in AC's Documents `cfg\extension\`, the same place CSP itself reads. So the hub
  could show them the way CM does, from CSP's own forms, when his word lets CSP in.

## For the hub (opinion)

- **The SAFE writes** are AC's files. The hub can carry them as its own settings pages:
  - `cfg\replay.ini` (Replays, AC settings), `cfg\launcher.ini` `LANGUAGE`, `cfg\gameplay.ini` (Python on/off), `cfg\python.ini`
    (each app on/off) and `cfg\acos.ini` (app windows) in Documents;
  - `system\cfg\assetto_corsa.ini` (developer apps), `damage_displayer.ini` and `fanatec.ini` `[SETTINGS]` in the install folder;
  - each Python app's own ini, by its `_defaults.ini` form.
  - That is everything on the AC side here, with A's seven pages.
- **CM's own tab is CM-OWN, whole.** It is how CM behaves (its look, its updates, its content folders, its online lobbies, its drive
  options), kept in its private `Values.data`.
  - The hub "copying everything" here can only mean mirroring the pages, linking each to CM's own page or opening CM there. Writing
    `Values.data` would be writing another program's private store.
  - The hub's own section ("our own section for the hub settings", his 06:49) sits beside it.
- **Presets per mode** is the one CM-OWN piece that changes AC's files at race start. Whichever app starts the race decides which
  presets are live. That is a choice to put to him before P1.

## Not mapped, said plainly

- **The seven fixed CSP pages** (About & Updates … Backgrounds): named only. They are CSP's data tools, not settings.
- **Where `AppearanceManager`'s toggles and `FancyHintsService` keep their values** (marked "not traced" above). They are CM's own UI
  state either way.
- **The keys inside each Python app's and each CSP config's ini**: they come from the app's and CSP's own form files, not CM's source.
- **`SettingsDev`, `SettingsDebug`, `SettingsLive`**: not in the menu (`SettingsPage.xaml`:16, and absent).
- **The drive screen itself**: A's (Quick drive modes) and B's (the rest), by the order.
