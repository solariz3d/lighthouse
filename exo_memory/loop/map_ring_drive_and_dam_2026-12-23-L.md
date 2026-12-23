# Map: the Ring fountain, the short drive, a larger canyon and a Hoover-size dam (L, 2026-12-23)

Written by the librarian. Pictures are his to look at; nothing of this is built in the hub. It comes after D760 has landed and after the cost sheet of `loop/plan_world_fast_first_2026-12-23-L.md`.

## READ FIRST
1. His words, whole: `librarian/2026-12-23.laptop.md`, the lines at 02:02, 02:04, 02:1x, 02:15, 02:20, 02:21.
2. `research/fountains_drives_and_dams_2026-12-23.md`: the sources, and what was not read.
3. `loop/drive_and_dam_concept_2026-12-23/README.md`: the scripts that made the pictures.
4. `research/fast_worlds_hub_and_game_2026-12-23.md`: what a mesh and a light cost.

## Decided by him
- **The Ring**, out of four. In its loop, the real cars: Mach 6 at the top, GRX on the right, Type A on the left, seen from the drive. In realistic marble.
- **The drive is shorter:** 760 m was too long. The pictures now show about 450 m; the figure is mine, his to change.
- Not decided: how much larger the canyon, and the new dam. He has the page.

## Checked
- **The cars:** `kn5car.js` reads all three. 52,490 / 159,284 / 55,884 triangles. The Type A's model file is byte for byte the Fumee's; its own info page says it shares the bodywork. So the picture is right.
- **Other people's models never go into a repository.** The bays already read the player's own installed cars; the statue does the same and puts marble on them, with a plain shape of ours when a car is not installed.
- **Why the dam looks small:** 108 m tall, 496 m across, in rock about 320 m high (`areas/dam/index.js:16`; `t/` profile by `prof.mjs`). Hoover: 221 m tall, 379 m across.
- **The panels in front of the dam are the farm's shade roofs** (`areas/farms/index.js:88`, dark blue painted metal), not solar.
- **A whole new canyon takes about 9 s** (`tools/hub-land.cjs`).
- **The rock's shape survives a larger scale.** Everything times 1.4 (heights, widths and small breaks): middle height 318 to 431 m, skyline from the hub 7.0 to 9.2 degrees, cliff share 22 to 29 %. It looks better than my own redraw with one more ledge, whose walls by the dam came out too plain.
- **The land file stops at 451.5 m** (`outside/land.js`, `H_LO -40`, `H_STEP 0.0075`, 16 bits). At 0.01 it holds 615 m.
- **The lake leaves over a low pass** at 210 m in the redraw, 202 m in the times 1.4, 234 m today (`spill.mjs`). A 221 m dam wants about 232 m.
- **The gate's road is not straight:** it swings up to 85 m (`outside/land.js:15`). The drive replaces its first 690 m, or joins it.

## Must do
- **D1** From the hub's gate and from the drive, the Ring frames the hub, and the three cars are known at a glance from 60 m. *Wrong if he cannot name one from the drive's last third.*
- **D2** The drive's two far ends stop clean, so pit lane and service road can join later without touching the drive.
- **D3** The fountain costs nothing when it is out of the frame, and its cost in the frame is on the cost sheet before it is kept.
- **D4** The dam stands about two thirds up its walls or less, about 1.7 times as wide as tall, with a power station in a U at its foot. *Wrong if he still says it looks small.*
- **D5** No water stands above a pass: `spill.mjs` run on the new land says the lake stays in.
- **D6** Every place that touches the rock is looked at again on the new land: cliff homes, cave, grandstand, base, solar tower, aqueduct head, farms' high channels, roads.
- **D7** The farm's shade reads as cloth, not as panels.

## Standard way, and prior art here
- Fountains in real time: drops as sprites on a thrown path, sheets as moving textures, rings on the pool; no fluid is solved. The dam's valves already do it (`areas/aqueduct/water.js`).
- Goodwood's yearly sculpture is the closest thing to the Ring: real cars, held by the wheels, on a road in the air.

## Wrong if (the whole)
The dam gets bigger and the world gets slower or loses something he likes.

## The river, the bridges, the town and the houses (his, 02:41 and 02:43)
**The river after the hub, the town's place and the mountain road were changed by him at 03:14: the last section of this file replaces them.**
His words whole are in `librarian/2026-12-23.laptop.md`. The town and the houses are his "maybe", for when the road network is fleshed out.

**Checked on today's land (`river2.mjs`):**
- The ground helps from the dam to the hub: 22.0 m at the dam's foot, 11.2 at the farms, 2.1 at 900 m, about 0 by the hub. The base's dry lake is at -12.
- A river 7.4 km long: 0.73 % from the dam to the hub (3.1 km), 0.22 % from the hub to the lake (4.3 km). It falls at every point, 0.12 % at the least.
- **It does not help after the hub:** the ground rises to 4 to 6 m, so the water would lie 9 to 15 m down. The land tool has to lay a wide shallow valley there, sloping to the lake. This goes in with the larger canyon, in one new land.
- It crosses the drive 345 m from the hub's middle, the ring road twice, the road to the dam twice, the narrow way three times, and passes under the aqueduct. The road crossings on the narrow way and the dam's road can be cut by keeping the river on one side.
- Town: bearing -74, 1,300 m out, 4.6 m high, 3.3 m of rise across 300 x 200 m, 238 m from the ring road. Houses: bearing 138, 1,330 m out, 4.1 m of rise.
- The lake at the base holds a runway: the river must end away from it. Not looked at.

**Must do**
- **R1** The water falls at every point from the dam to the lake, and stands below the ground beside it. *A test on the land and the river's line, red on a planted flat metre.*
- **R2** The land slopes to the river on both sides, so it reads as a valley and not as a ditch.
- **R3** The Ring rises into view as you cross the drive's bridge.
- **R4** Every road that meets the river has a bridge, or the river goes round it.
- **R5** The river costs nothing out of the frame, and is on the cost sheet.

**Order:** one new land for all of it (scale, dam's canyon, the lake's pass, the river's valley), then the dam and the river, then the drive and the Ring, then roads and town.

## The roads, the mountain road, the town, and the Ring's water (his, 02:54 to 03:07)
His words whole are in `librarian/2026-12-23.laptop.md`. Pages, his only: "The hub's driveway" and "The roads round the hub".

**Decided by him**
- The drive ends right after the bridge; the regular roads start there. In the pictures: a planted roundabout, about 330 m from the gate. The road to the grandstand, two roads along the river.
- Town and houses are one big section together. No houses elsewhere.
- Two or three gas stations, each its own design, a motel with parking: driven round, no interiors. Focal points to meet and take pictures.
- A road up the canyon, hairpins in the Japanese manner, a dead end at a park with a car park.
- Street lights along the roads, ditches, and power lines that carry the power where it is needed.
- **The Ring's water runs down the road of the loop, held to the curve, into the pool.** Nothing falls free from the loop.

**Checked on today's land**
- **No wall in the canyon takes a road.** `touge.mjs`: 4,302 flat places over 110 m; none is reached at 9 % with under 5 m reshaped; the least is about 195 m, the cliff band itself. So the land tool makes a slope for it.
- The site: bearing -154.5, a mesa 300 m high, 1.8 km out, in the gap where the ring road is missing (it runs -116 to 158). From the head of the slope the line of sight is clear to the hub, the dam, the nuclear plant and the river.
- The road as drawn (`drive5.py`): 3,965 m, 298 m of climb, 8.0 %, 13 legs 33 m apart, turns of 16.5 m. That is a slope of about 33 degrees, the lie of fallen rock.
- Closing the ring road: 2.3 km, no ground over 6 m.
- Town: bearing -76, 1,240 m out, 760 x 460 m, 8.5 m of fall. About 1 km from the substation (bearing -38, 1,600 m).
- Pads under 2 m of rise: stations at 17/1,600, -56/1,440 and 166/1,470; motel 110/1,470; my drive-in -142/1,600 (bearing/metres).
- Power: four big lines are there (`areas/links.js` LINES, 10.3 km, pylons 170 to 200 m apart), solar farm, tower and nuclear plant to one substation, then the hub.

**Standard way**
- Irohazaka: 48 hairpins on two one-way roads, about 440 m of climb, a car park and lookout part way up. https://www.mlit.go.jp/tagengo-db/en/R2-00023.html, from a search's summary, the page not opened.
- Hairpin radius 14 m at least, 16 preferred: https://docs.nzfoa.org.nz/live/nz-forest-road-engineering-manual-operators-guide/earthworks/forming-road-corners-and-in-bends/, from a search's summary, the page not opened.

**Must do**
- **T1** The land and the mountain road come from one line, so the road lies on the ground everywhere. *A test along the road: ground never above it, never more than 0.3 m under its edge.*
- **T2** No grade over 9 %, no turn under 15 m. *On the line itself.*
- **T3** From the driver's seat, parked in the front row, the hub is in view. In the picture the edge hides it: the car park must sit some metres above the last leg.
- **T4** (03:14: only the corner turns can be seen from the hub now) At night, from the hub, lamps show the road is there.
- **T5** Every lamp and every station follows a wire back to a power plant. *A test over the lines' graph, red on a planted loose lamp.*
- **T6** Every ditch runs downhill to the river. *A test, red on a planted flat metre.*
- **T7** About 700 lamps, and only the nearest few light the road; the rest are a glow. Their row is on the cost sheet.
- **T8** The Ring's water: no part of it leaves the road's surface before the pool, seen from the drive, from inside and from the air.
- **T10** (his, 07:07 and 07:10: "do it right for next maps and all parking spaces", "there are multiple parking lots on desert too") Every car park here is drawn for a T-180: a bay 4.2 by 6.9 m or more, a lane of 7 m between rows. That is the motel, the two or three stations where a car stops, the drive-in, and the car park at the head of the canyon road, whose flat ground must be cut for that size from the start (G1 holds it). *A test that reads the bays of every place, red on one planted road-car bay.*
- **T11, settled by his drawing** (07:21: "also braindead i just realized looking at the fountain monument, the road goes right into the center pool fountain lol"; 07:33, a marked picture whose own name says it: "put the water where the red is so the road can go straight through then make the yellow lines the same level as the straight so if you drive in the circle you can get back onto the straight"). **The road goes straight: up the middle of the drive, through the loop, to the hub.**
  - Red: the two side roads of the drive (x 8 to 16 m each side, `drive6.py:296`) become two long pools with their jets; the long pool between them (x -5.9 to 5.9, `:314`) becomes the road. The bridge then carries one road in the middle, not two at the sides (`:300-305`).
  - Yellow, at both places where the circle meets the straight: the white kerbs (`:308`, x 7 to 7.9) stop at the round pool's wall, and road and circle are at one height there, so a car on the circle can turn on to the straight. Today the deck still comes down across the circle's lane (0.66 to 0.035 m between 35.5 and 46.5 m out).
  - Blue: the two edges of each crossing; between them all is road.
  - **Mine, wrong:** at 07:22 I took it for the round pool under the loop and leaned to taking the middle road away, the opposite of what he wants. The round pool stays as it is, in two halves.
  - *A test on the land and road file: a line down the middle of the drive from the bridge to the hub's gate is road all the way, never water; and round the circle no step over 3 cm at either crossing.*
- **T9** At least six idle shots of the drive and the Ring land with them (`drive5.py` views i1 to i6).

**Wrong if**
- The mountain road looks like a ramp someone built and not like a road that found its way up.
- He drives it once and never again.

**Order:** one new land (scale, dam, river's valley, the mountain road's slope), then the dam and the river, the drive and the Ring, the roads with lamps, ditches and lines, then the town and the places.

## The river out by the gap, and the road along the mesa's side (his, 03:14, two drawn pictures; replaces the river after the hub, the town's place and the slope)
His words and what the lines show are in `librarian/2026-12-23.laptop.md` (03:14). Same two pages.

**Decided by him**
- The river does not go to the base. It goes round the town, below the lookout, down the side of the solar tower's plain and out of the canyon by the south-east gap.
- The mountain road runs in long legs along the side wall of the mesa, round the front corner, and not up its front.

**Checked on today's land**
- `river3.mjs`: 12.0 km; dam to hub 3.0 km at 0.76 %; hub to the way out 9.1 km at 0.05 %, 0.04 % at the least. That is nearly flat water: it must look like it moves by its surface, not by its fall. After the hub it stands 5.5 m below the ground on average, 29 m at the ridge in the gap (-3896, -3970): a short gorge, or the land tool lowers the ridge.
- **A rock 150 to 300 m high stands on his line** south of the town (x -30 to 750, z -1560 and out). The river stays inside the ring road there and crosses it at (-93, -1537), once it is past.
- **His stream above the dam lies under the lake the world has** (level 122, `plan.js` LAKE; 2.2 km2, `lake.mjs`). No stream to build; what feeds the lake is open. My idea, not his: a fall at the closed end.
- Bridges: the drive, the gate track, the ring road twice, the dam's road twice, the town's main street.
- Town: bearing -95, 1,100 m out, 760 x 460 m, inside the river's bend, 65 m from the water, 10.7 m of rise and fall. 1.4 km from the substation.
- The road (`drive6.py`): 3,975 m, 298 m, 7.8 %, 8 legs 30 m apart, 7 turns of 15.5 m, foot at about bearing -168 on the ring road.
- **The wall still has to be shaped:** under the road, up to 98 m cut and 131 m filled, 39 m on average; a third of it is within 25 m of today's rock.
- From the driver's seat, front row, eye 1.2 m up, the hub, the Ring and the river are in view with a low wall and rail at the nose of the spaces (T3, in the picture).

**Lost by it, told to him:** from the hub at night only the turns on the corner glow, not the whole road.

**Wrong if** the river looks like a canal: straight sides, still water.

## The ground first, then the roads on it (his, 03:2x)
**HIS:** "i had this idea, before you lay the roads, you need to landscape into the world mesh to prepare for the roads, then you put the roads on top of the predetermined network made by the landscaping to make it easier for the roads to work, u know what i mean right?"

**This is the order for everything in this file:** the network is decided once, the land is shaped to it, and roads, lamps, rails, ditches, bridges and buildings are laid on the finished ground and read their height from it.

**Prior art here, read in T-180 d34b89c**
- The land tool already does it for today's small roads. `tools/hub-land.cjs:181-198`: each road in `areas/links.js` ROADS gets its own level, eased along its length, never steeper than its kind allows (8.5 %, 13 % for the narrow ones), and the ground beside it is cut or filled to meet it. `outside/desert.js:121-125` then draws the road on that land.
- **What it cannot do yet:**
  - It takes a road's height from the ground there. The mountain road needs its height given, from its own line.
  - It eases into the ground over at most 34 m (`far`), and looks 46 m out (`REACH`). The mountain road is up to 131 m off the rock, with its legs 30 m apart: two legs would blend into one slope between them.
  - It counts in cells of 5 m, and the land is drawn in tiles of 20 m down to 2.5 m steps, the finest only round five named areas. A road 10 m wide on a wall needs the finest.
  - No ditch, no river bed.

**Outside, from a search's summary, the pages not opened:** Unreal's landscape splines raise or lower the ground to a road's line with a soft edge each side (https://dev.epicgames.com/documentation/unreal-engine/landscape-splines-in-unreal-engine); BeamNG's road tool shapes the ground to the road and warns that objects near it do not follow (https://documentation.beamng.com/beamng_tech/roadarchitecteditor/terraforming).

**Must do**
- **G1** One file holds the network: each road's line, height, width and kind, the river's line and level, the ditches, and the flat ground for the town, the stations, the motel, the drive-in and the lookout. The land tool and the drawing both read it, nothing keeps a second copy.
- **G2** The land alone, with no road drawn, already shows the whole network as flat beds. *He can be shown that picture before one road is laid.*
- **G3** Along every road the ground is never above it and never more than 0.3 m under its edge (T1). *A test on the land file, red on one planted bump.*
- **G4** Everything set beside a road takes its height from the finished land. *A test: no lamp foot, rail post or wall over or under the ground by more than 5 cm.*
- **G5** The finer ground costs what the cost sheet says it costs, before it is kept.

**Order:** network file, land, his look at the bare land, river and dam, roads, lamps and ditches and lines, town and places.

**Wrong if** a road still floats, sinks or shows a seam anywhere after the land was made for it: then two places hold the line.

## The dam goes bigger, with the canyon (his, 2026-12-23 12:31, D)
**HIS:** "the dam could be bigger sicne we planned on making the top of the canyon bigger right? or we did already idk. i think there was more but idk double look"
- The bigger canyon is NOT built. It was tried on a scratch copy only: times 1.4, middle height 318 to 431 m ("Checked", above).
- **Bigger than Hoover, then.** D4 says two thirds up its walls or less: about 285 m at 431 m walls. 1.7 times as wide: about 485 m; it is 496 m across today. My arithmetic from those figures, no picture made yet.
- **What stops it today:** the lake leaves over a low pass, 202 m in the times 1.4 land. A 285 m dam needs that pass closed or raised to about 295 m (Hoover's 221 m wanted 232). D5 holds it.
- The mountain road, the river and the town's place were worked out on TODAY's land. All are worked out again on the new one.
- Not decided: the final figure. He sees a picture of it first.
