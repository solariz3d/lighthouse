# The faster map beside his own, with Full on (librarian, D, 2027-01-01 14:10): ASSETTO

Order 3 of `research/speed_up_2027-01-01/0_what_to_do_first.md`. Two sittings, 2560x1440, clear noon, alone on the machine. Raw: `Z:/consonance/lib-frames/ac` (second) and `ac_first` (first, his map only).
"His map" is the copy from before the far-sun cure; "faster" is `G:/t180-land-trial/t180b_new_patch`.

| stop | his map, frames/s (two sittings) | faster | ms saved |
|---|---|---|---|
| driver's start in the hall | 142, 166 | 199 | 1.0 |
| hub from outside | 198, 202 | 257 | 1.0 |
| hub at night | 185, 179 | 253 | 1.5 |
| nuclear | 228 | 307 | 1.1 |
| canyon | 177, 180 | 373 | 2.9 |
| high up, far off | 168, 168 | 330 | 2.9 |
| rim road, in the car | 238 | 276 | 0.6 |
| six far cliffs | 257 to 368 | 353 to 440 | 0.3 to 1.5 |

The card was the limit at nearly every stop. The game's window was not in front at some of them, so the card's own ms read 0; the frame times are what counts here.

**What does not hold, and matters**
1. **The faster map did not stream.** It held 10.3 to 10.9 GB of the card at EVERY stop, where on 12-29 it held 5.1 to 7.0, and the machine was down to 1.3 GB of free memory. His map: 4.3 to 5.4 GB. So this is the speed of the patch's drawing with the whole map loaded; with the streaming working it should be alike, for on 12-29 it was (his settings then), but that is not shown with Full. **Cause not known.** The line "KN5Stream: Failed to load cache" is no clue: it stood in the logs of 12-29 too. New since then: the profile Full, and no stop long enough in the first of its two openings to say that its cache of 3 GB was finished. Both guesses.
2. **The effects were timed on an empty road at night, not in the hall.** My stop named no place, so the car stayed where the stop before had left it. There, two rounds each, ms saved by leaving it out: the whole Extra FX pass at least 1.1 (the card had room over); SSLR 0.40 and 0.35; HBAO 0.20 twice; TAA 0.25 and 0.10; SSLR at half size, screen light, fog blur, CMAA and the far shadow ring 0.10 or less. Settings are taken up while the game runs: seen. The hall by day stays untimed.
3. **Far paint:** at six cliffs, 1,200 and 2,100 m, noon, I see no plain paint on the faster map beside his. At 1,200 m (w034) his own map shows a patch of reddish upright marks on a shaded wall that the faster one does not. The solar panels are dark on his and pale on the faster one: not looked into.

**Goal** (360, never under 300): reached in the canyon; 300 and more at nuclear, far off and the cliffs; NOT at the hub (199 to 257) nor on the rim road (276).

**What I would do:** a piece of its own, for a builder when one is free, before the next map is written: make the faster map stream with Full on (bar: 7 GB at the most while driving), give it the far-sun bytes, then time the hall by day with each effect off. Until then his map stays as it is: 10.9 GB and 1.3 GB of free memory is no state to drive in.
**Wrong if** with the streaming working the canyon gives less than 300.
