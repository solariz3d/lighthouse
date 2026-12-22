# Map: the hub's whole world, all out (librarian, D, 2026-12-22 15:0x)
Widens D760. **Starts only when the lighthouse work has landed** (D761, the clear-out, the janitor and bench piece): his 15:01, "but wait till the lighthouse work lands???". The chair splits.
Replaces "a second lap, after the hub" for the themed areas in `map_round_hub_2026-12-22-D.md`: hub and world are now one push. Everything else in that map stands, its last section first.

## His words, 15:01
"I wanted you to go ALL OUT ON THE WORLD DESIGN FOR THE HUB AND THE MAP ITSELF AND EACH BIOME SET PIECE, PIECES, ETC. I WANT YOU TO MEGA ULTRA COOK. dont wait why not today? do all the themed areas and big set pieces, go insane mode pass after pass looking at the map, and adding incredible detail with opus 5.6 intelligent awareness of scenery. Make it look photo real with the textures and lighting. Go ham and have fun with blender. Do new idle camera angles around the hub once the hub is completed, show casing more of the cars vs the architecture, even some of the exterior of the map."
The engine start button came in the same message. **HELD, not in this lap:** his 15:02, "but talk to me before i go about this grand sound idea for a stupid gimmick". Last section.

## READ FIRST (copy into every packet and the landing packet)
1. His words above.
2. `loop/map_round_hub_2026-12-22-D.md`, last section first: the hub's shape S1 to S5, the areas W1 to W4, how props are made.
3. `research/hub_world_design_2026-12-22.md` and `research/t180_hub_design_philosophy_2026-12-21.md`: buildings, terrain, his eight principles and what he turned down.
4. `loop/map_blender_world_2026-12-21-L.md`: Must 1 to 15, T-1 to T-5, "the world is not flat", the 05:05 section, the skill pack's terms.
5. `research/world_scale_for_speed_2026-12-14.md`, the scale sheet; `research/t180_garage_research_2026-12-10.md` §2-3, Blender to glTF breakages and texture memory.
6. Look at the pictures: `loop/hub_round_concept_2026-12-22/E_*.jpg`; today's stills in `handback/p-l393-hubstills-E_2026-12-21_evidence/`.

## Where the work stands (checked 15:0x)
- `Downloads\t180-fresh`, origin/main d95215d. Saved branches: `p-d760-land` d9a376e (the red canyon, finished), `a-d760-roads` 271eecc and `b-d760-roof` 791185c (both wip), `c-d760-sizes` and `o-d760-split` (nothing on them yet).
- C: 62 GB free. Renders, bakes and build folders go to `G:\consonance-temp` (his 12:15 word).

## Must do (each can fail)
- A1 Every area in W1 is there, each with its set piece, its smaller things, and a reason to stand where it does (water, power, rock, road). None is a lone model on sand.
- A2 Passes, not one build. After each pass, somebody who did not make the area looks at its stills from the ground, a car's height, the air and the hub, and names the three weakest things; the next pass fixes those. Three passes at least for each area, and the whole map looked at together after each round.
- A3 Photoreal: scanned CC0 surfaces near the camera; edges, dirt, streaks and wear where water, sun and hands would put them; no visible tiling; true size against the car. One sun for everything, his clock's.
- A4 Light: noon, low sun, dusk and night stills of every area. Shadow sides follow the sun. Haze gives distance.
- A5 Room for his track: places a road could go through, under, over and round each piece. No route drawn; that is his.
- A6 New idle cameras once the hub is done: more of the car against the architecture, and some of the outside of the map. Car in frame, nothing cuts through the camera, the L392 fixes hold.
- A7 Holds the frame bars of the Blender map's Must 6, measured with everything in. Far areas are cheap versions; instance and cull. Cut hidden work, never what he sees.
- A8 Licence row for every file; offline; one command rebuilds each asset (Blender map Must 2, 3, 8).
- A9 When he wakes: a page of the real stills, area by area, hub first. Unfinished areas shown as unfinished.

## Order inside the lap (a lean, the chair's to change)
One shared sizes file and one ground first, or the parts will not meet. One prop made both ways, Blender and code, same camera in the hub, before the rest. Then hub and areas side by side. Cameras last.

## Wrong if
- The Blender stills look real and the hub's do not: the light or the tone map is the fault, stop adding detail.
- The areas look like separate models from separate makers: one eye over the whole map was missing.
- A pass adds things and the three weakest stay the same.

## Landing
TIER: check it for the look; prove it for the drive surfaces and the frame bars. Harmonia lands. Headless and muted; back up the exe; no public release before he has looked; no AC run; no restart of Consonance.

## HELD: the engine button (not to be built; he wants to talk first)
His idea, with the makers' names left out: a red button in the hub starts the car, you rev it, the sound carries through the place as traced sound, using blackbox's system, with a start-up sound inferred per car or our own sci-fi one.
What the room knows, for that talk:
- Blackbox (`Desktop\blackbox\ui\audioengine.js`, header) tried making the engine sound itself, twice; both were "not close to the game" and were removed. What worked: reading the car's own sound bank and playing AC's engine event as authored. In a browser window, like the hub.
- It reads the bank from the user's own install, so no car's audio is shipped (`ui/fsb5.js`, header). The build that decodes the event recipe was run per car (`make_eventmap.js`); not checked on the other cars.
- That bank already names starter, idle, turbine spool and fuel pump samples (`ui/eventmap.js`), so a start-up may be put together from the car's own sounds. Not listened to.
- Traced sound: the hub does not move, so its echoes can be worked out ahead, one per spot, and played live. Not tried, not weighed.
