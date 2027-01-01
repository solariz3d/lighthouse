# The driver cannot feel its turbine (librarian, D, 2026-12-31 22:0x). Collation of D1004, and the map of the next round

INQUIRY: a driver for the real T-180, on any track, that is one thing and gets better by practising. The same inquiry, after D1004.
**HIS WORDS:** 21:37 "you do know they need to be a lot faster right ahah" · 21:38 "it still seems like not reving of turbining overriding enough in the straights". His order of 12:37 ("close to if not even faster than me") is not met: 123.9 against 101.2. He has given no new go for this page; it goes on with that order.
**What he will see:** a Thunderhead lap in which the turbine stays up and the override burns in long pulls, and a time well under 123.9.

## READ FIRST
- **His words** above, and `loop/idea_carfu_driver_2026-12-30.md`
- **The record, all `handback/`, `_2026-12-31.md`:** `p-d1004-pace-C` · `p-d1004-car-B` · `p-d1004-lastdrive-E` · `p-d1004-pair-A` · `p-d1004-levels-E` · `p-d1004-landing-R` · `p-d1002-dials-B` (`--feed`)
- **Research:** `research/t180_one_brain_2026-12-31/6.md`, sections 1 and 3 · `loop/find_foot_on_the_straights_2026-12-31.md`

## D1004, read
Landed, both pushes read back: lighthouse d13da2208, driver one-brain 0f7ddd9. Thunderhead 123.900 and 124.064, Eagleton 106.130 and 106.672, Centrifuge 298.014 (2 of 3), Sakura to the last 47 m (3 of 3). Four levels round two tracks. The pair fights and both come round. His page shows it all.

## 1. The turbine (first, and the main piece)
**Checked, K_more-1's lap of 123.900 from row 300** (`find_turbine_2026-12-31_evidence/`; its second drive says the same):
| | ours | his 101.2 |
|---|---|---|
| turbine, mean opening | 0.35; under half for 77 % of the time | not in his recording |
| override, presses | 51 of 0.50 s | 14 of 1.74 s (whole lap) |
| turbine as the button goes down | 0.33 | not in his recording |
| button down and no flame | 4.2 of 25.5 s | not in his recording |

- **How the car works** (`driver/brain/coach/src/coach.lua`:87 to 90, and the practice car the same, `place/src/lib.rs`:117): the flame lights only with the turbine over 0.9, and the turbine follows the gas with a lag. Half gas lets it sink; each short press then begins with the wait.
- **It is never told.** All three versions of tonight say `groups CAR ROAD` in `weights.txt`:172. The page has `turbine`, `burner`, `rpm` and the two heats (group JET, page.txt:70 to 76) and its own last foot and override (group OWN, :38, :39), and **neither group has ever been switched on**. The practice car has the turbine and its lag; the driver has no gauge for it.
- **The switch is made:** `practise --feed`, weights from 0, so the version begins as it was.
- **The pull to flat hardly acted on the best version:** `--to_flat 0.1` comes up over the run, and K_more stopped at a fifth of it: 0.02 in its log. M_more had 0.10 in the end and was quicker, with more falls.

**The runs, one difference each, from K_more-1, same length, same seed:** as it is · `--feed JET,OWN` · the pull to flat whole from the first minute · both. To settle first: does `--feed` take JET and OWN as it takes LEVEL, and does the game's seat read `turbine` and `burner` on the same scale as practice (Echo's records have both columns)?
**Look for:** mean turbine, length of a press, seconds of button without flame, and whole laps of 48. Then the game.
**Wrong if** the turbine rises and the lap does not: then the half foot was holding the car on the road, and piece 2 comes first. 15 of the 19 s lie off the near straights, so this alone does not reach him.

## 2. What the practice car forgives
In order of what it cost tonight:
1. **The floor.** It cannot touch the road. Centrifuge row 1,500 threw four of ten (`lastdrive-E`).
2. **The nose in the air.** Practice holds it still; the game turns it on by 8 to 12 degrees a second (`pace-C`).
3. **The bank.** The game carries the car 3.5 to 4.7 m further out at Thunderhead 8,745 (`pace-C`).
4. Braking with the nose out: the price of 600 stands in for it; k_1 is stricter but forgives 4,732 (`car-B`).
Then the 30 degree rule off on Thunderhead too: without it practice stood at 115.0 s, and fell in the game.

## 3. Held
- The fight, until he says whether blue has an attitude or is only quicker, and whether it leans too much. Dirty waits on that.
- Centrifuge's levels with the mended feet; the joined driver, never yet in the game: both ride along with the next opening.
- The map gate at the ring should read the pushed sha of the driver.

## What depends on what
1 needs nothing of 2 and can begin at once. 2's floor, air and bank are one owner's file (`driver/brain/place/`), in that order. The game comes after both have a version.
**The game:** he is home. Tell him before it opens, never while he plays.

TIER: check it — seen at once: yes; cheap to undo: yes (the practice car's sums are prove it)
SOURCES: exo_memory/handback/p-d1004-landing-R_2026-12-31.md · exo_memory/handback/p-d1004-pace-C_2026-12-31.md · exo_memory/handback/p-d1004-car-B_2026-12-31.md · exo_memory/handback/p-d1004-lastdrive-E_2026-12-31.md · exo_memory/handback/p-d1004-pair-A_2026-12-31.md · exo_memory/handback/p-d1004-levels-E_2026-12-31.md
