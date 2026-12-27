# IDEA, NOT STARTED: eco convenience stores, gas stations as pits, and a menu that picks the spawn (his, D, 2026-12-27 05:06)
**HIS:** "i had this idea for a modern "7/11" type brand convience store with the Frutiger Eco aesthetic, maybe 3-4 around the world, with gas stations too, maybe other designed gas stations that also become functional pits that can then be spawns. We have to think about spawns for the map, we might have to make our own menu or app that lets you pick the spawn location from within assetto, alternate pit spawns, so you spawn somewhere standard around the Hub where we pick player spawns, like on the top parking lot. but then from there, there will be a menu that lets you pick other pits like gas stations, even that racers garage out in the middle of nowhere can be a pit and spawn. Can also refuel from there. Dont start yet just as idea. Also spawns at the racing circuit and drift track"

## What it is, in parts
1. **The stores:** one invented brand (never a real one's name or marks), Frutiger Eco, 3 to 4 in the world. Photographs and real pictures of the style first.
2. **Gas stations,** some of the brand, some of their own design.
3. **Spawns:** the standard one at the hub, the top parking lot (he picks the places); others: gas stations, the racer's garage in the middle of nowhere, the circuit, the drift track.
4. **The menu in the game** that takes you to one of them.
5. **Refuelling** there.

## Seen tonight, read only, not tried
- The patch's own list of functions has them: `physics.setCarPosition`, `physics.teleportCarTo`, `physics.setCarFuel`, `physics.resetCarState` (`extension/internal/lua-sdk/ac_apps/lib.lua`:14744-14799). To find out first: which kind of script may call them (a track's own, an app), and what a server allows.
- The world has two pits and two starts today (`src/export/worldwrite.js`:167).
## To settle with him when it opens
Which places; which garage he means; alone, with friends on a server, or both.
**Place in the order:** an inquiry of its own, after the hub build, unless he says otherwise.

## Added 05:09: places are discovered
**HIS:** "i like the discovery idea, had the thought myself but also thought how would we implement that? Id like a cool animation when finding each location like a hud UI element saying the same of each place that is spawn."
- He read "the same" as "the name": the place's name comes up as you find it (my reading).
- Way: each spawn has a ring round it, sized to the place; the car inside it for the first time = found: name and animation, one sound, kept on the player's own machine, and the menu shows it from then on. Not found: on the menu as a dark shape without a name.
- Open from the start: the hub, the circuit, the drift track. One switch opens all (my proposal; not yet his yes).
- The name must be read at 300 km/h: high in the view, never over the road, gone in some 4 seconds, no key needed.
- One look for the animation, the menu and the stores' signs. Shown to him as a moving mock before it is built.

## Added 05:10: which places
**HIS:** "but think the hub is a spawn, the racing circuit is a spawn, the drift circuit is a spawn, all gas stations placed in aware locations that make sense for having it distributed."
- Fixed: hub, racing circuit, drift circuit. The gas stations fill the rest, spread by the roads and set where one would stand (a crossing, the town's edge, before a long empty stretch), not by a grid. Placed on the road map from above, his pen on it, before any is drawn.

## Added 05:11: his track is the main spawn
**HIS:** "once I make the t-180 track in the world, that becomes like the main spawns with the track itself, you know>?  the rest is like alterante spawns in the world"
- MAIN: his T-180 track, its own grid and pits, the game's normal pits and starts; a race begins there. ALTERNATE: hub, racing circuit, drift circuit, gas stations, garage, reached by the menu. Until his track stands, the hub's top parking lot is the main one.
- So the main spawn is a setting of the world, not a fixed place, or the world is written twice for it.
- The menu is for cruising: in a race it stays shut (my proposal).
