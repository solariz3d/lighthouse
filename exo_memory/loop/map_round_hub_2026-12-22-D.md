# Map: the round hub (librarian, D, 2026-12-22 13:1x)
Starts when D759 lands, ahead of cleanup lap 3. A different repo from D759, so idle seats may begin sooner if the chair sees room. The chair splits.

## READ FIRST (copy into every packet and the landing packet)
1. His words, below.
2. `research/hub_world_design_2026-12-22.md`: stills read, buildings, links. Those buildings were read as search summaries; open the page before building on one.
3. The pictures: `loop/hub_round_concept_2026-12-22/` (A_out, A_in, A_top, C_out; `hub.py` is the scratch script, for proportions only).
4. `loop/map_blender_world_2026-12-21-L.md`: Must 9-15, T-1 to T-5, the 05:05 section.
5. `research/t180_hub_design_philosophy_2026-12-21.md`, `research/showroom_solarpunk_brutalism_2026-12-13.md`, `research/showroom_outside_2026-12-14.md`, `research/world_scale_for_speed_2026-12-14.md`.
6. Stills to protect: `handback/p-l393-hubstills-E_2026-12-21_evidence/` shot09 (the light), shot04 (the framing); shot03 is the pillar flaw.

## His words
- 13:06: "i rlly like the look from the inside of the hub, but the outside looks like i said a costco mid build, it needs to look just as good from the outside as it does from the inside, i would like the shape of the building to flow with the circular nature of how the cars are placed around in a big circle, then it follows the flow of the spiral ramp to drive up."
- 13:07, on the map: "the world map looked too condensed together"
- 13:11, shown the three shapes and my picks: "yes i actually enjoy that, lmao opus 5.6 flexing on the old hub"
- His yes covers the look. The rest are my picks, told to him as what I go with unless he says otherwise: the ribbon on the bloom's curved ribs; red desert with the hub as the oasis; round hub, canyon and light first, far zones as distant shapes; 12 km across, 1.5 km round the hub kept clear for his track.
- This replaces the square shape in the 05:05 section and in Must 13. The rest of 05:05 stands: two levels, a wider and gentler spiral, a path in from outside.

## Where the code is (checked 13:1x)
- D: `C:\Users\nname\Downloads\t180-fresh`, origin/main d95215de7. Its checkout sits at b7b840924, so branch from origin/main. `Downloads\t180-track-builder` is the old archive: do not use it.
- The room: `app/home/world/themes/solar_carpark.js` (:49 heights, :63-70 ramp and ring). Readers found by grep: idlecam, idleshots, ringlayout, outside/desert, solar_bake, daylight, og, reflection, world.js; tests home-drive-arrows, home-world-ringlight, world-daylight, world-idlecam.

## Must do (each can fail)
- R1 Round: slab, roof, ceiling ribs, columns, bays, spiral and garden share one centre. No square edge in any outside still.
- R2 The ribbon reads from outside: it leaves the sand, climbs one lap to the roof (about 3%), then lifts into the canopy. One unbroken band.
- R3 The inner spiral: 8% at the centre line, radius about 16.2 m, lane 6.9 m or more, floor to roof. Outer and inner roads are single unbroken drive surfaces with half-grade transitions (Must 9, 10), made the track builder's way.
- R4 Ribs widen into the columns with no gap or step. Checked at shot03's pose.
- R5 The inside keeps its look at shot09 and shot04: low light over the ceiling, planted glowing edge, vines, lit turntables, light bars, cool grey. The mock is browner; do not copy that.
- R6 A road circles outside the cars and joins the path from outside. No column stands in a lane.
- R7 All twelve idle shots and the L392 fixes still hold: car in frame, reflections, compile at open.
- R8 Outside: canyon wall or a gap with something behind it in every idle shot (T-5), never a flat empty horizon.
- R9 No new stutter. Instance the ribs, fins, panels and plants; cull what is not seen. Measure before and after on D.
- R10 Stills from outside, low, above and inside, beside today's hub and the concept, looked at before an install.

## Parts that can stand apart (the chair decides)
Building shell and ribs; both roads and the ring road; ring, garden and plants; canyon and ground around it (headless Blender or code); cameras, light and stills. The building's sizes need one shared file first, or the parts will not meet.

## Seams
The slab half-width, ring radius, bake and idle cameras all assume today's square. The planar mirror in the turntables must stay cheap with an open middle. GLTFLoader is allowed at the pinned version (his yes, 12-21).

## Wrong if
- From outside he still sees a car park and not a drive climbing the building.
- shot09 beside its new still reads as a different, worse room.
- R3 can't be laid without a break in the surface.

## Landing
TIER: check it for the look; prove it for the two road surfaces. Harmonia lands. Back up the current exe, install only when no hub process runs, headless and muted throughout. No public release until he has looked. No AC run.

## 13:12 to 13:15, the shape and the world (this section wins over the ribbon above)
- HIS, 13:12: "SHIT i am tornm i like the stacked rings more i thinkl"
- **Shape: stacked rings that are one road wound twice.** Pictures `loop/hub_round_concept_2026-12-22/D_out.jpg`, `D_top.jpg`, `D_in.jpg`. He has been shown it and has not said yes or no; I told him it goes ahead unless he says otherwise. About 114 m across.
- R2 now reads: the road leaves the sand, climbs one lap to the roof, then a second, narrower lap above it to a lookout over the canyon. Planted outer edge with hanging vines, deep fins under both laps. From the front it must read as two stacked rings. The solar canopy goes; the panels round the garden stay. R1 and R3 to R10 stand.
- HIS, 13:15: "the track can also flow into the other set pieces in and around them in cool ways if you have like intentional design thinking about me placing and bending tracks around the environment before, but you dont have to think too hard about that, thats my job when the time comes placing the tracks, just make a cool and developed environement that plays off each themed area with amazing set pieces, you have the ability to make your own props with blender or do you believe raw code is good enough now to make both the textures and assets"

### The themed areas (a second lap, after the hub, unless seats are free)
- W1 Each area gets one set piece you would remember, plus the smaller things that make it feel used. Areas: solar tower and field, solar farm, nuclear plant, secret base, UFO cave, dam and aqueduct, cliff dwellings, terraced farms, grandstand butte.
- W2 Leave places a road could go: through, under, over or around the set piece, at true size. Do not draw the track or mark a route. That is his.
- W3 Neighbours connect: water from the dam feeds the aqueduct and farms, power lines run from the plants, the base sits apart on its dry lake.
- W4 True size against the car ruler, spaced on the 12 km map (12 km is my lean; he has not ruled on it).

### How props are made (my answer to him; a lean, not weighed against a run)
- Shapes: Blender run by scripts, exported as geometry-only .glb. Plain hub code for what repeats or is simple: panels, fins, scatter, roads.
- Textures: real scanned CC0 sets for anything the camera gets close to; code for big rock layers, dust and variation. Blender's procedural materials do not export, so they are baked.
- Test it on one prop first, both ways, same camera in the hub, before making the rest.

## 13:16, the shape he asked for (this section wins over everything above on shape and roads)
- HIS, 13:16: "but wait, i dont like the asymetry of the pillars being on one side only, there should be pillars on all sides, and then an opening to drive through"
- So the road no longer climbs the outside. Pictures: `loop/hub_round_concept_2026-12-22/E_out.jpg`, `E_top.jpg`, `E_in.jpg` (`hub.py`, VAR E). He has not seen this version yet.
- S1 Two level, planted rings, the upper one set back. Even pillars on every side of both. The only break is the gateway.
- S2 One gateway: a clear opening about 14 m wide between two heavier piers and a lintel. The road runs straight in from the desert.
- S3 The drive: through the gate, round a loop outside the cars (lane about 7.8 m), onto the inner spiral, up to the open rooftop parking. This replaces R2 and the outer half of R3. The inner spiral's 8%, 16.2 m radius and 6.9 m lane stand.
- S4 No column in the loop or in the gateway. The mock's outer column ring sits at 44.9 m, loop 35.4 to 43.2 m, cars on a 30 m ring, building edge 48 m, about 110 m across.
- S5 The upper ring is planted shade over the parked cars; no road reaches it. The panels round the garden stay.
- W1 to W4 and the way props are made stand.
