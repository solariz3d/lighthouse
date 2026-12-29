# Map: the world's files, only the near part on the card (librarian, 2026-12-29 06:20, L)
TIER: prove it — seen at once: no (memory); cheap to undo: yes (his map is not touched)

**What he will see:** the same desert, looking the same and running as fast, and the whole game at about 5 GB of the card, never over 6, where it is about 12.7 now.
**HIS:** 04:37 "please, we have to figure this out.. :(" · 04:44 "lets get the map fukn working good first before we worry about multiplayer" · 04:38 "we do not always have to stay in the bounds of what people think is possible with assetto modding" · 05:01, to Echo, "it has to be the canyons walls or the textures on them".

## READ FIRST
1. `loop/map_game_memory_2026-12-29.md`: his words, the table, the ladder, the target.
2. `handback/p-l414-near-E_2026-12-29.md`: the first cure, the trial's table, "The files' pieces".
3. `handback/p-l414-weigh-E_2026-12-29.md` and its `_evidence/needs.txt`, `weight.txt`.
4. `research/t180_v013_against_the_builder_2026-12-25/08_big_map_plan_on_new_csp.md`: the patch's streaming, and what was not found about it (from its line 203 on).
5. `research/assetto_whole_world_and_deeper_mod_2026-12-26.md`: how deep we can go if this falls short.

## Known (checked, with where)
- Drawn points in files 5,216 MB: land 1,722, places 1,488, made in Blender 724, cut walls 520, the rest. At most about 1.1 GB of files and script together is needed at a place on the roads, 1.45 with 300 m to spare (weigh-E).
- The way: the patch's own KN5 streaming comes and goes (near-E, row c). A file loaded by our script is never given back (row b): not that way.
- **The walls, counted by me in `roadside_land.kn5` today** (`C:/consonance-scratch/lib-l414/shared.js`): 4.86 M triangles, 11.16 M points, 2.3 a triangle; the land 0.68. But only 3.03 M different PLACES: the same place is written 3.7 times over because every face has a normal of its own (place and normal together: 10.47 M different). It is the chiselled look, not a slip. So points can be joined only where two faces lie nearly in one plane, or where the shader can make the face's normal by itself; at the very most 520 falls to about 150 MB. The gain in the picture has to be looked at.

## Pieces that hang together (the split is the chair's)
- **The files streamed,** the walls first, then land, then places: does each piece keep its distances, its shadows, its far version; holes after a jump of the camera; the first start, when the patch writes its cache; materials over the advised 1,000.
- **What must never stream:** `ground.kn5` (what is hit), lamps read off meshes, what the track's script names.
- **The walls' points** joined where the look allows. Apart from the streaming, in the maker of the walls (`src/export/world*.js`, the builder's `app/home/world/roadside/`); the hub may gain too.
- **The weighing after it,** same stops, same bench `world/in-assetto`, `world/kn5-weight`. The whole map does not fit the laptop as it is: parts on L, the whole on D, together with Echo's visit of three worlds.
**The seam:** streaming and the walls' joining both write `roadside_land.kn5`: one hands to the other.

## Not known
Whether streamed pieces keep far versions and blockers; what a jump looks like in a replay; a figure for the whole map with the first cure; whether D still has the world of 12-26.

**Wrong if** the card's figure falls and a stop is slower than today, a hole or a jump is seen while driving, or anything looks poorer beside the picture of today.
**Time:** L stops at 8:00 and all must be on origin before. Nothing goes into his game from L tonight.
