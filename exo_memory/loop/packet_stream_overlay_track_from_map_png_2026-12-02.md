# Packet: the stream overlay draws a track with no racing line from the track's own minimap (D, 2026-12-02 09:5x)

**His words, 09:49:** "okok, well we need the track drawn right, like so youre saying, i need to do a lap first, but like shouldnt it just be drawn how the track is regardless if you ran it? Like wtf did u build, it looked so clean and good in the artifact but then its broken"

The overlay is the Third Place's build (`C:\Users\nname\Desktop\stream-overlay`, its own local git; record `third_place/2026-12-01.desktop.md`). The Third Place is not running on D, so a pane does this. Tier: **check it** (visible). Its first real drive, today, found two things.

## Found (checked by the librarian)
1. **Coast** (`content/tracks/coast_night`) has an EMPTY `ai/` folder, so the overlay learns the map from driving. `learn.py` closes a "lap" by shape (back at a place passed ≥ `MIN_LAP` 400 m ago, same heading). Coast is a road network: it closed after about 1 km and locked that as the map for good (`maps/coast_night.json`, 113 points, source "driven", closed).
2. **Every track folder but one carries AC's own minimap:** `map.png` plus `data/map.ini` (99 of 100 in his install). Coast's: `map.png` 4438 × 2457 RGBA; `map.ini` WIDTH 4438.223, HEIGHT 2457.583, X_OFFSET 2052.334, Z_OFFSET 1993.783, SCALE_FACTOR 1, MARGIN 2. A live car position (609.96, 225.37) maps inside the image under pixel = (world + offset) / scale (inferred; check it against a few driven points).

## The change
- Where a track has no readable racing line, draw it from `map.png` + `map.ini` at once, before any driving. Order: racing line, then the minimap, then learning (only when neither exists).
- The minimap is a network, not one line: draw the image (or its traced road) in the Light look as the base layer, with the car and the lit trail placed by the map.ini transform. A top-down view is fine for these.
- A learned map must never replace a minimap: Coast's 1 km learned map is moved aside (kept as `.old`), not deleted.
- Keep everything else as built: 60 Hz feed, see-through pages, 127.0.0.1 only, Python's own library only.

## Checks
- The overlay's tests (`py -m unittest discover -s tests`), plus new ones: the transform on Coast's map.ini against driven points; the order (line, then minimap, then learning); a learned map does not override a minimap.
- A headless picture of `/map` on Coast with the snapshot (muted, no window on his screen), shown to the librarian.
- Restart the overlay once at the end (he is streaming; his Browser Sources reconnect by themselves). Never touch Streamlabs or AC.
- Commit in the overlay's own git, by named paths. Nothing in the lighthouse repo but this packet and the hand-back.

NEXT: chair dispatches one pane when this ring lands; the pane rings the librarian with the picture when the tests are green.

## Amended 09:5x, his words 09:54: "just get the track drawn right like the artifact u made originally for it, the guage is good"
- **The look is the bar:** the map must look like the Light mock-up he chose (the overlay's own MapWidget style: a clean vector line,
  lit road ahead, the car on it), not a pasted image. So TRACE the minimap into road strokes (thin the PNG's road to centrelines,
  simplify, keep each branch of a network as its own stroke) and draw them with the existing renderer. Do not draw map.png itself.
- Height: map.png carries none; draw these strokes flat (top-down) at the Light look's normal brightness.
- **The gauge stays exactly as it is.** No change to the inputs widget.
- The headless picture goes to the librarian beside a picture of the same widget on a track with a racing line, so the two can be
  compared by eye before he sees it.
- The mock-up he means is the Design artifact "Stream Overlay Looks", https://claude.ai/artifact/C2Z8kCRjPq86M2idjdsL5n (the Light look on eight tracks). Read it (Artifact read) as the look to match.

## Amended 09:5x, his words 09:58: "yes it looks so fucking good, like how the ones with elevation really shows it in 3D"
- The elevation is part of the look he wants, and map.png has none. So the traced strokes take their HEIGHT from the track's own road
  surfaces: read the track's kn5 road meshes (the materials `data/surfaces.ini` marks as road), and give each traced point the height
  of the road under it. Then the overlay's own view choice (straight above, or tilted where height earns it) and its height-to-brightness
  work as they do for a racing line.
- Python's own library only, as built: a small kn5 reader for vertices and material names is enough. If a track's kn5 cannot be read,
  draw it flat and say so on the status page.
- His driving can fill height too (the car's y on the stretches he drives), but only after the kn5 route is tried.
- **His correction, 09:59:** "coast isnt FLAT, just relatively speaking to say elysium or test 1 it is". So the height layer must show a
  modest track's own hills: brightness and thickness scale to THIS track's height range, not a fixed one set by the T-180 tracks. Whether
  the tilted view is chosen stays the overlay's own rule (overlap), and the hand-back says which view Coast gets and why.
