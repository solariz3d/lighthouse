# Smooth frames in Assetto with the whole world: what is known, and one trap in our own test (librarian, D, 2026-12-26)

**HIS, 15:01, after his first drive:** "IT LOOKS SO GOOD, WE NEED TO GRIND HARD GRIND i want smoother frames even if it was already like 144-200". **HIS, 15:02, putting my reading right:** "no it was smootth just not 360hz". So the frames were even, and **the mark is 360 a second on his PC, 2.78 ms a frame**, his screen's own rate. He had 144 to 200, 5 to 7 ms: the frame has to cost about half, or less. That is not a small trim; it needs the passes and the draws, not one setting.

## MEASURED SINCE, 15:52 (Alpha, `p-d940-cost-A`): the CARD is the limit in 100 of 104 readings by night and 117 of 148 by day. So what follows about draws is the weaker guess: look first at what the card does (lamps, shadows, reflections, triangles, see-through leaves)

## The first guess: how many separate draws (inferred, not measured)
- The patch's own page: "it's usually draw calls that hold FPS back, not GPU" (https://docs.acstuff.club/tracks/occluders, read this morning for `assetto_whole_world_and_deeper_mod_2026-12-26.md`). The makers' manual and a forum test say the same: about 2,000 objects joined to 850 was clearly faster at the same triangles (https://www.scribd.com/document/720660070/Assetto-Corsa-Modding-Manual-3-0-0-34revd, https://assettocorsamods.net/threads/maximize-performance-merge-all-track-objects.777/; search summaries, pages not opened).
- Ours: 1,642 to 1,878 pieces in one view at the heavy places (`p-d924-welldam-P`), 15,423 in all. **And the world is drawn more than once a frame:** his settings have two reflection faces a frame out to 1,200 m (`cfg/video.ini`, `[CUBEMAP]`), a mirror at high quality, and the sun's shadows. What each of these passes costs here: nobody has measured.
- Against it: the light copy of the land saved triangles and the frames did not follow, which also fits. Our two columns that would settle it read 0.0.

## The trap: "the light twin is no faster" settles less than I told him
The twin changed TWO things at once: 76 files streamed, and 120 hiding boxes. The world he drives has **no boxes at all** (`ext_config.ini`: 0; the twin's: 120). Papa's reckoning was 34% of the pieces spared round a driver. Streaming may have eaten that gain. **Not known until the boxes are tried alone**, in the whole-loaded world. Cheapest trial there is: one settings file, nothing written again.
Papa's own doubt: whether streamed pieces answer to boxes at all.

## Order to try, each alone, old beside new
1. The two columns, then a moving pass, day and night: mean, and the 99th and worst frame, by place.
2. The 120 boxes in `t180b_world_look`. More boxes after, where the moving pass is worst.
3. Reflections off, mirror off, shadows off, one at a time, **in the trial only**: it names the pass that costs. Then make the world cheap for that pass (small things cast no shadow, are left out of reflections by the track's own settings). His settings are his: nothing there is changed.
4. Join what is small, near and of one material, in tiles, so hiding still works. Copies by the patch's `[TREES]` for stones, mirrors and crops (the older note, "New today" 1).
5. Rock as blocker meshes: the player's "Masking culling" is off by default (installed `general.ini:297`), so only as an extra.

## Hitches while driving (he did not see any; kept for later)
Causes named in general: shaders made late, pieces and pictures loaded late (https://en.wikipedia.org/wiki/Micro_stuttering, summary). Ours is loaded whole, 27.6 GB; the log names pictures without their small sizes (`MIPs are missing`, dozens): easy to mend, and those shimmer besides. In the parked test single frames of 22 to 32 ms were seen at three stops in his weather, but the game was not in front at some, so they prove little.
