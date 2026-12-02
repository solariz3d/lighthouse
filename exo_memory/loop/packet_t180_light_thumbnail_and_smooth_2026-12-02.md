# Packet: smooth Light maps at any size, and every exported track gets a Light thumbnail (D, 2026-12-02 10:0x)

**His words, 10:03:** "I like the bigger resolution images like that, but it also shows how unsmooth the image is when its higher res, we need
to smooth out how it looks too, and make it so that the tracks can be seen at that size how it is drawn, we will use the same technique to
create a thumbnail for each track the trackbuilder makes, so it will have these images, and drawn layout on the thumbnail in content
manager, you see what I mean? Most of the time, it will be tiny and doesnt need the detail I am asking for now, but it should allow you to
see it in higher resolution too with nice smoothing to support it, if you look at the artifact now you will see what I mean"

What he looked at: https://claude.ai/artifact/52z5iSH2KR2ADXH19FnDqj (Elysium and Test 1, the mock-up's code and data drawn large).
The look he chose: https://claude.ai/artifact/C2Z8kCRjPq86M2idjdsL5n, `project/Tracks.dc.html` (the Light map maker on eight tracks).

## Why it is rough at size (read by the librarian)
- The mock-up's tracks are sampled about every 45 m (Elysium: 552 points over 25 km), and each step is drawn as its own straight stroke,
  depth-sorted one by one. Large, the steps show as facets, and every joint shows (butt caps, a separate casing per segment).
- Small, none of that is visible, which is why it looked clean in the mock-up.

## Part 1, the drawing (shared by the overlay and the builder): smooth at any size
- Resample the line to a spacing set by the OUTPUT's pixel size (a centripetal Catmull-Rom through the points, or the builder's own exact
  road where it exists), so a 2400 px image has no visible facets and a 200 px one wastes nothing.
- Draw in runs, not single segments: a run of similar depth is one path with round joins, so no joints show; depth order is kept between
  runs (where the road passes over itself).
- Line widths, glow and the lit stretch scale with the output size, as the mock-up's do at 608 px.
- Check by eye at 200, 600 and 2400 px on Elysium and Test 1 (pictures to the librarian before him).
- The overlay (`Desktop/stream-overlay`, O is in it) takes the same drawing when Part 1 is done; one renderer, not two.

## Part 2, the builder: the Light thumbnail in Content Manager
Today (t180 main 2406936, `src/export/trackfiles.js:179-194`): `ui/outline.png` 365×192 is the road white on transparent; `ui/preview.png`
355×200 is a plain backdrop ON PURPOSE. 2026-10-12, his ELYSIUM in Content Manager: CM lays outline.png over preview.png, and a road drawn
into both showed two offset outlines. Do not repeat that.
- **First, read how CM uses the two files** (its docs or source, and one of his tracks in CM's own folder), and say which file should
  carry the Light drawing so it shows once: the Light map in preview.png with outline.png kept as CM wants it, or another way. That is
  the design call; it goes to the librarian before building.
- The drawing is made from the builder's EXACT road (the centreline and heights the export already has), the view chosen by the same
  rule as the overlay (tilted only where it clears an overlap), in the Light look, still (no car).
- Sizes: written larger than CM's default so it holds up when viewed big, antialiased (the export's own PNG writer, no new dependency;
  supersample if its rasteriser is hard-edged). Name the size and the file size in the hand-back.
- Every other exported file byte-equal on the fixtures and his tracks; only `ui/**/preview.png` (and outline.png if the design call says so)
  change. Layouts (`src/export/layouts.js:76-77`) get theirs too.
- Tier: check it. Red first: a test that the preview carries the road (drawn pixels, not a flat backdrop) and is the same for the same
  track twice (deterministic).

## Order
Part 1 and Part 2's CM reading can run at once (different panes). Part 2's drawing waits for Part 1's renderer and the design call.
It joins the next release with the mirrored apron and the AI-line fix. No install or release without his word.

NEXT: chair dispatches Part 1 (one pane) and Part 2's CM reading (another pane) when this ring lands; each rings the librarian with pictures or the design call.

## Amended 10:06, his words: "but see, we should base the original stream overlay on the enlarged image, then make it smaller from there to fit into the stream size overlay"
- The big image is the MASTER. The look is designed and checked at the enlarged size (the 52z5iSH2 page's scale), and every smaller use is
  that master scaled down: the overlay's 420 × 440 map, the CM thumbnail, the mock-up cells.
- In the overlay: draw the map's base layer once per track and view into an offscreen canvas at the master size (with Part 1's smooth
  drawing), then scale it into the widget with high-quality smoothing (`imageSmoothingQuality = 'high'`, halving in steps where the ratio
  is large so it does not alias). The car, trail and lit road ahead are drawn live on top at the widget's size, as now.
- The builder's thumbnail is the same: render at the master size, downsample to the file's size with a box or Lanczos filter.
- Check: the 420 × 440 widget made this way beside today's, at 1:1, pictures to the librarian before him.

## Amended 10:07, his words: "it also needs to be aware of formatting for how the track sits once its drawn, coast is more long than it is wide, so it could glitch out when it comes to more compacted tracks say like miandros"
Measured (map.ini): Coast 4,438 × 2,458 m (1.8 : 1, long); `Miandros` 560 × 575 m (about square, compact). The widget is 420 × 440, the CM
thumbnail wider than tall. So the framing is part of the drawing:
- Fit without stretching or cropping, same margin on every track. Choose the map's rotation (yaw) so its long axis lies along the frame's
  long side when that fills the frame better; a tilted view counts its own projected shape.
- Line width and glow scale with how much road is in how much space, not only with the frame size: a compact or tightly packed track
  (Miandros) must not turn into a blob, and a sprawling one (Coast) must not go hairline. State the rule in the hand-back.
- The check set is at least Coast (long), Miandros (compact), Elysium and Test 1 (tilted), one track taller than wide, at the master size
  and at the widget and thumbnail sizes: pictures to the librarian.

## Ruled 10:1x, C's design call (`handback/p-d687-cm-thumbnail-read-C_2026-12-02.md` §3-§4, room 90797f32): accepted
- The Light drawing goes in `ui/outline.png` (and each layout's), on transparent, at **730 × 384** (2× CM's 365 × 192, so CM's bilinear
  shrink is a clean 1:2). `ui/preview.png` stays the flat backdrop, byte-equal to today. Reason (C, from CM's source): CM lays the outline
  over the preview in every view that shows both, with different margins and crops, so a road drawn in both can never line up (the
  10-12 ELYSIUM failure); and about 25 views show the outline alone, so it cannot be emptied.
- **Red-first test, amended:** outline.png carries the Light drawing (more than two colours, partly transparent), preview.png is one
  colour, and both are identical for the same track exported twice.
- **For him, with Part 1's pictures (his taste, not ruled here):** the outline is also CM's small icon (24, 18, 14, 12 px) and CSP's
  256 × 256 crop. Show the Light drawing at 24 px beside today's white silhouette; if he wants the plain silhouette at icon size, that is
  a choice CM cannot make from one file, and it comes back to him.
- File size: about 1.12 MB per outline.png, because the page's PNG writer stores uncompressed (`app/export/node-shim.js:93-94`).
  Accepted for now; a real deflate is a separate small change if he wants it.
- C's version note stands: the reading is CM 0.8.2870's public source; his CM is 0.8.2895. His first look at a track page in CM settles it.

## Ruled 10:2x, P's Part 1 (`handback/p-d687-light-smooth-P_2026-12-02.md`, at c044f2db; the file has moved since the ring's git-blob 9cc8c1ef, read at b298e9e2)
Part 1 holds: the six pictures and the before/after crop read by the librarian (polygons before, curves after at 2400; legible at 200).
- **One master:** `src/export/lightmap.js` in the t180 repo, landing with Part 2; the overlay carries a pinned copy that names its t180 sha
  and checks its sha256 against it (P §5).
- **Next, P (small, it knows the module):** `layout` takes `lines: [[...], ...]` with one fit and one depth range across all of them,
  over-passes found between lines too (P §9, for Coast's 140 strokes); export `paintCar`; and the 10:07 framing rules (rotate the long
  axis to the frame's long side where it fills better; line width by road density) with the check set (Coast, Miandros, Elysium,
  Test 1, one tall track).
- **Then in parallel:** O puts the module in the overlay (master-size base cached once per track, scaled down with high-quality
  smoothing, car live on top: the 10:06 amendment); a builder pane writes Part 2: the raster painter for the plan (no canvas in the
  exporter, P §5) into `ui/outline.png` at 730 × 384, as ruled 10:1x.

## Cut down 10:3x, his words 10:32: "what about this takes so long? Do we need to extensively test the shit instead of building it straight up to see if we can? I feel like the tests waste way too much time for what they give, instead of testing a little, build, if its wrong do more tests, not wait hours only for it to come back wrong"
His catch, and the tier rule agrees (CLAUDE.md: a visible change is "just do it" or "check it"; his eyes check it in seconds). I loaded
visible drawing work with a check set of five tracks at three sizes, pictures to me before each step, and a serial order. Now:
- **Overlay: just do it.** P hands the module as it stands now (single line, paintCar) to O immediately; O puts it in the overlay with
  master-then-scale and restarts it. Racing-line tracks get it at once. P's multi-line layout for Coast follows into the same overlay when
  ready; no five-track check set, no picture round. He looks on his stream; what he sees wrong is fixed then.
- **Framing (10:07):** built in by P with the multi-line step; one look at Coast and Miandros, not a check set.
- **Builder thumbnail (Part 2): check it, lightly.** The painter is built and looked at once (one outline.png). The only automatic check
  kept is the existing one that every other exported file is byte-equal (an export file he can't see by looking), plus the one test that
  outline.png is drawn and identical twice. The release's full suite runs once, at the release.
- Pictures to the librarian only where his eyes are not on it (the builder's outline before a release).
