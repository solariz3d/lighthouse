# 6. What shipped games really did, with their numbers (frame rate swarm, L, 2026-12-23)

**In short.** Games with far more in the world than ours hand their draws over in fewer, bigger lots. The still world gets its own simple system, and far places become one merged piece. With our numbers those teams would work on script and draws first, and leave pixels alone.

Marks: **[M]** measured by somebody, **[W]** method only, **[I]** my inference. I ran nothing. Numbers in brackets are the links in section 6.

## Their frames beside ours
| game | script side | card | draws |
|---|---|---|---|
| Gran Turismo 7, PS5, Grand Valley, 2025 [1] | 4.6 ms typical, 6.4 worst | 7.2 typical, 8.9 worst | not given |
| Gran Turismo 7, PS5, Eiger, 2025 [1] | 3.9, worst 5.0 | 6.6, worst 8.0 | not given |
| Rainbow Six Siege, consoles, 2016 [2] | 10 ms on the longest chain; solid things at most 4, summed over cores | 14: shapes 5, light 5, finish 4 | 10,537 before joining; 412 after, and 64 for shadows |
| GTA V, PC, one frame, 2015 [3] | not given | not given | 4,155 |
| DOOM, 2016, one frame [4] | not given | whole frame under 16 ms | 1,331 |
| **ours, over the map** | **19.1** | **4.2** | **1,565** |

All [M]. GT7's slides do not say what its script figure covers. Its values are read from the slide's text in order: typical, best, worst.

**What it says about us [I].** At 8 microseconds a draw, 3 ms of script buys about 375 draws, with nothing else running. For 6.9 ms frames we need roughly 300 draws from any view, or much cheaper draws. Over the map we have five times that.

## 1. The five, best first
Gains overlap, so they do not add up.

### 1. Give the still world its own system
- **What:** things that never move are set up once and left alone. Only moving things are worked out each frame.
- **Who:** Horizon Zero Dawn. Its general system could not cope with "a vast number of tiny objects", so they built one for still things only. It handles 500,000 to 1.5 million possible pieces from one camera [5] [W].
- **Measured:** no before and after from them. On ours: script in the drawing 22.2 to 17.5 over the map, 12.5 to 7.4 at the hub (`0_measured_still_things.md`, machine shared).
- **Have it:** no. A few groups only (`areas/dam/index.js:23`).
- **Goes at:** the 6.4 ms with no name.
- **Look:** the same. **Work:** small.
- **First test:** the switch in that file, with pixels compared. Wrong if anything that moves stands still.

### 2. One merged far version of each place
- **What:** past a set distance, a whole place is a few big meshes, one for each material.
- **Who:** Forza Horizon 5 merges near neighbours by material into "a single draw call". Farther out it rebuilds the group with one baked picture [6] [W]. Unreal does the same for open worlds [7] [W]. Spider-Man 2 uses its far city past 145 m, with two far levels for 2,057 buildings [8] [W].
- **Measured:** Assetto's Donington: draws 4,818 to 3,737, triangles **up** from 4.4 to 5.5 M, 75 to 85 frames a second [9] [M]. That is 1.6 ms for 1,081 draws, about 1.5 microseconds each. Ours cost about 8, so we should gain more for each draw removed [I].
- **Have it:** no. The plant returns no far version (`areas/nuclear/index.js:99`) and the farms an empty one (`areas/farms/index.js:113`). Single pieces do have far versions (`kit/place.js:73`).
- **Goes at:** plant and farms, 789 draws. If 60 are left, 729 x 8 microseconds is **about 5.8 ms of script** over the map [I]. The sheet's own rows for the two add up to 7.5. At the hub's camera, little.
- **Look:** the same if only joined. A baked far picture can change it, so judge it by eye.
- **Work:** middle. This same piece is what the game needs.
- **First test:** join the plant's far pieces by material. Wrong if script falls by less than 3 ms.

### 3. One lot per material, near as well as far
- **What:** all shapes wearing one material go to the card together, and the card's own list says which to draw.
- **Who:** Siege [2], Assassin's Creed Unity [10], DOOM Eternal [11].
- **Measured:** Siege, 10,537 to 412. Unity, 10 to 100 times fewer draws, with processor cost about 75 % of the game before for about 10 times the objects. Horizon's joining removed "about two thirds of the work from the render pipeline" [5]. All [M], by the makers.
- **Have it:** no. In three the nearest is `BatchedMesh`. It still issues each draw, but three handles one object.
- **Not possible in full:** they lean on one command that draws many, and DOOM on every picture being open at once. Plain WebGPU has neither, so a lot must share its pictures.
- **Goes at:** the draws left after 2, about 840 over the map. Halving their cost would save about 3 ms [I].
- **Look:** the same. **Work:** middle to large.
- **First test:** one material at the hub. Wrong if script does not fall in step with the objects removed.

### 4. The mirror draws only what it needs
- **What:** a second view gets its own short list.
- **Who:** GTA V's reflection box takes about 30 draws a side: land, sky and some buildings, no cars. Its water mirror takes 650 draws, at 240 x 120 [3] [M, counted]. Assetto's patch has a switch for each mesh to leave it out of mirrors and reflections [12] [W].
- **Measured on ours:** letting the mirror walk only the cars took script from 12.5 to 9.6 at the hub (`0_measured_still_things.md`). With item 1 as well, 6.8.
- **Have it:** half. It draws only 6 things, but walks the whole scene to find them.
- **Look:** the same. **Work:** small.
- **First test:** already run. Wrong if a mirrored thing goes missing.

### 5. Lists of what a known camera can see
- **What:** worked out beforehand: from here, these pieces show.
- **Who:** Gran Turismo 7 ships this. It renders the course in six directions from over 100,000 points on the road, then merges them into zones [1].
- **Measured:** nobody gives with and without. Their newer version against the shipped lists: typical script 4.55 to 4.26 ms, worst 6.38 to 5.85, on Grand Valley. One lookup takes 33 microseconds.
- **Against it:** Horizon gave this up on purpose. Artists had to wait for the baking, and its world was too large [5]. GT's camera must stay near the road, so it fits our 63 shots and the game's road, but not free flight.
- **Have it:** no. It is piece 5 of the plan.
- **Gain:** unknown. **Look:** the same if the lists are generous; GT asks for 99.9 % of visible things kept.
- **Work:** middle, and only after 2, as merging changes the pieces.
- **First test:** on ten shots, count the pieces drawn that own no pixel. Wrong if under a quarter.

## 2. What those teams would do first with our numbers [I]
1. Items 1 and 4: days, not weeks, and the look is untouched.
2. Item 2 for the plant, then the farms, then the cliffs and dam.
3. Measure again. Then choose between 3 and 5.
4. Set a budget and hold it: script 3 ms and 300 draws from any view at 144 Hz.
5. Spend the idle card on looks. Triangles are cheap here.

**What they gave up:** Siege, full-resolution pixels. Horizon, baked visibility, and more than two far levels for each piece. GT7, a free camera. Donington, separate far distances for each object.

## 3. Assetto Corsa: one packed world for both
| rule | source |
|---|---|
| Join by material, then split into sensible sizes. Every material on a mesh is one more draw. | [9], modders |
| Keep a mesh under 65,535 points. Spider-Man 2's far buildings have the same cap. | [9], [8] |
| Hit ground is separate from seen ground, in pieces of about 400 m or 4,000 to 5,000 triangles. | [9] |
| Near and far distances can be set in the patch's config (`LOD_IN`, `LOD_OUT`), with no new export. | [12] |
| Far things can be left out of mirrors and reflections, mesh by mesh. | [12] |
| Trees go in the patch's own list, not in the track. It copies them on the card, and its author says "hundreds of thousands" is fine. He suggests 10,000, 6,000 and 3,000 triangles for the three versions, one mesh each. | [13] |
| Turn off lamp light on trees if none stand near the road: "improve performance a lot". | [14] |
| Posts and buildings are hit as simple capsules and boxes. | [15] |
| Avoid the see-through flag and two-sided surfaces where possible. | [12] |
| Players may switch on the patch's own mesh joining, which breaks some tracks. Test with it on. A track can name meshes to leave alone. | [16], [14] |

So the pack should hold: far places joined by material, meshes under the cap, plants as a **list of places** (instancing in the hub, the patch's list in the game), and hit shapes apart. None of the patch's pages gives a frame time.

## 4. Known standards that would do little here
- **Checkerboard or upscaled pixels:** Siege won 8 to 10 ms [2], but its card was the limit. Ours is idle.
- **Skipping hidden triangles on the card:** Unity gained under 10 % of its shape drawing [10].
- **Nanite-style detail:** saves triangles, and ours cost little.
- **Bundles as they stand:** three's author measured 23.7 to 15.9 ms for 8,000 meshes [17]. But three refreshes any material with a node in full (`three.tsl.js:26946`) before it asks about bundles (`:26990`), so ours would gain less.
- **More processor threads for drawing:** consoles lean on it. three draws from one.

## 5. We already do this, and what was not found
**Already:** the sun's shadows are kept and not redrawn each frame, as Siege does (`kit/shadow.js`, `hub/sun_shadow.js`). Copies by tile (`kit/place.js:73`). Pipelines built ahead (`world.js`, `compileAsync`).

**Not found:**
- Draw counts or budgets for any Forza Horizon, Horizon Forbidden West, or Death Stranding's world.
- Anything on Trackmania's renderer.
- Flight Simulator from its makers: only players' posts.
- Counts for Unreal's city. Its page says "billions of polygons" and gives no draws.
- A browser world of our size with a published frame budget. The best was a three.js WebGPU game: about 1,100 animated enemies, one draw for each kind, about 130 frames a second at 3440x1440 [18] [M, its author, card not named].
- What the patch's "optimize meshes" does inside.

**Would not load:** Epic's Fortnite post, the news page on GT7's system (I read the slides instead), and two forum pages.

## 6. Links opened
1. https://cdn.polyphony.co.jp/CEDEC2025_NeuralPVS.pdf (Japanese, text only; its graphs not seen)
2. https://archive.org/download/GDC2016Mansouri/GDC2016-Mansouri.pdf
3. https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study/
4. https://www.adriancourreges.com/blog/2016/09/09/doom-2016-graphics-study/
5. https://www.guerrilla-games.com/media/News/Files/GCAP2017_DecimaVisibility.pdf
6. https://simplygon.com/posts/324fd07d-4706-4599-8e49-0521d739afe2
7. https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-hierarchical-level-of-detail-in-unreal-engine
8. https://www.gcores.com/articles/183848 (a Chinese write-up of the makers' talk, read through a translation)
9. https://www.assettocorsamods.net/threads/maximize-performance-merge-all-track-objects.777
10. https://advances.realtimerendering.com/s2015/aaltonenhaar_siggraph2015_combined_final_footer_220dpi.pdf
11. https://simoncoenen.com/blog/programming/graphics/DoomEternalStudy
12. https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/General-%E2%80%93-Shader-replacements
13. https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/Tracks-%E2%80%93-Trees
14. https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/Tracks-%E2%80%93-General-options
15. https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/Tracks-%E2%80%93-Geometric-colliders
16. https://arcmite.github.io/arc-website/guides/other/fps-guide.html (a player community's guide)
17. https://github.com/mrdoob/three.js/pull/28347
18. https://discourse.threejs.org/t/cinderwake-a-survivors-style-arpg-in-the-browser-three-js-webgpu-tsl/96133

Also opened: Epic's city sample page and its Fortnite page on draw calls. The patch's wiki (12 to 15) was read from a copy of its files.
