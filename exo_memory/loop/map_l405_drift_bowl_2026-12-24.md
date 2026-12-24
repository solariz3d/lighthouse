# The drift circuit in the bowl, and roads to the race circuit, 07:28 (L, the librarian; for D)

**HIS WORD, 07:37, on the second sketch: "i like the shape for now for the drift. keep it as placeholder, i think i will draw it when we get home on desktop".** So: do not build the drift circuit from the sketch. First on D, give him the bowl from above, large, with the sketch faint on it, to draw on; his drawing is the plan. The roads to the race circuit do not wait for it.

**His words.** The name of his picture, 07:28 (saved, sent as a second copy of the 07:22 one by mistake; found in the folder): "new track location spotted A drift circuit like ebisu with mutiple paths and americanized corners look up carx street drift circuit design circle in blue". 07:29: "also there needs to be roads that connect to the south race circuit".

**Where:** the bowl north of the solar panels. His ring: x -4372 to -3418, z 1628 to 2090, so about 950 by 460 m (traced: `his59_ring` in the lines file). Flat floor 4 to 12 m, cliffs of 200 to 430 m on the west, north and east, open to the south. The east rim road runs along its top; the foot of the east climb and his new road (eastlink) meet at its south-west corner. So it has its way in, and a road above that looks down into it.

**What he will see:** a drift park in a bowl of cliffs, one long lap with other ways through it, wide corners with banks and walls; and from the south loop, roads that turn in at the race track's stand, its lorry tunnel and its far end.

## A first sketch (mine, not his, not looked at by him before 07:35; he may draw over it)
Lines: `loop/map_l405_drift_bowl_lines_2026-12-24.json`, picture `research/scratch_pads_compiled_2026-12-24/keep/land/all_roads/drift_bowl.png`, script `drift.mjs` beside it. Drawn 15 m wide.

| way | length | what it is |
|---|---|---|
| the lap (black) | 1,722 m, tightest 30 m | a run-up along the south, a left-hander of 104 m radius round the east end under the cliff (the American corner: banked, a wall on its outside), a dive to the middle, a left and right, a hairpin at the west |
| the wall (blue) | 372 m | leaves the lap after the big corner and stays out along the cliff's foot, fast |
| the short way (yellow) | 257 m | turns off the run-up early and cuts to the middle |
| the small loop (teal) | 192 m | leaves out the west hairpin |

- **The land gives the stand.** The panels' field lies at 12 m, the floor at 5: a natural bank of about 7 m along the whole south side, looking over the run-up to the cliffs. The east rim road looks down from above 400 m.
- **Way in:** eastlink ends at the south-west corner; the car park and pits go there.
- **A drop on the way round,** the thing Ebisu's south course is known for: my place for it is the dive to the middle.

## What was looked up, 07:29
- Ebisu: seven courses beside each other. South 1.200 km, North 1.155, New Touge 1.500, East 2.061, West 2.103 (Wikipedia). South: a long corner of one radius with a drop at its apex, towards a concrete wall, then wide curves and a hairpin; East has 67 m between its lowest and highest point (low-offset.com/guides/ebisu-circuit).
- The American corner: Irwindale, "a giant bowl", a big left-handed bank (driftenthusiast.com/magazine/odetoirwindale). No page gave its angle or radius.
- **CarX Street: no layout found.** Two searches gave only that the game has drift zones, car-park drift races and mountain drift races. Look again on D, or ask him for a picture of the one he means.
- Not found anywhere: widths, how Ebisu's courses join.

## Roads to the race circuit (same file, `roads`)
| road | length | from, to |
|---|---|---|
| main gate | 268 m | south loop at (-1846,-5550) to the plaza behind the main stand (-1951,-5797) |
| lorry gate | 287 m | south loop at (-1500,-5650) to the stand side of the lorry tunnel (-1651,-5893); the tunnel goes under the track into the paddock, and from there by the pit lane on to the track. **Look first whether the tunnel is open and drivable: `circuit_pits/layout.js` TUNNEL says a mouth under the pit lane, nothing of the far side** |
| back gate | 353 m | south loop at (-3750,-4790) to the outside of the far bend (-3960,-5070) |
All on nearly flat ground, 4 to 17 m.

**Wrong if** he drives the lap and finds one way through it, not four; or the big corner feels like a car park's edge; or he has to leave the tar to get on to the race track.

## His answer to the first sketch, 07:33
"drift circuit is ok, it should fill in more the land closer to the shape of the canyon, and keep distance from the solar farm" · "be tighter and smaller turns but taking up the same size". **The first sketch is overtaken;** its table above stands as history.

## The second sketch, 07:35 (the lines file and the picture now hold this one; `drift2.mjs`)
| way | length | what it is |
|---|---|---|
| the lap (black) | 2,205 m, 17 tight turns | a run-up along the south on a slant, a left hairpin at the east end, then teeth in and out along the canyon's arch, a hairpin at the west |
| the wall (blue) | 481 m | the fast line across the teeth's tops, along the cliff's foot |
| the short way (yellow) | 265 m | turns off the run-up and cuts to the west half |
| the inner way (violet) | 229 m | leaves the teeth halfway and joins the yellow |
| the small loop (teal) | 171 m | leaves out the west end |

- **Off the solar farm:** the tar's middle stays 57 m or more from the field's edge (the first sketch: about 10). No rock within 16 m of the tar's middle.
- **Follows the canyon:** the floor is an arch about 300 m deep in the middle and 250 at the west; the tops of the teeth stand about 25 m off the cliff's foot (`floor.mjs`).
- One turn is 13 m tight, at u 310, v 127: open it to 18 or so. Legs lie 39 m apart at the closest.
- The big banked corner of the first sketch is gone by his word (tighter, smaller). The American part is now the wall line, and banks inside the hairpins.
- He has not seen this one yet when this is written.

## 11:03 on D: he drew it. This overtakes both sketches
- **His drawing:** `research/drift_circuit_2026-12-24/his_drawing.png`; every line of it traced, `drift_his_lines_2026-12-24.json` (6.4 km, both open ends at the way in).
- **HIS, 11:04:** "it doesnt have to be exact since its like, making real roads is natural free hand, but a structured track... dont go off my strict drawing for it, refine it where it makes sense"
- **Refined:** `drift_refined_2026-12-24.json` (18 ways, x and z in metres, a width each), picture `road.png`, made by `refine.mjs`. The lap 1.72 km, 12 m wide; the ways 9 to 11 m; tightest hairpin 14 m to the road's middle. 48 m or more off the solar fence; no ground over 12 m within 14 m of it.
- **What changed from his pen:** the small pocket on the west side is left out; the four small wiggles are one snake of even bends; the two curls are round skid circles; joins run in along the road.
- **Waits for his yes on the shape**, then it goes to the chair. Kerbs on the tight corners are in the picture; walls, banks and what stands round it are not drawn yet.

## 11:08: the refined one lost the magic. This one is along his own lines
- **HIS:** "hmmm yours is good, but some how loses a little bit of magic, like its too organized, idk"
- **Why, mine:** I made every hairpin one size, his curls into circles and his wiggles into a wave. What is uneven in his drawing is what makes it his.
- **Now:** `drift_kept_2026-12-24.json` (21 ways, each point x, z and its own width), `road.png`, made by `keep.mjs`: walked along his ink, eased, opened only where a car could not turn (13 m to the road's middle; three spots still 9 to 11), wider in the tight corners. His pocket, curls and four wiggles are back. The refined one stays as history (`road_first_too_organized.png`).
- **For the builder: keep it uneven.** Do not even out hairpins, widths or gaps.
- Waits for his yes.

## 11:16: smoother, and far more rumble strip. The file to build from, once he says yes
- **HIS:** "the track needs to be smoother where my hand was jagged, also more rumble shrimp" (strip)
- **Now:** `drift_smooth_2026-12-24.json` (same 21 ways, x, z, width), `road.png`, made by `smooth.mjs`: the shake is out, the size of each bend stays; a way that ends on another lies on it and leaves it gently. Rumble strips on both edges wherever a bend is under 62 m, 47 stretches (before: under 26 m).
- **For the builder:** where one way leaves another the line itself still turns sharply in some places (2 to 7 m, all in the west, inside or beside the other road's tar): round those corners of the tar by hand. Elsewhere 9 m or more.

## 11:17: "holy shit too much rumble shrimp, maybe tone it down a little" (his)
- **Rumble strips now:** the inside edge only, where a bend is under 44 m, about 3 m wide in the picture. None on the outside, none on the straight or the fast sweeps. This overtakes the "both edges" line above. The lines themselves have not changed.

## 11:19: "i meant to the TRACK, why only inside rumble strips" (his)
- **Rumble strips now, and this overtakes both lines above:** inside every bend under 44 m, and outside too on the tight ones, under 27 m, where a car slides wide. None on the straight or the fast sweeps. Strays at a joint, on the far edge of another road, are the picture's: leave those out.

## 11:20: he set his own aside and asked for one of ours. This overtakes everything above
- **HIS:** "dangit, u know what i actually dont like what I made, do u think u could just take inspiration from it and make a better one?"
- **Now:** `drift_mine_2026-12-24.json` (8 ways, each point x, z, width), `road.png`, made by `mine.mjs` from the points in `mine.json`.
- The lap 2.96 km, 13 m wide and up to 18 in the tight corners: run-up by the solar farm, the big sweep, a drop into the middle, hairpins of different sizes, a long leg east to the tightest corner (16 m), home. Ways off it: the canyon line (825 m), the inside line past a skid circle, out of the circle to the sweep, the cut; a small curl by the way in.
- 58 m or more off the solar fence. The canyon line passes ground up to 25 m high within 16 m of its middle at the north: look there first, move it a few metres or cut the rock's foot.
- Rumble strips inside the bends under 60 m, outside only at the tightest corner.
- **Waits for his yes.**

## 11:46: the Hall and the Spire (first called the Needle; the race circuit has that name). This overtakes the 11:20 track
- **HIS, 11:40:** "also u didnt add iconic section in the drift course people will remember, currently is a very bland and genericly good track"
- **Now:** `research/drift_circuit_2026-12-24/hall/drift_hall_2026-12-24.json` (8 ways, each point x, z, width); pictures `inside.jpg`, `outside.jpg` beside it (Blender, `hall.py`, on the bowl's real ground).
- **The Hall:** the big sweep is one held bend of 143 m radius in the foot of the sheer east wall, about 265 m under rock: 24 m wide, about 31 m high to the crown of its roof, open to the bowl by arches every 17 m or so, pillars 4.2 m thick. A small kink the other way before it, to throw the car in. The lap is 3.16 km.
- **The Spire:** a 57 m rock spire in the skid circle, foot about 21 m in radius, more where the rock bulges.
- **For the builder:** the rock's front is cut back to the arches, and over the middle of the hall the real ground is low, so rock is added on top there to roof it. The way out of the skid circle now joins the lap before the Hall. Rock at both mouths wants shaping by hand; the picture has seams there.
- **Waits for his yes.**

## 12:02: hills and banks on the drift track, as a model he can ride
- **HIS, 11:55:** "BRO THATS the real racing track, i wanted it to be the drift track [...] SO WE ALSO NEED TO GET THE DRIFT TRACK RIGHT TOO". 11:57: "but i meant an elevation pass and banking for the drift one to be direct".
- **Now:** the same lines as 11:46, with heights and banks: `research/drift_circuit_2026-12-24/hills/gen.mjs` (`Y` metre and height, `BANK` from, to, degrees). 5 to 22 m high, 48 m of climb in a lap.
- The Hall climbs 10 m under an 8 degree bank · the Drop, 12 m down out of it at about 10 % into a 14 degree left · the Bowl, lowest spot, a long right at 16 · the Hills, nearly flat over the top, 14 in the hollow, up again · the hairpin at the bottom, 12 · the skid circle level at 11 m.
- A drift car about 1:39 in the model, 49 to 181 km/h, on the ground all the way. A T-180 leaves it at the top of the Drop.
- **For the builder:** where a way leaves the lap it lies in the lap's own plane until its tar is clear of it, or it rides up over the lap (it did, at the Drop). The cut has a short 18 % pitch and the inside line one of 15: ease them.
- **Waits for his yes.**

## 12:08: panels between the roads, and the paddock by the way in
- **HIS, 12:01:** "get this, solar panels inbetween some of the areas in the track. There can be other props and buildings too, maybe with a little service road, and small parking area." **12:02:** "the little loop on the west side of the track makes no sense, make that like the building and parking area, right by the entrance".
- **Now,** all in `loop/map_l405_drift_line_2026-12-24.json` (lap, ways, hall, panels, lanes, paddock) and on the same page, https://claude.ai/artifact/X3HfZCcoxjQU7A74YGkewg :
- **The curl is out.** In its place, 66 by 42 m, by the way in: six garages, a glass clubhouse with a terrace, a timing tower, a tyre shop, containers, parking for 28 under a shade of panels; a gate to the way in and one to the track, the tyre wall open there.
- **Panels:** 196 tables in the flat fields between the roads, 110 in a fan that bends with the Hall, seen through its arches. 9 m or more from any tar. The hills stay bare, so one sees the next corner.
- **Service lanes:** one along the strip by the start straight, one off the skid circle's way out to the fan's hut. Lamp masts, a judges' tower between the Bowl and the inside line.

## 12:12: the joins made smooth, in the plan and not only in the picture
- **HIS, 12:05:** "some of the track isnt like smooth from the concept, it will be fixed for final right"; his second picture's name: "weird hill on the right side circle look at the geometry entering the track its too steep".
- **What was wrong in the plan:** the cut and the cliff road met the lap at a hard angle, and side roads took the bank's slope on past the lap's edge, so they climbed over its back. Now they peel off along the lap, take its height at its edge, and end inside its tar. The cut's steepest is 12.6 % (was 18.3), the cliff road's 10.2 %. The line file holds the new roads; it stands above the metres written earlier.
- **For the builder:** one surface at each join, no lip between side road and lap, one verge round the outside, no line painted across. The model still has small notches in the verge where a road ends. The inside line still climbs 15.8 % at its steepest: ease it.
- **Wrong if** a wheel feels a step going from any side road on to the lap, or a side road still rises over the back of a bank.
- **HIS, 12:06:** "can assetto even load in a map as big as ours". From `research/world_into_assetto_2026-12-23.md`: size is not the problem with the patch on (draws to 20 km, corrects the shake far out); pieces, draws and pictures are. Not yet run in the game.
