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
