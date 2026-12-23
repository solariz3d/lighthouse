# Map: walk round the hub (librarian, D, 2026-12-23 14:2x)
**HIS, 14:18:** "and then yes i forgot to mention, why not shouldnt the player be able to walk around, it could be like forzavista or whatever, can walk and jog, crouch, jump, like the absolute game controls slide even Xd"

## READ FIRST
1. His words. 2. **The Absolute's movement, built and tuned by his hand:** `C:/Users/nname/Desktop/dreamzone-3/sim/params.h:25-112` (every number with its meaning), `sim/world.cpp` (the rules), `sim/tests/` (jump, slide, step). At c2af9d9. 3. `loop/buildpath_movement_2026-11-13.md` (his words on it, what was found), `handback/p-l164-movement-E_2026-11-11.md`, `p-l171-movement-tech-E_2026-11-12.md`. 4. T-180 at 200fe70f9: `app/home/world/noclip.js` (how a player's keys already take the camera and give it back), `hub/sizes.js` (the hub's shape as numbers), `hub/roof_plan.js`, `areas/plan.js`. 5. `loop/map_soundscape_2026-12-23-D.md`: walking up to a speaker is the point of both.

## What carries over
**The same numbers, not new ones:** eye 1.65 m, walk 3.0 m/s, sprint 7.0 in 0.6 s, crouch 1.8 m/s and 1.0 m tall, jump 1.2 m high, a late jump and an early press each forgiven 0.12 s, slide from 5.0 m/s with +2.0, steps to 0.4 m climbed. The game is C++ and the hub is a web page: the rules are written again, and **the game's own tests come along** as the check that it feels the same.
Left out: wall-run, dive, roll, vault, the 10 m/s long build, momentum. A showroom is not a chase; the vault may come later for the low walls. (My cut; his to widen.)

## What it needs that is not there
- **Something to stand on and bump into.** The hub has no walls for a body. It is built from numbers, so a plain set of shapes for the feet can be made from the same numbers: floor, spiral, roof, walls, pillars, the cars as boxes. Never from the drawn triangles.
- **A bound.** First the hub, spiral and roof. Outside only by the paths until the new land is in: 6 km of desert at 7 m/s is a quarter of an hour. Falling out puts him back on his feet at the car.
- **The cars whole when he stands beside one.** He can walk to any car, so the light version (`note_d765_real_cars`) must give way to the full one as he comes near, unseen. That is a third reason for a car to be whole, beside "chosen" and "idle shot".
- **Surfaces at 0.5 m.** The camera never went that close; crouching shows it.

## Must do
- **W1** A key or a button on Drive puts him on his feet beside the chosen car; Esc gives the showroom's camera back exactly. Mouse looks. No key leaks to the hub, as in noclip.
- **W2** Walk, jog, crouch, jump, slide by the numbers above: the same input tape gives the same path as the game, to 2 cm. *A test against a tape from the game.*
- **W3** An hour's random walk never leaves the world, sticks, or passes a wall. *A test, no picture needed.*
- **W4** The same at 60 and 360 frames a second. *A test.*
- **W5** Under 0.1 ms a frame.
- **W6, Forzavista:** at a car, doors or bonnet only where the car's own files hold such a part. Most mods will not. Not promised; one reading of his cars says how many do.
**Wrong if** it feels like a different game from The Absolute, or he stops walking after a minute because there is nothing to walk to.

## Order
1. **Code alone, now, with no machine:** the walker and its shapes, tests W2 to W4.
2. In the hub behind a switch, after the speed work and the first minute are right.
3. With the soundscape: steps that sound by floor (the room has those from D656), speakers to walk to.
Later, his: walking out to the town and the drive-in; other players seen walking (not raised by him, only noted).
TIER: check it — seen at once: yes; cheap to undo: yes
