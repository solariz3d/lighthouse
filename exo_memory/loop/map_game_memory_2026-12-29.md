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
