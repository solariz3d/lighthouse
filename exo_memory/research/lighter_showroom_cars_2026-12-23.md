# Lighter cars for the showroom: how to make them on the player's machine, when to swap them, what can go wrong (research for the librarian, D, 2026-12-23)

**Marks:** READ (url) = the page, source file or paper was opened, some through a reader that summarises. SUMMARY = seen only in a search result. OWN = reasoning or arithmetic here, not measured. CODE = read in our copy of the app at e-d765-base. Nothing was run, timed or rendered, and no car file was opened.
Not repeated here: `loop/note_d765_real_cars_2026-12-23.md`, `loop/leads_d765_slow_hub_2026-12-23.md` section 2, `research/livery_cars_measured_2026-12-09.md`, `loop/map_walk_the_hub_2026-12-23-D.md`.

## The short answer
1. **Make a second, shorter index list over the same points and the same materials.** No new pictures, no new shaders, no change of shading. The swap is then only "draw this list, not that one". (OWN, from what the simplifier returns)
2. Allow error in millimetres worked out from the screen, never in percent. The library's example of 1 % is **5.6 cm** on a 5.6 m car. (OWN)
3. Take out what no camera can see before simplifying, with glass treated as open and with views **from below too**, because the mirror looks from there.
4. Merge materials last, and only if the count of draws proves to be the cost.
5. **Two things to check first, both cheap.** (a) Does a car file hold two cabins? The game has a detailed one and a plain one and swaps them by node name (section 4). Our reader draws every mesh marked visible and has no rule for those names (CODE: `kn5car.js:98`; no `COCKPIT_` in app, src or tools). If both are marked visible we draw both. (b) Does the car's folder already hold its author's lighter files?

## 1. Simplifying
**meshoptimizer** is the pick. Version 1.3, 25 September 2026. READ https://api.github.com/repos/zeux/meshoptimizer/releases/latest . Licence MIT, no dependencies found in its package entry; the licence asks for a credit in the product's documentation. READ https://registry.npmjs.org/meshoptimizer/1.3.0 and the README below.
READ https://github.com/zeux/meshoptimizer/blob/master/README.md and https://github.com/zeux/meshoptimizer/blob/master/js/README.md :
- `simplifyWithAttributes` returns a new index list over the **old** points. Normals and uv can be weighed: normals about 0.5 to 1; uv is optional, 10 to 100 if used.
- It keeps seams it can see in the index list. **Points that are the same must be welded first**, or it gets "stuck".
- It assumes one material. If the parts do not share points, they can be joined, simplified in one go and split again, and the borders between materials hold by themselves (not in `Permissive` mode).
- `LockBorder` fixes open edges; it also limits how far it can go. `Permissive` crosses seams except points marked `2` (protected). `Prune` drops small loose pieces. `PreserveFolds` guards thin double-sided sheets (listed for C++; check the JavaScript names before relying on it).
- `ErrorAbsolute` gives error in the model's own units. `ErrorClamped` is advised when the error decides the switch. A target of 0 triangles with an error limit means "as few as this error allows".
- `simplifySloppy` ignores seams and borders. `remesh` (new, marked experimental) builds a closed shell without uv or normals: possible for shadows, not for paint.
- The simplifier is one JavaScript file with the WASM inside, 70 kB (downloaded and weighed). It runs in a worker. It is written as a module, while our worker loads classic scripts (`importScripts`, CODE: `parse-worker.js:9`), so it needs a module worker or a wrapped copy. (OWN)

**Speed.** I found no published figure for this simplifier in WASM, nor one per million triangles.
- A test of four free tools: about 24 ms on average, the fastest by far, and the most preferred by people (57.6 %); the triangle counts are not in what I was given. READ https://80.lv/articles/testing-4-free-mesh-simplification-tools
- The often quoted 6 million triangles in 120 to 210 ms is the **sloppy** one, native code, 2019. READ https://zeux.io/2019/02/17/flavors-of-simd/ . Do not plan on it.
- Plan on well under a second a car in a worker and measure it. (OWN, a guess)

**Alternatives.**
- Fast-Quadric-Mesh-Simplification: small, has WASM ports, but its own page says it suits "watertight volumes without thin sections". Cars are the opposite. READ https://github.com/sp4cerat/Fast-Quadric-Mesh-Simplification . In the 80.lv test the tool of nearly that name filled a vehicle's windscreen opening. CGAL and Open3D (same test): one is heavy to install, the other averages normals, so hard edges look like pillows.
- Simplygon: what studios use. Its article advises weighting normals ("ShadingImportance") on glossy paint. READ https://developer.microsoft.com/en-us/games/articles/2025/12/level-of-detail-vehicle-models-simplygon/ . Closed, so not for us to ship. (OWN) A May 2026 paper on faulty real-world meshes puts a heavy penalty on uv seams. READ in part https://arxiv.org/pdf/2605.14029 . No JavaScript version looked for.

## 2. Taking out what is never seen
- **The usual way:** cameras on a sphere round the model; what none sees is deleted. Unity's tool shows 230,000 polygons becoming 38,000. By whole part there are no gaps; by polygon, keep one or two rings of neighbours. It can keep what shows through glass. All meshes must be done **together**, or hidden ones are missed. READ https://docs.unity.com/en-us/asset-transformer-sdk/2026.4/manual/functions/deleteoccluded
- **How many views:** one 2026 pipeline uses 512 views at 1024 pixels, then spreads "seen" to neighbours whose normals agree, because rays miss faces and leave holes: 0.18 s for 22,000 faces on a graphics card. READ https://arxiv.org/pdf/2605.26137
- **Where it fails:** a sphere of views has trouble with cracks and with outer faces the sphere cannot see. The 2008 answer (a graph of what sees what, then a cut) takes up to minutes. READ, "Visibility-driven Mesh Analysis and Visualization through Graph Cuts", IEEE TVCG 14(6), 2008 (address left out, it holds a person's name)
- Placing cameras in the hollows, as Unity's advanced version does, finds the spaces behind bumpers and round wheels. READ https://docs.unity.com/en-us/asset-transformer-sdk/2026.4/manual/functions/deleteoccludedadvanced

**Traps here (OWN unless marked):**
- **Glass** and alpha-tested meshes must not hide anything. So the cabin above the sills stays; it can only be simplified harder, not removed.
- **The mirror sees the underside.** Views from above only would open holes in the reflection.
- Paint is drawn from the front side only (CODE: `world.js:111`). A face seen from its back is not drawn, so it must neither count as seen nor hide others, or the test and the picture disagree.
- Thin panels are two sheets millimetres apart. Compare depth with a small margin, else the outer sheet flickers between seen and hidden.
- A narrow gap seen by no view becomes a hole when the player crouches. Near cars are whole, so this only matters beyond the switch distance.
- Wheels turned or steered show other faces. The showroom does not move them (leads, section 2); any page that does must use the whole car.

## 3. Merging materials
- **Atlas:** uv beyond 0 to 1 repeats the picture, and in an atlas that lands on the neighbour. Smaller copies (mips) and smooth filtering also bleed over the edges. The cure is an array texture, one picture a layer. READ https://community.khronos.org/t/texture-atlas-bleeding-issue-on-3d-sprites-w-gl-nearest/105414 (sprites, but the same cause)
- **Array:** each layer still repeats properly, but all layers share one size, one format and one sampler (OWN, how array textures work). WebGPU promises 256 layers and 16 sampled textures a stage. READ https://github.com/gpuweb/gpuweb/blob/main/spec/index.bs . Our cars mix uncompressed, DXT5 and PNG at 16 to 4096 (livery research), so an array means decoding and resizing.
- **Cheaper, for us:** some of these cars paint mostly with flat 16 x 16 pictures (livery research). A flat picture is one colour. Put colour, roughness, metalness and clearcoat on the points, and all such opaque materials become **one draw** with no atlas. (OWN)
- Never merge glass, alpha-tested parts or the body skin into that draw. Skins change, and glass must be drawn in order. (OWN)
- three's `BatchedMesh` does not cut draws on WebGPU: the backend loops, one `drawIndexed` an item. READ https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgpu/WebGPUBackend.js (ours is r187; `fast_worlds_hub_and_game_2026-12-23.md` says the same of our build)
- The game's own makers go further for the farthest version: dark materials are "merged as black". READ, the Content Manager tip file in section 4.
- **Worth it when** pane A's table shows many draws a car **and** hiding meshes, not triangles, moves the page's time. The page's script is the tight side now (leads, section 3). A car with 30 materials costs 60 draws, scene plus mirror. (OWN)

## 4. When games swap
**Assetto Corsa**
- Triangles, from a car-modelling guide passing on feedback from an artist at the game's studio (2017), "generic budgets", no hard limit: outside A about 125,000; B 20-25,000; C 10-12,000; D 2-3,000. Cabin 125,000 detailed; 7-10,000 plain; 4,000 in B; 2,000 in C, spent above window level. A wheel 5-7,000, up to 12,000. READ https://assettocorsamods.net/threads/your-first-car-in-assetto-corsa-basic-guide.1019/
- Each version is its **own kn5 file**, listed in the car's `lods.ini` with IN and OUT in metres from the player's viewpoint. READ https://cimmerian.gitbook.io/assetto-corsa-conversion/the-basics/export-the-car-as-kn5 . One OUT must equal the next IN or the car vanishes between them (SUMMARY). So the `lodIn`/`lodOut` inside a mesh are a second, separate thing.
- Distances: one forum example swaps the cabin at 7 m; another post gives 15 m as the default for B (both SUMMARY, the forum refused the reader). The studio's own pipeline document exists on a document site, but only its overview opened: draw calls first, and "smooth transition between LODs without visible jumps". **I found no official distances.**
- Content Manager's maker on generating these: shape errors "fade away quickly with distance, but sudden switch in shading, like jumping reflection or specular, can really give it away". Cars without a roof need more in the cabin. `COCKPIT_HR` marks the inside, with a switch to `COCKPIT_LR`. It caches on the model and settings. READ https://github.com/gro-ove/actools/blob/master/AcManager/About/ImportantTips/Car%20LODs%20Generation.txt
- The same tool now has a meshoptimizer path for exactly this job: weld on whole points, simplify with normal weight 0.5, uv weight 0, 1 % error by default. READ https://github.com/gro-ove/actools/blob/master/AcManager/Tools/LodsTools/MeshOptimizerLod.cpp . Good proof the way works on kn5 cars; its 1 % is too coarse for us.

**Other games and engines**
- One racing game keeps no lighter cars at all: "We don't use LODs for vehicles." READ https://docs.beamng.com/modding/vehicle/vehicle-art/modeling/
- A frame study of a 2013 open-world game ("GTA V - Graphics Study", 2015): versions by distance, changed through a dither pattern. READ (address left out, it is a person's name)
- By error: keep the lighter surface within about one pixel; at 10 m, 90 degrees and 1920 wide a pixel is 0.82 cm. READ https://simplygon.com/posts/51aba9d5-bafd-459d-94b8-718273fdf092
- Unity: cross-fade over a width or over a set time; the timed one is more noticeable when nothing moves. READ https://docs.unity.com/en-us/engine/current/manual/analysis/graphics-performance-profiling/lod/lod-group/lod-transitions-lod-group
- three's `LOD.addLevel(object, distance, hysteresis)`: hysteresis is a fraction of the distance, against flicker at the border. READ https://github.com/mrdoob/three.js/blob/r180/src/objects/LOD.js
- No talk or paper with the big racing series' own figures was found.

**What a pixel is here (OWN arithmetic).** Size at distance d = 2 d tan(fov/2) / rows. The showroom's lens is 30 degrees (CODE: `themes/og.js:52`), its camera about 10 m from the chosen car, bays at least 14 m apart (CODE: `ringlayout.js`), so the nearest part of a neighbour is roughly 14 m away.

| view | rows | a pixel | half a pixel |
|---|---|---|---|
| neighbour, 14 m, 30 deg | 1440 | 5.2 mm | 2.6 mm |
| the same | 2160 | 3.5 mm | 1.7 mm |
| the same in the mirror (half size) | 1440 | 10.4 mm | 5.2 mm |
| walking, 6 m, 60 deg (assumed lens) | 1440 | 4.8 mm | 2.4 mm |

So one version with **2 mm** error serves both at 1440 rows. At 2160 it must be **1.5 mm**, or the neighbours fall inside the whole-car distance. The rule: whole when half a pixel is smaller than the version's error. At 1440 rows that is about 5 m on foot, and 11 m through the 30 degree lens. Use the lens and the rows, not a fixed distance.

**Swap or fade?** A plain swap, if the error is under half a pixel and materials are the same. A dithered fade draws both cars, needs its own shader, and puts a pattern into our reflections pass. Keep it as the answer if the swap is seen. (OWN)

## 5. Shadows and mirrors
- Unreal: a planar mirror draws "your entire scene" twice, and a distance factor above 1 makes the mirror use lighter versions than the main view. READ https://dev.epicgames.com/documentation/en-us/unreal-engine/planar-reflections-in-unreal-engine
- Unigine: a lighter surface for reflections only, hidden from the main camera, and a distance scale. READ https://raw.githubusercontent.com/unigine-engine/ai-docs/main/ai_docs/md_docs/content/optimization/reflections/index.md
- The same frame study: its water mirror is redrawn at 240 x 120, its reflection cube has very low-poly meshes and no cars. READ
- For shadows I found no page to cite on lighter casters. It is common practice as far as I know. (OWN) Our cars cast no sun shadow today (leads, section 2), so nothing is won there now.
- **For us:** the light version in the mirror for every car but the chosen one, at once. For the chosen car try it last: its tyres meet their own reflection, and a mismatch shows there. (OWN)

## 6. The build, in steps (OWN)
**Step 0, before any code.** From A's table: triangles and draws a car, how many sit under `COCKPIT_HR`, `COCKPIT_LR`, or have `lodIn`/`lodOut` or `isRenderable` set, and which cars list lighter files. Then the leads' test: unchosen cars shown, then hidden. **If hiding them hardly moves either time, stop here.**
**Step 1, the reader.** If two cabins are both drawn, draw one. This may be a large part of the win and has no visible risk if the plain one goes.
**Step 2, the light list**, in the parse worker after the merge, one car at a time, chosen car's neighbours first:
1. Clean: drop triangles with non-finite points or no area. Weld on the exact bits of position, normal and uv, as a map only, points untouched.
2. Seen or not: a small depth-buffer drawer in the worker, 128 views round the whole sphere, 512 to 1024 pixels, all materials together, glass and alpha-tested skipped as blockers. Keep seen triangles plus two rings of neighbours. No new dependency, and node can test it.
3. Simplify all materials in one call: `ErrorAbsolute`, 0.002 m (0.0015 for a 2160-row screen; it is in the key), target 0, normals 0.5, `ErrorClamped`, `Prune`. Glass and the body skin: weigh uv as well. Split the result by material through each point's range.
4. Give back index lists only, and `parts` runs worked out again.
**Step 3, the swap.** Two geometries share the same point buffers. Draw the light one once, unseen, before it is needed. On foot: ask for the full pictures at about 15 m (at 7 m/s that leaves over a second), go whole at the pixel rule, go back 25 % farther out. For the chosen car: whole before the glide starts. For an idle shot: whole ready before the cut, or the shot waits. One car's swap a frame.
**Step 4, only if draws are the cost:** flat opaque materials into one draw with colours on the points. That makes a new point buffer and a new shader, so shading must be compared again.

**Budgets to hold it to (aims, not findings).** Light car: 25,000 to 40,000 triangles, the game's own B size plus some cabin; 2 mm error wins over the count if they disagree. Work: under 2 s a car, all in the worker, nothing over 1 ms on the page. Memory: under 1 MB a car (40,000 triangles are 480 kB of indices). Swap frame: no longer than its neighbours.

**The cache, and a clash to settle.** `carcache.js` says cars are kept in memory only, because a copy on disk "would be a second store of another author's work, and is not made". The note says kept in a cache there. **Index lists settle it:** they hold no shape, picture or name, and mean nothing without the installed file. Memory only first; write to disk only if the 2 s are felt. Key: hash of the kn5's bytes + version of our recipe + meshoptimizer version + the settings. Not name, date or path. Skins are not in the key, as the shape does not depend on them. A list whose highest index is past the car's points is thrown away and made again.

**When a car is broken, it is drawn whole.** Never a hole, never an error on screen; the reason goes to the log as "car N".
| fault | sign | answer |
|---|---|---|
| unwelded or faceted | under 30 % of triangles removed | try `Permissive` with uv seams protected, else whole |
| normals inside out | under 20 % of the paint's area seen | skip step 2.2 |
| holes, open shells | the picture test below fails | skip step 2.2, simplify only |
| no uv area (one car measured so) | sum of uv area is 0 | leave uv out of the weights |
| already light | under 40,000 triangles | leave it |
| too large or too slow | over 5 s | stop the worker's job, whole |

**Tests that could fail**
1. Made-up shapes in node: a box in a box (inner goes), the same with a glass side (inner stays), a thin double panel (both sides stay), an open-bottomed box (its inside stays, because of the mirror), a seam and a two-material edge (no gap opens).
2. Every point of the whole car's seen surface lies within the set error of the light one, sampled by us, not taken from the library's own error figure.
3. Pictures: each car, light against whole, at the swap distance, 24 angles round, two heights, plus the mirror. Outline off by no more than one pixel; no patch of clearly different colour larger than 3 x 3. **Must be shown to fail** at 20 mm error.
4. Walking in and out across the border for a minute: one swap a crossing, none while standing on it.
5. Longest frame during 50 swaps, against 50 runs with no swap. The same file and recipe give the same list twice; one changed byte gives a new key.
6. In the end, his eye: turn, walk up, crouch. Highlights sliding over paint is the thing to watch.

## Weak points
- **Paint is judged by its highlights, not its outline.** 2 mm of shape can still bend a reflection visibly on clearcoat, and the pixel rule says nothing about it. Test 3 in the showroom's own light is the real gate. If it fails, raise the normal weight before lowering the error.
- How far these cars shrink at 2 mm is unknown. The game's 20-25,000 is a hand-made figure seen in a race, not a slow turntable.
- meshoptimizer is a new dependency, so it needs his yes: version 1.3.0, MIT. The app's page rules carry `'unsafe-eval'` (CODE: `src-tauri/tauri.conf.json`), which should let WASM run; not tried.
- Everything rests on cars being the cost, which nobody has measured yet.
