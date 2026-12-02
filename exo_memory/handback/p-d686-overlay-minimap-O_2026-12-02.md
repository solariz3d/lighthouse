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
