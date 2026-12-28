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
**RULED 01:21, his yes: 5 GB is a full map PACKED on the drive, his tracks in it; see `update_l412_loading_time_2026-12-28.md`.**

**Wrong if** he sees a difference, a wheel feels one, or it got small by making something worse and nobody said so.

## His small remarks, collected (no ring, no branch of their own)
- **The hub's drive changes shade at a straight cut** (his picture, 00:3x; its name: "ashpalt different color wtf i think i like the lighter shade"). Read in the code, not yet proven by a changed picture: the hub's lane ends inside the gate at `startsAt` (`app/home/world/hub/roads.js:29`, `:36`), and the drive's own tar begins there (`outside/desert.js:183`). Two colours: lane 0.175 grey, tar `FRESH` 0.098 (`hub/roads_surface.js:19`). In his picture the light side is 3.5 to 4.3 times as bright, more than the colours alone give, so the two are likely LIT differently too (`lightOf` against `onLand`): look at both. Wanted: the lighter shade on both sides, no cut, by day and night. The Assetto twin copies the tar's number (`src/export/worldroads.js:53`): change it with the hub. Goes with the next hub build; NOT edited in the checkout while the world is written from it.
- **Only the real protos in the hub** (his, 03:02: "i think there should just be the normal protos never said to add them or is it like auto add i dont get it, there arent extra copies could be a copy bbug"). `src-tauri/src/home.rs` lets every folder in that has "proto" as a part and the WRL tag; on L that is two copies more, `ma_proto_uniron_d1` and `ohyeah2389_proto_mach4_d1`, all their files dated 2026-04-29 02:53 to 02:54, with `x.tuned` and an unpacked `data`. Wanted: a folder whose name is another installed proto's name with an ending is a copy and is not listed (its test at `home.rs:622` says the opposite today). The folders are not touched; he does not remember making them, so "his own" in our notes was a guess. Goes with the next hub build.
- **A car's reflection in its turntable comes late on the first round** (his, 03:03: "the reflections of each car on the turn thingy doesnt load until you click the car and the camera flies over to it. huh maybe it just takes time to load idk bc going over in a circle again they are all there"). Read in the code: a car's material joins the decks' mirror only once compiled for it (`themes/og.js:100`, `visit` at :190), so until then the car has none. Not seen yet: which of the car's materials wait, and whether the fuller pictures worn at the flight ask again. Wanted: every car's reflection there before the camera sets off to it. With the hub's opening, whose queue is the same.
- **The hub's memory** (his, 00:43: "wtf does the hub rlly use 10gb of vram CRYING CAT SCREAM"). Measured on L, private memory by program: the web views held 10.5 GB with the hub open (d306fc84, 00:3x), under 0.7 once it was closed. That is the machine's own memory, NOT the card's; with one hub open, one reading. Not known: what in it is the most, and whether it keeps growing. On 12-24 one hub took 7.3 GB. With the stutter's inquiry (what the opening loads), and one bar for both: what is kept in memory after it has gone to the card.
  - **His bar, 02:54:** "what about the work to make the hub use less vram, tbh anything more than 4 is too much". Read as under 4 GB for each: the machine's memory (10.5 measured) and the card's (3.7 on 12-26, D, 3.1 without the far places: `handback/p-d914-back-O_2026-12-26.md:5`). First step when the hub opens: both figures on today's build, and what holds the most in each.
  - **Measured on L, 02:58 to 03:05, his own opening of d306fc84, a row each 3 s** (`handback/hub_memory_L_2026-12-28.csv`, GB of 1024): memory at most 9.69 (the page's process 3.93 of it), the card's 5.03. Both nearly there after 34 s (7.9 and 3.9); memory went from 7.2 at 73 s to about 9 while he looked round. Over half is outside the page; the column for the graphics process reads 0, a fault of the script, so where it sits is not known.

## MEASURED on L, 01:0x, the world of 77b2557a (`C:/consonance-scratch/lib-world-1228/t180b_world_look`; the same, without spares, stands in his game since 01:06)
15.34 GB written; 2.44 of it spares the game never reads; **12.9 GB in his game.** Decimal GB throughout.
**Repeats** (`repeats.cjs` as they stand; `repeats_scaled.cjs` at any size, to 1/60 of a piece: the MOST that can be shared, the look not judged). MB now, once each:
| file | now | same size | any size |
|---|---|---|---|
| wild_bursage | 319 | 281 | 7 |
| wild_creosote | 98 | 96 | 4 |
| place_farms | 954 | 496 | 126 |
| ring | 149 | 93 | 24 |
| made | 1276 | 486 | not run |
| hub | 373 | 88 | not run |
| place_solarfarm | 397 | 74 | not run |
| place_well | 327 | 214 | not run |
| place_nuclear | 305 | 184 | not run |
| grandstand, circuit, dam | 303 | 141 | not run |
| roadside_land | 721 | 720 | 720 |
So about 3.1 GB of these 5.2 can go by standing a shape many times. **Pictures:** 1,168, 2.19 GB; 317 different, 1.09; 0.44 of those not packed.
**What repeats do NOT touch:** the eight land squares, 3.2 GB (each some 210 near, 190 far, 73 pictures); `ground.kn5`, what a car hits, 1.6; `roadside_land` 0.72.
**The sum, inferred:** 12.9, less 3.1 shapes, less 1.4 pictures = 8.4. What is hit at a quarter of its triangles: 7.2. **CORRECTED 01:3x: the land is thinned already and will not give it; see `update_l412_land_and_packing_2026-12-28.md`.** ~~The last 2 GB must come out of the land and its strip along the roads:** flat ground cut finer than its shape, near and far both. Without that, no 5.~~
**Packed without loss** (gzip 6 on samples): 12.9 to about 6.6 GB as it is now; so the smaller world downloads at some 3 to 4.

## Pieces, by what they do not share (the chair splits)
A. The land and its strip: fewest points for the same shape, millimetres named. B. What is hit: the same, no wheel feels it (prove it). C. Pictures once and packed; can one file's picture serve another? look it up or try it. D. Shapes stood many times: `ac_track_script` HAS `loadKN5` (read in its lib.lua); one small trial in the game first, announced to him. E. The writer: spares beside the world; places written side by side, for the write took 31 min on one thread. The writer's own way to share comes from D, so D's trial is first in time.
Counters become settings of the bench `kn5-weight`. L has 32 GB: one whole write at a time, and none while his hub is open.
- **The hub's starting levels** (his, 07:02, with the hub open: "do 50% music, then 75% for cars sound"). Done in code: T-180 branch `lib-hub-levels` on 77b2557a, two commits, `app/home/controller.js` DEFAULTS (music 0.3 to 0.5, then 0.4 at his 07:06 "40% normal vol i think", sound 0.35 to 0.75) and its test. NOT on main, not installed: it goes with the next hub build. A level already saved on a PC wins over it, so on his own the sliders are his to set, once a machine.
- **The row T-180s / Protos / Novice goes, the two copies too** (his two pictures, 07:10: "remove whole top part it is redundent since you can press change car to go through the whole list"; "remove those protos too wtf"). Built on his hub: `lib-hub-tonight-2` (T-180, on d306fc84, never pushed: it holds his songs), f477a795. A copy = a proto's folder name with an ending of its own beside the proto itself, `_active` excepted; his folders are not touched. For main: the two commits of f477a795 and the levels still to be brought onto `lib-hub-levels`, without the songs. The Drive panel's and the controller's tests 83 of 83; the Rust test is changed, not yet run.
- **The two windows of the Drive page smaller** (his picture's name, 07:14: "can we some how rework these two windows to take up less room in an elegant way"; "could do different variations in a artifact"). Page "Drive page, five ways", https://claude.ai/artifact/Ca2CnesQ4RXBiHzL2WUGgw, private, five clickable layouts. Of the view behind panels, counted by the page: now 23 %, one strip 15, two cards 12, one dock 13, no boxes 10. **HIS PICK, 07:20: "one dock but make it a little thinner".** Built on `lib-hub-tonight-2` after d0ce0ca2: 74 px high, the car and the track open their lists from their names, the options and the conditions fold upward. Looked at 1400x860 and 900x600; home-drive, home-drive-page and theme tests pass, design-tokens only its three old reds. Goes to main without the songs, with the rest.
- **In his hub's build d0ce0ca2 (`lib-hub-tonight-2`), waiting for him to shut the hub:** music 40, cars 75, the row and the copies gone, the track's picture in the panel and the list (07:12), 1.5 s of quiet between songs (07:13).
