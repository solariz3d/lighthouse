# D687 Part 1: the Light drawing, smooth at any size (pane P, machine D, 2026-12-02)

Packet: `exo_memory/loop/packet_t180_light_thumbnail_and_smooth_2026-12-02.md` (61c4ef62; the ruling on Part 2 added at
26a770e3b). Tier: check it (visible). Room base 26a770e3b. Nothing on G:, no build, no install, nothing written to
the stream-overlay folder (O's, D686), no game or builder launched.

His words this answers (10:03): *"we need to smooth out how it looks too, and make it so that the tracks can be seen at
that size how it is drawn ... Most of the time, it will be tiny and doesnt need the detail I am asking for now, but it
should allow you to see it in higher resolution too with nice smoothing to support it"*.

## 1. The verdict

**The smoothing holds the look at 2400 px.** I looked at every picture whole and at 4× crops of the crossings: the
curves have no facets, the joins are round, and over-passes show no seams. At 200 px the drawing is still legible at
the size floor (k = 0.55). At that size the lit stretch is only a few pixels long, which is what "tiny" should give.

Evidence (all in `exo_memory/handback/p-d687-light-smooth-P_2026-12-02_evidence/`):

| picture | file | bytes |
|---|---|---|
| Elysium 200 | `elysium_200_new_car.png` | 34,647 |
| Elysium 600 | `elysium_600_new_car.png` | 184,489 |
| Elysium 2400 | `elysium_2400_new_car.png` | 1,020,519 |
| Test 1 200 | `test1_200_new_car.png` | 22,896 |
| Test 1 600 | `test1_600_new_car.png` | 120,310 |
| Test 1 2400 | `test1_2400_new_car.png` | 700,130 |
| before, 520 px crop of Elysium 2400 (today's overlay drawing) | `elysium_2400_old_crop100-1150-520-520.png` | 108,924 |
| after, the same crop | `elysium_2400_new_crop100-1150-520-520.png` | 97,384 |

checked: `ls -la` and `sha256sum` over the evidence folder at 16:17Z → the sizes above; 2.3 MB in all.

The first six are the order's six pictures. Each has a still car at 37 % of the line, at a made-up 210 km/h, with its
lit stretch ahead and 600 m of trail behind. The crop pair is the before and after: today's loops are visible polygons
at 2400 px; the new ones are curves.

The full before-pictures at 2400 px stay in scratch, at `C:\consonance-scratch\p-d687\pics\elysium_2400_old.png` and
`test1_2400_old.png`.

## 2. What this seat could not read

**This seat has no Artifact tool:** `ToolSearch "artifact read"` returned none. So I did not read either artifact named
in the order (52z5iSH2KR2ADXH19FnDqj, what he looked at; C2Z8kCRjPq86M2idjdsL5n `project/Tracks.dc.html`, the chosen
look).

The look was taken instead from the Light drawing as it runs today, the stream overlay's `web/overlay.js` MapWidget,
which I read without editing. Its numbers are carried over unchanged, and they are what the order means by "as the
mock-up's do at 608 px":
- k = max(0.55, min(w,h)/420);
- casing 9.5k cyan at .13, then 6.6k dark at .6;
- core (1.5+1.6·depth)k, coloured from [104,122,134] to [228,240,246] by depth;
- lit stretch 4.4k white, with a 9k glow;
- trail (1+4.5f)k;
- car r 4.5k, ring 10k.

They sit in `LOOK` at the top of the module. **If the chosen artifact differs from the overlay, a seat that can read
it should compare the two and change `LOOK`;** the method below does not depend on those numbers.

## 3. Why the big pictures were rough (the cause)

inferred, from reading `overlay.js` MapWidget and seeing the old pictures:
1. **The line is drawn through its stored points as straight segments.** The stored points are about 45 m apart
   (Elysium 25,044.5 m / 552 points = 45.4 m; Test 1 15,256.9 m / 400 = 38.1 m). At 2400 px a 45 m step is tens of
   pixels, so every loop shows as a polygon.
2. **Each core segment is its own stroke with its own colour.** At size, the round caps show as beads at every
   joint.
3. **Over-passes are erased with a butt-capped stroke 10.5k wide and redrawn segment by segment,** so their ends show
   as square notches.

checked: `node -e` over `data/*.json` → 25044.5 m / 552 pts and 15256.9 m / 400 pts.

## 4. The method (the order's items 1–3)

The module is `C:\consonance-scratch\p-d687\lightmap.js`: 328 lines, sha256 `24ab9a54…3dddee`, UMD
(`module.exports` or `self.LightMap`), with no `require`. It exports `{ layout, paint, stretch, LOOK }`.

1. **Resampled at a spacing set by the output's pixels.** The line is resampled in view space with **centripetal
   Catmull-Rom**, which takes no loops or cusps on uneven spacing.
   - Each piece is measured along its own curve (32 chords).
   - Its steps are placed by arc length, so every step is about 1.5 output pixels at any size.
   - An open road's ends are extended by reflection, so the curve reaches both ends.
   - The fit is computed again on the curve itself, because a curve can bow past its points.

   "The builder's exact road where it exists" means the builder passes its own centreline as `pts`. Densely sampled,
   Catmull-Rom through it is that road.
2. **Drawn in runs, not segments.**
   - The casing is **one path** with round joins (round caps on a lap, butt caps on an open road).
   - The core is cut into runs by depth: 64 bins, so one run is one depth colour.
   - An over-pass is replaced in place: a mask of its stretch is cut out, and the upper road, laid past the mask's
     ends, is added back through the same mask. So the road is continuous through the crossing, with no cap or seam.
   - Over-passes are found with a grid hash over the resampled line (crossings where |Δheight| ≥ 2 m, as today) and
     drawn lowest first, so the depth order holds where the road crosses itself more than once.
3. **Everything scales with k = max(0.55, min(w,h)/420).** That covers the widths, the glow blurs, the lit stretch, the
   trail, the car, and the start and end marks.
   - The trail is drawn as opaque runs on a scratch canvas and then added with `lighter`, so its own overlaps do not
     double up into beads.
   - The lit stretch is one path with a gradient fade.

Figures, from one command: `node -e` calling `layout(map, s, s)` for both tracks and three sizes, then the longest
step between consecutive samples:

| track | size | samples | over-passes | longest step |
|---|---|---|---|---|
| Elysium | 200 | 1,570 | 18 | 1.50 px |
| Elysium | 600 | 4,182 | 19 | 1.50 px |
| Elysium | 2400 | 15,907 | 19 | 1.51 px |
| Test 1 | 200 | 995 | 11 | 1.50 px |
| Test 1 | 600 | 2,621 | 11 | 1.50 px |
| Test 1 | 2400 | 9,865 | 11 | 1.51 px |

Drawing time in headless Chrome, as reported by the page: 10–15 ms at 200 px, 15–21 ms at 600 px, and 38–68 ms at
2400 px with the car. The overlay draws the road once and then only the car on each frame, so the time per frame is the
car's alone. inferred: from how MapWidget caches its layer today; not measured.

Tests: `node --test --test-reporter=tap lightmap.test.js` in `C:\consonance-scratch\p-d687` → tests 4, pass 4, fail 0.
They pin what the pictures cannot show:
- no step longer than 2 px at any size;
- the drawing fits a non-square 730 × 384 output with its pad clear (Part 2's size);
- a map it cannot draw is refused by name (one point, all points equal, zero or NaN size);
- a stretch wraps round a lap and stops at the end of an open road.

## 5. Where the shared module should live, and how each side calls it

**Recommendation: the master lives in the t180 repo, as `src/export/lightmap.js`, and the overlay takes a pinned copy.**
What would change my mind: if O's D686 finds the overlay needs the drawing before Part 2 lands. Then the master starts
in the overlay and moves to t180 with Part 2. Either way there is **one** master, and the copy is checked against it.

**The builder (Part 2).** The ruling (26a770e3b) puts the drawing in `ui/outline.png`, at 730 × 384 on transparent.
- **The exporter cannot use a canvas.** It runs unchanged in Node and in the webview through `app/export/node-shim.js`,
  whose loader refuses any module it does not supply, and it has no canvas.
  checked: `git show origin/main:app/export/node-shim.js` in the t180 checkout (origin/main 5f4924e), lines 1-17.
- So the builder calls the **pure half only**: `LightMap.layout(map, 730, 384)`. `map` is
  `{ pts: [[x, y, height], …], open, view: { yaw, tilt } }`, taken from the builder's own road.
- It then needs a **raster painter for the plan**: the same casing, core runs and over-pass order, painted into an RGBA
  `Buffer` and handed to the existing `encodePng`. A distance-to-segment coverage stroke is the natural fit. That gives
  Node, the tests and the app the same bytes.
- **That painter is not written here.** It is Part 2's, and `paint()` in this module is Canvas2D only.
- The view for a top-down outline is `tilt: 0`. inferred: from the viewer formula (`lightmap.js:41-45`, depth is
  height when tilt is 0); not drawn here.

**The overlay (O).**
- Load the module as a script, which gives `window.LightMap`.
- In MapWidget, replace the line branch with:
  - `plan = LightMap.layout(map, cssW, cssH)`;
  - set the context's transform to the device ratio;
  - `LightMap.paint(g, plan, { ratio: devicePixelRatio })`.
- `opts.canvas(w, h)` is optional; it supplies scratch canvases (`document` is the default).
- **One gap in the API, named for O:** `paint` draws the car only together with the road (`opts.car`), and the overlay
  wants the road cached and only the car drawn on each frame. The car painter needs exporting as `paintCar(g, plan,
  car, opts)`. That is a few lines, left to whoever lands the module, so the shape is decided where it is used.

**Keeping one master.** The overlay's copy carries the t180 sha it came from in its first line. A check in the
overlay compares its sha256 against the file at that t180 sha, so a drift is a red, not a surprise.

## 6. Pictures, how they were made

`node render.js <out dir> <track:size:mode[:car[:crop]]> …` in `C:\consonance-scratch\p-d687` loads `render.html` in
headless Chrome. One page per picture:
- with `--headless=new --mute-audio --disable-gpu`, a fresh profile under the temp folder, removed after each page;
- `windowsHide`;
- page title `zz-headless-test`.

The page paints on a transparent layer, lays it on the backdrop `#0d1218`, and prints a PNG data URL, which the driver
decodes. The `old` mode is MapWidget's line drawing copied unchanged, used only for the before-pictures. It stays in
scratch, not in the room.

The maps:
- **Elysium** is a copy of the overlay's `maps/t180b_elysium.json`.
- **Test 1** was made with the overlay's own `mapmaker` (`racing_line_path`, `load_racing_line`, `make_map(P, 'line')`),
  imported read-only from the overlay folder, over the track's racing line in the AC content folder, which was read and
  not written. That gives 2544 raw points → 400 points, 15,256.9 m, open.

**After the run:**
- TabProxyWindow count 0 at every count taken: seven render runs, four counted before and after, three (the close-up re-draws) after only;
- chrome.exe processes carrying this run's profile: 0;
- leftover profile folders: 0.

checked: `tabproxy-count.ps1` around each run; a `Win32_Process` CommandLine match on `zz-headless-d687` → 0, and the
temp folder listing → 0.

## 7. Corrections (mine, all found before this hand-back)

1. **A pale outline ringed every over-pass** in the first 2400 px picture. I blamed the mask's soft edge first and
   changed the blend to "add" (`lighter`); the outline stayed. A 4× crop showed the real cause: the over-pass piece was
   drawn with its own round caps inside the mask. Fixed by laying the piece past the mask's ends. The add blend is kept,
   because it is the exact blend for a soft mask.
2. **The steps were not 1.5 px.** The first resample set each piece's steps from its chord × 1.15, which gave 2.12 px
   at 2400. Measuring the curve gave 2.28 px, because centripetal Catmull-Rom runs at an uneven speed. Placing the steps
   by arc length gave 1.50–1.51 px. The new test caught both, red then green.
3. **A test I had just written expected the wrong message** for a map whose points are all equal. The module's
   message, "all one point", is the better one, so the test changed. It is my own new test, not an existing one.

## 8. Not done, said plainly

- The raster painter for the builder (§5), which is Part 2's.
- `paintCar` (§5), left to whoever lands the module.
- The artifacts (§2), which were not read.
- No picture at 730 × 384. The layout is tested at that size, not drawn.

BASE: C:\consonance-scratch\p-d681 26a770e3b
NEXT: librarian: read this and the six pictures before he sees them; then, by the packet's plan default, O (the overlay)
and Part 2 (the builder thumbnail) take the drawing, unless this output says otherwise; §9 says otherwise for the overlay's stroke tracks only.

## 9. Amended 16:19Z: O's D686 landed while this was written, and it changes §5 for the overlay

checked: room `8c6b58247` (O, D686 amended) → `exo_memory/handback/p-d686-overlay-minimap-O_2026-12-02.md:169-179`.
The overlay now also draws **stroke maps**, traced from map.png into one open stroke per branch, with heights. That
hand-back's line 221 gives 140 strokes and 21.1 km on its real track.

**This module lays out one line only** (`map.pts`). So for a stroke-source track the overlay cannot take it as it
stands. What it needs:
- `layout` takes `lines: [[…], …]`, each open, with the depth range and fit shared across all of them;
- over-passes are found between strokes as well as within one;
- the casing is one path per stroke.

inferred: the painter needs little change, since it already draws by sample ranges; the work is in `layout`. Not
sized, not started.

The packet's plan default ("the overlay (O) and the builder thumbnail (Part 2) take the drawing, unless the output says
otherwise") therefore holds **for racing-line tracks and for the builder**. For the overlay's stroke tracks it waits on
that multi-line layout, which is a routing call for the chair.

## 10. Amended 16:22Z: the 10:06 amendment, master then scaled (chair 16:07Z, delivered 16:19Z)

His words, 10:06: *"but see, we should base the original stream overlay on the enlarged image, then make it smaller from
there to fit into the stream size overlay"*.

**Verdict: master-then-scale gives the cleanest widget of the three ways tried, and it is the way to build it.**

The check pictures are in `exo_memory/handback/p-d687-light-smooth-P_2026-12-02_evidence/master-then-scale/`:
- **`elysium_420x440_pair.png`, `test1_420x440_pair.png`:** the order's 1:1 check. The top row holds three widgets at 1:1:
  today's, the smooth drawing drawn straight at 420 × 440, and the smooth drawing as master 1680 × 1760 scaled into the
  widget. The bottom row is one box of each at 3×, nearest-neighbour, so the pixels are the real ones.
  - Today's core is speckled with a bead at every joint, and its loops have corners.
  - Drawn straight, the beads are gone.
  - Master-then-scaled has evenly soft edges and a core whose width does not flicker from pixel to pixel.
- `elysium_420x440_widget_car.png`, `test1_420x440_widget_car.png`, and today's `…_old_car.png`: the widgets alone, at
  1:1.
- `elysium_1680x1760_new_car.png`, `test1_1680x1760_new_car.png`: the master-size pictures.
- `…_730x384_outline_none.png` (see-through, as the file would be) and `…_730x384_outline.png` (laid on the backdrop):
  the builder path. The master is 2920 × 1536, box-filtered 4 × 4 down to 730 × 384.

The car, trail and lit stretch in all three widgets are drawn by the same `paintCar`, so a pair differs only in the
road. **Today's car is not today's car code;** it uses the same numbers (§2).

**How it was built (the 10:06 items, in scratch, with stream-overlay not touched):**
1. **The master is the output at 4× its size: 1680 × 1760 for the widget, 2920 × 1536 for the outline.** This is an
   assumption. The order says "the 52z5iSH2 page's scale", and this seat cannot read that page (§2). 4× was chosen
   because it halves cleanly twice to 420 × 440.
   - Every width in the drawing is proportional to the frame (k = min(w,h)/420, above the 0.55 floor). So a master
     scaled down has exactly the widget's widths, only drawn with 16 samples a pixel.
   - checked: the page's info at 16:20Z → kMaster 4, kWidget 1.
2. **The overlay path** (render.html mode `widget`):
   - `layout(map, 4w, 4h)`, then `paint` with the road only, into an offscreen canvas;
   - shrink by halving with `imageSmoothingQuality 'high'` (1680 → 840 → 420), the last step at the exact size;
   - then `layout(map, w, h)` and `paintCar` live at widget size.

   The two layouts' geometry agrees because the fit is linear in the frame size. inferred: from `fit()`; not checked
   pixel by pixel.

   The master can be dropped once scaled; only the 420 × 440 base needs keeping. It costs 55–63 ms once per track and
   view (page info). The master's 1680 × 1760 × 4 B is 11.8 MB while it lives.
3. **The builder path** (mode `outline`): `paint` at 2920 × 1536, then a 4 × 4 box filter on **premultiplied** colour,
   so see-through edges do not darken. In t180 the raster painter (Part 2) would paint the master and box it the same
   way. Its cost at 4.5 M pixels in plain JS is not measured.
4. **`paintCar(g, plan, car, opts)` is now exported**: the car alone, for a caller that caches the road. Module now
   338 lines, sha256 `262f0646bbd6bfca…`. Tests 4/4 again: `node --test --test-reporter=tap lightmap.test.js`.

**Seen in the outline pictures, for Part 2 and for him:**
- **The Light look is made for a dark ground.** On the see-through file laid over a light ground, the dark casing reads
  as a grey tube, and the white start and end marks vanish. Over CM's dark preview it reads as meant.
- **A track taller than the frame sits small in the wide 730 × 384 outline.** That is the 10:07 framing amendment, ruled
  as my next (the librarian, 10:2x).

**Not done here:**
- The CM 24 px icon beside today's white silhouette (the 10:1x ruling's "for him"): it needs the builder's silhouette,
  which is Part 2's.
- The 10:07 framing and the multi-line layout: ruled next, started after this ring.

Sheets made with `node sheet.js` (scratch), headless and muted, page title zz-headless-test. TabProxyWindow 0 before
and after each of the three runs this round; this run's chrome.exe 0 after.

## 11. Amended 16:33Z: the module for O now, with the multi-line layout, the 10:07 framing, and a car fix

Read against the librarian's 10:3x cut (his 10:32: build straight, he looks on his stream). No check-set round is
owed or sent: one look per rule, below, and the module goes to O as it stands.

**The module:** `p-d687-light-smooth-P_2026-12-02_evidence/module/lightmap.js`, 444 lines, sha256 `ff6344099bb63878…`.
It replaces the §10 one (`262f0646…`). Exports `layout, paint, paintCar, stretch, LOOK, widthFactor`. The overlay pins
this copy; the t180 master lands with Part 2. Tests 10/10 in scratch (`node --test --test-reporter=tap
lightmap.test.js`); the test file stays in scratch because it reads track data that is not published.

**What changed:**
1. **Many lines, one fit.** `layout` takes `{strokes: [[...], ...]}` (the overlay's traced minimap) as well as
   `{pts}`. One fit and one depth range across all lines; over-passes found between lines too. A line's open end that
   touches another road counts as a junction, not a crossing (without that, the compact track drew 61 false
   over-passes where its strokes meet).
2. **The width rule** (`lightmap.js`, "THE WIDTH RULE"). D = the road's length in output pixels over the frame's side
   (the square root of its area); D is the same at every output size. Between D 6 and 10 (where Elysium and Test 1
   sit) widths are on the frame alone, as before. Below 6, widths grow by sqrt(6/D) so a sprawling track does not go
   hairline; above 10, they shrink by sqrt(10/D) so a packed one does not close up. Clamped to 0.75–1.6. The margin
   stays on the frame alone, the same on every track. At 420 × 440: Coast D 4.2 → ×1.20; the compact track D 11.9 →
   ×0.92; the tall one D 2.1 → ×1.60; Elysium 9.5 and Test 1 6.2 → ×1.00.
   - checked: `node -e` over `layout(...)` for the five maps at 200², 420 × 440, 730 × 384, 1680 × 1760 → the factors
     above; master and widget agree (test 6).
3. **The rotation rule** (`lightmap.js`, "THE ROTATION RULE"). Candidates: the map's own yaw, and the four turns that
   lay its long axis (principal axis of its points) along the frame's width or height. Each is scored by how large its
   own projected shape fits, tilt counted. A turn is taken only if it fills 15 % more; and for a tilted view, only if
   it draws no more over-passes than the map's own view (the tilt's yaw was chosen to be read, so fill does not buy
   tangle). Result: the tall track lies down in the wide outline (fill ×2.00); every other map keeps its own yaw.
   Elysium turned would have filled ×1.27 but drew 30 over-passes against 19, and Test 1 ×1.59 but 15 against 11: both
   refused (tests 8, 10). Coast would have turned 8° for 5 %: under the 15 % threshold, so it stays north-up.
4. **A car fix.** The trail was built on a black scratch canvas and added with 'lighter', which adds alpha as well, so
   on a see-through layer the black made the whole layer opaque black. Now the scratch's brightness is turned into
   alpha first. On an opaque layer the result is unchanged (difference 0 on a black ground); on a see-through layer,
   opaque pixels fell from 13,974 to 135 on Elysium (the car's white core). This matters if O draws the car on its own
   canvas stacked over the cached base.
   - checked: render.html `carcheck` (the car drawn onto an opaque ground, against the car drawn see-through and laid
     on the same ground). With the old behaviour, opaque pixels 13,974 and 29,718; with the fix, 135 and 340. maxDiff
     24 on #0d1218 (its blue channel, additive vs over) and 0 on black.

**The look** (`…_evidence/framing/`):
- `sheet_widget.png`: the five at 420 × 440, master then scaled;
- `sheet_outline_a.png`, `sheet_outline_b.png`: the five at 730 × 384, plus the tall one at its own yaw (before);
- `sheet_widths.png`: Coast, the compact track and the tall one before and after the width rule, with a 2× close-up.

Seen: Coast's road reads where it was near hairline; the compact track stays an open web, not a blob; the tall track
fills the wide outline. Coast still sits low in the square widget: its shape is wide, and the fit keeps it centred on
its bounds, which include the rest of the traced minimap. inferred: that is the strokes' extent, not checked.

**Correction to §1 and §10.** Every car picture sent so far (§1's six `*_new_car.png`, §10's pairs and widgets,
today's panel included, since it draws the same car) shows a black ground where the widget's is #0d1218. Cause: item
4. The comparisons between panels hold, since all carry the same fault; the ground colour in them is wrong. The framing
pictures above are drawn with the fix.
- checked: `…_evidence/test1_200_new_car.png` and `master-then-scale/elysium_420x440_pair.png` opened → black ground in both.

**Not done:** the CM 24 px icon (Part 2's); the module's master in t180 (Part 2's).
