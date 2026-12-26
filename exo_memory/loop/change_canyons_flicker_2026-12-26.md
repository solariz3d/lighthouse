# The canyons flicker: two causes, measured in the written world (librarian, D, 2026-12-26 16:4x)
**HIS, 16:30:** "canyons are also still flickering a lot, like shadows of them or idk in the distance and also more rarely up close, popin and spawn in"
FILES: `src/export/worldland.js` · `src/export/worldwrite.js`. For Papa (D940), before the world is written.
Adds to part 2 of `change_what_he_saw_on_the_second_drive_2026-12-26.md`, which had the shadow at the switch only as a guess and placed the switch at 1,500 m. **The switch is far nearer than that.**

Measured on the eight land files of `Z:/consonance/p-d924/w1/t180b_world_look` (`node C:/consonance-scratch/lib-from-L-1225/drive2/land_switch.cjs <world> land_N.kn5`, small memory). That this copy is the one installed is taken from the record, not compared here.
1. **A rock loses its shadow the moment its fine copy goes, well inside the reach of the game's shade.** No coarse copy casts (`castShadows: i === 0`, confirmed by the flag in the three files looked at for it). Of 2,340 fine pieces over 40 m tall, **613 end before 700 m, 532 more by 1,100 m, 16 more by 1,500 m**: half of the tall land. The game throws shade out to 1,500 m. So canyon-size shadows go out and come back as he drives. Cause: `stepsOf` scales the distance by the tile's own step, so the finest tiles, the steepest rock, change first.
2. **Fine and coarse stand in one place together for a while.** `sealed` keeps a fine piece until every coarse one is there; at the widest that lasts 1,663 m of driving, though half the pairs are under some 250 m in every file. On a grid of eyes over the map, some 13 pieces are doubled at any time, up to 53 in one file at one spot. Two nearly equal surfaces win by turns: flicker. (That this is what he sees is inferred; that they are drawn together is reckoned from the distances in the files.)

## What must come out
- Every rock that can throw shade inside 1,500 m throws it, from whichever copy is there, and from ONE of them. By figure against the 360: the shadow pass costs. A light caster of its own, or shade written into the land, are the ways to weigh.
- Fine and coarse change at one place with one middle, so the doubled stretch is near nothing, and no gap opens. If the game can fade between them, look that up first.
- "More rarely up close": inside 500 m neither of the two explains it. The shade's own coarse steps (`BIASES`, 1024 dots) stay the guess there; not measured.
- Places (`stepped` in worldwrite.js) have the same seal and `shadows` flag: look at them with the same eye.
- Look MOVING, along a canyon road by day, 400 to 1,800 m from the walls.
TIER: check it. **Wrong if** a shadow goes out or a wall shimmers as he drives toward it; or a hole shows sky through the land; or the frame is dearer than the win of D940.
