# The garage theme: research for L316 (night item 4), pane A, 2026-12-10

LAP: L320 night item 4 — research only, no code and no branch. TIER: just do it (research).
His 03:00, verbatim: "yes, but we also make the garage theme a real place, the rest of the themes are just like, the skybox with the added ground needed to hold the platform with the cars and their positions within space there"
Context: briefs/t180_home_launcher.md:68-76 (his 02:48, the camera moving between parked cars; a garage made in Blender with a curated spot per T-180),
:103-106 (his 03:00), :108-111 (Paint builds the same world), :248-253 (his 13:45 ring and 13:48 lit slot). Plan: loop/plan_t180_hub_roadmap_2026-12-09.md:111-112.

Method: three web researchers ran in parallel, one for each question below. I checked the builder's code at origin/e-l320-fixes c764c2a75 (worktree C:\consonance-scratch\a-l320fx) myself.
Each claim is marked **checked** (a page or file was read) or **inferred** (my reasoning, or a researcher's lead it did not open).
"[S]" means only a search summary was seen, so the claim is a lead, not a reading.

## 0. What the hub already has (checked, in the builder at c764c2a75)

- **The showroom is a ring now.** It is not a set of hand-placed spots. `app/home/world/ringlayout.js:1-7` puts every T-180 on its own turntable, evenly spaced on one circle, from his 13:45. The camera sits outside the ring and looks in, so the far side of the ring stands behind the chosen car.
  - The ring's radius grows with the number of cars: `ringRadius(n)` at :14, `SPACING` 14 m at :9.
  - From that code (checked, by running `ringRadius`): n = 6, 12, 18 and 24 give radii of 14.00, 27.05, 40.31 and 53.63 m.
  - With the camera 10.03 m outside its slot, the space the ring needs is about 48.1, 74.1, **100.7** and 127.3 m across.
- **The move between cars is built and tuned already** (`world.js:50-67`, `GLIDE`, his 13:51):
  - It takes 0.5 s for one slot, plus 0.05 s per extra slot, up to 0.85 s.
  - It opens with a 14 % anticipation: the camera backs off 0.35 m and swings 3 % the other way.
  - The ease is w^k/(w^k+(1-w)^k) with k = 3.
  - The FOV goes from 30° to 40° with speed, on a spring with damping 0.45, so it overshoots about 20 % as it settles.
  - The old slot's lights go down over 0.10 s. The new slot's lights start at 90 % of the move and come up over 0.18 s.
  - An arrow pressed mid-glide **retargets the glide and never queues** (`world.js:9`, :382-388).
- **The floor light is baked once per look**, with no car in it (`world.js:19-21`):
  - `bake/<look>_slotsky.png` and `bake/<look>_pool.png` hold the floor light.
  - `<look>_sky.png` is the sky.
  - A change of look swaps those textures. No material is rebuilt (`world.js:24`, :195-214).
  - A baked-lightmap garage would therefore be the same idea at a bigger scale, not a new one.
- **There is no GLTFLoader in the builder.** It vendors three r187's WebGPU build (`app/vendor/three/build/three.core.js:6`, `REVISION = '187'`) and a short list of addons (`app/vendor/three/addons/`). GLTFLoader, DRACOLoader, KTX2Loader and the meshopt decoder are not among them (checked by Glob and Grep).
- **The world reads compressed DDS already.**
  - At c764c2a75, `ddstex.js:5,12-13` uploads BC1, BC2 and BC3 as their own blocks. It refuses DX10 headers.
  - My a-l320-dx10 branch (72383f9, hand-back p-l320-dx10-A_2026-12-10.md:20-25) adds the DX10 header and BC7, which go to the GPU only compressed.
  - Whether that branch has landed: not checked here.
- **The open has no room left** (checked, handback/p-l320-landing-P_2026-12-10.md:52-62).
  - His installed cold open: first frame ≈ 3,892 ms.
  - The intro covered about 3.8 s of its 4,000 ms cap. `cars (5 first)` alone took 2,106 ms and `compile` 173 ms.
  - The intro's cap is one constant, `CAP_MS` (handback/p-l319-intro-C_2026-12-09.md:110).
- **Reading from disk** (checked, my async note, handback/p-l320-async-A_2026-12-10.md): through the world's IPC, one file at a time read at about 200–230 MB/s, and five together at 280–305 MB/s.

## 1. Showroom car-select menus: what makes the move between cars feel good

**The honest result first.** The researcher found **no primary source** (GDC talk, postmortem or developer interview) on the camera, timing, light or sound of the move between cars in NFS Underground 2. The same holds for the other games named: GT, Forza, Burnout's junkyard, Midnight Club, NFS MW/Carbon, and CM's showroom. **No source gives a transition time in ms for any of them.** What follows is built from indirect sources, marked by strength. Finding the real timings would need frame-counting of gameplay captures, which is a different method and was not done.

| # | lesson | source | strength |
|---|---|---|---|
| 1 | Ease the camera slow–fast–slow, and blend from wherever the camera is NOW, not from a fixed start. | A Polycount description of NFS (2015)'s parts garage: "an ease curve (slow start, fast move, slow end)", blending from the current pose to a preset one. https://polycount.com/discussion/comment/2615353/ | [S]; the page returned 403 |
| 2 | Short hops: about 375 ms for a large transition. Over 400 ms "may feel slow". | Material Design (m1) motion durations, https://m1.material.io/motion/duration-easing.html | [S]; UI guidance, not games |
| 3 | A move seen many times wears thin faster: over about 150 ms reads as sluggish "by the tenth visit". | https://bugnet.io/blog/menu-ux-mistakes-indie-games-make | [S]; a weak source |
| 4 | Never lock input during a move, and never replay a transition per press: presses move the target. | https://bugnet.io/blog/how-to-fix-input-that-feels-unresponsive ; a mash-replays-transitions bug, https://gitlab.com/RolledOut/rolledoutissues/-/issues/69 | [S] |
| 5 | Hiding a load behind motion works only while the motion stays short. Mass Effect's elevators hid loads, players disliked them, and ME2 dropped them; the remaster lets you skip them. | https://kotaku.com/completely-new-transition-system-in-mass-effect-2-is-5419999 ; https://www.gamesradar.com/mass-effect-legendary-edition-includes-the-option-to-skip-the-elevator-loading-screens | [S] |
| 6 | Never show a half-loaded car. GT7 players report a car briefly in stock paint while its custom paint loads. | https://www.gtplanet.net/forum/threads/gran-turismo-7-bug-reports.404869/page-5 | [S] |
| 7 | No exposure jump on a camera cut. GT7 players report a white flash at a garage camera switch. | same GT7 thread | [S] |
| 8 | Light for reflections on the paint. Turn 10's UI agency tuned its animations for "the best high-contrast reflections possible", matching "camera angle, lens, lighting" to the game. | https://weareroyale.com/case-studies/forza-motorsport/ | checked (page read) |
| 9 | A little camera freedom at rest, within framing limits: GRID's real-time menus let the player re-aim the camera, bounded. | https://motionographer.com/2008/06/30/real-time-motion-graphics-grid | checked (page read) |
| 10 | Spatial menus cost load time, and players resent the cost more than they enjoy the space (Dirt 2's 3D menu "takes ages to load"; Forza car changes up to 30 s on one console). | https://ipv6.gamereactor.eu/colin-mcrae-dirt-2-review/ ; https://forums.forza.net/t/ps5-pro-very-long-loading-times-when-changing-cars-or-accessing-collection-slow-tune-loading/773542 | [S] |

**Sound.** No source on whooshes, engine revs on select, UI ticks or music ducking in any of these games (not found). Ben Minto's Burnout audio retrospective does not cover the front end (https://designingsound.org/2017/08/31/burnout-a-sound-design-retrospective-with-ben-minto/, checked).

**Against what the hub has (inferred):**
- Lessons 1, 4 and 8 are already met by `GLIDE`: the ease, the retarget-never-queue rule, and the lights coming up at arrival.
- Lesson 2 is the one gap. The hub's one-slot move is 0.5 s and its longest 0.85 s, both over the 375–400 ms guidance. That guidance comes from flat UI, though, and his 13:51 tuning is his own choice.
  - I would not shorten it on this evidence.
  - If he finds the ring slow when scrolling far, the lever is `T_PER_SLOT`/`T_MAX` (skip ahead faster), not `T1`.
- Lesson 6 applies directly to the garage: a car on a slot whose kn5 has not arrived should stay dark or under a silhouette and fade in whole, never swap materials on screen.

## 2. Blender → three.js r187: named markers in glTF/GLB

### What works (checked, in the sources named)
- **Empties export as plain glTF nodes.** Any object that is not a mesh, camera, light or armature becomes a generic node (https://raw.githubusercontent.com/KhronosGroup/glTF-Blender-IO/main/addons/io_scene_gltf2/blender/exp/tree.py). GLTFLoader makes them `Object3D`s. `getObjectByName` finds them by their **cleaned** name (see below).
- **Custom properties survive.** They export as glTF `extras` when "Include > Custom Properties" is ticked (the manual's source, https://raw.githubusercontent.com/KhronosGroup/glTF-Blender-IO/main/docs/blender_docs/scene_gltf2.rst). GLTFLoader's `assignExtrasToUserData` merges an object-valued `extras` into `object.userData` and ignores any other type with a warning (https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/jsm/loaders/GLTFLoader.js).
- **Units:** glTF units are metres and +Y is up (glTF 2.0 §3.4, https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html).

### What breaks

| item | symptom | fix | source |
|---|---|---|---|
| Blender's `.001` duplicate suffix | `getObjectByName('spot_x.001')` returns undefined | `PropertyBinding.sanitizeNodeName` turns whitespace into `_` and deletes `[ ] . : /`, so the name arrives as `spot_x001`. Key the markers by a custom property instead. | https://raw.githubusercontent.com/mrdoob/three.js/dev/src/animation/PropertyBinding.js (checked) |
| The same name twice | the second arrives as `name_1` | unique names; the glTF spec does not require them unique (§3.3) | GLTFLoader.js `createUniqueName` (checked) |
| **An empty used as a camera marker** | the camera points 90° off (inferred, not tested) | With +Y Up, the exporter multiplies **cameras and lights only** by a −90° turn about X, and **not empties**. Export real Blender cameras as the `cam_` markers, or apply the −90° X turn in code. | tree.py (checked: the correction is applied only to cameras and lights) |
| An exported camera's aspect | a stretched picture | set `aspect` to the canvas and call `updateProjectionMatrix()` | GLTFLoader.js (checked) |
| Area lights, Hemi lights, World lighting | missing from the export, with an "Unsupported light source" warning | bake them, or use `scene.environment` | https://raw.githubusercontent.com/KhronosGroup/glTF-Blender-IO/main/addons/io_scene_gltf2/blender/exp/lights.py (checked) |
| Light units | the scene far too bright or too dark | Use the exporter's Standard mode. Point and spot lights: W ÷ 4π × `PBR_WATTS_TO_LUMENS`, sun: W/m² × the same constant (683 in the commit that added it). three.js has been physical-only since r155. | lights.py; https://github.com/mrdoob/three.js/wiki/Migration-Guide (checked); the constant's current value was not seen |
| Spot cone | a different cone | outer = spot_size/2, inner = outer·(1−blend); three's angle = outer, penumbra = 1 − inner/outer; range 0 (infinite) unless Custom Distance is on | light_spots.py, GLTFLoader.js (checked) |
| **Lightmaps** | glTF has no core lightmap slot; the loader sets `aoMap` from occlusion but never `lightMap` | Load the bake yourself and set `material.lightMap` with `lightMap.channel = 1`. `TEXCOORD_1` arrives as `uv1`. | GLTFLoader.js; https://threejs.org/docs/pages/Texture.html (checked) |
| A lightmap's flipY | the bake upside down | glTF textures load with `flipY = false`; a `TextureLoader` texture defaults to true. Set it false. | same (checked) |
| A lightmap's colour space | washed out or too dark | set `colorSpace` (an EXR/HDR lightmap is linear); an aoMap is `NoColorSpace` | https://threejs.org/docs/pages/MeshStandardMaterial.html (checked) |

Two caveats on the table:
- The MeshStandardMaterial page still says a lightMap "requires a second set of UVs". The Texture page and the Migration Guide (r151: aoMap and lightMap follow `.channel`; r152: `uv2` renamed `uv1`) say the set follows `.channel`. Set it explicitly (checked: the pages disagree).
- The world runs `WebGPURenderer` with node materials. That the lightMap and channel path behaves the same there is **inferred, not checked**. Test it first.

### What it costs

| item | figure | source |
|---|---|---|
| Meshopt vs Draco decode (native, i7-8650U, 2019) | Sponza 3.71 vs 169 ms; Buddha 14 vs 401 ms; Nyra 0.45 vs 19 ms | https://gist.github.com/zeux/b48678a44944187c16f55ad6cca45e78 (secondary) |
| the same, on file size | Sponza 645 vs 699 KB; Buddha 2.99 vs 1.86 MB; Nyra 151 vs 99 KB | same |
| Meshopt codec throughput | 3–6 GB/s native | https://github.com/zeux/meshoptimizer/blob/master/README.md |
| PNG/JPEG on the GPU | 4096² with mips ≈ 90 MB whatever the file size; compressed GPU formats 4–8× less memory and 4–8× faster upload; decode-and-upload of PNG/JPEG "a very common source of dropped frames" | https://www.donmccurdy.com/2024/02/11/web-texture-formats/ |
| KTX2 examples | Lamp 96 → 21 MB; Duck 1.5 MB → 277 KB | https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md |
| shadow passes | point light +6 scene renders; spot or directional +1 | https://discourse.threejs.org/t/how-to-optimize-shadow-rendering-in-three-js-for-better-performance/64681 (forum) |
| WASM decode in the browser, Basis transcode, GLB parse time, lights that hold 144 Hz | **not found** | — |

**Against his 4 s cap and the 144 Hz bar (inferred, from §0's checked figures):**
- **At the open:** there is no room. His cold open already reaches about 3.8 s of 4.0 s before any garage loads. A garage in the cold path either misses the cap or delays the cars. So the garage cannot be on the open's critical path.
  - Read time is cheap: a 20 MB GLB at 200–230 MB/s is about 90–100 ms (inferred arithmetic).
  - Decode, upload and the shader compile are the unknowns (`compile` alone was 173 ms on his open).
- **Per frame:**
  - Baked light costs one texture fetch.
  - Live shadow-casting lights cost whole scene passes.
  - A garage with its static light baked, its static geometry merged to a few draw calls, and only the slot's own fixtures live (as now) should keep to the 6.9 ms p95 that the ring holds today. This is inferred and must be measured with the bar's own method (tick + render + `W.done()`) before it ships.
- **Textures:** the world's DDS path already uploads BC blocks with no decoder or WASM. Garage textures shipped as BC1/BC3 DDS (or BC7 once a-l320-dx10 lands) need **no KTX2Loader and no Basis transcoder** (inferred from ddstex.js; the formats are checked).
  - What that path gives up: BC is desktop-only, and KTX2 would also serve mobile GPUs. The hub runs only on his PC beside AC, so nothing is lost.

## 3. Free-licence garage assets

**What "checked" means in this table.**
- *Item page* means the licence is stated on that item's own page or API record.
- *Site-wide* means it rests on the site's licence page:
  - Poly Haven: "licensed as CC0", "you do not need to give credit", https://polyhaven.com/license.
  - ambientCG: CC0, https://docs.ambientcg.com/license/.
  - Both sites state that everything they publish is CC0, so the risk is low. Still, the licence was not confirmed item by item.
- Triangle counts are as each page states them. Poly Haven's API "polycount" matched its page's tris on the one item compared (14,576 against "15K tris").
- Memory columns are **computed, not stated**, by these formulas:
  - W·H·4 B·1.33 per uncompressed RGBA map with mips;
  - BC7 (or BC3/BC5) at 1 B/px·1.33; BC1 at 0.5 B/px·1.33;
  - an HDRI as float16 RGBA, W·H·8 B, with no mips.

| # | item | licence (where confirmed) | tris | textures | memory uncompressed / BC7 (computed, MiB) |
|---|---|---|---|---|---|
| 1 | [Metal Tool Chest](https://polyhaven.com/a/metal_tool_chest) | CC0 (item page) | 14,576 | 3 maps (diff, normal, ARM), 1k–8k | 2K: 63.8 / 16.0 |
| 2 | [Tool Cart](https://polyhaven.com/a/tool_cart) | CC0 (site-wide) | 29,394 | 3 maps | 1K: 16.0 / 4.0 |
| 3 | [Old Tyre](https://polyhaven.com/a/old_tyre) | CC0 (site-wide) | 2,880 | 3 maps | 1K: 16.0 / 4.0 |
| 4 | [Steel Frame Shelves 01](https://polyhaven.com/a/steel_frame_shelves_01) (02, 03: 8,396) | CC0 (site-wide) | 4,348 | 3 maps | 1K: 16.0 / 4.0 |
| 5 | [Worn Metal Rack](https://polyhaven.com/a/worn_metal_rack) | CC0 (site-wide) | 6,372 | 3 maps | 1K: 16.0 / 4.0 |
| 6 | [Mounted Fluorescent Lights](https://polyhaven.com/a/mounted_fluorescent_lights) | CC0 (site-wide) | 17,820 | 4 maps (+ emission) | 1K: 21.3 / 5.3 |
| 7 | [Rollershutter Door](https://polyhaven.com/a/rollershutter_door) | CC0 (site-wide) | 1,104 | 3 maps, dropping its graffiti diffuse variant | 1K: 16.0 / 4.0 |
| 8 | [Barrel 01](https://polyhaven.com/a/Barrel_01), [Barrel 03](https://polyhaven.com/a/barrel_03) | CC0 (site-wide) | 2,682 / 1,473 | 3 maps (assumed) | 1K: 16.0 / 4.0 |
| 9 | [Bench Vice 01](https://polyhaven.com/a/bench_vice_01) | CC0 (site-wide) | 2,864 | 3 maps (assumed) | 1K: 16.0 / 4.0 |
| 10 | [Hand Truck](https://polyhaven.com/a/hand_truck) 13,220; [Portable Welding Cart](https://polyhaven.com/a/portable_welding_cart) 29,418; [Caged Hanging Light](https://polyhaven.com/a/caged_hanging_light) 22,893 | CC0 (site-wide) | as listed | not checked | ~16.0 / 4.0 each at 1K |
| 11 | [Car lift](https://sketchfab.com/3d-models/car-lift-1b4ae76820294373bc19ee16b9a4db61) (Sketchfab) | **CC BY**, "Author must be credited. Commercial use is allowed." (item API record) | 21,136 faces | 11 or 14 textures at ≤1K (Sketchfab's two APIs disagree) | 11×1K: 58.5 / 14.6 |
| 12 | [Carlift](https://sketchfab.com/3d-models/carlift-2dfad5340895423b8ec58fc392e4af32) (Sketchfab) | **CC BY** (item API record) | 3,272 | 3–4 maps at 4096 | at 4K: 255 / 63.8; at 2K: 63.8 / 16.0 |
| 13 | [Workbench Low-poly](https://sketchfab.com/3d-models/workbench-low-poly-01c0b5991ad448ed917845df202867c2) (Sketchfab) | **CC BY** (item API record) | 1,708 | 3 maps at 2048 | 2K: 63.8 / 16.0; 1K: 16.0 / 4.0 |
| 14 | [Concrete 048](https://ambientcg.com/view?id=Concrete048) (ambientCG), the floor | CC0 (item page) | — | colour, normal, roughness, AO, metal, displacement; 1K–8K | 2K packed to 3: 63.8 / 16.0 |
| 15 | [Corrugated Steel 009](https://ambientcg.com/view?id=CorrugatedSteel009) (ambientCG), the walls | CC0 (site-wide) | — | the same 6 maps | 1K packed to 3: 16.0 / 4.0 |
| 16 | [Autoshop 01](https://polyhaven.com/a/autoshop_01) HDRI | CC0 (site-wide) | — | 1k–16k | 2K: 16; 4K: 64 |
| 17 | [Empty Warehouse 01](https://polyhaven.com/a/empty_warehouse_01) HDRI | CC0 (site-wide) | — | up to 16k | 2K: 16; 4K: 64 |
| 18 | [Auto Service](https://polyhaven.com/a/auto_service), [Aircraft Workshop 01](https://polyhaven.com/a/aircraft_workshop_01) HDRIs | CC0 (site-wide) | — | up to 16k / 17k | 2K: 16; 4K: 64 |

**CC BY items:**
- Each one's attribution line is its title, its author as named on the item page, its URL, and "CC BY". The licence version is not stated in the API record and must be read on the page.
- The authors are not copied here. They go into the product's credits file only if an item is used.

**Excluded:**
- A CC-BY "retro garage interior" whose description names two real production cars.
- A car-on-lift model of a real production car.
- A pit-garage scene of 859k faces.
- A CC0 "covered car", a car shape under a cover, is left out under the no-real-car rule.
- The only CC0 workbench found is a 256 px medieval one, out of style.

**Gaps:** no CC0 two-post car lift was found (a Sketchfab CC0 search returned none), no realistic CC0 workbench, and no modular CC0 garage shell. Kenney and Quaternius are CC0 but low-poly in style, so they don't fit "a real place".

**To check by eye before any use:**
- Brand signage in the two auto-shop HDRIs (photographs of real shops). This matters only if the HDRI is seen as a backdrop, not blurred into light.
- Logos inside the Sketchfab lifts' textures (not inspected).
- The roller door's graffiti map, which is dropped.

**One coherent set (computed by the researcher; I re-added the rows):**
- Triangles, about **225k** with one tool chest. That is under 300k, before the cars. The rows:
  - tool chest 14,576; tool cart 29,394;
  - 12 tyres 34,560; 3 shelves 13,044; rack 6,372;
  - 4 light fittings 71,280; 2 barrels 5,364;
  - 2 lifts (item 11) 42,272; workbench 1,708; vice 2,864;
  - 3 doors 3,312; a shell of about 1,000.
- Textures: 351.4 MiB uncompressed plus a 2K HDRI (16 MiB) is **about 367 MiB**, over a 256 MB budget. With every set at 1K it is still about 272 MiB.
  - **As BC7: about 104 MiB.** With BC1 for the colour maps: roughly 60–70 MiB.
  - So compression decides the budget, not the asset choice.
  - PMREM of the HDRI adds about a third on top of its figure.
- **This set is sized for one ordinary garage, not for the ring.** §0's ring is about 100 m across at 18 cars, the size of a hangar. A garage this size holds the 4–6 cars near the camera. That gap is the crux of the recommendation below.

## Recommendation (confidence: medium)

**Don't build it the way the brief's 02:48 lean says.** That lean is a curated garage with a `spot_<car id>` and a `cam_<car id>` marker per T-180, read by name (briefs/t180_home_launcher.md:74). Three reasons:

1. **It forks the world.**
   - Since his 13:45, the hub's showroom is a ring: N slots from `ringlayout.js`, a glide along the circle tuned to his 13:51 (`GLIDE`), and a lit slot with baked floor light per slot.
   - Markers per car mean a second layout, a second camera path (a spline through `cam_` poses, not an arc), and a second way to light a slot.
   - Paint (:111) would have to stand on both.
2. **Spots keyed by car id break on the cars he actually has.**
   - The ring has one slot per T-180 the hub finds, however many: `N_DEFAULT` 18 is only the prototype's count.
   - A garage modelled with a fixed set of named spots has nowhere for a car it did not name, and a hole for one he removed.
3. **Names are fragile across the export.** Blender's `.001` arrives as `001`; duplicates get `_1`. An empty used as a camera comes out turned 90° from a real camera (inferred, untested).

**Build it this way instead: the garage is a LOOK of the ring, not a new layout.**
- It is a Blender scene built **around the ring's geometry**: a round or polygonal hall, with the room sized to `ringRadius(N)`. The cars stay where `ringlayout.js` puts them.
- The camera path, the glide, the slot fixtures and the per-slot bakes carry over unchanged.
- What the garage file carries:
  - its walls, floor and props;
  - one marker, `ring_centre`, as a custom property, not a name;
  - its own baked lightmaps, in place of `<look>_sky/_slotsky/_pool`.
- Because the size changes with N, build two or three halls: up to 8, up to 14 and up to 20 cars (inferred bands). Pick the smallest that fits, and use a void look above the largest.

**What it costs, and how it stays inside the bars:**
- **Not on the open's critical path.** Open in the void look, then cross to the garage once it is ready, or open straight to the garage only when its files are warm. The cap has no room for it (§0).
- **Textures as BC DDS** through the existing `ddstex.js`, so no KTX2 or Basis code.
- **Geometry** with no compression, or Meshopt; skip Draco (20–40× slower to decode in the one benchmark found).
- **One new vendored file:** three's own `GLTFLoader.js`, from the r187 examples. That is a new addon in the builder and needs his yes as a dependency (CLAUDE.md, "Dependencies").
- **The light baked; only the slot's own fixtures live**, as now.
- **Before it ships:** measure the garage on the 144 Hz bar's own method, and measure decode and compile on his machine. Those figures were not found anywhere.

**Assets:** Poly Haven CC0 props and HDRIs plus ambientCG CC0 materials cover it. A car lift is the only gap that forces CC BY. A lift is not needed on a showroom ring, so the whole garage can be **CC0 only** (inferred).

**What would change my mind:**
- If he wants the garage to be an ordinary-sized room with a few cars and no ring, then the ring and the garage are two different showrooms. The marker file is then the right tool, keyed by a `spot` index property (`spot: 1..K`) and holding at most K cars, not by car id.
- That is his call. His 02:48 "curated spots for each t-180" and his 13:45 ring cannot both hold at 18 cars in one garage-sized room. A garage that holds the ring is about 100 m across, a hangar.

**Falsifier:**
- A Blender scene built around `ringRadius(18)`, exported with its bake as BC DDS, that cannot be read and shown within 1 s of the void look's ready on his machine; or
- one that pushes the frame p95 over 6.9 ms during a glide.

Either means a garage look on the ring is the wrong shape, and the hall should hold fewer cars.

**Unwelcome:**
- Question 1 has no primary source behind it. The one game he named has no recorded timings, camera or sound anywhere the researcher could reach.
- The "real place" he asked for, holding every T-180 at once, is a hangar, not a garage.

**Not done:**
- Frame-counting of gameplay captures.
- Any measured decode or compile time.
- A visual check of the CC BY items and HDRIs for marks.
- The −90° empty test, which is cheap: export one empty and one camera with the same rotation and compare them in three.js.
