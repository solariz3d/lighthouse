# Making a big outdoor world run fast, in the hub and in Assetto Corsa: what others do, with sources (librarian, L, 2026-12-23)

For his 01:41: "optimize the render to be super fast load and high frames, especially preparing it to already run good for the assetto corsa export". Pages read whole by three helpers unless marked; the three.js lines I read myself in our own copy (r187).

## Measured by somebody
| what | figure | who, setup |
|---|---|---|
| Fewer meshes beat fewer triangles | draws 4,818 to 3,737, triangles 4.4 M to 5.5 M, fps 75 to 85 | BrunUK, his Donington track in Assetto, 2560x1440, 23 AI cars, 2016, https://www.assettocorsamods.net/threads/maximize-performance-merge-all-track-objects.777 |
| Trees and rocks a car can hit halve the frame rate | 50-60 to 25-35 fps | QuadCoreMax, Boujma, an old card, 2015, same forum |
| Our own case | 965 meshes 400-500 fps; 15,271 meshes 70-150 | his machine, `loop/plan_t180_export_drawcalls_2026-10-06.md` |
| three's new renderer costs more per object than its old one | 4,000 meshes: 9.7 ms of script a frame against 4.5; first frame 167 ms against 32 | one user's test, r183, RTX 4090 laptop, no maintainer answer, https://discourse.threejs.org/t/91904 |
| Many small indirect buffers are slow in Chrome on Windows | 3 ms of a 6 ms pass, gone when put in one buffer | https://toji.dev/webgpu-best-practices/indirect-draws |

## What the big games do (no gains published, only the method)
- **Horizon Zero Dawn:** still things are cut into tiles, then clusters. Each has a near and a far version; the far one is "Collapsed geometry created by tools from building blocks". What is hidden is found on the graphics card, from the last frame's depth. https://www.slideshare.net/guerrillagames/decima-engine-visibility-in-horizon-zero-dawn
- **Forza Horizon 5:** meshes of one kind that stand together are merged; past a middle distance the group is made again as one model with one baked picture. https://simplygon.com/posts/324fd07d-4706-4599-8e49-0521d739afe2 or the f2a10dde post beside it (the helper read both and did not say which).
- **Forza Horizon 6:** far city groups as one model, trees as pictures seen from many sides. Same source.
- **Speed hides the change of versions:** "when a car speeds by, we can be more aggressive with how we switch LOD level." https://developer.microsoft.com/games/articles/2025/12/level-of-detail-vehicle-models-simplygon/

## Assetto Corsa, from modders (none of it official)
- A mesh holds at most 65,536 points. A big one is worked through whole even when a corner of it shows. Merging too much also takes away its own far version.
- For the ground a car can hit: pieces of about 400 m or 4-5 thousand triangles did best on Targa Florio. What is seen and what is hit should be separate meshes, the hit one simple.
- The ground a car can hit works to about 16 x 16 km (admin, 2014). Ours is 12.
- LOD IN and LOD OUT on tracks: an example of 0-150 near, 150-400 far. From where the distance is measured: not stated anywhere read.

## Our own copy of three.js, r187 (read in `app/vendor/three/build/three.webgpu.js`)
- **BatchedMesh** still makes one draw for every item, in a loop (:50820). It saves changes of state, not draws. It is no cure by itself. **Corrected the same day:** the draws stay, but three's own work is done once for each object, and a batch is one object. That is most of our cost (`loop/framerate_swarm_2026-12-23/8_critic_sources.md`, F2).
- **BundleGroup** records a still group once and replays it (:22206, :52267). It saves script time only. Inferred, to be tried: what was out of view when it was recorded may stay out. **Corrected the same day:** the reverse. Nothing inside a bundle is ever skipped (`:22077`), and it is drawn last.
- The hub uses neither, nor packed geometry, nor hiding by depth. It has: copies by instancing, near and far areas, pipelines built off the frame, most textures already in the card's own format.

## Drawing only what a known camera can see (read by a helper, whole page)
- **Unreal's precomputed visibility:** "Actor visibility is stored from each cells position", worked out when the level is built. It trades "rendering thread time" for "increasing runtime memory and lighting build time". Meant for "small to medium-sized worlds and typically for Mobile". Does not cover things that move. "Projects with flying modes won't get much benefit." https://dev.epicgames.com/documentation/en-us/unreal-engine/precomputed-visibility-volumes-in-unreal-engine

## Not found
A frame budget for Assetto; how anyone picks the distance where versions change; any measured gain from bundles, far pictures or packed geometry; the CSP Trees page would not load for this helper (an earlier one read it: `csp_far_scenery_and_trees_2026-12-23.md`).
