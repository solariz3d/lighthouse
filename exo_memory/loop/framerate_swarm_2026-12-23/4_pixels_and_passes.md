# Angle 4: the pixel side and the chain of passes (L, 2026-12-23)

**Answer first.** At 1600x900 the frame waits on script, and most famous pixel tricks would not show. At his real window sizes that changes: the card's work grows with the pixels, and by my sums it becomes a limit at 2560x1440 on L and at 3840x2160 on both machines. Only item 1 below helps script today. Items 2 to 5 prepare for the big window.

"Read" means read in our code. "Inferred" means my own reasoning. Nothing was run.

## What a frame draws today (read)
Paths are under `app/home/world/` unless said. `three.*.js` is our r187 copy.

| step | size | where |
|---|---|---|
| mirror under the cars, then its smaller copies for blur | half each way | `themes/og.js:101-117` |
| the scene: 4 colour pictures and depth, 4 samples a pixel | full | `world.js:419-422`, `hub/garden_leaf.js:19` |
| screen reflections: 1 trace, 1 copy, 4 blurs | full; half above 1080 rows | `SSRNode.js:766-821`, `pixels.js:18` |
| the mix, tone and output | full | `themes/og.js:347-349`, `world.js:423` |

- So the scene is walked **twice**, and there are **7 full-screen steps**. Four of those are small.
- **Bloom is off** (`og.js:80`). There is almost nothing left to merge.
- `themes/mirror.js` and `themes/reflection.js` belong to the other world, the Reflection Point. Its floor is not a second drawing of the scene (`reflection.js`, header, "It is not a reflector pass"). The hub's mirror is in `og.js`.
- The sun's shadows are pictures kept until the sun moves 0.1 degrees (`hub/sun.js:37`).
- **Memory for the scene's targets** (my sum: 24 bytes a sample x 4, plus 20 resolved, assuming 4-byte depth): 167 MB at 1600x900, 428 MB at 1440p, 962 MB at 4K.

## At his real window sizes (inferred, not measured)
Start: 4.8 ms at 1600x900, the hub's own camera, L. Low = half the card's time does not grow with pixels. High = all of it does. We do not know the split. D is taken as 1.9 times faster than L, from one older comparison (`handback/p-l365-shimmer-E_2026-12-14.md`: 1.251 ms on D, 2.385 on L).

| window | pixels | L's card | D's card |
|---|---|---|---|
| 1600x900 | 1x | 4.8 ms | 2.5 |
| 2560x1440 | 2.56x | 8.5 to 12.3 | 4.5 to 6.5 |
| 2560x1560 (L's own window at 150 %) | 2.77x | 9.1 to 13.3 | - |
| 3840x2160 | 5.76x | 16 to 28 | 8.5 to 14.5 |

- The bars are 8.3 ms (L's floor) and 6.9 (D). **L at 1440p: card over the bar, beside script. D at 1440p: near it. D at 4K: the card is the limit.**
- It could be better: reflections drop to half size above 1080 rows. It could be worse: the card's clock reads low.
- `RATIO_CAP` (`pixels.js:16`) caps the display's scaling, not the pixels. A 4K screen at 100 % or 150 % is drawn in full.
- **First thing to run:** the cost sheet at 2560x1440 and 3840x2160. Wrong if the hub's card time stays under 7 ms on L at 1440p; then items 2 to 5 can wait.

## The five, best first

### 1. Stop walking the whole world for the mirror
- **What:** the mirror draws only the cars, but three still visits every object in the scene to find them, and updates their positions again.
- **Who:** Unreal's planar reflections have a "ShowOnly List" for this.
- **Measured by somebody:** Unreal's page gives about 23 ms added in its Kite demo and 1.67 ms in a simple level. No machine is named. [Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/planar-reflections-in-unreal-engine)
- **Ours:** partly. The layer limits the draws to 6 (`og.js:106`), not the walk: `updateMatrixWorld` and `project` run on the whole scene (`three.webgpu.js:22113` and the render body at `:24387`).
- **Goes at:** the mirror's 1.65 ms of script (0.00 on the card). Inferred gain: 1 to 1.5 ms a frame at the hub. It should grow as the nine places load.
- **Look:** the same.
- **Size:** small. In our own `updateBefore` wrapper (`og.js:113`), hide the top groups that hold no car or light, and set `scene.matrixWorldAutoUpdate` to false, for that draw only.
- **First test:** the sheet's mirror row in pairs. **Wrong if** it stays above 1.2 ms, a shader is rebuilt, or the mirror's picture changes by one pixel. The lights must stay in, or three may build new shaders.
- **Watch:** the bench has grey boxes. Real cars have more meshes, so the mirror will cost more than 6 draws.

### 2. The land: draw it after what hides it, and work out only the layer that shows
- **What:** two changes to our dearest pixels.
  - Order: the land has `renderOrder = -1` (`outside/landdraw.js:45`), so it is drawn **first**, and each pixel the building later covers was shaded for nothing.
  - Layers: its shader always works out sand **and** rock, then mixes (`outside/landskin.js:46-94`). I count roughly 45 picture reads and 3 noise sums a pixel.
- **Measured by somebody:** sorted front to back, 440,640 pixels shaded against 648,000 back to front (32 % fewer), in a small test on a Radeon RX 7900 XT. [MJP](https://therealmjp.github.io/posts/to-earlyz-or-not-to-earlyz)
- **Goes at:** the land's card time, 1.22 ms at the hub and 1.89 over the map. The gain depends on how much of the land is covered; not known. If a third, 0.4 ms at the hub now and about 1 ms at 1440p on L (inferred). The layers could give more, over sand.
- **Look:** the same, if done right.
- **Size:** order small, layers medium. WGSL does not allow ordinary picture reads inside such a branch; they need explicit slopes (`textureSampleGrad`).
- **First test:** change only the land's order to follow the building. **Wrong if** the card saves under 0.2 ms, or area ground that lies on the land starts to flicker. The order may be there for that reason; I did not find it stated for the land.

### 3. The light in the air: once a pixel, at half size
- **What:** each hub surface with "air" steps 40 times through the shadow picture (`hub/sun.js:43, 94-98`), inside its own material. It runs for every surface drawn, hidden later or not, and **even where the ray never enters the room**: there is no early way out.
- **Who:** NVIDIA's volumetric light uses half size as its "High Quality" setting, and found plain smoothing better than edge-aware there. [NVIDIA, GDC 2016 notes](https://developer.download.nvidia.com/gameworks/events/GDC2016/Fast%20Flexible%20Physically-Based%20Volumetric%20Light%20Scattering%20-%20Notes.pdf) (its timing slides did not come out as text). Three has the same thing as `GodraysNode`, at half size by default, 60 steps, with `depthAwareBlend` ([source](https://github.com/mrdoob/three.js/blob/r187/examples/jsm/tsl/display/GodraysNode.js), MIT; it needs three's own shadow lights, which we do not use).
- **Measured by somebody:** for see-through particles, not air: 25 to 46 fps at half size. GeForce 8800 GTX, 1600x1200, 2007. [GPU Gems 3](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-23-high-speed-screen-particles)
- **Goes at:** at most the shadow-reading row, 0.45 ms of card at the hub, which holds this and other things. So little now; 1 ms or more at 1440p to 4K on L (inferred).
- **Look:** the same for the early way out. Half size makes the beams softer and could show at thin edges.
- **Size:** the early way out is one `If`. Half size is medium.
- **First test:** the `If` alone, from outside the hub. **Wrong if** the card moves by less than the error (0.05 in pairs).

### 4. A limit on pixels, then rebuild the picture over time (the one for 4K)
- **What:** draw the scene smaller, and build the full picture from several frames, each shifted by part of a pixel.
- **Who:** nearly every big engine. In our reach:
  - three's **TAAU** and **TRAA** (r187 has both; not in our vendored copy);
  - three's **FSR 1** (one frame only, no history).
  - **Not in reach:** DLSS, XeSS and driver scalers. The web group only has a [tracking issue](https://github.com/gpuweb/gpuweb/issues/11088), opened November 2026. I found no browser port of FSR 2 or 3.
- **Measured by somebody:**
  - FSR 2's own cost: 0.5 ms at 1440p and 1.2 at 4K, "Quality", Radeon RX 6800 XT. [AMD](https://github.com/GPUOpen-Effects/FidelityFX-FSR2)
  - three's TAAU example: 1.64 down to 1.47 ms at 1920x1080, Apple M3. [PR 35988](https://github.com/mrdoob/three.js/pull/35988)
  - Another WebGPU engine: 16 to 24 fps at 0.6 size, on a weak built-in AMD card. [forum](https://discourse.threejs.org/t/temporal-upscaling-webgpu/89989)
- **Goes at:** at 4K "Quality" (1.5x each way) the pixels fall to 44 %. Inferred: 8 to 15 ms saved on L, 4 to 8 on D, less the pass's 1 to 2. **At 1600x900 it would do nothing useful.**
- **Look:** the risk. TAAU's author wrote that its blur and flicker are "noticeably amplified" ([issue 33359](https://github.com/mrdoob/three.js/issues/33359)). The big quality fixes came this month, in **r188** ([35986](https://github.com/mrdoob/three.js/pull/35986), [36001](https://github.com/mrdoob/three.js/pull/36001)), so do not judge it on r187.
- **Two walls I found:**
  - It needs a motion picture as a fifth target. Our four already count 32 bytes a sample, and 32 is WebGPU's default limit ([spec](https://github.com/gpuweb/gpuweb/blob/main/spec/index.bs): an 8-bit colour target counts as 8). Item 5 makes the room.
  - It needs the 4-sample smoothing **off**, which our leaves are built on.
- **Size:** large. No new dependency, but three r188, with our three patches carried over.
- **First test:** stills and a slow turn at 4K: today's picture, against TAAU at 1.5x in r188. **Wrong if** he can tell them apart for the worse on leaves, wires or the mirror field.
- **Changing the size as it runs:** Unreal does it from the card's past times, with a floor of 50 % and rules against flapping. [Epic](https://dev.epicgames.com/documentation/en-us/unreal-engine/dynamic-resolution-in-unreal-engine) Second for us: it cannot help a frame that waits on script.

### 5. Four pictures into three
- **What:** `metalrough` and `refl` hold two numbers each, in targets with room for four. One target can hold both.
- **Who:** packing these targets is ordinary practice. I found **no measured gain** for a case like ours.
- **Ours:** `world.js:420-422`. Writers to change: `og.js:236`, `themes/smoke.js:90`, `themes/turbine.js:276`. Smoke uses all four of `refl`, so the other world needs its own answer.
- **Goes at:** 17 % of the scene's target memory (about 140 MB less at 4K, by my sum). Time: unknown, probably 0.1 to 0.3 ms at 1440p on L (a guess). Its main worth is making item 4 possible.
- **Look:** the same.
- **Size:** small to medium; every scene shader is rebuilt once.
- **First test:** the card in pairs at 1440p. **Wrong if** nothing moves and item 4 is not wanted.

## A fault in our card clock, worth fixing first
Chrome's Direct3D code writes a pass's end time **before** it resolves the 4 samples into 1 ([Dawn, `CommandBufferD3D12.cpp`](https://github.com/google/dawn/blob/main/src/dawn/native/d3d12/CommandBufferD3D12.cpp), `Command::EndRenderPass`, read on today's main, not on his WebView2's version). So the resolve of our four targets is in no row. The edge smoothing's 0.66 ms is therefore a floor. This does **not** explain the planted cost reading 74 %: that square had no samples to resolve.

## Known standards that would do little here
- **A full depth pass first:** it draws everything twice. At 8 microseconds a draw that is about 2.7 ms more script at the hub and 12.5 over the map, to save part of a 4 ms card. Arm's 2018 talk says it "might be a good idea" in general, and lists "Double the geometry load" and "More CPU overhead" against it ([Arm](https://community.arm.com/cfs-file/__key/communityserver-blogs-components-weblogfiles/00-00-00-20-66/5127.siggraph_2D00_2018_2D00_mmg_2D00_3_2D00_rendering_2D00_hanskristian.pdf)). Item 2's order gets part of it free.
- **Variable rate shading:** not on the web. The [issue](https://github.com/gpuweb/gpuweb/issues/450) is open, and the [proposal](https://github.com/gpuweb/gpuweb/pull/6271) was closed unmerged in June 2026. DOOM: The Dark Ages does it in compute for [1 to 2 ms](https://developer.microsoft.com/games/articles/2026/04/variable-rate-compute-shaders-doom-the-dark-ages/), but our lighting is inside each material.
- **16-bit shader numbers:** NVIDIA says that on its Ampere cards 16 and 32 bit run about equally, and converting can lose time ([NVIDIA](https://developer.nvidia.com/blog/advanced-api-performance-shaders)). Our newer cards are not mentioned, and I found no 16-bit materials in our three copy.
- **Subgroups:** in Chrome since 134 ([Chrome](https://developer.chrome.com/blog/new-in-webgpu-134)). They help compute, and we have none.
- **Memoryless targets:** Chrome 146 has them ([Chrome](https://developer.chrome.com/blog/new-in-webgpu-146)). The gain is for chips with tile memory. Three uses them only if the samples are not kept (`three.webgpu.js:41154-41183`), and ours are kept, by default. Setting both `storeMultisampled...` flags to false is a cheap try, for memory more than time.
- **Quarter-size reflections:** already tried in L338, and visibly blocky.

## We already do this
- Reflections at half size above 1080 rows: `pixels.js:18`.
- Reflections traced only where they show: `og.js:345`.
- Mirror at half size, cars only, no sky: `og.js:99`.
- Shadows kept, not redrawn: `hub/sun.js:37`, `kit/shadow.js`.
- Small formats for three of four targets: `world.js:422`.

## Not found
- A measured gain, in ms, from a depth pass first or from packing targets, on a desktop card.
- Any timing of three's TAAU or TRAA on an NVIDIA card in Windows.
- NVIDIA's and Arm's chart values (pictures in the PDFs).
- How much of our card time grows with pixels. Only a run can say.

## Links opened
All those linked above. Also: [FSR 1 in three](https://github.com/mrdoob/three.js/pull/33339), [Godrays in three](https://github.com/mrdoob/three.js/pull/32888), [TRAA history swap](https://github.com/mrdoob/three.js/pull/35241), [TAAU edge fix](https://github.com/mrdoob/three.js/pull/35985). GitHub issues, code and the spec were read as raw text; most web pages through a reading tool that summarises, so check a figure on its page before it goes in a packet.
