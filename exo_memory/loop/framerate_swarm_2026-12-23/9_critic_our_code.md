# 9. Critic: our code and our numbers (L, 2026-12-23)

I wrote none of the seven. I read code and the profiles on disk; nothing was built, drawn or timed. "Checked" means I opened the line or summed the profile myself. "Inferred" means my sum. W = `three.webgpu.js`, T = `three.tsl.js`, both r187; other paths are under `app/home/world/`.

**In short.** The first two pieces stand: leave still things alone (the mirror's walk with it), then bake the far plant and farms into a few meshes. After those the reports mostly spend the same milliseconds again. **The merged ten do not reach 2.8 ms.** By my sums script ends near 3 to 4 ms at the hub and 4.5 to 7 over the map, and the card near 3.3 to 4.2 at 1600x900. That is with grey boxes for cars.

## The script of a frame, split again (checked)
I summed the profiles by the part of the drawing they fall in and scaled them to E's quiet times, as report 1 did. Shares are solid; the ms could be out by a fifth.

| ms of script | hub, 342 draws | outside, 647 | map, 1,565 |
|---|---|---|---|
| matrices, the frame | 1.98 | 2.02 | 2.10 |
| matrices, the mirror | 1.81 | 1.76 | 1.88 |
| asking what is in view, the frame | 1.26 | 1.32 | 1.54 |
| the same, the mirror | 0.43 | 0.45 | 0.44 |
| refreshing each draw's data (nodes, bindings, attributes) | 1.36 | 2.2 | 4.3 |
| encoding each draw | 0.69 | 1.33 | 3.40 |
| looking up the object and its pipeline, and the rest of each draw | 1.1 | 1.9 | 4.6 |

- Everything done once a draw comes to 12.3 ms over 1,565 draws: **7.9 microseconds each**, the brief's 8. Refresh is 35 % of it, encoding 28 %.
- The first four rows, less the frame's own look at what is in view, are 4.2 ms at the hub and 4.4 over the map. The librarian's trial gives 4.2 and 4.5 when scaled the same way. Two methods agree.

## What has to be true for 2.8 ms
**The three costs overlap; they do not add up in a running frame (inferred).** Taken one at a time a hub frame is 17.3 ms. Running, it is 9.1, which is about its script alone (9.2). So script, the browser's process and the card work side by side, and **each of the three must be under 2.8**. No report says this. It is kinder than a sum, but it makes three bars, and a delay of two or three frames comes with it.

| lane | hub now | hub after the ten | map now | map after the ten | bar |
|---|---|---|---|---|---|
| script | 9.2 | 3.0 to 3.9 | 19.1 | 4.5 to 7 | 2.8 |
| browser (whole less script less card) | 3.3 | about 3 | 7.7 | about 4 | 2.8 |
| card, by its clock, 1600x900, before piece 10 | 4.8 | 3.3 to 4.2 | 4.2 | 3.2 to 3.8 | 2.8 |

- **Script is over by 0.2 to 1.1 ms at the hub and about 2 to 4 over the map.** With still things left alone, about 2.3 ms stays with no draws, and 7.9 microseconds a draw on top. To fit, a view needs about 250 draws, each at about 5 microseconds, and far fewer objects to look through (4,565 now).
- **The browser's lane** rises about 3.6 microseconds a draw. Only fewer real draws cut it. It also holds whatever the card's clock misses, so its true size is not known.
- **The card is over by 0.5 to 1.4 ms by a clock that reads a quarter low**, so perhaps by 2.9. At his own window (2560x1560) report 4 puts it at 9 to 13 ms. Only fewer pixels closes that gap.

## The table: each report's top five
| report, item | do we lack it? | works in r187 as written? | verdict |
|---|---|---|---|
| 1.1 still matrices | yes | yes, but not by the scene's one switch: see "fell" 1 | **stands, first** |
| 1.2 skip unchanged node materials | yes: `hasNode` answers FULL first (T:26946) | needs our own patch | stands; at most 4.3 ms on the map, half that after merging |
| 1.3 meshlet pipeline | yes, not vendored | not checked: the addon is not on disk | hold; new shaders, experimental |
| 1.4, 2.5 bundles | yes | drawn last (W:50095), never culled (W:22077), refresh stays (W:24061) | **fell** to a spare |
| 1.5 stop re-sending | yes (`hub/garden_wild.js:76,77,81`, W:6760) | yes for the marks; its second half is doubtful | stands, small |
| 2.1 one batch per material | yes | yes, with a cost not named: see "fell" 3 | second to baking |
| 2.2, 6.5 lists for known shots | yes | yes | open: nobody has counted what is hidden |
| 2.3 horizon test | yes | yes, plain script | open; nothing from the air |
| 2.4 card picks plants | yes | yes, indirect draws exist (W:50850 on) | **fell**: 1.5 takes its gain |
| 3.1, 6.2, 7.3 merged far places | yes (`areas/nuclear/index.js:99` returns no `far`) | yes; tone and height must be baked in | **stands, second**; little at the hub |
| 3.2 far land skin | yes, one shader (`outside/landskin.js`) | yes | stands, card only |
| 3.3 far plants | half | yes | small |
| 3.4 land's triangle order | yes | yes | memory, not frames |
| 3.5 switch by size on screen | yes | yes | looks, not time |
| 4.1, 6.4, 7.2 mirror's walk | yes (`themes/og.js:113`) | yes: it runs inside the frame's drawing, after the frame's own walk | **the same ms as 1.1** |
| 4.2 land drawn first | yes (`outside/landdraw.js:45`, `renderOrder = -1`) | yes | stands; the reason for -1 is not written there |
| 4.3 beams' early way out | yes: 40 steps always (`hub/sun.js:43`, `air`) | yes | stands, at most 0.45 of card |
| 4.4 upscaling over time | yes, not vendored | not on r187; needs edge smoothing off | the only big card lever; his eyes decide |
| 4.5 four pictures into three | yes (`world.js:420-422`) | yes | only as a step to 4.4 |
| 5.1 steady step | yes (`loop.js`) | yes | smoothness, no ms; see "contradictions" |
| 5.2 shader store | yes, no such switch in the config | outside three | opening only; its own evidence is split |
| 5.3 slice long loads | partly | yes | stands, for the long frames while loading |
| 5.4 garbage | not known | yes | a check, not a fix |
| 5.5 compile side by side | half | needs a patch | opening only |
| 6.1 own system for still things | yes | is 1.1 | same ms |
| 6.3 one lot per material | yes | is 2.1 | same ms |
| 7.1 far world as a picture | yes | by reading, yes | hold: after merging, what is left is card time |
| 7.4, 7.5 picture stores, half-rate frames | yes | 7.5: no, one thread | fell; 7.5's own verdict agrees |

## What fell, and why
1. **"Nothing moves" was seen with the camera still.** The trial held one pose for 240 frames. Two things in the solar farm move **with the eye's distance**: its `world` group (`areas/solarfarm/index.js:47`) and its ground sheet (`areas/solarfarm/ground.js:100`, `raise`). Freeze them and the ground may flicker or sit wrong as soon as the camera flies. The cave's mirror turns when the clock moves the sun (`areas/cave/dig.js:109`), and the sun's light moves too (`hub/sun.js:145`). The gain stands. The list of movers does not: it must be made with the camera flying and the clock running. Turning off the scene's one switch, as report 1 words it, freezes all of these; freezing named groups is safer.
2. **Bundles as a main piece.** All three traps are real in the code. What they would save is mostly the plant and farms, which merging removes for good.
3. **BatchedMesh as "one object, many cheap draws".** With per-item culling on, script walks every item each frame and the batch's index picture is sent again each frame (`three.core.js`, `_updateDrawParameters` and `onBeforeRender`). With culling and sorting both off it skips that, but then draws everything. The draws also remain for the browser's lane. Baking has none of this, so bake far places and keep batches for near ones.
4. **Merged far places helping the hub.** The hub sees 35 of the plant's draws because tiles are culled one by one. One merged plant has one bound, so the hub would draw all of its roughly 40. **No draws are saved at the hub, and a few may be added**, unless it is cut in sectors. What the hub may gain is fewer objects to look through, 0.2 to 0.6 ms (a guess).
5. **The card picking the plants.** Most of its prize was the bytes sent each frame. Deleting the marks takes those in an hour.
6. **Report 1's "copies of 1,024 or fewer always re-send".** By reading, r187 takes that path only for a mesh with more than seven attributes of its own (T:24341); others use a path that follows the version number. So its 190 KB has another cause. Not found.
7. **"The card is idle", used to dismiss pixel work** (reports 4, 6, 7). True at 6.9 ms, false at 2.8.
8. **Report 6's budget of 300 draws** fits 6.9 ms (about 4.7 of script by my sum), not 2.8.

## The same milliseconds, counted again
- **Still things and the mirror:** file 0, 1.1, 4.1, 6.1, 6.4, 7.2. One saving: 4.2 to 4.7 ms.
- **The plant and farms:** 1.3, 1.4, 2.1, 3.1, 6.2, 7.3, 7.4 and part of 7.1. One saving: 5 to 6.5 ms over the map.
- **The plants' lists:** 1.5, 2.4 and part of 3.3.

## Contradictions
- Report 2 would batch the plant, report 3 bake it. Bake (above).
- Report 7 wants a baked picture of far places; report 3 says 40 draws to 1 saves only 0.3 ms more. Report 3 is right for the hub's frames.
- Report 5 would hold a steady 120 on L; the goal is 2.8 ms of work. Both can hold: pace what is shown, measure the work uncapped.
- Report 5 says the shader store holds 6 MB, and that ours holds 10.7. P saw the fault at 16 MB too. Test before believing.

## What all seven missed
- **The three lanes** (above).
- **Real cars.** The bench has 14 grey boxes, one mesh each (`benches/lib/hubworld.js:37`; it can also take real cars, its `ac` setting). A real car is merged to one draw a material (`kn5car.js:91`), so 14 to 24 cars add many draws, and again in the mirror. At 7.9 microseconds, each 100 draws is 0.8 ms. No budget here includes them.
- **The 4 ms gate** (`outside/desert.js:271`). Report 5 saw it at 240 Hz. At 2.8 ms a frame it skips every second frame, so the areas move at half rate.
- **The near versions, night, his window size and D** have no figures at all. All nine areas stood far in every row.

## The merged ten, in order
Savings are for L at 1600x900, taken in this order, so they add up. "S" script, "C" card. All are my inference unless marked.

| # | piece | hub | map | first small test, and what kills it |
|---|---|---|---|---|
| 1 | Leave still things alone, the mirror's walk included | S 4.2 (trial) | S 4.5 (trial) | Record every matrix while the camera flies and the clock runs a day; freeze only what never moved. Dead if a pixel differs in flight |
| 2 | Bake the far plant, then the farms, by material, in a few sectors | S 0.2 to 0.6 (a guess) | S 5 to 6.5, browser about 2.5 | Count the plant's distinct far materials first. Dead if over 100, or script falls under 3 ms |
| 3 | The same for dam and cliffs (284 draws) | S 0 to 0.2 | S 1 to 1.8 | One of them in pairs; the dam's row was noise. Dead under 0.5 ms |
| 4 | Patch: refresh a node material only when an input changed | S 0.4 to 0.6 | S 0.8 to 1.1 | Skip the refresh for one still area and time it. Dead under 1 microsecond a draw, or if a colour goes stale at dusk |
| 5 | Delete the always-send marks | S 0.3 to 0.4 | S 0.3 to 0.5 | Count bytes a frame. Dead if they do not fall by half, or plants lag in flight |
| 6 | The land: drawn after the building, and a far skin without dead reads | C 0.5 to 0.9 | C 0.3 to 0.6 | Order alone, one line. Dead under 0.2 ms, or if ground sheets flicker |
| 7 | The beams stop where the ray misses the room | C 0 to 0.4 | C 0 to 0.2 | One `If`, seen from outside. Dead inside the 0.05 error |
| 8 | Plants: fewer kinds of draw, a 20-triangle far stone | S 0.25, C 0.1 to 0.2 | the same | The stone alone. Dead under 0.1 ms of card |
| 9 | Lists of what a known shot can see | unknown | about 0 | Count hidden draws at ten points and ten shots. Dead under 20 % |
| 10 | Fewer pixels, rebuilt over time (three r188), with four pictures packed into three | C 1 to 2, less the pass | the same | Stills and a slow turn beside today's. Dead if he sees it on leaves, wires or the mirror field |

**Before any of them, one run:** the cost sheet with real cars, at his window size, uncapped and running, with script, browser and card read apart. It decides whether script or card comes first after piece 2.

**Do they reach 2.8?** Hub: script nearly, card only with piece 10. Map: no, over by about 2 to 4 ms of script. The rest would need about 250 draws from any view, which means baking every far place and batching the near ones.

**Least sure of:** the map after piece 3, the browser's lane, and that the lanes really overlap. The last is read from two figures taken in different runs.
