# Free-roam maps people already drive: which are loved, why, and how their roads are built (web research, 2026-12-24)

Marks: **READ [key]** = the page was opened through a page reader that quoted the passage; I did not see whole pages raw. **SUMMARY** = search result text only, page not opened (or it refused: Overtake/RaceDepartment, GTPlanet, Modland and Top Gear all returned 403). **OWN** = my reasoning or sum.
Nothing was run in the game. Forum opinion is opinion; I give the number of voices.
Not repeated here: shaders, draw limits, far distance, water, lamps, trees, origin shift (`../world_into_assetto_2026-12-23.md`).

## The core
1. The loved maps are not the biggest. Most have 20 to 120 km of road, a clear loop, mixed road kinds, many pits spread over the map, and traffic or a full server. (OWN, from the table below)
2. Every source that gives a number for the driven mesh lands near **one row of points every 0.5 m**, with the driven mesh kept apart from the seen one. (READ [A1], [A3], [R1])
3. Assetto's own AI knows one closed line. A network with traffic is done outside the map's meshes: by a server (many splines, joined by a junction file) or by the patch's traffic tool (lanes drawn in the game). (READ [T1], [T3], [A7])
4. One track folder can hold a free-roam layout and a closed race layout over the same ground. (READ [A6])

## 1. The maps

### Assetto Corsa
| map | road | kinds of road | pits | notes | mark |
|---|---|---|---|---|---|
| Shutoko Revival Project | "around 160 km" (a blog), 165 km (one mod-site sheet); the project's own pages give no length | Tokyo expressway: multi-lane, walls both sides, ramps, parking areas | not found | calls itself "the most popular track mod for Assetto Corsa"; own servers "focused on Street Racing"; 700k+ Discord members; layouts named after parking areas (Shibaura, Tatsumi, Daishi, Heiwajima, Yoyogi) plus a main one | length SUMMARY; rest READ [M1], layout names SUMMARY |
| LA Canyons | figures disagree: 42 km (v1.2 main loop), "115 km's of roads" (update notes), 120 km (a news piece), about 900 km² of land with the paid extras | real mountain two-lane roads, San Gabriel range | Free Roam 100, Free Roam Distant 60, Normal and Reverse 32 | maker: "designed with multiplayer at its core"; 422,894 downloads; rated 4.95 from 778 votes on one list | SUMMARY, rating READ [L1] |
| Pacific Coast | 23 km | real coast highway, cliffs, "barely any guardrails" | not found | gas stations at both ends were reworked so two-way traffic can loop back | 23 km READ [L1]; rest SUMMARY |
| Union Island | 33.5 km, 10 m wide | island ring and town roads, airport | 45 | maker: scale is true, roads are invented: the real ones "are very limited and mostly made of concrete", so roads "suited to racing" were added; compared to Test Drive Unlimited; first track by its maker | READ [L2], [L3] |
| High Force | "just over 30 km" / "21 miles" / "about 30 miles" (sources disagree) | real English back roads, narrow | not found | praised for "excellent flow"; one reviewer: better with oncoming traffic | SUMMARY, [L1] |
| Lake Louise | 22.8 km uphill, 79 corners, 11 hairpins; v2 loop 23.1 km; paid: 19 km highway loop, 9.3 km narrow road, a 50 km "Grand loop for free-roam multiplayer" | invented, "a mix of the Nordschleife and a hill climb" | 29 at the hotel | v2 change list is the most useful thing found on tuning a road for many cars, see section 4 | READ [L4] |
| Transfagarasan (north side) | 23.6 km | real pass, hairpins | not found | separate traffic and race layouts made by others | SUMMARY |
| Project Touge | 48 km, 6 to 20 m wide | linked mountain roads, "designed to drift and to be run online 24/7" | 36 | | SUMMARY |
| Gunsai (Gunma cycle centre) | 5.9 km, listed 11 m wide | closed one-way mountain loop | 32 (one version) | known from Japanese car video; three separate builds exist | SUMMARY |
| Black Cat County (Kunos) | 6.48 / 6.54 / 11.24 km, listed 15 m wide | invented American desert road, closed loop layouts | 24 | no stock free roam; a fan "Free Roam with Traffic" add-on exists | READ [K1]; add-on SUMMARY |
| Highlands (Kunos) | 1.71 / 5.17 / 8.15 / 12.19 km, listed 10 m wide | invented Scottish road | 24 | | READ [K2] |
| Aspertsham | 3.6 km "with very narrow roads" (from a BeamNG port's page) | Bavarian village roads, triangle | not found | "great for a leisure drive" (1 voice) | SUMMARY |
| Glencoe | "about 120 km" | real Highland roads and forest tracks | not found | | READ [L1] |
| Kanazawa Free Roam | 50+ km | city, highway, circuit, rallycross, drift areas, with traffic | not found | | READ [L1] |
| Autobahn | 30 km | invented motorway, AI keeps right, "suited to top-speed runs" | not found | | READ [L1] |
| Portugal Openworld Project | 136 km modelled | streets, passes, dirt roads, highways, festival sites | not found | paid; traffic; own apps (courier mode, traffic rush) | READ [L5] |
- **No desert or American-southwest free-roam map for Assetto was found.** Nearest: Black Cat County (closed loops), LA Canyons (dry mountains), a DiRT 2 Utah trail port (off-road). So the ground is open. (absence: SUMMARY)
- Server use: two Steam threads, the same single voice in each, name Shutoko first, then Pacific Coast and LA Canyons as "freeroam maps that have servers online". No measured share was found. (READ [P1], [P2])

### Assetto Corsa EVO (Kunos's own free roam, first part out this month)
- First part "about 70 square kilometres"; planned 1,600 km² with "around 400 km of drivable roads"; built from lidar at 1:1; about 60% of buildings placed by an editor. (READ [E1]) Other outlets give different figures; I did not settle them.
- It ships a world map with points of interest, fuel stations, tyre centres, and point-to-point time attack with leaderboards. (READ [E1])
- Reviews (several outlets, SUMMARY): praise that "ordinary roads feel like ordinary roads" at true widths; complaints that there is little to do, that roads to later areas "end at barriers followed by invisible walls", and that small lanes stay empty at low traffic settings.

### BeamNG.drive
| map | terrain side | road | mark |
|---|---|---|---|
| Utah | 2,048 m | not found | READ [B1]; a forum note says the height picture is 4,096 px at 0.5 m (SUMMARY) |
| Johnson Valley | 3,072 m | not found; its highway runs past the terrain edge on "a small section of mesh" | READ [B1]; second half SUMMARY |
| West Coast USA | 2,048 m | not found; has a drag strip with a start tree | READ [B1], [B2] |
| Italy | 4,096 m (16 km²) | "120 kilometers of lovingly hand-crafted twisty roads", 4,300 hand-placed signs, about 2,100 buildings | READ [B2] |
- Italy is 7.5 km of road for each km² of land. (OWN) It was delayed because early versions were "too resource intensive". (READ [B2])
- A team member: "The default maps were made with 3rd party tools (for the heightmaps)", so the in-game sculpt tools do not give the same smoothness. (READ [B3])
- The one official method post found (city streets): lay roads as bezier curves in Blender, run road and kerb meshes along them with array and curve modifiers, **fill the gaps between road edges with faces to make the land**, bake that to a 16-bit height picture, keep bridges as separate meshes, give complex rails a simple hit mesh bent by the same curve. Where a bridge starts: "extrude the end of the road approximately 5 metres and lower it by 0.2m" so the land does not spike through. (READ [B4])
- No maker's write-up was found for Utah, Johnson Valley or West Coast.

## 2. What players say makes one good or bad
Thin evidence: the review pages refused the reader. What I have:
- **Flow and smoothness.** LA Canyons draws both "roads are smooth and flowing, not a bumpy mess like some mod tracks" and "feels like an off-road track just because of the excessive amounts of bumps" (1 voice each, SUMMARY). The maker's FAQ puts shaking down to the game engine far from the centre. (SUMMARY; see yesterday's file on origin shift)
- **Falling through.** "keep falling through the darn road" on LA Canyons (1 voice); on Shutoko "bumpy sections" make some cars jump "then falling through the map" (1 voice). (SUMMARY)
- **Traffic.** Wanted, and the usual source of complaint when it is bad: "big traffic jams and no overtaking and cars that stands still everywhere" (1 voice, LA Canyons); traffic popping in, braking for cars in other lanes (several voices, Shutoko add-ons). (SUMMARY)
- **Stale walls.** After a map update, "an invisible wall where an old guardrail used to be" (1 low-quality source, SUMMARY). The lesson is to keep hit meshes and seen rails in step.
- **Empty land.** A BeamNG map thread: "so much space is mostly just empty roads or forest"; advice in another: side roads need a reason, so make them "the only paths that lead to points of interest" or a shortcut. (2 threads, SUMMARY)
- **Places to stop.** Lake Louise v2 added "more viewpoints and pull-outs, useful for multiplayer". (READ [L4]) Shutoko's layouts are its parking areas. (SUMMARY)
- **Edges.** EVO reviewers dislike roads that end in a barrier and then an unseen wall with no marked boundary. (SUMMARY)
- A guide's own list of what a good one has: varied road kinds, traffic (built in or on servers), extra modes (races, drift areas, seasons), sane file size. (READ [L1], one writer)
- Nothing found on getting lost, dead ends, or pleasant loop time as such.

## 3. How the road is modelled

### Two roads, one seen and one driven
- "if the physical layer is low count like the visual you get this 'notchy' feel"; over a hill "you are essentially driving over one flat plane after another". (READ [A1], an established track maker)
- The driven road is not drawn ("renderable" off), so its count costs no frames: "Kunos Monza is exactly 400k triangles and the Nordschleife is around 730k triangles". "Bumps are only applied to the physical layer"; the seen road is shrink-wrapped onto it after. (READ [A1])
- Seen road: "just high enough so your turns looks smooth"; "the turn is of a higher detail than the straight"; too low and "you will see the straight lines going over a hill". (READ [A1])
- Naming: driven road `1ROAD...` (a number above 0, then the surface word); walls `1WALL`; pit lane `1PIT`; do not put two surface words in one name. A mesh with child nodes crashes the engine. (READ [A4], [A5])

### Spacing
| source | figure | mark |
|---|---|---|
| Studio 397 (rFactor 2) developer guide | main road "one every 0.5m, and higher where required"; "High speed sections can be at a lower poly density, as at 200mph a car will cover 90 metres per second"; grass and gravel away from the road "one polygon per 5m is often fine" | READ [R1] |
| Assetto modder, bumps thread | about 0.5 m, quads where possible; "try half a million just for physics"; too few gives shudder in game | READ [A3] |
| Assetto modder, another forum | "one point every 0.5m or so" before displacing for micro-bumps (a plan, not a tested result) | SUMMARY |
| Kunos's own tracks, worked back | Nordschleife 730k triangles over 20.8 km is 35 a metre; Monza 400k over 5.8 km is 69 a metre. On a 10 to 12 m band that is a square grid of about 0.6 to 0.75 m. Weak: I do not know what width those counts cover. | OWN from [A1] |
| One modder's centre line | spline points every 6 m (for the curve, not the mesh) | SUMMARY |
- Across the road no source gives a number. The 0.5 m "quads where possible" advice implies the same step across as along. (OWN)
- Why finer than 0.3 m along buys nothing at top speed: at 400 km/h a car moves 111 m a second, about 0.33 m per physics step if the step is 333 a second (that rate is from memory, not checked today). (OWN)
- How coarse a curve looks (OWN): the gap between a chord and its arc is step² / (8 x radius). At a 30 m hairpin: 0.5 m steps leave 1 mm, 2 m leave 17 mm, 6 m leave 150 mm. So 2 m is fine to look at in a tight bend; only the driven mesh needs 0.5 m.

### Piece size
| rule | source | mark |
|---|---|---|
| under 65k points a mesh, hard limit | several voices | READ [A1] |
| "Keep phys meshes lower than 25000 verts ... otherwise there will be holes" | 1 voice | READ [A2] |
| pieces of 10k points or fewer cured an AI-line save failure | 2 voices | READ [A1] |
| "dont do parts longer than 1km" (land and road) | 1 voice | READ [A2] |
| a community manual: 300 m cap for driven meshes | 1 document, not opened | SUMMARY |
| rFactor 2: "around ~15k verts or ~25k triangles per object", split "around every 300m" | official guide (old version) | READ [R1] |
- These agree with each other: an 8 m road on a 0.5 m grid is 34 points a metre, so a 300 m piece is about 10,000 points. (OWN)
- A low bridge over a road: make the bridge its own mesh, or cars fall through. (1 voice, READ [A2])

### Bumps, camber, crown
- Size: "try achieve o.5 cm variations"; test the displacement at 1 m first to see it works, then bring it down; raise by "1 or 2 mm if necessary" after watching a replay. Use a displacement map, not a noise modifier; merge the pieces first, displace, then split. (1 voice, READ [A3])
- "My largest bumps on Bridgehampton are .065" (unit not stated; READ [A1]).
- One voice says the engine "reacts really strongly to very little amplitude variation" and ships tracks with a gentler bump layer as an option. (SUMMARY)
- Without geometry: `surfaces.ini` has `SIN_HEIGHT` ("height of the bumps in meters") and `SIN_LENGTH` (a count per metre: 2 means 0.5 m waves). Values people settled on: 0.0025 to 0.005 height (2.5 to 5 mm, my conversion), length 20. Set near 0.2 and the car sinks in. The wave is a plain sine, every bump alike. (READ [A8], 4 voices)
- The patch can swap that sine for Perlin noise per surface: `_EXT_PERLIN_NOISE = 1`, with `_EXT_PERLIN_OCTAVES` 1 to 10 and `_EXT_PERLIN_PERSISTENCE`. (READ [C3])
- Camber in Blender: road as an array along a curve; set the curve's twist to "Z-Up" or a camber change in one place twists the whole track; spline resolution 64 not the default 12; keep the curve modifier live, never apply it. (READ [A1])
- BeamNG maker's rule of thumb: banking "a maximum of 5 degrees is suitable for a mountain road"; banked bends push the car into understeer. (1 voice, READ [B5])
- Crown, kerb height, shoulder drop: **no numbers found.** Lake Louise v2 "adjusted road lip height and slope to reduce cars being pulled onto the shoulder", so the edge matters, but no figure. (READ [L4])
- Laser data: Kunos scans (EVO: lidar for the whole region). Map2Lap builds Assetto tracks from public lidar and map roads; a reviewer says on hilly ground "the bumps on the track are far too large for actual racing", which is raw elevation data showing through an unsmoothed road. Its makers say "Short routes (2-20 km) work best". (READ [E1], [D1]; review SUMMARY)

### Joins and what goes wrong
- "any 'hole' in the road meshes cause issues"; one maker keeps the whole road as one mesh for that reason, which collides with the size rules above. (2 voices, READ [A1]) The workable middle: cut pieces with shared edge points, never re-smooth a piece alone. (OWN)
- Smoothing by subdivision before adding noise "would create holes on the edges where the roads and meshes connect". (1 voice, SUMMARY)
- BeamNG hole check: drop the road mesh 2 cm, look for land poking through, undo. (READ [B5])
- **The tyre touches at one point.** Kunos's own account of the later game: the single point "will get the worse possible condition of the stepped curb"; it can stay "down on the asphalt" while the tyre looks to be on the kerb. The patch has an "extra contact points" option. (SUMMARY, several posts) So a step in the driven mesh is felt as a blow. Kerbs and edge drops want a ramp in the driven mesh even where the seen kerb is square. (OWN)
- Cars falling through: check normals, piece size, and spawn height (spawn markers sit 1 to 2 m above the road). The patch has `RIGID_FLOOR_COLLISIONS`, off by default: "not that good of an idea ... but it might help with cars falling through ground". (READ [A2], [A4], [C2])
- Walls: an unseen "as-simple-as-possible" `1WALL` mesh, not the seen rail. (READ [A4]) The patch also takes boxes, capsules and planes written in `surfaces.ini` (`[COLLIDER_BOX_...]`, `[COLLIDER_PLANE_...]`); it says boxes in place of wall meshes "might provide some performance and stability improvements", and a plane "might possibly work for" blocking places cars must not reach. (READ [C4])
- Not found: the Kunos track pipeline document, the Race Track Builder manual, any stated triangle size a tyre can feel.

## 4. Roads for many kinds of car
Little direct writing found. What there is:
- **Widths in use** (database figures, likely nominal): Black Cat County 15 m, Highlands 10 m, Union Island 10 m, Gunsai 11 m, Project Touge 6 to 20 m. (READ [K1], [K2], [L3]; last two SUMMARY) A BeamNG maker lays the first mesh at 16 m "as a minimum for a European country road" and then paints the tarmac narrower inside it, so the smooth band is wider than the road. (READ [B5])
- **Lake Louise v2, tuned after players drove v1** (READ [L4]): "reduced excessive slopes"; mountain road made narrower; "adjusted jumps" after a tunnel; about 10 corners reshaped; more signs and guard rails; pull-outs added; road lip lowered. The paid roads keep "three major jumps" on purpose on the narrow road.
- **Crests and dips** (1 BeamNG maker, READ [B5]): "If you have crests place them on straight passages"; "make a curve's vertex a little lower"; "High curves are dangerous and harder to control"; fast roads want longer spacing between shape points, "up to 1km", slow twisty ones short.
- **Fast cars and mesh:** the faster the car, the less fine mesh matters and the more long-wave shape does. (READ [R1] for the first half; second OWN)
- Not found: lane-width advice from free-roam makers, speed-bump or ramp limits, breakover angles, kerb heights for low cars. Those need the road-standards parts of this job, not forum lore.

## 5. Traffic and AI
- **Assetto's own AI: one line per layout, and it is a loop.** On a point-to-point road "it always stitches the end to the start"; proper lines "isn't fully supported by AC engine for A to B tracks". (1 voice, READ [A7])
- **Two-way traffic in single player** is a trick on that one line: the line runs up one lane and back down the other. Side limits are clamped to the lane (1.5 m, 1.8 m in two reports); the patch's "AI flood" and "allow wrong way" switches are needed; cars vanish behind and reappear ahead. Pacific Coast rebuilt both end stations so the line can turn round. (SUMMARY) Recorded lines over 10 km are slow to load and save. (1 voice, READ [A1])
- **The patch's traffic tool** (READ [T3], [T4]):
  - "A small experiment", offline, no replays.
  - The map supplies no lane data in its meshes. The grid is drawn in the game (Objects Inspector, Tools, traffic planner) and "saved as 'traffic.json' next to 'surfaces.ini'". The editor's parts, by file name: lanes, intersections, areas, rules, traffic-light programs, connections.
  - The track must turn on extended physics: `WAV_PITCH=extended-0` in `[SURFACE_0]`, and `ALLOW_TOOLS=1` under `[_SCRIPTING_PHYSICS]`.
  - Cost: the plain game "will crash on this value", and `surfaces.ini` is "the file that's being checked for integrity with most online servers". (READ [C1], [C2]) So ship it as an optional layout, not in the base map. (OWN)
  - Many people publish traffic plans for other makers' maps (two files dropped into `data`). A reviewer: "still at rough state", intersections and speed among the weak spots. (SUMMARY)
- **Servers (AssettoServer)** (READ [T1], [T2], [T5]):
  - Traffic runs on the server from `fast_lane*.ai` files in the track's `ai` folder: one file per lane or branch, several at once; version 0.0.55 can give each layout its own.
  - A YAML file joins them: a junction has a start point on one spline, an end `file@point` on another, a `Probability` (0.2 = one car in five turns off), and indicator distances (defaults 75 m before, 50 m after). `ConnectEnd` joins a spline's end to another.
  - "Make sure that the AI splines intersect." "Do not record the same lane multiple times." "Obstacle detection between AI cars does not work between different splines", so overlapping lanes give cars driving through each other.
  - The number of traffic cars is the number of extra entries in the entry list. Safety distance under about 12 m makes cars brake as they spawn.
  - Players whose own copy has a single-player AI line get thrown back to the pits; the fix is renaming their `ai` folder. So a map meant for servers ships its single-player line in a separate layout. (first half READ [T5]; second OWN)
- Several AI layouts for one map: yes, each layout folder has its own `ai`. (READ [A6])

## 6. Spawns, teleports, timing, layouts
- **Spawns are pits.** Markers `AC_PIT_0`, `AC_PIT_1`, ... (no leading zeros), 1 to 2 m above the surface, Y up and Z forward; wrong axes break wheels on spawn. "Where you spawn depends on where the pit for each index is located". A server's car slots cannot exceed the pit count. (READ [A4], [T5]; last SUMMARY) Free-roam maps therefore carry many pits in clumps around the map: LA Canyons 100, Union Island 45. No hard upper limit was found.
- **Teleports are the server's, not the map's.** `[TELEPORT_DESTINATIONS]` in the server's `csp_extra_options.ini`: `POINT_0 = Name`, `POINT_0_GROUP`, `POINT_0_POS = X, Y, Z`, `POINT_0_HEADING` in degrees; it invalidates the lap; each car must be allowed in the entry list. Coordinates are read off with the Objects Inspector. Map makers and fans publish ready lists. (READ [C5], [T5]; last SUMMARY)
- **Free-roam server switches:** `ALLOW_WRONG_WAY = 1` under `[EXTRA_RULES]`; `NO_BACK_TO_PITS`. A server asks for a minimum patch build by writing the track as `csp/<build>/../<track>`. (READ [C5])
- **Timing.** Lap: `AC_TIME_0_L/R` is the line, `AC_TIME_1_L/R` and on are sectors; one guide says "You can place only 2 intermediates". Point-to-point: `AC_AB_START_L/R` and `AC_AB_FINISH_L/R`, with "No starting grid". (READ [A4]; one guide only)
- A layout holds one such run. Several timed touge runs on one free-roam map means one layout per run, or scripts on a server (AssettoServer bundles a `RaceChallengePlugin`; I did not open it). (first half OWN; second SUMMARY)
- **Layouts over the same ground: yes.** The main `.kn5` (named exactly as the folder, or the game will not start) holds shared ground. Each layout has its own `.kn5`, a `models_<layout>.ini` listing the main file as `MODEL_0` and its own as `MODEL_1`, a folder with its own `data` and `ai`, and a folder under `ui`. (READ [A6]) So the layout file carries that layout's markers, timing gates and closing barriers. (OWN)
- The patch reads the real pit count from `[BASIC] PITBOXES` if the menu file is wrong. (READ [C6])
- Drag strips: nothing found on what the game's drag mode needs from a track.

## 7. Making of
- **LA Canyons** (maker's forum comments, SUMMARY): the hard part was the 3D tool itself and cutting roads and scenery "into pieces small enough for the Kunos editor"; the road mesh once reached about 110 million polygons and was brought down to about 1.8 million.
- **Shutoko Revival Project:** began October 2018 with a small team (an unverified encyclopedia page, SUMMARY). Its 0.9.3 areas were "entirely made from scratch, using photogrammetry data" from a map service's 3D view, none of it shipped; doing so "revealed mistakes" in the older roads it inherited from a commercial game. Needs patch 0.2.3. (READ [M2])
- **Union Island:** built "from the ground up" as a first track: true island outline and heights, invented roads. (READ [L2])
- **Lake Louise:** invented road on a real place's look; reshaped after release from what players hit. (READ [L4])
- **Italy (BeamNG):** hand-built, delayed for performance, frame rates then raised "up to 240%". (READ [B2])
- **BeamNG road tutorial** (a community maker; READ [B5]): lay a wide mesh road with evenly spaced points; press the land up to it, then down onto it, at full pressure and least softness; check for holes; paint gravel then narrower tarmac; add bumps with one stroke of noise at the lowest pressure, "minimal and irregular"; "Any handish editing of the topology may break the frequency and flow of the road."
- **Tools named across sources:** Blender curve-and-array roads [A1], [B4]; 3ds Max displacement [A3]; Race Track Builder (Emerald Bay, SUMMARY); lidar via Map2Lap [D1]; photogrammetry as a tracing guide [M2]. Houdini: no free-roam maker found using it.
- No long devlog with hours or months was found.

## What this means for our export (OWN)
**Road-mesh spacing to aim for**
| mesh | along | across | piece |
|---|---|---|---|
| driven road, bends and anywhere under about 150 km/h | 0.5 m | 0.5 m | 300 m or less, about 10k points, never over 25k |
| driven road, long fast straights | 1 m is defensible (the rFactor 2 guide allows lower density at speed) | 0.5 m | same |
| driven shoulder and first metres of desert | 1 m | 1 m | with its road piece, sharing edge points |
| driven open desert | up to 5 m | up to 5 m | 1 km or less |
| seen road | 2 m in bends under 100 m radius, 4 to 8 m on straights, shrink-wrapped to the driven one | 3 to 5 strips (edge, lane, centre, lane, edge) | by draw budget, see yesterday's file |
- Cost check: 40 km of 8 m road at 0.5 m is about 1.4 million points and 2.6 million triangles, never drawn. Kunos's Nordschleife is 0.73 million for 20.8 km, so this is the same order.
- Test first whether 0.5 m everywhere is needed: build one 2 km stretch at 0.5 m and at 1 m and drive both in a road car and a fast car.

**What the driven road needs that the seen one does not**
1. Fine, even spacing, so hills and bends are not felt as flat plates.
2. The bumps: millimetres, added by displacement to the merged road, then split. Start at 2 to 5 mm; make the amplitude a setting, since one maker ships a gentler layer by choice.
3. No steps. Ramp every kerb, lip and shoulder drop in the driven mesh; the tyre is one point.
4. No holes at joins: neighbours share edge points exactly; bridges are their own meshes.
5. Correct names (`1ROAD_...`, `1SAND_...`, `1WALL_...`), no child nodes, not renderable.
6. Simple unseen walls where a fast car must not leave: boxes or a low wall mesh at drops, the dam, the canyon rim. Everywhere else, drivable desert as run-off, coarse.
7. An edge of the world that is honest: a seen barrier or a `[COLLIDER_PLANE_...]` behind seen terrain, not a wall in open air. (The plane's use for this is the patch's own "might possibly".)
8. Long-wave shape for the fast cars: crests on straights, no crest inside a bend, bend apex slightly low, banking 5 degrees or less.

**What free-roam players will look for on day one**
1. A loop. The loved maps are 20 to 120 km of road; at 80 km/h a 30 km loop is 22 minutes. A 12 km square holds this easily; filling it past that is not what the loved ones do.
2. Mixed roads on one map: a fast stretch, a twisty climb (the canyon and buttes), a calm lakeside or dam road. Side roads that end at something.
3. Many pits in clumps at places worth meeting: the showroom, the dam, the lake, the solar farm, a lay-by on the climb. Aim for 40 or more in the free-roam layout; LA Canyons has 100.
4. Pull-outs and viewpoints along the road.
5. A teleport list (name, group, position, heading) shipped with the map for server owners.
6. Traffic lines shipped beside the map: `fast_lane*.ai` per lane plus the junction file for servers; a patch traffic plan as an optional layout, because it breaks the plain game and integrity checks.
7. Layouts in one folder: free roam (no AI line, so servers do not throw players to the pits), a single-player traffic loop, one or two closed race loops for the fast cars, one timed point-to-point climb.
8. No falling through, no shaking far out, no stale unseen walls: the three complaints that recur.

## Not found
- The Kunos track pipeline document and any official figure for driven-mesh spacing.
- The Race Track Builder manual or its forum on mesh step.
- Any stated triangle size a tyre can feel; crown, kerb height, shoulder drop, ramp or breakover figures from map makers.
- Makers' write-ups for BeamNG's Utah, Johnson Valley, West Coast USA; their road lengths.
- An official road length for Shutoko; pit counts for Shutoko, Pacific Coast, High Force.
- Stelvio; Akina, Usui and Irohazaka as Assetto maps (only BeamNG ports' lengths turned up: Akina almost 8 km, Irohazaka about 5.5 km).
- Any desert free-roam map for Assetto.
- What the game's drag mode needs; a hard limit on pits.
- Measured server shares by map; Reddit threads; first-hand reading of Overtake reviews (403), so section 2 is thin and mostly SUMMARY.
- The rFactor 2 "Track Technology" PDF was fetched but could not be read here (no PDF reader on this machine); the figures used are from the same studio's web guide.
- Richard Burns Rally stage makers' method.

## Keys
[A1] https://assettocorsamods.net/threads/road-how-to-physical-and-visual-layer.996/ · [A2] https://assettocorsamods.net/goto/post?id=20848 · [A3] https://assettocorsamods.net/threads/how-can-i-add-bumps-and-better-cambers-to-my-track-on-3ds-max.865/ · [A4] https://assettocorsamods.net/posts/17/ · [A5] https://sites.google.com/site/hagn99/assettocorsa/modding/tracks/track-kn5 · [A6] https://assettocorsamods.net/posts/2037/ · [A7] https://assettocorsamods.net/threads/is-it-possible-to-do-a-proper-ai-lane-in-a_to_b-track-hill-climb.1077/ · [A8] https://assettocorsamods.net/threads/how-to-set-a-constant-grumble-noise-in-the-surfaces-ini.2945/
[R1] https://docs.studio-397.com/x/vQFDAg (marked there as an old version)
Patch docs, base `https://cup.acstuff.club/docs/csp/tracks/`: [C1] enabling-extended-physics · [C2] general-extended-physics-options · [C3] surface-tweaks · [C4] geometric-colliders · [C6] general-options
[C5] https://github-wiki-see.page/m/ac-custom-shaders-patch/acc-extension-config/wiki/Misc-%E2%80%93-Server-extra-options
[T1] https://raw.githubusercontent.com/compujuckel/assettoserver-docs/master/versioned_docs/version-0.0.50/ai-splines/junctions_guide.md · [T2] https://assettohosting.com/en/article/traffic-simulation-ai-lanes-assetto-server · [T3] https://github.com/ac-custom-shaders-patch/acc-lua-internal/tree/main/included-tools/traffic · [T4] the same, `/src/editor` · [T5] https://assettoserver-docs.pages.dev/docs/faq
[M1] https://shutokorevivalproject.com · [M2] https://github.com/John5i4/Shutoko-Revival-Project/wiki/Shutoko-Revival-Project-0.9.3-Release
[L1] https://holymod.com/en/assetto-corsa/guias/assetto-corsa-free-roam-touge-maps/ · [L2] https://www.simrace247.com/2021/09/18/the-ultimate-assetto-corsa-free-roam-mod-union-island/ · [L3] https://www.assettohub.com/track/union-island/ · [L4] https://bsimracing.com/?p=57070 · [L5] https://www.thedrive.com/news/huge-assetto-corsa-mod-adds-portugal-open-world-map-with-city-streets-dirt-roads-and-highways
[K1] https://xgamingserver.com/tools/assetto-corsa/track/ks_black_cat_county · [K2] https://xgamingserver.com/tools/assetto-corsa/track/ks_highlands
[P1] https://steamcommunity.com/app/244210/discussions/0/3819654644919837783 · [P2] https://steamcommunity.com/app/244210/discussions/0/5312592706218870422
[E1] https://simgasm.com/blogs/articles/how-big-is-the-ac-evo-eifel-free-roam-map
[B1] https://documentation.beamng.com/official_content/levels · [B2] https://beamng.com/game/news/patch/a-small-car-on-a-big-map-version-0-15-released/ · [B3] https://beamng.com/threads/how-to-create-roads-as-smooth-as-are-in-the-default-maps.4215/ · [B4] https://beamng.com/game/news/blog/creating-urban-environments · [B5] https://www.beamng.com/goto/post?id=1717605
[D1] https://github.com/zabooz/map2lap
SUMMARY-only pages (not opened, refused or search text): overtake.gg downloads and threads for LA Canyons (15067, 134910), Pacific Coast (12087), High Force (30347), Union Island (45276), the two-way traffic tutorial (207221), the tyre-model blog thread (171148); modland.net listings for Shutoko, Project Touge, Gunsai, Transfagarasan; gtplanet.net mods thread; allmods.net Aspertsham; beamng.com forum posts on Roane County and a lake map.
