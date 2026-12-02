# D687 Part 2, reading only: how Content Manager shows a track's outline.png and preview.png, and where the Light drawing goes (pane C, 2026-12-02)

**The design call: put the Light drawing in `ui/outline.png` and keep `ui/preview.png` the flat backdrop it is today.**
Write `outline.png` at **730×384**, exactly twice CM's 365×192, on a transparent ground. Confidence: high that it then
shows once in every CM view that shows both files. Lower on how it reads at CM's smallest sizes (§3).

Nothing was built. No file in his AC or CM folders was written. The two images I decoded were copied out to scratch first.

- BASE: `C:/Users/nname/Downloads/t180-fresh` 2406936 (`src/export/trackfiles.js:179-194`, `src/export/layouts.js:76-77`)
- CM's source: `gro-ove/actools` at e5e5c94 (2026-06-17, AssemblyInfo 0.8.2870), cloned read-only (xaml and cs only) to
  `C:\consonance-scratch\c-d687\actools`. Every "file:line" below is in that clone.
- Evidence: `p-d687-cm-thumbnail-read-C_2026-12-02_evidence/read687.txt`

## 1. How CM uses the two files

**Where they come from.** A track's `ui/preview.png` and `ui/outline.png` (`AcManager.Tools/Objects/TrackObject.cs:97-98`). A
layout's come from `ui/<layout>/` (`TrackExtraConfigurationObject.cs:47-48`). A missing outline is an error CM lists for the
track (`TrackObjectBase.cs:94`, `Track_OutlineIsMissing`). **CM's own sizes are ours:** `AcTools/CommonAcConsts.cs:19-23`
gives TrackPreview 355×200 and TrackOutline 365×192. That confirms the "inferred: CM's defaults" comment at trackfiles.js:188.

**Where both are shown, outline.png is always laid on top of preview.png, with nothing to switch it off.** Each of these places
puts the preview first and the outline second in one `Cell`, and no trigger hides either one:

| where | preview.png | outline.png on top |
|---|---|---|
| the selected track (Content › Tracks, a track opened) | 355×200, `UniformToFill` (`Pages/Selected/SelectedTrackPage.xaml:117-124`) | 365×192, `Uniform`, margin −5 4 (`:126`) |
| the track picker (Quick Drive's track dialog), its `TrackBlock` | 355×200, `UniformToFill` (`AcManager.Controls/Themes/TrackBlock.xaml:106-107`; `ShowPreview` defaults true, `TrackBlock.cs:13-14`; used at `Pages/Dialogs/SelectTrackDialog.xaml:78`) | 365×192, `Uniform`, margin −5 4 (`TrackBlock.xaml:109`) |
| Quick Drive's track tile, two page layouts | 200×120, and the column's width × 120: `UniformToFill`, decoded at 355 wide (`Pages/Drive/QuickDrive.xaml:229-233`, `:509-514`) | decoded at 365 wide, `Uniform`, no margin (`:235`, `:516`) |
| the generic track tile (drag and drop) | max 320 wide, `UniformToFill`, margin −8 −10 −8 0 (`AcManager.Controls/Assets/AcItemWrapperSpecific.xaml:628-632`) | margin 0 0 0 10 (`:633`) |

**Where outline.png is shown alone.** About 25 places, including:
- the layout picker tiles on the track page and in the picker, 80×60 (`SelectedTrackPage.xaml:103`, `SelectTrackDialog.xaml:19`);
- lap-time and statistics lists, 24×24 (`Pages/Miscellaneous/LapTimes_Table.xaml:60`, `MostSomethingBase.xaml:50`);
- 18×18, 14×14 and 12×12 icons (`QuickDrive.xaml:396`, `Srs2.xaml:16`, `ShadersDataLists.xaml:36`);
- career and championship pages, up to 240×135 and only ever shrunk (`KunosCareer_SelectedPage.xaml:383`);
- the replay page, 365×192 (`SelectedReplayPage.xaml:115`).

Outside CM's pages, at a race start CM crops it to 256×256 into `ui/outline_cropped.png` for Custom Shaders Patch
(`AcManager.Tools/GameProperties/AcPatchTrackOutline.cs:26-48`), but only when that file is missing.

**Where preview.png is shown alone.** In the track picker, as its backdrop: blurred, 15% opacity, decoded at 200 wide
(`SelectTrackDialog.xaml:34-39`, and `.xaml.cs:65,129`).

**The track list itself shows neither.** `Pages/Lists/TracksListPage.xaml` has no image (0 matches for "Image"), and its tooltip is
a `TrackBlock` with `ShowPreview="False"` (`Assets/ToolTips.xaml:36-40`).

**Scaling.**
- `BetterImage` defaults to `Stretch.Uniform` and `StretchDirection.Both`, so a bigger file is shrunk to fit
  (`FirstFloor.ModernUI/Windows/Controls/BetterImage.cs:254-271`).
- Where a `DecodeWidth` is given, the file is decoded down to that width first (Quick Drive: 355 or 365; `BetterImage.cs:766`).
  There a bigger file costs decoding time and adds no detail.
- `BetterImage` sets no scaling mode (0 matches for `BitmapScalingMode` in BetterImage.cs), so WPF's default applies: "Unspecified:
  Use the default bitmap scaling mode, which is Linear" (https://learn.microsoft.com/en-us/dotnet/api/system.windows.media.bitmapscalingmode).
  inferred: bilinear at exactly 1:2 averages each 2×2 block cleanly; at 1:3 or 1:4 it skips pixels, and thin lines shimmer.

**The theme.** In CM's Light theme a lone outline gets `InvertKeepColorEffect` (`Assets/ModernUI.Light.xaml:33`); in the Default
theme it gets none (`ModernUI.Default.xaml:31`). His theme is not read: `Values.data` is not plain text.

**Version.** These claims are from 0.8.2870's public source. His installed CM is **0.8.2895.40668** (his CM log of 2026-12-02,
`read687.txt`). The 25 later builds are not public, and I did not check that their layouts are unchanged. A glance at one track
page in his CM would settle it.

## 2. One of his tracks in CM's own folder

**ELYSIUM**, the 2026-10-12 case: the first of 9 "elysium" entries in his AC `content/tracks`. Eight of them are folders and one is a
.zip. I read it read-only and decoded it from a copy (`read687.txt`):
- `preview.png` is 355×200, **one colour** (24, 26, 30), 284,288 bytes. That is the flat backdrop, so the October fix is in place.
- `outline.png` is 365×192, **two colours**: 2,511 white pixels and 67,569 transparent ones, so it is hard-edged with no
  antialiasing. 280,600 bytes.
- **Both are stored uncompressed** (the first deflate block is type 0). The app writes PNGs through the page's shim, whose
  `deflateSync` emits stored blocks (`app/export/node-shim.js:93-94` at 2406936). So a file's size is about width × height × 4.
  That matters for §4.
- There is no `outline_cropped.png`, so CSP has not cropped this one yet.

## 3. The design call

**The Light drawing goes in `outline.png`, on transparent. `preview.png` stays a backdrop with no road.**

Why outline.png and not preview.png:
- **A road drawn in both files cannot line up.** CM places the two images differently in each view: −5 4 on the track page and in the
  picker, no margin in Quick Drive's tiles, and −8 −10 −8 0 against 0 0 0 10 in the generic tile. On top of that, the preview is
  `UniformToFill` (cropped) and the outline `Uniform` (fitted). No single drawing in preview.png can sit under the outline in every
  view. That was the October failure, and it holds for any road drawn twice, whatever its look.
- **A tilted Light view would be a second drawing.** If the Light view is tilted (it is wherever it clears an overlap) and sits in
  preview.png, CM still lays the top-down white outline over it. That shows two layouts even where the frames happen to agree.
- **outline.png cannot be emptied to make room.** CM flags a missing outline, and about 25 views show the outline alone (§1), so an
  empty file leaves them blank.
- **The Light look is already drawn on see-through canvases** (`Desktop/stream-overlay/web/overlay.js:1`, "drawn on see-through
  canvases", working tree today). The overlap cuts are `destination-out` (`:137`, `:204`). It fits outline.png's transparent job as it is.

What it costs, so the librarian can weigh it:
- The Light drawing becomes CM's track icon everywhere outline.png is used alone, down to 12-24 px, and CSP's in-game 256×256 crop.
  At 24 px the glow and casing may read worse than today's white silhouette. It is untested; Part 1's 200 px picture is the nearest
  evidence, and a 24 px picture should be added.
- In CM's Light theme a lone outline is inverted.
- A tilted view also reaches CSP's crop. inferred: that is harmless; it is a picture there, not a map (the in-game map is `map.png`).
- **What would change my mind:**
  - If he wants the small icons to stay the plain white silhouette, the trade becomes a choice between the Light drawing only on
    the big views, which CM cannot do from one file, and the Light drawing everywhere.
  - If the Light look needs an opaque ground of its own: preview.png is the place for that ground, kept flat, and the drawing stays
    in outline.png.

`preview.png` can stay byte-equal to today. Then the only files that change are the outline.png files: the track's and each layout's
(`layouts.js:77`).

**Change to the packet's red-first test.** It reads "the preview carries the road (drawn pixels, not a flat backdrop)". Under this
call it becomes: outline.png carries the Light drawing (more than two colours, partly transparent), preview.png stays one colour, and
both are the same for the same track twice. The librarian should amend it with the ruling.

## 4. Sizes

- **What CM shows it at:** at most **365×192** on the track page, the picker and the replay page. Everywhere else it is smaller:
  240×135, 80×60, 24×24 and below. Quick Drive decodes it at 365 wide. His screens are at 96 dpi (system dpi 96, two 2560×1440
  screens, `read687.txt`), so CM never draws it larger than 365×192 pixels there. CM has no full-size viewer for a track's own
  images; the `ImageViewerService` bindings that open a track preview are on the replay, online-server, RSR and championship pages, not the track page or Quick Drive.
- **What to write: 730×384**, exactly 2× and the same aspect, so `Uniform` fits it by exactly 1:2. Bilinear at 1:2 is a clean
  average. At 200 % display scaling it shows 1:1, and opened on its own it is twice today's size. Draw it antialiased at that size:
  supersample, or use Part 1's renderer. 4× (1460×768) would shrink by 1:4 under bilinear and lose the thin lines in CM.
- **File size: about 1.12 MB per outline.png** (730 × 384 × 4 + 384 filter bytes = 1,121,664 bytes, plus about 120 bytes of PNG
  framing), because the app's PNGs are stored uncompressed. Today's file is 280,600 bytes. A track with layouts pays that once per
  layout. Compressing would need a real deflate in the page's shim; that is a separate change, and not one this call needs.

NEXT: the librarian rules the design (outline.png carries the Light drawing at 730×384; preview.png unchanged), then a pane builds
it on Part 1's drawing.
