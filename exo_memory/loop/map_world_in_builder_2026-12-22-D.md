# Map: the world in an experimental track builder, and one light world in all three places (D, 23:1x, for L to plan tonight)

**HIS, 23:01:** "there has to be a way to optimize the map tho, for hub preview, and for getting it ready to export to assetto with a track to run ultra smooth. I think the world is close to good enough already, we just need to plan on L tonight the experimental new track builder where we can put the world into the program drawn for me to see and it must be optimized there too. just plan that for the handoffs"
**HIS, 22:53:** "the map looks rlly good, but needs to be optimized while remianing good looking while also getting even better as its optimized"

L plans; nothing is built until he says go. This replaces `plan_world_in_builder_2026-12-14.md` where they differ. Read it again after D760 lands: the figures below are from round 3 before its landing.

## READ FIRST
1. His words above, and `loop/map_blender_world_2026-12-21-L.md` :58-68 (he draws the track himself; Must 12: one frame, metres, Y up, origin at the hub's centre) and :306-325 (land first, he draws, then the land bends to the road, never the road to the land).
2. `loop/plan_world_in_builder_2026-12-14.md`: his 12-14 words on size and speed, the three routes.
3. `loop/plan_t180_export_drawcalls_2026-10-06.md`: the one measured case of what makes his game slow.
4. `research/world_scale_for_speed_2026-12-14.md` :212-243, the scale sheet.
5. P's `p-d760-water3-P` ("The loading freeze"), E's `look2_d760`, `look3_d760`.
6. T-180: `app/home/world/outside/land.js` (its header), `areas/index.js`, `src/export/kn5write.js`, `src/export/acready.js`, `app/preview/renderer.js` (its header).

## What is known (checked tonight unless marked)
- **Land:** 12 km round the hub, baked in `land.bin` (10 MB): tiles with points 20, 10, 5 or 2.5 m apart, each drawable at every 1st, 2nd or 4th point.
- **Models:** 28 glb files, about 1,400 parts and 1.1 M triangles before any copies (counted from the files). Copies are what make it heavy.
- **Hub, turning:** 95 % of frames under 5.6 ms (P, his D machine). **Hub, loading:** longest frame 649 and 562 ms before round 3, 179 and 150 after P; 78 and 57 after E's merge, with 6 and 1 frames over 50 (`p-d760-look3-E`, his preview open beside it). The big one was the farms painting their leaf picture in one go, not the triangles. E made the solar farm's and the tower's long steps quick; `cave/lip.js` (49 ms) is not named as mended.
- **The game:** on his machine a track of 965 meshes and 1.90 M triangles ran at 400 to 500 fps; one of 15,271 meshes and 1.46 M triangles ran at 70 to 150. So the count of meshes is the first budget, not triangles.
- **Our export:** merges into chunks of 400 m and at most 32,768 points, because a bigger mesh was left undrawn in the game. It writes `lodIn` and `lodOut` as 0 for every mesh: no far versions at all today.
- **The builder's preview** is its own WebGL renderer; the hub's world is three.js on WebGPU. They share no engine and no depth.
- Looked up, search summaries only: the game takes a near and a far mesh by LOD IN and LOD OUT distances; CSP has a "distant geometry" material for far things, and TreeFX and GrassFX for plants. No official Kunos budget was found. Open the CSP wiki pages before relying on any of it.

## Where the 12-14 plan has to change
Its route 1 was the world on a canvas BEHIND the preview. That was fine for a flat desert. **With canyons it fails:** a road that goes behind a butte would still be painted on top of it, because the two canvases cannot see each other's depth.
**My lean (inferred, not tried):** the hub's world renderer draws the world AND the road he is making; the old preview keeps only what belongs on top (handles, ghost, guides, labels). Both use one camera. The road's triangles come from the same `buildMesh` as now, so nothing about the geometry or the export changes.

## Must do (each can fail)
- W1 In the experimental builder he sees the world, with his road in it, and rock hides road and road hides rock correctly.
- W2 A lopsided marker stands within 1 cm and at the same heading in the hub, the builder and the exported file (Must 12).
- W3 Dragging a handle stays at his display's rate: 6.9 ms at 144 Hz on D, 95 % of frames, no frame over 50. Orbiting too. No worse than the builder without the world by more than the budget the plan names.
- W4 The normal builder is untouched: the experiment is behind a switch, off by default, and off costs nothing.
- W5 One source for every asset: near, middle and far versions made once by a command, used by hub, builder and export.
- W6 Export: world and road together at or under 1,000 meshes in view and about 2 M triangles from any point of the road, far versions with LOD distances, plants by CSP where it can. The whole folder's size is reported.
- W7 The road is never cut by land, and never floats: after he draws, the land bends to the road with a shoulder.
- W8 It looks the same or better from every fixed camera (`map-stills`), before and after each cut. Cut what cannot be seen first: the land under and behind rock, the lake past its shore, parts smaller than a pixel.
- W9 No other maker's content in the export; licence rows kept; plain product voice in anything shipped.

## Order (each step gives him something to look at)
1. **Measure and cut in the hub.** One table: every area's meshes, triangles, copies, textures, milliseconds. Then the worst three, the loading steps P named, the lake's sheet, the real star sky (both in the handoff).
2. **The world in the builder,** land and rock first, one short road through it. This proves or kills the lean above. Then the areas.
3. **Combine:** the land bends to his road.
4. **Export the world alone, then with a road.** Measure in his game with one drive, told to him first.
Steps 1 and 2 touch different files and can run beside each other. The chair splits. A landing after each step.

## Run first
Before any other piece: land, two buttes and a road that passes behind one, drawn by the hub's renderer inside the builder's page, with one handle dragged. A few hours at most.
**Wrong if:** the road shows through the butte; dragging feels later than in today's builder; or the handles no longer sit on the road.

## Wrong if (the whole)
- The hub got faster because something he liked is gone or plainer.
- The builder shows one world and the game another.
- 1,000 meshes in view turns out not to be what holds his frame rate once the world is in: then find the real cost before cutting more.

## What L can do tonight, and what waits for D
- L: read, plan, check the CSP pages, write the packets, and the "run first" piece if he says go.
- D only: frame times that count (his RTX 5080 and his 144 Hz), and the drive in the game. His rule stands: the best performance at full quality; his own card passing is not the bar.

## His to decide
- Is the first road he draws the one round the hub? Our reading is yes (`plan_world_in_builder_2026-12-14.md:26`).
- May the export need CSP (the common graphics add-on), or must it also look right without it? My lean: need it, since the far geometry and the plants lean on it; what the plain game shows is not checked.
