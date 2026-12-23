# 1. The script side of a frame (research seat, L, 2026-12-23)

**The 6.4 ms has a name.** Mostly it is two walks over all 9,046 objects in the scene, redoing the matrices of things that never move. One walk is for the frame and one for the mirror under the cars.

"r187" below is `app/vendor/three/build/`, `W` is `three.webgpu.js`, `T` is `three.tsl.js`, `C` is `three.core.js`.

## Where the time goes
Read from the profiles already on disk (`C:/consonance-scratch/lib-frame-profile/*.cpuprofile`, 05:10 today, 160 frames a place, machine shared). I ran nothing. **The ms are my inference:** each part's share of the profile times the sheet's script time.

**There whatever is drawn**
| part | hub (9.2 ms) | over the map (19.1) | code |
|---|---|---|---|
| matrix walk, the frame | 2.0 | 2.1 | W:24281 `_renderScene`, C:13071 |
| matrix walk again, the mirror | 1.8 | 1.9 | og.js:113, T:20899 |
| finding what is in view, the frame | 1.3 | 1.5 | W:22113 `project` |
| the same, the mirror (it draws 6 to 14 things) | 0.4 | 0.4 | same |
| sending data | 0.4 | 0.4 | see 5 below |
| all six screen-reflection passes | 0.1 | 0.1 | |

That is about 6.0 of the 6.4. Of the 9,046 objects 9,038 redo their matrix, and only about 4,560 are visible. With everything hidden, `render` still took 3.9 ms.

**The 8 microseconds a draw** (map less hub): encoding the draw 2.2, checking bindings 1.5, looking up the render object 1.1, `_renderObjectDirect` itself 1.0, node updates 0.5, pipeline checks 0.5, attribute checks 0.4, the rest small.

**Why each draw costs so much:** three skips an unchanged object, but not one whose material has any node in it. `needsRefresh` answers "refresh all" first (T:26944, `hasNode`). Nearly all our world materials are node materials.

## 1. The five

### 1. Stop redoing the matrices of still things
- **What:** set `scene.matrixWorldAutoUpdate = false` once the world stands. Then update only what moves (the cars, the slot turning, whatever else a check finds).
- **Who:** three's own switch (W, `_renderScene`). Babylon has the same as `freezeWorldMatrix` ([docs](https://doc.babylonjs.com/features/featuresDeepDive/scene/optimize_your_scene), method only).
- **Measured:** our profile, above. Elsewhere, one user got "about 50%" by skipping hidden objects in this walk ([forum, 2018, Ryzen 1600X, GTX 1060](https://discourse.threejs.org/t/updatematrixworld-performance/3217)).
- **Have it:** no. A few single groups only (`areas/dam/index.js:23`).
- **Gain:** about 3.8 ms at every place. **The mirror's half, 1.8 ms, is nearly free:** the frame has just done the same walk. In og.js:113, turn the switch off round the mirror's draw and back on after.
- **Look:** the same.
- **Work:** the mirror, a few lines. The whole, a day: every mover must be found.
- **First test:** the mirror's half, in pairs at the hub. **Wrong if** script falls by under 1 ms, or a car's reflection lags.
- **Trap:** `Object3D.static` does not do this. A maintainer says so ([#35703, Nov 2026](https://github.com/mrdoob/three.js/pull/35703)).

### 2. Let three skip node materials that did not change
- **What:** watch a node material's inputs and refresh only on a change.
- **Who:** an open three pull request, [#35763](https://github.com/mrdoob/three.js/pull/35763) (30 Nov 2026, not merged).
- **Measured, by its author:** 3,000 meshes, Apple laptop, Chrome: 3.1 to 1.9 ms (shared material), 5.9 to 4.2 (heavy materials). One material for each mesh: no gain. Another tester, on an M4 Pro with some objects changing: no gain, or slower.
- **Have it:** no.
- **Gain:** the work it can skip is about 3.9 ms over the map and 0.9 at the hub. I expect half to two thirds of that.
- **Look:** the same, if no change is missed. A missed one shows as a stale colour.
- **Work:** a fourth patch to our three, about a day with its test.
- **First test:** count how many draws answer "refresh all" over the map. **Wrong if** few do, or if most draws have a material of their own.
- **Goes with it:** our light uniforms sit in every object's own group (the default, T `UniformNode`; `outside/desert.js:65`, `hub/sun.js:81`). `.setGroup(renderGroup)` makes them shared, so they are checked once a pass. We never call it. Method only.

### 3. Fewer draws: merge by hand, or try three's meshlet pipeline
- **What:** `MeshletDrawingPipeline` cuts shapes into clusters. The card culls them, hidden ones too, and objects sharing a material are drawn together.
- **Who:** three, as an addon since r187 ([#35191](https://github.com/mrdoob/three.js/pull/35191)). Its own page calls it experimental.
- **Measured, by its author:** RTX 4070, 1080p, script time: Sponza 3.2 to 1.0 ms, a city 5.2 to 1.5. The card's time on Sponza rose from 0.60 to 0.73.
- **By hand:** another project merged still parts and went from 227 to 97 draws ([its pull request, Oct 2026](https://github.com/pa-research/Souls/pull/20)). It gives no time I could use.
- **Have it:** the addon is not vendored. Merging: the building only.
- **Gain:** 8 microseconds a draw. Nuclear and farms are 789 draws; bringing them to 100 saves about 5.5 ms over the map. The sheet's own rows for the two say 7.5 of script.
- **Look:** merging changes nothing. Meshlets simplify shapes to an error of 1 pixel by default, so it needs a look.
- **Limits in r187:** no see-through, two-sided, alpha-to-coverage or vertex-coloured materials; those fall back to normal drawing. r188 adds two-sided. New shaders are likely, and shaders already hold our opening.
- **Work:** merging is the plan's piece 2. The addon is an afternoon to try. It is part of three (MIT), about 238 KB of source plus its helpers.
- **First test:** nuclear's far version, addon on and off. **Wrong if** under half its 514 draws go, or the opening grows by over a second.

### 4. BundleGroup for still far areas, after 2
- **What:** record a group's draws once and replay them.
- **Who:** three; Babylon calls it [snapshot rendering](https://doc.babylonjs.com/setup/support/webGPU/webGPUOptimization/webGPUSnapshotRendering).
- **Measured, by its author:** 8,000 meshes, 23.7 to 15.9 ms ([#28347, 2024](https://github.com/mrdoob/three.js/pull/28347)).
- **Have it:** no.
- **What it skips:** finding, sorting, looking up and encoding. It also cuts the browser's checking of commands ([toji.dev](https://toji.dev/webgpu-best-practices/render-bundles.html)), so it may cut our unexplained 3 to 8 ms. That last is a guess.
- **What it does not skip in r187:** the refresh of every node material (W:24015, `_renderBundle`). So do 2 first.
- **Traps, read in r187:**
  - **Bundles are drawn last,** after see-through things (`executeBundles` is in `finishRender`, W:50093). Solid walls in a bundle would paint over glass, water and steam in front of them.
  - Nothing in a bundle is culled (W:22075), so off-screen things come back.
  - `onBeforeRender` runs only while recording.
  - A changed instance count, or a shown or hidden child, needs `needsUpdate`.
  - The camera is safe: its values are in a shared buffer.
- **Gain:** nuclear and farms together, about 3 ms over the map (their share of the skipped parts).
- **Look:** the same only if the order trap is handled.
- **Work:** two days with the order fixed. If 3 merges these areas first, little is left for this.
- **First test:** nuclear's solid far parts in one bundle. **Wrong if** under 1.5 ms comes back, or steam looks cut.

### 5. Stop sending the same data every frame
- **What:** three re-sends any attribute marked `DynamicDrawUsage` on every refresh, changed or not (W:6760). Without the mark it sends only after `needsUpdate`, which our code already sets.
- **Measured, by us:** P's recordings (`p-l403-out/b3.rec.json`). At the hub 1,071 KB goes in 50 sends a frame, in the same sizes each frame. About 720 KB matches the wild plants' lists (`hub/garden_wild.js:76,81`), which change only when the eye has moved 12 m. With all areas up, one 688 KB send matches the mirror field (`areas/solartower/field.js:65`) and four of 77 KB the solar rows (`areas/solarfarm/rows.js:57`). I matched them by size, not by name.
- **Gain:** about 0.3 ms of script at the hub, 0.5 with all areas, and some of the browser's copying (not measured). Traffic falls by about two thirds, then four fifths.
- **Have it:** no.
- **Look:** the same.
- **Work:** delete the marks: an hour with a check. Copies of 1,024 or fewer take another path that always re-sends (T `createInstanceMatrixNode`, W:26606 `update() { return true }`): about 190 KB, and it needs a patch.
- **First test:** remove the marks in `garden_wild.js` and count bytes. **Wrong if** bytes do not fall, or plants stay behind when the camera flies.

**Together, by my sums:** hub 9.2 to about 4.5 ms of script; over the map 19.1 to about 6 to 8. The parts overlap, so do not add them singly.

## Does upgrading to r188 help by itself?
**No, not our frame.** r188 came out 21 Dec 2026 ([notes](https://github.com/mrdoob/three.js/releases/tag/r188)). I compared its code with ours: `needsRefresh` and `_renderBundle` are the same, `_renderObjectDirect` differs by a space, and the always-send rule is still there. What it has:
- Shader text built about 20 % faster in script ([#35441](https://github.com/mrdoob/three.js/pull/35441), Apple M3 Max, Node). It helps the opening a little.
- A better meshlet pipeline. That is the one reason to upgrade, if test 3 goes well.

Our three patches must be carried over by hand.

## 2. Known standards that would do little here
- **One big uniform buffer.** The famous three complaint ([#30560](https://github.com/mrdoob/three.js/issues/30560)). A draft gives 7.5 to 5.5 ms of script for 5,000 *turning* cubes ([#35492](https://github.com/mrdoob/three.js/pull/35492), Apple M5). Ours stand still: only 19 small sends a frame at the hub and 67 with all areas, under 0.1 ms.
- **BatchedMesh.** One draw for each item, in a loop (W:50715 `_draw`).
- **Multi-draw indirect.** Behind a Chrome flag when announced ([Chrome 131](https://developer.chrome.com/blog/new-in-webgpu-131)). I found no later release of it.
- **Indirect draws by hand.** Chrome on Windows checks each one; keep them in one buffer ([toji.dev](https://toji.dev/webgpu-best-practices/indirect-draws), 3 ms down to 0.01).
- **Fewer effect passes.** All six reflection passes cost 0.1 to 0.2 ms of script. The mirror is the only dear one, and 1 cures most of it.
- **Texture arrays in place of bindless.** `setBindGroup` is about 2.5 % of script over the map. Useful only to let more things merge.

## 3. We already do this
- One scene pass with four outputs, not four passes: `world.js:419-421`.
- The mirror draws the cars only: `themes/og.js:106`.
- The sun's shadow is drawn only when the light moves: `hub/sun_shadow.js`.
- Copies by instancing, 27 files.
- Pipelines built off the frame: `world.js:553`.
- The camera's values are shared, and model-view is worked out on the card (T:17090).

## 4. Not found
- Any published time for freezing matrices in three on WebGPU.
- Any bundle measurement on Windows.
- A name for "whole less script less card". One engine author blames Chrome's separate card process and its clean-up of memory ([forum, Oct 2026](https://discourse.threejs.org/t/the-dawn-of-inadequacy/95624)). It is one person's reading.
- A shipped bindless feature in Chrome.

## 5. Links opened
All links above. Also: [4,000 meshes, old and new renderer](https://discourse.threejs.org/t/91904), [WebGPU optimisation lesson](https://webgpufundamentals.org/webgpu/lessons/webgpu-optimization.html) (one big buffer cut 40 % of script on an M1, every cube moving), [Chrome's large scene guide](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/large-scene-rendering), three [#27388](https://github.com/mrdoob/three.js/pull/27388), [#32916](https://github.com/mrdoob/three.js/issues/32916), [#35436](https://github.com/mrdoob/three.js/issues/35436), [#35440](https://github.com/mrdoob/three.js/pull/35440), and r187 and r188 source on GitHub.

**Least sure of:** the ms for each part. They are shares of a profile taken on a shared machine, laid on another run's times. The order is solid; each figure could be out by a fifth.
