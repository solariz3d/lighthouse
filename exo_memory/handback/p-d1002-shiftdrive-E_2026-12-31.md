VERDICT: GREEN
BRIEF: held
# ASSETTO. D1002, N_plain-1 with the new gears: the gears are right, the spin at row 3089 is the same (E)
**The gears alone are worth nothing at row 3089: third drive, same place. They do what they should: every change up at 9,110 to 9,148 rpm, none early, none in the slide.** GREEN: the branch can be merged. It did not pass 5563, so no second drive.

| change up: rpm, km/h, row | two drives before | new gears | he (Bravo's page) |
|---|---|---|---|
| 1>2, start | 8,867, 198, 77 | 9,110, 203, 81 | 8,992 and 9,058 |
| 1>2, after the bend | 6,817 and 7,120, 161, **2184** | **gone**; 9,141, 203, 2272 | the same two |
| 2>3 | 8,887 to 9,015, 287 to 293 | 9,134 to 9,148, 297 and 298 | 8,994 to 9,198 |
| 3>4 | 9,003 to 9,040, 353 to 356 | 9,141 and 9,148, 359 and 360 | 9,064 to 9,216 |
| 3>4 in the slide | 9,003 and 9,011, 353, **3082 and 3083** | **gone**, held in third | |
| 4>5 | 9,061 and 9,066, 452 | 9,146, 457 | 8,775 to 9,163 |

## What the gears are worth at row 3089
- **The same spin, a little slower to open:** nose out 14, 22, 33, 45 degrees at rows 3086, 3099, 3112, 3125; before 15, 24, 37, 52. Stick still 0.17 to the right with the nose 14 out to the right. So neither the change nor its 0.2 s without push is the cause. checked: `row_3089_new_gears.txt`
- **Time:** row 3000 after 40.45 s, before 40.50 and 40.48: no gain worth the name yet.
- **His folders the same; one freeze of 0.3 s,** at row 2086, a thousand rows before the spin; the car came to row 3000 as in the other two. checked: `folders_the_same.txt`
- **For Bravo, small:** third to second under the brake came at row 1919 and 253 km/h, before at 1993 and 208, though the rule down is unchanged. No time lost by row 2000. Not looked into.

Limits: one drive, one track. Sound at the launcher's 1 %, not fully muted: a mute in Windows would likely have stayed on his own game (inferred). Nothing of mine runs.

## MAP.md lines for Harmonia
- `driver/brain/coach/src/record.rs`: a drive in the game read back; which stretches say nothing (flight, struck floor, freeze); the practice car put down in it turning as the real one was
- `driver/brain/coach/src/caught.rs`: the slides of a drive in the game and how each ended: caught, lost, or not to be told
- `driver/brain/coach/src/bin/slides.rs`: may a catch learnt in practice be believed: practice beside the game over many drives, by how far the nose is out
- `driver/brain/coach/tests/record.rs`: which stretches are left out, and the side of the pushes
- `driver/brain/coach/tests/caught.rs`: when a slide counts as caught
- lighthouse: `exo_memory/handback/p-d1002-slide-E_2026-12-31_evidence/`: the slide table whole, with the old start, with the slower nose; the command
- lighthouse: `exo_memory/handback/p-d1002-drive-E_2026-12-31_evidence/`: the drives' presses in the practice car, how slides begin, the nine drives' slides before practice, the scripts, the carry
- lighthouse: `exo_memory/handback/p-d1002-drive2-E_2026-12-31_evidence/`: every drive at row 3089 side by side, the practice car given the drives' presses there, the scripts, the carry
- lighthouse: `exo_memory/handback/p-d1002-shiftdrive-E_2026-12-31_evidence/`: every change of gear in three drives, row 3089 with the new gears, the carry
## For the landing
The driver's repository has nothing new from this piece; the lines for its CHANGELOG and README stand on `p-d1002-drive2-E`. Please pin this page's `carry.txt` as `exo_memory/pinned/E.md`: the one there is of L420, and this waking began from it.

SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d1002_shiftdrive_2026-12-31.md · C:/consonance-scratch/b-d988-rec/exo_memory/handback/p-d1002-shift-B_2026-12-31.md
BASE: C:/consonance-scratch/e-l420 5853afadaf17efec828664bf60e04b83b9259ef7
BASE: C:/consonance-scratch/e-d988-rec 44d22e67413e1d6cde862a0c57f3045a9b38b719
NEXT: E packet_d1002_drive3_2026-12-31.md when Charlie's version from the mended practice car is handed on
