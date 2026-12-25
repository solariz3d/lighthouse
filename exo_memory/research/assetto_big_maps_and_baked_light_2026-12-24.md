# Big open maps in Assetto, light baked for one hour, and what his own patch has: the three gaps before the first test (web and his installed files, 2026-12-24)

Marks as in the older files: **READ** = I opened the page or file and saw the line. **READ~** = a helper read it through a page reader; I did not see it. **SUMMARY** = search result only. **OWN** = my reasoning. Nothing was run in the game.
`ext/` = the `extension` folder of his installed game. Its patch is 0.2.11, build 3465 (READ `ext/config/data_manifest.ini:15-16`).
Builds on `world_into_assetto_2026-12-23.md` and `assetto_big_map_by_patch_2026-12-24.md`; not repeated here.

## The core
1. **The soft dark has a door, and our writer can use it:** a small file beside the track, one byte for each point of each mesh. It works on the sand's shader and on the wall's. The patch reads the same kind of file for the big tracks already on his PC.
2. **The bounce has no door of its own that holds a baked colour on the sand.** It goes into the ground's big picture (`txDiffuse`), as a tint for the chosen hour.
3. **A trap, and a gift:** past the reach of the sun's shadows, the patch works the shadow out *from that byte*. A canyon wall baked too dark goes black in the distance; baked on purpose, it carries the far shadows of the hour for nothing.
4. **Makers of the well-known big maps publish almost no figures.** What there is comes from modders' threads, and agrees with our plan: few meshes, land joined into groups, a thin shape to drive on.

## 1. What others learnt
| what | who, where | mark |
|---|---|---|
| **Land in three grids**, 250 m at 1 m, 1,000 m at 4 m, 2,500 m at 10 m; full detail within 500 m of the road, middle to 2,000 m. This was the plan at the start | track builder, 2024 [A] | READ |
| Then cells of the same detail are joined, up to a set number of points: "from thousands to hundreds of terrain objects" | same [A] | READ |
| The land alone came to 2.7 million points, "less than ideal"; no frame rate given | same [A] | READ |
| **Far versions of big land meshes misbehaved:** with 50 m cubes they worked, "with large terrain meshes it was unpredictable whether the LOD-in and -out did anything at all". That was the game's own editor setting. The asker did not know if distance runs to the origin or the mesh | same [A] | READ |
| Distance "works on a radius around the mesh rather than a bounding box seemingly": near and far version need the same radius, or they swap at different places | modder, 2020 [J] | READ |
| Seams: tiles simplified one by one left gaps between them, and land came up through the road | thesis, 2024 [T] | READ~ |
| **Joining small things won:** draws 4,818 to 3,737, frames 75 to 85, with more triangles than before (23 cars, 2560x1440) | Donington's maker [B] | READ |
| **Cutting mountains won a little too**, 50 to 60 more pieces, since pieces out of view are dropped | another maker [B] | READ |
| A mesh of four materials counts as four draws | same thread [B] | READ |
| "a good number for DIPs is about 1000, 500 or less for textures" (DIP = draws) | forum user, 2022 [H] | READ |
| 1 to 1.5 million triangles for a track, as much again for grass, "no actual limit" | forum user, 2017 [P] | READ |
| **A 100 km² map** had to be split into several files: "ksEditor can't handle the size". A picture shared by many files is loaded once, from the first; dropping the doubles took one file from 417 MB to 11 MB | its maker, 2025 [C] | READ |
| **What broke:** with the start spots in a second file, the car spun as if in space; in the same file as the track it worked. One case, no cause found | track maker, 2021 [D] | READ |
| The shape to drive on: cut every 400 m, or 4,000 to 5,000 triangles, was best for the Targa Florio | its maker [B] | READ |
| Another says about 10,000; much denser and "your cars can start falling off the floor" | forum user [A] | READ |
| Driving shape only within 25 m of the road | track builder [A] | READ |
| Meshes a car can hit get no far version | forum user, 2023 [G] | READ |
| **Far from the middle:** the wheel shook on a track far out (and very low); "at +/- 5,000 meters from zero it feels right" | track maker, 2021 [E] | READ |
| **Shutoko:** a "drastic performance improvement" came with a new driving shape, a new collision shape and new far versions. Its new road bumps stayed rough "because of the 32-bit physics engine and the size of SRP" | release notes, copied on a mod site [S] | READ |
| Pacific Coast: bushes and fences end at 500 m, pines at 1,000 | its settings file [PC] | READ |
| LA Canyons: no far versions in its settings file; the far-land section is there, switched off | its settings file [LC] | READ |
| LA Canyons 1.0 "streamlined maps", to end a 4 second lag | search result | SUMMARY |
| "Short routes (2-20 km) work best: Assetto Corsa loads the whole track at once", with land drawn to 40 km | a track generator's guide [M] | READ |

**For our land** (OWN)
- 241 tiles as single-material meshes is what others end with ("hundreds"). Join small props, do not join land further than it can be dropped out of view.
- **Put far versions on through the patch's settings (`LOD_IN`, `LOD_OUT`), and prove one big tile first.** The one report of trouble is exactly our case. Near, middle and far of a tile must share a middle and a radius.
- Start and pit spots go in the same file as the road. All shared pictures go in the first file.
- The driving shape: a strip by the road, in pieces of about 400 m. The open desert would be a coarse shape of its own; nobody was found who did that.
- Our edges lie 6.4 km out, past the 5 km that felt right to one maker. The plan's look at 6 km stays needed.

## 2. Light for one fixed hour
| way | holds | our writer must | costs | on the sand's shader | first? |
|---|---|---|---|---|---|
| **a. A byte a point, `.vao-patch`** | dark only, no colour, never brighter than 1 | write one more file | 1 byte a point; "zero FPS cost" (the author's word) | yes | **1st, the soft dark** |
| **b. The big picture, `txDiffuse`** | colour | multiply one more number into the picture it paints already | nothing new | yes | **2nd, the bounce** |
| c. The patch's live bounce | colour, near the eye | a few lines of settings | "about 0.3 ms" (author) | yes | to compare with b, never both |
| d. `Material_PBR_Multilayer` | a finer dark, in the picture's alpha | two pictures a layer, another material | not found | replaces it | later, only if a is too coarse |
| e. Glow picture (`txEmissive`) | colour, added | another material | not found | no | no |
| f. Screen-made soft dark (ASSAO, HBAO) | dark | nothing | not found | yes | no: the player's own switch |

**a. The byte a point**
- **The file** is a zip with `Config.ini` and `Patch_v5.data`. For each mesh: length of name (int32), name, type (int32, 1 = main), the place of its first point (3 floats), number of points (int32), then one byte a point. (READ [K1] :55-68, :197, :336)
- **Checked on his disk:** I read `ext/vao-patches/ks_nordschleife.vao-patch` by that layout and it ends exactly on the file's last byte: 2,425 meshes, 7,781,250 points, 5.3 MB zipped. Two older ones hold `Patch_v4.data`; there the layout fits until a last entry of another type.
- **The byte** = 255 x the square root of the light left (READ [K1] :49, [K2]); the shader squares it again (READ [S1] :37).
- **Where:** the baker writes `<file name>.vao-patch`, or `main_geometry.vao-patch` (READ [K3] :350, :1272). His patch program holds the names `main_geometry.vao-patch`, `models.vao-patch`, `models_` and the folder `vao-patches` (READ `dwrite.dll`). Which of them it looks for in a new track's folder: try `<name>.vao-patch` beside the KN5 first (OWN).
- **Did it take?** The program has the words "Applying VAO patch ... to ... meshes" (READ `dwrite.dll`); look for them in the patch's log (that they reach the log: inferred).
- **What it darkens:** the sky's light everywhere (READ [S2] :135). Reflections on a track are left whole (:138).
- **The trap:** where no shadow map reaches, sunlight = `saturate(3 x light left - 1)` (READ [S2] :134; used so in [S3], and handed in by the sand's and the wall's shader [S4] :11, [S5] :16). So far sun starts to fade below 0.67 and is gone at 0.33. By the patch's shipped setting shadows reach 1,500 m (READ `ext/config/smart_shadows.ini:60-61`); his own setting was not opened. Inside that reach only the real shadow counts for the sun, with a fade at the edge ([S3] :465, :502).
- **So** (OWN): near meshes carry the soft dark alone. **Far meshes, drawn only past 1,500 m, carry the hour's cast shadow as well:** 0.33 or less where the hub says shade. Open far ground stays at 0.67 or more. A far wall in shade then loses most of its sky light too, so it may look too dark: look at it.
- **Limits:** as fine as the mesh. Sand with points 5 m apart will not show the dark at a boulder's foot; that needs b, or points added there (OWN). Mesh names must be unique (inferred: the entry goes by name and first point).
- `[VAO] OPACITY` and `MULTIPLIER` in the track's settings turn it up and down without a new bake (READ [W1]). In 0.2.11 not found by file and line.
- The shader sources are today's, not a copy from 0.2.11's time.

**b. The bounce in the big picture**
- The sand's colour is `txDiffuse x scans x magicMult`, and only then lit (READ [S4] :42-48). So a tint in `txDiffuse` tints everything there. The picture is laid by the mesh's own coordinates, the scans by the world, so the tint does not repeat.
- **The sum for the hour** (OWN): colour x (sun + sky + bounce) / (sun + sky), each as the hub works it out at that spot. Leave the soft dark out of it, or it counts twice.
- **Where in our code:** `src/export/worldskin.js` (T-180 ca729cf6) paints this picture already, for sand, wall and far alike; it is one more factor in its sums (READ, the file's head).
- **Limits:** a sheet is 6,400 m wide (READ `worldland.js`): 1.6 m a dot at 4,096 dots. Fine for bounce, not for a stone's foot. Colours stop at 1, so a pale wall deep in shade cannot be lifted all the way. Headlights are tinted too. It is right at one hour only: hold the clock.
- The game's sky and sun are not the hub's. Match those first, then judge the bounce.

**c. The live bounce**
- The patch photographs the ground round the camera from above, blurs it and lights walls near it. It needs `[BOUNCED_LIGHT] SUPPORTED = 1` and works best on land of one layer (READ [W2]). Boulders go in `SPOT_MATERIALS`: LA Canyons and Black Cat County do so (READ [LC]; `ext/config/tracks/loaded/ks_black_cat_county.ini:3-8`).
- It is part of Extra FX, which the patch ships switched off (READ [W2]; `ext/config/extra_fx.ini:10, 102-104`). So a player may not have it. If b is used, set `BOUNCED_LIGHT_MULT = 0` in the track's `[LIGHTING]` (key READ [W1], use OWN).

**d.** `ApplyAOFromDiffuse = 1` takes the dark from the picture's alpha (READ `ext/config/tracks/common/materials_pbr.ini:85`). But these materials "use VAO properly" only since a 0.3.0 preview (READ [L649]), so on 0.2.11 do not mix d with a.

**First on one tile, one butte and the road between** (OWN)
1. One small mesh, half its points at 0, half at 255. Seen at once, or the file is not read.
2. a on all three, near meshes. Then b on the same. Then c instead of b, Extra FX on. One picture each, same eye, clock held.
3. The butte alone from 2 km, with and without the cast shadow in its far mesh.

## 3. What his own patch has
Line numbers of the script library: `ext/internal/lua-sdk/ac_track_script/lib.lua`, the one for track scripts. It is the patch's description of its calls; none was called.

| named in the research | in his files | where |
|---|---|---|
| `loadKN5Async`, `loadKN5LODAsync` | **yes** | `lib.lua:8771`, `:8781` |
| `:dispose` on a loaded piece | **yes**: "Dispose any resources associated"; "Use it if you need to remove ... a loaded KN5". Whether card memory comes back is still not said | `:8573-8575` |
| `render.mesh` with our own shader | **yes** | `:14312` |
| `:setMaterialProperty`, `:setMaterialTexture` | **yes** | `:8589`, `:8625` |
| a mesh made by script, `createMesh` | **yes** | `:8719` |
| `physics.addTrackSurface` | **yes, but** "Currently, causes a huge lag, working on solving the problem", and only for scripts allowed to touch the physics | `:9946` and the lines above it |
| cheap copies for a script | not found in his files. But a KN5 loaded again shares its points with the first (one draw each still: inferred) | `:8747-8753` |
| where a track's script lives | `content/tracks/*`; also `extension/config/tracks/*`, `extension/lua/tracks/*`. The settings key that starts it: not found in his files | `ext/internal/lua-sdk/rules.json:13` |
| `[KN5_STREAMING_...]` | **not found**, in settings or program: as expected, it is 0.3.0's | |
| `[TRACK_OCCLUDERS]`, boxes | **yes**, a working example | `ext/config/tracks/loaded/ks_highlands.ini:1296-1308` |
| blocker from a mesh | name `TRACK_OCCLUDER_MESH` in the program; no example | `dwrite.dll` |
| the switch the blockers need | `ADVANCED_CULLING2=1`, a commented line: read as "on unless changed" (inferred) | `ext/config/general.ini:229` |
| dropping far pieces, `USE_CHUNKS` | **yes, 1 = Basic**; Advanced "might hide too much" | `general.ini:245` |
| `MERGE_MESHES` | there, commented, 0 | `general.ini:242` |
| origin shift | **yes, on** | `ext/config/graphics_adjustments.ini:68-70` |
| double precision physics | named only in a note, "activate ... in general settings"; **the switch itself: not found in his files** | `graphics_adjustments.ini:69` |
| view to 20,000 m | **yes** | `graphics_adjustments.ini:77` |
| `LOD_IN`, `LOD_OUT` | **yes**, in use | `ext/config/tracks/loaded/ks_barcelona.ini:729-734` |
| `CAST_SHADOWS = TERRAIN` | **yes**, in use | `ks_highlands.ini:67` |
| `[Material_PBR_Multilayer]`, `NormalizeMask` | **yes** | `materials_pbr.ini:51`, `:83` |
| `[Material_DistantGeometry]`, `[Material_Water]`, `[Material_DistantEmissive]` | **yes** | `ext/config/tracks/common/materials_track.ini:146`, `:55`, `:100` |
| `[LIGHT_POLLUTION]` | **yes**, in use | `ks_highlands.ini:46` |
| `[TREES]` | no settings file uses it; the word is in the program, with `TreeSamples.data` | `dwrite.dll` |
| `[SUBDIVIDE_MESHES_...]` | in the program; no example | `dwrite.dll` |
| `ksMultilayer_objsp_nm4` | the name is in the program | `dwrite.dll` |
| `ksMultilayer_fresnel_nm4` | **not found** in his files | |

The program is packed in places, so a name not found in it is not proof that it is missing; a name found is not proof that it works.

## 4. What this changes in the plan's order of work
- **The order stands.** Size, run, look, road.
- **Step 1:** start spots in the road's own file; shared pictures in the first. Try one big tile's far versions before all 241.
- **Step 2:** nothing. If the plain map is too heavy, our own loading script can be tried on 0.2.11, **for what is seen only.** What is driven on must be in the track from the start: adding it by script is said to stall the game.
- **Step 3, its row "bounce and soft dark ... how is not known yet":** now known enough to build. Soft dark in a `.vao-patch`, bounce in the painted picture, in that order; the half-and-half mesh comes first and takes minutes.
- **New in step 3:** the far shadow of the hour, in the far meshes' bytes.
- **Walls:** if `ksMultilayer_fresnel_nm4` is wanted for the sand, prove its name first; `objsp_nm4` for walls is there by name.

## Not found
Meshes, draws, materials, memory or frame rate for LA Canyons, Shutoko, Pacific Coast, the Portugal open world, or any desert or canyon map, from their makers; what they took out. Two sites refused (overtake.gg, patreon.com). Load times. A map with open ground to drive on across kilometres. The cost of the soft-dark bytes, or of the screen-made kind, measured. What the patch does when two meshes share a name, or the first point differs.

## Keys
Forum, base `https://assettocorsamods.net/`: [A] threads/good-workflow-for-area-extraction-by-dem.3266 · [B] threads/maximize-performance-merge-all-track-objects.777 · [C] threads/how-to-save-track-kn5-without-textures.3465 · [D] threads/build-your-first-track-basic-guide.12/page-82 · [H] the same, page-85 · [E] goto/post?id=17458 · [G] threads/lods-level-of-detail-optimization.3204 · [J] threads/track-optimisations-documentation-instancing-lod-naming-convention-setup.2051 · [P] threads/polycounts.944
[T] https://elib.uni-stuttgart.de/server/api/core/bitstreams/3c57b38b-b906-42f9-9ab9-65191bfbf14d/content · [S] https://acmods.net/tracks/shutoko-revival-project/ · [M] https://github.com/zabooz/map2lap
Settings, base `https://github.com/ac-custom-shaders-patch/acc-extension-config/blob/master/config/tracks/`: [LC] la_canyons.ini · [PC] pacific_coast.ini
Baker, base `https://github.com/ac-custom-shaders-patch/acc-bakeryoptix/blob/master/bakeryoptix/`: [K1] baked_data.cpp · [K2] baked_data.h · [K3] main.cpp
Shader code, base `https://gitlab.com/ac-custom-shaders-patch/public/acc-shaders/-/blob/master/`: [S1] custom/include/common.hlsl · [S2] recreated/include_new/base/_include_ps.fx · [S3] recreated/include_new/ext_shadows/_include_ps.fx · [S4] recreated/ksMultilayer_ps.fx · [S5] recreated/ksPerPixelMultiMap_NMDetail_ps.fx
Guide, base `https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/`: [W1] Tracks-–-General-options · [W2] Tracks-–-Bounced-light · the "zero FPS cost" line: Tracks-–-Vertex-AO
[L649] https://c1xtz.github.io/csp-logs/0-3-0p649
