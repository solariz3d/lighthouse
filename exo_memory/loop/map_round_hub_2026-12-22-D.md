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
