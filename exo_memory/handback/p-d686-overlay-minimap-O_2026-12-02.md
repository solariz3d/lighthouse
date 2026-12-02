# D686: the stream overlay draws a track with no racing line from its own minimap (pane O, 2026-12-02)

Packet: `exo_memory/loop/packet_stream_overlay_track_from_map_png_2026-12-02.md` (0e3f8ba7). Chair's order 15:50Z. Tier: check it.
His words, 09:49: "shouldnt it just be drawn how the track is regardless if you ran it? Like wtf did u build, it looked so clean and good
in the artifact but then its broken".

Overlay git (`C:\Users\nname\Desktop\stream-overlay`, local only, no remote): base `d8dfe8e` → **`992ce40`**, one commit by
named paths. The overlay is restarted (pid 11492).

## The picture (local, uncommitted, his track)

- At the Browser Source's own size, 420 × 440 (the page in a 420 × 440 frame):
  `C:\Users\nname\AppData\Local\Temp\claude\e1275915e2cd5544\c88002b1-74d8-4036-8cc0-f64aefbeabff\scratchpad\d686\pics\coast_map_420x440.png`
- Larger, 900 × 560:
  `C:\Users\nname\AppData\Local\Temp\claude\e1275915e2cd5544\c88002b1-74d8-4036-8cc0-f64aefbeabff\scratchpad\d686\pics\coast_map_900x560.png`

How they were made: `scratchpad\d686\snapshot.py`. It runs a scratch engine on a port the OS picked (not 8777), with an empty
maps folder, fed with Coast's kept driven positions at 90 km/h. It serves `/map?snap=1`, and headless Chrome (`--mute-audio`)
takes the picture. Nothing showed on his screen, and the running overlay and the game were not touched.

**What it shows:**
- Coast's whole road network, drawn from straight above in the Light look: cyan casing, dark shadow, light core.
- The car's dot sits on the road.

The 900 picture has the same drawing at a larger size.

**Correction, on the tool:** my first 420 × 440 shot was cut off on the right. I measured why: headless Chrome lays out a
420 × 440 window at **500 × 345** (`scratchpad\d686\vw.png`). So the shot was cropped by the tool, not by the overlay. The
picture above uses a 420 × 440 frame inside a larger window instead.

## The change (`992ce40`)

- **The order** (`overlay.py` `set_track`, `_without_line`, `_from_minimap`):
  - the racing line first;
  - then the track's own minimap (`map.png` and `data/map.ini`, the layout's own before the track's);
  - then learning, only for a track with neither.

  The minimap is on show from the first reading, before any driving.
- **A learned map never stands in for a minimap:**
  - with a minimap present, the learner never starts;
  - a kept driven map is left untouched on disk and not used;
  - `relearn` returns false, and the status page says why.

  Also, a map learned before a racing line appeared is set aside as `.old` instead of being overwritten, because the line now
  comes first.
- **`mapmaker.py`:**
  - `minimap_paths`;
  - `make_minimap`, which refuses by name a picture that is not a PNG, a size out of range, a file over 64 MB, and a map.ini
    with no usable `X_OFFSET`, `Z_OFFSET` or `SCALE_FACTOR` (including a scale ≤ 0);
  - `to_pixel`.
- **`/minimap.png`** serves the current track's picture and nothing else. It takes no path parameter, and gives 404 when there
  is none. checked: `curl /minimap.png` on the restarted overlay in the menus → `404`.
- **`web/overlay.js` `prepareImage`:**
  - finds the road's extent in the picture and fits it to the widget;
  - stamps the road round a small disc, so a ~1 px road at this scale becomes a band;
  - lays it down as casing (alpha 0.13), shadow (0.6) and core, the same three layers and colours as the line map;
  - places the car and trail by `pixel = (world + offset) / scale`.

  Not drawn on a minimap, because it needs one line: the lit stretch of road ahead and the start mark. The car, the speed-lit
  trail and the dial are unchanged.
- **Kept as built:**
  - the 60 Hz feed;
  - see-through pages;
  - 127.0.0.1 only;
  - Python's own library only (the PNG is decoded by the browser; the tests decode it with `zlib`).
- **Docs:** README ("Where a map comes from", files) and CHANGELOG (Fixed). The status page now words the minimap case.

## Checks

- **The transform against driven points:**
  - checked: `scratchpad\d686\png_probe.py` on Coast's `map.png` (4438 × 2457 RGBA) with its map.ini and the 113 kept driven
    points → **113 / 113 on road pixels**, median 0 px, all within 4 px;
  - the same points with z flipped → **0 / 113**, so the check can tell the right transform from the wrong one.

  So it is checked against driven points, no longer only inferred. The points are the learner's smoothed and simplified line,
  not raw readings.
- **Red first:**
  - checked: `scratchpad\d686\red.txt` on d8dfe8e's code with the new tests → `FAILED (failures=1, errors=6)`. **7 of the 9 new
    tests were red.**
  - The 2 that passed already describe behaviour that stays: the racing line beats the minimap, and an unreadable minimap falls
    back to learning.
- **Green:**
  - checked: `py -m unittest discover -s tests` → **Ran 35 tests, OK** (26 before, 9 new);
  - `scratchpad\d686\green1.txt` shows `test_driven_points_land_on_the_road_of_the_installed_minimap ... ok`, so it ran rather
    than skipped.

  That real-track test reads the game's track folder and the kept maps on this machine only, and skips where there are none.
  The other new tests use a made-up picture and map.ini.
- checked: `node --check web/overlay.js` → ok. The keyscan of the diff → `{}`.
- **Privacy:**
  - no track name or coordinates in the committed files (`git diff | grep -ic coast` → 0 before the commit; I took "such as
    Coast" out of the CHANGELOG);
  - the pictures stay in the scratchpad, uncommitted.

## On his machine

- `maps/coast_night.json` (the 1 km learned "lap") was **moved to `maps/coast_night.json.old`**, not deleted. checked: `ls maps/`
  → `coast_night.json.old`, `t180b_elysium.json`. There was no `.old` before, so nothing was overwritten.
- **Restarted once, at the end:**
  - the overlay's own `POST /quit` → `{"ok":true}`; the old pid 17948 was gone;
  - started again with the Desktop shortcut's own command (`pythonw.exe overlay.py`, working folder `stream-overlay`) → pid
    11492;
  - `overlay.log` → `serving on http://127.0.0.1:8777/`;
  - `/status` 20 s later → `"game": "in the menus"`.

  His Browser Sources reconnect by themselves. inferred: the next session he loads on Coast shows the minimap at once. Not yet
  seen live, because he was in the menus.
- Streamlabs and AC were not touched. The game's track folder was only read.

## Left out, and worth his eye

- **Scale:** on a 4.4 km road network the whole network is fitted to the widget, so a ~1 km stretch of driving is small on it
  (see the 420 picture). A map that follows the car, zoomed on its part of the network, would read better on a network this
  size. That is a design call, not done.
- The lit stretch of road ahead is not shown on minimap tracks, because there is no single line to light.

SOURCES: the packet at 0e3f8ba7; stream-overlay `git log` (d8dfe8e → 992ce40); `scratchpad\d686\png_probe.py` output;
`red.txt`, `green1.txt`; the two pictures and `vw.png`; `/status` and `/minimap.png` on the restarted overlay; `ls maps/`.

---

# Amended (chair 15:54Z; his words 09:54, 09:58, 09:59): traced strokes with height, not the picture

His words:
- 09:54: "just get the track drawn right like the artifact u made originally for it, the guage is good"
- 09:58: "yes it looks so fucking good, like how the ones with elevation really shows it in 3D"
- 09:59: "coast isnt FLAT, just relatively speaking to say elysium or test 1 it is"

The packet's amended sections were read at lighthouse `b1ed508f`.

Overlay git: `992ce40` → **`932bc06`**, one commit by named paths. **The first version above, which laid map.png itself
down, is replaced.** The picture is no longer drawn or served.

## The pictures (local, uncommitted)

- **Side by side**, each at the Browser Source's own size, 420 × 440: Coast traced from its minimap, beside Elysium from its
  racing line.
  `C:\Users\nname\AppData\Local\Temp\claude\e1275915e2cd5544\c88002b1-74d8-4036-8cc0-f64aefbeabff\scratchpad\d686\pics2\compare_coast_elysium.png`
- Coast alone, 420 × 440:
  `C:\Users\nname\AppData\Local\Temp\claude\e1275915e2cd5544\c88002b1-74d8-4036-8cc0-f64aefbeabff\scratchpad\d686\pics2\coast_traced_420x440.png`
- Coast alone, 900 × 560:
  `C:\Users\nname\AppData\Local\Temp\claude\e1275915e2cd5544\c88002b1-74d8-4036-8cc0-f64aefbeabff\scratchpad\d686\pics2\coast_traced_900x560.png`

Made by `scratchpad\d686\snapshot2.py`. It runs one scratch engine per track on its own port, with an empty maps folder, and
feeds each a car driven along the points kept for that track. Headless Chrome (`--mute-audio`) takes the pictures. Nothing
showed on his screen, and the running overlay and the game were not touched.

What I see, for the librarian to check by eye:
- Coast's road network is drawn as one clean vector line in the same Light style as Elysium: cyan casing, dark shadow,
  light core.
- The lit road runs ahead of the car, and the car sits on the road.
- The high town along the bottom is brighter and thicker than the lower roads up the left.
- Compared with the earlier picture drawn straight from map.png (`pics\coast_map_900x560.png`), the trace follows it loop for
  loop.
- The gauge is not changed: no line of the inputs widget is in the diff.

## Which view Coast gets, and why

**Straight above.**
- checked: `snapshot2.py` → `view {'yaw': 0, 'tilt': 0}`, `over [0.0, 0.0]`.
- The overlay's own rule tilts only when the height is more than 5% of the track's size and tilting clears overlap. Coast's
  height range is about 153 m across about 4.4 km (≈3.5%), and no road lies over another from above.
- For comparison, Elysium is tilted: `{'yaw': 330, 'tilt': 50}`, overlap 0.624 → 0.405.
- The height still shows on Coast as brightness and thickness. These scale to **Coast's own range**, not a fixed one, per his
  09:59 correction: `prepare` maps each track's own lowest-to-highest onto the colour scale.

## The change (`932bc06`)

- **`minimap.py` (new).** map.png's road is cut into cells (block ≈ DRAWING_SIZE / 3 px) and thinned to centrelines
  (Zhang–Suen). It is then traced into one stroke per branch, with the junction cells round a wide crossing merged into one
  junction, so branches meet at a point.
- **Heights.** These come from the track's own `.kn5` models, using only the meshes whose names carry a surface that
  `surfaces.ini` (the game's, then the track's) marks as valid track and not pit. The reader is a small one: vertices and
  names only.
  - Each point takes the **top** of a deck under it, because a road mesh hangs a skirt below its surface.
  - The deck at each point is chosen along the whole stroke at once, as the path of least rise and fall. So a road under a
    bridge keeps its own level, and a branch leaving a junction leans, at half weight, to the junction's height.
- **`mapmaker.py`:**
  - `make_minimap` returns `strokes` and `height` (`'models'`, or `'flat: <why>'`);
  - `choose_network_view` keeps the same rule and thresholds. On a network, "overlap" means road lying over road that is far
    from it in the world; branches meeting at a junction do not count.
- **`overlay.py`:**
  - the order is unchanged (racing line, minimap, learning);
  - the minimap is built beside the 60 Hz feed, in a thread like the racing line's (about 2 s on Coast);
  - it falls back to a kept or learned map if it cannot be read;
  - the status page says "drawn flat (why)" when the models cannot be read;
  - the `/minimap.png` route is removed.
- **`web/overlay.js`:**
  - a network is drawn with the existing look, as every casing, then every core, then the overpasses (the same
    gap-and-redraw as a single line);
  - the road ahead is lit along strokes, and on through junctions by the branch that turns least;
  - **the lit road is never shorter than 70 px on screen.** Without this, Coast's 120 m lit stretch sat under the car's own
    glow. On Elysium 120 m is already longer, so nothing changes there.
- **Kept as built:**
  - the 60 Hz feed;
  - see-through pages;
  - 127.0.0.1 only;
  - Python's own library only;
  - the gauge (InputsWidget untouched).
- **Docs:** README ("Where a map comes from", files) and a CHANGELOG "Changed" entry.

## Checks

**Tests:**
- checked: `py -m unittest discover -s tests` → **Ran 40 tests, OK**.
- 5 are new:
  - a picture traced into a stroke along its road, not drawn as a picture;
  - a crossroads traced as branches meeting at the crossing;
  - heights from the models, with a road under a bridge keeping its own level;
  - unreadable models drawn flat, with the reason;
  - a stacked network tilted while a flat one is seen from above.
- 3 tests are rewritten for strokes (the transform, the order test's "on show before driving", the real-track test). The
  real-track test now also checks heights: at least 90% of the driven points must have a road deck within 2 m of the car's y.
  It ran; it did not skip.

**Mutations** of the height rules, against the bridge test:
- checked: `scratchpad\d686\mut.py` → **applied 3 / caught 3 / NOT APPLIED 0**;
- the three: the junction pulling at full weight; every mesh counted as road; a deck's mean instead of its top.

**On Coast:** checked: `scratchpad\d686\trace_probe.py` →
- 140 strokes, 21.1 km of road, traced in 1.3 s; the models read in 0.3 s;
- road under 100% of the traced points;
- **under the car's driven points, the deck is 0.26 m below the car's y (median; p5 −0.47, p95 +1.67).** That is about the
  car's ride height, so the heights are the road he drove;
- height range about 153 m;
- **no step along a stroke is bigger than 5% of the range** (there were 20 such steps, of about 20 m each, before the
  least-climb path).

**What remains, named:**
- 35 of 6,400 steps are steeper than 30%: 33 inside strokes, 2 at ends.
- 46 of 259 meeting ends are more than 2 m apart. These are places where a branch keeps its own level at a crossing the flat
  picture cannot tell from a junction.
- At this track's range, 2 m is about 1% of the brightness scale.

**The transform** from the first section still holds: 113 / 113 driven points on road pixels, 0 / 113 with z flipped.

**Privacy:**
- checked: `git diff | grep -ic coast` → 0, and `grep -ic coast minimap.py` → 0;
- the keyscan of the change → `{}`;
- the pictures and Coast's numbers stay local.

## On his machine

- `maps/coast_night.json.old` is still set aside. checked: `ls maps/` → `coast_night.json.old`, `t180b_elysium.json`.
- **Restarted:**
  - `POST /quit` → `{"ok":true}`; the old pid 11492 was gone;
  - the shortcut's command → pid **15068**;
  - `overlay.log` → `serving on http://127.0.0.1:8777/`;
  - `/map` → 200;
  - the game was not running at the time.

  inferred: Coast draws traced, with height, the moment he loads it, about 2 s after the track is seen. Not yet seen live.
- Streamlabs and AC were not touched. The track folder was only read (map.png, map.ini, surfaces.ini, models.ini, the .kn5s).

## Corrections (mine)

- **Restarts:** the overlay was restarted twice this lap. The first was at the end of the first order, before the
  amendment existed (pid 17948 → 11492). The second was at the end of the amended one (11492 → 15068).
- **The kn5 reader:** my first version skipped textures with `o[0] += i32()`. Python reads `o[0]` before the call, so each
  skip lost 4 bytes. It failed loudly on the first read, and was fixed and re-read.
- **Heights, first try:**
  - decks merged within 1 m split one sloping road into several "decks";
  - the deck's mean was pulled down by skirts: 2.18 m from the car's y (median) until I took the deck's top;
  - a greedy walk then left 20 cliffs of about 20 m, until the least-climb path replaced it.
- **My first bridge test caught none of the three mutations.** The overlap was shorter than the median window, the grass was
  never needed, and the bridge had no skirt. I rewrote it (a plaza under the crossing, a hole in the road mesh, a skirt, a
  ramped bridge) until all three were caught.
- **Ends and junctions:**
  - one-sided smoothing windows pulled stroke ends 0.8 m down a slope; the windows are now centred;
  - the crossroads first traced as four junction cells round a small ring, so the branches never met; they are now merged.

## Left out

- **"His driving can fill height too":** not built. The models gave heights everywhere on Coast (100% of points).
- **Follow-zoom:** a map that follows the car, zoomed in, is still not built. The whole 4.4 km network is fitted to the
  widget, now with the lit road kept visible.

SOURCES: the packet's amended sections at b1ed508f; stream-overlay `git log` (992ce40 → 932bc06); `trace_probe.py`,
`snapshot2.py`, `mut.py` output; the pictures in `pics2`; `py -m unittest discover -s tests`; `/status`, `/map`, `ls maps/`.

## Framing, for the 10:07 note (chair 16:08Z)

The height step made no new framing choice. The overlay's existing fit is the no-stretch, no-crop one:
- checked: `web/overlay.js` `MapWidget.prototype.prepare` → `s = Math.min((w - 2 * pad) / sw, (h - 2 * pad) / sh)`;
- that is one scale for both axes, centred, with a 22k px margin;
- Coast (wider than tall) therefore fits its width, with empty space above and below (see `compare_coast_elysium.png`).

Rotating the long axis onto the frame and line width that follows road density were not built here. They arrive with P's
drawing, routed by the librarian.
