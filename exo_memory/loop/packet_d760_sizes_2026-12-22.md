# Packet D760, node sizes: pane C: the hub's sizes, and three empty parts

LAP: D760 — sizes: the hub's sizes, and three empty parts
TIER: check it — seen at once: no; cheap to undo: yes
WHO HAS WHAT: the hub: C sizes and building, A roads, B roof and garden, O room and light. The map: P its plan and ground. Areas: P dam, aqueduct, farms; A grandstand, base; C dwellings, cave; B solar tower, solar farm; O nuclear plant, lines. E the kit, the cameras and the eye over all of it. Then two more rounds, each from E's list of what is weakest. Harmonia lands once, at the end.

## His words
- 15:01 today: "I wanted you to go ALL OUT ON THE WORLD DESIGN FOR THE HUB AND THE MAP ITSELF AND EACH BIOME SET PIECE, PIECES, ETC. I WANT YOU TO MEGA ULTRA COOK. dont wait why not today? do all the themed areas and big set pieces, go insane mode pass after pass looking at the map, and adding incredible detail with opus 5.6 intelligent awareness of scenery. Make it look photo real with the textures and lighting. Go ham and have fun with blender. Do new idle camera angles around the hub once the hub is completed, show casing more of the cars vs the architecture, even some of the exterior of the map."
- 13:06 "the outside looks like i said a costco mid build, it needs to look just as good from the outside as it does from the inside". 13:07 "the world map looked too condensed together". 13:15: places tracks can flow round, and "thats my job when the time comes placing the tracks".
- The engine button from the same message is HELD: he wants to talk first. Nobody builds it.

## The job
C's size notes: `C:/consonance-scratch/c-d760-rec/exo_memory/loop/notes_d760_sizes_C_2026-12-22.md`; its corrections win over the figures below.
Four builders wait on this, so make it small and hand on as soon as it is right. The big work is in the nodes after it.
- **`app/home/world/hub/sizes.js`**: `hubSizes(N)`, N the number of cars, for any N from 1 up. A plain ES module that node can load, no three.js. It gives every size that two parts share: heights, radii, lanes, the column rings with each column's angle, the rib angles, the gate's angle (start at 105 degrees from +x toward +z: P is building the land to that), where the spiral starts and ends, the ground's level, the zone of flat ground.
- **Starting figures** (from the concept, the room's code and Must 15; change one where the sums do not close, and say so in the file's header):
  - Centre 0,0. Floor 0. Soffit 7.4, slab 0.45, so floor to floor 7.85. Sand just below the floor: the hub stands on the ground, not 15 m above it as today.
  - Spiral: centre line 16.2, lane 6.9, one turn, 8% with half-grade ends of 3.6 m. Its outer wall ends near 19.9.
  - Ring of cars `rr` = the larger of `ringRadius(N)` and 30. The blades of a bay reach 8.1 m INWARD from the car; the camera stands about 10 m OUTWARD.
  - The loop: outside the cars, about `rr` + 5.4 to `rr` + 13.2 (lane 7.8), clear of every column.
  - Two rings of columns inside, about `rr` - 6.8 and `rr` + 14.9, at angles midway between bays, so no column stands in front of a car, in a lane, or in a blade.
  - Slab edge near `rr` + 18, the pillars of the lower ring just inside or under it, evenly spaced all the way round.
  - **The gateway:** one clear opening about 14 m wide between two heavier piers and a lintel, facing the path. It takes the place of a whole number of pillars, so the spacing stays even.
  - **The upper ring:** set back about 10 m, one storey above the roof, on its own even pillars. The rooftop lane and the parked cars pass under it.
  - The way from the loop to the foot of the spiral needs a gap 6.9 m wide between two bays. Bays stand 14 m apart and take 10.4, so one gap must be wider. Solve it here, by spacing the bays, and note what `ringlayout.js` `slotPhi` must then do; the node `light` (O) changes that call, not you.
- **Three empty parts**, each `export function build(ctx, S, mats)` returning `{ group, footprints, dispose }`: `shell.js`, `roof.js`, `roads.js`. `footprints` lists the solid things seen from above, for the sun's shadow map. Write the exact contract, in the header of sizes.js. O is moving the room's materials to `materials.js` now; take today's names in `solar_carpark.js` for `mats`, and ask O through me if one is missing.
- The test: nothing overlaps for N = 1, 2, 7, 12, 14, 18 and 24: no column in a lane, a bay or a blade; the spiral rises exactly one floor; grades and widths as stated.

**Settled since (your own notes win over the figures above):** the way in needs 21 to 23 m between its two bays, so the ring grows from 14 cars (about 1.1 m). A lays the S-bend for real in `roads`; give it the space. Blades reach 6.2 m inward. Who draws what at the roof is in your notes, item 2. A, B and you all wait on this: hand on when the overlap test is green.

## 13:16, the shape he asked for (this section wins over everything below on shape and roads)
- HIS, 13:16: "but wait, i dont like the asymetry of the pillars being on one side only, there should be pillars on all sides, and then an opening to drive through"
- So the road no longer climbs the outside. Pictures: `loop/hub_round_concept_2026-12-22/E_out.jpg`, `E_top.jpg`, `E_in.jpg` (`hub.py`, VAR E). He has not seen this version yet.
- S1 Two level, planted rings, the upper one set back. Even pillars on every side of both. The only break is the gateway.
- S2 One gateway: a clear opening about 14 m wide between two heavier piers and a lintel. The road runs straight in from the desert.
- S3 The drive: through the gate, round a loop outside the cars (lane about 7.8 m), onto the inner spiral, up to the open rooftop parking. This replaces R2 and the outer half of R3. The inner spiral's 8%, 16.2 m radius and 6.9 m lane stand.
- S4 No column in the loop or in the gateway. The mock's outer column ring sits at 44.9 m, loop 35.4 to 43.2 m, cars on a 30 m ring, building edge 48 m, about 110 m across.
- S5 The upper ring is planted shade over the parked cars; no road reaches it. The panels round the garden stay.
- W1 to W4 and the way props are made stand.

## Must do (each can fail)
- R1 Round: slab, roof, ceiling ribs, columns, bays, spiral and garden share one centre. No square edge in any outside still.
- R2 Replaced by S1 to S5, above: no road outside.
- R3 The inner spiral: 8% at the centre line, radius about 16.2 m, lane 6.9 m or more, floor to roof. Outer and inner roads are single unbroken drive surfaces with half-grade transitions (Must 9, 10), made the track builder's way. (There is no outer road now: S3.)
- R4 Ribs widen into the columns with no gap or step. Checked at shot03's pose.
- R5 The inside keeps its look at shot09 and shot04: low light over the ceiling, planted glowing edge, vines, lit turntables, light bars, cool grey. The mock is browner; do not copy that.
- R6 A road circles outside the cars and joins the path from outside. No column stands in a lane.
- R7 All twelve idle shots and the L392 fixes still hold: car in frame, reflections, compile at open.
- R8 Outside: canyon wall or a gap with something behind it in every idle shot (T-5), never a flat empty horizon.
- R9 No new stutter. Instance the ribs, fins, panels and plants; cull what is not seen. Measure before and after on D.
- R10 Stills from outside, low, above and inside, beside today's hub and the concept, looked at before an install.

## Wrong if
- From outside he still sees a car park and not a drive climbing the building.
- shot09 beside its new still reads as a different, worse room.
- R3 can't be laid without a break in the surface.
(The first line was written for the old shape. Read it as: from outside he still sees a car park, and not one designed building with its rings, pillars and gate.)

## Must do, the whole map (each can fail)
- A1 Every area in W1 is there, each with its set piece, its smaller things, and a reason to stand where it does (water, power, rock, road). None is a lone model on sand.
- A2 Passes, not one build. After each pass, somebody who did not make the area looks at its stills from the ground, a car's height, the air and the hub, and names the three weakest things; the next pass fixes those. Three passes at least for each area, and the whole map looked at together after each round.
- A3 Photoreal: scanned CC0 surfaces near the camera; edges, dirt, streaks and wear where water, sun and hands would put them; no visible tiling; true size against the car. One sun for everything, his clock's.
- A4 Light: noon, low sun, dusk and night stills of every area. Shadow sides follow the sun. Haze gives distance.
- A5 Room for his track: places a road could go through, under, over and round each piece. No route drawn; that is his.
- A6 New idle cameras once the hub is done: more of the car against the architecture, and some of the outside of the map. Car in frame, nothing cuts through the camera, the L392 fixes hold.
- A7 Holds the frame bars of the Blender map's Must 6, measured with everything in. Far areas are cheap versions; instance and cull. Cut hidden work, never what he sees.
- A8 Licence row for every file; offline; one command rebuilds each asset (Blender map Must 2, 3, 8).
- A9 When he wakes: a page of the real stills, area by area, hub first. Unfinished areas shown as unfinished.

**Wrong if**
- The Blender stills look real and the hub's do not: the light or the tone map is the fault, stop adding detail.
- The areas look like separate models from separate makers: one eye over the whole map was missing.
- A pass adds things and the three weakest stay the same.

## READ FIRST (paths under `exo_memory/`)
1. His words, above.
2. `loop/map_round_hub_2026-12-22-D.md`, last section first: the hub's shape S1 to S5, the areas W1 to W4, how props are made.
3. `research/hub_world_design_2026-12-22.md` and `research/t180_hub_design_philosophy_2026-12-21.md`: buildings, terrain, his eight principles and what he turned down.
4. `loop/map_blender_world_2026-12-21-L.md`: Must 1 to 15, T-1 to T-5, "the world is not flat", the 05:05 section, the skill pack's terms.
5. `research/world_scale_for_speed_2026-12-14.md`, the scale sheet; `research/t180_garage_research_2026-12-10.md` §2-3, Blender to glTF breakages and texture memory.
6. Look at the pictures: `loop/hub_round_concept_2026-12-22/E_*.jpg`; today's stills in `handback/p-l393-hubstills-E_2026-12-21_evidence/`.
The hand-back names which of these you opened.

## How to work
- **Yours:** `app/home/world/hub/sizes.js`, `app/home/world/hub/{shell,roof,roads}.js (empty)`, and the tests for them. Another part's file is asked for at MAIN, never edited.
- Go on in `C:/consonance-scratch/c-d760-sizes`, branch `c-d760-sizes`. Do not build in the main checkout, and `Downloads\t180-track-builder` is an old archive.
- **Records** (hand-back, your line in `exo_memory/map/C.md`) are committed in `C:/consonance-scratch/c-d760-rec`, branch `c-d760-rec`. New T-180 files: their MAP.md lines under "## MAP.md lines for Harmonia".
- **Helpers:** up to 3 at a time, and use them: one per piece of the scene, each with its own files. You judge what comes back by its picture.
- **A bench before a script:** `node consonance/benches/bench.js find "<what for>"`. Missing a variation: add it there. Nothing fits and it will be needed again: `bench.js new`. Stills of the hub work already: `node C:/consonance-scratch/e-d760-eyes/stills.cjs <checkout> <out folder> [shots] [--clock noon|low|night]`; E's bench for the whole map is announced on the board.
- **Look at it, large, and change it.** Smoke run and the touched files' tests, then hand on. A check red twice for the same reason: hand on with it named, the next round takes it.
- **Renders, bakes, stills and downloads go to `G:/consonance-temp/d760/`** and nowhere else on G:, which holds his games. Under 30 GB free on C:, stop and say so.
- **The machine:** no window on his screen. Browsers muted, titled `zz-headless-test`; browser runs, long Blender renders and suites over 3 files go through `consonance/tools/heavy-run.js`, BelowNormal. Only E takes timings. No AC run; never close `acs.exe`, `t180-track-builder.exe` or a `blender.exe` you did not start. His tracks, saves and AC folder are read-only.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture in any file. Downloads come from Poly Haven and ambientCG only, CC0, with a plain client name. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d760-sizes-C_2026-12-22.md`: first line `VERDICT: GREEN`, HOLD or RED; what it looks like now, in plain words; the two or three best pictures (small .jpg, in the evidence folder); what is weakest; what is not done; what the next builder must know. At most 6000 bytes.

BASE: C:/consonance-scratch/c-d760-sizes d95215de723ae19b78da8acec752bc3919994be9
SOURCES: exo_memory/loop/map_hub_world_all_out_2026-12-22-D.md; exo_memory/loop/map_round_hub_2026-12-22-D.md; exo_memory/loop/map_blender_world_2026-12-21-L.md
NEXT: C hand_on exo_memory/handback/p-d760-sizes-C_2026-12-22.md when the job above is done; the app then sends shell (C), roof (B), roads (A) when their other parts are in
