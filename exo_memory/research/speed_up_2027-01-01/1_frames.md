# How the Assetto map reaches its frame goal (researcher 1, 2027-01-01)

Goal: 2.8 ms a frame on the desktop, 3.3 at the most, everywhere, with the profile Full on (`loop/goal_frame_rates.md`).
Marks: CHECKED = I opened the file, run or page. INFERRED = my reckoning. GUESS = nobody has tried it. Nothing was run for this page.

## 1. The answer
1. **Most of the map's share of the gap has a cure that is already built and timed: on 12-29 the patch's own streaming, with the script that stops the game drawing near pieces 16 to 31 times too far, took the card from 4.55 to 2.75 ms at the hub and from 3.72 to 1.79 in the canyon.** It is not in the game, because the other way (our script) was chosen for needing 0.8 to 2.8 GB less of the card; that way is slower at all twelve stops timed for both.
2. With Full on top I reckon about 2.9 ms in the canyon, 3.4 at nuclear, 3.9 at the hub, and more at the driver's seat there, so the hub still needs some 0.6 ms or more, from the effects and from small things taken out of mirrors, reflections and far shadows.
3. Which effect costs what is still unknown; one opening of about 10 minutes, switching one effect off at a time out of Full, would tell, if the patch takes the settings up while it runs, which is the first thing to look at.

## 2. What we already had
- Goal and 12-28 figures: `loop/goal_frame_rates.md`; raw: `Z:/consonance/e-d989/visit3/new/visit.txt`, `full/visit.txt`.
- The three ways side by side: `handback/p-d990-whole-E_2026-12-29.md`, raw in its `_evidence/second_rows.txt`.
- The reach of 16 and 31: `handback/p-d990-gap-E_2026-12-29.md`, raw in `_evidence/visits.txt`. Why our script is slower: `p-d990-swift-A`. What was laid in: `p-d990-paint-A`, `p-d990-landing-R`.
- Mesh switches per pass: `research/csp_as_its_makers_2026-12-28/01_inside.md`, find 1. The sweep: `p-d989-visit-E_2026-12-28.md`, `Z:/consonance/e-d989/sweep_stops.json`.

## 3. What is new, or needs correcting

**a. `goal_frame_rates.md` describes a map that is no longer in the game.** Its "newest" figures are of 12-28. Since 12-29 23:18 another map lies there (`librarian/2026-12-29.desktop.md`, "23:18"): written again with lighter far versions, standing by our script. CHECKED. It has never been timed with Full.

**b. The card's ms, his own settings, noon, 2560x1440, one opening each.** CHECKED, `second_rows.txt`. "Ours" is close to what is in his game; that one (`new_rock`) also keeps near rock out to 3 times the written distance and was slower still in the canyon (240 frames a second).

| stop | map before | ours (script) | patch's streaming | patch's frames/s |
|---|---|---|---|---|
| driver's seat (first stop) | 5.66 | 4.54 | **3.99** | 247 |
| hub | 4.55 | 3.89 | **2.75** | 361 |
| nuclear | 3.05 | 2.69 | **2.31** | 426 |
| canyon | 3.72 | 3.80 | **1.79** | 555 |
| high up, far off | 3.87 | 3.39 | **1.99** | 497 |
| rim road, in the car | 3.38 | 3.07 | **2.33** | 425 |
| hub at night | 4.66 | 3.72 | **2.90** | 341 |

Hub, nuclear, canyon and far off are the free camera (31 times); only the seat and the rim road are what a driver gets, 1.67 and 1.05 ms less than before.

The price: 5.1 to 5.4 GB of the card standing, 6.4 to 7.0 driving, 7.5 through a long lens, against 3.8 to 4.7; and a cache of 3.0 GB on the disk. Echo saw no wrong paint with the patch's way; the brown strips and blue roofs were ours.

**c. The distance is the larger cause, not the loading.** On the OLD map with nothing streamed, the one call `ac.overrideLODMultiplier` alone took the card from 4.56 to 3.50 ms at the hub, 2.96 to 2.31 at nuclear, 3.81 to 2.22 far off. CHECKED, `visits.txt`, rows `-own` and `-m33`. In the canyon it means 7.7 million triangles in view for 36.9 (`p-d990-swift-A`, section 1).

**d. The "worst places" of the goal page were seen by the free camera.** Gate and monument stops have an `eye` and no car (`new_stops.json`), and the free camera reaches 31 times, the seat 16. CHECKED. So part of their 4.7 to 7.0 ms is this fault at its worst (INFERRED). None of them was opened with the reach put right. The goal says everywhere, so they stay on the list; the seat needs its own list.

**e. Full's extra cost is not the price of its effects.** Full less his settings, card ms, same stops: hub 1.13, farms 0.75, between 0.89, light 0.75, gate 0.59 and 1.33, monument 1.36 and 1.62, aqueduct 1.1; but beside a tyre -0.35 to +0.06, and the hub at night -0.30. CHECKED (my subtraction). Full is cheaper there because it also turns things down. His `video.ini` has the high-quality mirror on, 2 reflection faces a frame, depth of field 5 and smoke 5; Full has 0, 1, 0 and 3. It has 4 samples of edge smoothing for his 2 and shadows of 2048 for 1024. So the effects cost more than 1.1 ms (INFERRED).

**f. "Base, his own settings, which are few" is not without effects.** His `extra_fx.ini` has `[BASIC] ENABLED=1` with only TAA and SSLR off; the patch ships screen-space light, light bounce, headlight beams and fog blur on. CHECKED. Extra FX draws the scene a second time before the main pass (https://docs.acstuff.club/configs/extra-fx-flags). So every mesh of ours is already paid twice in "base", and the map's weight and the effects are not separate bills.

**g. Full smooths edges three ways at once:** 4 samples, TAA and CMAA (`app/home/settings/graphics_profiles.json`). CHECKED. The patch's own hint prefers its upscaler Snapdragon GSR 2 to TAA (`extension/config/extra_fx.ini`, `[TAA]`).

**h. None of the free per-pass switches is used.** No `INCLUDE_IN_SECONDARY_VIEWS`, `INCLUDE_IN_CUBEMAP`, `EFX_SKIP_GBUFFER` or `TERRAIN` in `src` or `tools` at a4488e91. CHECKED by search. What they may buy, old map, the spread in brackets (`visit3/new/visit.txt`): everything out of mirrors 0.64 (0.31) at the hub and 0.55 (0.01) at the farms; out of reflections 0.03 (0.45) and 0.13 (0.18), which is noise. Full has the cheaper mirror, so less is left there. Shadows: in the canyon our script's pieces without shadows took 3.4 ms a frame for 4.0 to 4.1 beside it (`first_rows.txt`), one reading.
   - `CAST_SHADOWS = TERRAIN` casts only at a low sun, `DISTANT_SHADOWS = 0` leaves a mesh out of the far ring, `INCLUDE_IN_SECONDARY_VIEWS = 0` out of mirrors; say them by `MATERIALS`, for `MESHES` gives each mesh its own material and more calls (https://docs.acstuff.club/configs/shader-replacements).
   - With the patch's streaming, settings by material reach the pieces (https://docs.acstuff.club/tracks/kn5-streaming). With our script they do not by themselves (`carry.lua`, the lines at `WHOLE, BOTH`).

**i. Hiding boxes: not now.** 3 to 8 % fewer triangles at the slow places (`p-d980-frames-A`, 5), and hidden things still cast shadows (https://docs.acstuff.club/tracks/occluders). The card is the limit, not the calls.

**j. Next patch, 0.3.2 (preview):** its makers say a new engine for the picture's finish takes 70 % less processor and card time than the old one, and that a new kind of corner shade is faster (https://docs.acstuff.club/changelogs/csp/0-3-2-67). Their claim; no figure for our map. Ours is 0.3.1. Earlier research says not to judge on previews 67 and 76 (`01_inside.md`).

## 4. What to do, in order

**1. Put the patch's streaming beside what is in his game, with Full on. Size: small (the map exists), one opening a map.**
   - `G:/t180-land-trial/t180b_new_patch` and `t180b_world_look`, by the bench `world/in-assetto`, `twice: yes` for the first. Stops: driver's seat, hub, nuclear, canyon, far off, rim in the car, farms, gate-in, gate-far, monument near and far, hub and monument at night. Settings: his, then `graphics_profiles.json#full`.
   - Touches: a stops file and a list in scratch. `front.ps1` (`p-d990-paint-A_2026-12-29_evidence`) keeps the window in front; without that the card's ms read 0.
   - Buys: 0.4 to 2.0 ms against ours, by the table. **His to decide:** about 2 GB more of the card while driving, over the 4 to 5 he asked for. On the 16 GB desktop it fits; for the laptop the script way may stay.
   - Wrong if the canyon or the hub gains under 0.3 ms with Full on, or a picture from the seat shows a hole.

**2. Time the effects, cheaply, in the same sitting. Size: small.**
   - Start from Full and take ONE thing off at a time, at the driver's seat and at the monument: on, off, on, off, 3 s each after the 2.5 s the bench waits. Ten things at two places are about 7 to 8 minutes. The planned sweep adds effects one at a time to none, over some 90 stops; taking away tells what is saved in the company that counts.
   - **First pair: `[BASIC] ENABLED` of Extra FX.** If neither picture nor ms changes, the patch does not take settings up live: stop, the rest would be zeros.
   - Then: SSLR; SSLR `SCALE` 0.5; HBAO; screen-space light with its bounce; fog blur; TAA; CMAA; far shadow ring; beams (night).
   - `AASAMPLES` 4 against 2 is the game's own and needs a second opening.
   - A cost smaller than the difference between its two "on" readings is noise. Count only readings with the card at 97 of 100 or more.
   - Touches: a new stops file; fills `ms` in `app/home/settings/graphics_profiles.json`.
   - Wrong if two rounds of one effect differ by more than 0.2 ms: then longer spells, not more effects.

**3. Set Full by those figures. Size: small.** `graphics_profiles.json`. Order I would try: one way of smoothing edges in place of three; then half-size reflections and screen-space light; then whatever costs over 0.2 ms and cannot be told in the pair of pictures. Cures the last 0.6 ms at the hub, if anything here does. Wrong if edges crawl on wires, fences and far roads at speed.

**4. Make the patch's way the desktop's map, if 1 holds and he says yes. Size: small to medium.** `tools/world-stream.cjs --lay` on the next written map, `src/export/script/stretch.lua` comes with it; `tools/world-make.cjs:139` leaves streaming off unless asked. Best done with the map that D1007 writes for the canyons, so it is written once. Old map and its two cache files out of the game folder first. Wrong if a leap or a drive at 360 km/h shows holes, or the card passes 8 GB.

**5. Take small things out of passes where nobody sees them. Size: medium.** Where the map's settings are written (`src/export/look/fx.js`, `marks.js`, `panes.js`, `src/export/worldglow.js` already write `CAST_SHADOWS`), by material: pebbles, grass, low desert plants, road stones and marks out of mirrors and out of the far shadow ring; glass and glow cards out of the Extra FX pass where they are nearly clear. Land: try `CAST_SHADOWS = TERRAIN`, and look at the canyons at 9:30 and in the afternoon, for the sliding shade was found there. Buys at most the 0.5 ms of mirrors on the old map, less now; shadows not known. Wrong if all of it together gains under 0.15 ms: then leave it out. Trial first as lines added to `ext_config.ini` of a copy, no map written.

**6. Write the new figures into `loop/goal_frame_rates.md`. Size: small.** Name the map, his settings and Full, seat and free camera apart.

Not worth a builder now: joining roads, hiding boxes, leaving things out of reflections (0.1 to 0.2 ms each, or noise).

## 5. Guesses, set apart
- **Full on the patch's streaming:** hub 2.75 + 1.13 = 3.9 ms, nuclear some 3.4, canyon some 2.9. The effects' price was taken on the old map; with fewer triangles the second drawing should cost less, so these may be too high.
- **A narrower reach** (`WIDE` 1.5 to 1.0 in `stretch.lua`): on the script's way it saved 0.06 ms at the hub and 0.75 far off (`p-d990-swift-A_evidence/drawn_at.txt`). Plainer rock nearer by; only if still short.
- **Both ways in one map:** the land by the patch, the rest by our script, for the script's extra time follows the near land. May keep the memory lower. Nobody has built it.
- **An upscaler** (DLSS, or GSR 2, both in the patch's list) in place of 4 samples and TAA: could buy more than all of 3, for it shades fewer points. It softens the picture or smears at speed, so it is his eye's call, and last.

## 6. What I could not find out
- The ms of any single effect, from us or from the makers; the web gave only users' impressions.
- Whether settings are taken up while the game runs on 0.3.1. The sweep has no result on disk that I found.
- Gate, monument and farms with the reach put right; Full on any map since 12-28.
- Why our script's pieces cost the card twice the patch's in the canyon. Four cures failed.
- How much chance is in one opening: 0.1 to 0.3 ms is usual in these sheets, and the first stop after loading reads slow.
- Anything of this on the laptop: 139 to 216 frames a second with our script's map, windows not always in front (`librarian/2026-12-30.laptop.md`).
