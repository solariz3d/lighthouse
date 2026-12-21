# Map: Blender assets with photoreal materials for the hub's world (librarian, L, 2026-12-21 01:2x)

His, 01:1x L, word for word: "i dont know if i like that motion concept at all. Perhaps we should drop it and start on increasing the world design, its time to start blender creating assets for the t-180 hub. we need photo realistic materials to go with the world, you ready to plan this out? Might want to catch yourself up with the work and research we already have done"

Order: the next T-180 lap on L, after L392 (the bug lap) lands and he has looked at it. Motion is dropped (loop/map_motion_ui_2026-12-21-L.md, header).
For the chair: this map links the room to the inquiry. The split across panes is the chair's (BUILDING.md:333).

## The inquiry
Make the hub's world out of real-looking things. Blender makes the assets, with photoreal PBR materials, at true size against the car. They load into the hub offline, follow his clock's light, and bring back no stutter. One lap carries the whole path, from Blender to the hub, through the first set of assets. It does not build the pipe first and the assets in a later lap (his 12-15 12:14 D, "the lap to build the whole design of the inquiry in one lap").

## 01:2x L, the design philosophy (his ask, 01:25: "research the original design philosophy of the t-180 hub showroom as a refresher")
Read before you design anything: `research/t180_hub_design_philosophy_2026-12-21.md`. It holds his eight principles, with each line cited.
- The Blender garage is his own 12-09 02:48 plan ("a real garage with real blender design", briefs/t180_home_launcher.md:68).
- Model the light's sources and bake from them (B:231).
- Model all of the bay fixtures as geometry, with only one lit (B:258).
- Aim the art at the idle cameras (B:616).
- Real materials, not cartoon ones (B:599).
- Build to the car's size, and check it at speed (B:684).
- **Open, his:** curated per-car spots (B:68) or the generated ring (B:248). The kit keeps the ring unless he says otherwise.

## 01:36 L, his: one world, three viewers (the hub, the builder's preview, AC)
His, word for word (first lines; the rest is in librarian/2026-12-21.laptop.md 01:36): "hell yeah well feel free to start the work when you are ready. You remember the design plan I said, where once the world is made, I want to make a track with the purpose of being around the world of the hub… when the track loads into assetto corsa, it shows the track, and then the hub in its drivable parts around it… there will be the bottom level with a parkade, then a second level parkade, then the third level is the showroom, then the top floor is a roof parkade… It is a grand idea but can work if executed right"
- **The record holds it already** (B = briefs/t180_home_launcher.md):
  - The hub inside AC, both ways (12-14 01:17, B:625).
  - The car meet underneath, with the spiral drive up to the roof (01:19, B:629).
  - The track released with the hub (01:16, B:623).
  - The world in the builder's preview (loop/plan_world_in_builder_2026-12-14.md).
  - New tonight: the four levels, driving off the platform to the pit road, the 1.5-lane traffic, and the helix in the middle going up or down.
- **What it changes for this lap.** The Blender kit is built to drive on from day one, so it is never rebuilt for AC. One source and three viewers: the hub (glb), the builder's world preview (glb), and AC (kn5).
- **Seam, checked at the builder's origin/main.** The builder already writes both:
  - `src/export/gltf.js` writes the glb.
  - `writeKn5` writes the kn5.
  - `src/export/acready.js` makes the scene into what AC loads: world-space flattening, since physics fell through otherwise (:5-10), and a txDiffuse on every material (:11-13).
  - `src/export/blender.js` sends the track to Blender as a glb, keeping AC names (1ROAD_pNN_chunk_k, AC_* markers).
  - **Not checked:** a path from a Blender glb back into writeKn5. That is the first read for the AC stage.
- **Must do, added:**
  - 9. **Kit pieces are named and split for AC physics** from the start: drivable floors and ramps as road surfaces, walls as walls, and visual-only meshes kept apart. Every test runs against a copy that went through acready's rules.
  - 10. **Driving geometry meets a parking standard**, checked by a test on the exported mesh:
    - The ramp is at most 12% at the centre line, with transitions at half the grade, at most 6%.
    - A one-way curve has an inside radius of at least 5.5 m and a lane of at least 4.57 m.
    - A two-way curve is 9.10 m with a 0.5 m median.
    - These are Kitchener's sheet, already in the L365 packet:26.
    - His "single and a half lane", read by the librarian: about 6.9 m (1.5 × 4.6). Two T-180s (2.36 m wide, sizes.js) pass slowly. **His call** between that and the two-way 9.10 m.
  - 11. **Levels:**
    - P1 parkade (bottom), P2 parkade, L3 the Showroom, roof parkade.
    - The helix in the centre joins them all, up and down.
    - Each turntable platform drives off to a route down to the pit road, which merges into the hub's road.
    - No spawn points on the turntables.
    - Floor-to-floor clearance is not set yet: measure it from the car with its jump jacks.
- **Standing guard, named again (B:628):** "non usable models of each car already there". The T-180 car models are other authors' work. A released track that carries copies ships their meshes to everyone. The honest paths are still:
  - load each car at run time from the player's own install (CSP track script, to check);
  - the authors' permission;
  - stand-ins.
  His call, and the disagreement stands until he makes it.
- **Order (his: world first, then the track):**
  1. This lap: the Showroom kit, drivable to AC's rules.
  2. The desert and the props.
  3. ~~The hub track built in code (7b, B:633)~~. **RULED 01:39 L, his: "i make the track myself in the track builder, you just make the world and the hub, then we combine them".** The track is his, made by hand in the builder. The room makes the world and the hub, and then combines them. So the room owes him a world he can build inside (step 4), and the combine step (step 5).
  4. The builder's world preview. **His, 01:40 L: "Properly scaled so the track I draw in the builder gets placed in the exact same spot and sizing as it shows in the builder".**
     - **Must 12, one world frame.** The hub, the builder's preview and AC share one origin, one scale and one heading. That frame is metres, Y up, with the origin at the hub's centre at ground level.
     - The builder already exports Y up in metres, as AC does, and Blender's importer turns that into Z up itself (builder origin/main `src/export/gltf.js`:8). So the scale and the axes are already shared.
     - What is not fixed yet is where the hub sits in the track's frame, and which way it faces.
     - **The test** uses one lopsided marker placed in Blender at a known spot. It must land within 1 cm, at the same heading, in all of these:
       - the glb the hub loads;
       - the builder's preview;
       - the kn5 the combine writes.
     - The world comes into the builder as fixed scenery the track is drawn inside. It is never moved to fit the track.
  5. AC: the hub building and the track, together, as one release.
- **01:3x L, his: "look into how the assetto t-180s drive just as a refresher for designing the ramp slope".** Read from `research/t180_car_how_it_works_2026-11-27.md`, built against the installed v0.12.0 car.
  - **At ramp speed it is an ordinary car.** Its downforce is linear in speed and zero at rest (:18, :214). Grip is stock tyre grip (:146). So a slope of 12% or less holds it like any car, and slope is not the limit.
  - **The car's length is the limit.**
    - The wheelbase is 3.43 m (:120). The car is 5.60 m long (sizes.js).
    - The underbody collider is a 2.0 × 0.5 × 3.0 m box centred 0.2 m up (colliders.ini:7-8, :124).
    - No ride height is stated anywhere (:131).
    - So the crest and the dip where a ramp meets a floor are where it scrapes. The half-grade transitions exist for exactly this. Their length must be checked against this car's own wheelbase and collider, not against a road car's.
    - **Measured nowhere yet.**
  - **It turns on the spot, but its drivers drift.**
    - Each wheel steers ±180° at 200°/s (:63, :119), so the inside radius isn't forced by the car.
    - It corners at 30-60° of drift (:55), and the swept path is wider than the car (:149).
    - The librarian's arithmetic, from 5.60 × 2.36 m: the swept width is L·sinθ + W·cosθ. That is about 5.6 m at 45° and 6.0 m at 60°.
    - **His "single and a half lane" (~6.9 m) fits one T-180 drifting the helix at 60°. That makes it the right width for the helix, not just a comfort number.** Two cars passing while drifting would need the two-way 9.1 m.
  - **Jump jacks against ceilings.** It has four jacks at 60 kN each (:93), and no jump height is stated (:219). In a parkade a jack fires the car into the deck above. So floor-to-floor height is set by a measured jack jump, or bonks are accepted. **His call, after the measurement.**
  - **No hole in the floor.** Downforce and the jacks need a physics surface under the car along its own down axis. A gap means no downforce (:142-144). So every deck, ramp and seam is a single unbroken road surface (Must 9).
  - **The way to know is a drive.** In the lap, a test piece goes to AC: one 12% ramp with its transitions, and a quarter of the helix at 6.9 m. **He drives it with the installed car.** The live run is announced to him before it opens.
- **The skill pack:** read as his yes ("hell yeah… feel free to start"), on the terms in 01:3x.
- **Start:** when L392 has landed and he has seen it (wait for all outputs: O and E are still working at 01:36).

## 01:3x L, his: "look up free open source skills for design and props. Do you think that is required?"
Looked up (web plus `gh api`). **The best fit is EL4CTEO/blender-skills**: MIT, 28 SKILL.md skills plus 45 headless tools for Blender 5.2/5.3, 6,961 stars, last pushed 2026-12-16. A shallow clone in scratch is at 164b01d.
- **Why it fits.** It runs Blender in the background, which is the same as our lean for call 2, so no MCP is needed. The skills a kit needs are there: environment-kits (it checks modular pieces against a snap grid and scatters by slope), pbr-materials, texture-baking, lighting-lookdev, export-pipelines, game-optimization and asset-qa.
- **Network check.** A grep of its .py files found no urllib, no requests calls and no telemetry. It uses subprocess only to launch Blender.
- **The others:**
  - arjun988/blender-skills (MIT, 190 skills, including `brutalist-mood` and `archviz`) runs only through the BlenderMCP addon. That is the same addon behind mcp-for-blender, which has a GPL and telemetry history and open CVEs (see Prior work). Read its brutalist and archviz text for ideas only.
  - majidmanzarpour/blender-game-skills (MIT) has a CLI that sends telemetry by default.
  - calebrisc/blender-modeler (MIT, 4 stars) has a good loop: a spec, measured geometry checks, then a critique from several views. It is small.
  - Anthropic's own frontend-design skill is for UI, not props.
  - No CC0 procedural building generator was found. BuildingNodes has no licence, so it can't be used.
- **The librarian's answer, a lean, not weighed against a run:** worth doing but not required. The skills don't replace the map's Must-do rows or its tests. What they add is tested headless tools and the habit of checking each result. They are a stranger's instructions loaded into a seat, so pin 164b01d, read the six skills the lap uses before installing them, and install them only into the Blender pane's project `.claude/skills`, not machine-wide. It is a new workflow dependency, **so it waits on his yes.**

## 01:15 L, his, the scope widened
His, word for word: "we could re design all of the assets in blender, but damn that means we have to redo the showroom completely, but it will be worth it, reflection point is fine to stay the same"
- **In scope:** the Showroom, all of it, remade in Blender. That covers the solar car park room (structure, ramp, piers, deck, well trees, ceiling, light fixtures, windows), the turntables, and the high desert around it (ground, creosote, Joshua trees, boulders, fence posts, heliostats). Then the 04:13 set pieces round the hub.
- **Out of scope:** the Reflection Point (`reflection` world: mirror.js, turbine.js, smoke.js), untouched.
- **What stays as code:** the behaviour, which is the ring (`ringlayout.js`), the glide, the idle cameras, the turn, his clock's sun and moon and sky, compile slicing, and the lit slot. Blender replaces the look, not the layout.
- **The room grows with the car count** (checked, `solar_carpark.js:70`, `:92`): `rr = max(ringRadius(N), RING_MIN 21.75 m)`. One fixed Blender room cannot hold every N. The standard answer is a **modular kit**: Blender makes the pieces (a bay, a pier, a wall segment, a ramp section, a turntable, a fixture) and the code places one per slot, as it places the slots now. This also settles the garage research's worry about fixed named spots (t180_garage_research §Recommendation, reasons 1-2).
- **Staging (the chair's to split; lean, unweighed):**
  1. The pipeline plus the room kit, since the room is in view at every car.
  2. The desert's props and ground.
  3. The set pieces within 1-2 km².
  Each stage is one design, shown as Blender stills before it is built into the hub.
- **Seam this adds:** `solar_bake.js` bakes the sun's shadows from the room's code-made geometry (25 ms budget, every 12 min). Kit meshes must feed that bake, or the bake moves. Read solar_bake.js before choosing.

## 01:18 L, his: "is three.js the right move for our max fidelity?"
Answered 01:2x after four searches.
- **WebGPU has no hardware ray tracing in any browser.** gpuweb#535; the proposals are open and only a Firefox prototype exists behind a pref. So every web engine, three or Babylon, shares one ceiling: no Lumen-style real-time GI.
- **three r187's WebGPU stack already has GTAO, SSGI, SSR and TRAA** (maintainer comment on three#14051). LightProbeGrid has been an addon since r184; whether its WebGPU version is in our r187 is unconfirmed. A forum thread (04-2026) says SSGI is too costly for large open worlds.
- **Babylon 9** adds clustered lights, RSM GI (off by default) and Gaussian splats. It has the same ceiling, and moving to it means rewriting the hub world.
- **Unreal or Godot** have the higher ceiling (hardware RT on the 5070 Ti), but there is no supported way to embed them in a Tauri window. The only concrete pattern found is a sidecar process. It would mean rewriting app/home/world (the kn5 reader, the ring, the glide), and the builder's preview would no longer share the hub's engine (W3).
- **Lean: stay on three.** In the browser, photoreal static light comes from Cycles bakes, so the path tracing happens offline in Blender and three only draws the result.
- **Must 5 widened as an option:** bake several times of day and blend between them by his clock, not AO only. The cost is VRAM per lightmap set.
- **Falsifier:** if the room kit with its Cycles bake, drawn in the hub, reads clearly worse to him than the Cycles still of the same scene at the same camera, and the gap is light rather than tone mapping, then the engine is the limit and native is worth its rewrite.

## 01:21 L, his: "i hate godot for some reason. What if we wrote our own graphics engine from scratch to use for it? It could be modern and utilize newer gpus in the way we want?"
Answered 01:2x after two searches. Godot is off the table.
- **The route that fits:** Rust (the app is already Tauri and Rust) on wgpu. wgpu has experimental ray queries (`Features::EXPERIMENTAL_RAY_QUERY`, wgpu's docs/api-specs/ray_tracing.md at v30). Full RT pipelines arrived in v31 per a secondary report, Vulkan first. DX12 support is unconfirmed.
- **The window:** a native wgpu surface under a transparent webview in one window is unproven. Tauri #9220 (flicker, won't-fix) and wry #1212 (Windows 11 transparency) say so. The working pattern is a webview-free native window beside the webview UI in the same app. That changes roadmap piece 1's "one window".
- **What a renderer must carry:** PBR, RT shadows, reflections and GI through ray queries, a denoiser (the hard part), temporal AA, tone mapping, and the kn5, DDS and glTF readers ported to Rust. Plus a fallback for GPUs with no RT ("make it for everyone", his 12-13).
- **Lean:** the Blender assets go ahead now, because glTF, PBR maps and bakes work in any engine, so no work is lost whichever way this goes. The engine is decided by two things: the 01:18 side-by-side falsifier, and a spike measured in days. A native window, wgpu ray queries on his 5070 Ti (driver 621.24, Vulkan), and the first kit piece drawn with RT shadows and reflections at his refresh rate.
- **The spike's falsifiers:** ray queries aren't offered on his adapter; the frame misses 144 Hz with RT on; or the native window and the hub's UI can't sit together without flicker.
- His call: whether to run the spike, and when (after L392 at the earliest).

## 01:23 L, his: "do you think we should just push three.js to its max and it would be more than enough?"
Answered yes, with what pushes it.
- **The scene is almost all static.** The room and the desert hold still; only the cars, the sun and the turntables move. That is the case where light baked offline by Cycles beats live RT on a laptop GPU at 144 Hz.
- **The paint already reflects the room.** A one-time PMREM capture from inside (`solar_carpark.js` "THE PAINT REFLECTS THE ROOM"), plus SSR and the planar mirror.
- **The frame budget is already thin** (`pixels.js` RATIO_CAP comment, from handback/p-l325-dpr-A_2026-12-12.md). The turning frame's p95 was 7.0-7.2 ms at ratio 1 and 7.9-8.7 ms at 1.5 (his laptop's own scale), against 6.9 ms for 144 Hz, measured before the desert landed.
  - So "max" means spending on bake quality (cost per frame about one texture fetch) and cutting live passes. It does not mean adding SSGI or more live effects.
  - The lap must name what it removes when bakes come in (the in-code sun bake, maybe SSR on the static room).
- **Where three would really fall short:** live GI as the sun moves (blended bakes approximate it); paint that reflects moving things (it doesn't need to in a showroom); large open-world GI.
- The 01:18 falsifier stands. The own-engine spike is not needed unless that falsifier fires.

## What exists (checked 01:1x L unless marked)
- **Blender 5.3.1 on L**, Steam build 2026-12-08. It runs headless: `blender.exe -b --factory-startup --version` printed it.
- **The hub's world.** All of it is made in code. Checked by survey, builder origin/main b7b8409. L's working tree is behind, at 4da9526.
  - WebGPU, three r187.
  - No glTF, KTX2, Draco, Meshopt or HDR loader is vendored. `app/vendor/three/` carries 7 addons; patches are listed in PATCHES.md.
  - The only image files loaded are 21 baked PNGs, about 10.2 MB (`app/home/world/bake/`).
  - Materials are TSL node materials (colour and emissive shaders) with no roughness or AO maps. The cars are MeshPhysicalMaterial with map and normalMap only (`world.js:104-118`).
  - No shadow maps. The car park's sun shadows are baked in code (`solar_bake.js`), and re-baked every 12 min by his clock (`solar_carpark.js:56`).
  - Environment light: a PMREM made from each look's `_sky.png` (`og.js:126-134`).
- **It reads BC7 already.** `ddstex.js` on origin/main reads DX10 headers and BC1-3 and BC7 (lines 12-18, 25), with no decoder or WASM.
- **The desert** landed on D in D724 (LAP.md; his look 23:01 D: "looks good for a basic foundation"). It is all procedural: `outside/sizes.js` (the car ruler, 5.60 × 2.36 × 1.27 m), `scatter.js` (creosote 28,000, Joshua 1,300, boulders 3,600, fence posts 2,508, heliostats 10,312), `desert.js` (instanced).
- **The CSP** (`src-tauri/tauri.conf.json`):
  - `img-src 'self' data:`; `connect-src 'self' ipc: http://ipc.localhost`; `worker-src 'self' blob:`; `script-src` has `'unsafe-eval'`.
  - inferred, not tested: GLTFLoader turns images embedded in a .glb into blob: URLs, which neither img-src nor connect-src allows.
- **Frame and load bars.**
  - Turning frame p95 7.0-7.2 ms at pixel ratio 1 (`pixels.js:17`).
  - Compile in 1.5 ms slices once shown (`world.js:75`).
  - The stutter fix's bar: no frame over 50 ms after the lift (handback/p-l365-load-A_2026-12-14.md:13).
  - The intro has no room: 3.8 s of its 4.0 s cap (research/t180_garage_research_2026-12-10.md §0).

## Prior work to build on (read, not redone)
- research/t180_garage_research_2026-12-10.md:
  - §2, the Blender → glTF breakages, with fixes: names lose `.`; a camera empty turned 90°; light units; lightmaps need `channel = 1` and `flipY = false`.
  - §2's costs: Draco 20-40× slower to decode than meshopt.
  - §3, CC0 sets on Poly Haven and ambientCG, with VRAM worked out: 367 MiB raw against about 104 MiB as BC7. Compression decides the budget.
  - Its recommendation: a garage is a LOOK of the ring, not a new layout.
- research/world_scale_for_speed_2026-12-14.md (d): the scale sheet (true size, spacing chosen by edge rate, jitter ±20 % against strobing) and the test strip (:212-243).
- research/showroom_solarpunk_brutalism_2026-12-13.md: the four concepts, and §4's light (bake the static room; fake shafts).
- research/showroom_outside_2026-12-14.md: the view through the windows.
- loop/plan_world_in_builder_2026-12-14.md :29-51: his 04:13 ask (solarpunk and realistic; 1-2 km² densely packed round the hub; scale to speed) and the car as ruler (04:39).
- briefs/t180_home_launcher.md :725-729: the corporate-factory hub, mood only, no build (Speed Racer is another owner's).

## The standard way (looked up 01:1x, research agent; URLs in this note's source list)
- **Format.** Blender exports glTF 2.0. Principled BSDF becomes metal/rough PBR, plus KHR_materials_* (clearcoat, transmission, sheen, specular, ior, anisotropy, emissive_strength). Mapping nodes become KHR_texture_transform. Procedural Blender nodes do not export: bake them to images (Cycles bake: Diffuse colour-only, Normal, Roughness, AO). Source: glTF-Blender-IO's manual source.
- **Loader.** three's own GLTFLoader (MIT, from the same r187 package).
- **Textures.** gltf-transform (MIT) with KTX2: UASTC for normal and ORM maps, ETC1S for flat albedo. Both need KTX-Software and a Basis transcoder (WASM) at run time. The hub's own lane is BC7 DDS through ddstex.js, with no transcoder.
- **Colour.** Colour maps sRGB; normal, roughness and AO NoColorSpace; HDR and lightmaps linear. three's AgX is "very close" to Blender's AgX, with no Looks. The hub's tone map is ACES (og.js:293), so Blender stills for his eye must use the same view, or the hub will look different from them.
- **Sources.** Poly Haven (CC0; its API needs a User-Agent; use a generic one, never his name) and ambientCG (CC0). Sketchfab is CC BY by default: not used.
- **Driving Blender.** Three ways:
  1. Headless `blender -b --python <script>`: assets as committed Python, rebuilt by a command. No install.
  2. Blender Lab's official MCP connector, "Anthropic verified" in Claude's directory since 2026-04. Its version and Blender floor are UNCONFIRMED (projects.blender.org returned 403).
  3. ahujasid mcp-for-blender 2.6.7: GPL-3.0 since 2.4.0; telemetry sent by default (`DISABLE_TELEMETRY=true`); "may be used to train AI models"; 2026 CVEs on execute_blender_code and the Poly Haven download (fixed version UNCONFIRMED); calls cloud 3D generators.
- **AI-made meshes:** TRELLIS.2 needs 24 GB VRAM and Linux, so it won't run on L. Hunyuan3D's licence excludes regions. Not used.

## Must do (each one a test or a check that can fail)
1. **True size.** Every asset's bounding box matches its row on the scale sheet, against `sizes.js`'s car ruler, within a stated tolerance. A node test reads the exported file's bounds.
2. **Licence.** Every file under the assets folder has a manifest row: source URL, licence, author. A test fails on any file with no row, any licence that is not CC0 (or self-made), or any brand, logo or real car (checked by eye at the stills).
3. **Offline.** No runtime fetch outside `'self'`. A test fails on any http(s) URL in the asset files or manifest paths the world loads.
4. **Size budget.** Per-asset and total caps on file bytes and estimated VRAM, as a test. The figures are set in the lap's opening read, from §3's arithmetic.
5. **His clock still lights it.** Blender bakes only what does not depend on the sun: AO and the static ambient. The sun stays live, or in-code baked as `solar_bake.js` does. Check: stills at noon, dusk and night show the asset's shadow side following the sun.
6. **No new stutter.** No frame over 50 ms after the lift, with the assets in, measured as L365 did. Turning frame p95 no worse than 7.2 ms at pixel ratio 1. TIER prove it for this row.
7. **Stills before install.** Blender Cycles stills of each asset, then the hub's own stills (headless, muted) beside the current desert at the same camera, are shown to him as an artifact before Harmonia installs. (Memory: show him artifacts.)
8. **Rebuildable.** One command rebuilds every asset from its committed Blender script or .blend file; the test suite needs no Blender.

## Seams (where it can break what exists)
- **The CSP.** Images embedded in a .glb need blob:. Choices: allow blob: in img-src and connect-src (a security change, his word), or keep textures as separate DDS files beside geometry-only .glb files, loaded through ddstex.js. The second needs no CSP change and no WASM. Lean: the second. Unweighed until the opening read loads one file under the real CSP.
- **WebGPU and lightMap on uv1.** The garage research marked it untested under node materials, and a 2025-12 forum thread reports a uv1 lightMap bug. Test it first, on one quad.
- **The vendor folder.** Adding GLTFLoader means a new addon under app/vendor/three/ through `tools/vendor-three.cjs`, with digests in README. b-l392-pair's new digest test (vendor_patches_digest.test.js) must take it.
- **The desert's instancing.** A Blender rock or bush replaces a primitive inside an existing InstancedMesh, so the count and the draw calls stay the same. Each geometry's triangle count is multiplied by its instance count (3,600 boulders): the budget is per instance × count.
- **Repo size.** Textures in the builder repo grow every clone. A 2K BC7 set is about 5.6 MB a map. His call: plain git or LFS.

## Falsifiers (any one means the shape is wrong)
- The Blender stills and the hub's stills of the same asset differ in colour or light enough that he picks the procedural one.
- An asset at true size reads wrong to him at speed. That is the scale sheet's falsifier, :243.
- The frame or stutter bars in Must 6 fail and no simplification fixes them.
- A single CC0 set with its maps does not fit the size budget at 1K as BC7.

## His calls (asked in the reply, 01:2x)
1. ~~A yes to vendoring three's own GLTFLoader~~ **GIVEN 01:25 L, his: "yes do glTF loader"**. Vendor it from three r187 through `tools/vendor-three.cjs`, with its digest in README and its licence. It goes in the Blender lap, not before. Only GLTFLoader and its own imports (utils); KTX2, Draco and meshopt stay out unless the opening read shows a need.
2. ~~How the seats drive Blender~~ **SETTLED 01:3x:** headless `blender -b --python`, with the EL4CTEO skill pack pinned at 164b01d (his "hell yeah"). No MCP.
3. ~~The first set~~ **SETTLED by his 01:36:** the hub building comes first, before the desert props. It has four levels and a centre helix, and it is drivable. The 01:2x lean (desert rocks first) is withdrawn.
4. Textures in plain git or LFS: still his. It isn't needed until stage 2 lands. The default is plain git under Must 4's budget.

## 01:4x L, his: "you can begin now, unless you feel like you are missing something crucial before startingn". The packet for the chair
Nothing crucial is missing for stage 1. Stage 2 waits on one thing: L392's landing. At 01:41, Harmonia was landing L392 on base b7b8409, with every hand-back read green (board).
TIER: prove it. Seen at once: no. Cheap to undo: yes (new files, a new branch).
**Amended 04:1x L (the librarian's error; his 04:13 "the forward graphs should be fast builds doing directly what its told ... it doesnt HAVE to be fully correct the first time, that is what the next graph passes would be for"):** the line above set the whole lap to prove it by default, against the tier rule's "escalate on failure, never by default" (`loop/packet_room_tier_gate_2026-12-02.md:23`). Stage 1 merges nothing, so every forward node is **just do it** (build what the packet says, one smoke run, hand on; target 15 min). A node that comes back wrong is fixed by the next graph pass, at **check it** (the touched tests only). **prove it** stays only on Must 6 (stutter) and on Harmonia's stage-2 install. **Not obnoxiously long (his 04:17 "im not saying dont test, but damnit it shouldnt take hours"; 04:19 "no no time limit, just make it not obnoxiously long by itself"):** no clock. A forward node runs one smoke run and the touched tests. If the same check goes red twice, the pane hands on with the red named in one line instead of looping; the next pass takes it. (Tonight the hours were C looping: pit check red to run 4, sightlines to run 6.)
- **READ FIRST, every seat: each builder pane, the chair, and Harmonia.** His, 01:4x L: "shouldnt the builders who actually do the design work see the research too? not just you who plans it, same with the orch and harmonia?" The chair copies this list word for word into every pane packet and into the landing packet. Each hand-back names which of these it opened.
  1. `exo_memory/research/t180_hub_design_philosophy_2026-12-21.md`: his eight principles, what he turned down, and the guards. This is the taste the stills are judged by.
  2. This map's "01:36" section: one world in three viewers, Must 9-12, and how the T-180 drives on the ramps.
  3. `exo_memory/research/t180_car_how_it_works_2026-11-27.md` (Answer first, and "What it asks of a track").
  4. `exo_memory/research/world_scale_for_speed_2026-12-14.md`: the scale sheet, :212-243.
  5. `exo_memory/research/showroom_solarpunk_brutalism_2026-12-13.md`: the concepts and §4's light.
  6. `exo_memory/research/t180_garage_research_2026-12-10.md` §2-3: the Blender → glTF breakages, CC0 sources and the VRAM arithmetic.
  7. `exo_memory/briefs/t180_home_launcher.md`:588-639: his showroom words from 12-13 and 12-14, verbatim.
  - Harmonia reads 1 and 2 before judging Must 7's stills against the Cycles stills.
- **Stage 1, now, beside L392's landing.** It touches no builder file. It runs in scratch, on a new branch.
  - **Install the skill pack, pinned and read.** Clone https://github.com/EL4CTEO/blender-skills into the pane's own scratch and check out 164b01d. The librarian's clone is in its session temp folder and is not for panes. Read before installing:
    - blender-core
    - environment-kits
    - pbr-materials
    - texture-baking
    - export-pipelines
    - asset-qa
    Install into the Blender pane's project `.claude/skills` only.
  - **Prove the tools first.** Build one wall-and-floor pair, then run the kit check and asset-qa on it, with a planted gap. The check must catch the gap.
  - **The blockout of the hub building, in plain grey to true size, as Blender Python.** It has four levels: the P1 parkade, the P2 parkade, L3 the Showroom, and the roof parkade.
    - The centre helix follows Must 10: 6.9 m lanes, a 5.5 m inside radius at least, at most 12% at the centre line, and transitions at half grade.
    - The Showroom keeps the ring of turntables from ringlayout (SPACING 14 m, the radius grows with N). Each platform has a route that drives off it.
    - The pit-road merge sits at ground level.
    - It uses the world frame of Must 12.
  - **Cycles stills of the blockout, for his look.** Shoot from at least three of the current idle-camera positions (idleshots.js) and one at ground level. Use the AgX/ACES view matched to the hub (the standard way, colour). They go into an artifact **before** any material work.
  - **The drivable test piece for AC.** One 12% ramp with its transitions, and a quarter of the helix at 6.9 m. Export it through the builder's acready and writeKn5 path, or report that there is no path. Before the live run, **announce it to him; he drives it with the installed car.**
- **Stage 2, after L392 lands and he has picked from the stills.** This is the build:
  - materials: Poly Haven and ambientCG CC0, baked;
  - GLTFLoader vendored;
  - the kit placed per slot in the hub, on top of the landed main;
  - Must 1-12;
  - the hub's stills beside the Cycles stills (Must 7) before Harmonia installs.
- **What to run first:** `blender.exe -b --factory-startup --version` (5.3.1). Then the skill pack's own `run_in_blender.py` with `env_report`, to check the units are metres.
- **Falsifiers for stage 1:**
  - The kit check misses the planted gap.
  - The test piece scrapes or traps the installed T-180 on a transition when he drives it.
  - The blockout stills read wrong to him in scale or layout. In that case the layout changes before any material is made.

## 02:2x L, his: carry L392's fixes into the new world
His, word for word: "but wait, we are dumnb, we are fixing bugs that wont exist as the models will be all different Xd but its good to remember what the fixes were so it doesnt happen again"
Checked against each L392 hand-back: most of the fixes are not in the models. They are in the cars, the renderer, the tests and the cameras, which Blender doesn't replace (this map's 01:15 "What stays as code").
- **Survive as they are:** axle (AC's own cars, `kn5car.js`; p-l392-axle-A); tower compile (`world.js` 'compile' step: it now compiles every culled object, so Blender meshes are covered too; p-l392-tower-C:13); soundrender and no-water (the test harness); idle shots 4/7 (cameras stay code); Paperclip.
- **Half survives:** the reflection. The mirror is generic: one TSL `reflector` on the deck plane, drawing layer 9 (p-l392-reflection-E:12-20). But each deck mixes it in through its own `outputNode` weight, and the car park's steel weight (`DECK_MIRROR`) goes when the car park is remade.

Must do, from L392 (each can fail):
- **L392-a, reflection.** A Blender-made deck carries no `outputNode`, so the loader must wire the mirror's weight into it. The test is E's three stills (facing, side-on, away), before and after the swap: the car's reflection is there in all three. Prior: p-l392-reflection-E "Stills".
- **L392-b, no late compile.** Every Blender mesh must compile before the turn. The test is C's `pipes` bench, a full turn showing 0 late in-frame pipelines (bench in p-l392-tower-C_2026-12-21_evidence/bench/). A loader that adds meshes after the 'compile' step reopens bug 6.
- **L392-c, cameras see the car.** The new room must not block an idle shot. The test is the stills from every idleshots.js position (Must 7 and the stills node) with the car in frame.

## Absent, said plainly
- No asset of ours has ever been made in Blender. No Cycles still exists.
- No measured decode, upload or compile time for any loaded asset on his machine.
- The official Blender MCP's details are unconfirmed.
- Whether the desert landed on L's install: L's install is b7b8409 (L392 map, setup row), which is after 4c023bd. inferred: yes.

## 02:4x L, C's tools RED: the seam gate for the blockout (the chair's ask, after L392 landed)
C's falsifier fired as written (handback/p-l393-tools-C_2026-12-21.md:3-7): kit_check and asset-qa each judge a piece alone, so a 5 mm or 50 mm crack between two deck tiles that both touch a third piece passes both. C's own readback, `C:/consonance-scratch/c-l393-tools-ev/measure.py` (BVH, Blender side), printed the planted gap exactly in 11/11 cases (:90-92).
**Being worked out again, with the path:** A's test piece already carries a seam rule on the **exported .glb, in node, no Blender**: `C:/consonance-scratch/a-l393-testpiece/blender/testpiece/measure.js:12` ("gap: an open edge of a road surface with neither another road surface nor a wall on it, or a centre line with no road under it"), welding at 1 mm (:29), with holes and breaks walked along the centre line (:199-220). Its rows already plant "a deck 5 mm off its ramp, a deck 2 cm high, a wall removed" and go red (handback/p-l393-testpiece-A_2026-12-21.md:81), at branch head 111c3a8.
Must do, for the blockout (each can fail):
- **Seam-a, the exported file has no crack.** A's measure.js gap rule runs on the blockout's exported .glb (what the hub and AC get), not on the .blend. Test: C's three-piece deck case, exported, with the 5 mm and 50 mm cracks planted, goes red; the welded one goes green. **Run first:** that one case through A's rule. If it passes the cracked copy, A's rule has C's blind spot too and the shape is wrong.
- **Seam-b, Blender side keeps it.** C's measure.py stays as the build-time readback (every pair declared adjacent ≤ 1 mm). It catches the gap before export; seam-a catches what export did to it. Two different instruments on the same crack.
- kit_check and asset-qa stay, for what they do catch (C :95-96).
How L392's rows b and c land on the blockout (this map :263-265):
- **L392-b (no late compile)** does not apply in stage 1: no loader, nothing enters the hub. It is a stage 2 row, said plainly.
- **L392-c (cameras see the car)** applies now, to B's blockout stills: each idleshots.js pose with the 5.60 × 2.36 × 1.27 m stand-in box in frame, beside E's hub stills of the same pose (E landed them GREEN: e-l393-hubstills-lh/exo_memory/handback/p-l393-hubstills-E_2026-12-21.md:3, 12 poses within 76 µm of B's world_frame.json; the ground pose disagrees by 15.4 m in height, a finding for B).
Absent: no ray-grid check (C :98) is run; the car's own raycastTrack spacing against the smallest crack is inferred, not measured. Not needed if seam-a holds.

## 02:5x L, his: "take method from the track builder for building smooth surfaces to drive on"
New to this map: no row here named the builder's own geometry. A's test piece ramp was modelled by hand in bpy (`C:/consonance-scratch/a-l393-testpiece/blender/testpiece/build_testpiece.py`; it imports only argparse, math, sys, bpy).
**What the builder does (read 02:5x L at a-l393-testpiece 111c3a8, which is b7b840924 plus A's files):**
- `src/geom/path.js:8-12`: each segment is a clothoid in yaw and pitch, with the curvature ramped linearly along s. The comment says "smooth joins come by construction". A grade change is a pitch-curvature ramp, which is Must 10's half-grade transition as the curve's own shape.
- `src/geom/profile.js:1-11`: the cross-section is one 2D curve (road, kerb and walls) swept along the path.
- `src/geom/mesh.js:22-25`: neighbouring pieces end and start on the **same station row**. Where two cross-sections differ, a seam mesh zips the end row to the start row. So a crack between drivable pieces cannot be built.
- `mesh.js:27-31`: an adaptive step along the road (chord error 0.02 m, normal turn ≤ 1° between stations, ≤ 4 m). It is sized from measured AC tracks, per its own comment (FINDINGS.md:23-24, which this checkout lacks).
- `mesh.js:38-40`: width and wall changes ramp over 20 m with smoothstep. `src/core/smoothramps.js`: C2 quintic for bank, cup and edge ramps.
- The export is the same path A's piece used: `flattenForAc` → `writeKn5` → `writeTrackFiles` (handback/p-l393-testpiece-A_2026-12-21.md:26-28). Road cells are named `1ROAD…`.
**Where his idea and the record agree:** the 01:39 split is "i make the track myself in the track builder, you just make the world and the hub". This keeps every driven surface in one geometry engine, so the hub's ramps and the track he draws meet in Must 12's frame and drive the same way.
**The shape, changed:**
- Every surface a wheel touches (helix, ramps, deck drive lanes, pit merge) is a builder document, run through buildPath/buildMesh in node. No Blender.
- Blender builds everything no wheel touches: structure, columns, walls, slab undersides, props, materials. It imports the drive mesh read-only as its reference and builds around it.
- C's seam gate (02:4x) moves to the join between the drive mesh and Blender's walls and edges. Seam-a still runs on the combined exported file.
**Run first (a check that can fail):** rebuild A's test piece (12% ramp; quarter helix, 6.9 m lane, 5.5 m inside radius, half-grade transitions) as a builder document through buildPath/buildMesh. Export it the same way and run A's own 36 rows (`test/blender_testpiece_geometry.test.js`) on it. Green means the method is proven on the same rule A's Blender piece passed. A stays as the second instrument.
**Falsifiers:**
- buildMesh reports folds (margin ≤ 0, mesh.js:34) on the 5.5 m inside radius at 6.9 m.
- The 12% grade can't be laid within Must 10.
- A parkade deck can't be made as a profile. The builder's model is a ribbon along a centre line, and a deck is an area. Lean, unweighed: decks are one flat mesh each, welded to the builder rows at the ramp mouths, and seam-a checks the weld.
- The curve model's limit (`mesh.js:17-20`: turns are about world up) is harmless for a helix. Said for completeness.

## 02:5x L, his: the world is not flat (filed; burst may continue, no dispatch yet)
His, word for word: "was just thinking, i dont want the world to just be a flat world with buildings, it should have a realistic topography with elevation changes, desert themed geological assets, solarpunk brutalism architecture outside of the hub that isnt enterable building but just part of the environment, the world should feel full and complete in the way its supposed to be setup for the track i am going to make which will depend on how the environment of the map flows."
**Being worked out again, and where it agrees:** it is his 12-14 city, now with ground under it. briefs/t180_home_launcher.md:619 (01:10, "a solarpunk-brutalism racing city", builder-made track ribbons out the window), :684 (04:13, "within like 1-2square kms around the hub, is densely packed environmental set pieces/buildings, for me to have fun building a track around"; scale against 400-900 km/h); :639 (high desert as the base). research/t180_hub_design_philosophy_2026-12-21.md:13 (principle 6: the outside is made for the views that see it). research/world_scale_for_speed_2026-12-14.md:212-243 (the scale sheet) still rules every prop's size.
**What exists (checked 02:5x L):** today's ground is a flat disc, `app/home/world/outside/desert.js:132-133` (CircleGeometry 9000 m at y -0.3); relief exists only as mesas 2.6-6.4 km out (:14, :217). The skill pack has `blender-environment-kits/scripts/terrain.py` (C's pinned clone): fbm/ridged/hills noise or a heightmap image, thermal erosion, terraces, flattened play areas, slope/height attributes for scatter.py, 16-bit heightmap + splat export. The builder sees no terrain: only `src/reference/road.js` reads ground, for reference tracks. loop/plan_world_in_builder_2026-12-14.md: route 1 (the world as a layer behind the preview) is the plan for the builder to see it; not built.
**Standard way (looked up 02:5x):** AC track makers either project a flattened road onto smoothed terrain (overtake.gg lidar-track thread) or extrude the road's edges into the terrain for the blend (Patreon rF2/Blender tutorial); TreCorsa does a cross-section "shoulder blend" on ground roads. Real relief: USGS 3DEP 1 m DEMs are public domain per USGS's own catalog (data.usgs.gov 3DEP 1 m record; one OpenTopography mirror lists CC-BY 4.0 instead, so the download page used decides).
**The shape (a lean, unweighed):**
- Terrain is a fourth thing beside hub, drive surfaces and props: one heightfield in Must 12's frame, ~2×2 km dense core around the hub (his 1-2 km²), coarser out to the mesas. Desert landforms that read at speed: washes/arroyos as natural corridors, a mesa or butte edge, alluvial fans, rock outcrops, terraces; elevation enough to give climbs, crests and drops for his line.
- Desert geology assets (rock formations, outcrops, boulder fields) by Blender, scattered by slope (scatter.py), sized by the scale sheet.
- Brutalist-solarpunk outside buildings: shells only, no interiors, aimed at the idle cameras (principle 6), placed on terraces cut into the relief.
- The world is laid FIRST with open corridors for him to read; after he draws his track, the terrain CONFORMS to it (road corridor flattened with a shoulder blend, as the AC makers do), never the road to the terrain. The road stays builder geometry (02:5x above).
- The builder must show this terrain while he draws (plan_world_in_builder route 1), or "depend on how the environment flows" can't happen.
**Must (each can fail):** T-1 the terrain reads back from the exported file in Must 12's frame, same heights in hub, builder preview and AC; T-2 after conform, no point of road is above or below terrain by more than the shoulder rule along its whole length (a check on the export); T-3 every geology and building asset passes the scale sheet; T-4 the idle-camera stills show relief, not a flat horizon.
**His calls:** (1) real DEM of a high desert as the base, then sculpted, vs generated (terrain.py) relief. Lean: a real DEM base for "realistic", sculpted for corridors; unweighed. (2) how big the dense core is: his 12-14 "1-2 square kms".
**Falsifiers:** a DEM's relief reads wrong at 400-900 km/h (too gentle or too sheer for the scale sheet); the builder preview can't draw a 2×2 km heightfield at its frame budget.
- 03:0x L, his (the same burst; asked what Arizona calls them, answered mesa → butte → spire, washes between): "yes id like canyons around the border of the map in some areas to give more depth to the world, like the hub is in a big canyon,"
  - Read as: the hub and the dense core sit on a wide canyon floor. Canyon walls form the map's border in parts, giving depth and a natural edge, and broken gaps in them let views open to the mesas and spires beyond. Buttes and spires stand on the floor and in the gaps.
  - Real scale, looked up 03:0x: Canyon de Chelly runs from about 30 ft at its mouth to almost 1,000 ft (~300 m) near Spider Rock (CS Monitor 1983). USGS gives about 800 ft at the Spider Rock overlook. Spider Rock stands about 750-800 ft (~230-245 m). The floor width was not found. All walls and spires are judged against the scale sheet at speed, not copied.
  - Seams this opens, unweighed: (a) the walls shade the hub at low sun. That is real light, and Must 5 (the sun stays live) must show it in the dusk stills. (b) The heliostat field and tower in desert.js need open sky, so they go on the rim or out in a wide part of the floor. (c) The idle cameras' window views now end on walls and gaps rather than a flat horizon (principle 6), so the gaps go where the cameras look. (d) The mesas 2.6-6.4 km out (desert.js:14) stay as the far layer seen through the gaps.
  - Must T-5: from every idle-camera pose, a still shows canyon wall or a gap with something behind it, never an empty flat horizon.
- 03:0x L, his (same burst, after the librarian's prop brainstorm): "id want more fleshed out solar farm with better designed solar panels. Better fleshed out nuclear powerplant if thats what its supposed to be. Haha you know me well, asking about adding an easteregg. Crashed UFO excavation in a cave, or like a section of the map dedicated to an area 51 cameo type base. The map might need to be a little bigger than 2x2km, but is fine since the t-180 tracks are massive and need the space anyway."
  - **What the plant is (checked):** it is not nuclear. It is a molten-salt solar power tower of the Crescent Dunes kind: tower 195 m with a 30.5 m receiver, heliostats 11.3 × 10.4 m (outside/sizes.js:13-16, src NREL SolarPACES). It stands 1.9 km out on the sun's side (desert.js:29-30) with its field out to 1.43 km (sizes.js:18-19). Today it is a plain cylinder with a glowing band (desert.js:180-189).
  - **Solar, fleshed out (a row each, sized to the scale sheet):**
    - CSP tower: the receiver as tube panels; two salt tanks (hot and cold); a steam turbine block; dry-cooling fan banks; a switchyard and transmission line; and heliostats as real frames on pedestals, not flat cards.
    - A PV farm beside it: single-axis tracker rows, inverter skids, cleaning robots, battery-container rows and a substation.
  - **Nuclear, if he wants it as its own landmark (looked up):** Palo Verde, west of Phoenix, is the only large nuclear plant in the world not near a large body of water. It cools on treated city wastewater piped about 36 miles, using **mechanical-draft** cooling towers (nine), not the tall hyperboloids (Wikipedia; Sandia Lab News 2019). That is a real desert-nuclear look: low fan-tower banks plus effluent reservoirs. His call: solar only, or solar plus a nuclear landmark.
  - **Easter eggs, his:** a crashed UFO excavation in a cave, or a cameo base of the Area 51 kind. Guard: a cameo of the idea only, with no real agency's name, logo or insignia (the impersonation rule and the "other owners' work is mood only" guard, philosophy:28). The cave fits the canyon walls.
  - **Map size:** more than 2×2 km is fine by him ("t-180 tracks are massive"). The plant's own field already reaches 1.43 km from a tower 1.9 km out, so the world was always larger than the dense core. At 900 km/h a 2 km straight lasts 8 s (world_scale_for_speed). The extent is set at planning, from his track's scale.
- 03:1x L, his: "add all, and we can make the map massive, like 4-6km square? or more? I dont want the map to feel squished together, should have decent spacing for the bigger zoned themes"
  - ADDED, all: the CSP plant fleshed out, the PV farm, a nuclear landmark of the Palo Verde kind, the UFO cave and the secret base. Also the aqueduct, the cliff dwellings, the dam, the terraced farms, the grandstand butte, the vent stacks and the far-layer butte city from the 03:0x brainstorm (in his reply, not a file).
  - **SIZE, decided by the librarian (captain), from footprints. Arithmetic, inferred:**
    - The solar field alone is about 2.9 km across (sizes.js:18-19, outer ring 1.43 km).
    - Hub core 2 × 2 km = 4 km². Solar ≈ 8.4 km². PV farm ≈ 2 km². Nuclear with its reservoirs ≈ 2 km². Base on a dry lake with a runway ≈ 3 × 2 km = 6 km². Total ≈ 22 km².
    - Doubled for spacing between zones that's ≈ 45 km², a square of about 6.7 km.
    - So 4 km squeezes, 6 km is tight, and **8 × 8 km inside the canyon walls** gives room. The far layer (mesas, butte city) stays outside the walls, as today's mesas at 2.6-6.4 km already sit (desert.js:14).
  - Precision: float32 at 4 km from the origin is 4096 × 2^-23 ≈ 0.49 mm a step, so 8 km with the origin at the hub is safe for hub, builder and AC (computed, not run).
  - What it asks: terrain LOD (an 8 km heightfield at 2 m is about 16M vertices, impossible as one mesh). Detail only near the corridors and the camera views, coarse elsewhere. Must 6 (no new stutter) and the builder preview's frame budget rule it.
  - Next: this is its own lap after L393 stage 1 (the world layout: terrain, zones as grey blocks, stills from above and from the idle cameras). Its own map is owed by the librarian once his burst settles.

## 03:1x L, his: the blockout aims at today's hub
His, word for word: "well a good shape for the interior to go off of is the current hub, good thing to aim for"
- **Must 13, today's room is the target.** The L3 Showroom blockout takes today's room as its shape, read from the code, not from stills: `app/home/world/themes/solar_carpark.js` at b7b840924:
  - :48-51: CEIL 7.4 soffit, EDGE_B 6.5, SLAB_T 0.45, so floor to floor is 7.85 (:63, FTF); EDGE_OUT 18 from the ring to the open edge; parapet 1.1; columns 1.05; facade fins 0.6 × 1.6 at a 5.3 pitch.
  - :70, :92-94: the ring rr = max(ringRadius(N), 21.75). The slab is a square of half-width rr + 18, with the column grid (HALF − 7.1)/2.5 (:94, :117).
  - :69: today's ramp sits in the well at centre-line radius 11.2 with a 4.6 lane.
  - The P1, P2 and roof levels take the same slab and grid, stacked at FTF.
- **The helix fits the same well (computed, not run).** Must 10's helix (5.5 m inside, 6.9 m lane) has its outer edge at 12.4 m. Today's ramp spans 8.9-13.5 m (11.2 ± 2.3). So the drivable helix stands inside today's footprint, with the ring and the walk unchanged. One level at 12% takes 7.85 / 0.12 ≈ 65 m of centre line, about 1.2 turns at a centre radius of 8.95 m, plus transitions.
- **Test, pose for pose:** B's blockout stills against E's stills of today's hub (e-l393-hubstills/out/, 12 idle poses, GREEN). The same columns, edges, ring and well sit in the same place in each frame. A pose where they differ is a finding, not a style choice.
- 03:2x L, his, amending Must 13: "the scaling can be up for debate, just the shape of how it looks, however if you want to see something funny to avoid, look how the pillars connect to the ceilings, it doesnt work right, dont do that lol. But yes, the size could be close to how it is, or a little bigger, to allow for a circle road to drive around the hub to see the cars parked, then this connects back to the spiral ramp that goes both up or down, up to the roof parking, down to the bottom parking and out to the world and track"
  - **CORRECTION, mine:** Must 13 read his line as the room's numbers. He meant its shape. The figures above become a starting size, not a target. The pose-for-pose test now checks the layout reads the same (square deck open on every side, coffered soffit, ring of bays round a central well with the spiral in it, planted parapet edge), not that every column lands on the same pixel.
  - **The pillar flaw, and what makes it (read, and seen in E's nocar/shot09.png):** solar_carpark.js:363-366 gives each column a flared capital 1.25 × COL_W, a four-sided flare about 1.86 m across, topping out at EDGE_B 6.5. The beams it meets are 0.55 m wide (:353), with a 0.9 m coffer above them (CEIL 7.4 − EDGE_B 6.5). So each capital is a wide shelf hanging under a thin beam with air above its corners: it holds nothing. The helix's own columns (:122) are bare shafts with no beam. The cause is two structural systems mixed: mushroom capitals belong to a beamless flat slab, and beams belong to a beam-and-column frame. **Must 14:** one system that carries its load visibly. Lean: a waffle (coffered) slab with a solid head over each column, which keeps the coffers. Or beams at least as wide as the column, running straight into it with no capital. Test: from every still, each column's top meets solid concrete across its whole width.
  - **Must 15, the ring road on L3:** a drivable circle round the hub past the parked cars, joined to the spiral. The spiral runs both ways: up to the roof, down to P2 and P1, and out at ground to the world and the track (the pit-road merge). All drive surfaces are builder geometry (02:5x). Computed from ringlayout.js:9-14, not run:
    - The bays' blades reach 8.1 m out from a slot's centre, so the road's inside edge sits about rr + 9 m out.
    - A 6.9 m lane then ends about rr + 16 m out, against today's EDGE_OUT of 18. "A little bigger", his word, is needed for the shoulders and the parapet zone: lean EDGE_OUT about 24 m.
    - The square column grid would put columns in the road. Columns go on rings clear of every lane.
    - The spoke from the ring road to the spiral has to cross the ring of bays. At SPACING 14 m with blades 5.2 m to each side, the clear gap is 14 − 10.4 = 3.6 m, too narrow for 6.9 m. One bay's gap widens to take the spoke, or the spoke changes level. That is the planner's call, said plainly.

## 05:0x L, his: keep today's showroom, tweak it, set it in the Blender world (supersedes stage 2's rebuild)
His, verbatim: "im not so sure i like the design, just looks like a costco as they are building it, i want closer to the original shape of the code of the first showroom we made, better yet, do we even need to remake it? just tweak it, then add it into our own blender world and add real props with blender + code based geometry?"
- **The room stays code.** `app/home/world/themes/solar_carpark.js` (681 lines; CEIL 7.4, RING_MIN 21.75) is the showroom. No Blender rebuild of the building. Stage 2's "rebuild the hub in Blender" is withdrawn.
- **Tweaks, in code, from his words on record:** the pillar-to-ceiling joint (his 03:2x at :354, "it doesnt work right, dont do that lol"); a ring road around the hub to see the parked cars, joined to the spiral ramp, up to roof parking and down to the bottom level and out to the world and track (:354). Size "close to how it is, or a little bigger" (:354).
- **Blender makes what is around it and in it:** the world (terrain, the zones; the parked world-layout map, :342) and real props, exported as .glb.
- **Seam found (checked 05:0x in a-l393-testpiece):** the app exports .glb (`src/export/gltf.js`, `app/menubar/blenderexport.js`) but loads none: no GLTFLoader under `app/vendor/three/addons`. Loading Blender props needs three's own GLTFLoader vendored at the pinned three version. That is a new vendored file: his word before it lands.
- **What survives unchanged:** every L392 fix (cameras, reflections, axle, tower compile), since the room's geometry is the one they were fixed on. B's camera-loss findings (shot10-12) belonged to the blockout and lapse with it.
- **L393 stage 1's records stand** (tools, the drivable test piece, the stills kit reused for prop and world stills). The blockout itself is set aside.
- Not dispatched: the burst may still be moving. The pane order goes once it settles.
- **05:0x L, his, added:** "but it has to be scaled bigger so that the central spiral can be driven on without it being too steep". Today's ramp (solar_carpark.js:63-69, checked): FTF 7.85 m (CEIL 7.4 + SLAB_T 0.45), one turn a floor, centre-line radius RAMP_RC 11.2 m, grade 11.76% with 3.6 m transitions. Radius needed at one turn a floor, grade = FTF / (2 pi R - 3.6): 10% -> R 13.1 m; 8% -> 16.2 m; 6% -> 21.4 m. The ring (RING_MIN 21.75) and the room grow with it. The grade is his number.
- **05:0x L, his: "but save this after lighthouse work".** PARKED: this whole amendment waits until the lighthouse work (token plumbing, map_token_plumbing_2026-12-21-L.md) is done.
- **05:0x L, his word on the seam:** "also yes its ok to the folder, we will need it". GLTFLoader may be vendored under `app/vendor/three/addons` at the pinned three version (with PATCHES.md/README.md updated per the vendor folder's own pattern). Still parked with the rest until lighthouse work is done.
- **05:05 L, his, the design settled (this is the brief for the hub when it unparks):** "looking at it currently in the hub, the design in good besides a few things, like how the pillars connect to the ceiling, small things like that can be fixed and made to look good, but what I think needs to happen, is the size of the hub needs to be scaled up in such a way that it allows for the spiral drive up to be less steep and wider to take a car driving up it, right now its close, but just needs to be a little bigger, then a path that leads to from its own driving path through the hub showroom from around somewhere, right now the hub starts on the ground floor, which is fine, which means it can have two layers, the bottom, then the top which would be open air parkade on the roof."
  1. Keep today's design (solar_carpark.js); fix the small things, first the pillar-to-ceiling joint.
  2. Scale the hub up "a little" so the spiral is less steep AND its lane wider for a car (today RAMP_RC 11.2 m, 11.76%, RAMP_LANE 4.6 m). Grade and lane width are his numbers; the table above gives radius per grade.
  3. Two levels: the ground-floor showroom, and an open-air rooftop parkade reached by the spiral.
  4. A drive path from outside, on its own route, leading into and through the showroom.
