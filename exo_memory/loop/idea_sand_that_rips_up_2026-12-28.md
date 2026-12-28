# IDEA, LAST ON THE LIST: sand and dirt that rip up under the wheels (his, L, 2026-12-28 04:24)
**HIS:** "if i was rlly crazy id say DO THE DEFORMABLE TERRAIN WITH THE SAND AND DIRT FOR RIPPING IT UP OFF ROAD, but good bye frames, UNLESS WE CONTINUED BLACK MAGIC POWA. Leave that as a crazy last addition to the map once we get it done and if we have room to do so resources"

**When:** after the map and the hub are done, and only if frames are left. Not before; nobody starts it.
**What he will see:** off the road the wheels plough. Ruts with raised edges behind the car, that catch the low sun; donuts stay as donuts.

## Why it need not cost the map
Only the ground near the car is soft: a square patch that travels with it, one height picture, the wheels press into it. 12 km of desert or 1 km, the same price. Others do it: a height picture pressed by what walks on it, raised with extra triangles near by (Batman: Arkham Origins, GDC 2014, slideshare.net/colinbb/gdc2014-deformable-snow-rendering-in-batman-arkham-origins; read as a search extract, not whole).

## What the patch has (0.3.1, read, nothing tried)
- Ground raised by a height picture with extra triangles, to 40 m: `Material_DisplacementMap`, `UseTessellation` (`extension/config/tracks/common/materials_track.ini:122`; "requires specially prepared mesh").
- A script can draw into a picture and hand it to a material: `research/csp_as_its_makers_2026-12-28/03_drawing_and_sound.md`, section 1 A. Whether that height picture may be ours, changing live: the first thing to try.
- Dust and thrown sand from a script: the same page, section 4.
- Grass already lies down under wheels: `grass_fx.ini` `[DEFORMATION]`.
- Our own tyre marks for dirt and sand (D950): `loop/map_dirt_tyre_marks_2026-12-26.md`.

**HIS, 04:24, how:** "it could just be an elegant 2D map that is deformed into a pseudo 3d shape, idk just spitballing". That is a known way (parallax mapping), and the patch's same material has it: "could work either in parallax or tesselation mode", with `UseParallaxShadows` (`materials_track.ini:119-126`). A flat height picture, looked into at a slant: ruts seem deep, with shade in them, and no triangle is added. Its limit: it stays flat at the very edge, so a rut seen dead level, or against the sky, gives it away; from a car's seat looking down on sand it holds. **This goes first,** between steps 1 and 2; true depth only if his eye asks for it.

**HIS, 04:26, the bar:** "as long as it looks good from other drivers pov of the trail it will be good, people know its still assetto lol and to not expect the craziest shit, but if you think of it like that, that gives us every opportunity to rewrite what people think is possible, and what can run GOOD". So it is judged from the car behind. Each machine draws the trails of every car near it: a wheel's `contactPoint` is a field of every car the script reads (`ac_track_script/lib.lua:4549`), so nothing need be sent. Not settled: how true that point is for another player's car (the load of one is not, `:4534`); and one who joins late has no older trails.

## Steps, each good by itself
1. Ruts as light only: the pressed picture changes how the sun falls on the sand, nothing is really lower. Cheapest, and most of the look.
2. Real depth close by, with raised edges.
3. Ruts that stay behind for the session, coarser.
4. The feel: the game's wheels roll on fixed ground, so a rut does not steer a car. Drag and grip in soft sand are his to judge, and need the same for everybody online.
**Wrong if** it costs him frames on the road, where there is no sand to rip.
