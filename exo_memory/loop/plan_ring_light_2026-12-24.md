# Plan: the Ring and its palms, light enough for the hub (B, 2026-12-24)
A plan only: read and counted at T-180 `p-d780-newland` 7656298. Nothing was drawn or timed. Paths are under `app/home/world/`.

**In short:** the 478 thousand triangles never meet in one view. By the gate at night it is about 312 thousand. The palms and the low plants give up 125 thousand of that for almost no more draws, and then it fits.

## What it weighs, by the gate at night
| | triangles | draws |
|---|---|---|
| the green: 21 palms (89,544), 722 shrubs (49,096), 12 olives (29,304), 732 grasses (26,352) | 194,296 | 6 |
| the Ring: marble, water, jets | 58,388 | 8 |
| rails, lamps, signs, light on the ground | 36,507 | 11 |
| the green's shadow sheet, in nobody's count until now | 22,472 | 1 |
| **together** (the ceiling: 250 thousand, 24 draws) | **311,663** | **26** |

- The roads' 225,518 in the old sum is on the mountain road, with neither the Ring nor its green in view. Of 1,382 views the heaviest is 560 m out on the gate track, 2 thousand more than here.
- The road surface is in no ceiling: 52,788 more in 30 draws here.
- **Why the green is heavy:** each kind is one list, drawn as full as its nearest plant (`kit/green.js:120`), and nothing thins inside 160 m (`kit/thin.js:16`). One palm close by draws all 21 in full.
- **Draws cost more here than triangles.** On the laptop a running frame is as long as its script, and 100 draws are about 1 ms of it (`sheet_world_cost_2_2026-12-23.md:6-7`). 202 thousand palm triangles out of view cost the card 0.07 ms (`p-l404-palms-C`; that all were drawn is inferred). So a draw is worth some 30 thousand triangles.
- **Where he can be:** on foot he is stopped at 126 m (`walk/feet.js:23`) and the loop stands at 190. Only the free camera gets to it today.

## Do, in this order
| | what goes | saves | what he would see |
|---|---|---|---|
| 1 | **Palms and olives full only near him:** squares of 40 m, full while a square's middle is within 75 m, all others one joined piece of simple ones (`kit.join`, `at: 75, tile: 40`). Trunk and crown in one material, so one draw a square (`roadside/ring/beds.js`, `stand()`) | with 2: green 194 to 69 thousand at worst, 65 where he can walk; mean 50 and 44. Draws 6 to 8 at worst, 4.5 on average | each is full to about 60 m; past that a simpler palm. Plainer bark within 5 m |
| 2 | **Shrub and grass sprigs flat:** one piece each, not two (`beds.js`, `low()`, with a card of its own; the farms use the shared one) | 37,724 of the above | straighter sprigs within 3 m |
| 3 | **The shadow sheet only where a shadow can fall** (`kit/shadow.js:27`, a test for which squares to keep) | about 13 thousand (guess), and see-through ground to paint | nothing, but the longest shadows of a very low sun would be cut |
| 4 | **The Ring in 5 draws, not 8:** hub pool and fountain switched apart (`roadside/ring/loop.js`, `makeRing`) | 3 draws | nothing, if the fountain keeps its kerb |
| 5 | **The simple palms throw the shadow** | about 119 thousand in each frame that takes the shadow again, some 36 s apart | palm shadows a little coarser |
| 6 | **The leaf picture baked ahead** (`areas/farms/leaves.js:26-50`), once for the farms and this | most of the 4.4 to 6.8 s of building (guess): it stops for a frame 156 times | the green is there sooner |

**By the gate at night after 1 and 2:** about 186 thousand triangles, 28 draws at worst. **After 4:** 25 draws, one over the ceiling. Joining it needs 1 and 2; the rest can follow.

- **Mind the squares.** The switch goes by a square's middle, not by the plant. With 80 m squares and 60 m, a palm a metre away in the next square would be drawn simple. 40 and 75 keep every one full to about 60.
- The simple palm and olive exist (`areas/farms/farplants.js`, `farTrees`).
- The leaves' material needs `handedOver()` (`kit/pack.js:29`), or near palms are drawn twice. I found no place that joins plants in a material of its own this way yet: look at it first.
- Leave the kit's 160 m alone: other green stands on it.

## Looked at and left
| | why |
|---|---|
| squares for the low plants too | 56 thousand, but 20 draws |
| every list cut in 4 and thinned from nearer | 130 thousand, 24 draws |
| one list a kind, filled again as he moves | 72 thousand, 7 draws; but lists sent anew gave 50 to 80 ms frames in the wild plants (`hub/garden_wild.js:40`) |
| one shape for all palms | they share one already |
| the Ring's far version sooner than 350 m | nothing gained in the hub: he stands inside that |
| fewer plants round the hub | he would see it on foot, and it saves little after 1 and 2 |

**Must stay:** the loop's outline and its water, the fountain's arcs, the open view from the gate, full palms by the fountain.

## Then join and look
`outside/desert.js`, the calls as in `p-d786-ring-E` and `p-d786-green-A`, and the wild bushes cleared out of the pools. Then one paced flight from the gate out through the loop, before and after.

- **Not known:** what the marble and the falling water cost when they fill the picture. Triangles do not say. When last measured, 3 to 4 ms more on the card lengthened no frame outside.
- **For the hitch list:** without step 5 the green draws all its triangles once more in one frame each time the sun has moved a little.

**Wrong if** he sees a palm change on the walk round the hub, or the script by the gate grows by more than 0.4 ms, or a frame there runs over 50 ms.
