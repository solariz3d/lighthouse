# The crank-it-up plan: the hub's world as a racing dimension, lit like GT7 Scapes but abstract

L331 A, 2026-12-12, machine L. Research only: nothing in the product was built or touched.
The file name is the order's; the question changed through seven addenda and the path stayed.

**His words, in order (brief `t180_home_launcher.md`):**
- 00:59: "lets just take what we have now and some how make it run smooth, load fast, and look good ... i want to crank it up 20493 notches" (:333). RULED: we stay on three.js on WebGPU, and the path tracer keeps its job as the BAKER (:334-336).
- 01:02: "what you should have started with was researching brilliant and clever lighting techniques beyond what we already do to make the environment better" (:337-339).
- 01:03: "I like the idea of GT scapes but more abstract like in the racing ether in the racing dimension type beat" (:340-342).
- 01:04-01:05: each T-180 gets its own set piece, near the others, and "the camera flies around in between the cars in different locations with different abstract themes of the racing ether" (:343-350). SETTLED: the camera flies, the cars stay put, and each piece has its own theme.

**This file is the "look good" third.** E's L327 table ("run smooth") and P's L330 skin stall ("load fast") are the other two.

**Evidence.** Every per-frame cost is `inferred:` unless it says `checked:`.
- L was held by other seats' benches the whole lap, and a timing session forbids running anything, so nothing here was timed.
- Each cost is sized from L325's measured slope and names the measurement that replaces it.
- Pictures were made only after the GPU was free (see "Pictures").

---

## 1. What the world is today (checked, builder origin/main bb49977, `app/home/world/world.js`)

- **Materials** (`pbrFor`, :111-125): MeshPhysicalMaterial per kn5 material.
  - The `MultiMap` paint is clearcoat 1 at 0.04 (:117); "Reflection" materials with fresnel 1 or more are metal (:118); tyres are roughness 0.88 (:119); glass is alpha blend (:121).
  - There is no flake, no specularIntensity and no transmission.
- **Reflections:** the environment is a PMREM of the look's SKY only (`envOf`, :230-232), at intensity 0.6 (:234). No fixture, bar, rim or floor is in it, so outside what SSR finds on screen the paint reflects an empty sky.
- **Light:** LTC area lights on the lit slot (:381), plus a floor path-traced per look at about 1,000 spp.
  - The floor is two tiles per look, `_slotsky` for the sky and `_pool` for the fixtures, reused round the ring (`bake/README.md`).
  - The car casts no shadow: `grep -n "castShadow\|shadowMap" world.js` → 0. Its contact shadow is a footprint "soft rounded box" AO (:259).
- **The frame** (:457-470): one scene pass with 4 colour attachments plus depth, then SSR (half resolution above 1080 real rows since L325), with ACES (:203). No bloom, no AA.
- **The layout:** one ring of turntables (`ringlayout.js`: `SPACING` 14 m, every slot the same frame and fixtures, only the chosen one lit).

## 2. The bar on L (checked: `handback/p-l325-dpr-A_2026-12-12.md`)

- 240 Hz = 4.17 ms; 144 Hz = 6.9 ms; 60 Hz = 16.7 ms.
- His window at a ratio of 1.5 (2560×1560 drawn, 4.0 Mpx): turning **p50 6.3–6.7 ms, p95 7.9–8.7 ms**.
- **Already ~2 ms over 240 Hz before anything is added.** Under 144 Hz at p50; about 10 ms spare at 60 Hz.
- inferred from the same table: 4.0 → 7.1 Mpx cost +3.3–3.5 ms, so the frame pays **~1.1 ms per megapixel** and is mostly pixel-bound. About 2 ms does not scale with pixels.

---

## 3. The eleven candidates: verified, refuted or beaten

| # | candidate | verdict | evidence (read) | per frame on L (inferred) |
|---|---|---|---|---|
| 1 | path-traced bakes of the whole static set per look | **VERIFIED, with one rule** | the floor already is (`bake/README.md`: "a path-traced 1,016–1,043 samples a pixel") | ~0 ms (texture reads) |
| 2 | a baked HDR cube per slot and look, through PMREM, parallax-corrected | **VERIFIED, and three already has the parallax piece** | `getParallaxCorrectNormal(normal, cubeSize, cubePos)`, "used for box-projected cube mapping (BPCEM)", with `pmremTexture(renderTarget.texture, uvNode)` (three 0.187 `build/three.tsl.js` :41139-41160) | ~0 ms (a few ALU for the box) |
| 3 | per-car AO baked at first load, cached on disk | **PARTLY REFUTED, BEATEN** | `world.rs` is READ ONLY by design (builder `MAP.md`: "the world's two reads, READ ONLY"); a disk cache is a new native write and his call | a top-down occlusion map made at load in memory: ~0 ms a frame |
| 4 | one shadow-mapped key light with soft PCSS | **REFUTED as built in; BEATEN by VSM or wide PCF** | three 0.187 filters are Basic, PCF and VSM; "PCFSoftShadowMap, removed" (`src/nodes/lighting/ShadowFilterNode.js` :117); a custom filter can be set (`shadow.filterNode`, `ShadowNode.js` :480) | ~0.3–0.8 ms (the chosen car as the only caster) |
| 5 | GTAO and/or SSGI in three's WebGPU | **VERIFIED that they exist; SSGI too dear at 240 Hz** | `tsl/display/GTAONode.js`; `SSGINode.js`: "The total number of samples taken per pixel is `sliceCount` * `stepCount` * `2`", Medium with temporal filtering 2 × 8 | GTAO half-res ~0.4–1 ms; SSGI Medium ~1.5–3 ms |
| 6 | car paint: clearcoat, flake normal, anisotropic metal, tyre sheen | **flake VERIFIED; sheen REFUTED for tyres** | `textures/FlakesTexture.js`: "might be used as a normal map to produce a car paint like effect"; clearcoat has "independent normals" (`MeshPhysicalMaterial.js` :120-145); sheen is "for representing cloth and fabric materials" (:33) | ~0.1–0.3 ms (car pixels only) |
| 7 | a planar reflection for a glossy floor vs SSR | **VERIFIED, at half resolution, if SSR is narrowed** | `ReflectorNode`: "mirror-like flat reflective surfaces", `resolutionScale` (`src/nodes/utils/ReflectorNode.js`) | +15–25 % of the scene pass at 0.5; about +1 ms |
| 8 | fake volumetric cones and haze | **VERIFIED, as cards** | true volumes exist (`VolumeNodeMaterial`) at raymarch cost; cards and a fog term are the cheap form | ~0.1–0.4 ms |
| 9 | selective bloom, AgX, a per-look LUT, grain and vignette | **VERIFIED, all in three 0.187** | `BloomNode` (selective "via MRT", :22-35); `AgXToneMapping`, `NeutralToneMapping` "based on the Khronos 3D Commerce Group standard" (`constants.js` :466-483); `Lut3DNode` "color grading via lookup tables"; `FilmNode` "film grain" | bloom ~0.3–0.6; the rest ~0–0.2 |
| 10 | load: KTX2/Basis skins, compileAsync, workers | **KTX2 REFUTED for skins, VERIFIED for the hub's own pictures; the other two ALREADY DONE** | `KTX2Loader` "supports Basis Universal ... this loader does not yet parse" other formats (`examples/jsm/loaders/KTX2Loader.js` :116-125); world.js compiles through `scenePass.compileAsync` and parses in `parse-worker.js` (L319 hand-back, "What moved the numbers" 1-2) | load only |
| 11 | dynamic resolution, and still-camera accumulation | **VERIFIED; TAAU is the form for this world** | Unreal: "adjusts the primary screen percentage according to the previous frames' GPU workload"; Unity: "allocates the render targets at their full resolution ... scales them down"; three `TAAUNode`: "an alternative to FSR2/3 that does anti-aliasing and upscaling in a single pass" | **gives ms back**: about −2.4 ms at a 0.67 scale |

**Notes per row:**

1. **The rule for any bake: nothing that moves against the light.** The turntable top spins, so it is baked as the floor is (planar, in the piece's fixed frame) and sampled at world position, never in its own UVs. Fixtures are static and can be baked in UVs.
   - three 0.187 has the tools: `unwrapUVs` and `LightMapper`, "Bakes indirect diffuse irradiance into a light map ... Meshes need light map UVs in the `uv1` attribute" (`lighting/LightMapper.js` :1-9). Its doc: "Bake at most 256 samples, since samples accumulate in half float precision".
   - So our ~1,000 spp bakes stay in the prototype's tracer, which writes textures.
2. **The largest single gain** (see the ordering). The car's specular is most of its pixels, and today they reflect no room. A cube baked at the car's centre with the piece's light in it is that room.
   - The car turning does not matter: the environment is world-space.
   - Parallax: Lagarde, "Image-based lighting (IBL) is typically used for distant lighting represented by an infinite environment map ... it cannot accurately represent local reflections on specular and glossy objects" (SIGGRAPH 2012 talk abstract, history.siggraph.org/?p=140207). Three's BPCEM helper is that fix.
   - The diffuse can come from the same PMREM's roughest level, so one cube serves both.
3. **Beat:** at load, one raster draw of the car from above into a small depth target, blurred into an occlusion map in the car's own frame. It turns with the car, which is right for occlusion under a car. No dependency, nothing written to disk, a few ms per car in the load path (inferred). GTAO adds self-occlusion (wheel arches, sills) per frame if wanted.
4. **The car on the floor is the one shadow the bake cannot have** (the floor bakes carry no car). VSM gives soft edges natively; PCF "Uses 5 samples distributed via Vogel disk pattern ... effectively provides 20 filtered taps" (`ShadowFilterNode.js` :60-71). PCSS proper is a custom `filterNode`.
   - Cost: one shadow pass of the chosen car only (about 135k triangles for the Type E, L318 `survey.cjs`), plus filtering on floor pixels.
5. **SSGI** at Medium with temporal filtering is 32 samples a pixel; at 4.0 Mpx that is ~128 M samples a frame. inferred 1.5–3 ms on L: out at 240 Hz, possible at 60.
   - **GTAO** at half resolution is the affordable AO. Both want TRAA/TAAU for their noise; three ships `RecurrentDenoiseNode` "for denoising temporally-accumulated screen-space effects such as SSGI ... and SSR".
6. **Paint layers:** flake normal on the BASE layer and a smooth clearcoat over it, so the sparkle sits under the gloss.
   - Anisotropy (`MeshPhysicalMaterial.anisotropy`) fits brushed metal, but the kn5 carries no "brushed" flag, so it would need a name rule. Low gain.
   - **Rubber:** not sheen; specularIntensity about 0.3 at roughness 0.88.
   - **Glass:** no `transmission` (inferred: three draws the opaque scene into a separate buffer for it, near a second scene render); alpha blend with the probe's reflection.
7. **The reflector redraws the scene from the mirrored camera.** inferred: at `resolutionScale` 0.5 that is a quarter of the pixels of a second scene pass. It shows what SSR cannot: the car's underside and its far side in the floor.
   - Worth it only if SSR is narrowed to what the reflector does not cover.
8. Cards: soft additive quads under each light, a faint beam where a light meets the haze, and a height-fog term where the floor and sky are already shaded (`groundMat.emissiveNode`, :250).
9. **Neutral vs AgX:** Neutral is built for products ("Khronos 3D Commerce"), and the skins are the product. His eyes choose.
   - A per-theme LUT (`Lut3DNode`) is how one hub holds many themes' grades (section 5). Grain (`FilmNode`) and a vignette term are ~0.
10. **Skins** are the player's DDS read at run time. Basis would have to be ENCODED on his machine (slow), and BC skins already go to the GPU compressed (`world.js` `texFromPlan`). The slow ones are uncompressed 32-bit (L321) and are P's L330.
    - **The hub's OWN pictures** (sky, bakes: 11 MB today, checked `ls` on `world/bake/`: 11,078,638 bytes) are the right KTX2 candidates, as they would be at 14-30 set pieces (section 6).
11. **"Accumulate when still" does not fit a turning car.** TRAA/TAAU is the accumulation that does: it reprojects history with motion vectors.
    - The world's glide is our "camera cut", where Unreal's heuristic "can't actually predict" a spike (dev.epicgames.com, Dynamic Resolution). Drop the scale AT the flight's start.

---

## 4. How GT7 Scapes and showroom games do it: what could and could not be read

- **Could NOT be read:** gran-turismo.com's Scapes pages (HTTP 200, body empty), GamesRadar's Scapes article (title only), and Forza's support pages on its render modes and RTGI (HTTP 403).
  - A fetch of GTPlanet, PetaPixel and PC Gamer was stopped by the user before it ran.
  - **Nothing in this file about how Scapes or Forzavista work is cited, because none of it was read.** That includes how Scapes moves between scenes (addendum 6, item 4).
- **What can be said from what was read:** "Image-based lighting (IBL) is typically used for distant lighting represented by an infinite environment map" (Lagarde and Zanuttini, SIGGRAPH 2012, abstract read). Lighting a car "by its place" is IBL from that place's HDR, grounded by its shadow and its reflections.
- **Web configurators:** ZeroLight streams Unreal and Unity configurators from the cloud ("stream it from the cloud with ZeroLight's pixel streaming solution", zerolight.com/solutions/online-car-configurator, read). The AWS BMW, Lucid and MHP case studies did not load and are not cited.
- **Our translation (inferred):** Scapes needs a real place's HDR; a racing dimension is a SYNTHETIC place, so its "HDR capture" is our path tracer rendering the piece's cube.
  - The car is then lit by its place by construction: the probe (row 2), grounded by the floor bake, the car's shadow (row 4) and the occlusion map (row 3).

---

## 5. The racing dimension: a theme per set piece

**The idea, in his words:** Scapes "but more abstract ... in the racing dimension". Each car stands in its own place made of racing itself (light, lines, speed, depth), and the camera flies from place to place.
- The garage stays the one real place (his 12-09 03:00, brief :103; restated at :342).
- These echo P's L330 intro concepts (brief :303: converging racing lines, "down is the road", the sideways drift, the 180) and his racing lines.

**Four themes, as examples.** Each piece's light comes from something visible in it (his 12-09 11:09: the light must "make sense in the environment").

| theme | the place | its key, fill and rim | techniques | per frame on L (inferred) |
|---|---|---|---|---|
| **Apex** | racing lines as ribbons of light sweeping through one corner and up into a banked wall: the T-180's "down is the road" | the ribbon arcing over the car is the key; the bank's glow is the fill; a lap light runs the ribbon | emissive ribbons (tube geometry); the ribbon as an LTC area-light chain at bake; bloom; parallax probe; haze cards along the ribbon | ~0.4–0.8 (bloom and cards; light baked) |
| **Slipstream** | a tunnel of speed: long streaks rushing past in depth, the car still in the eye of it | the streak tunnel is a cool wrap light; one hot streak is the rim | streaks as scrolling-UV emissive quads (animated, so not in the floor bake; the probe holds their average glow); depth fog; slight chromatic edge (`ChromaticAberrationNode`) | ~0.3–0.7 |
| **Grid** | a starting grid in the void: five start lights overhead, grid-box lines on a dark mirror floor | the start-light gantry is the key (red until the car is chosen, then green: ties the hub's start-light FX); the floor reflection carries it | planar reflector at 0.5 for the mirror floor (row 7); emissive gantry; bloom; LUT grade warm | ~1–1.5 (reflector) |
| **Ether** | a void of slow-turning racing-line loops in space (the intro's converging lines, held still), deep-space haze | the loops are soft area light from all sides; a single key from above | baked probe and floor; GTAO half-res for grounding in a near-shadowless light; grain and vignette | ~0.4–1 (GTAO) |

### Flying between themes: how the light and sky blend

- **Each piece owns:** a sky (equirect), a probe (PMREM), its floor bake (in its own frame, so it needs no blend: each floor is in its own place), its LUT and its fog colour.
- **On a flight from piece A to piece B,** with t the flight's progress:
  - sky: `mix(skyA, skyB, t)` in the background node, two texture reads;
  - environment: two `pmremTexture` lookups mixed per shaded pixel, at ~+1 cube sample per pixel;
  - LUT: two lookups mixed;
  - fog colour and exposure: lerped uniforms.
  - inferred: **≤0.3 ms, and only during a flight.** At rest, one theme is bound and it costs nothing extra.
  - A cleaner cross for the car: the probe weight should follow the CAR's position as the camera nears, not the camera's.
- **Through-the-gap variant:** the flight passes a "portal" (a ring of light between pieces) at mid-flight, and the swap happens behind it. inferred ~0 ms, and it hides any pop.

### The layout: the camera flies, the cars stay

Pieces are placed near each other, each in its own theme. Three top-down sketches (● car on its piece, → the flight, arrows ←/→ go along it):

```
A. THE LAP (pieces along one closed racing line; a flight is a lap segment)

        ●2 ─────→ ●3
       ↗            ↘
     ●1               ●4        ← the line itself glows: the "lap light" of the intro
       ↖            ↙
        ●6 ←───── ●5

B. THE CONSTELLATION (pieces scattered at varied heights; a flight is a spline arc)

   ●1 ·  ·  ·  ·  ●2
         ·            ·  ●3 (higher)
   ●6         ·          ·
      ·  ·  ·  ●5 · · · ●4 (lower)

C. THE GRID ROW (pieces side by side like a starting grid, staggered two by two;
   a flight is a short lateral glide, the cheapest to draw)

   ●1   ●3   ●5   ●7  ...
     ●2   ●4   ●6   ●8
```

- **A** suits his racing lines best: a flight literally drives the line.
- **B** gives the most depth for flights.
- **C** keeps neighbours in view, so it is the cheapest to blend, but it is the least "dimensional".
- C's L328 arrows and longer glide carry over: the arrow becomes "fly to the next piece". B's L326 ring-light fix carries over to each piece's own fixtures.

### What is drawn at full detail, and its cost

- **Full detail:** the current piece and car, plus the piece being flown to. The rest are culled by distance and fog, or drawn as their piece's emissive silhouette only.
- **Today the ring draws every car:** on L, 7 cars, 1,151,768 triangles, 155 draws (checked: L325's `stats()` in `out/time_*.json`); on D, 14 cars, 2,303,344 triangles and 308 draws (L319 hand-back).
- inferred: with pieces 40-60 m apart, at most 2 cars are in view, so draws and triangles fall to roughly 2/N of today's. That cuts into the ~2 ms that does not scale with pixels (section 2). E's L327 table says how much draws cost.
- **Cost on L:** inferred lower than today at rest, plus ≤0.3 ms during a flight.

### The bake per piece: time and shipped size, at 14 and 30 cars

- **Sizes today (checked, `bake/README.md` table summed by kind):** a sky averages 1.00 MB, a pool 0.31 MB and a slotsky 0.27 MB.
  - A piece needs a sky (1.0 MB), its floor (pool + slotsky, 0.58 MB) and its probe cube. inferred: 6 × 256² RGBE PNG, about 0.5–1.5 MB.
  - So about **2.1–3.1 MB a piece.**
- **Bake time (inferred):** L's tracer did 18–19 spp per second at 1080p, about 38 M samples a second (L318 hand-back :102).
  - A piece is two 1024² floor tiles at 1,000 spp (2,000 M samples, ~53 s) plus a 6 × 256² cube at 1,000 spp (393 M, ~10 s).
  - So **about 1 minute a piece on L**; D is 1.5–1.8× faster (L318 hand-back :253).
  - Baked offline at build time, never on his machine.

| bake by | 14 cars | 30 cars |
|---|---|---|
| a unique piece per car | 14 pieces: **29–43 MB**, ~15 min on L | 30 pieces: **63–93 MB**, ~31 min on L |
| a THEME per piece, from a library of 8 themes (a piece's floor and probe are in its own frame, so a theme's bake is reused wherever it stands, as the slot tile is today) | 8 bakes: **17–25 MB**, ~8 min | the same 8 bakes: **17–25 MB** |

- The installer today is 20,440,127 bytes (P's L323 hand-back), so unique pieces would multiply it by 2.5–5.5.
- **Recommendation: bake per THEME, not per car.** The count of cars then changes the layout, never the download.
- KTX2 (row 10) or WebP on these pictures cuts the figures further. The L319 hand-back noted "A WebP pass would cut them; not done".

---

## 6. The order: look gained per ms on L (240 Hz bar 4.17 ms; 60 Hz bar 16.7 ms)

| rank | item | look gained | per frame on L (inferred) | fits at 240 Hz now? | fits at 60 Hz? |
|---|---|---|---|---|---|
| 1 | **a baked probe per piece/theme, parallax-corrected** | the largest: the car reflects its place | ~0 | yes | yes |
| 2 | **Neutral (or AgX) tone mapping** | true skin colour, clean highlights | ~0 | yes | yes |
| 3 | **baked turntable, fixtures and AO in the piece frame** | the piece sits in one light | ~0 | yes | yes |
| 4 | **TAAU at ~0.67, with motion vectors** | AA and smoothness at once | **−2.4 ms** net (inferred) | it MAKES room | yes |
| 5 | **paint: flake under clearcoat; rubber; glass** | automotive paint | 0.1–0.3 | after 4 | yes |
| 6 | **the car's shadow on the floor** (VSM, chosen car only) plus the load-time occlusion map | the car sits ON its place | 0.3–0.8 | after 4 | yes |
| 7 | **selective bloom** on the theme's lights | motivated, glowing light | 0.3–0.6 | after 4 | yes |
| 8 | **haze, cards, a per-theme LUT, grain and vignette** | atmosphere; one hub, many grades | 0.2–0.6 | after 4 | yes |
| 9 | **the flight blend between themes** | the dimension feels continuous | ≤0.3, in flight only | after 4 | yes |
| 10 | **GTAO half-res** | wheel-arch and sill grounding | 0.4–1 | after E's cuts | yes |
| 11 | **planar reflector at 0.5** (Grid theme, mirror floors) | the car in a mirror floor | ~1 | after E's cuts | yes |
| 12 | SSGI Medium | one bounce on screen | 1.5–3 | no | yes |
| — | MSAA 4× | edges only | +2–5 | no | not advised |

- At 240 Hz on L, items 1-3 fit today. Item 4 is what pays for 5-9. Items 10-11 need E's L327 savings.
- At 60 Hz everything above fits.
- **Falsifier for the ordering:** it is wrong if, measured with the L325 harness on an idle L:
  - item 1 costs over 0.2 ms;
  - item 2 over 0.05 ms;
  - TAAU at 0.67 does not bring the ratio-1.5 p50 under the ratio-1 p50 (5.4–5.6 ms);
  - bloom costs over 1 ms at 4.0 Mpx.

## 7. Pictures (the top five, where cheap)

Made with the hub's real world (bb49977's `app/home/world`) in a scratch copy, `C:\consonance-scratch\a-l331\tree`, with picture-only switches:
- `tm=agx|neutral`;
- `flake` (three's `FlakesTexture` under the clearcoat; rubber specularIntensity 0.3);
- `bloom` (`BloomNode`, threshold 1.2);
- `smaa`;
- `W.probe()`: a RASTER cube from the lit slot's car centre with every car hidden, PMREM'd into the environment. A stand-in for the path-traced probe: it shows the effect, not the final quality.

They are shot headless at his window (1707×1040 at a ratio of 1.5) by `C:\consonance-scratch\a-l325\bench\shots331.cjs`. Paths and what each shows: see the hand-back, `handback/p-l331-lighting-A_2026-12-12.md`, "Pictures".

No set-piece theme was drawn: each needs new geometry, which is not cheap, so they are described in section 5, not pictured.

## 8. What was read before the redirect (kept, for if he reopens 00:52-00:56)

**His question, "it still conveys light and darkness good, right?": yes.**
- Hybrid ray tracing (traced shadows, occlusion and one bounce over raster first hits) is the part that carries light and darkness.
- DreamZone 3 does it at about 2.0 ms on D's RTX 5080 at 2560×1440 (p50 1.94–2.02 ms, trace 1.61–1.71 ms; `handback/p-d651-render-C_2026-11-11.md` §3).
- Its weakness was noise and trails on a moving body, not the light (`handback/p-l165-render-C_2026-11-11.md`, Captures; the registered fix order at :176-180).

**Web arm:**
- WebGPU has no hardware ray tracing. gpuweb #11055, "Add support for rayQuery to WGSL", was "Resolved: document accepted to land as a proposal" (2026-10-27), with no browser named; #535 is still open.
- Software traversal: three-mesh-bvh 0.10.0 `BVHComputeData` (`raycastFirstHit`, `raycastAnyHit` over TLAS and BLAS, "This API is unstable"). three-gpu-pathtracer 0.0.30 runs on it, with `adaptiveFrameBudget`/`targetFrameTime` and `dynamicLowRes` (API.md :537-566) and an `OIDNDenoiser` (API.md :151-166).

**Native arm:**
- A transparent WebView2 "will render hosting app content as the background", with alpha "0 and 255" only.
- wry's `wgpu` example draws a GPU surface under a transparent child webview (`with_transparent(true)`, `build_as_child`, `with_clip_children(false)`; the last fixed wry #1331).
- Visual hosting: "the app is responsible for forwarding this spatial input".
- DXR inline needs tier 1.1.
- DreamZone 3 is partly reusable:
  - it fails without tier 1.1 (`renderer.cpp` :517);
  - its materials are albedo and emissive only (`dz.hlsl` :47-48);
  - it reads glTF, not kn5 (`model/model.h`);
  - its DDS reader takes uncompressed RGBA only (`dds.cpp` :1-3).

## Sources read for this file

- **three 0.187.0, local** (`C:\consonance-scratch\a-l318\node_modules\three`):
  - `build/three.tsl.js` (getParallaxCorrectNormal, :41139-41160);
  - `src/constants.js`; `src/materials/MeshPhysicalMaterial.js`; `src/materials/nodes/VolumeNodeMaterial.js`;
  - `src/nodes/lighting/ShadowFilterNode.js`, `ShadowNode.js`; `src/nodes/utils/ReflectorNode.js`; `src/core/RenderTarget.js`;
  - `examples/jsm/lighting/LightMapper.js`, `LightProbeGrid.js`, `vxgi/VXGINode.js`;
  - `examples/jsm/tsl/display/` `SSGINode`, `GTAONode`, `TRAANode`, `TAAUNode`, `SMAANode`, `BloomNode`, `Lut3DNode`, `FilmNode`, `RecurrentDenoiseNode`, `TemporalReprojectNode`;
  - `examples/jsm/loaders/KTX2Loader.js`; `examples/jsm/textures/FlakesTexture.js`.
- **The other libraries:** three-gpu-pathtracer 0.0.30 `README.md` and `src/webgpu/API.md`; three-mesh-bvh 0.10.0 `src/webgpu/BVHComputeData.js`.
- **The hub, builder origin/main bb49977:** `app/home/world/world.js`, `ringlayout.js` :1-30, `bake/README.md`, `app/home/drive/layer.js` :1-14, `MAP.md` (world.rs line).
- **Lighthouse:**
  - brief `t180_home_launcher.md` :198-240, :280-350;
  - hand-backs p-l318-world-A, p-l319-world-A (2026-12-09), p-l325-dpr-A (2026-12-12), p-d651-render-C, p-l165-render-C (2026-11-11), p-l323-release-P (2026-12-10).
- **DreamZone 3** c2af9d9: `render/shaders/dz.hlsl`, `render/renderer.h`, `render/src/renderer.cpp`, `render/src/dds.cpp`, `model/model.h`.
- **Web, read through fetch agents returning verbatim quotes:**
  - Lagarde (blog 2012-09-29; SIGGRAPH 2012 abstract);
  - MDN requestAnimationFrame;
  - Unreal Dynamic Resolution; Unity 6000.0 dynamic resolution;
  - Rayzee 6.2.0 README; oidn-webgpu README;
  - zerolight.com configurator page;
  - gpuweb #535 and #11055;
  - WebView2 controller, composition controller, and the hosting-modes page;
  - DXGI CreateSwapChainForComposition; DirectX-Specs Raytracing; NVIDIA GTX DXR (2019);
  - Tauri v2 config; wry README, WebViewBuilder, `examples/wgpu.rs`, issue 1331.
- **NOT read, so NOT cited:** gran-turismo.com Scapes and GamesRadar (no body); Forza support (403); GTPlanet, PetaPixel and PC Gamer (the fetch was stopped); the AWS case studies (no body); the Unity Learn tutorial (removed).
- **Not yet in:** E's L327 table and P's L330 file.
