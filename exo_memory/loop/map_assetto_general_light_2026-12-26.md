# The general light in Assetto (librarian, D, 2026-12-26 16:5x)
**HIS, 16:52:** "the general lighting somehow needs an overhaul but its in game assetto lighting idk how to make it look better with how it just is"
**What he will see:** the desert red and warm, shade he can see into, a sky that belongs to it, in his own game.

Read today, nothing of his changed:
- His weather is Pure (`pureCtrl static`), his picture filter is **`movie`**, one of the game's old ones: **colour strength 1.55**, contrast 1.05, gamma 1.05, its own automatic brightness (`system/cfg/ppfilters/movie.ini`). Pure brings a filter of its own, `pure.ini`: colour 1, contrast 1, gamma 2. So part of the pale yellow sand and the black shade is very likely the filter (inferred, not tried). The picture `C:/consonance-scratch/a-d919-out/sheets/beside.jpg`: hub, our air, his air.
- Our ground was far too bright in any filter: mended in b9496b00 (sand 0.99 to 1.22 of the hub's light by the sums), not yet in his world.
- The hub's own sun, sky and haze exist as a weather style (`src/export/air/style.js`); a track cannot ask for one, it is the player's setting.

## The order
1. Papa's world with Oscar's light, seen in his weather and his filter first.
2. **Then the same six places, the same hour, in four dresses:** his weather with `movie`; his weather with `pure`; our air; the hub itself. By day, low sun, night. One page for him to pick from; the taste is his. His settings go back as they were, checked by their bytes.
3. What still lacks after that is ours to give in the track: soft dark in corners and under rock, light thrown back from red ground into shade (`BOUNCED_LIGHT_MULT` is 0 in our file), shade that lasts on far rock (`change_canyons_flicker_2026-12-26.md`).
4. What wins and is ours goes with the track as a choice, with one plain line on how to turn it on; others' filters are named, never shipped.
TIER: check it. **Wrong if** it looks like the hub from one spot and burns out in the next; or his other tracks look different afterwards; or he is asked to turn knobs himself.
