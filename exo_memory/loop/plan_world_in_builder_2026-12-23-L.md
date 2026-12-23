# Plan: his world inside the track builder (L, 2026-12-23 01:4x)

**After `loop/plan_world_fast_first_2026-12-23-L.md` (his 01:41: smooth first).** Step 2 here moved there.

**Status: a plan. Nothing is built until he says go.** Built on D's map, `loop/map_world_in_builder_2026-12-22-D.md`: its W1 to W9 and its "Wrong if" stand and are not repeated here. This file adds what tonight's read of the code changes, and the order.

**HIS, 12-22 23:01:** "...we just need to plan on L tonight the experimental new track builder where we can put the world into the program drawn for me to see and it must be optimized there too." **HIS, 12-23 01:29:** "catch us up right where D was working and plan from there".

## READ FIRST
1. D's map above, whole.
2. `loop/map_blender_world_2026-12-21-L.md` :58-72 (he draws; one frame, metres, the hub's centre at 0) and :300-328 (land first, then his road, then the land bends to it).
3. `research/csp_far_scenery_and_trees_2026-12-23.md`, for the export only.
4. T-180 at `origin/e-d760-look3`: `app/preview/renderer.js` :1-60, `app/preview/preview.js` :100-112 and :440-466, `app/home/world/outside/land.js` :1-60, `outside/desert.js` :1-60, `areas/index.js` :1-60.
5. `git show origin/e-d760-rec:exo_memory/loop/look3_d760_2026-12-22.md`: what is still weak, by place.

## Where D stopped (checked 01:3x)
- The hub world is finished and green at `origin/e-d760-look3` ff2bcec: 135 commits ahead of T-180 main (d95215d), none behind. Its landing was ordered on D at 23:12 and is not in.
- **It lands on L tonight** (his 01:37; `loop/note_d760_lands_on_L_2026-12-23.md`). New work starts from T-180 main once it is in. "Green" there means the 36 hub and world files; the full suite is the landing's.
- The benches it needs (`world/frame-times`, `world/map-stills`) are on `origin/e-d760-rec`, not on main.

## What tonight's read adds (checked in the code at ff2bcec, unless marked)
1. **He has no way to say where his road begins in the world.** A document holds a start place and heading (`src/core/README.md:28`), and I found no control that sets it; "place the start by hand" (`app/core/spawnsui.js:21`) is the start line, not the road. Today the first piece starts at 0, which is the middle of the hub. So: click the ground, turn the arrow, begin. Without it the rest is only a view.
2. **The land can be read without the hub's engine.** `land.js` is plain sums with no imports. So there is a second way if the first fails: the builder's own renderer draws the land and rock itself. Right depth, one engine, plainer look.
3. **Handles need the road's depth too.** If the hub's renderer draws the road, the old canvas on top must still know where the road is, or handles behind a tube show through it. It can keep the road as depth only, unseen. Its background is painted solid today (`renderer.js:581`), so it has to be made clear.
4. **Picking stays as it is.** `pickAt` and `pickAcross` work from the path and the camera, not from the picture.
5. **The builder and the hub are two pages of one window** (`app/home/nav.js:2-4`). The world loads again in the builder. Land and rock first, areas after, and he can draw before they are all in.
6. **The land fits the export's limits as it is.** 241 tiles, each 16,641 points, under our 32,768. Triangles: 7.90 M whole, 1.97 M at every 2nd point, 0.49 M at every 4th. Calc: 9 tiles whole, 40 at every 2nd, the rest at every 4th is about 1.0 M for the entire map. That is half of W6's budget, with nothing hidden from view yet.
7. **The areas already have near and far versions** with a swap distance each (`areas/index.js`), so the export can use the same pairs. 1,404 parts, 239 materials, 1.10 M triangles before copies. Heaviest: cave 175k, nuclear 163k, solar tower 143k.
8. **The world's look is made by code in the hub, and the game cannot run it.** `landskin.js` mixes three photo scans in a shader. For Assetto that has to become its own ground material with the same three scans and a painted mask. This is the biggest unknown in the export, and D's map does not name it.

## Order
**Step 0, first, small: the proof.** Behind a switch, off by default. In the builder's page: the land, the three buttes, one road that passes behind a butte, one handle dragged. The hub's renderer draws land and road; the old canvas keeps the handles.
- Must: rock hides road and road hides rock, in a picture from each side. The handle stays on the road in every frame of a recorded drag. With the switch off, `app/test/drag-frame.test.js` reads as before and no world file is loaded.
- Wrong if: any of the three in D's "Run first". Then the second way (2 above) is tried once, the same day, against the same rows. If both fail, stop and tell him.

**Step 1: he can use it.** Begin the road where he clicks (1). Then the areas, far versions first. Must: W1, W2, W3; a saved track opens in the same place; undo covers the start.

**Step 2, beside step 1, other files: the hub lighter and better.** One table per area: meshes, triangles, copies, textures. Then the worst three, the lake's sheet through the canyon, the last late frames, the real stars (D's handoff, "Next work" 1). Must: W8.

**Step 3: the land bends to his road.** Only after he has drawn one. Must: W7.

**Step 4: into Assetto.** First one land tile and one butte with the game's own ground material, beside the hub's picture of the same spot. He looks at the two. Only then the whole land, the areas, his road. Must: W6, W9. One drive, told to him first.

A landing after every step. The chair splits.

## Which machine
- **L, nights:** step 0's build and its pictures, step 1's code, step 2's table and cuts, step 4's first tile.
- **D:** every frame time that counts, and the drive. L's own timings are only a warning sign, never a pass.
- L keeps nothing after a lap: old builds and scratch go once the branch is pushed (his, 01:14 and 01:26).

## Leans, not checked (they go into a leads file at dispatch)
- The two canvases may show one frame apart while he drags. If so, the handles move into the hub's renderer as lines.
- Plants: the desert's are far fewer than the game's tree list is made for, so ordinary merged meshes may do, and then nothing needs CSP but the far walls.

## His
1. Go, for step 0.
2. The first road is the one round the hub: taken as yes from 12-14 unless he says no.
3. The export may need CSP: taken as yes unless he says no. From his 2026-09-27 wish that the builder look like the game "with CSP".

## Not checked
What the game shows without CSP; how far from the origin it stays steady; how heavy a solid world is for its physics; whether both renderers run side by side in the builder's window on L.
