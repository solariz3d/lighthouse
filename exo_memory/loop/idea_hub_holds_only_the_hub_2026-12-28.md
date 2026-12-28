# The hub keeps only the hub, and what is seen from it (librarian, L, 2026-12-28 00:5x)
**HIS, 00:46:** "i had an idea, lets remove all idle shots from outside the hub from far, so we can keep in inner circle and what can be seen from the hub rendered, everything else is gone to save resources everywhere. people can explore the map in assetto, then I me can see the whole map in the previewer through the track builder fly around."

**HIS, a minute later:** "we do not need to render the whole world for one little pocket bubble"

**CORRECTED 00:5x by his next word: six close outside shots stay, 24 new ones come: `idea_idle_shots_near_and_new_2026-12-28.md`.**
**My lean: yes.** REPLACES the outside shots coming once in a hundred (`idleshots.js` RARE). Goes with the stutter and the hub's memory (10 GB, `map_small_world_first_2026-12-28.md`), as the FIRST piece there: what is not loaded cannot stutter. After the map's size.

**What he will see:** the hub opens sooner, runs even, takes far less memory; the idle camera stays with the cars and the building; the desert out of the gate looks as it does now. The whole map: in Assetto, and in the builder.

## Read in T-180 77b2557a
- 73 idle shots: car 10, cars 12, inside 12 stay (34); hub 21 and world 18, taken from outside, go (39).
- Places are made only when something shows them (`areas/need.js`, table `areas/shows.json`). 34 names stand in `areas/plan.js`; 33 are in the table, **26 of them because they show from the hub itself.** The inner shots add none. SO TAKING THE SHOTS OUT SPARES 7 PLACES, NOT THE BULK.
- The bulk is those 26, kilometres off: from the hub only a far shape of each is needed, never its near version, its pictures at full size, its sounds or its script. READ, `areas/index.js:36-38`, `:165`: a near version is made only when an eye comes within 1.35 x its swap, or a shot about to be cut to asks for it. So it is the outside shots (and a flight) that bring the near versions in, one place after another as the idle camera runs: that goes with them. What the 26 far shapes themselves weigh is not measured.
- The builder borrows the world that stands in the hub's page (`lend.js`) and asks for every place itself (`preview/hubview.js:35`). So it goes on having the whole map, but must then fetch it when it opens: a wait the first time, to be shown and measured, and given back when he returns to the hub.
- Hub flight and walking (F7, `walk`, `noclip.js`) go out into the land and call all of it. Then: they stay by the hub. His own flight is the builder's (`bar_fly_the_world_in_the_builder_2026-12-27.md`), which this makes needed first.

**Seams:** the opening's camera (`piece_intro_lines_and_wheels_2026-12-27.md`) must stay inside what is kept; `shows.json` and `seen_from.json` made anew.
**Not known:** how much of the 10 GB it takes away. Measure one opening before and after, by program.
TIER: check it — seen at once: yes; cheap to undo: yes
**Wrong if** he looks out of the gate or from the roof and something is missing or rough that was not before; or the memory hardly moves.
