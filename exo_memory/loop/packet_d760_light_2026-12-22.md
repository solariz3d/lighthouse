# Packet D760, node light: pane O: the round room put in place, and its sun

LAP: D760 — light: the round room put in place, and its sun
(The round hub, in the T-180 repository. D759 is another lap and is being landed.)
TIER: check it — seen at once: yes; cheap to undo: yes
WHO HAS WHAT: C sizes, then the building. A roads. B the roof and upper ring, then the garden. O splits the room's file, then the light. P the land. E the cameras, then puts it together. Harmonia lands once, at the end.

## The job
The sun's maps and the shader test assume a square with four edges. Make them round: where a ray back to the sun crosses the open edge of a circle, past the pillars, the gate and the planting, and down through the opening over the spiral. The floor's concrete and joints follow the circle too.
- Start your branch from your `o-d760-split`, with `c-d760-shell` merged in.
- **First switch the shape:** in solar_carpark.js take out the square soffit, beams, columns, edges, fins and the old ramp; call `shell`, `roof` and `roads` (the last two may still be empty on your branch); place the bays by sizes.js, changing `slotPhi` and its callers if the bays are no longer evenly spaced. The camera glide and the drive arrows go by those angles.
- **Then the light.** The footprints come from the parts' `build`.
- **What he likes is this light** (shot09, shot04): low sun raking across the ceiling, a cool grey room, bright planted edge, lit turntables. Match it. In the stills the floor and bays are nearly black; lifting them a little is right, warming the room to the concept's brown is wrong.
- The roof is in the open now: full sun, with the upper ring's shadow on it. The building seen from outside must be lit as well as the inside, with its own shadow on the sand.
- Day, dusk and night by his clock, as today. The re-bake stays off the frame.

## 13:16, the shape he asked for (this section wins over everything below on shape and roads)
- HIS, 13:16: "but wait, i dont like the asymetry of the pillars being on one side only, there should be pillars on all sides, and then an opening to drive through"
- So the road no longer climbs the outside. Pictures: `loop/hub_round_concept_2026-12-22/E_out.jpg`, `E_top.jpg`, `E_in.jpg` (`hub.py`, VAR E). He has not seen this version yet.
- S1 Two level, planted rings, the upper one set back. Even pillars on every side of both. The only break is the gateway.
- S2 One gateway: a clear opening about 14 m wide between two heavier piers and a lintel. The road runs straight in from the desert.
- S3 The drive: through the gate, round a loop outside the cars (lane about 7.8 m), onto the inner spiral, up to the open rooftop parking. This replaces R2 and the outer half of R3. The inner spiral's 8%, 16.2 m radius and 6.9 m lane stand.
- S4 No column in the loop or in the gateway. The mock's outer column ring sits at 44.9 m, loop 35.4 to 43.2 m, cars on a 30 m ring, building edge 48 m, about 110 m across.
- S5 The upper ring is planted shade over the parked cars; no road reaches it. The panels round the garden stay.
- W1 to W4 and the way props are made stand.

## His words
- 13:06: "i rlly like the look from the inside of the hub, but the outside looks like i said a costco mid build, it needs to look just as good from the outside as it does from the inside, i would like the shape of the building to flow with the circular nature of how the cars are placed around in a big circle, then it follows the flow of the spiral ramp to drive up."
- 13:07, on the map: "the world map looked too condensed together"
- 13:11, shown the three shapes and my picks: "yes i actually enjoy that, lmao opus 5.6 flexing on the old hub"
- His yes covers the look. The rest are my picks, told to him as what I go with unless he says otherwise: the ribbon on the bloom's curved ribs; red desert with the hub as the oasis; round hub, canyon and light first, far zones as distant shapes; 12 km across, 1.5 km round the hub kept clear for his track.
- This replaces the square shape in the 05:05 section and in Must 13. The rest of 05:05 stands: two levels, a wider and gentler spiral, a path in from outside.

## READ FIRST (copy into every packet and the landing packet)
1. His words, below.
2. `research/hub_world_design_2026-12-22.md`: stills read, buildings, links. Those buildings were read as search summaries; open the page before building on one.
3. The pictures: `loop/hub_round_concept_2026-12-22/` (A_out, A_in, A_top, C_out; `hub.py` is the scratch script, for proportions only).
4. `loop/map_blender_world_2026-12-21-L.md`: Must 9-15, T-1 to T-5, the 05:05 section.
5. `research/t180_hub_design_philosophy_2026-12-21.md`, `research/showroom_solarpunk_brutalism_2026-12-13.md`, `research/showroom_outside_2026-12-14.md`, `research/world_scale_for_speed_2026-12-14.md`.
6. Stills to protect: `handback/p-l393-hubstills-E_2026-12-21_evidence/` shot09 (the light), shot04 (the framing); shot03 is the pillar flaw.
   All these paths are under `exo_memory/`. The shape to build is **E_out, E_top, E_in**; A to D are earlier ideas he moved on from.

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

## How this lap works
- **Yours alone:** `app/home/world/themes/solar_bake.js`, `app/home/world/themes/daylight.js`, `app/home/world/hub/sun.js`, `app/home/world/hub/floor.js`, `app/home/world/hub/materials.js`, `app/home/world/hub/bays.js`, `app/home/world/themes/solar_carpark.js`, `app/home/world/themes/og.js`, `app/home/world/ringlayout.js`, `app/test/world-daylight.test.js`, `app/test/home-drive-arrows.test.js`. Need a line elsewhere? Raise your hand at MAIN, never at another builder (until the restart a hand at a builder waits on his click, and he is asleep).
- Worktree `C:/consonance-scratch/o-d760-light`, branch `o-d760-light`. Start it at d95215de7 and merge in `o-d760-split`, `c-d760-shell`. The main checkout sits at an older commit: do not build from it, and leave it alone. `Downloads\t180-track-builder` is an old archive.
- **Your hand-back and your line in `exo_memory/map/O.md`** go in a lighthouse worktree, `C:/consonance-scratch/o-d760-rec` (one per pane for the whole lap, branch `o-d760-rec`, from local main), committed there. Never in the room's own checkout. New T-180 files: list a MAP.md line for each in a "## MAP.md lines for Harmonia" section.
- **Look at it.** E's stills tool (`C:/consonance-scratch/e-d760-eyes/stills.cjs`, on the board when it runs) draws any checkout. Judge your part beside the concept and today's stills, and change it at least once after looking. Put your best two or three pictures in your evidence folder.
- Build it, run the touched files' tests, hand on. The first pass does not have to be perfect; E's pass and the next lap fix what shows. Do not wait to be sure.
- The T-180 repository is public. In code, commits and changelog: no lap ids, no room paths, no words of his. No car, logo or picture of another author in any file.
- The machine: helpers 2 at most. Browser runs and suites of more than 3 files go through heavy-run, BelowNormal. Harmonia is using one of the two slots for D759; leave that run alone. Take no timings: E does. Never start AC, never close `acs.exe`, `t180-track-builder.exe` or a `blender.exe` you did not start. His tracks, saves and AC folder are read-only. If C: is under 30 GB free, stop and say so.
- You may refuse or change the brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d760-light-O_2026-12-22.md`: verdict line first (`VERDICT: GREEN`, or HOLD or RED); what it looks like now, in plain words; the pictures; what is not done; anything the next builder must know.
Its base line, exactly: `BASE: C:/consonance-scratch/o-d760-light d95215de723ae19b78da8acec752bc3919994be9`

BASE: C:/consonance-scratch/o-d760-light d95215de723ae19b78da8acec752bc3919994be9
SOURCES: exo_memory/loop/map_round_hub_2026-12-22-D.md; exo_memory/loop/map_blender_world_2026-12-21-L.md; C:/Users/nname/Downloads/t180-fresh at d95215de7 (app/home/world/themes/solar_carpark.js, app/home/world/ringlayout.js, idleshots.js, outside/sizes.js, outside/desert.js)
NEXT: O hand_on exo_memory/handback/p-d760-light-O_2026-12-22.md when the job above is done; the app then sends fit (E)
