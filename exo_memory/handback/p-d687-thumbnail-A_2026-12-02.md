# D687 Part 2, pane A: the Light thumbnail in the builder's export

Packet: `exo_memory/loop/packet_t180_light_thumbnail_and_smooth_2026-12-02.md` Part 2 (rulings "Ruled 10:1x", "Cut down 10:3x" at
e4561173); the chair's ring of 2026-12-02T16:33:26Z. Design: C's `p-d687-cm-thumbnail-read-C_2026-12-02.md` §3-§4. Tier: by his
10:32 word, light checks (one new test, the byte-equal check, one picture round; no mutation harness; full suite at the release).

## 1. What landed on the branch

    checked: git ls-remote origin refs/heads/d687-light-thumbnail-a → b8bf5a25d4dff45051ca1b0f54b3c81da5382a60 (= HEAD, 16:57Z + one changelog fix)

Builder branch `d687-light-thumbnail-a`, off t180 main 2406936, worktree `C:/consonance-scratch/a-d687/wt`. Two commits:
5e1cf25 (the work) and b8bf5a2 (the changelog says which export writes the 1.1 MB file, §3). Pushed after the keyscan (0 hits on
804 added lines and on both commit bodies), the credential regex (0), the e-mail (0), local paths (0), privacyScan (exit 0) and the
push-gate hook. No build, no install.

- `src/export/lightmap.js`: P's module, taken from `C:/consonance-scratch/p-d687/lightmap.js` (the 10:32 file, 31,013 B, sha256
  ff634409…). **One change:** line 90's comment named an installed track (by its folder name), now "one installed track", because track names
  stay out of committed files. So the committed copy's sha differs from P's by that one comment word. **P's later file (multi-line
  layout, framing) is still owed: taking it is a re-copy plus that same word.**
- `src/export/softcanvas.js` (new): the canvas calls P's `paint()` makes for a road with no car, in plain JS. It covers
  beginPath/moveTo/lineTo/closePath/arc, stroke (round joins, round or butt caps), fillRect, save/restore, setTransform (an even
  scale and a move only), drawImage of another SoftCanvas at a whole pixel, and compositing source-over, destination-in,
  destination-out and lighter. Anything else (a fill of a path, a gradient, a shadow, a skewed transform) throws by name. Edges are
  antialiased by distance coverage. One stroked path is one shape (coverage is the max over its pieces, so overlaps are not laid
  twice). Colour is premultiplied float.
- `src/export/lightthumb.js` (new): `lightRgba(road, w, h)`. It takes the build's path (`b.path` samples: the exact centreline and
  heights), turns it into the overlay's map shape `[x, z, h]`, picks the view by the overlay's rule (`chooseView`, a line-for-line
  port of stream-overlay `mapmaker.py` choose_view, clutter, project and resample), and runs `LightMap.layout` and `LightMap.paint`
  at 2× (1460 × 768). It then shrinks by a 2 × 2 box mean, which is the 10:06 amendment's render-big-then-box.
- `src/export/trackfiles.js`: `outlinePng(scene, road)`. With a road it writes the Light drawing at **730 × 384** on transparent;
  with none (hand-made scenes in tests) it is the white silhouette as before. `writeTrackFiles(..., { road })`.
  `previewPng` is untouched.
- `src/export/fromwords.js`: `writeTrackFiles` gets `road: b.path` (the app's export and the CLI both go through here).
- `src/export/layouts.js:77`: each layout's `ui/<L>/outline.png` from its own `b.path`.
- `test/trackfiles.test.js`: **the one new test** (§2). `app/test/export-isolated.test.js` and `-page.test.js`: both pins amended by
  name (§2). CHANGELOG [Unreleased] ### Changed; MAP.md lines for the three modules.

## 2. Checks

**The new test** (`test/trackfiles.test.js`, "with the road, outline.png is a Light drawing at 730×384 on transparent, and the same
track writes the same bytes twice"): a 480 m open road with a turn and a climb, exported twice through `writeTrackFiles`. The two
outline.png are equal bytes, 730 × 384, transparent corners, more than 2,000 drawn pixels, part-transparent edges, more than 50 colours.

    checked: node --test test/trackfiles.test.js → tests 16, pass 16, fail 0

    inferred: red on base 2406936 (outlinePng ignores a road there and writes 365 × 192); not run.

**Every other exported file is the same bytes** (the existing check: export-isolated row 1's two exports, the textured pit lap and
the open TEST run). I built both exports on base 2406936 and on the branch and compared them file by file
(`$SO/d687_lappin.js <tree>`, which runs the test file's own helpers):

    checked: diff d687_lap.base.out d687_lap.wt.out → 2 lines differ of 21: lap ui/outline.png 280600 629e735e… → 1121817 ae2d2cef…;
             open ui/outline.png 280600 d0dbdaf3… → 1121817 14bc8bac…. Every other file (lap 9 of 10, open 10 of 11) the same bytes.

Pins amended by name: lap `a5eef6d390282bc0` → `851bc1bd9cfe247e`, open `8c49973d829104e6` → `6faf0d606aa4a324`
(read with `PRINT_D437B=1 … --test-name-pattern="row 1"`).

**Touched tests**, under heavy-run ("A D687 touched tests", belownormal), 10 files: test/trackfiles, export-layouts-set,
export-layouts, export_catch, export_grip, export_words; app/test/export-isolated, export-isolated-page, export, layoutsexport.

    checked: $SO/d687_touched.tap → tests 90, pass 90, fail 0, skipped 0, cancelled 0

No mutation harness (his word). The full suite runs once, at the release.

**Same bytes twice** on fixtures, in node: F7, F1 and ELYSIUM each `true` (outlinePng twice, `.equals`).

## 3. Size and file size

- **730 × 384**, RGBA, transparent background. Drawn at 1460 × 768, box-halved.
- **From the app: 1,121,817 bytes**, was 280,600 (export-isolated's file list above). The packet's 1,121,664 is the raw pixels plus
  filter bytes; the 153 more are the PNG signature, the chunks, and zlib's stored-block headers. That is the page shim's writer,
  which stores without compression.
- **In node the same picture compresses:** ELYSIUM 81,901 B, F1 37,659 B, F7 3,741 B. **Correction to my own first commit:** its
  changelog said "about 1.1 MB" without saying that is the app's. b8bf5a2 fixes it.
- Time in node on D, while other seats ran: F7 54 ms, F1 95 ms, ELYSIUM 389 ms (13,799 points).

      inferred: not timing figures (no quiet window), only orders of size

## 4. The view and the width

- **Width:** lightmap.js's own rule, `k = max(0.55, min(w, h)/420)`, here 0.914, times its density factor. I did not change it.
- **View:** the overlay's rule, ported. **It matches the overlay:** on P's ELYSIUM map points (`p-d687/data/elysium.json`) my
  `chooseView` gives yaw 330, tilt 50, the view that file carries.

      checked: node dbg.js → my view on P pts {"yaw":330,"tilt":50}; P's file view {"yaw":330,"tilt":50}

- **On the builder's own ELYSIUM road the rule keeps it flat**, and that is the rule, not a bug: flat clutter 0.614, best tilt 0.467
  at yaw 330 / tilt 50. The drop is 0.147 (≥ 0.10 passes), but 0.467 > 0.7 × 0.614 = 0.430 fails.

      checked: node dbg.js → flat 0.614 best tilted 0.467 at 330 50

  P's points are a different road (z −698..1800 against the fixture's −901..1800; the same x), so the two inputs differ, not the
  port. All four fixtures I drew came out flat.
- **Jumps:** the path's samples include a jump's flight (F7: 36 of 197 are 'gap'), and it is drawn as road, one continuous line. I
  did not split it into strokes; the shape lightmap.js draws from a line is the overlay's own.
- **Open lines** get P's start circle and end square; closed laps get the tick across the start.

## 5. The picture (the one round)

`exo_memory/handback/p-d687-thumbnail-A_2026-12-02_evidence/` (pictures untracked, as before):

- `outline_elysium_fixture.png`: the ELYSIUM fixture's outline.png exactly as written (transparent).
- `sheet_light_vs_silhouette.png`: three tracks (ELYSIUM, the F1 bowl lap, the open tube-cases run). For each, the Light outline.png
  at full size on CM's preview backdrop (24, 26, 30). Below it, **at 24 px tall: today's white silhouette, then the Light drawing**,
  and the same pair zoomed 4×.

**What the 24 px row shows, for his taste:** at 24 px the Light drawing is much fainter than the white silhouette. Its lines are
sized for 730 × 384, so at 1/16 the core is a fraction of a pixel and mostly the dim shade and glow remain. The silhouette is
solid white. The Light drawing is also turned to fill the landscape frame (lightmap.js's rotation rule), where the silhouette was
upright as CM fit it. If he wants it bolder small, the lever is lightmap.js's widths (P's), or a heavier small-size render. I did
neither: it is his call.

## 6. For whoever lands it

- **This and D685 (da00342) both move export-isolated's open pin** from `8c49973d829104e6`: D685 through ai/fast_lane.ai, this
  through ui/outline.png. Landing both needs the open pin re-read on the merged tree (`PRINT_D437B=1`); the lap pin moves only here.
- When P's later lightmap.js lands: re-copy, replace the track name in line 90's comment again, and re-run test/trackfiles plus
  export-isolated row 1. The outline bytes and so both pins will move again if the look changed.

## 7. Corrections

- My first softcanvas drew a dot for a lone `moveTo`, which closePath leaves behind. On a canvas a bare moveTo draws nothing. Fixed
  before any run.
- The changelog's file size (§3), fixed in b8bf5a2.
- The track name in P's comment (§1), caught by reading the file before the commit, not by a scan (the keyscan does not carry it).

Scripts (scratch, `$SO` = this seat's scratchpad): `$SO/d687_lappin.js`, `$SO/d687_touched.tap`, `C:/consonance-scratch/a-d687/{dbg.js,pic.js,sheet.js}`.

## 8. Correction (17:00Z): P's final module is the one on the branch

§1 and §6 said P's later lightmap.js (multi-line layout, framing) was still owed. That is wrong. The chair's ring of 16:34:57Z
(delivered 16:59Z) names P's final module, `exo_memory/handback/p-d687-light-smooth-P_2026-12-02_evidence/module/lightmap.js`, and it
is byte-identical to the file I took:

    checked: cmp <P's evidence module> C:/consonance-scratch/p-d687/lightmap.js → identical; both 444 lines, sha256 ff6344099bb638789a12…
    checked: diff (CR stripped) <P's evidence module> src/export/lightmap.js on b8bf5a2 → line 90 only (the track name in the comment, §1)

So the branch carries P's final module, with multi-line layout, framing and paintCar, already. Nothing is owed from P, and the
branch does not change.
