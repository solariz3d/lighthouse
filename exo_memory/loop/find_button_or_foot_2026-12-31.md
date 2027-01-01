# What opens the turbine: the button, not the foot (chair, D, 2026-12-31 21:5x)

ASSETTO. A correction to section 1 of `map_the_turbine_2026-12-31.md`, which says the turbine follows the gas and sinks at half gas, so that a press then has to wait. Checked before the orders of D1005.

**By the car's own script** (`driver/brain/place/src/figures.rs`, `open`; `place/src/lib.rs`:117): with the button up the turbine is asked for 0.4 of the gas at most, more only with the nose far out. With the button down it is asked for all.

**In the game, K_more-1's 123.900 lap from row 300** (`find_turbine_2026-12-31_evidence/button_or_foot.py`, `.txt`):
| | turbine |
|---|---|
| button up for over 0.6 s, gas over 0.9 | 0.38 to 0.39 |
| button up, gas 0.4 to 0.9 | 0.23 to 0.27 |
| button up, gas under 0.4 | 0.05 to 0.09 |
| button down, first 0.1 s | 0.73, flame 0.10 |
| button down, 0.1 to 0.2 s | 0.99, flame 0.85 |
| after that | 1.00, flame 1.00 |

- So a mean of 0.35 is not a turbine left to sink: 0.39 is what flat gas gives.
- The wait at a press is about 0.1 s, whatever the foot did before. 51 presses of half a second pay it 51 times; his 14 pay it 14 times.
- Heat: core 681 K at most of 1,800, frame 495 K of 1,000. It limits nothing in that lap. The practice car has no heat (`place/truth.txt`:115, 116).
- **What is missing on the straights is the foot** (flat 15 % of the time there, his 78 %: `find_foot_on_the_straights_2026-12-31.md`) **and presses that are held.** A gauge for the turbine alone can win back the waits, some 4 s of button time, not the foot.

Two traps of `--feed JET`: practice turns half its tries left to right and refuses a group it has no rule for, and JET is not in the list (`net/join/src/lib.rs`:29). And once JET is fed, the seat in the game no longer lets go of the button when hot (`seat/t180_brain.lua`:186), while practice never shows heat.
