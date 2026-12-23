# Putting the 12 km desert into Assetto Corsa: ground material, limits, copies, distance, water and lamps, and a first test (web research, 2026-12-23)

Marks: **READ [key]** = page or file opened, key listed at the end. **READ~** = opened through a page reader that quoted it, not seen whole. **SUMMARY** = search result only. **OWN** = my reasoning or sum. "Patch" = Custom Shaders Patch.
Nothing was run in the game. The shader code read is the patch's own rewrite of the game's shaders; that the plain game behaves the same is inferred, backed by one forum post [F-proj].
Builds on `csp_far_scenery_and_trees_2026-12-23.md` and `fast_worlds_hub_and_game_2026-12-23.md`; not repeated here.

## The core
1. The three-scan ground fits the game's four-layer ground shader. The recipe is below. (OWN, from the code)
2. **That shader lays its detail pictures straight down from above. On canyon walls and butte sides they smear.** Walls need another material. This is the hardest limit found.
3. Ordinary copies are not shared: every separate rock is one more draw. Merge them by area, or use the patch's tree system.
4. Size is not the problem with the patch on: it draws to 20 km and corrects shaking far from the centre. Without it, neither is promised.

## 1. Ground material
**What the shader does** (READ [S-fresnel], [S-plain])
- `colour = txDiffuse x (R x mask.r + G x mask.g + B x mask.b + A x mask.a) x magicMult`
- `txDiffuse` and `txMask` use the mesh's own UV. The four detail pictures use world X and Z times `multR/G/B/A`. So mult = 1 / metres per repeat: 0.25 repeats every 4 m. (last step OWN)
- `ksMultilayer`: no normal map. `ksMultilayer_fresnel_nm`: one normal map (`txDetailNM`) for all layers, on the mesh UV times `detailNMMult`, plus a glancing shine from `fresnelC`, `fresnelEXP`, `fresnelMaxLevel`, `tarmacSpecularMultiplier`. `ksSpecular` is not used in it.
- The shine is scaled by the combined alpha of diffuse and details, so sand needs dark alpha. (first half READ [S-fresnel], second OWN)
- There is no distance switch in the code. Far away the details blur to their average and only `txDiffuse` is left. (OWN from the code; modders say the same, READ~ [F-road])
- The mask is not made to add up to 1. If it adds to more, the ground is too bright; if less, too dark. (OWN from the code; the patch's newer material has a `NormalizeMask` switch for this, READ [C-pbr])

**What the patch adds**
| shader or switch | gives | since |
|---|---|---|
| `ksAlphaRef = -193` | hides repeating on ksMultilayer and _fresnel_nm (READ [W-misc]) | "very first builds" |
| `ksMultilayer_fresnel_nm4` | a normal map for each layer, tiling fix for each; "Good for landscapes" (READ [S-nm4]) | 0.1.37 [L] |
| `ksMultilayer_objsp_nm4` | the same four layers and normals, but details follow the **mesh UV**, with separate U and V scale (READ [S-objsp]) | 0.1.67, fixed 0.1.69 [L] |
| `[Material_PBR_Multilayer]` | albedo, normal, metal and roughness per layer; still from above (READ [C-pbr], [S-pbr]) | by 0.1.79 [L]; "pixelated at 10+ km" until 0.3.0 [L] |
- The tiling fix costs an extra read per picture: "do not use it for textures which are too high res". (READ [S-nm4])

**How others do it**
- One modder's terrain: 4K satellite photo as diffuse, 1024 mask, 1024 details, 512 normal. (READ~ [F-tiling]) An example, not a standard.
- LA Canyons keeps ground (`terrain_01`) and boulders (`bo_boulder`) as separate materials. (READ [C-canyons]) I did not see which shaders they use.
- "it is not good for objects with more vertical surfaces" (one modder on the from-above projection, READ~ [F-proj]).

**Recipe for our three scans** (all OWN)
1. R = scan 1, G = scan 2, B = scan 3, A = spare, with alpha of the mask black.
2. Bake the hub shader's blend weights into the mask, made to add to 1. I did not have `landskin.js` to hand: whether it uses slope, height or noise finer than the mask can hold must be checked first.
3. Divide each scan by its own average colour, scale to mid grey, set `magicMult` near 2. Bake the hub's final far colour into `txDiffuse`. Then near and far agree by construction.
4. One mask and diffuse for each 3 x 3 km block: 16 blocks, 16 materials. At 2048 px that is 1.5 m a pixel and about 170 MB in BC7 with mips. One pair for each of the 241 tiles would mean 241 materials, far past the guide in section 2.
5. Slopes: the smear is 1 / cos(slope): 2x at 60 degrees, 5.8x at 80. Cut the land mesh at about 50 degrees: flat part from above, steep part its own mesh.
6. Steep part: `objsp_nm4` with walls unwrapped at an even scale, or a plain rock material (`ksPerPixelMultiMap_NMDetail`) with a UV that repeats. Hide the join with rubble or a shared colour in the diffuse.
7. Write a stock shader name in the KN5 and swap to nm4 or objsp in the track's config. The config can set shader, numbers and textures. (that it can: READ [W-shader])

## 2. Limits and costs
| thing | figure | mark |
|---|---|---|
| Points in a mesh | "roughly 65 thousand"; the author aimed at 40 thousand | READ~ [T-stuttgart] |
| Our own limit | 32,768; a bigger mesh was left undrawn | our file, `map_world_in_builder` |
| Draws | one for each mesh in view: 1,000 cubes added exactly 1,000 | READ~ [F-merge] |
| Materials on one mesh | each adds a draw | READ~ [F-merge] |
| Materials in a track | "around 50-60 as a guideline from the devs", second hand | READ~ [F-perf] |
| Textures | few big sheets, not many small ones | READ~ [F-perf] |
| One track file | trouble near 700 MB with the Blender exporter | SUMMARY |
| Shadows, plain game | three rings, to 250 m | READ [C-shadows] |
| Shadows, patch | 200 m automatic, plus a fourth ring to 1,500 m | READ [C-shadows] |
| Shadow map size | "NEVER" above 2048; "the biggest frame killer" | READ~ [G-fps], no measurement given |
- **No official Kunos budget was found**, for the second time in our research.
- **Near and far versions, a real desert example:** the patch's config for Black Cat County sets rocks high to 250 m, middle 245-400, low 395-2000. They overlap by 5 m. (READ [C-blackcat])
- The player can scale all track distances from 0.2 to 3.2. (READ [C-graphics]) So test at 1, and look once at 0.5.
- **Shadows on land:** `CAST_SHADOWS = TERRAIN` casts only when the sun is low, "to speed it up". (READ [W-shader]) Far props should cast none. (OWN)
- **Changing materials by mesh name** gives each mesh its own material and more draws; name materials instead. (READ [W-shader])
- **Hiding by chunks:** the patch drops far pieces from the scene; basic by default from 0.1.56 but only working from 0.1.62, advanced by default in 0.3.0. (READ [L])
- **Hiding behind rock:** a track can give the patch simple blockers: boxes from 0.1.72, a low-detail mesh from 0.1.80-preview108. (READ [L]) `ks_highlands.ini` holds a working box example, `[TRACK_OCCLUDER_BOX_0]`. (READ [C-highlands]) A canyon and three buttes suit this well. (OWN) The player's "advanced culling" must be on; its default is not clear to me.
- **Loading land as you drive:** `[KN5_STREAMING_...]`, 0.3.0, marked experimental, and it breaks lamps made from meshes. (READ [L]) Not for the first version. (OWN)

**What 360 fps means** (OWN, rough)
- 2.78 ms a frame. Our two measured tracks (965 meshes at 400-500 fps, 15,271 at 70-150) give 0.3 to 0.9 thousandths of a ms for each mesh.
- What is left above the light track is 0.3 to 0.8 ms: somewhere between 300 and 2,700 more meshes. Plan for the low end: **the world adds at most 300 draws in view**, shadows counted apart.
- Weak: total meshes, not meshes in view; two different tracks; no cars, mirrors or pixel cost.

## 3. Copies
- I found no sharing of ordinary repeated track meshes in the wiki, the settings or the change logs. The cube test says one draw each. (absence: OWN; test: READ~ [F-merge])
- "Deduplicate meshes" saves memory, for "multiple cars of same type". (READ [C-general]) "Merge meshes" exists but is commented out and 0. (READ [C-general])
- The one real sharing for tracks is `[TREES]`: "heavy use of instancing", 0.1.79. (READ [W-trees], [L])
- **Way for our rocks and props** (OWN):
  1. Merge by 150-200 m cell and by material, one shared sheet for all rocks. Three versions with the Black Cat distances as a start.
  2. Keep cells small enough to go out of view, and under 32,768 points.
  3. Rocks a car can hit: a separate, simple, unseen mesh, near the road only.
  4. Small far stones: leave them out past 250 m; let the ground picture carry them.
  5. Worth one try: small rocks as "trees". A list line takes place, angle and size (READ [W-trees]); tilt to the ground came in 0.1.80-preview218 (READ [L]). Leaf lighting may look wrong on stone, and I found nothing saying a car can hit them.

## 4. Far from the centre, far away, and flicker
- **Shaking is real in the plain game.** A 2018 fix says it can not be fully cured there: some of it is in the game's closed code, "plus physics itself starts to wobble". No distance is given. (READ~ [F-wobble])
- **The patch answers both halves:** origin shift for the picture (0.1.74, on in the settings file; starts sooner from 0.2.4) and a double precision physics engine (0.1.74, on by default from 0.1.76). (READ [L], [C-graphics])
- Step size of the game's numbers at 6 km: 0.5 mm; at the 8.5 km corner: 1 mm. (OWN) Small for land, enough to feel in a tyre. Keep the road near the centre where there is a choice.
- **View distance with the patch:** near plane 0.1 m, far plane 20,000 m; in VR 15,000 m. (READ [C-graphics]) Our longest line, corner to corner, is 17 km. So `DistantGeometry` is not needed on a flat screen: its squeeze starts at 80% of the far plane, 16 km. (start: READ [S-vs]; rest OWN)
- LA Canyons has that section commented out for its land. (READ [C-canyons])
- **Plain game's far plane:** not found.
- **Flicker between close surfaces:** if depth is the usual 24 bit with near 0.1 m, the smallest gap it can tell is about 0.15 m at 500 m, 0.6 m at 1 km, 20 m at 6 km. (OWN; the depth format is not checked) So no far layer may lie on another. Cut the land out under the lake and the far road, or drop the lower one. Never show near and far land together beyond a narrow band.
- Low, big meshes get wrong haze, since it is worked out at the points; `ksPerPixel_ppfog` does it per pixel. (READ [W-misc])

## 5. Water, lamps, glow, plants
| thing | section | patch since | without the patch (OWN unless marked) |
|---|---|---|---|
| Lake | `[Material_Water]`, `Type = LAKE` [W-water] | 0.1.25-preview112; soft edge and caustics 0.1.78 [L] | the stock material in the KN5: make it a plain reflecting one |
| Lamps that light the ground | `[LIGHT_...]`, `[LIGHT_SERIES_...]` [W-lights] | already there in 0.1.23 [L] | no light on the ground |
| Lamp heads far off | `[Material_DistantEmissive]`, dot to 2,000 m [W-distant] | 0.1.25-preview139 [L] | the bright mesh only |
| Glow lighting things near it | `[EXTRA_FX_EMISSIVE_...]`, needs Extra FX on [W-emissive] | 0.1.79 | nothing |
| Night sky glow | `[LIGHT_POLLUTION]`, one for each track [W-misc] | by 0.1.25 [L] | nothing |
| Bushes, cacti | `[TREES]` [W-trees] | 0.1.79 | **missing altogether** |
| Dry grass | `[GRASS_FX]` with the four `MASK_` values opened up [W-grass] | 0.1.25-preview245 [L] | nothing |
- **Lamps:** the count is not the cost, "how many pixels on a screen are affected by how many lights" is. Keep range short, avoid wide and long together, set `FADE_AT` (400 m default). Only 15 sharp and 16 soft shadow slots: static shadows or none. (READ [W-lights])
- **Plants:** a few hundred can be merged meshes in the KN5, and then everybody sees them. Use `[TREES]` only if there are thousands. (OWN)
- **A shader the plain game does not know:** one report of a track failing to load over it (SUMMARY). The makers offer the shaders as files for the plain game and allow shipping them. (READ [S-sdk]) Writing stock names in the KN5 avoids the question. (OWN)
- **Lowest version to ask for** (OWN): 0.2.4, for the earlier origin shift, with blockers and trees in place. Test on 0.3.0 too (dated 2026-10-28 on the log site), since its default hiding differs.

## 6. First small test (OWN)
**Build**
- One 3 x 3 km ground block with its mask and diffuse. In it, one land tile at full detail and its neighbours coarser.
- One butte, sides made three ways side by side: **a** stock from-above, **b** `objsp_nm4` on its own UV, **c** plain rock material with a repeating UV.
- One place with its props merged by cell, three distances, five lamps, and its plants merged.
- The same set twice: at the centre, and 6 km out. Then a dummy load: all 241 tiles in place at planned detail, no art, to read the true count early.

**Read** (his D machine, told first, same car, same fixed views, patch on; then one look with the patch off)
| number | want | sinks it |
|---|---|---|
| Draws the world adds in view | 300 or fewer | over 1,000 after merging |
| Triangles in view | 1 M or fewer for the world | over 2 M |
| Frame, 95% of them | 2.78 ms or less with world and road | over 4.2 ms with the ground alone |
| Ground material swapped for a plain one, same view | under 0.3 ms apart | over 1 ms: fewer layers or no tiling fix |
| Shadows of land and props off, same view | under 0.3 ms apart | over 1 ms with `TERRAIN` set |
| Wall detail against the hub's picture | b or c passes his eye | neither does |
| Still car, 6 km out against centre | no difference seen | shaking with origin shift on |
| Lake edge and far road at 1, 3, 6 km | steady | flicker after the land is cut out under them |
| Graphics memory for the world | 1 GB or less | over 3 GB |
- Order: dummy load first, it needs no art and can end the plan in one sitting. Then the walls. Then the place.
- **What would sink the approach:** the ground alone, already merged, missing 360; or a wall that only looks right with a unique picture for the whole canyon, which costs memory we can not hide.
- The limits in this table are my guesses at sensible lines, not published figures.

## Not found
Official budgets; the plain game's far plane; where LOD distance is measured from; the meaning of "world detail" layers in metres; any measured cost for the four-layer shader; which shaders the big canyon tracks use on cliffs; the settings for the mesh blocker. Three Overtake threads and one GTPlanet post refused the reader (403).

## Keys
Wiki, base `https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/`: [W-misc] Tracks-–-Miscellaneous-options · [W-shader] General-–-Shader-replacements · [W-trees] Tracks-–-Trees · [W-lights] Tracks-–-Lights · [W-water] Tracks-–-Water-shader · [W-distant] Tracks-–-Distant-emissives · [W-emissive] General-–-Extra-FX-emissive · [W-grass] Tracks-–-Grass-FX
Settings, base `https://github.com/ac-custom-shaders-patch/acc-extension-config/blob/master/config/`: [C-general] general.ini · [C-graphics] graphics_adjustments.ini · [C-shadows] smart_shadows.ini · [C-pbr] tracks/common/materials_pbr.ini · [C-blackcat] tracks/ks_black_cat_county.ini · [C-canyons] tracks/la_canyons.ini · [C-highlands] tracks/ks_highlands.ini
Shader code, base `https://gitlab.com/ac-custom-shaders-patch/public/acc-shaders/-/blob/master/`: [S-plain] recreated/ksMultilayer_ps.fx · [S-fresnel] recreated/ksMultilayer_fresnel_nm_ps.fx · [S-objsp] recreated/ksMultilayer_objsp_nm4_ps.fx · [S-pbr] custom_objects/fuPBR_multilayer_ps.fx · [S-vs] recreated/include_new/base/utils_vs.fx · [S-nm4] docs/ksMultilayer_fresnel_nm4.md · [S-sdk] https://github.com/ac-custom-shaders-patch/sdk-shaders
[L] change logs kept by a third party, one page a version: https://c1xtz.github.io/csp-logs/ (0-1-37, 0-1-67, 0-1-74, 0-1-76, 0-1-78, 0-1-79, 0-1-80p108, 0-2-4, 0-3-0)
Forum, base `https://assettocorsamods.net/`: [F-proj] goto/post?id=20528 · [F-road] goto/post?id=3693 · [F-tiling] goto/post?id=17042 · [F-perf] posts/2915 · [F-wobble] resources/wobbling-fix.125/ · [F-merge] threads/maximize-performance-merge-all-track-objects.777
[T-stuttgart] https://elib.uni-stuttgart.de/server/api/core/bitstreams/3c57b38b-b906-42f9-9ab9-65191bfbf14d/content · [G-fps] https://arcmite.github.io/arc-website/guides/other/fps-guide.html

*(librarian, 14:36: the ground shader the reader did not find is `app/home/world/outside/landskin.js` in T-180 at 200fe70f9. Whether its blend can be baked into the mask is the first thing for D769 to read there.)*
