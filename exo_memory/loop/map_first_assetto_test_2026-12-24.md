# The hub's world in Assetto, a first test (librarian, 2026-12-24 13:20)

**HIS, 13:11:** "i am almost compelled to add to the list for tonight while i sleep, early testing of the current map once optimization passes come again, being ported into assetto and how the world runs in that engine, but work has to be done translating the effects and lighting onto the materials IDK, that is for you to figure out, that can come once if everything else is done queeued"
**HIS, 07:09:** "we get the hub in our engine looking right and running good, but then we have to translate all of the properties and effects in such a way it hands it off correctly into the assetto engine to look the same, while also running good, "the same" will be hard, doesnt need to be exact, just both good"

**LAST IN LINE.** Opens when D798 and D799 are landed, installed and timed, and D800 is handed back. It takes no pane or machine time from them.
**What he will see:** one page: the hub's picture beside the game's from the same places, the frame rate in the game, and what is dear or looks wrong. Nothing he has to do.

## READ FIRST
1. `research/world_into_assetto_2026-12-23.md`, whole; its first test and table are the order of work.
1b. `research/assetto_big_map_by_patch_2026-12-24.md`: his idea of 13:27 and what the patch allows. His patch is 0.2.11 and is not updated tonight.
1c. `research/assetto_big_maps_and_baked_light_2026-12-24.md` (D808, landed 18:30): what makers of big maps learnt, light baked for one hour, what his 0.2.11 has. Its section 4 changes steps 1 and 3 below.
2. `handback/p-d769-small-P_2026-12-23.md`: the writer exists. T-180 branch `p-d769-small` ca729cf6 (`src/export/worldland.js`, `worldskin.js`, `worldplace.js`, `tools/world-ac.cjs`). **Not on main, and made on the land before L's**: it must be brought on to today's land first.
3. `loop/map_l405_worlds_light_2026-12-24.md`, from "Assetto takes the hour".
4. `src-tauri/src/launch.rs`, `ac.rs`, `cm_wait.rs`: how the builder starts the game.

## What is known, and not
- checked: that writer has never been opened in the game. Its count then: only the hub and the cliffs were light enough; the places were 1.3 to 13 times too heavy. Its limits are our own guesses.
- not known: a frame rate, the look, whether a far car shakes. That is what this test is for.
- No bench for a run in the game was found (asked: "run a track in Assetto Corsa and read the frame time").

## The work, in this order; each step is worth having alone
1. **Size.** The writer on today's land. All land tiles, near and far, no art, and a flat start pad with the spots the game needs. This can sink the plan in one sitting. One big tile's far version is proved before all of them; start spots go in the road's own file (1c).
2. **The run.** The game, fixed views, then a car carried along a road. Frame times at 95 of 100, draws, triangles, card memory; at the start and 6 km out. **A bench, `world/in-assetto`:** track folder in, figures and pictures out.
3. **The look carried over,** on one land tile, one butte and the road between, the hour fixed:
   | in the hub | in the game, to try |
   |---|---|
   | the ground's blend of sands | `ksMultilayer` with a mask painted from our own blend |
   | rock walls | the three ways in the research's first test, side by side |
   | bounce and soft dark where things meet | soft dark in a `.vao-patch` file, then the bounce as a tint in the big ground picture; **first, one small mesh with half its points dark: if nothing shows, the file is not read** (1c, section 2) |
   | sun, sky, haze | the game's own, set to the hub's hour |
   | lamps | the patch's own lights, a few near ones |
   | water, glow, beams | left out of this first test, by name |
4. If time is left: the race circuit's tar as a surface a car can stand on.

## Rules on his PC
- **HIS, 13:31:** "also yes i give you permission to open and close assetto corsa as you wish when it comes time to test". So as many runs as the test needs, none of them asked for again. A game he opened himself is still his and is not closed.
- **He has been told that the game will open on his screen.** Only while he is away: `acs.exe`, the builder or any game of his running means it waits. If he comes back mid run, close our run and stop there.
- Sound off for that program alone. A stock car of the game. **His car, tunes, tracks and saved presets are not opened.**
- **The track is a new folder of its own.** Nothing of his is overwritten. Every settings file the run must touch is copied first and put back after, and the hand-back shows both sums equal.
- No new program installed; if the game's own log and the patch's app give no frame times, say so and stop at what they give.
- No online session, no public release.

**Wrong if** any file of his differs afterwards; or the page has a guess where a run could have said; or the hub's work waited for it.

## Added 21:55: it opens, with step 1 only tonight
- The gate reads 2.7 on its line of 2.7 (`handback/p-d811-gate-E_2026-12-24.md`): YES. The land to use is T-180 main c7184853.
- **Tonight: step 1, the size.** No game opens. One pane, and no timing hold of E's is disturbed. What is unfinished at 22:55 is committed and waits.
- Steps 2 to 4 need the game and hours without a stop at 23:00: not tonight.
- C: has 65.9 GB free and the limit is 60: use a worktree that stands already, and write one tile before all of them. Watch the disk while the land is written.
- A size that sinks the plan is a good answer; say it with the figures.

## Added 22:20: step 1 is done (D813), and what it changes for step 2
READ FIRST for step 2: `handback/p-d813-size-P_2026-12-24.md` whole, then `handback/p-d813-land-R_2026-12-24.md`. The writer is T-180 branch `p-d813-size` 248bf7b5, only on D, not pushed.
- **The size does not sink the plan.** Over our line of 2 M triangles, but the line is a guess and no frame has been timed. Step 2 replaces the guess with a figure.
- **Step 2 opens with one question: does the game drop the far versions of big land at all?** If not, all 36 M triangles are drawn and no other figure in D813 holds. One look at one tile near and far answers it, before any timing.
- **Then the land alone, two ways, same views:** as the hub draws it (3.98 M at its worst), and `--reach 0.5 --last 8` (2.30 M). The difference in frame time says what a million triangles costs there. How the lighter one looks has not been seen: a picture of each.
- **No places in the first run.** They are 6.56 of the 8.97 M at the worst spot. How far they must shrink is decided after the run, not from the guess.
- **The cave before anyone drives there:** written with no far version and nothing to hit.
- Not tonight: it needs the game and hours. It waits for an evening he is away, by the rules above.
- Disk: C: has 65 GB free, limit 60. `C:/consonance-scratch/p-d813-out/land640` (1.4 GB) is kept for this.

## Added 12-25 01:49 L: the patch is 0.3.1 now, and the new cars run on it
Where this map says 0.2.11, read 0.3.1. READ FIRST gains `research/t180_v013_against_the_builder_2026-12-25.md`, sections 6 and 7. The streaming trial no longer waits for the patch; both arms run on 0.3.1. His word on being told before the game opens stands.

## Added 12-26 06:11, D: his order again
HIS: "no i meant we continue to keep optizing the map in our render to be smooth flying around, then the export part means translasting the map and fx into assetto". The order of 12-24 stands: smooth in ours first, then this map.
- Where it stands: step 1 done on 12-24; steps 2 to 4 never run. The writer is still on its own branch, and the land, the south road and many places are newer than its figures: bring it on to the land of that day first.
- What carries over from the hub's speed work: fewer and lighter pieces, what hides what (as the patch's blockers). What does not: the hub's loading in small steps, the held picture.
- MY LEAN, told him, not ordered: one small run early, one land tile, one butte and a road, so that the places are not all polished to a weight the game cannot carry. It opens the game on his screen, so he is told first.
