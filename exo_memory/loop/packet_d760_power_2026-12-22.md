# Packet D760, node power: pane O: the nuclear plant, and the power lines

LAP: D760 — power: the nuclear plant, and the power lines
TIER: check it — seen at once: yes; cheap to undo: yes
WHO HAS WHAT: the hub: C sizes and building, A roads, B roof and garden, O room and light. The map: P its plan and ground. Areas: P dam, aqueduct, farms; A grandstand, base; C dwellings, cave; B solar tower, solar farm; O nuclear plant, lines. E the kit, the cameras and the eye over all of it. Then two more rounds, each from E's list of what is weakest. Harmonia lands once, at the end.

## His words
- 15:01 today: "I wanted you to go ALL OUT ON THE WORLD DESIGN FOR THE HUB AND THE MAP ITSELF AND EACH BIOME SET PIECE, PIECES, ETC. I WANT YOU TO MEGA ULTRA COOK. dont wait why not today? do all the themed areas and big set pieces, go insane mode pass after pass looking at the map, and adding incredible detail with opus 5.6 intelligent awareness of scenery. Make it look photo real with the textures and lighting. Go ham and have fun with blender. Do new idle camera angles around the hub once the hub is completed, show casing more of the cars vs the architecture, even some of the exterior of the map."
- 13:06 "the outside looks like i said a costco mid build, it needs to look just as good from the outside as it does from the inside". 13:07 "the world map looked too condensed together". 13:15: places tracks can flow round, and "thats my job when the time comes placing the tracks".
- The engine button from the same message is HELD: he wants to talk first. Nobody builds it.

## The job
**What an area is.** Its own folder `app/home/world/areas/<name>/`, called through P's list; its place, footprint and ground come from P's plan. Its Blender scripts go in `tools/blender/<name>/`, its finished files in `app/home/world/assets/<name>/` with a licence row each. Use E's kit for loading, surfaces and far versions. Nothing shared is edited: a line you need in the plan or the kit is asked for at MAIN.
**What makes it real.** Read B's sheet for your areas before modelling. One set piece he would remember, then the middle layer (sheds, pipes, tanks, fences, parked machines, steps, lamps), then the small layer near where a camera or a car goes (cables, stains, sand drifted against walls, tyre marks, signs with no real name). Every piece stands where water, power, rock or a road puts it. Leave ways through, under, over and round it for his track, wide enough at speed; draw no route.
**Work in three looks before you hand on:** shapes in grey at true size; surfaces and edges; dirt, light and small things. Take stills after each from the ground, a car's height, the air and the hub, look at them, and change what is weakest.

**The plant**, the desert kind: three domed concrete halls, turbine halls, low round banks of fan towers with thin steam, wide reservoirs that mirror the sky, spillways, pipe racks, a switchyard, stacks, a fence with lamps. No tall cooling towers. Raw concrete that is proud of itself, green round the water. **The lines:** pylons of our own design along P's routes from both plants to the hub, wires that sag, a substation where they meet, red lamps at night. **Vent stacks** where the hub's own services come up out of the sand.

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
- **Yours:** `app/home/world/areas/{nuclear,lines}/**`, and the same names under `assets/` and `tools/blender/`, and the tests for them. Another part's file is asked for at MAIN, never edited.
- A new worktree `C:/consonance-scratch/o-d760-power`, branch `o-d760-power`, from `C:/Users/nname/Downloads/t180-fresh` at d95215de7; merge in `p-d760-plan`, `e-d760-kit`. Do not build in the main checkout, and `Downloads\t180-track-builder` is an old archive.
- **Records** (hand-back, your line in `exo_memory/map/O.md`) are committed in `C:/consonance-scratch/o-d760-rec`, branch `o-d760-rec`. New T-180 files: their MAP.md lines under "## MAP.md lines for Harmonia".
- **Helpers:** up to 3 at a time, and use them: one per piece of the scene, each with its own files. You judge what comes back by its picture.
- **A bench before a script:** `node consonance/benches/bench.js find "<what for>"`. Missing a variation: add it there. Nothing fits and it will be needed again: `bench.js new`. Stills of the hub work already: `node C:/consonance-scratch/e-d760-eyes/stills.cjs <checkout> <out folder> [shots] [--clock noon|low|night]`; E's bench for the whole map is announced on the board.
- **Look at it, large, and change it.** Smoke run and the touched files' tests, then hand on. A check red twice for the same reason: hand on with it named, the next round takes it.
- **Renders, bakes, stills and downloads go to `G:/consonance-temp/d760/`** and nowhere else on G:, which holds his games. Under 30 GB free on C:, stop and say so.
- **The machine:** no window on his screen. Browsers muted, titled `zz-headless-test`; browser runs, long Blender renders and suites over 3 files go through `consonance/tools/heavy-run.js`, BelowNormal. Only E takes timings. No AC run; never close `acs.exe`, `t180-track-builder.exe` or a `blender.exe` you did not start. His tracks, saves and AC folder are read-only.
- **The repository is public:** no lap ids, room paths or words of his in code, commits or changelog; no other maker's name, logo, car or picture in any file. Downloads come from Poly Haven and ambientCG only, CC0, with a plain client name. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d760-power-O_2026-12-22.md`: first line `VERDICT: GREEN`, HOLD or RED; what it looks like now, in plain words; the two or three best pictures (small .jpg, in the evidence folder); what is weakest; what is not done; what the next builder must know. At most 6000 bytes.

BASE: C:/consonance-scratch/o-d760-power d95215de723ae19b78da8acec752bc3919994be9
SOURCES: exo_memory/loop/map_hub_world_all_out_2026-12-22-D.md; exo_memory/loop/map_round_hub_2026-12-22-D.md; exo_memory/loop/map_blender_world_2026-12-21-L.md
NEXT: O hand_on exo_memory/handback/p-d760-power-O_2026-12-22.md when the job above is done; the app then sends look1 (E) when their other parts are in
