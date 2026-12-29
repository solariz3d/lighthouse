# The game's memory with our map: far too much (librarian, L, 2026-12-29 01:4x)
**HIS, 01:37:** "i will check out the hub first for a bit, but then after need to make map less ram wtf that cant be right"
**What he will see when it is done:** the map opens on the laptop beside Discord and the rest, and on other people's PCs, and looks as it does now. No order before his GO.

## READ FIRST
`handback/p-d989-visit-read-E_2026-12-28.md`:21 · `handback/p-l412-hit-B_2026-12-28.md` · `handback/p-d970-memory-C_2026-12-26.md` · `research/csp_as_its_makers_2026-12-28/01_inside.md`:75-99 · `research/assetto_big_map_by_patch_2026-12-24.md`:15

## Checked
- 32.4 GB is what the game has claimed for itself (`PrivateMemorySize64`, `benches/world/in-assetto/memory.js`:8), on D, one opening. It is not the card's figure: that was 13.9 GB with every other program's.
- The files hold 7.3 GB once unpacked (`kn5-weight` on his map, L, tonight): drawn 5.2, only hit 0.95, pictures 1.16; 31,021 meshes; 25.2 million triangles are hit.
- The same game on L with a track of 0.1 GB: 4.8 GB (`handback/p-l412-laid-E_2026-12-28_evidence/visit_figures.txt`:19). So **base and files once are about 12 GB, and some 20 GB are something else.**
- Not from L412: 27.6 to 27.8 GB on 12-26 already (`handback/p-d919-visit-A_2026-12-26.md`:5).
- L: 31.8 GB of memory, 38.3 GB in all with the page file as it stands (Windows may let it grow); 12.2 GB on the card. His replay is set to 26 MB: not it.

## Inferred: where 20 GB may lie, none of it weighed
1. **What a wheel can touch.** The patch builds a second search tree over it (Embree) beside the game's own. Its settings have a way without, "requires less memory" (`extension/config/general.ini`:165, `ODE_BATCH_RAYCAST`, off).
2. **Copies of what is drawn,** for shadows, for culling, for the driver.
3. **Pieces far away, loaded all the same.** Streaming loads the near ones (`KN5_STREAMING_...`). Its page says nothing of memory, and that a jump of the camera can show holes.

## First: weigh it, half and half
The game opened with the same map in parts, one stop each: only what is hit; only what is drawn; the whole with 1 switched; the whole with 3. Each figure less the 4.8. The bench is `in-assetto`; it changes graphics settings only, so the switch of 1 needs a line there. On L with the rest closed, or on D when he is away. **Wrong if** the parts together miss the whole by more than 2 GB.
A cure must be in the map or our kit, not in a player's own settings, or the installer sets it with their yes.

## Bar
**HIS, 02:07:** "12 gb of vram is a terrible target, more like 4-6 right like even that is lots"
- **On the card: 4 to 6 GB for the game.** The 12 here before was mine and meant ordinary memory; I had not said so to him clearly.
- Where it stands: 13.9 GB on D's card with every other program's, one opening; the game alone was not read. The map's files alone come to 6.4 GB for the card (drawn 5.2, pictures 1.16), if all of it is sent. So 4 to 6 is not reached by finding copies: **what is drawn must be made much smaller**, or only the near part kept on the card.
- Ordinary memory: inferred, mine: 8 GB, since the game with a tiny track takes 4.8. To be set after the weighing.
- The weighing reads the game's own share of the card too, not the whole card's.
Absent: any figure of the patch's makers for memory by triangle; a reading of the streamed twin of 12-26 by itself.

## HIS, 03:54: "the maps memory was a glitch, it had to have been. lets finish the plans for paint, then figure out the map vram usage"
- Order: Paint's plan first, then this, and the card's memory is what he wants looked at.
- A glitch of one opening it is not: 27.8 GB on 12-26 (`handback/p-d919-visit-A_2026-12-26.md`), 30.8 and 32.4 on 12-28 (`handback/p-d989-visit-read-E_2026-12-28.md`). But all three are what the game CLAIMED for itself, read one way; how much of it was really in use has not been read. So he may still be right that the figure says more than is there: read both in the weighing.
- On the card: 13.9, 12.7 and 13.9 GB, each with every other program's. The game's own share has never been read.

---
# HIS GO, 04:04: beside Paint, not after it
**HIS:** "but also cant you get the main lap going perhaps for the measuring Vram of the map, and how to get it down to low af and running good without comprimising performance, i cant believe this is coming back to fuck us bad"
**What he will see:** the map takes 4 to 6 GB of the card at most, looks as it does, and runs no slower than today.

**READ FIRST, more:** `research/assetto_big_map_by_patch_2026-12-24.md` (streaming, and its four corrections at the top) · `research/csp_as_its_makers_2026-12-28/01_inside.md`:75-99 · `loop/goal_frame_rates.md` · benches `world/kn5-weight` and `world/in-assetto`.

## First the figure, then the cure
1. **What the game itself takes of the card.** Never read so far: 13.9, 12.7 and 13.9 GB were every program's together. Windows gives it a program at a time: `Get-Counter '\GPU Process Memory(*)\Dedicated Usage'`, by process number (tried on L 04:05, it answers). The bench `in-assetto` reads only claimed ordinary memory (`memory.js`:8): give it the card's share of the game, and the ordinary memory really in use beside the claimed.
2. **The weighing, half and half,** as written above under "First": the game with a tiny track; only what is hit; only what is drawn; the whole. Now three figures each: the card, in use, claimed.
3. **Only then the cure,** the largest thing first. By files alone 5.2 GB of the 6.4 are the points of what is drawn. A cure is shown by the three figures, the frame times at the same stops before and after, and pictures side by side.
**Wrong if** the card's figure falls and a stop is slower than today, a hole or a jump is seen while driving, or anything looks poorer beside the picture of today.

## Bounds
- What can be read from the files needs no game and can begin at once.
- **One opening of the game at a time.** This seat has one short visit now (a chrome sticker, 3 minutes); the weighing after it. It is announced to him before it opens, never while he plays.
- L has 31.8 GB of memory and the whole map claimed 32.4 on D: on L in parts, with no build or suite beside it; the whole is D's if L cannot.
- On L his settings lie in `C:/Users/zackn/OneDrive/Documents/Assetto Corsa`: the bench needs `--documents` with that path, without it it refuses.
- The map in his game stays as it is until he has seen the lighter one.
TIER: check it for the weighing; prove it for a map that is written anew.

---
# COLLATED, 04:4x: his hunch, Echo's figures, and what comes next (librarian, L)
**HIS, 04:34:** "i swear the first few builds of the map i drove on were good on my 5080 smooth no crash, so something we did "optimizing" actually makes the need for infinite vram"; then "look for when i said ITS GLORIOUS or something"
READ FIRST: `handback/p-l414-weigh-E_2026-12-29.md` (in Echo's records branch until landed), whole.

| world | in the files | the game claimed | on D's card, every program |
|---|---|---|---|
| **26 Dec, 14:52, "IT IS GLORIOUS"** (d920; 125.6 M triangles) | not found written down | 27.6 to 27.8 GB | 13.9 at the visit |
| 26 Dec, 17:50 to 23:18 (5d33a0ad; 147 M) | 11.45 GB | not read | 15.7 of 16.3 on his drive: the evening it came apart in layers |
| 28 Dec, small on the disk (L412), its pictures mended | 7.3 GB | **32.4** | 13.9 at the visit |

- **He is right about ordinary memory.** The files are smaller by over a third than on the evening of the 26th, and the game claims more than on the glorious day. L412 keeps each repeated shape once on the disk, and `extension/.../shapes.lua` writes every copy out again as the track loads (its lines 1, 25, 42): 8,755 meshes, 3.0 GB on the card, some 6.7 GB claimed (Echo's fifth row less the tiny track).
- **On the card it is a saving we did not get, not a growth we made:** 5.2 GB in the files and 3.0 by the script are 8.2 GB of drawn points, against 9.8 less pictures 1.07 = 8.8 on the evening of the 26th. We made it small to download and told ourselves it was light. Nobody weighed the open game after it.
- The glorious world was near the edge already: 13.9 of 16.3 GB. What pushed it over that evening was more world (147 against 125.6 M triangles), with our own runs beside him at 16:24. No crash on D is written down anywhere I looked.
- **Not proven:** stops standing still and drives are not the same reading; different worlds, days and settings.

## Next, by his go of 04:04
1. **The small trial first** (Echo, "What would sink it"): make and let go of a few hundred squares, the bench reading the card and the memory. Does the game give it back? L can do it.
2. **If yes: `shapes.lua` keeps only the near squares** (Echo's cure 1: 2.5 GB of card, some 5 of ordinary memory). Then the files' pieces (cure 2). Reckoned: 4.2 GB at the worst place, 3.3 in the middle: inside his 4 to 6.
3. **If no:** the patch's own copies share one shape on the card (`loadKN5`; 700 copies of a 1.1 MB file moved the card 0.1 GB, `handback/p-l412-trial-E_2026-12-28.md`:31), but cost frames by the thousand (2.4 ms at 10,000, :9): near squares only, then.
4. **On D, one visit, both worlds in the same list:** the glorious one (`Z:/consonance/p-d920`, if it still lies there) and today's, the same stops, the three figures and the frame times. That proves or sinks his hunch, and is the "before" for the cure.
**From now on:** no world goes in his game without the open game's three figures beside the last one's.

## HIS, 04:38: no bounds from what others think Assetto can do
**HIS:** "remember, we do not always have to stay in the bounds of what people think is possible with assetto modding, there is always a better path, we are in the best time to find them. What i am saying, if we cant figure this out, we could use csp to make our own apps to mod assetto to be the way we need it for our map to work"
His since 12-24 13:27 and 12-26 06:51. What is known of it: `research/assetto_whole_world_and_deeper_mod_2026-12-26.md`, "How deep can our own mod go". The ladder, each step only when a MEASURED wall stands before it:
1. **Our script in the track** (Echo, now). It is a mod of ours already, and players install nothing.
2. **The patch's own cheap copies** (`[TREES]`, many drawn in one go) for what the script writes out most: trunks, palms, bursage. Tried once: 11,300 stood in 0.38 s where the list said and cast shade, but came out too dark; column "Patch's trees" in `handback/p-l412-trial-E_2026-12-28.md`.
3. **An app of ours, laid in by the hub:** files, a helper program beside the game, our own drawing with our own shader (`render.mesh`). For the card this goes no further than 1 by itself: it is wanted when a script may not do something, not because it frees more.
4. **Our own drawing inside the game** (a DLL): the world by our own engine in Assetto's picture. No wall left in principle; shadows, mirrors, rain and lamps would be ours to build, and a crash of ours is a crash of the game.
**What sends us up a step:** the trial says memory does not come back, or a near square cannot be made without a stop he feels. Then the next step gets its small trial, not a paper.

## HIS, 04:40: "but what about multiplayer server where multiple people are connected in different spots at once at max a dozen"
- Checked: `shapes.lua` goes by the camera of the PC it runs on (`sim.cameraPosition`), so twelve players each hold their own surroundings, never the twelve together. What is hit (`ground.kn5`) is loaded whole for everybody and is not touched by the cure.
- To be seen when the cure stands: watching another player's car is a jump of the camera, and flicking through twelve of them is twelve in a row: what is near stands first each time, and the card's figure does not climb.
- NOT tried: our map on a server at all; whether a server's own checks take the track's scripts. Owed before the map is raced online: one evening with a second PC joined, his friend or D and L together.

## HIS, 04:44: "also, in 2026, for the map we want, how much vram for assetto would you say is realistic"
(04:44 too: "lets get the map fukn working good first before we worry about multiplayer": multiplayer is parked.)
- **My answer: 5 GB for the whole game, never over 6.** The commonest card has 8 GB, and Windows with a browser and Discord holds 1.2 (D, 26 Dec) to 2.3 GB (L tonight, all less the game's own on the tiny track).
- Steam's survey, November 2026, read on Valve's page by a helper: 6 GB or less 19.9 %, exactly 8 GB 35.0 %, 8 or more 78.3 %, 12 or more 40.7 %, 16 or more 19.9 %. It swings: 16 GB lost 9 points in that one month, so read it as rough.
- Echo's reckoning after both cures is 4.2 GB at the worst place, one car: some 1.5 GB of room for other cars and skins. Not measured: a full grid, 4K.
- No figure found for the big public maps' use of the card.

## HIS, 05:54: "hmm is it because of the terraformation being heavy?"
- **Mostly yes, for the files' half.** Land 1,722 MB and the cut walls beside the roads 520, of 5,216 drawn (43 %); places 1,488, made in Blender 724. (`p-l414-weigh-E_2026-12-29_evidence/weight.txt`.)
- **The walls cost three times the land for each triangle:** 107 bytes against 36. That is what it looks like when neighbouring triangles do not share their points. Inferred from the sizes, the maker not opened. To look at in the next step, before streaming: `src/roadside/wall.js`, `rough.js` in the builder; if points can be joined with the same look, the walls shrink for every machine, hub too.
- **Counted 06:18, and my guess above was half right:** the walls do write each place 3.7 times, but because every face has its own direction, the chiselled look. Joining is bound by the picture: `loop/map_map_files_near_2026-12-29.md`.

---
# ON D, 09:00 to 09:05: the bar as it stands now, and the land (librarian)
- **HIS, 09:00:** "shouldnt be over 6-8gb for sure, and the lower the better, but it cant fuck with our vram usage, before we make it bigger again tho, we could keep brute forcing this shit to use less vram". **HIS, 09:02:** "i meant like, shouldnt the vram usage be 4-5, then the map size i meant could go to 5-6 gb".
- **So the bar: 4 to 5 GB of the card for the whole game** (was 5, never over 6) **and a full map of 5 to 6 GB** (was 5, his 12-28 01:21, packed on the drive, his tracks in it; read the same way now). Today: 3.9 GB packed on the drive, 3.44 to download. Size is spent only where it lowers the card or the frame time.
- **The land, first try (landing page, section 1, step 1): NO.** The patch: "No meshes are suitable for streaming", no cache written. Whole map, near-only script in: the game itself 10.23 GB of the card at the hub, one opening, 229 frames; reckoned was 10.5. `G:/t180-land-trial/out`. Second try, without the far-plane line by material: the land streams, 8.45 GB, but the far cliffs have holes. All figures and what comes next: `loop/map_map_card_4_to_5_2026-12-29-D.md`.
