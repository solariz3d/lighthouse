# The big-map plan against CSP 0.3.1 as it ships (eighth reader, 2026-12-25)

**HIS, 2026-12-24 13:27:** "what if we made an app for csp that essentially lets us mod the fuck out of assetto to make it possible, then when you download t-180 hub, all ppl already have csp, then it installs the mod automatically with the hub. i am spit balling here, but maybe we can make some mod that allows for bigger more dense maps, cheating the engine, black magic type AI god shit"

The plan checked here: `research/assetto_big_map_by_patch_2026-12-24.md`, with `research/assetto_big_maps_and_baked_light_2026-12-24.md`, `research/world_into_assetto_2026-12-23.md`, `loop/map_first_assetto_test_2026-12-24.md`, `handback/p-d813-size-P_2026-12-24.md`, `handback/p-d813-land-R_2026-12-24.md`, `research/hub_like_butter_2026-12-24.md`.

**Marks.** FILE = a line I opened in CSP's shipped files; `(0.3.1)` is the installed build 4302, `(0.2.11)` is the kept copy of build 3465 (`extension/config/data_manifest.ini:15-16` in each). DOC = CSP's own page, opened as its markdown. LOG = the change log archive kept by a third party. INFERRED = my reasoning. NOT FOUND = looked, with where.
**Nothing was run.** The game was not started. `extension/config/*.ini` are CSP's shipped defaults; the player's own settings live elsewhere and were not opened. The kits (`lib.lua`) are CSP's description of its calls, not proof that a call works. `dwrite.dll` was not searched this time.
The car mod author's answer about 0.3.x is his statement, relayed; it is not something found in files, and it is not quoted here.

## The short of it
1. **Built-in streaming is on this machine now, switched on by default on the player's side, and it does what the plan said.** It is for what is seen. What is driven on still loads whole at the start. CSP's page is short and says nothing about online, replays, where the cache goes or how big it is.
2. **Streamed meshes cannot be reached by a script.** DOC: "Loaded meshes are virtual and aren't visible to things like Lua API". So "streaming" and "our own script on the same land" do not combine. Our own look on streamed land has to come through the track's settings file, by material.
3. **"Our own app" is not needed for any row of the plan's table, and could not do the one thing still missing.** A track's own script ships in the track folder and has scene access. No kind of script unloads the mesh that cars drive on.
4. **A world that needs streaming needs CSP 0.3.0 or later from every player.** CSP's download page today still names 0.2.11 "recommended version"; 0.3.0 is tagged "buggy" and 0.3.1 "untested".
5. **Two of the plan's lines were wrong or are now answered, one is out of date** (section 2, rows 5, 6, 7).

## 1. KN5 streaming as CSP 0.3.x ships it

**Where it is stated.** DOC [D1], whole page read. LOG [L1] 0.3.0, section "KN5 Streaming (Experimental, Requires to Be Configured in Track Config)". First seen in 0.3.0-preview210: "New experimental KN5 streaming implementation" [L3]. 0.3.1's own log [L2] has seven lines and none on streaming. The 0.3.2 previews [D9][D10]: no line on streaming.

**The player's side.** FILE `extension/config/general.ini:354 (0.3.1)`, in `[NEW_KN5_LOADER]`: `KN5_STREAMING=1 ; Allow KN5 streaming (generates cache files on first launch, but speeds up subsequent launches; works on configured tracks only, experimental); 1 or 0; new`. In 0.2.11 the section is at `general.ini:209-217` and has no such key.

**The track's side.** DOC [D1], "Config example":
```ini
[KN5_STREAMING_…]
FILES = main_bushes.kn5, main_pines.kn5, main_tyremarks.kn5, main_trees.kn5 ; list of KN5s to stream files from
MESHES = ? ; filter for meshes to stream
LAYOUT_SPECIFIC = 0 ; this flag, if set to 1, puts meshes into a per-layout file. ...
INCLUDE_PHYSICS_MESHES = 0 ; if set to 1, physics counterpart would still be loaded instantly, but as a non-renderable mesh
```
These four keys are all that the page and the log name. "Configured tracks only" means: a track whose settings file carries such a section. DOC: "Requires to be configured in track config". A key for the loading distance: NOT FOUND (page, log, both config folders).

**What it does.** DOC: "During first loading, CSP computes final mesh vertex data and materials, and then stores them in cache (per-layout or per-KN5 depending on config). In subsequent sessions, it loads nearby meshes live and unloads them when they're far enough."

**What still loads whole at the start.** DOC:
- Materials, without their pictures: "it's better to still use limited number of materials (like, no more than 1k, or something like that)".
- "basic mesh definitions (ID, position and size) are also loaded at the start, so the format doesn't really allow to have an infinite number of meshes yet".
- The mesh cars drive on: "Physics meshes can be streamed as well: in that case, physics mesh would still be loaded from its KN5 as non-renderable for physics to use it, but renderable mesh will come from cached data".
- Pictures: "If all of meshes within a KN5 are streamable, CSP won't read anything from actual KN5 at all (apart from textures)". Whether pictures are read at the start or later is not said. Its to-do list has "Texture map for direct textures lookup instead of going over textures in all of track's KN5 files". INFERRED: pictures are not streamed, so the card memory they take does not fall.

**It leans on the chunk system.** DOC: "The whole mechanism is an extension of advanced chunkenization, and while it can work without that option, it's not advised". FILE: `USE_CHUNKS=2` is the shipped default in 0.3.1 (`general.ini:311`), `=1` in 0.2.11 (`general.ini:245`). The same line warns, in both: "Advanced mode currently might hide too much in replays or with low FOV cameras."

**The cache.** Built on the player's PC at the first start. DOC: "toggling modules such as Grass FX, Rain FX, or changing world detail level invalidates the cache". Where it is written and how big: NOT FOUND (page, log, config comments). Shipping it ready-made is only an idea on the page: "Tracks might be shipped with cache prebuild to save on disk space and initial loading time."

**Known faults, CSP's own list (DOC).**
- "any piece of logic referring to specific meshes (such as spawning lights based on geometry, or distant emissives, for example) won't be compatible, but logic referring to materials should work (although most of it isn't supported at the moment)".
- "Camera jumps result in geometry missing".
- A skin that replaces material properties during the first start ends up in the cache.
- "Meshes with materials using complex textures, such as textures from ZIP files, or `make-rgba` textures, won't be cached."
- "any of live changes aren't meant to apply live to streaming geometry, disable KN5 streaming if you need to set the config".
- "Order between streamed and non-streamed meshes might not be preserved at the moment."
- Low field of view: "streaming switches to a different map with distance radii tripled"; lower still, "multiplied by 30".
- One mend in the log: "Fix for missing textures with KN5 track asset streaming" [L1].

**Supported, CSP's own list (DOC).** `[SHADER_REPLACEMENT_…]` and `[MATERIAL_ADJUSTMENT_…]` "targetting materials"; bounced light of Extra FX; the track map; "Dynamic shadows are cast from virtual streamed geometry"; `[AREA_HEIGHT_MAP]`; Rain FX; `[HEATING_SURFACES]`; "Mesh optimizations are baked into streaming cache files". The per-layout flag exists "if there are meshes that are dependant on per-layout VAO". INFERRED from that and from "final mesh vertex data": the soft dark of a `.vao-patch` is baked into the cache. Whether a new bake makes the cache rebuild: NOT FOUND.

**Online and replays.** NOT FOUND on the page or in the log. The only near lines are the camera-jump fault and the replay warning on the chunk setting, both above.

**Far versions (`LOD_IN`, `LOD_OUT`) on streamed meshes; blockers acting on streamed meshes.** NOT FOUND either way.

**A public track that uses it.** NOT FOUND. Looked: two web searches; the two track settings files shipped with 0.3.1 (`extension/config/tracks/loaded/ks_nordschleife.ini`, `ks_monza66.ini`); the whole of `extension/config` and `extension/lua` (the only hit is `general.ini:354`); five files in CSP's public settings repository [G1] (`ks_nordschleife`, `ks_highlands`, `ks_laguna_seca`, `la_canyons`, `pacific_coast`): no `KN5_STREAMING` in any. That is not proof that none exists.

## 2. The plan's table, row by row

Kit lines are from `extension/internal/lua-sdk/ac_track_script/lib.lua`, the kit for a track's own script.

| row | 0.3.1 | 0.2.11 | the plan's line |
|---|---|---|---|
| **1. Load near, drop far** | Player switch `general.ini:354`, on. Track section as in [D1]. | No key (`general.ini:209-217`). Not in either kit. | **Stands**, every part: experimental, definitions load at the start, about 1,000 materials, holes on a camera jump. To add: streamed meshes are out of reach of scripts; lamps placed from meshes and distant emissives break; the cache is thrown away when the player changes Grass FX, Rain FX or world detail. |
| **2. The same by our own script** | `:loadKN5` 9768, `:loadKN5LOD` 9778, `:loadKN5Async` 9786, `:loadKN5LODAsync` 9796, `:dispose` 9579. | 8753, 8763, 8771, 8781, 8575. | **Stands.** "Whether dispose gives the memory back is not known": still not said. The kit says, in both: "KN5 would be loaded in a pool and then copied here (with sharing of resources such as vertex buffers)". INFERRED: a pool may keep the memory after a dispose; only a run says. New help in section 3. |
| **3. Our own light and materials** | `render.mesh` 15030, `:setMaterialProperty` 9593, `:setMaterialTexture` 9629. | 14312, 8589, 8625. | **Stands for meshes a script can see.** It does not hold on streamed meshes (DOC, "virtual"). There the way is `[SHADER_REPLACEMENT_…]` by material in the track's file, which the page lists as supported. "Shadows and mirrors probably do not come with it": not checked, still inferred. |
| **4. Thousands of copies cheaply** | No call found. Searched the track kit for "instanc": only the word in other senses. | The same. | **Stands.** Trees remain the one case: "heavy use of instancing" [D3]. |
| **5. Hide what stands behind rock** | Working example `extension/config/tracks/loaded/ks_nordschleife.ini:3654` (`[TRACK_OCCLUDER_WALL_0]`). `general.ini:295` `; ADVANCED_CULLING2=1`, `:297` `; ADVANCED_MASKING_CULLING2=0`. | `general.ini:229`, `:231`, the same values. The kept copy holds no `tracks/loaded` folder, so the plan's `ks_highlands.ini` line cannot be read there; the same example is in the public file [G1]. | **The idea stands; the section name was wrong.** `[TRACK_OCCLUDERS]` only tunes (`CELL_SIZE`, `SIZE_WEIGHT_FACTOR`). What hides things: `[TRACK_OCCLUDER_BOX_n]`, `[TRACK_OCCLUDER_WALL_n]`, `[TRACK_OCCLUDER_MESH]` with `FILE = occluder.kn5` [D2]. DOC: both "only work with 'Advanced culling' enabled ... it's on by default. Mesh occluder also needs 'Masking culling'". FILE: masking culling ships as 0 in both versions. So a mesh blocker, the kind that fits a butte, works only for players who switch that on. Boxes and walls work as shipped. |
| **6. Road and walls to drive on** | `physics.addTrackSurface` 11093; its note at 11086. `physics.allowed` 14540. | 9946; note at 9939. 13841. | **"Keep one shape loaded" stands**, and CSP's page now says the same of its own streaming. **"Its cost is not known" is out of date in one way and still open in another.** LOG 0.3.0: "`physics.addTrackSurface()` fixed ... no longer uses Embree, instead live track surfaces are handled by ODE to improve editing performance in exchange for tyres raycasting performance (as long as new surfaces are somewhat low-poly, it should be fast enough)". But the kit's note has the same words in both versions: "Requires AC to use Embree for raycasting (default settings). Currently, causes a huge lag, working on solving the problem. Not available to scripts without Physics API access." The log and the kit disagree; nothing was measured. It returns a handle that can be disposed. |
| **7. Install** | Where a track script may live: `extension/internal/lua-sdk/rules.json:13`. The section that starts it: `[SCRIPT_...]` (`lib.lua:14745-14749`). | The same file and line; `[SCRIPT_...]` at `lib.lua:14028-14031`. | **"No app needed" stands. "Exact key for the script: not found" is answered:** a `[SCRIPT_...]` section in the track's settings file, with `SCRIPT = some_file.lua` beside it (`extension/internal/lua-sdk/readme.txt:34-36`). "Online, most servers check `surfaces.ini`" stands: "this is the file that's being checked for integrity with most online servers" [D4]. |

**About the two versions, the plan was right** that 0.2.11 is the "recommended" one, that the list calls 0.3.0 "buggy", and that streaming is 0.3.0's. Its word "latest untested" for 0.3.1 matches the page today (section 5). It was right that every script call it named exists in 0.2.11.

**Other lines in the plan's pages, checked against 0.3.1:**
- `USE_CHUNKS`: "advanced by default in 0.3.0" (world_into_assetto): right, `general.ini:311 (0.3.1)`.
- `MERGE_MESHES` and `FLATTEN_NODES`: in 0.2.11 (`general.ini:242`, `:244`); gone from 0.3.1's `general.ini`.
- `DEDUPLICATE_MESHES` and `DEDUPLICATE_TEXTURES`: 0 in 0.2.11 (`general.ini:259-260`), 1 in 0.3.1 (`:325-326`, "Deduplicate textures (reduces VRAM usage)"). This touches the hand-back's worry that eight files would each hold their own copy of a picture. Not tried.
- Double precision physics: the switch is still NOT FOUND in either config folder. Only the note at `graphics_adjustments.ini:146 (0.3.1)` and `:69 (0.2.11)`. LOG 0.1.76: "Double precision physics engine now enabled by default" [L4].
- Far plane 20,000 m: the same in both (`graphics_adjustments.ini:154 (0.3.1)`, `:77 (0.2.11)`). Fourth shadow ring 1,500 m: `smart_shadows.ini:61-62 (0.3.1)`.
- `LOD_IN`, `LOD_OUT` in a shipped file: `ks_nordschleife.ini:121`, `:125 (0.3.1)`. The player's multiplier, 0.2 to 3.2: `graphics_adjustments.ini:115 (0.3.1)`, `:39 (0.2.11)`.
- "under 65,536 points in a mesh" (hand-back): no CSP page was found that states it. LOG 0.3.0 names a public track "with meshes with 489888 vertices and 210 triangles" that CSP "can handle". That does not refute the limit (210 triangles can point at low numbers only), but the limit rests on hearsay, as the hand-back says.

## 3. What is new between 0.2.11 and 0.3.1 that a big map could use

**How compared.** The `function` lines of each `lib.lua`, sorted, old against new. `ac_track_script`: 1,730 names to 1,804, 81 added, 7 removed. `ac_apps`: 1,984 to 2,084, 108 added. `ac_new_modes`: 1,953 to 2,075, 130 added. The seven removed from the track kit are renames (`math.angle` to `angle2` and the like) and `ac.compressTexture`.

**In the track kit (0.3.1 line), touching scene, level of detail, culling, physics:**
- `:createMeshAsync` 9734: "Create a new mesh ... asyncronously". LOG: "uploads the asset to GPU in background".
- `:hintAsObscured` 10129: "Hint to CSP chunkenizator that this track mesh ... can't be seen, so it could exclude it from the scene if convinient. Affects Advanced Chunkenization. Might not have an effect." LOG: "unlike regular deactivation, chunks optimizer removes things from the scene". The only new call that speaks to the chunk system. INFERRED: it cannot be used on streamed meshes, which scripts cannot see.
- `ac.LoadKN5Params` 9558: a load can now take `filter` and `forceRenderableOn`. LOG: loads "can load binary KN5 data instead of KN5 filename, new option to ignore renderable flag ... VAO patch, if present, will be applied when loading extra KN5s (same filename, but with `.vao-patch` extension)". So a tile loaded by our own script can carry its soft dark. Not in the 0.2.11 kit.
- `:applyShaderReplacementsAsync` 10318, `:assignMaterialFrom` 10217, `:getTextureSlotDetails`.
- `ac.overrideLODMultiplier` 16204: "Adjusts LOD sliders from Graphics Adjustments live ... Pass `math.huge` to disable LODs."
- `physics.Collider.Track` 6556, `.TrackWalls` 6560, `.TrackGround` 6564: the track as a collider for a script's own rigid bodies. Not a way to add or drop track.
- `physics.raycastTrack` 14553 gained `includeNoise` and `backfaceCulling` (0.2.11: 13853).
- `:memoryFootprint` for extra canvases and geometry shots. No call that reports the memory of loaded track pieces: NOT FOUND.
- Anything named streaming: NOT FOUND in any kit.
- The AI line: `physics.setAISpline` takes a hints file (14672); `physics.setAITimeToStart`, `physics.setAILapsToComplete`. Nothing for a longer or split line.
- LOG, runtime: "async KN5 loading from Lua is more reliable"; "`ac.findNodes()` and similar ... rewritten to operate much faster".

**Only in the apps and new-modes kits:** `ac.setExtraTrackLODMultiplier` (`ac_apps/lib.lua:15419`), `ac.applyRenderingLimits` (15839, "Not available to scripts without I/O access"), `ac.debugTrackColliders` (15597), `os.loadDLL` (4516, new in 0.3.1: "Loaded DLL can't be unloaded. ... Ideally, don't use this function at all").

**New keys in `config/*.ini` (0.3.1) that touch tracks, loading, memory, culling:**
- `general.ini:354` `KN5_STREAMING=1`.
- `general.ini:352` `STRIP_PHYSICS_DATA=1` (0.2.11 `:216`: 0). Section 6.
- `general.ini:347` `; ENABLED2=1`: the new loader can no longer be turned off (0.2.11 `:211` `ENABLED=1`, a visible switch).
- `[OPTIMIZATIONS_MEMORY]`: `ESTIMATE_MEMORY_CONSUMPTION=0` ("Track memory consumption ... Available in the menu of Render Stats app"), `LIMIT_TEXTURES_TRACK=0`, `FIX_MISSING_BC_MIPS=0`, `GRADUAL_REPLAYS_COMMIT=0` (`general.ini:335-342`).
- `general.ini:289` `ASYNC_CONFIG_TEXTURES=1`; `:305` `WIC_TEXTURES_LOADING=1`; `:306` `NEW_VINTAGE_LOADING=0`.
- `general.ini:151` `POSTPONE_WALLS_INIT=1`; `:160` `HASH_SPACE_TRACK=1`; `:165` `ODE_BATCH_RAYCAST=0` ("almost as fast, but requires less memory"); `:164` `BODY_COLLIDERS_CONVEX=0`; `:183-185` three collision prefilters, on. The section's own note: "Affects offline races only, and only cars with custom physics active."
- `graphics_adjustments.ini` `[LODS] BOOST_SPECTATING_TRACK_DISTANCE`; `smart_shadows.ini:42` `OVERRIDE_SPLIT` (hidden).
- New for the track's own file, from the log: `[TEXTURE_SIZE_LIMITS] WORLD_DETAIL_0 = tex_mask?.dds:256, …` "to limit the resolution of different textures for different world detail settings"; a separate flag for casting in the far shadow ring, `DYNAMIC_SHADOWS=TERRAIN`; "Track shader replacements are loaded only once at the start (previously, they were loaded for each KN5 again and again)" [L1].

## 4. "Our own app for CSP": what kinds of script there are

Where each kind lives: FILE `extension/internal/lua-sdk/rules.json` (the same in both versions).

| kind | where it is installed | ships in the track folder? | what its kit lists |
|---|---|---|---|
| **Track script** | `content/tracks/*`, also `extension/config/tracks/*`, `extension/lua/tracks/*` (`rules.json:13`, marked `withoutIO`) | **Yes.** Started by `[SCRIPT_...]` in the track's settings file. | Scene: load and dispose KN5, make meshes, materials, lights, `render.mesh`. Files: reading only (`io.load`, `io.scanDir`, `io.exists`); no `io.save`, no `os.loadDLL`, no `os.execute` in its kit. Physics: only `physics.raycastTrack` unless the track grants more (`lib.lua:14540`). |
| **Lua app** | `apps/lua/<name>/` with `manifest.ini` [D5] (`rules.json:2`) | No. It is a second folder, outside the track. | All of the above, and file writing, `os.loadDLL`, `os.execute`. Physics only if the track grants `ALLOW_APPS`. |
| **New mode** | `extension/lua/new-modes/*` (`rules.json:7`), inside CSP's own folder | No. The player picks it as a mode. | As an app, and session rules. Physics only with `ALLOW_NEW_MODE_SCRIPTS`. |
| **Online script** | Sent by the server: `[SCRIPT_...] SCRIPT = <web address>` in the server's extra options [D6] (`rules.json:14`) | Not needed: it arrives on joining. | LOG 0.1.76: "Act like track scripts, have the same level of access, but can be loaded from a remote location". DOC [D6]: "would not be able to access files outside of track and cars folders, or run processes". |
| **Car script** | `content/cars/*/data*` (`rules.json:17`, `withoutIO`) | No, it is the car's. | No scene calls at all in its kit (0 of the `SceneReference` and `render` names). |

- LOG 0.3.0: "Scripts with UI/scene access sorted out, from now on all such scripts have full access to scene, UI, render, particles, lights, audio, etc. (apart from car scripts)".
- **Physics by script needs the track's leave.** DOC [D7]: in `surfaces.ini`, `[_SCRIPTING_PHYSICS] ALLOW_TRACK_SCRIPTS = 0 ; Allow track scripts to access physics API`, and the like for apps, new modes and tools. DOC [D4]: this needs extended physics first, `WAV_PITCH=extended-0` in `[SURFACE_0]`.
- A player's switch that turns track scripts off: NOT FOUND in `general.ini (0.3.1)`. There is one that stops them reaching the web (`general.ini:20`, `BLOCK_UNTRUSTED_NETWORKING=0`).

**Which kind his idea would have to be.** To load with the hub and need no second install: a track script. That is what the plan's row 7 already says. An app would give two things a track script lacks, writing files and loading a DLL, at the price of a second folder the player must have. How an installer places two folders from one download: NOT FOUND in CSP's pages (it is Content Manager's business, not CSP's).

**What a script of ours could do (by the kits; none tried):** load and drop drawn pieces of the world by distance on either version; make meshes in the background (0.3.1); swap materials and shaders on what it loaded; draw with its own shader; place lights; hint the chunk system that something is hidden (0.3.1); add a low-poly surface to drive on if the track grants physics.

**What no kind of script reaches:**
- **Unloading the mesh cars drive on.** No call found in any kit. CSP's own streaming loads it whole too [D1]. A script can only add.
- **Streamed meshes.** DOC [D1]: not "visible to things like Lua API".
- **Cheap copies of one mesh.** NOT FOUND in any kit.
- **The cache of built-in streaming** (where, how big, ready-made): no call, no key found.
- **Other hard limits of the engine itself** (points in a mesh, the single-file load, draw cost): no CSP page was found that states them as limits. "Not found."

## 5. The players' side

- The car mod's gate is CSP 0.2.9: `[_EXTENSION] REQUIRED_VERSION=3435` in its `car.ini` (read by the sixth reader, `06_controls_setups_csp.md` in this folder; not opened again by me).
- Built-in streaming exists from build 4293 (0.3.0) [L1]. So **a world that relies on it asks every player for a newer CSP than the cars do.**
- **CSP's download page today** [P1]: at the top, "v0.2.11 (recommended version)" and "v0.3.1 (latest version)". In its list of other versions: "v0.2.11 (119.12 MB, recommended)", "v0.3.0 (140.58 MB, buggy)", "v0.3.1 (140.76 MB, untested)". CSP's builds page [D8]: "'recommended' is the one to point people to, 'buggy' ones had known issues."
- So a player who follows CSP's own advice is on 0.2.11 and has no streaming. INFERRED: on 0.2.11 an unknown `[KN5_STREAMING_…]` section is ignored and the track loads whole. Not tried.
- INFERRED: a world that must also open on 0.2.11 has to fit whole anyway; then streaming shortens loading and saves memory for those on 0.3.x, and is not what makes the world possible.
- A track can demand a build: DOC [D7], `surfaces.ini`, `[_EXTENSION] REQUIRED_VERSION = 2000`. A server can: DOC [D11], `TRACK=csp/<build>/../<track ID>`; "If somebody's CSP is older, they get a message with both numbers and an offer to download a newer one."
- Even on 0.3.x: the cache is built on each player's PC at the first start, and again after they change Grass FX, Rain FX or world detail [D1]. A player may have turned `KN5_STREAMING` or advanced chunks off.
- **Open item, not a finding:** a rumour that jump landings are less consistent on the newer CSP. No line in the 0.3.0 or 0.3.1 logs or the 0.3.0 previews speaks of landings (searched "landing", "jump"). Lines on ground contact that changed in 0.3.0 are in section 6; none is shown to be a cause.

## 6. What in 0.3.0 could hurt a big map or the builder's own exported tracks

| change | CSP's words | what would have to be tried |
|---|---|---|
| **The new loader is mandatory** | LOG: "New KN5 loader is always active, physics meshes data stripping enabled by default"; "old KN5 loader is no longer supported". FILE: `general.ini:347`, `:352 (0.3.1)`. | Open one of the builder's exported tracks on 0.3.1 and look. 0.2.11 already ran the new loader by default (`general.ini:211`), so the change is the stripping and the loss of the way back. |
| **Stripping of physics meshes** | FILE: `STRIP_PHYSICS_DATA=1 ; Strip unnecessary data from physics meshes` (0.2.11: 0). What counts as unnecessary is not said. | A mesh that is both driven on and seen: does it still draw right (pictures, light)? The world's writer keeps what is hit in `ground.kn5`; check whether those meshes are also meant to be seen. |
| **How a physics mesh is recognised** | LOG: "The way CSP checks whether the track mesh can be altered during loading has been fixed to match original logic and to respect `[_EXTENSION] ALTERNATIVE_PHYSICS_MESH_DETECTION=1` tweak". | That every road and wall of an exported track is still hit, and nothing unseen is. The debug app can now draw them: "an option to render track physics meshes". |
| **Walls may be ready later** | FILE `general.ini:151 (0.3.1)`: "CSP will only wait for horizontal surfaces and let walls to load later". On by default. | A start right beside a wall, and a fast first corner, on a track with millions of hit triangles (the land has 6.68 M). |
| **Collision search reworked** | LOG: "New physics experiments for faster collision checks (replaces old Kunos track subspaces ...)"; "Collisions with walls without thicknesss and other strange geometry should work better"; "Car-track contacts getting more rigid with depth now do it better". FILE: `HASH_SPACE_TRACK=1`, the three prefilters on. | Walls made of one sheet, as an exporter writes them; a car pushed into a wall; a jump on to sloped ground. |
| **Tyre contact** | LOG: "Surface noise reworked ... now applies to all the contact points independently"; "`Extra contact points` experiment is enabled by default"; "Cars using original physics now use Embree for tyre-track contacts detection as well". | The same car and jump on both versions; this is where the landing rumour would show, if it is real. |
| **AI line rewritten** | LOG: "A lot of functions related to AI splines processing are rewritten to improve accuracy and stability ... (in some cases, some rare overly long tracks might end up being reported as 1% shorter), AC no longer crashes if a spline overlaps itself". | Track length and lap timing on the builder's longest track; an AI lap on it. A hub with roads that cross is the "overlaps itself" case. |
| **Advanced chunks by default** | LOG: "Default chunks optimization switched to advanced". FILE: "might hide too much in replays or with low FOV cameras". | The first test's own first question, on 0.3.1: are far versions of big land dropped, and is anything hidden that should be seen, from a low field of view and in a replay. |
| **Far shadow ring flag** | LOG: "New flag for meshes to specify if they should or shouldn't cast shadows in fourth (distant) cascade ... by default is set by new KN5 loader if shadows casting flag is set". | Whether far land now casts in the 1,500 m ring, and what it costs. It also touches the baked-light page's reading of where real shadows end. |

In the plan's favour, from the same log: "Physics setup for tracks no longer waits for textures to load"; "Mesh and texture deduplication no longer slows down loading"; "Loading parallelization is more aggressive"; chunk algorithm "updated to save a bit of memory"; "VRAM tracking is faster and more informative" in the Render Stats app.

## 7. The smallest trial

**As the plan wrote it:** "One dense map with its driving shape in a file of its own. Streaming off and on, second start each time: load time, memory, card memory, frame time, holes seen on one fixed drive. Only if that falls short, our own script: one tile loaded and dropped 50 times, watching the card's memory."

**Is it still the right one?** In shape, yes. What was found fits it: the driving shape in its own unstreamed file is exactly how CSP's page treats physics, and "second start each time" is right because the first start builds the cache. Both arms can now run on one version, 0.3.1, which is cleaner than holding a 0.3.x run against 0.2.11 figures. Five things the page shows it should also read:
1. **The first start, apart:** its time, and the size and place of the cache it writes. Players pay it, and neither is documented.
2. **The first test's question again with streaming on:** are far versions (`LOD_IN`, `LOD_OUT`) of big land honoured on streamed meshes. Not stated anywhere.
3. **Pictures.** The land was written with one 4 x 4 picture. If pictures are not streamed, card memory will only show a saving in meshes; one run with real-size pictures is needed before card memory means anything.
4. **One camera jump on purpose,** to time how long the hole lasts, beside the fixed drive with none.
5. **The field of view held fixed,** since a low one triples the distances.

**Track-side settings it needs (from [D1]; the numbering of the section is inferred from CSP's usual pattern):**
```ini
; in the track's extension/ext_config.ini
[KN5_STREAMING_0]
FILES = <the land and place files, comma separated; not ground.kn5>
MESHES = ?
LAYOUT_SPECIFIC = 0
INCLUDE_PHYSICS_MESHES = 0
```
- "Off" = the same track with this section taken out. That keeps the player's own settings untouched.
- `ground.kn5` (pad, starts, pits, all that is hit) stays out of `FILES`.
- Lamps placed from meshes, and distant emissives, stay out of the streamed files.
- No more than about 1,000 materials. No pictures from ZIP files or `make-rgba` on streamed materials. No track skin present at the first start.
- If a `.vao-patch` is used, bake it before the first start of the streaming arm.
- On the player's side, as shipped in 0.3.1 and not to be changed between runs: `KN5_STREAMING=1`, `USE_CHUNKS=2`, the same world detail, Grass FX and Rain FX state. For the memory figures, CSP's own means are `ESTIMATE_MEMORY_CONSUMPTION` and the Render Stats app; switching the first on changes a setting of his and "slows down loading a bit", so it belongs to a separate pass, not the timed one.
- The second half, our own script, needs a `[SCRIPT_...]` section with `SCRIPT = <file>.lua` in the same settings file and no physics leave.

Not run. Nothing in the game folder or the kept copy was changed.

## Not found, in one place
The cache's place and size. Streaming online and in replays. A distance key for streaming. Whether streamed meshes honour far versions and blockers. Whether a new soft-dark bake rebuilds the cache. Whether a dispose returns card memory. A cheap-copies call. The double precision switch. A public track that streams. A stated hard limit of the engine in CSP's pages. Any line on jump landings.

## Sources
CSP's own pages (each also as markdown at the same address with `.md`):
- [D1] https://docs.acstuff.club/tracks/kn5-streaming
- [D2] https://docs.acstuff.club/tracks/occluders
- [D3] https://docs.acstuff.club/tracks/trees
- [D4] https://docs.acstuff.club/tracks/physics/enabling-extended-physics
- [D5] https://docs.acstuff.club/lua/lua-apps
- [D6] https://docs.acstuff.club/servers/server-extra-options
- [D7] https://docs.acstuff.club/tracks/physics/general-extended-physics-options
- [D8] https://docs.acstuff.club/general/csp-builds
- [D9] https://docs.acstuff.club/changelogs/csp/0-3-2-67
- [D10] https://docs.acstuff.club/changelogs/csp/0-3-2-76
- [D11] https://docs.acstuff.club/servers/csp-only-servers
- [P1] https://acstuff.club/patch/
- [G1] https://github.com/ac-custom-shaders-patch/acc-extension-config/tree/master/config/tracks
- [G2] https://github.com/ac-custom-shaders-patch/acc-lua-sdk

Change logs, kept by a third party:
- [L1] https://c1xtz.github.io/csp-logs/0-3-0 (build 4293)
- [L2] https://c1xtz.github.io/csp-logs/0-3-1 (build 4302)
- [L3] https://c1xtz.github.io/csp-logs/0-3-0p210
- [L4] https://c1xtz.github.io/csp-logs/0-1-76
- also searched: every 0.3.0 preview page listed on https://c1xtz.github.io/csp-logs/ , and 0-3-1p1, 0-3-1p2, 0-3-2p2, 0-3-2p67
