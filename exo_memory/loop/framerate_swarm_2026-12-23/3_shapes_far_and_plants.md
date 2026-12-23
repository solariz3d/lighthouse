# 3. Shapes far off, plants and land (frame rate swarm, 2026-12-23)

**In short.** Over the map we wait on script, and script follows draws. So the far answer is fewer draws, not fewer triangles. Triangles are nearly free here: the plant's 514 draws hold 0.25 M triangles and cost the card 0.04 ms.

Marks: **[M]** measured by somebody, **[W]** method only, **[I]** my inference, **[C]** counted by me tonight from our own files with small node scripts (no browser; scripts not kept).

## 1. The five, best first

### 1. One merged far version of each place, joined by material
- **What:** past a set distance a whole place is a few big meshes, one for each material, with every copy already standing in its spot.
- **Who:** Forza Horizon 5 merges meshes that share a material into one draw past a middle distance ("ClusterLOD"). Farther out it re-meshes the group with one baked picture ("UberLOD") [W] [1]. Unreal offers the same two steps, "Merged" and "Simplified" [W] [2].
- **Gain measured:** South of Midnight: one building went from 407 objects and 300,000 triangles to one object and 10,000. No ms given [M] [3]. Assassin's Creed Unity cut draws by 10 to 100 times; its slide gives processor cost at about 75 % of the game before, with about 10 times the objects [M] [4]. The card chose the pieces there; nothing was baked.
- **Have it?** No. Each piece has its own far version, but each stays separate, in 240 m tiles, one draw a material (`kit/place.js:73-82`, `areas/nuclear/index.js:36`). The switch for whole places exists (`areas/index.js`, `far`/`near`/`swap`). The plant returns neither (`nuclear/index.js:99`). The farms return an empty `far` (`farms/index.js:113`).
- **Why it fits the plant [C]:** in far versions the whole plant is about 594 draws but only 25 surface names. The worst: fence 52, palms 45, fan towers 42, pickups 42.
- **Our gain [I]:**

| | draws now | after (guess) | script saved | whole frame saved |
|---|---|---|---|---|
| plant | 514 | about 40 | 3.8 to 5.0 ms | about 6 |
| farms | 275 | about 20 | 1.9 to 2.0 ms | about 3 |

  From the sheet's own rows (5.42 and 2.05 ms of script), and from the brief's 8 microseconds a draw. Together about 6 to 7 of 19.1 ms script. The sheet's error over the map is 1.4 ms. At the hub's camera it saves little (35 draws there). Cliffs (151) and dam (133) come next, unproven.
- **The look:** should be the same picture. Far surfaces already use no scan pictures (`kit/surface.js:95`). Two things are read per copy and must be baked into the points: its tone (`:110`) and its own height (`:92`).
- **Do not start with the baked picture.** From 40 draws to 1 saves only about 0.3 ms more, and it must then answer for moving sun, night lamps and glass. Keep it for the game export. The plan's piece 2 says otherwise.
- **Work:** middling. About 7 MB of points packed, 17 unpacked [I, rough]. No dependency. Water, steam and glows stay as they are. The sun's shadow picture must still be taken from the near pieces.
- **First test:** the plant only, shown past 1,300 m (the plan's own `swap`; by its layout every piece is already far by about 1,070 m [C]). Same camera, before and after. **Wrong for us if** script falls by under 3 ms, or any pixel differs beyond edge noise.

### 2. A cheaper skin for far land
- **What:** land beyond some distance is drawn from a simpler shader or a ready-made picture.
- **Who:** Unity's terrain uses "a lower resolution composite image" past its Base Map distance [W] [5]. Far Cry 4 cached its blended ground (its talk would not open).
- **Gain measured:** one developer's cached ground against Unity's standard one: 2.3 ms against 4.2. No card, size or year stated, so weak [M] [6].
- **Have it?** No. One shader does all distances (`outside/landskin.js:47-101`). I count about 40 picture reads a dot [C, by eye]. Many are faded to nothing far off but still paid for: fine sand is gone at 75 m (`:48`), cracks at 160 (`:60`), small rock at 130 (`:72`).
- **Our gain [I]:** the land costs the card 1.2 ms at the hub and 1.9 over the map. Its triangles can explain only about 0.05 of that (see 4), so it is the dots. A skin for tiles wholly past 700 m, with the dead reads left out, might save 0.3 to 0.6 ms of card. **It does nothing for a frame that waits on script.** It gives room on bigger windows.
- **The look:** the same, if only terms already at zero are dropped.
- **Work:** small. It adds one shader; build it late.
- **First test:** the two skins on the same far tiles. **Wrong if** the card saves under 0.2 ms, or a line shows where they meet.

### 3. Far plants sized to what a pixel can show
- **What:** thin the set with distance, widen what is left, and give tiny things tiny shapes.
- **Who:** Horizon Zero Dawn turns features off by distance and drops wind on far trees (from a garbled transcript) [W] [7]. Unreal's "Preserve Area" widens the remaining leaves so crowns do not thin out [W] [8]. Fortnite's far trees are octahedral pictures: 8 triangles, 144 views [W] [9].
- **Gain measured:** none found for a frame like ours. Against chasing triangles: a benchmark drew 605 M plant triangles at 20 fps on a desktop RTX 5070 Ti, 2026 [M] [10]. That is about 0.08 ms for a million [I].
- **Have it?** Half. Near and far shapes with a dithered fade at 175 m (`hub/garden_wild.js:19-29`). Past that there is one far shape out to 2,200 m, in 16 tiles a shape.
- **What I counted [C],** eye at the hub, 50 degree lens, 900 lines, without the fallen rock: about 86 % of the far set's 1.16 M triangles belong to things under 4 pixels tall. Boulders are the oddest: 180 triangles each, and 1,926 of 2,374 stand under 2 pixels.
- **Our gain [I]:** the plants cost 0.46 to 0.77 ms of card and 0.75 to 0.9 of script. A 20-triangle stone and a thinner far ring: perhaps 0.1 to 0.3 of card. Joining the four Joshua tree shapes and the outer ring's kinds, from 72 draws to about 40: about 0.25 of script.
- **The look:** can get better. The risk is a plain that looks balder: match the covered area.
- **Octahedral pictures:** not for these. They suit big trees seen in hundreds; ours are bushes of 12 to 40 triangles. The three.js library is MIT, "wip", no word of WebGPU [11].
- **First test:** the stone alone. **Wrong if** the card does not move by 0.1 ms; then leave the counts alone and take only the draws.

### 4. The land's triangles in a better order, its points packed
- **What:** order triangles so the card reuses points it has just worked out, and store points small.
- **Who:** meshoptimizer (MIT, has a JavaScript build) does both [W] [12].
- **Gain measured:** on a grid, the best order on NVIDIA was strips about 4 quads wide, at 1.53 points worked per point, near a 16-point memory. The author measured counts, not time, 2017 [M] [13].
- **Have it?** No. The land goes row by row, 128 wide (`outside/land.js`, `indexFor`). By that 16-point model we work 1.01 points a triangle; strips 6 wide give 0.59, **41 % fewer** [C]. Each point is 20 bytes (`landdraw.js:42`): 241 tiles, 82.7 MB, which matches the sheet's 83. Heights come from 16-bit numbers anyway, so 8 bytes loses nothing: about 33 MB [C].
- **Our gain [I]:** under 0.1 ms. Worth it for 50 MB of memory and quicker opening, not for frames.
- **WebGPU and r187:** fine. Three pads 16-bit triples to four by itself (`three.webgpu.js:46320`).
- **The look:** identical. **Work:** the order is a few lines in one function; packing touches the land's shader.
- **First test:** the order alone, picture compared. **Wrong if** the card's time rises.

### 5. Switch by size on screen, and fade
- **What:** choose the version by how tall a thing stands on screen, not by metres, and dissolve between the two.
- **Who:** Unity switches by "percentage of the screen height" and offers a cross-fade [W] [14]. Microsoft's racing advice: switch sooner on what speeds past [W] [15].
- **Gain measured:** none found. A fade draws both versions meanwhile [16].
- **Have it?** No for places: fixed metres and a hard pop (`kit/place.js:65-68`). Three's LOD divides by the camera's zoom but never reads the lens angle, and idle shots change that angle (`idlecam.js:65`). An 85 mm shot shows a thing about 3.5 times larger than a 24 mm one, from the same version [C].
- **Our gain [I]:** little time by itself. It fixes coarse shapes in long-lens shots and lets wide shots switch sooner.
- **r187:** newer three docs list `lodTransition`, a ready cross-fade [17]. It is not in our copy (searched). Our plants already do it by hand.
- **Work:** small. **First test:** scale the distance by the lens in one 85 mm shot. **Wrong if** draws rise by over 10 % in the wide shots.

**Which method fits which:** plant and farms, 1. Land, 2 then 4. Desert plants, 3. All places, 5.

## 2. Known standards that would do little here
- **Fewer land triangles by error:** at one pixel of error a right-triangle mesh saves 31 % over our tiles, at half a pixel 8 % [C]. Our three steps are already decent.
- **Clipmaps, quadtree on the card:** the land is only 44 to 85 draws.
- **Streamed virtual texturing:** a big system; number 2 comes first.
- **Nanite-style clusters:** in one leafy Unreal 5.7 test (RTX 4060, 2026, a submission) ordinary LODs held a capped 60 fps, Nanite 43.8, with 81 % fewer draws [M] [18].
- **Cluster culling on the card:** Assassin's Creed Unity cut 20 to 40 % of triangles and gained under 10 % of geometry time [M] [4].
- **Small-triangle care:** real below about 8x8 pixels, 10 to 20 times slower on 2014 cards [M] [19]. Our card is not the wait.
- **Overdraw order inside a mesh:** the plant's whole card cost is 0.04 ms.
- **meshopt file compression:** shapes are 45 MB and ready in 23 to 103 ms.

## 3. We already do this
- Near and far shapes for each piece: `kit/place.js:65`.
- Copies by instancing, in tiles that are skipped off screen: `kit/place.js:73`, `outside/desert.js:166`.
- Land in tiles of four point spacings, three index lists on shared points, skirts on the edges: `outside/landdraw.js:37-53`.
- Dithered fade by coverage, near plants gathered round the eye: `hub/garden_wild.js:29`, `:97`.
- Slack at each switch so it does not flicker: `kit/place.js:67`.
- Farm crops close to, one draw a shape: `areas/farms/near.js:15`.

## 4. Not found
- Before-and-after ms for a merged far place, from anyone. Unity's 2018 post claims a large one, but would not open, so it is not used.
- Switch distances from any shipped racing game or open world. Forza's pages give none.
- Ms for the grass in Ghost of Tsushima from its makers; only second-hand.
- Ms for packed points on a desktop card.
- Not counted: the farms' draws, piece by piece.

## 5. Links opened
1. https://simplygon.com/posts/324fd07d-4706-4599-8e49-0521d739afe2 (2022); Forza Horizon 6, no figures: https://simplygon.com/posts/f2a10dde-4ca7-44e1-9ee3-eaa8286f4d4e (2026)
2. https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-hierarchical-level-of-detail-in-unreal-engine
3. https://simplygon.com/posts/91543032-aaa3-44a1-97c7-02d25c3f8d20 (Compulsion Games, 2026)
4. https://advances.realtimerendering.com/s2015/aaltonenhaar_siggraph2015_combined_final_footer_220dpi.pdf (Ubisoft, RedLynx, 2015; results slides read)
5. https://docs.unity.com/en-us/engine/current/manual/creating-environments/script-terrain/terrain-other-settings
6. https://github.com/ACskyline/PVTUT
7. https://www.cnblogs.com/cainiao001/p/10635721.html (a listener's transcript of Guerrilla's 2018 talk)
8. https://dev.epicgames.com/documentation/en-us/unreal-engine/working-with-naniteenabled-content
9. https://dev.epicgames.com/documentation/unreal-engine/impostor-baker-plugin-in-unreal-engine
10. https://discourse.threejs.org/t/three-js-plant-instancing-benchmark-240-desktop-samples-csv-json-and-a-standalone-harness/95719.md (1280x720)
11. https://github.com/agargaro/octahedral-impostor
12. https://cdn.jsdelivr.net/gh/zeux/meshoptimizer@master/README.md
13. https://zeux.io/2017/07/31/optimal-grid-rendering-is-not-optimal/
14. https://docs.unity.com/en-us/engine/current/manual/analysis/graphics-performance-profiling/lod/lod-group/class-lodgroup
15. https://developer.microsoft.com/en-us/games/articles/2025/12/level-of-detail-vehicle-models-simplygon/
16. https://discourse.threejs.org/t/a-forest-of-octahedral-impostors/85735.md
17. https://threejs.org/docs/pages/TSL.html
18. https://submission-hk.aconf.org/hk/2026/04/paper_1190752_fkp2ghbgeceautor_v1.pdf
19. https://www.g-truc.net/post-0662.html

Most pages were read through a fetch tool that returns extracts, not the raw page; 4 and 18 I read as text. Would not open: Unity's AutoLOD post, humus.name, one alpha-to-coverage article, the Far Cry talks (members only).
