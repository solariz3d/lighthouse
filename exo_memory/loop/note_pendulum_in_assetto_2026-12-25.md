# Oscar's pendulum in Assetto (librarian, L, 2026-12-25 04:58)

**HIS, 04:53:** "i love the idea from oscar, but at the same time, how does the physics work and translate to assetto?"

**Read, nothing tried.** T-180 `o-l406-pendulum` fbffe868; `extension/internal/lua-sdk/ac_track_script/lib.lua` on L; the CSP pages "dynamic physics objects" and "general extended physics options" (cup.acstuff.club/docs/csp/tracks/).

- **Ours is no simulation.** Where the bob is comes out of the clock by one formula (`pendulum/sums.js`, `at`). 18.2 s there and back, some 30 km/h at the lowest point. So it can be written again anywhere there is a clock and a node to turn.
- **Tripod, bowl, bank:** plain track mesh. Solid, one can drive on it.
- **The swing:** a track script turns a node every frame (`setRotation`, lib.lua:9893). Needs CSP; without it the bob hangs still.
- **Same for all online:** `currentServerTime`, "synced on all clients" (:5091); it is 0 offline, so there the PC's clock (`systemTime`, :4965). It starts from 0 at a new session, so the line's slow turn has to come from elsewhere.
- **Being hit by it:** a solid body can be made and moved by script (`physics.RigidBody`, :11084; `setTransformation`, :10958). The track must allow it: `surfaces.ini`, `[_SCRIPTING_PHYSICS] ALLOW_TRACK_SCRIPTS_DYNAMIC_OBJECTS = 1` (0 by default), with extended physics on. **Not known:** whether it shoves a car like a real weight, or is itself knocked aside; and whether online allows it. The pages do not say.
- **The lines in the sand** (his second question, 04:57): ours are not dug either. `pendulum/index.js` works out for every spot how long ago the line lay over it, and draws it darker or fainter. A track script can draw a mesh with a shader of our own and hand it numbers every frame (`render.mesh`, lib.lua:15030), so the same sums go over. The line turns 10.6 degrees an hour, so each PC's own clock is near enough. Drawn only: wheels do not feel the grooves and do not wipe them. Not tried.
- **One test settles it,** with the first test of the hub's world in Assetto (`map_first_assetto_test`, his 13:19): an empty pad, one ball on a line, one car that stands in its way. He is told before anything of Assetto opens.

**Wrong if** two players see it at different places; or it goes through a car; or a hit throws a car off the map.

## An app of our own
**HIS, 04:54:** "since we are on the newer csp, we could utilize an app or make our own for any unique feature we want"

Agreed, and already looked into: `research/t180_v013_against_the_builder_2026-12-25/08_big_map_plan_on_new_csp.md:118-140`. L has 0.3.1, build 4302. **Things that belong to the place** (the pendulum, the fountains, the water, lights) go in a script inside the track's folder: it loads with the track, nobody installs a second thing. **Things that belong to the player** (a panel, saved settings, anything that writes files) go in an app of ours, a second folder in the game. Both can be true at once. None of it was tried.
