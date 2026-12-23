# Build plan: the places along the new roads (2026-12-23)

Town, three gas stations, motel, drive-in, lookout, and the dam's power station. Written from reading only: nothing was built, run or drawn.
Marks: **SEEN** (file:line), **READ** (page opened, or its text pulled out of the PDF), **SUMMARY** (a search's summary, page not opened), **GUESS** (mine). A size with no mark is a GUESS.
Short names: `W` = `C:/consonance-scratch/e-d765-base/app/home/world`; `NET` = `C:/consonance-scratch/o-d767-net/app/home/world/outside/network.js` (not final); `DAM` = `C:/consonance-scratch/p-d767-dam/app/home/world/areas/dam/shape.js`; `MAP` = `loop/map_ring_drive_and_dam_2026-12-23-L.md`.

## 1. What binds the work
- His: town and houses "one section big together"; stations "like two or three, with their own unique designs and layouts, not to walk in, just drive around"; "a motel, with parking space, just focal points where people can meet up to take pics". SEEN `librarian/2026-12-23.laptop.md:81`. So: no interiors, room to drive round everything, one picture spot in each place.
- His: "do it right for next maps and all parking spaces". A bay is 4.2 x 6.9 m, the lane between rows 7 m. SEEN MAP:98, NET:17.
- His: ground first. Nothing here sets a height; all of it is read from the finished land (G4). SEEN MAP:134-136, 152.
- The drive-in is not his word: the map calls it "my drive-in" (MAP:81). He has seen it on the pages; he has not asked for it.
- No interiors means windows that hold a picture: dark glass with sky by day, some lit after dusk. It exists: `windowMaterial`, SEEN `W/areas/lines/index.js:48`.

## 2. Five faults to settle before shapes (they belong to the network and the loader, not to a place)
| | fault | what is asked |
|---|---|---|
| F1 | The flats have no way in. No row in ROADS reaches a station, the motel or the drive-in; the rim road passes about 32 to 66 m from their edges. SEEN NET:102-128, sums mine | Two mouths for each, 9 m wide, as ROADS rows with a `y`. The land is cut for them |
| F2 | The lookout's road stops short. It ends at r 1905, v about -35; the flat's back edge is at r 1861 with a blend of 12 m. SEEN NET:86-88, 127; sum mine. The line is still being tried on the new land | The road ends ON the flat. A test: last point of the road inside the flat |
| F3 | The town has one street. 760 m of width cannot be filled from it. SEEN NET:109, 123 | Four side streets and two back lanes, 7 m wide, same file |
| F4 | The dam makes no power for anybody: four lines, none from the dam. SEEN `W/areas/links.js:42-47`. T5 asks that every lamp follows a wire back to a plant | One big line, station to substation; one line of wood poles from the substation to each place |
| F5 | The areas' test allows exactly nine names, and none within 1,540 m of the hub. SEEN `app/test/hub-areas.test.js:16, 25`. Five of the eight places stand nearer than that | The places are a second list with its own test (section 7). The nine stay as they are |

## 3. The town (NET:123: bearing -95, 1,100 m out, 760 across x 460 along, rising 0.018 along the street)
**Why here:** inside the river's bend, 65 m from the water, 1.4 km from the substation (SEEN MAP:124). It is where the people who run the dam and the plants live.
**The gift of the site:** the street's line, heading 85, points at the hub (-95 + 180; SEEN NET:72). Whoever drives down main street has the hub at its end. Keep that end open: no arch, no tree, no wire across it.

**Its feel: he has not said (MAP leaves it open, laptop note :89). Two options.**
- **A. The old mining town that stayed.** Brick, stone and false fronts of about 1905, high parapets, painted walls gone pale, one tall corner hotel, wooden houses climbing behind. Half the shops shut, the lights on in the rest.
- **B. The dam builders' town.** Planned at one time, about 1935: low plastered blocks, deep arcades over the walk, straight rows of small houses, clean and kept. The real one was built for the workers on a dam (READ https://en.wikipedia.org/wiki/Hoover_Dam).
- **Recommended: A.** The motel, two stations and the drive-in are already mid-century; an older street gives the map a second age. Its fronts all differ, which hides a shared kit; B's sameness would show it. I would change to B if he says the town should look cared for.

**Sizes**
- Lots 30 ft x 100 ft, so 9.1 x 30.5 m; long narrow blocks one lot deep; most houses one storey, plain rectangles, wood, adobe or local stone; fronts up to five storeys. READ https://shpo.nv.gov/uploads/documents/64000532_-_Tonopah_MRA.pdf
- The street, front to front, 26.6 m: road 11 (SEEN NET:109), a parking strip of 4.2 each side (a place every 8.5 m), walks of 3.6. The walk is near a modern code's 12 ft (SUMMARY).
- Core: two blocks on each side, each of eight lots (73 m), a 12 m cross street between: 158 m, 32 fronts. One storey 5.5 m to the parapet, two 9.5, hotel four storeys 16 m on a double lot.
- Houses: 44, each 7.5 x 11 m, ridge 5 m, on lots of 15 x 30, in four groups off the side streets. Edge lots left empty: a foundation, a trailer, a yard of machines.
- The town falls 8.3 m along the street (0.018 x 460). Each front steps down with its lot, so floors stay level.

**Set piece:** the corner hotel with letters on a roof frame, and a riveted water tower on four legs, 28 m, seen from the hub's side.
**Smaller things:** awnings, a shut picture house's sign, benches, hydrants, letter boxes, a bank with columns, a church with a short spire, a ball court, dogleg wires, two parked pickups.
**Wear:** old painted wall letters under newer paint; brick pale at the foot from salt; walks lifted at joints; sand drifted against the west kerbs; roofs patched in three colours.
**Light:** noon sun runs down the street; at three it comes from bearing -47 and falls on the fronts that face west. SEEN `W/areas/plan.js:6`. Hotel, bank and best signs go on that side. Night: a third of the windows, 6 neon signs, lamps every 30 m, no lamp at the hub end.
**Picture spot:** the middle of the cross street, car side on, hotel left, hub at the end.

## 4. Three gas stations (each flat 110 x 60, SEEN NET:124)
The kinds are the history of the thing, so no two are alike: small house with a roof over the pumps; streamlined "oblong box" with bays, enamel or stucco, flat roof; and from the 1970s a great free-standing canopy with a booth. READ https://www.parks.ca.gov/pages/1067/files/us%20highway%2066%20in%20california%20mpd%20draft%20nr.pdf (section E, pp. 66-67)
Shared figures: canopy underside 14 to 16 ft, up to 18 for trucks, so 4.3 to 5.5 m (READ https://newimagecanopy.com/how-tall-are-gas-station-canopies/). Pump islands at least 6 in high and 10 ft from any building; vents at least 12 ft (READ the Clark County fire guide, https://www.clarkcountynv.gov/adobe/assets/urn:aaid:aem:17bd39e1-faf4-4d17-b106-313bf1bbda5f/original/as/FPG-Motor-Vehicle-Fuel-Dispensing---DRAFT.pdf). Canopy bays 24 ft, 7.3 m (SUMMARY). Lanes beside pumps 7 m, for a T-180.
| | West (17, 1,600 m) | Town (-56, 1,440 m) | East (166, 1,470 m) |
|---|---|---|---|
| why there | the road to the nuclear plant leaves the rim road here: lorries | last fuel before the narrow way to the base | the road to the solar farm leaves here |
| kind | haulage stop, 1970s: one great flat canopy 44 x 14.6 m, underside 5.5, six columns, booth 9 x 5 | house with canopy, about 1930: 7 x 9 m brick, steep roof, canopy 7 x 7, two old pumps, one shed bay | streamlined box 18 x 9 with two bays, and a folded roof 24 x 13 flung up to 7 m at the front |
| set piece | the lit ceiling: a sheet of white light from 1 km | the tall chimney and a painted wall | the roof's edge in one neon line; four charging posts under old solar glass |
| smaller | tyre stack, air tower, tank farm, weigh plate, flood mast | ice chest, water barrel, hand-lettered boards, dead vine | phone box, oil racks, planter, round clock |
| wear | diesel black at the lanes, dented fascia, one panel out | bricks gone pale, tin roof lifted, sand in the shed | enamel chips with rust under, sun-dead red |
| bays | 6 cars, 3 lorries | 4 | 8 |
| front lit | morning to noon | all day | morning; at three it stands black against the sun |
All signs are invented names and shapes. No real maker's colours in a real maker's pattern.

## 5. Motel, drive-in, lookout
**Motel** (118, 1,464 m; flat 150 x 80; NET:125). **Why:** about 200 m clear of the gate's track where it meets the rim road, on the way to the grandstand: beds for race days (sum mine from `W/outside/land.js:15-20`).
- Real plans: L or U, one or two storeys, stucco on frame or block (READ the Highway 66 study above). One is fifteen units in two wings, a broken L, office alone in the paved court (READ https://npgallery.nps.gov/GetAsset/5b0f73ed-6262-4e6d-a31a-6f1655926b14). One has a 50 ft court and pairs of garages between pairs of rooms (READ https://npgallery.nps.gov/GetAsset/d5ec9b2d-450e-4207-91e5-18a60c0c67ab).
- **Ours:** one storey, one room to one bay: rooms 4.2 m wide, so every door has its car. Long wing 14 rooms, 59 x 8 m; short wing 7 rooms, 30 x 8 m; roof 3.2 m, walk roof 2 m deep; court 27 m wide, not 15, because two rows of our bays and a lane need 20.8.
- **The flat faces away from the sun.** Heading 118 is north by east; the winter sun stands at -90 at noon and near -47 at three (SEEN `W/areas/plan.js:6`; about -133 in the morning by mirror, GUESS), so a front on that side is dark all day. Lay the long wing along the 80 m depth, doors facing west: it takes the low sun. The short wing closes the back, in shade, where the neon reads by day.
- **Set piece:** the road sign, 15 m, an arrow over a leaning board. A known one is 50 ft, of 1959 (SUMMARY). **Smaller:** office with a tilted roof over glass, empty pool with a slide and leaves in it, ice machine, metal chairs, one palm. **Wear:** every door repainted at another time, a wet mark under each air box, two dead letters in the sign. **Night:** sign, office, five rooms, a bulb at each door.

**Drive-in** (-143, 1,410 m; flat 180 x 130; NET:126). **Why:** between the town and the foot of the mountain road, on flat ground, dark at night, its back to the rim road.
- Real ones: screen 40 to 140 ft wide, top up to 75 ft, its back a billboard, a blade sign at the road, 100 cars at the least, ten acres for 500 (READ https://npgallery.nps.gov/GetAsset/0b715865-ddcd-4d86-b3c5-4ec6c8176b1e). A small one: 60 x 35 ft, 170 cars, half rings round the screen, low snack and projector house in the middle, ticket booth on the way in, low stone posts before a strip of lawn (READ https://npgallery.nps.gov/GetAsset/7bd978e7-93fe-4009-a6b1-3102c67f3216).
- **Ours:** screen 28 x 12 m, foot at 4.5, top 16.5, leaning forward 5 degrees, at the flat's outer end, facing the hub. Its lit side is seen from the hub at night (1.1 degrees wide); its painted back greets the rim road. Five rings at 45, 60, 75, 90 and 105 m, 80 degrees wide, two aisles: about 105 cars. Each ring raised 0.35 m at the nose. Snack house 14 x 8 x 3.4 m between rings 2 and 3.
- The sun reaches the screen only after three, at a slant, so by day it is a pale blank with stains: right.
- **Smaller:** speaker posts, half without speakers; swings under the screen; string of bulbs; tin fence. **Wear:** panels of the screen replaced in whiter white, weeds in the outer ring, ruts.
- **Night:** a slow film of our own stills (hub, canyon, cars in marble), one 512 x 220 picture changed every few seconds. Its light on the first two rings is one lamp whose colour follows the picture. No film by anyone else.

**Lookout** (on the mesa, flat 148 x 66 at 304 m; NET:127). **Why:** the road ends where the whole map opens: hub, Ring, river, dam.
- Front row along the edge, noses out: 26 bays in three groups; lane 7 m; second row 20 bays, 1.0 m higher so it sees over the first. **T3 holds only if** the wall is under the eye at 1.2 m (SEEN MAP:127): wall 0.46 m, as the old 18 in walls of a mountain parkway (READ https://npshistory.com/publications/highways/shenandoah/shenandoah4.htm), with a thin rail to 1.05.
- **Set piece:** a round stone terrace, 14 m, pushed out past the wall, with a map table and two coin telescopes. **Smaller:** a stone and timber shelter 9 x 5 m, a water trough, steps to a lower shelf, wind-bent trees, a turning island with rock left standing. **Wear:** wall stones reset in paler mortar where a car hit; rubber in arcs; stickers on the rail.
- **Night:** nearly dark on purpose: knee-high lamps at the wall, one in the shelter. The view is the light.

## 6. The dam's power station (belongs to the dam's place, not to the roadside kit)
- **Plan, set by the dam's builder:** two wings 30 x 258 x 44 m, a block 38 m high between them at the toe, bays of 14 m, a pool of 140 x 210 between. SEEN DAM:20, 25. The model: wings 650 ft (198 m), a U, 17 main turbines (READ earlier, `research/fountains_drives_and_dams_2026-12-23.md:10`). Ours are about 1.3 times as long, as the dam is.
- **Why:** the water comes down there; the road ends there; the big line starts there (F4).
- **Set piece:** two walls of tall windows, 16 bays each, standing double in the pool, with the dam over them. **At size:** eight units a wing, so eight transformers on the 15 m deck before it, a travelling gantry 18 m high on rails, sixteen draught gates in the water wall.
- **Smaller:** doors 2.3 m, a stair tower, rail and lamps along the deck, a service road and 12 bays, wire towers bolted to the rock leaning out over the wings. **Wear:** white lime runs under each joint, a dark tide line, rust under every bracket. **Night:** all windows of one wing, half of the other; boiling water lit from the deck.
- Transformer, breaker, gantry and wire strings are taken from `assets/lines/yard.glb` as they are (the shapes are listed in `tools/blender/lines/yard.py:1-6`).

## 7. One kit, and how it stays cheap
**The parts are shared in the workshop, not in the frame.** Every shape times every surface times every tile is a draw (SEEN `W/kit/place.js:76-82`), so 40 loose window and door parts would cost hundreds. Instead a Python module builds walls, windows, doors, awnings, parapets, roofs, kerbs, signs; each place's script assembles buildings from it and **joins each block into one shape per surface**.
- **At most six surfaces in all:** `painted`, `adobe`, `concrete`, `timber`, window glass, glow. Brick is the one new scan (CC0), for town and station town. Ground: `asphalt`, `gravel`.
- **One change to the kit:** today another colour is another material, so another draw. Add a colour number per vertex into a table of 16: the shape's fourth colour channel is carried and not read (SEEN `W/kit/place.js:38-40`, `W/kit/surface.js:93`), and the loader drops any other extra data (`place.js:53`), so it goes there. And take a copy's tone from its place, not its number in the list (today `hash(instanceIndex)`, SEEN `W/kit/surface.js:111`, which shifts when copies are skipped). *Proof: a surface that does not use it gives the same shader text as before.*
- **Street things, used by all, one file:** road lamp, wood pole with its arms, sign post, bollard, kerb end, bin, bench, hydrant, fence panel, three parked cars of our own shape, wheel stop. One master each. The roads' lap uses the same lamp and pole.
- **What hides the kit:** no two neighbours with the same parapet and window; each place owns its set piece and one surface colour nobody else has.

**Budget.** A whole view can hold about 250 draws if the frame is to fit 2.8 ms, and a draw costs 7.9 microseconds today (SEEN `loop/framerate_swarm_2026-12-23/9_critic_our_code.md`, "What has to be true for 2.8 ms" and the script table). All figures below are my caps, none measured.
| place | near: draws / triangles in view | far: draws / triangles | swap, m from its middle | sun shadow |
|---|---|---|---|---|
| town | 90 / 350 k | 3 / 12 k | 700 | 2048 |
| station west, town, east | 30, 24, 28 / 70, 45, 60 k | 1 each / 2 k each | 350 | 1024 |
| motel | 32 / 70 k | 1 / 3 k | 350 | 1024 |
| drive-in | 26 / 50 k | 2 / 2 k | 400 | 1024 |
| lookout | 22 / 50 k | 1 / 1.5 k | 300 | 1024 |
| power station | 45 / 120 k | 3 / 8 k | 900 | 2048 |
- From the hub all are far: 13 draws, about 33,000 triangles, 0.10 ms. Near, the town is 0.71 ms: a quarter of the frame, the dearest thing here. Two are near at once only on short stretches: town with its station (906 m apart) or with the drive-in (1,059 m), 120 draws at most.
- Far shape: one mesh, walls and roofs as boxes, colour and shade baked in the corners, windows as one glowing strip that follows dusk. Not in the hub's mirror.
- **Lamps:** a place may light with 12 at most (SEEN `W/kit/shadow.js:41`). The rest are glow and a painted pool on the ground. The town is the test of that.
- **Files:** the assets folder is about 78 MB; the cap is 90 (SEEN `tools/hub-assets.cjs:19`; `du`, rounded). All of this must fit about 8 to 10: town 3, power station 1.5 (in the dam's folder), street and kit 1.5, the other six 0.5 each. If it does not, raising the cap is a decision to report, not to slip in.
- **For the game:** the same lists and shapes; each place at most 40 meshes, town 100, hidden past its swap; the drivable ground a separate plain mesh. The game's near world was proposed at 300 meshes (SEEN `loop/framerate_swarm_2026-12-23/10_the_game_at_360.md`, section 4). Not tried.

## 8. Files, one owner each (paths under the app's repository)
| helper | owns |
|---|---|
| 0 list | `areas/places/plan.js` (reads FLATS, adds why, swap, footprint; no second copy of a place's spot), `areas/places/index.js` (a second call of `loadAreas`, which already takes its own plan and modules, SEEN `W/areas/index.js:60`), the one line in `outside/desert.js:269`, `app/test/hub-places.test.js` |
| 1 kit | `kit/surface.js` (the colour table only), `tools/blender/roadside/_parts.py`, `tools/blender/roadside/street.py`, `assets/roadside/`, `areas/places/dress.js` (glass, neon, painted lamp pools) |
| 2 town fronts | `tools/blender/town/fronts.py`, `assets/town/`, `areas/town/index.js`, `layout.js` |
| 3 town houses | `tools/blender/town/houses.py`, `areas/town/houses.js` (helper 2 runs the asset command for both) |
| 4 stations west and east | `areas/gaswest/`, `areas/gaseast/` and the same names under `tools/blender/`, `assets/` |
| 5 station town and motel | `gastown`, `motel`, the same three folders each |
| 6 drive-in and lookout | `drivein`, `lookout`, the same three folders each |
| 7 power station | `areas/dam/station.js`, `tools/blender/dam/station.py`, `assets/dam/station.glb`. The dam's builder adds the one call in `areas/dam/index.js` |
The network's owner alone edits `network.js` (F1 to F4). A helper who needs ground asks for it there.

## 9. Order
1. F1 to F5 answered. The list and its test (0). The colour table and grey `_parts.py` (1).
2. **Shapes:** every place as plain grey blocks at true size, placed from `layout.js`, with bays, mouths and set piece. This is the far version as well, so nothing is thrown away if the land moves.
3. One picture of each from the car, from the road and from the hub. The town's feel goes to him with these: A and B as two pictures of one block.
4. After his yes to the bare land: one finished piece first, the motel's long wing, through kit, light, night and cost. It sets the bar for the rest.
5. Detail in the others side by side; then wear; then night; then small things. After each pass someone who did not make it names the three weakest things (SEEN `loop/map_hub_world_all_out_2026-12-22-D.md`, A2).
6. The cost sheet, places on and off in pairs, before any is kept.
Can start now: 0, 1, all grey shapes, the power station's shape. Must wait: final heights, ground paint, footprints for the desert's plants.

## 10. What would prove it wrong
- **P1** Every bay is at least 4.2 x 6.9 and every lane 7 m. *Test over all layouts, red on one road-car bay.*
- **P2** A path 7 m wide goes in one mouth, round every building he can drive round, and out of the other. *Test, red on one bollard in the way.*
- **P3** Nothing floats or sinks by more than 5 cm (G4). *Test on the new land, red on one moved house.*
- **P4** Each lamp and lit window follows a wire to a plant (T5). *Test, red on one cut wire.*
- **P5** Caps of section 7 held, read from the renderer's own count. Far places over 0.2 ms from the hub, or the town over 1 ms near: cut before detail goes on.
- **P6** He sees the same window or front twice in one still of main street: the kit shows.
- **P7** From the lookout's front row, eye at 1.2 m, wall or land hides the hub.
- **P8** The swap can be seen from a moving car.
- **P9** A place could be lifted out and nobody would miss it: its reason was only on paper.
- **P10** The town reads as a film set: fronts with nothing behind. Every block needs backs, a lane and roofs, since cameras fly.

## 11. Weakest, and not found
- **Triangle and draw caps:** none has been measured. The town's 90 draws hold only if the joined blocks and the colour table work.
- Not found with a page to cite: motel room width, main street's true width, column spacing of a great canopy, length of a pump island. Those sizes are mine.
- The winter sun is the only sun the plan file describes; summer light on the motel was not worked out.
- Not opened though wanted: the parkway's drawings and a power-station entry that gives each wing as 55 ft wide and 75 high (SUMMARY); that would make ours 1.8 times as wide and 1.9 as high for 1.3 the length. A look at the first picture should say whether it is too stout.
