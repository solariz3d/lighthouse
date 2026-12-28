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

## Added 2026-12-28 04:35 (L): the menu is the T-180 HUB app, inside the game
**HIS:** "no the hub screen closes like it does to save resource, not CLOSE but you know, then, we can have our t-180HUB app in the app shelf in game in assetto, access that, and that will be where everything is controlled for teleporting around to found locations, other functions and features we have yet to implement, so everything will be done within assetto when the player is in the world, they just need to move the app to where they can access it fast"
- **So the hub does not steer the running game.** It sleeps as it does today. My live link (hub says "go", car goes; `research/csp_as_its_makers_2026-12-28/00_what_we_want.md`) falls away for this; it had been my idea, not his.
- One app, named T-180 HUB, in the game's own bar of apps. In it: the places found so far, and go there. What comes later gets its page in the same app. Places not found stay dark shapes (05:09 above).
- The player puts it where the hand finds it; the game keeps the place of its windows. A key or wheel button that opens it as well: my proposal (an app may wake on a `BUTTON`, `02_scripts_and_rights.md` "The app's manifest").
- Found places are kept by the app on the player's machine (`ac.storage`), so the hub can read them later if he wants them shown on its map.
- **HIS, 04:37, settled:** "yes come to complete stop, then can teleport to known locations". One rule everywhere, alone and online: full stop, then the found places light up. Rolling, they are greyed out and say why. A car on its roof or stuck in a ditch is stopped too, so the app is also the way out.
