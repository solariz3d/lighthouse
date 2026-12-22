# Packet D760, node light: pane O: the round room in place, and one sun for the whole map

LAP: D760 — light: the round room in place, and one sun for the whole map
TIER: check it — seen at once: yes; cheap to undo: yes
WHO HAS WHAT: the hub: C sizes and building, A roads, B roof and garden, O room and light. The map: P its plan and ground. Areas: P dam, aqueduct, farms; A grandstand, base; C dwellings, cave; B solar tower, solar farm; O nuclear plant, lines. E the kit, the cameras and the eye over all of it. Then two more rounds, each from E's list of what is weakest. Harmonia lands once, at the end.

## His words
- 15:01 today: "I wanted you to go ALL OUT ON THE WORLD DESIGN FOR THE HUB AND THE MAP ITSELF AND EACH BIOME SET PIECE, PIECES, ETC. I WANT YOU TO MEGA ULTRA COOK. dont wait why not today? do all the themed areas and big set pieces, go insane mode pass after pass looking at the map, and adding incredible detail with opus 5.6 intelligent awareness of scenery. Make it look photo real with the textures and lighting. Go ham and have fun with blender. Do new idle camera angles around the hub once the hub is completed, show casing more of the cars vs the architecture, even some of the exterior of the map."
- 13:06 "the outside looks like i said a costco mid build, it needs to look just as good from the outside as it does from the inside". 13:07 "the world map looked too condensed together". 13:15: places tracks can flow round, and "thats my job when the time comes placing the tracks".
- The engine button from the same message is HELD: he wants to talk first. Nobody builds it.

## The job
The sun's maps and the shader test assume a square with four edges. Make them round: where a ray back to the sun crosses the open edge of a circle, past the pillars, the gate and the planting, and down through the opening over the spiral. The floor's concrete and joints follow the circle too.
- Start your branch from your `o-d760-split`, with `c-d760-shell` merged in.
- **First switch the shape:** in solar_carpark.js take out the square soffit, beams, columns, edges, fins and the old ramp; call `shell`, `roof` and `roads` (the last two may still be empty on your branch); place the bays by sizes.js, changing `slotPhi` and its callers if the bays are no longer evenly spaced. The camera glide and the drive arrows go by those angles.
- **Then the light.** The footprints come from the parts' `build`.
- **What he likes is this light** (shot09, shot04): low sun raking across the ceiling, a cool grey room, bright planted edge, lit turntables. Match it. In the stills the floor and bays are nearly black; lifting them a little is right, warming the room to the concept's brown is wrong.
- The roof is in the open now: full sun, with the upper ring's shadow on it. The building seen from outside must be lit as well as the inside, with its own shadow on the sand.
- Day, dusk and night by his clock, as today. The re-bake stays off the frame.

**Wider now:** the sun, sky, haze and moon of the whole map are yours too (`outside/sky.js`, the air in `hub/sun.js`). One sun by his clock for hub, land and areas; distance fades into haze; moonlight at night; hub and land throw shadows on each other. Hand out what an area needs under plain names, listed in the file's header: toSun, sunCol, uAmb, uDay, uSunUp, haze(col,P). P's `areas/` and E's `kit/` will call them. Their folders are not yours.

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
7. B's sheets on the real places and the light: `G:/consonance-temp/d760/refs.md`.
The hand-back names which of these you opened.

## How to work
- **Yours:** `app/home/world/themes/**`, `app/home/world/hub/{sun,floor,materials,bays}.js`, `app/home/world/ringlayout.js`, `app/home/world/outside/sky.js`, and the tests for them. Another part's file is asked for at MAIN, never edited.
- A new worktree `C:/consonance-scratch/o-d760-light`, branch `o-d760-light`, from `C:/Users/nname/Downloads/t180-fresh` at d95215de7; merge in `o-d760-split`, `c-d760-shell`. Do not build in the main checkout, and `Downloads\t180-track-builder` is an old archive.
- **Records** (hand-back, your line in `exo_memory/map/O.md`) are committed in `C:/consonance-scratch/o-d760-rec`, branch `o-d760-rec`. New T-180 files: their MAP.md lines under "## MAP.md lines for Harmonia".
- **Helpers:** up to 3 at a time, and use them: one per piece of the scene, each with its own files. You judge what comes back by its picture.
- **A bench before a script:** `node consonance/benches/bench.js find "<what for>"`. Missing a variation: add it there. Nothing fits and it will be needed again: `bench.js new`. Stills of the hub work already: `node C:/consonance-scratch/e-d760-eyes/stills.cjs <checkout> <out folder> [shots] [--clock noon|low|night]`; E's bench for the whole map is announced on the board.
- **Look at it, large, and change it.** Smoke run and the touched files' tests, then hand on. A check red twice for the same reason: hand on with it named, the next round takes it.
- **Renders, bakes, stills and downloads go to `G:/consonance-temp/d760/`** and nowhere else on G:, which holds his games. Under 30 GB free on C:, stop and say so.
- **The machine:** no window on his screen. Browsers muted, titled `zz-headless-test`; browser runs, long Blender renders and suites over 3 files go through `consonance/tools/heavy-run.js`, BelowNormal. Only E takes timings. No AC run; never close `acs.exe`, `t180-track-builder.exe` or a `blender.exe` you did not start. His tracks, saves and AC folder are read-only.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture in any file. Downloads come from Poly Haven and ambientCG only, CC0, with a plain client name. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d760-light-O_2026-12-22.md`: first line `VERDICT: GREEN`, HOLD or RED; what it looks like now, in plain words; the two or three best pictures (small .jpg, in the evidence folder); what is weakest; what is not done; what the next builder must know. At most 6000 bytes.

BASE: C:/consonance-scratch/o-d760-light d95215de723ae19b78da8acec752bc3919994be9
SOURCES: exo_memory/loop/map_hub_world_all_out_2026-12-22-D.md; exo_memory/loop/map_round_hub_2026-12-22-D.md; exo_memory/loop/map_blender_world_2026-12-21-L.md
NEXT: O hand_on exo_memory/handback/p-d760-light-O_2026-12-22.md when the job above is done; the app then sends power (O), fit (E) when their other parts are in
