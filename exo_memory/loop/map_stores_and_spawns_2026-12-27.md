# Map: inquiry 4, the stores, the stations and the spawns (librarian, D, 2026-12-27 12:4x)
**His words, whole:** `loop/idea_eco_stores_and_spawn_menu_2026-12-27.md` (05:06 to 05:11). "Dont start yet" is lifted by his 09:16 (`loop/order_do_up_to_5_2026-12-27.md`). Opens when D983 has only its join and landing left.

**What he will see:** in Assetto he starts at the hub's top car park, drives, and the first time he rolls into a place its name comes up, beautifully, and is gone. Then a menu takes him to any place he has found, and at a station he fills up. In the hub's map stand three or four bright green stores of one brand.

READ FIRST: his words above; `research/roads_for_real_cars_2026-12-24/06_freeroam_maps.md` section 6 and its lines 188 to 192; `loop/map_finish_the_map_2026-12-27.md` piece 2; the patch's own reference in his game (`G:/SteamLibrary/steamapps/common/assettocorsa/extension/internal/lua-sdk/ac_track_script/lib.lua`, read only): 7697-7715, 14178-14232, 14540.

## Checked by me, 12:4x
- **A track's OWN script may do it all; no app to install.** Its reference has `physics.setCarPosition`, `teleportCarTo`, `setCarFuel`, `resetCarState`, `allowed()`, `ac.storage`, and drawing of text and pictures.
- **It needs a yes in the track's `surfaces.ini`.** Extended physics is on in his world (`WAV_PITCH=extended-0`); `[_SCRIPTING_PHYSICS]` holds `ALLOW_APPS=1` and not `ALLOW_TRACK_SCRIPTS=1`. The reference puts it in that block; a search extract of the patch's wiki names another. Read the page: https://cup.acstuff.club/docs/csp/tracks/general-extended-physics-options (not opened by me).
- `setCarPosition` lays the car on the track's surface and spoils the lap; so does `setCarFuel`. Right for cruising, so **the menu is shut in a race.**
- **Online:** a server has its own teleport list (`[TELEPORT_DESTINATIONS]`, our research, section 6). Whether a track's script may move or fuel a car there: not known, nothing found. The script asks `physics.allowed()`; if no, it shows names only and says why the menu is shut.
- Today: two pits, two starts, one hotlap start (`src/export/worldwrite.js`:107).
- No finished example found: neither in his game's folders nor by one search.

## Settled from his words
- Main spawn: his T-180 track once it stands; until then the hub's top parking lot. A setting of the world, not a fixed place.
- Others: racing circuit, drift circuit, the gas stations, the racer's garage. **The garage is, by my reading, the racer's workshop at the end of the hidden canyon** (`areas/hidden_canyon/ends.js`:101): out in the middle of nowhere, its door half up. If he meant another, it is one row in a table.
- Found by driving in; hub, circuit and drift open from the start.

## The pieces
1. **One table of places:** name, spot, heading, ring, kind (start, station, garage), open or to be found. The hub's map, the game's markers, the menu, the names and a list for server owners all read it. Spots stand level, clear and out of the road, tested by the land's own heights. PROVE IT.
2. **Real pits too:** the game's own pits in clumps at those places (our research says 40 and more for free roam), so friends on a server start apart and it works without any script. In practice the game puts him at pit 0: the hub's car park.
3. **The script:** the ring, the name, the menu, fuel. Tried without the game, as Papa's cars were (`C:/consonance-scratch/p-d980-out/lua/run.mjs`; it is owed to the workshop, make it a bench here). Faults: no permission, a race, a replay, online, a car at speed, two rings at once, a saved list from an older map.
   - Moving the car: only when nearly still; a dark moment, then there; never onto a car that stands there.
   - Fuel: stopped in the bay; it fills over a few seconds, the pump's own sound, stops when he drives off.
4. **How it looks: a moving mock first,** one look for name, menu and signs. The name readable at 300 km/h, high, gone in about 4 seconds, no key. Taken from the hub's own style (`app/themes/`, its fonts), not from the store's. The menu is the map from above with the places on it; not found: a dark shape. Menu on a key that can be changed and on a wheel's button.
5. **The brand and its station,** in Blender, photographs first. Frutiger Eco: clean, bright, glossy, leaves, water, sky, glass (extracts only; open real pictures). A real one to hold ours against: Helios House, Los Angeles, 2007, a green station with a roof of steel triangles and 90 solar panels (https://en.wikipedia.org/wiki/Helios_House). **Invented name and mark, none near a real chain's.** Store, canopy, pumps, chargers, sign, all as parts, two or three sizes. Lit inside by night: it is the brightest thing for kilometres.
   - It is modern among old things: the stops of D983 keep their own characters and are the "other designed gas stations".
6. **Where they stand:** three or four stores, by the roads, a crossing, the town's edge, before a long empty stretch; none in view of another. Laid on the map from above for him to move by pen; built on our best guess meanwhile, each with a pad that can be shifted by one row.
Order: 1 first; then 2 with 3, 4, and 5 side by side; 6 joins them.

## Bounds
- No opening of Assetto without his word. So it ends built and tried outside the game, with ONE visit ready, asked for when he is back: can the script move the car, fill it, keep the list?
- In the hub's own drive: names of places too, if it costs little; no teleport there now.
- Nothing slower at any place. Every store has its far shape.
- Nothing from another author's mod is copied; no real brand anywhere.
TIER: 1 to 3 prove it — seen at once: no; cheap to undo: yes. 4 to 6 check it — seen at once: yes; cheap to undo: yes.
**Wrong if** he picks a place and lands in a wall, under the road or on a car; or a name comes up twice; or the store looks like a real chain's; or a race can be spoiled by the menu.
**For him, one at a time, when he is up:** the brand's name and look, from the mock; which garage; where the stores stand.

**RULED, his 18:50 of 12-27:** "sundew is a good name". The brand is Sundew; Fernway and Rainleaf are dropped.
