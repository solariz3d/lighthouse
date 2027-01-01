# Why far canyons' shadows come and go in Assetto, and what can cure it

Researched 2027-01-01 by a helper of the librarian's (his, 11:12: "the shadow comes and goes when you drive"). READ = opened; INFERRED = judgment. **Nothing here is proven in the game yet:** the test is `Z:/consonance/lib-tour-0101/shade_visit.json`. The patch is build 4302, 0.3.1; the public shaders may differ from it.

- **Suspect 1, the far ring.** The patch's fourth shadow ring (1,500 m, 1,000 to 2,000 allowed, `smart_shadows.ini`) fades at its edge to baked light (READ, acc-shaders `ext_shadows/_include_ps.fx`, `base/_include_ps.fx`: `saturate(min(VAO, SSAO) * 3 - 1)`). Our far rock's baked light is held at 0.68 or more, "full sun" (READ, `src/export/look/light.js:7-8, 14, 24`). So shaded rock turns lit past the edge, and the edge goes with the camera.
- **Suspect 2, our own.** `carry.lua:12` shows land at 3 times its written distances, while its baked light was chosen for the unstretched ones (READ, `carry.lua:12, 91`, `worldland.js:91`). Nearer copies could go dark past the ring and light up where the copy changes (INFERRED).
- **A track may set** per material `CAST_SHADOWS`, `DISTANT_SHADOWS`, `LOD_IN/OUT` (READ, docs.acstuff.club/configs/shader-replacements) and, by script, `setShadows`, `setMaterialTexture`, canvases with shaders, drawing in `shadow.root` (READ, `ac_track_script/lib.lua`). The ring's distance: no documented way from a track.

## Cures (costs INFERRED, none measured)
1. Baked light chosen by the stretched distance: no frame cost, a new write of the map; cures suspect 2 only.
2. A sun mask by script: rock's shade from a height map and the sun's angle into a canvas, a few rows a frame, laid over far land and fading in before the ring ends. Follows the clock. The real cure of suspect 1, and the most work.
3. The mask everywhere past 200 m and land out of the far ring: may win frame time, loses crisp shade in the middle distance. After 2.
4. Shade painted into far rock: right for one hour only, already turned down in `light.js`.
5. The ring at 2,000 m: only moves the edge. `getApproximateSceneShadow` reads the same ring, so it knows nothing past it.

**Suspect 1 is wrong if** the change stays put with the ring at 2,000 m, or still comes with the ring off; it is suspect 2 if it falls where copies change or goes with `LAND = 1`; something else if it comes by turning alone or with the camera still.
