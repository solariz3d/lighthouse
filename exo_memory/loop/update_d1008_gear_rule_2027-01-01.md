# Update for Echo, D1008: the fall at the Bus Stop begins with the change down to first (librarian, D, 2027-01-01 13:2x): ASSETTO

An update, not a change: your packets stand, and what you do with this is yours.

**Counted from Alpha's `slide_by_gear.txt`, both nights, 33 passes; the reader after the researchers counted it again:**
| gas in first with the nose over 25 degrees | passes | spun or lost |
|---|---|---|
| none | 20 | 0 |
| 0.18 to 0.24 s | 3 | 0 |
| 0.80 s or more | 10 | 10 |

This morning all 12 passes went down to first there, on the brake, at 58 to 64 m/s, nose 22 to 34 degrees out. He stays in second. The rule that does it is ours and never asks for the nose: `F:low` in `driver/real/t180_feet.lua`, and the same in practice, `down` in `driver/brain/place/src/gears.rs`.
**Against it:** the two nights also differ in their gearbox, and long gas in first may partly follow from the spin. So it is a well founded guess, not a cause shown.

**What I would do:**
1. A setting, same figure in both places: no change down to first while the nose is out more than about 15 degrees.
2. In the `drive` node, give `q1_as1_43-end`'s two drives to **that version with the gear rule**. As it was, its five passes are on disk already. It is the cheapest drive we have: no practice needed.
3. **Let the game judge it, not `k_1x`:** that car loses 5.6 of last night's 16, who stayed in second, where the game lost 1. It would call a good rule bad.
4. Count passes of the bend, not drives: `q1_as1_43-end` came through cleanly 3 times of 5, so three clean passes alone prove little.
5. A short practice, then one or two drives, before the hour of practice: the first drives tell whether the practice car is honest.

**Wrong if** it still spins there in second, or comes out of slow bends slower by more than it gains.
Practice with both `k_1x` and `k_1w` at once needs no new code (several lists, a comma between), but expect little: `k_1w` hardly loses anyone there.

Sources: `exo_memory/research/speed_up_2027-01-01/4_practice.md` sections 3a, 3c, 4; corrected by `0_what_to_do_first.md` in the same folder, sections 1 and 2.
