VERDICT: GREEN
BRIEF: held
# ASSETTO. D1002, the four levels in the game: easy is told by its line, fast is not; two of the four fell (E)
**The driver is real-driver-1, the older one written by hand, not the network.** Thunderhead, one drive each, from a stand. GREEN: the branch can be merged. His folders the same after each.

| level | time | its line from the top's, middle | where lost |
|---|---|---|---|
| top | **fell** | | row 7347 of 9629, over the left edge |
| fast | **133.6 s, round** | 0.5 m | |
| amateur | **fell** | 1.8 m, to row 3300 | row 3320, over the left edge |
| easy | 175.8 s to 55 m before the line; its order ended the run there | 4.7 m | |

**Do they differ to the eye?** Easy at once. Amateur, as far as it got, partly. Fast and top hardly: over 1 m apart on 20 % of the way. Picture: `p-d1002-leveldrive-E_2026-12-31_evidence/four_levels_game.png`.
**Two cars together: not driven.** The launcher cannot start two cars on two lines; what is missing stands below.

## Not ready to be shown as four levels
- **The top comes round by about 0.3 m.** At row 7220 it takes the whole brake with the nose already going out; 35 degrees at 7264, 2.9 m wide at 7364, and gone. Two of this morning's whole laps did the same: 34 to 35 degrees, 2.6 m wide. Their files differ only in the feet, and those only in neutral. So the three laps round were luck as well. checked: `two_falls.txt`, `diff -rq` of both data folders
- **Fast holds that bend** because it comes slower: 302 km/h at row 7260 for 345. checked: `two_falls.txt`
- **Amateur fell where nobody looked for it:** whole brake from row 3211 with the nose 9 to 15 out, 5 m left of its line by 3319, then round. Fast is quicker there, 343 for 330, and holds. Rows 4400 to 4950, where practice put the falls, threw none of the three that came there. checked: `two_falls.txt`
- **Easy may be the thing the plan rules out,** the car slowed down. Where the top does over 400 km/h, easy does 245 in the middle and its foot is flat 28 % of the time; the three others 79 to 80 %. Some of it is the low place on the long banks; how much, I did not take apart. For Alpha. checked: `foot.txt`
- Easy to the same row as fast: 175.8 s and 133.2, 32 % over. Alpha's page has 38 % between them in the trial.
- **The trial's lines are true:** the game's lie 0.4 to 0.8 m from them in the middle case, and the levels stand as far apart as the trial said (top and easy 4.7 m, 4.9 there). checked: `levels_game.txt`

## Two cars together: what is missing
Tried twice, and refused both times before the game opened; his folders the same.
1. With a line in the order, `place286.js` refuses the second car: its own line differs from the order's.
2. Without one, the start gate asks for `fast_lane.ai`, which Thunderhead does not have.
**Missing:** that the launcher takes the line each car carries in its own folder. That is a change in the harness, which this packet does not give me, and a gate is not a thing to go round. The order lies ready: `Z:/consonance/e-d1002/levels/q/A-6-two`.
**What a character needs first,** from the driver's files: it has no word of any other car (no call for one in `driver/real/t180_*.lua`), so Clean, Aggressive and Dirty would drive alike today. checked: a search for `ac.getCar(` and `carsCount` there → none

## How far to trust it
- One drive a level. "Fast is safe, amateur is not" is not shown by one each.
- **Correction:** I first asked Alpha on the board whether the newer feet brought the fall at 7347 back. They did not; put right there.
- `drawgame.py` is Alpha's drawing on the game's records; the small steps in the lines are the recording standing still.

Nothing of mine runs. No change in the driver's repository.

## MAP.md lines for Harmonia
- as in `p-d1002-quickdrive-E_2026-12-31.md`, which has them all, this page's too:
- `driver/brain/coach/src/record.rs`: a drive in the game read back; which stretches say nothing (flight, struck floor, freeze); the practice car put down in it turning as the real one was
- `driver/brain/coach/src/caught.rs`: the slides of a drive in the game and how each ended: caught, lost, or not to be told
- `driver/brain/coach/src/bin/slides.rs`: may a catch learnt in practice be believed: practice beside the game over many drives, by how far the nose is out
- `driver/brain/coach/tests/record.rs`: which stretches are left out, and the side of the pushes
- `driver/brain/coach/tests/caught.rs`: when a slide counts as caught
- lighthouse: `exo_memory/handback/p-d1002-slide-E_2026-12-31_evidence/`: the slide table whole, with the old start, with the slower nose; the command
- lighthouse: `exo_memory/handback/p-d1002-drive-E_2026-12-31_evidence/`: the drives' presses in the practice car, how slides begin, the nine drives' slides before practice, the scripts, the carry
- lighthouse: `exo_memory/handback/p-d1002-drive2-E_2026-12-31_evidence/`: every drive at row 3089 side by side, the practice car given the drives' presses there, the scripts, the carry
- lighthouse: `exo_memory/handback/p-d1002-shiftdrive-E_2026-12-31_evidence/`: every change of gear in three drives, row 3089 with the new gears, the carry
- lighthouse: `exo_memory/handback/p-d1002-tracks-E_2026-12-31_evidence/`: where Sakura and Centrifuge were lost, beside the older driver, the coach and the practice car; the scripts, the carry
- lighthouse: `exo_memory/handback/p-d1002-wilddrive-E_2026-12-31_evidence/`: the quicker network's two drives beside N_plain-1's by time, row and the coach's presses; the script, the carry
- lighthouse: `exo_memory/handback/p-d1002-drive3-E_2026-12-31_evidence/`: the drive lost on the left edge, beside the two that spun: metres, wheel loads, blows, the coach, the practice car; the carry
- lighthouse: `exo_memory/handback/p-d1002-leveldrive-E_2026-12-31_evidence/`: the four levels in the game on one picture, how far apart, the two falls; the scripts

SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d1002_leveldrive_2026-12-31.md · C:/consonance-scratch/a-d988-rec/exo_memory/handback/p-d1002-levels-A_2026-12-31.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/plan_driver_difficulty_2026-12-28.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/idea_carfu_driver_2026-12-30.md
BASE: C:/consonance-scratch/e-l420 5853afadaf17efec828664bf60e04b83b9259ef7
BASE: C:/consonance-scratch/e-d988-rec 44d22e67413e1d6cde862a0c57f3045a9b38b719
NEXT: Alpha mend the top's late brake at row 7220 and the pace of easy when this page is read
