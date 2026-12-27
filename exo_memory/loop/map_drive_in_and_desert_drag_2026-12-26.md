# The drive-in has no way in, and the whole desert drives like deep sand (librarian, D, 2026-12-26 16:4x)
**HIS, 16:37:** "also the drivemovie place is in deep dirt, there is no like road or drive path in it"

## 1. The desert's drag (Papa, D940, before the world is written)
FILES: `src/export/worldland.js` · where the world's `data/surfaces.ini` is written
- Checked: all the land a car meets is named `1SAND_LAND_...` (`worldland.js:97`), and the track's `surfaces.ini` leaves SAND as the game's own: **friction 0.8, damping 0.1, waves 4 cm high every half metre, counted as off the track** (`system/data/surfaces.ini`). It is meant to stop a car in a gravel trap. So every metre off a road drags, everywhere, not at the drive-in alone.
- The mend: the land gets a surface of our own (a key like `DIRT`), as `src/export/gripkeys.js` already makes own surfaces: firm desert ground, loose but quick, dust and its sound kept, hardly any drag. To begin from, all to be judged by him: friction .88, damping 0.01, waves 1 cm. True soft sand only in drifts and dune fields, if anywhere.
- His dirt ROADS are ROAD and he loves them: untouched.
- The spot he drives decides, not our figure: feel is his.
TIER: prove it that the key is written and named by every land piece; the feel is his.

## 2. The drive-in (its own hand; hub and game both)
FILES: `app/home/world/areas/cinema/index.js` · the small roads' own lists
- Checked in the written world: the flat is level at 3.8 m, 180 by 130, and **not one road or lane touches it**; the only roads in the square looked at pass its corner, some 40 m or more from the flat's middle rows. The code's head speaks of "the two ways at x -79 and +79" and leaves the ground between the rows "free": nothing was laid there.
- What must come out: a way in from the south loop past the MOONRISE sign, by a ticket booth's place, to the hut; a lane behind each of the three rows, from which one noses up onto the bank between two speaker posts; a way out on the other side. Packed dirt and gravel with worn wheel tracks, as real ones have; photographs of real drive-ins from the air first, beside our first picture.
- **He can park at a post, nose up, and see the film.** The banks must be driven too: today's touch surface has them only in part.
- Then the same question of every place: does a road reach it, and can a car go where the place asks a car to go? List those that fail.
TIER: check it. **Wrong if** he turns in from the road and has to cross open sand; or the car crawls off the road anywhere in the desert.
