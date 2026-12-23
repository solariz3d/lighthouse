# The game at 360: Assetto Corsa with the patch, 2.8 ms a frame (research helper, L, 2026-12-23)

Marks: **[M]** measured by somebody. **[D]** documented by the patch's author. **[I]** my inference.
The patch's wiki and its config repository (state of 2026-12-05) were cloned and read as text. Web pages were read through a summarising reader, so check a figure on the page before building on it.

**Answer.** Reachable alone on track, if the track stays near the mesh count that already gave 400 to 500, and the added world costs few draws. Not shown for a full grid, and I would not promise it. Nobody I found has published a 360 result.

## 1. What limits the frame

| what | evidence |
|---|---|
| Draws, on one main thread | [M] Donington: draws 4,818 to 3,737, triangles 4.4 M to 5.5 M, 75 to 85 fps; 23 AI cars, 2560x1440, 2016, machine not named [1]. [M] The game used all 8 threads, but most load sat on the first (2015) [2]. |
| Our own two tracks | [M] 965 meshes 400-500 fps; 15,271 meshes 70-150 (`plan_t180_export_drawcalls_2026-10-06.md`). |
| Reflections | [M] Spa, up to 24 cars, January 2015. GTX 980: 36.6 fps with, 104.3 without. R9 290X: 42.5 and 76.1 [2]. By my sum, 17.7 and 10.4 ms. Old cards; the "on" level is not stated. |
| Physics | [D] Runs on its own thread, about 0.003 s a step [3]; custom AI input is read at 333 Hz [4]. [I] So 360 frames outrun the steps, and some frames carry no new step. The patch has "Extrapolate car state properly", on by default [5]. I did not find whether a drawn frame ever waits for a step. |
| Cars | [M, a user] Under 60 fps with 50+ AI cars (Ryzen 2600, RTX 2060, 2019) [6]. A forum answer there blames physics threads and the cars' draws. |
| Shadows | [D] Three cascades, two updated a frame, "helps to improve performance, especially on tracks without good LOD values". A fourth reaches 1,500 m and is on by default [7]. No ms found. |
| Mirrors | [D] Real mirrors "could be quite costly"; one mirror a frame has "practically zero FPS cost" [8]. |
| Patch effects | [D] Grass "might be pretty expensive" [9]. Lighting in reflections "expensive"; high quality headlight shadows "very expensive" [10]. Extra effects ship switched off [11]. No ms found for rain, smoke or particles. |
| Apps | [D] The patch warns when an app stalls the game for 100 ms or more [12]. No everyday cost found. |

[I] **One mesh is not one draw.** It can be drawn in the main view, two or three shadow maps, a reflection face and a mirror: up to about six times a frame. Leaving far things out of the extra passes may save as much as merging.

## 2. The levers a track has

Unless marked, keys go in `[SHADER_REPLACEMENT_...]` and are quoted from [13].

| lever | setting | what the source says |
|---|---|---|
| Mesh count | our exporter | See 1. Splitting "would increase number of draw calls" [14]. |
| Mesh size | our exporter | Near 65,000 points is hard on the card; one large terrain mesh "should probably be split in at least 4" [1], forum. |
| Materials | our exporter | Each separate material adds draws [1]. "Around 50-60 materials", which a forum admin calls official [15]. |
| Near and far versions | `LOD_IN`, `LOD_OUT` | Hidden below / beyond that distance, in metres. |
| Skip far things sooner | patch setting `USE_CHUNKS` | "removes distant objects from scene to save time on having to check" them [5]. Advanced is the default from 0.3.0 [12]. [I] It should help most when meshes have a real `LOD_OUT`. |
| Load only what is near | `[KN5_STREAMING_...]`: `FILES`, `MESHES`, `INCLUDE_PHYSICS_MESHES` | From 0.3.0, experimental. "loads nearby meshes live and unloads them when they're far enough" [12]. |
| Shadows | `CAST_SHADOWS = 0/1/TERRAIN`, `DISTANT_SHADOWS`, `CAST_DYNAMIC_SHADOWS` | TERRAIN casts "only when the sun is low, to speed it up". |
| Reflections | `INCLUDE_IN_CUBEMAP = 0` | Leaves the mesh out. Used on Highlands, and on California Coast for trees and poles [16]. |
| Mirrors | `INCLUDE_IN_SECONDARY_VIEWS = 0` | Leaves the mesh out. No config in the repository uses it. |
| Layer | `LAYER` | "minimum detail level mesh would be rendered at": the player's World Detail then decides. |
| Order | `RENDER_LAST`, `MOVE_MESH_IN_FRONT_OF`, `MOVE_MESH_BEHIND` | [I] Near solid things first. |
| See-through | `BLEND_MODE`, `IS_TRANSPARENT` | "opaque and alpha test ones are the fastest, others slow things down". |
| Trees and bushes | `[TREES]`, `LIST_0` or `COMPILED_LIST` | Copies by instancing, pictures far off, "hundreds of thousands of trees with no problem" (the author's claim) [17]. Suggested 10K / 6K / 3K triangles, one mesh a version. |
| Trees and lamps | `[LIGHTING] ENABLE_TREES_LIGHTING = 0` | "can improve performance a lot" if trees are not very close to the track [18]. |
| Hiding by walls | `[TRACK_OCCLUDER_BOX_n]`, `[TRACK_OCCLUDER_WALL_n]` | See below. |
| Lights | `RANGE`, `FADE_AT`, `FADE_SMOOTH`, `SPOT`, `CLUSTER_THRESHOLD`, `SPECULAR_MULT` | The number "is not an issue in itself"; the cost is pixels touched by each light's box. Wide angle with long range is worst; volumetric and shadowed lights are expensive [19]. |
| Collisions | `surfaces.ini` colliders; simple hidden road mesh | Boxes in place of building meshes "might provide some performance" [20]. Splits of 400 m or 4-5K triangles on Targa Florio [1]. |
| Baked soft shade | vertex AO patch | "at zero FPS cost" [21]. |
| Far land | `[Material_DistantGeometry]` | Stays in view at any distance; can flicker; big ground meshes may need subdividing [22]. |

**Occluders.** The wiki describes these boxes and walls only for keeping rain out [23]. But the patch's culling setting says it runs "in separate thread taking into account track occluders" [5]. Eight shipped configs hold 88 of them, one named "Forest Occluder 1" [16]. [I] The same sections probably hide what stands behind them. Test this before relying on it.

**Shaders and textures.** I found no published cost by shader. [I] Use plain `ksPerPixel` for the far world, block-compressed textures with mips, and one shared atlas per place.

## 3. What the fast tracks do

- [M] Donington: about 2,000 items merged to about 850; performance "increased massively" [1].
- Lake Louise: cutting mountains into 50-60 more pieces helped "slightly" [1]. So the aim is not one giant mesh.
- [I] Shipped patch configs seldom set distances: 12 of 363 use `LOD_OUT`. Tracks may carry them inside the .kn5, which I did not check.
- No counts found for Shutoko, the nearest thing to our size.

## 4. A budget for 2.8 ms

**The sum [I], from our two measured tracks.** 965 meshes is 2.0 to 2.5 ms; 15,271 is 6.7 to 14.3 ms. Pairing best with best and worst with worst gives about 1.7 ms with no track at all, plus 0.33 to 0.82 microseconds a mesh. That leaves 1.1 ms: **about 1,300 to 3,400 meshes at exactly 360.**
It is weak: two different tracks, two points, and I have no record of car, resolution or settings. It counts meshes in the file, not draws.

"Above 360 for sure" needs room, so aim at 2.3 ms. All lines are my proposals, not measurements:

| part | budget |
|---|---|
| Meshes in the file that can show from one place | 900 or fewer: track 400, near world 300, far world 200 |
| The rest of the world | beyond `LOD_OUT`, or streamed |
| Draws, all passes | 1,500 or fewer, alone on track |
| Materials | 60 or fewer |
| Triangles in the main view | 2 to 3 M (1.9 M in the file is already shown to work) |
| Trees | in `[TREES]`, well under the suggested 10K near version: 300 near trees at 10K are 3 M alone |
| Shadows | only things within about 250 m cast; far land `TERRAIN` or 0 |
| Reflections | land, sky and big shapes only; one face a frame |
| Main thread / card | 2.3 ms each. They overlap, so the slower one sets the rate [I] |

**What the player decides, not the track:** resolution, MSAA, shadow and reflection size, faces a frame, mirrors, number of cars, weather and post-processing, apps, V-sync and the frame limit. Also multipliers on our distances, `TRACK_DISTANCE_MULT` and `TREES_DISTANCE_MULT`, each 0.2 to 3.2 [24]. For reflections the patch advises 512x512 and one or two faces a frame [25]. We can ship a recommended preset, not force one.

## 5. Measuring it in one drive

**Tools.** The patch's Render Stats app. Since 0.3.0 it measures the whole frame from start to finish, and leaves time spent on the limiter and presentation out of the total. It also shows physics timing, and can profile freezes [12]. For counts, modders quote DIP (draws), TRI and SCN from the game's render stats [1].

1. V-sync and limiter off. Alone, fixed car, weather and hour. Write down every setting and the patch version.
2. Stop at three marked places: the pits, the densest place, the widest view. Note main thread ms, card ms, DIP, TRI.
3. At the densest place, change one thing at a time: `[RENDER_SCALE] SCALE` to 0.5, shadows off, mirror off, reflections at their lowest, trees off. If half scale changes nothing, the main thread is the limit.
4. Drive one lap. Record the typical frame and the slowest 1%.
5. Repeat step 2 with a full grid.

Drive live, not from a replay: advanced chunks "might hide too much in replays" [5].
**The cheap test first:** the track alone, then the track with the world. The difference is the world's price. If it is over about 0.5 ms, the world has too many draws or too many passes.

## Not found
- Any published frame time for the game at 300 fps or more, or on an RTX 5080 with its settings stated.
- Cost in ms of a shadow cascade, a reflection face, a mirror, an app, rain or smoke.
- Where `LOD_IN` and `LOD_OUT` are measured from.
- Whether plain Assetto, without the patch, honours each of these.
- Documentation for masking culling (hidden, off by default) or occluders used for hiding.
- A Kunos document on budgets.
- A Direct3D 11 cost per draw from a page I could open.
- Refused or failed: GTPlanet, Overtake, a Patreon guide to Render Stats, the AMD forum, AnandTech, PC Perspective.

## Links opened
Wiki = https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki. Repo = https://github.com/ac-custom-shaders-patch/acc-extension-config.

1. https://www.assettocorsamods.net/threads/maximize-performance-merge-all-track-objects.777
2. https://www.pcgameshardware.de/Assetto-Corsa-Spiel-18303/Specials/Test-Benchmarks-Radeon-Geforce-1147608/
3. https://github.com/ac-custom-shaders-patch/acc-lua-sdk (`ac_joypad_assist.lua`)
4. Wiki, "Other Things – Custom AI"
5. Repo, `config/general.ini`
6. https://steamcommunity.com/app/244210/discussions/0/1642052612846936471
7. Repo, `config/smart_shadows.ini`
8. Repo, `config/smart_mirror.ini`
9. Repo, `config/grass_fx.ini`
10. Repo, `config/lighting_fx.ini`
11. Repo, `config/extra_fx.ini`
12. https://c1xtz.github.io/csp-logs/0-3-0 (unofficial archive of the patch's changelog)
13. Wiki, "General – Shader replacements"
14. Wiki, "Tracks – Meshes manipulation"
15. https://assettocorsamods.net/posts/2915
16. Repo, `config/tracks/` (363 .ini files, searched by pattern, not read whole)
17. Wiki, "Tracks – Trees"
18. Wiki, "Tracks – General options"
19. Wiki, "Tracks – Lights"
20. Wiki, "Tracks – Geometric colliders"
21. Wiki, "Tracks – Vertex AO"
22. Wiki, "Tracks – Miscellaneous options" and "Tracks – Meshes manipulation"
23. Wiki, "Tracks – RainFX"
24. Repo, `config/graphics_adjustments.ini`
25. Repo, `config/reflections_fx.ini`

