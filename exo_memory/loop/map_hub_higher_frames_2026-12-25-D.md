# The hub: steady, now higher (librarian, D, 2026-12-25 10:3x)

**HIS, 10:26, in the hub on 4f5fa73a:** "it runs rlly consistently, but still not high enough frames"
**His mark (12-23):** above 360 a second in the hub on his PC, 2.77 ms a frame. Same picture.

## READ FIRST
- His words above.
- `loop/framerate_swarm_2026-12-23/9_critic_our_code.md` (three lanes side by side, each under 2.8 ms; what fell and why) and `1_script_per_frame.md`.
- `handback/p-l406-frame-P_2026-12-25.md` on origin/main (the cars' 234 of 676 draws; `unchanged.js` and why it came out).

## Checked: the hub's own record, his session, his cars, 2560x1440, a 360 Hz screen
(`input-late.log` in the app's data folder, lines `"what":"frames"`)
| when | view | frames a second | middle frame |
|---|---|---|---|
| 10:15, places still loading | hub | 68 to 82 | 12 to 13.5 ms |
| 10:16 to 10:20, all in | hub | 140 to 209 | 4.6 to 6.8 ms |
| 10:22 to 10:24 | idle shots | 122 to 310 | 3.3 to 7.8 ms |
| 10:25:49 to 10:27:19 | idle shots | **109, 39, 58** | 6.8, 25.6, 16.8 ms |

- In nearly every one of the longest frames the time is in the drawing call ("render"), not the world's own step (0.1 to 0.4 ms).
- The graphics card read 24 to 31 % busy at 2,752 MHz, about 100 of 360 W, in five looks between 10:26 and 10:28. That is during the slow stretch only.
- **Inferred:** on D the wall is the processor's work of handing over draws, not the card. On L it was the other way (card 98 % at the hub). So a mend chosen by L's figures may do little here.

## Two pieces
**1. The drop to 39 at 10:25 to 10:27. First, for it is the largest.** Cause not known. Two candidates: a view that costs far more than the others, or our own work beside him. Three node processes of ours used about 1.4, 1.1 and 0.9 cores at 10:27, Discord about 1.9. Echo's run took its slot at 10:26:26, but the slow frames began by 10:25:53, so that run alone does not explain it. The record does not say which idle shot is on: let it say so, with the count of draws.
**2. Fewer and cheaper draws at the hub.** Start from the cars: 234 of 676 draws on L. Join parts of a car that wear the same material and never move apart; wheels, lamps, glass, and whatever the rocking and the lamps' show (D826 to D828) must move or light stay their own. Then look again at three redoing unchanged things (`unchanged.js`), with its planted miss this time.
Order: after D826 to D828 have named the car parts they need; the same files.

**First figure needed on D, once his hub is closed:** the page's own drawing work, its wait, and the card, apart, with his 14 cars (`world/frame-times`, `tour.js`), at the hub and through each idle shot. It decides piece 2; if the card turns out the longest, the pixels go first instead.
TIER: check it. Same picture before and after.
**Wrong if** the card is the longest lane on D; or his own record after the install does not show the hub's middle frame lower; or a car looks another way.
