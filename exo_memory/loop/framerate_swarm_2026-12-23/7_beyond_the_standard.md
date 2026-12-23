# 7. Beyond the standard: using that our world hardly moves (L, 2026-12-23)

**Short answer.** Most famous "reuse the last frame" tricks save pixels, and our card is not the slow part. The ones that help us stop the far world being *walked and drawn* every frame. At rest the hub's camera stands still (`themes/og.js:298-302`: it moves only in a glide, a drag or an idle shot). The far world is then redrawn, nearly unchanged, at every refresh.

Marks: **[M]** measured by somebody. **[method]** no figure given. **[mine]** my inference. "Row" is a row of our cost sheet. Rows were switched off one at a time, so sums of rows are ceilings.

## 1. The five, best first

### 1. The far world as a picture, redrawn only when it would look different
- **What:** draw everything past a line (about 1,300 m) into its own picture. Use it as the sky behind the near world until the error reaches half a pixel.
- **Who, and the gain:**
  - Oculus, far scene drawn once for two eyes: Unreal sample 45 to 34 ms; Unity best case 10,846 to 8,583 draws and 48.7 to 97.7 fps. Device not stated. **[M]** [link](https://developers.meta.com/horizon/blog/hybrid-mono-rendering-in-ue4-and-unity/)
  - Purdue, a city's far part as a cube picture with depth: 12 to 70 fps on a Quest 2. **[M]** [link](https://www.cs.purdue.edu/cgvlab/papers/popescu/ContinuousNearFarPopescu.pdf)
  - Coterie, 2020, far pictures reused between nearby places: 80.8 to 88.4 % of requests met from the store, on Pixel 2 phones. **[M]** [link](https://ranger.uta.edu/~jmeng/pubs/asplos20.pdf)
  - All are phone or headset cases or unstated machines.
- **Do we have it:** no. The scene pass draws all of it each frame (`world.js:436`).
- **Our numbers [mine]:** at the hub, the rows for land, desert plants, farms, nuclear and dam add to 6.0 ms of 16.4 (2.5 of it script). Part of the land and plants is near and must stay live. Guess: 3 to 4 ms.
- **How long a picture lasts [mine, from `idleshots.js`]:** turning can be corrected exactly if the picture has a margin. Only sideways movement spoils it.

| camera | speed | drift at 1,300 m | half a pixel lasts |
|---|---|---|---|
| hub at rest | 0 | 0 | until the light changes (values every 10 s, `hub/sun.js`) |
| "over the map" | about 6 m/s | 5 px/s | 0.1 s, about 12 frames at 120 Hz |
| "hub and the aqueduct" (85 mm) | about 3 m/s | 8 px/s | 0.06 s, about 7 frames |

- **What breaks:** steam and water freeze between redraws, so steam stays live in front. Things crossing the line can show a seam. Pylons run from near to far (`areas/nuclear/index.js:95`), so they need splitting. Screen reflections lose far things; the decks and paint keep their environment picture.
- **The trap:** the redraw frame costs the full price. An average gain with a spike every 12th frame is not butter. Redraw one place a frame into a spare picture, then swap. Nuclear alone is 5.4 ms of script, so it needs item 3 first.
- **Look:** the same at rest, if the picture keeps full size and the same edge smoothing.
- **Works here:** by reading, yes: plain render targets and `scene.backgroundNode`. No dependency. **Size:** medium.
- **First test:** hub at rest, far areas only, drawn once and held. **Wrong if** the whole frame falls by less than 1.5 ms, or a still differs outside steam and water.

### 2. The mirror under the cars: stop walking the whole world for six draws
- **What:** the mirror draws only cars, yet costs 1.65 ms of script for 6 draws.
- **Why [mine, read in code, not timed]:** three's reflector calls `renderer.render(scene, virtualCamera)` (`three.tsl.js`, `updateBefore`, from :20898). That runs `scene.updateMatrixWorld()` again (`three.webgpu.js:24387`) and sorts through every object to find the cars' layer (`themes/og.js:91-117`).
- **Who:** nobody found measuring this. It is a fault to mend, not a method.
- **Fix:** give the mirror a small group holding only cars and their lights, or at least switch off the second matrix update.
- **Our numbers:** row 1.65 script, 1.55 whole. Expect 1.0 to 1.5 ms back at the hub.
- **What breaks:** nothing visible if the lights match.
- **Size:** small. **First test:** time the mirror's call with the second matrix update off, then with cars only. **Wrong if** script falls by less than 0.5 ms: then the cost is in setting up the pass.

### 3. Far places as one skin, made from pictures with depth
- **What:** photograph a place with depth from the zone it is seen from, and turn that into one textured mesh.
- **Who, and the gain:**
  - Google's Seurat took a Blade Runner scene from 46.6 million triangles to 307,000. **[M, triangles only]** [link](https://opensource.googleblog.com/2018/05/open-sourcing-seurat.html)
  - Décoret and others, 1999, a city: 3.3 Hz whole, 85 Hz with several mesh layers, on an SGI InfiniteReality; allowed error 10 pixels at 512x512. **[M]** [link](https://graphics.cs.yale.edu/sites/default/files/eg99-decoret.pdf)
- **Do we have it:** no; far versions are still many pieces. The plan's piece 2 already wants "one model with one baked picture". **New here:** build it from depth pictures, for a stated viewing zone, so hidden sides are never made.
- **Our numbers [mine]:** over the map nuclear is 514 draws, farms 275. At 8 microseconds a draw, going to about 10 saves about 6 ms of the 19.1 script. The rows say 7.5.
- **What breaks:** free flight leaves the zone, and holes show; the present far version must take over there. Baked light would freeze the hour: bake colour and surface direction only, and keep our live sun and shade.
- **Tool:** [Seurat](https://github.com/googlevr/seurat), Apache-2.0, archived 2019, made for zones of about 1 m³. Take the method, not the tool. **Size:** large.
- **First test:** nuclear only, from the "over the map" shot. **Wrong if** nuclear's row stays above 1.5 ms, or the swap can be seen.

### 4. A picture store for each place, for free flight
- **What:** each far place keeps its own picture, remade only when its viewing angle has changed too much, a few each frame.
- **Who:** Schaufler, 1996. Only "a small fraction" needed remaking on a walk. Simulated on old hardware. **[method]** [link](https://www.cs.princeton.edu/courses/archive/spr01/cs598b/papers/schaufler96.pdf)
- **Our numbers [mine]:** the same 6 to 7.5 ms ceiling over the map, less the remaking.
- **What breaks:** flat pictures slide against the ground, and popping shows on remake. The [1999 paper](https://graphics.cs.yale.edu/sites/default/files/eg99-decoret.pdf) names both faults. Remade on the fly, its city ran at 33.1 Hz, not 85.
- **Size:** medium after item 1. **First test:** arithmetic only: replay a recorded flight and count remakes a second at half a pixel. **Wrong if** more than one place a frame.

### 5. Every second frame made from the last one
- **What:** draw at half rate and warp the picture for the frame between.
- **Who, and the gain:**
  - Meta says its version "almost halves the CPU/GPU time"; no table given. [link](https://developers.meta.com/horizon/blog/asynchronous-spacewarp/)
  - On Quest 2, "up to 70 percent additional compute". **[M]** [link](https://developers.meta.com/vr/blog/introducing-application-spacewarp/)
  - The warp step alone took 0.8 to 2.9 ms on an RTX A4000, by scene, 2023. **[M]** [link](https://arxiv.org/pdf/2307.12607)
- **Honest gain for us:** little today. Those systems warp beside the game. We have one script thread: while it spends 9 ms on a real frame, nothing can send the frame between. It pays only once a real frame fits inside one refresh, and by then we hardly need it.
- **What breaks:** the turning car's edges, reflections in paint, thin leaves. He looks at these most.
- **Verdict:** hold it. Warp only the far picture of item 1.
- **First test:** none until the hub's script is under 5 ms.

## My own ideas: unproven. I found no source doing them, which is not proof there is none

- **A. The next shot pays in advance.** Idle shots are known and cut hard. During one shot, use spare time to build the next shot's far picture, piece by piece; the cut hides the swap. **Smallest test, no drawing:** for all 63 shots, work out how many refreshes each needs at half a pixel. **Dead if** most need more than 10 a second.
- **B. The far world on a second thread.** A worker draws the far world on its own canvas behind a see-through near canvas. The main thread never walks it. Canvas in a worker does stay smooth while the page is busy ([web.dev](https://web.dev/articles/offscreen-canvas)), but the page also says there is "no synchronization between the two". The [WebGPU specification](https://www.w3.org/TR/webgpu/) does not mark a device as shareable between threads, so far things load on a second device and anything used by both is held twice. **Smallest test:** two canvases, a grid on each, turned together. **Dead if** they ever slip by a pixel, or if the unexplained 3 to 8 ms is in the browser's shared graphics process, which a worker would not relieve.
- **C. Let error, not distance, choose the rate.** One number for each far thing: pixels of error since it was last drawn. Each frame, spend a fixed 1 ms on the worst. At rest it spends nothing; in fast flight the quality slips, not the frame. **Smallest test:** the replay of item 4 with a 1 ms limit. **Dead if** the worst error passes 2 pixels in an idle shot.

## 2. Known, but would do little here
- **Checkerboard, upscaling, shading at a lower rate:** save pixels; script would not move.
- **Texture-space shading:** up to 4.1 times faster shading, but it draws the shapes twice and adds 0.55 to 0.86 ms. **[M, AMD, 2016]** [link](https://diglib7.eg.org/bitstream/handle/10.2312/egsh20161018/073-076.pdf) More script for us.
- **Splats for far scenery:** 5.8 million splats take 9.5 ms on an RTX 3070 in Chrome. **[M, 2026]** [link](https://arxiv.org/html/2602.03207v1) Few draws, but more than our whole card time, and their light is normally baked in, so the hour would freeze.
- **Screen-space planar reflections:** 0.3 to 0.4 ms on consoles at quarter size. **[M]** [link](https://remi-genin.github.io/posts/screen-space-planar-reflections-in-ghost-recon-wildlands) They cannot show what the screen does not; our mirror exists for that.
- **Light baked for each hour:** our sun is a few values and a stored shade map; little is left to save.

## 3. We already do this
- **Shadows spread over time:** the building's are retaken after 0.1 degrees of sun, about 24 s (`hub/sun.js:37`); the land's in slices (`outside/landdraw.js:20-28`). Cyberpunk 2077 also spreads its distant shadows, refreshed "every few seconds" ([talk](https://history.siggraph.org/wp-content/uploads/2022/06/2021-Talks-Dybisz_Shadows-Optimizations-in-Cyberpunk-2077.pdf)).
- **Land in three finenesses by distance:** `outside/landdraw.js:37`.
- **Near and far versions of places:** `areas/index.js`.
- **Mirror at half size:** `themes/og.js:99`.

## 4. Not found
- Anyone measuring a held far picture in WebGPU or three.js on a desktop card.
- A browser app, outside headsets, that warps frames.
- Would not open: Epic's Fortnite shadow article, the Gran Turismo 7 sky article, the 2021 impostor paper (ACM), the Erlangen near/far paper. None is used as evidence.

## 5. Links opened
All links above. Opened with no figure used: [CSM Scrolling, 2012](https://advances.realtimerendering.com/s2012/insomniac/Acton-CSM_Scrolling(Siggraph2012).pdf), [impostor survey, 2005](https://www.cg.tuwien.ac.at/research/publications/2005/jeschke-05-ISTAR/jeschke-05-ISTAR-Paper.pdf), [Unreal far versions](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-hierarchical-level-of-detail-in-unreal-engine). Long papers were searched for their figures, not read whole.
