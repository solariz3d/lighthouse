# Letting the card decide, and never drawing what is hidden (swarm 2, L, 2026-12-23)

**The answer.** A full Nanite-like system is not worth it for 300 to 1,600 draws and 3 to 5 million triangles. It saves triangles, and our card is not what waits. What we should take from it is its other half: **many shapes behind one object**, so script handles far fewer things. After that, lists of what a known camera can see.

Code lines are three r187 as we ship it (`app/vendor/three/build/`), read, not run. "Ours" is `app/home/world/`. No saving below was measured on our frame; each is my sum.

**Two corrections to `research/fast_worlds_hub_and_game_2026-12-23.md`:**
- It says BatchedMesh is "no cure by itself" because it still makes one draw per item. The draws do stay (`three.webgpu.js:50820`). But three's own work is done once per *object*, and a batch is one object.
- It guesses that a bundle leaves out what was off screen when recorded. The code does the reverse: nothing inside a bundle is ever skipped (`:22077`).

## 1. The five, best first

### 1. One batch per material (`BatchedMesh`)
- **What:** all still shapes wearing one material go in one object. Three walks one object, then issues many cheap draws.
- **Who:** Assassin's Creed Unity is the big-game form: "1-2 orders of magnitude less drawcalls", with processor cost "~75% of previous AC, with ~10x objects" ([talk, 2015](https://advances.realtimerendering.com/s2015/aaltonenhaar_siggraph2015_combined_final_footer_220dpi.pdf), its authors, consoles).
- **Measured:** Chrome's team puts the script side of a bare draw at about 0.3 ms per **10,000** ([2023](https://developer.chrome.com/blog/new-in-webgpu-114), machine not given). Ours cost about 8 microseconds each, some 250 times more. So most of our cost is not the draw call itself. Nobody has published before and after for BatchedMesh on three's WebGPU renderer.
- **Why ours cost so much:** a material with any node set is refreshed in full, for every object, every frame (`three.tsl.js:26257`, `:26946`). Every kit surface sets `colorNode` (`kit/surface.js:91`).
- **Have it?** No. `kit/place.js:73-83` makes one mesh per tile, per surface, per distance.
- **Aims at:** script over the map. Nuclear is 5.4 ms for 514 draws. If about 100 materials remain (a guess: count them first), that is roughly 3 to 4 ms of script. Farms might give 1 to 1.5. Part of the unexplained 7.7 ms may go too.
- **Look:** the same, with one trap. The kit tints each copy by `instanceIndex` (`kit/surface.js`, the `o.vary` line). In a batch that number changes as things are skipped, so colours would flicker. The tint must come from the item's own fixed number.
- **Work:** middling: `makeMany`, the near/far choice and the shadow walk. Turn `sortObjects` off and keep like shapes together, so r187 joins them into one instanced draw (`three.core.js:28196`).
- **Against it:** one user found BatchedMesh much *slower* than plain meshes on a 12-million-triangle model, cause never found ([thread](https://discourse.threejs.org/t/significant-performance-drop-and-high-cpu-usage-with-batchedmesh/67324), RTX 2080 Super).
- **First test:** nuclear's far version only, in pairs, over the map. **Wrong if** script falls by less than 2 ms, or the card rises by more than 0.5.

### 2. A list of what each shot can see
- **What:** for each stretch of a known camera path, store what is visible and switch off the rest.
- **Who:** the VR port of Republique, for fixed and railed cameras: draw every object in its own flat colour, read back which colours appear, join the lists of a stretch's two ends, store only the differences ([part 1](https://developers.meta.com/horizon/blog/occlusion-culling-for-mobile-vr-developing-a-custom-solution/), [part 2](https://developers.meta.com/vr/blog/occlusion-culling-for-mobile-vr-part-2-moving-cameras-and-other-insights/), 2019). Unreal keeps the same list per cell.
- **Measured:** Republique worked out 385 viewpoints in under 25 seconds; no frame gain given. In a 2025 study a town street needed 35 % of the scene when choosing whole objects, 8.9 % when choosing triangles ([paper](https://cs.purdue.edu/cgvlab/www/resources/papers/Popescu-TVCG-2025-1DVisibility.pdf), Quest 3).
- **Have it?** No. The shots are data already (`idleshots.js`), so the stretches are known.
- **Aims at:** the hub's 342 draws. If a third are hidden, about 1 ms of script. Close shots inside the ring should gain most; "over the map" almost nothing.
- **Look:** the same, if done with care. Glass must not count as hiding things. Thin things can be missed at low resolution. A hidden thing must still show in reflections. Our sun shadows use separate copies (`kit/shadow.js:42-45`), so they should be safe.
- **Work:** small to middling. It must be rebuilt when the world changes. Free flight uses the plain test.
- **First test:** no list yet. Three already has occlusion queries (`occlusionTest`, read back at `three.webgpu.js:50310`). On a bench, count what is hidden at ten points on the hub's turn and in ten shots. `isOccluded` only answers inside a render ([thread](https://discourse.threejs.org/t/renderer-isoccluded-returns-null-is-my-setup-correct/88356)). **Wrong if** under 20 % of draws are hidden.

### 3. A horizon test for canyon walls
- **What:** from the eye, find how high the rock stands in each direction. A tile or area wholly below that line is skipped.
- **Who:** an old terrain method. Its author reports "very large speedups in some situations" ([1997](https://research.cs.queensu.ca/home/jstewart/papers/egwr97.html), summary only, no figure there). **Method only.**
- **Have it?** No. The heights are in memory (`land.grid`, used in `outside/landdraw.js`), and areas already switch by distance (`areas/index.js`, `tick`).
- **Aims at:** ground-level views from the hub or a canyon floor. Nuclear costs 0.65 ms from the hub's own camera; the land 0.75 of script and 1.2 of card. My guess is 0.5 to 1.5 ms. **Nothing from the air.**
- **Look:** the same if careful: use each thing's highest point, the rock's lowest edge and a margin. Arches and cave mouths must not count as walls. Steam and towers need their true height.
- **Work:** small. One pass over a coarse grid when the eye has moved some metres, no card work. It also covers free flight, which item 2 cannot.
- **First test:** work out offline which areas and tiles it would hide from 20 ground points. The plan says the hub sees nuclear, solar farm and tower through gaps (`areas/plan.js`, `seenFrom`), so much may stay. **Wrong if** it hides under 30 draws at a typical point.

### 4. The card picks the plants, mirrors and panels
- **What:** a small compute step tests every copy and writes the list and count; one indirect draw per shape follows.
- **Measured:** 250,000 moving objects: 0.2 ms of processor, 2.3 ms of card, Xbox One (the 2015 talk above). In Chrome on Windows, 412 indirect draws in separate buffers cost about 3 ms of a 6 ms pass in checking; in one shared buffer, about 0.01 ([a Chrome WebGPU engineer's page](https://toji.dev/webgpu-best-practices/indirect-draws)).
- **Have it?** No. Script gathers near plants and sends them again (`hub/garden_wild.js:97-105`); the solar rows do likewise (`areas/solarfarm/rows.js:64`).
- **Aims at:** part of the 1.1 to 2.1 MB sent each frame, the plants' 72 to 89 draws (0.75 to 0.9 ms of script), and spikes when lists are rebuilt. Perhaps 0.5 to 1 ms.
- **Look:** the same or better: plants can thin smoothly instead of by tile.
- **Work:** middling. r187 can do it: `geometry.setIndirect`, offsets into one shared buffer (`:50854-50864`), compute, `IndirectStorageBufferAttribute` (`:53215`).
- **First test:** one plant kind. **Wrong if** script falls by less than 0.2 ms.

### 5. Bundles, but only with repairs
- **What:** record a still group's commands once and replay them.
- **Measured:** 8,000 meshes, 23.7 to 15.9 ms ([three's own change, 2024](https://www.github.com/mrdoob/three.js/pull/28347), machine not given).
- **Why it would do less for us as it stands:**
  - Replay still refreshes every object with a node material (`:24061-24073`). That is all of our kit.
  - Bundles are drawn at the *end* of the pass, after glass, dust and water (`:50095`). **That can change the picture.**
  - Nothing inside is skipped off screen, and near/far choices freeze.
- **Aims at:** what remains after item 1. No honest figure.
- **Work:** a patch to three. **First test:** time the refresh alone over the map. **Wrong if** it is most of the 8 microseconds, because bundles do not remove it.

## 2. Known standards that would do little here
- **Two-pass occlusion with a depth pyramid:** VTK on WebGPU, about 1,300 objects, RTX A6000: at 10 M triangles, 2.1 ms with card culling against 1.7 for plain OpenGL with processor culling; it wins from about 100 M ([Kitware, 2024](https://www.kitware.com/webgpu-occlusion-culling-in-vtk/)). We have 3 to 5 M. The culled draws are still issued.
- **Cluster and backface culling:** Unity culled 20 to 40 % of triangles for "<10% of geometry rendering" (same 2015 talk).
- **Nanite-like, by hand:** no `atomic<u64>` in WebGPU, so the small-triangle path is squeezed into 32 bits ([nanite-webgpu](https://github.com/Scthe/nanite-webgpu)).
- **Nanite-like, ready made:** `three-virtual-geometry` 0.1.3, MIT, 243 KB minified, for three r180 and later. Its author measures at most 0.6 ms of processor time in the headline, though its own table shows 0.79 to 1.1 for the imported model; Apple M4 Pro only, nothing on Windows ([readme](https://unpkg.com/three-virtual-geometry@0.1.3/README.md), [figures](https://elad12390.github.io/three-virtual-geometry/guide/performance)). Very new. Worth a look if the world grows tenfold.
- **Visibility buffer:** saves repeated pixel work. That is card time.
- **Live occlusion queries:** answers arrive late, so things pop in. Good as a measuring tool (item 2).
- **Cells and portals:** made for rooms. The cave is our only one.
- **Subgroups:** speed up compute, and we have none.

**What Chrome on Windows offers**
| | status |
|---|---|
| Indirect draws, compute, occlusion queries | core |
| `indirect-first-instance`, `subgroups` | optional features in the [specification](https://www.w3.org/TR/webgpu/) (Nov 2026); three asks for both when the card has them (`:38704`, `:38712`, `:48878`). Subgroups [shipped in Chrome 134](https://developer.chrome.com/blog/new-in-webgpu-134) |
| Multi-draw-indirect | **not usable:** experimental, behind the "Unsafe WebGPU" flag [since Chrome 131](https://developer.chrome.com/blog/new-in-webgpu-131). Not in the specification's list; [still a draft](https://github.com/gpuweb/gpuweb/pull/2315). In April 2026 a maintainer said it is [not highly prioritised](https://github.com/gpuweb/gpuweb/issues/1354). Three does not ask for it |

## 3. We already do this
- Off-screen skipping by tile: `kit/place.js:73-83`, `outside/desert.js:157`.
- Near and far versions: `kit/place.js:66`, `areas/index.js` (`tick`), land in three steps (`outside/landdraw.js`, `NEAR_K`).
- Roads cut into lengths, so what is behind the eye is not drawn: `outside/landdraw.js` (`CUT`).

## 4. Not found
- Before and after for BatchedMesh, or for bundles with node materials, on three's WebGPU renderer.
- A frame gain from visible lists in a racing game. One [patent](https://patents.google.com/patent/US11798223B2/en) says draw calls take about half the processor time of a 3D racing game; I found no results in the part I read (the first 40 %).
- A figure for horizon culling in a shipped game.
- How many separate materials our 1,565 draws wear. **Item 1's gain depends on it.**

## 5. Links opened
All links above. Most web pages were read through a summarising fetch tool, not word for word; the 2015 talk, the 2025 paper and the library's readme I searched directly, in part. Also opened: [bundles page](https://toji.dev/webgpu-best-practices/render-bundles), [Chrome's large-scene guide](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/large-scene-rendering.md.txt), [Chrome's WebGPU news list](https://developer.chrome.com/docs/web-platform/webgpu/news), [three issue 30560](https://github.com/mrdoob/three.js/issues/30560), [Unreal's Nanite page](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine). Would not load: the multi-draw proposal file (404) and a 2004 terrain thesis (broken file). The Unreal visibility page I took from our own research file.
