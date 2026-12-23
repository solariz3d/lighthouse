# 8. Critic: do the sources say it? (L, 2026-12-23)

I opened the cited pages of every report's top five again, as raw text (pages, GitHub's own records, PDFs as text, Chromium's and three's source), not through a summarising tool. The one exception is the multi-draw thread. I ran nothing of ours. Our own milliseconds were not re-measured here.

**In short.** The quotations are mostly honest: nearly every number is on its page. What fails is what some numbers are used for. **Three claims that would steer work fall, and four need cutting down.** One page already in our hands settles a question two reports call unanswered, on a card of our own class.

**Marks.** *Holds*: the page says it, with that number. *Holds, not ours*: true there, but another bottleneck, machine or drawing interface. *Falls*: the page does not support the use made of it.

## The table

### Report 1, script
| claim | mark | what the page says |
|---|---|---|
| Skipping hidden objects in the matrix walk, "about 50%" | holds, not ours | 2018, old WebGL, hidden skinned characters. Our case rests on our own measurement (report 0), not on this |
| `Object3D.static` does not do this; "a maintainer says so" (#35703) | holds | "seems to not really do anything for Group, Scene, lights, cameras" |
| #35763: 3.1 to 1.9 ms, 5.9 to 4.2; not merged | numbers hold; **the use falls** | see F1 |
| Meshlets: Sponza 3.2 to 1.0 ms, city 5.2 to 1.5, RTX 4070 | holds | WebGPU, 1080p. Left out: the author says scenes "already optimized with their own LODs and culling, will see smaller gains" |
| Merging, 227 to 97 draws | holds | another project; no time given, as the report says |
| Bundles, 8,000 meshes, 23.7 to 15.9 ms | holds, not ours | see C2 |
| Bundles skip the browser's checking (toji.dev) | holds | method only, no figure |
| Marked attributes are re-sent (item 5) | no outside source | our recordings and three's code; not re-checked |

### Report 2, the card decides
| claim | mark | what the page says |
|---|---|---|
| Assassin's Creed Unity: 10 to 100 times fewer draws, "~75% of previous AC, with ~10x objects" | holds, not ours | consoles, native code, the card choosing the pieces |
| A bare draw is 0.3 ms per 10,000 | holds, narrow | a microbenchmark of the call from JavaScript into the browser only. Not binding, nor the browser's other process. "250 times" compares unlike things |
| "Nobody has published before and after for BatchedMesh on three's WebGPU renderer" | **falls** | see F2 |
| BatchedMesh much slower for one user, "cause never found" | half holds | old WebGL's multi-draw, against one merged mesh, not against separate meshes. three's maintainer rebuilt it and suspected the upload of the draw list. The user later tried WebGPU and found it lower still; another user found WebGPU faster (issue 28776) |
| Republique: 385 viewpoints in under 25 s | holds | bake time only, 2019 |
| Town street: 35 % by object, 8.9 % by triangle | holds | Quest 3. By object is what we could do, so 35 % is the figure |
| Horizon test, "very large speedups in some situations" | holds | 1997, no number |
| 250,000 objects: 0.2 ms processor, 2.3 card | holds, not ours | Xbox One, native, two draw calls |
| 412 indirect draws: 3 ms to 0.01 | holds | Chrome on Windows, page dated January 2024 |

### Report 3, shapes
| claim | mark | what the page says |
|---|---|---|
| Forza Horizon 5 merges by material into one draw | holds | method only |
| South of Midnight, 407 objects to 1 | holds | the page also says 406. No ms |
| Cached ground, 2.3 against 4.2 ms | holds, weak | the 4.2 is with decals off; with them 6.9. No machine |
| 605 M triangles at 20 fps, RTX 5070 Ti | holds | 1280x720, no lighting, no edge smoothing. Real, but the kindest case for triangles |
| Unreal's Preserve Area; Fortnite's 8 triangles, 144 views | holds | method only |
| Strips 4 quads wide, 1.53 points | holds | 2017 cards. Counts, not time |
| Switch by share of screen height (Unity) | holds | method only |

### Report 4, pixels
| claim | mark | what the page says |
|---|---|---|
| Unreal's mirror: about 23 ms, and 1.67 | holds, not ours | 23.07 and 1.67. Its cost is lighting the scene again; ours is walking it |
| Front to back: 440,640 against 648,000 pixels | holds, not ours | two triangles in a demo. "32 % fewer" says nothing about a scene |
| Half-size particles, 25 to 46 fps | holds, not ours | 2007 card, and "artificially high numbers of pixels" to widen the gap |
| NVIDIA: half size is "High Quality"; plain smoothing preferred | holds | the notes say "anecdotally" |
| FSR 2 costs 0.5 ms at 1440p, 1.2 at 4K | holds | RX 6800 XT, native, not in a browser |
| three's TAAU, 1.64 to 1.47 ms | number holds; **the use falls** | see F3 |
| 16 to 24 fps at 0.6 size | holds, not ours | a weak built-in card; its author's own engine |
| 32 bytes a sample is a wall | **cut down** | see C3 |
| Chrome stamps the end time before resolving samples | holds | read in Dawn's main; true on both of its paths |

### Report 5, smooth
| claim | mark | what the page says |
|---|---|---|
| Mir 2, 40 to 10 % slow sessions | holds, not ours | "slow" there means under **20 fps**, on phones |
| Unity's step wobble, 6.5 to 7.4 ms at 144 Hz | holds | |
| Shader stores are 6 MB, one switch sets both | holds | see C4: it can also be 12 |
| Microsoft: no switches in production | holds | stronger than told: "For production apps, do not use these flags" |
| Clearing memory, 44 ms of card work, sixfold | holds, not ours | 2022, old WebGL buffers. The sixfold came from swapping a library, and is rough |
| Unreal: 75 % of threads; misses 5 to 10 ms, once 117 | holds | the page also warns 75 % may drop frames during play |

### Report 6, shipped games
| claim | mark | what the page says |
|---|---|---|
| Siege, 10,537 to 412 (and 64); 8 to 10 ms from checkerboard | holds | consoles, 2016 |
| Horizon: 500,000 to 1.5 million; two thirds of the work; gave up baking | holds | the two thirds is work in the pipeline, not frame time |
| Gran Turismo 7: 4.55 to 4.26, worst 6.38 to 5.85 | holds | PS5. The gain is one list against another. **No page gives lists against no lists** |
| Donington, 4,818 to 3,737 draws, 75 to 85 fps | holds | see C5 |
| Spider-Man 2, 145 m, "2,057 buildings" | half holds | 145 m is right. The page says one example holds 2,057 separate **instances** of small building blocks, not buildings |
| GTA V 4,155 draws, 650 and 30; DOOM 1,331, under 16 ms | holds | one frame each |
| Three.js game, 1,100 enemies at 130 fps | holds | |

### Report 7, beyond
| claim | mark | what the page says |
|---|---|---|
| Far scene drawn once: 45 to 34 ms; 48.7 to 97.7 fps | holds, not ours | the saving is not drawing the far scene **twice for two eyes**. We have one eye. The authors call the second scene "obviously contrived". The article is about Gear VR, a phone |
| City as a cube picture, 12 to 70 fps | holds, not ours | Quest 2, choking on 3 M triangles. Ours does not choke on triangles |
| Coterie, 80.8 to 88.4 % | holds, not ours | pictures sent by wireless to phones |
| Seurat, 46.6 M to 307,000 | holds | triangles; phone headset |
| 1999 city, 3.3 to 85 Hz (33.1 remade live) | holds, not ours | the plain near model alone ran at 118 |
| Warp step, 0.8 to 2.9 ms, RTX A4000 | holds | |
| Meta, "almost halves"; "up to 70 percent" | holds, not ours | makers' own words, headsets |

## What fell

**F1. "Let three skip node materials that did not change" would skip little of our kit (report 1, item 2).** I read the change itself. It gives up, and refreshes in full as now, on any object with a plain buffer among its bindings: `supported = false; // e.g. buffers and storage`. Our three puts the places of 1,024 copies or fewer in exactly such a buffer (`three.tsl.js`, `createInstanceMatrixNode`; the limit is the default 64 KB). `kit.many` builds nothing but those (`kit/place.js:78`). So every small tile of copies stays at full price. Single meshes could gain. Its own figures are 17 to 39 % where it wins, not the "half to two thirds" expected, and one small material a mesh came out 9 % worse. **Do not spend the day before counting how many of our draws are not copies.**

**F2. "Nobody has published before and after for BatchedMesh" is wrong, and the answer is good news.** Report 3 cites the forum post for its triangles; the page behind it has the script times. [Benchmark, October 2026](https://digitalgarden.si/benchmarks/threejs-webgpu-vs-webgl-instancing/), three r186, WebGPU, Chromium 155 on Windows, **RTX 5070 Ti** and Ryzen 9 9950X, still camera, script of `render()`:

| things | separate meshes | one BatchedMesh | one InstancedMesh |
|---|---|---|---|
| 1,000 | 2.65 ms | 0.19 | 0.17 |
| 10,000 | 39.8 ms | 0.44 | 0.15 |

The batch still issued every draw (1,001 and 10,001 counted). So the cost is three's work for each *object*, not the draw, as report 2 argued. I read its harness: a node material, so the same full refresh as ours. Limits:
- One shape and one material, no lighting, a faster processor than the laptop's. Expect the direction, not the ratio.
- Separate meshes also pay for the matrix walk. **Part of this is the saving already counted in report 0.**
- Culling and sorting inside the batch were **off**. With either on, r187 loops over every item each frame and sends the list again (`three.core.js:28025`). Report 2 says to turn off only sorting.
- It times script, not the browser's other process.

**F3. "TAAU, 1.64 to 1.47 ms" is not a gain from upscaling.** It is the same upscaler before and after one needless copy was removed. The page has no figure for upscaling on against off. Report 4's 8 to 15 ms at 4K therefore rests on its own sum alone.

## What must be cut down

- **C1. Meshlets.** The script figure is the best outside number we have for WebGPU. But the class is marked experimental, the script "still traverses the scene" unless things sit in a still bundle group, and its author expects less where far versions and culling exist, as ours do.
- **C2. Bundles.** The 23.7 to 15.9 is from May 2024 (r165), a demo of 8,000 meshes, no machine named. That is about 1 microsecond a mesh. Reports 1, 2 and 6 already warn that ours would gain less; I agree.
- **C3. The 32-byte wall.** 32 is only the default. The WebGPU specification's own example asks for 64 when the card allows it. So packing four pictures into three is not needed *to make upscaling possible*. Read the card's limit first. That was item 5's main worth.
- **C4. The shader store.** The one switch does set both disk and memory: I followed it through the source. A Chrome feature, off by default, doubles the limit to **12 MB**. If Microsoft has it on, that would explain the 10.7 MB store report 5 could not. It does not explain our own finding that it "failed at 16 MB too" (`p-l403-opening-P`, line 12). Two runs settle it; promise nothing before them.
- **C5. Donington.** After the merge the card was at 98 %, so it had become the limit. 1.5 microseconds a draw is a *least* figure. It does not show that ours gains five times more.

## Handed to us as if ours
- Old WebGL: the 2018 matrix walk, the slow BatchedMesh, the 44 ms memory clearing.
- Phones and headsets: all of report 7's item 1, Mir 2, Seurat, the spacewarps.
- Another bottleneck: Unreal's mirror (lighting), the 2007 particles (pixels), the Quest 2 city (triangles).

The reports usually name the machine. They seldom say the bottleneck differs. **Report 7's item 1 has no evidence from a desktop with one eye**; it says so itself under "Not found". It is an idea to test, not a known gain.

## What stands strongest
1. **Leave still things alone, and keep the mirror off the world.** Our own measurement, every place identical after. No outside source needed. Reports 1, 4, 6 and 7 all count it: count it once.
2. **Fewer objects for three to handle: merged far places, or one batch a material.** Now backed by F2 on our card's class, by Donington as a least figure, and by three engines as method. Merging is the safer first step: no per-item loop, no tint by copy number to repair.
3. **Triangles are cheap on this card.** 605 M at 20 fps, though unlit.
4. **The faults found in source code:** the end time stamped before the resolve, and the small shader store.

## Against 2.8 ms
My sum, not a measurement. Script: report 0's shares on the sheet's figures (9.2 and 19.1), then the reports' own 5.5 to 7.5 for merging plant and farms.

| | script after both | card today |
|---|---|---|
| hub | about 5.0 ms | 4.8 |
| over the map | about 7 to 9 ms | 4.2 |

**Neither side gets there, even at 1600x900.** Script misses by about 2 ms at the hub and 4 to 6 over the map. The card misses by 2.0 and 1.4. The browser's own 3 to 8 ms comes on top, and no source here names it or measures a cure. No page shows a world like ours at 2.8 ms in a browser. The nearest is Sponza with meshlets: 1.0 script, 0.73 card, RTX 4070, a far smaller scene.

## Not checked
- Our milliseconds, and most file:line claims about our code. I read only the parts named above.
- Links outside the top fives, such as animation error and the Assetto patch's wiki rules.
- How many of the plant's and farms' draws are copies. F1 depends on it.
- Gran Turismo's graphs (pictures); only its text.
