# How the patch works inside (part 1, 2026-12-28)

**Marks.** READ = I opened it today, source beside it. OWN = my reasoning. **DLL** = READ as plain text inside the installed `dwrite.dll` (0.3.1, build 4302): the word is there for certain, what it does is my inference unless a page says so. Nothing was run in the game.
Short names: `D/` = https://docs.acstuff.club/ · `L30:n` = line n of the 0.3.0 log, https://raw.githubusercontent.com/c1xtz/csp-logs/HEAD/src/content/docs/0-3-0.md (older logs the same way) · `P67`, `P76`, `P81` = `D/changelogs/csp/0-3-2-67`, `-76`, `-81` · `cfg/` = the installed `extension/config/` · `kit` = the installed `extension/internal/lua-sdk/ac_track_script/lib.lua` · `SH/` = https://gitlab.com/ac-custom-shaders-patch/public/acc-shaders (public source, last change 2026-10-12).

## What this lets us do that we did not know (strongest first)

1. **Take each mesh out of the passes it is not needed in, for free.** `[SHADER_REPLACEMENT_…]` with `MESHES =` can set `INCLUDE_IN_CUBEMAP = 0`, `INCLUDE_IN_SECONDARY_VIEWS = 0` (mirrors), `CAST_SHADOWS = 0/1/TERRAIN`, `DISTANT_SHADOWS`, `LOD_IN`, `LOD_OUT`, `LAYER`. These are per-object, make no new material if nothing else is set in that section, are applied once at load and cost nothing per frame (READ `D/configs/shader-replacements`). The world is drawn for the main view, up to four shadow rings, the reflection cube, the mirror and, with Extra FX, once more. So small stones, crops and posts can leave three or four of those without a visible change (OWN). No KN5 is written again.
2. **The game can write the performance report for us.** The Render Stats app in 0.3.1 holds a "CSP performance report" (CPU and GPU frame time, 95th and 99th, draw calls, triangles, lights), a list of performance tips with the estimated CPU and GPU gain of each, a loading profiler, a freezes profiler and a memory-per-content view (DLL). The switches: `PROFILE_LOADING`, `PROFILE_MEMORY`, `ESTIMATE_MEMORY_CONSUMPTION` (READ `cfg/general.ini:404, 405, 337`). A script can put its own drawing in it with `render.measure(name, fn)` (READ `kit:15031-15037`).
3. **Streaming has more keys than its page shows.** Beside the four known ones the DLL holds `MAX_BSPHERE_RADIUS`, `INCLUDE_MESHES_WITH_OWN_MATERIALS`, `INCLUDE_MESHES_WITHOUT_FAR_PLANE_CLIPPING` and `INCLUDE_INSERTED_MESHES` (the last is also on the page, "not working right"). OWN: big meshes and meshes with "distant" materials are left out of streaming unless told otherwise. If so, our large merged land tiles may never have been streamed. The log should say: lines begin `[KN5Stream]`.
4. **The log tells us what the chunk system did with our map.** Lines "Chunking meshes list: N meshes, out of which M are fixed (range is 1000 m)" (READ in this machine's own log of 12-14, patch 0.2.11). 0.3.1 also has "objects are surprisingly large", "objects will exist even if far away", "meshes will be removed when far" (DLL). OWN: a merged mesh bigger than a chunk is never dropped, so our merging may be working against the best optimisation the patch has. One look at the big world's log settles it.
5. **A 0.3.2 script can use compute shaders.** `render.GPUBuffer()`, `render.GPUTexture3D()`, `render.computePass()`, UAV textures, own samplers and constant buffers (READ `P67`, "Lua"). This is the first way in for a script to decide on the card what to draw. Whether a script can then draw many copies in one call: not stated.
6. **Trees are a true instanced draw, and now we know its limits** (READ `SH/custom/trees2/flgTree_bb.hlsl:121-155` and `flgTree_model_mainobj_vs.fx`): up to 1,000 copies a call; each copy is place, width, height, colour, fake shadow, turn in 256 steps, ground slope and lean. **Every copy bends in the wind by its height, and droops a little when wet.** No key to stop the wind was found for one tree. So stones and low things: good. Mirrors, posts and panels: they would sway (OWN). This corrects our note of 12-26.
7. **Scripts can add to the shadow pass and the mirrors.** `render.on` takes `shadow.root`, `mirror.track.opaque`, `mirror.root.transparent`, `main.track.opaque`, `main.smoke` and more (READ `kit:12313-12320`). So what we draw ourselves need not be missing from shadows and mirrors, if we draw it there too.

## How the patch gets into the game
- Windows loads `dwrite.dll` from the game folder because `acs.exe` asks for that system file (OWN; READ `D/general/csp-builds`: it must lie next to `acs.exe`).
- On 0.3.1 everything is in that one file, 143 MB: shaders, scripts, pictures. `shaders.zip` and `internal/lua.zip` are empty stand-ins, "Actual content have been moved to dwrite.dll" (READ, the zip's own comment).
- It finds the game's functions at start: "All 2375 functions were found successfully" (READ our log, 0.2.11), and keeps the map in `cache/memory_layout.bin` (READ folder list; DLL).
- **0.3.2-preview76:** `dwrite.dll` is "only a thin loader now, the rest of CSP is in extension/internal/libcsp.dll", and it "hooks into AC using a direct function map" (READ `P76`).
- What it can replace: the game's main loop, both KN5 and DDS loaders, material binding, physics threads (READ `L30:712, 905, 446`; `cfg/general.ini:344-354`).

## Settings, layer by layer
**The player's modules** (Grass FX, shadows and so on):
1. `extension/config/<module>.ini`: defaults, with the menu text in the comments. A line starting `; KEY2=1` is a real setting at its default, hidden from us only by the `;` (OWN, from the pattern in `general.ini`).
2. `Documents/Assetto Corsa/cfg/extension/<module>.ini`: only what the player changed; wins (READ: this machine's files hold 1 to 3 lines each; folder names `ac_apps/lib.lua:328-329`).
3. `cfg/extension/state`: programs' memory; changes there trigger no reload (READ `ac_apps/lib.lua:334`).

**A track's config:** several files are read and joined.
- Places: `extension/config/tracks/loaded/` (fetched by Content Manager), `extension/config/tracks/`, and the track's own `extension/ext_config.ini`, also per layout, and a skin's.
- Order: "Configs from `loaded` folder now have lower priority" (READ log 0-1-25p63:23). Later files win: "giving more priority to subsequent configs", so a skin's replacements come after the main config's (READ log 0-1-80p428:129). Full order in one list: not found.
- `[BASIC] IGNORE_OTHER_CONFIGS = 1` shuts the others out (READ `D/tracks/general-options`). **Worth having in ours**, so nothing fetched can mix in (OWN).
- `surfaces.ini` beats the config for place and timezone (READ `D/tracks/physics/general-extended-physics-options`).
- Parsed configs are kept in binary and read again if any file they name changed (READ `L30:1158`; `cfg/general.ini:288`).
- Files are INIpp: templates, `[SECTION_...]` numbering, `@GENERATOR`, sums. Our own config on this machine once logged an INIpp error, "attempt to perform arithmetic on a nil value", key `FresnelC`: grep the log for "INI error" after each build (READ our log).

**Conditions:** named inputs (`SUN`, `TIME`, `RAIN`, `YEAR_PROGRESS`, `CAR_ACTIVE_X`…) through a table, joined by formulas (READ `D/tracks/conditions`). A script can feed its own: `ac.setTrackConditionInput` (READ `kit:14175`). `[MATERIAL_ADJUSTMENT_…]` on a condition is updated every frame; a shader replacement is not (READ `D/configs/shader-replacements`).

**Live reload:** configs are watched (`cfg/general.ini:384-386`). Exceptions: model replacements (READ wiki, "Cars – About guessed configs"), most of `[BASIC]`/`[LIGHTING]` (READ `D/tracks/general-options`), streamed meshes (READ `D/tracks/kn5-streaming`). Removing a `[SHADER_REPLACEMENT_…]` does not bring the old values back. An app can push a piece of config with `ac.applyContentConfig(-1, text, key)`, changing that piece alone (READ `ac_apps/lib.lua:15560-15568`): the quickest way to tune our map by hand while driving (OWN).

## One frame, in order
The list is put together from the script events and the pass names in the DLL; no page gives it whole (OWN for the exact order of steps 2 to 4).
1. `frameBegin` of scripts, then the scene is walked and culled; "advanced culling" runs beside it in its own thread (READ `kit` ScriptData; `cfg/general.ini:295`).
2. **Sun shadows.** Three rings plus a fourth far one to 1,500 m. Two of the first three are redrawn each frame (READ `cfg/smart_shadows.ini`, `LAZIER_UPDATE`, `FOURTH_CASCADE`). 0.3.0 makes a light copy of each mesh just for shadows (READ `L30:722`). Lamp shadows go to an atlas (DLL).
3. **Reflection cube.** So many faces a frame as the game's video setting says; missing faces are reprojected, "makes one face per frame feel like six", and the patch itself advises one or two (READ `cfg/reflections_fx.ini`). 512 is the recommended size.
4. **Mirrors.** Range 800 m on high, 400 m on low (READ `cfg/smart_mirror.ini`). Cheaper shaders are used here and in the cube (READ `SH/README.md`, `simplified_fx`).
5. `render.onSceneReady`: "shadow maps and reflection cubemap are updated, but main render has not started yet" (READ `kit:12308`).
6. **Extra FX pass, if on.** The scene is drawn a second time before the main pass, for depth, normals and motion (READ `D/configs/extra-fx-flags`). It ships off (`cfg/extra_fx.ini:10`). It about doubles the draws of the main view (OWN).
7. **Main pass:** opaque (root, then track), then see-through, then smoke (READ event names `kit:12317`; order OWN). Lua `draw3D` is called with the see-through things (READ `kit:14746`).
8. **Post:** YEBIS, then smoothing and upscaling. 0.3.2 has its own engine, "70% less CPU and GPU time" than YEBIS, a minimal one 93% less GPU time (READ `P67`). Then HUD and apps.

## Which thread does what
| thread | work | source |
|---|---|---|
| main (render) | game loop, all drawing calls, every Lua `update`, Python apps, most of loading | our log: nearly all lines marked `M`; OWN for "all drawing calls" |
| physics | 333 steps a second, on its own clock | READ `kit:14442-14443`; `L30:446` |
| physics workers | one job per car; contact search beside them; a parallel solver when it is slow | READ `L30:446, 728`; `cfg/general.ini:182, 211` |
| culling | advanced culling and the blocker picture | READ `cfg/general.ini:295`; DLL "masking preparation" |
| background | shaders, pictures, streamed pieces, BC7 packing, Embree build | READ `L30:716-719`; our log shows Embree on another thread |
| script workers | `ac.startBackgroundWorker` (no scene), and a physics worker at 333 a second | READ `kit:2781, 14442` |

- **A slow script slows the frame, not the physics**, except a physics worker, where "slow code will mess up physics performance" (READ `kit:14447`).
- On processors with many cores the option "Modern CPUs fix" can keep drawing and physics apart (READ `cfg/general.ini:318`).

## Where frame time goes
- The patch's makers: on tracks with many small objects "it's usually draw calls that hold FPS back, not GPU" (READ `D/tracks/occluders`). **Our own measurement of 12-26 says the card is the limit** in most readings. Both can be true: ours is one car on a strong processor, with few big merged pieces (OWN). Trust ours for our map.
- What costs the card, from the patch's own warnings (READ `D/configs/shader-replacements`): see-through blending, double-sided meshes, fur (drawn once per layer), masked glass (drawn twice). One see-through leaf over another shades the pixel again; `TREES_DEPTH_PREPASS` exists for exactly that and ships off (READ `cfg/track_adjustments.ini`).
- `MESHES =` with a material setting gives each mesh its own material and more calls; use `MATERIALS =` for those (READ same page).

## Hiding and dropping
1. **Chunks** (`USE_CHUNKS=2`, `cfg/general.ini:311`): far objects are taken out of the scene, so they are not even tested. Only pure static branches can be chunked (DLL "contains nothing but static meshes, so it can be chunkified"). Keep moving things and `AC_POBJECT` in a KN5 of their own (OWN).
2. **Frustum**, with fast box tests (`cfg/general.ini:293`).
3. **Blockers.** Boxes and walls work as shipped; mesh blockers need the player's "Masking culling". New here: in mirrors and reflections the blocker picture is renewed only every third frame, so fast turns may show gaps there; `LOD_IN` works on blockers; the tool counts draws saved by each (READ `D/tracks/occluders`).
4. **LOD distances** per mesh, times the player's slider 0.2 to 3.2 (`cfg/graphics_adjustments.ini`). Lights sit in chunks of 800 m, those with a large range in 4 km ones, larger still are never dropped (READ log 0-2-3:250-251): keep lamp ranges small.
5. **Instancing** is used for CSP trees and spectators' and grass's own systems; fur layers too (READ `SH/`: `SV_InstanceID` in tree and fur shaders; Grass FX has compute shaders for count and generation). None is offered for a plain track mesh: `render.mesh` has no count among its parameters (READ `kit:15029`).

## Loading: slow and fast
- **Slow:** PNG and JPEG pictures; DDS without small sizes (they are made at load; a BC7 picture without them never gets them, READ log 0-1-80p218:137); block-packed pictures whose size is not a multiple of 4 (padded, READ `L30:1032`); many configs' lights made from geometry (OWN); tree lists as text (READ `D/tracks/trees`).
- **Fast:** BC-packed DDS with all sizes; `compiled_trees.bin`; second start, when caches exist. The log names bad pictures with `[TextureLoader]` (READ `L30:1032`).
- The drive surface is built into an Embree tree on another thread; the game waits for flat ground but not for walls (READ `cfg/general.ini:151`; our log). `ODE_BATCH_RAYCAST` avoids Embree and saves memory, off by default (`:165`). Physics no longer waits for pictures (READ `L30:720`).
- `LAZY_TEXTURES_LOADING` exists, off, "might lead to missing textures or even crashes" (`:353`).
- **Caches** live in the game's `cache` folder (READ `ac_apps/lib.lua:341`): `meshes_metadata`, `trees_alignment`, `tracks_data`, `lua_shaders`, `ai_grids`. Streaming files are named `kn5_….bin` and `layout_….bin` under a name `kn5_streaming` (DLL); the full path is OWN. There is none on this laptop (the cache is also cleared when the patch changes version, `cfg/general.ini:26`), so no sign that streaming ever ran here.
- KN5 encryption v7 no longer packs pictures, "to speed up loading" (READ log 0-2-8:295). Not needed by us.

## Shaders: ship our own, or pick?
- **By the track's settings: pick only.** `SHADER =` takes a name from the patch's set (125 pixel shader files for objects, readable in `SH/`); an unknown one gives "Replacement shader is missing" (DLL). No key that takes a file was found.
- **By a track script: yes, the pixel step.** `render.mesh`, `render.shaderedQuad`, `projectShader`, `ui.renderShader` take HLSL text, up to 32 pictures and our own values, compiled in the background and kept in `cache/lua_shaders` (READ `kit:14985-15030`). The vertex step comes from a template packed in the DLL.
- **By compiled files in the game's own folder:** possible in principle: the SDK pack says mods may include compiled shaders (READ https://github.com/ac-custom-shaders-patch/sdk-shaders). But the patch makes each shader in more than 30 kinds (main, mirror, rain, grass, depth…) and says foreign ones "might not always work as intended" (READ `SH/README.md`). `[DEV] SHADERS_DIR` points the patch at your own compiled set (`cfg/general.ini:410`): for trying things on our machine only.
- **Best road for a look we lack:** the patch's own shaders have many switches; send a new one upstream, which the makers invite (READ `SH/README.md`).

## What changed that matters to a big map and to scripts
- **0.3.0:** advanced chunks by default; streaming; new loader always on; light shadow meshes; more parallel loading; `createMeshAsync`, `applyShaderReplacementsAsync`, `hintAsObscured`; scripts may load KN5 with its baked shade.
- **0.3.1:** repairs only: "Live settings reload fixed" and some broken shaders (READ log 0-3-1). So live settings were likely broken on 0.3.0 (OWN).
- **0.3.2 previews to 12-27** (READ `P67`, `P76`, `P81`): blockers use less processor time; "Objects no longer vanish for a moment after camera cuts"; more grass far off; sun shadows take half the card memory, no longer shimmer far off; lamp limit 256 to 341; a building gets its blocker boxes by itself; cheaper vectors and small functions in Lua, new syntax from build 4368; compute shaders for scripts.
- **Traps in the previews:** preview76 made shader replacements hit other meshes with the same material, mended in 81; preview67's Lua speed-ups broke scripts, mended in 76 and 81; "Adapt distances to the scene" for shadows was switched off again in 76. Do not judge our map on 67 or 76.

## Not found
- The full order of config files in one list; the exact chunk size in 0.3.1; what the four extra streaming keys default to.
- Whether blockers and `LOD_IN` act on streamed meshes; any public track that streams (searched again today: none of the public track configs on GitHub names `KN5_STREAMING`).
- A figure from the makers for draws or triangles in a frame.
- Whether 0.3.2's `computePass` can feed a draw of many copies; the text of the `mesh.fx` template.
- The patch's own C++ source: not public. Only shaders, configs and the Lua side are.
