# Map: the world's size comes first, 5 GB at most (librarian, L, 2026-12-28 00:3x)
REPLACES the order in `handoff_lighthouse_2026-12-27-D.md` "The work": this goes before the stutter. Builds on `map_lighter_world_2026-12-27.md` (its measurements stand; not repeated here).

**HIS, 00:25:** "before we work more, lets install both the hub, and the map on assetto"
**HIS, 00:26:** "but also wait, the work i want to do first is that, how can we optimize the size of the map to be smaller, it reminds me of like, the helldivers 2 optimization black magic update that made it go from like 100+gb to under 25. we need to figure that type of thing out, the maps should be no larger than 5gb??"

**What he will see:** the same world in his game, in a folder of 5 GB or less.

## What Helldivers 2 did (press reports of the makers' post; the post itself not read)
154 GB to 23 GB, about 85 % off, by taking out copies of the same data, laid many times over so that old spinning disks need not search. No picture made worse. https://www.tomshardware.com/video-games/pc-gaming/helldivers-2-install-size-slashed-from-154gb-to-just-23gb-85-percent-reduction-accomplished-by-de-duplicating-game-data-an-optimization-for-older-mechanical-hard-drives

## Ours is the same illness (D's figures, 12-27)
2.55 GB of spares the game never reads; 1.02 GB of pictures that are the same ones again; and every bush, pump and post written out in full wherever it stands.

## FOUND: a way to keep a shape once. It takes back "no way found for tracks to share a mesh but `[TREES]`"
- **The patch's own list of script calls,** on this laptop, 0.3.1: `extension/internal/lua-sdk/ac_apps/lib.lua`, `loadKN5`: "KN5 would be loaded in a pool and then copied here (with sharing of resources such as vertex buffers). This generally helps with performance." So one file on the disk, one on the card, stood many times. `loadKN5LOD` takes its pictures from a main file. OPEN: whether a TRACK's script has the call (read in the apps' list); whether such copies cast shade, take the soft dark, are hidden by distance; how many it bears.
- **`models.ini` gives each file a POSITION and ROTATION.** Whether one file named many times is shared in memory: not known. ks_highlands' drift layout names 9.kn5 twice, both at 0,0,0: no proof of anything.
- **`[MODEL_REPLACEMENT_...]` INSERT with OFFSET, ROTATION, SCALE:** one model file, stood by a setting. Not for what is hit. https://github.com/ac-custom-shaders-patch/acc-extension-config/wiki/General-%E2%80%93-Model-replacements
- `clone()` is NOT it: it copies a reference, not a model.

## The way, by what it gives
1. How much of the 8.9 GB of shapes is repeats decides everything. Counter ready: `C:/consonance-scratch/lib-world-1228/repeats.cjs` (to be a setting of the bench `kn5-weight`); run on the world being written on L now. Copies stretched or mirrored count as different, so it says the least that can be saved.
2. Spares beside the world, not in it. Pictures once, and packed. What is hit, with fewer triangles where flat.
3. Shapes kept once and stood by the script or the settings: first ONE small trial in the game, one plant and one pump, a few hundred times: does it show, shade, hide by distance, and what does it cost a frame.
4. Then Windows' own packing for the folder (lossless; loading time measured), and the zip.
**Bar:** 5 GB in the folder before 4 is counted; no picture worse; no slower in the game.
TIER: prove it — seen at once: no; cheap to undo: yes
**Wrong if** he sees a difference, a wheel feels one, or it got small by making something worse and nobody said so.

## His small remarks, collected (no ring, no branch of their own)
- **The hub's drive changes shade at a straight cut** (his picture, 00:3x; its name: "ashpalt different color wtf i think i like the lighter shade"). Read in the code, not yet proven by a changed picture: the hub's lane ends inside the gate at `startsAt` (`app/home/world/hub/roads.js:29`, `:36`), and the drive's own tar begins there (`outside/desert.js:183`). Two colours: lane 0.175 grey, tar `FRESH` 0.098 (`hub/roads_surface.js:19`). In his picture the light side is 3.5 to 4.3 times as bright, more than the colours alone give, so the two are likely LIT differently too (`lightOf` against `onLand`): look at both. Wanted: the lighter shade on both sides, no cut, by day and night. The Assetto twin copies the tar's number (`src/export/worldroads.js:53`): change it with the hub. Goes with the next hub build; NOT edited in the checkout while the world is written from it.
- **The hub's memory** (his, 00:43: "wtf does the hub rlly use 10gb of vram CRYING CAT SCREAM"). Measured on L, private memory by program: the web views held 10.5 GB with the hub open (d306fc84, 00:3x), under 0.7 once it was closed. That is the machine's own memory, NOT the card's; with one hub open, one reading. Not known: what in it is the most, and whether it keeps growing. On 12-24 one hub took 7.3 GB. With the stutter's inquiry (what the opening loads), and one bar for both: what is kept in memory after it has gone to the card.
