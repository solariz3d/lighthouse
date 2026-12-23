# Build plan: rocks from a few masters (2026-12-23)

Builds on `map_few_masters_many_copies_2026-12-23-L.md`; its musts M1 to M3 hold. Code read at 200fe70 (`C:/consonance-scratch/e-d765-base`), paths under `app/home/world/`. **SEEN** = read in the file named. **GUESS** = not checked. Nothing was run or drawn.

## The core
**5 masters, each laid 4 ways = 20 looks, and the ways to lie cost no draw.** A copy's turn is a full rotation in its own matrix, so one list holds all four ways. The mirrored set is left out at first: each mirrored master is one more list. It is the first thing to add if the owner still finds twins.
By my count the stones go from 22 draws to 14, with fewer triangles far off (table below).

## What the code says that changes the job
1. **Sand and shade at a rock's foot are tied to the model's own up.** `hub/garden_wild.js:53` and `:55` use `positionGeometry.y`. Tip a rock and its sand goes up its side. This must be fixed before any rock is tipped. SEEN
2. **Which shape a rock gets is its number in the list, modulo 4** (`garden_wild.js:85`). Nothing looks at neighbours. SEEN
3. **The far stone is one shape for all four near ones** (`:63`), so a rock changes outline between 153 and 175 m (`:23`, `:34`). SEEN
4. **Fallen blocks on slopes get almost no small ones at their foot.** `garden_wild_grow.js:49` asks for them, but `round()` (`:35`) refuses ground where `stands` is false, and `stands` wants a normal over 0.9 (`outside/desert.js:180`). The blocks themselves lie at 0.72 to 0.93 (`outside/scatter.js:83`). SEEN; how many are lost: GUESS, most.
5. **A list form that can hold a tipped rock exists, on a branch only:** `kit/list.js` in `c-d765-list` (fda6ab6): `{ of, at, turn (quaternion), size, tone }`. It refuses a flipped copy unless its master is a mirrored one. SEEN. Use it; write no second one.
6. **Rocks cleared from under a place are cleared in the drawn matrices only** (`desert.js:271-274`), not in any list. An export that reads the list would put them back. SEEN
7. Removing `rockShape` moves no plant: the stones' dice are rolled after all the plants' (`garden_wild.js:58-65`), and rubble is the last loop in `sites()` (`grow.js:49`). SEEN

## Masters
| id | start from | its size | for |
|---|---|---|---|
| R1 | Poly Haven `namaqualand_boulder_04` | 2.5 x 2.5 x 1.9 m, 111k triangles | large |
| R2 | `namaqualand_boulder_03` | 2.4 x 3.1 x 1.5 m, 122k | large |
| R3 | `namaqualand_boulder_02`, long and low | 2.5 x 1.2 x 0.9 m, 184k | large, small |
| R4 | `namaqualand_boulder_05` | 1.4 x 0.7 x 0.5 m, 118k | large, small |
| R5 | our own: `stone()` in `tools/blender/cave/dig.py:196`, split flat, with beds | made at 2.5 m | large, small |

- **Licence.** The pages of 02 and 04 say CC0. The site's licence page says "Our assets are all licensed as CC0", models included. SEEN (web). Sizes and counts are from the site's own list; metres are read from its unlabelled numbers. Builder: open 03 and 05 too, and take the author for the manifest row from each page.
- **Do they look right?** GUESS. They are desert boulders and may be too round for this split, bedded rock. So the first step is a grey sheet of 8: these four, `namaqualand_boulder_06`, and three from `stone()` with other seeds. Keep the best 5, whatever their source. If the scans lose, all five are ours and nothing else in this plan changes.
- **Only the shape is used.** The skin stays the world's own (`garden_wild.js:48-55`), so scans and our own match in colour, and no picture is added.

**How each is made** (Blender, no window):
1. Import, drop the pictures, close the underside (voxel remesh), cut down to the budget. Is the scan's underside open? GUESS; the script must stop with an error if the result is not closed.
2. Find 4 ways to lie: large flat sides of the hull, each at least 60 degrees from the others. For each write the turn, the box, and how deep it sits (15 to 25 % of its height).
3. Bake the soft shade with `ground=False` (`hubkit.py:299`): with the ground in it, it is right for one way only.
4. One `.glb` a master, since a manifest row holds one source (`tools/hub-assets.cjs`, `checkArea`). The ways to lie go in `lays.json`.
- Run `hub-assets.cjs stones` with no script name: with one it skips the download, unless that name is `surfaces`. SEEN
- Room: the assets weigh 81.6 of 90 MB, 80.3 of 90 in video memory (counted with `checkAll`). Five masters: under 1 MB, GUESS.

## Families and budgets
| family | height | near (to 175 m) | far |
|---|---|---|---|
| large: all fallen blocks, boulders from 0.8 m | 0.8 to 9 m | R1 to R5, 2,000 triangles; 5 draws | same five at 120; 5 lists, uncut; 5 draws |
| small: other boulders, chips, pebbles | 0.05 to 0.8 m | R3, R4, R5 at 300; 3 draws | one shape at 20 triangles; 1 draw. Pebbles near only, as now |

- **Today:** near 4 shapes of 2,000 and 2 pebble shapes of 320; far 180 triangles each, in up to 16 tiles (`garden_wild.js:63-64`, `scatter.js:37-48`). SEEN; the triangles are 20 x (detail + 1)^2.
- **Far total:** about 2,400 boulders were counted, 1,926 of them under 2 pixels from the hub (`framerate_swarm_2026-12-23/3_shapes_far_and_plants.md:43`). With perhaps 2,500 large ones: about 0.35 M triangles, against 0.8 M today. GUESS until counted on the real land.
- **Why uncut far lists:** for the palms, one list took back 0.50 of 0.51 ms of script and cost 0.02 ms on the card (`handback/p-l404-palms-C_2026-12-23.md`). The loss: a list is drawn even when none of it is in view.
- **Size:** one overall scale, then at most 0.85 to 1.15 along each of the master's own axes. Today's free width and depth would squash the shape. Of the 4 ways to lie, one whose box is near the asked width and depth is preferred, so slabs still come out as slabs.
- **Largest blocks:** 9 m is over three times a 2.5 m master. By the size rule (`scatter.js:84`) about 15 % of fallen blocks pass 6 m. If they look like toys: a sixth master for them only, a stack made from three `stone()` pieces.
- **A big one with small ones at its foot:** each block over 2 m gets 3 to 6 small ones on its downhill side. They need a rule of their own for where they may lie: normal over 0.72, off the roads, not `taken`.

## The placement rule (pure, `outside/rocks.js`)
Input: the rows of `sites()`, `lays.json`, a seed. Output: rows in the form of `kit/list.js`, plus `look` = master x 4 + way to lie.
1. Sort by height, largest first; ties by index. Put them in a grid for looking up neighbours.
2. **Seen together:** two rocks count as a pair if they are closer than **32 x the smaller one's height**, and one is at most 2.5 times the other. (Both then can show at 40 pixels or more in one 50 degree view 900 lines high. My sum.)
3. **Hard rule:** a rock never has the look of any of its 6 nearest pair-partners, asked both ways.
4. **Soft rule:** among the looks left, take the lowest sum over all placed partners: 4 for the same look, 1 for the same master lying another way, each times (smaller height / distance), plus a little for a poor fit to the asked width and depth. The seed breaks ties.
5. **Turn:** if a partner has the same look, the yaw differs from its yaw by 50 degrees or more, as far as there is room; the best of 12 tries. Then the ground's slope as today, and up to 8 degrees of lean.
6. If no look is free, take the cheapest and **count it as a break**. Never fail silently.

**Its test, `app/test/hub-rocks.test.js`, on the baked land and seed 51:**
- No breaks of the hard rule. **Control:** the same count on today's "number modulo 4" rule must find many, or the test is blind.
- Of all pairs seen together, the share with the same look and yaw within 50 degrees is under 1 %; the worst ten are printed with their places. (1 % is a GUESS; set it from the first run.)
- Same seed, same list. Every size inside its limits. Every rock's lowest point is under the ground, also on a 44 degree slope.
- Empty lists give an empty list; a missing or odd `lays.json` is an error that names the master.

## Whose own models change
| place | today (SEEN) | plan |
|---|---|---|
| desert stones, blocks, pebbles | `garden_wild.js:63-64` | replaced |
| alcove, blocks outside | `areas/cliffs/index.js:115-118`: 2 models, up to 23 and 20 copies, turned only round the upright | **replaced for the up to 26 `fallen` ones**, all large. My pick for the easiest twins on the map |
| solar farm's entry | `areas/solarfarm/things.js:94-99`: up to 260 copies of one lump | replaced by the small masters, if he agrees side by side |
| cave | `areas/cave/dig.js:84-89`: 3 models, about 180 copies | stays now: broken roof, lit by the room's own light. Look again after he has seen the rest |
| grandstand litter; stones between the mirrors | `areas/grandstand/floor.js:88`; `areas/solartower/field.js:92-93` | stay: hand-sized, already cheap |
| farm walls, rock faces, cave walls and floor, village slabs in the alcove | made for their place | stay |

## Three helpers, no shared file
| | files | hands over |
|---|---|---|
| **A shapes** | new `tools/blender/stones/` (`fetch.json`, `masters.py`, `masters_still.py`), new `assets/stones/` | five `.glb`, each with `<id>`, `<id>_mid` (300), `<id>_far` (120), one `chip` (20), and `lays.json` |
| **B list** | new `outside/rocks.js`, `hub/garden_wild_grow.js`, new `app/test/hub-rocks.test.js`, `app/test/hub-wild.test.js` | `rocksOf({ rows, lays, seed, normalAt, yAt })` -> rows |
| **C drawing** | `hub/garden_wild.js`, `outside/desert.js` (load the masters beside `land.bin`, line 54; pass `lies(x, z)`, lines 180-181) | the desert with the new rocks |

Fixed before they start: `lays.json` = `{ R1: { size: [x, y, z], lays: [{ turn: [x, y, z, w], box: [w, h, d], sink }] } }`.
**C's fix for the foot:** height over the ground in metres = `P.y - (ground + dx * gx + dz * gz)`, from one more vec4 a copy (ground, gx, gz, h). Both slopes are on the row already (`garden_wild.js:76`). Use it in place of `positionGeometry.y` in both lines. By my count the near stone then has 6 vertex buffers of the 8 allowed.
**Keep as they are:** `aSeat`, the `{ im, idx }` tiles and `gone()`: the desert clears rocks under places through them (`desert.js:271-274`).

## Order
0. Wait for two things: `c-d765-list` in main (or copy its row form), and the new, larger land. That land is to be 1.4 times today's (`packet_d767_rock_2026-12-23.md`), while fallen rock is dealt only from 480 to 2,300 m (`scatter.js:32`). If that range is not scaled with it, many walls' feet get none. Whoever owns `scatter.js` in that lap changes it.
1. A makes the grey sheet of 8. B writes the rule against a made-up `lays.json`. C fixes the foot on today's shapes: the picture must stay the same except for the sand line.
2. The five are picked. A bakes them, B runs on the real `lays.json`, C draws them.
3. Join. Count draws and triangles. Make the pictures.
4. Then one helper: the alcove's fallen blocks and the solar farm's stones.
5. Export, later: the game's tree list only turns and sizes (the map). So 20 upright models, which loses the lean, or rocks joined by place, which keeps it. Prefer joined near the road. Both read B's rows, **after** the places' footprints are taken out (point 6 above).

## What to show the owner, today beside new, same eye and hour
1. The five masters, each on its 4 sides, in the world's own skin.
2. A slope at the walls' feet from 15, 60 and 200 m, at noon and in low sun.
3. The ten pictures of M1, with one question: "can you point at two of the same rock?"
4. The alcove's fallen blocks, seen from its road.
5. For us, not for him: the same ten with each look in a flat colour of its own. Twins show at once.

## The plan is wrong if
- He finds a pair in one of the ten. Add the mirrored five; if he still does, the shapes are too alike, and more rules will not help.
- The new rocks look no better than today's beside them. Then keep today's shapes with the new list, the 4 ways to lie and the foot fix: most of the gain without A.
- The hard rule breaks on the real land. Then rocks stand too thick for 20 looks: thin them, or add looks.
- Draws come out over 22, or a frame at the hub gets longer.
- A rock's outline still changes at 153 to 175 m: then 120 triangles are too few for the large ones.
- A way to lie shows a flat, made-up underside: drop it. Under 3 good ways, replace the master.
