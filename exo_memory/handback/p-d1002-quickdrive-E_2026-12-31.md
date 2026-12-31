VERDICT: GREEN
BRIEF: held
# ASSETTO. D1002, the quicker network on three tracks: 72 % of Centrifuge, no whole lap (E)
**M_wildup-1 drove 217 s of Centrifuge, to row 26,190 of 36,300, the farthest the network has come on any track. It is not a lap.** GREEN: the branch can be merged. His folders the same after each drive, no freeze in any.

| one drive each | drove | middle; top, km/h | lost |
|---|---|---|---|
| Centrifuge, M_wildup-1 | **row 26,190 of 36,300, 217 s** | 438; 576 | over the left edge, 340 km/h, braked too late from 503 |
| Thunderhead, M_wildup-1 | row 2300 of 9,629, 30 s | 280; 470 | over the right edge, 220 km/h; N_plain-1, N_wild-3 and H_foot got to about 3100 |
| Sakura, M_wildup-1 | row 720 of 21,787, 9.7 s | 273; 443 | over the left edge, 313 km/h, too fast |
| Sakura, H_foot-at277499 | row 4000, 41.5 s | 351; 509 | thrown off a crest at 464 km/h, as N_plain-1 was at 3967 |

No car came round, so none was driven twice and there is no lap time to set beside 128.4, 206.1, 298.4 or his 101.2.
**Next, by cause:** Centrifuge's fall practice can teach now. Thunderhead's and Sakura's crest it cannot, until the practice car leaves the road where the real one does.

## The four falls, each asked of the coach and of the practice car
- **Centrifuge 26,200: the brake comes late.** The coach takes the whole brake from row 25,983; the net -0.14, -0.06, -0.39, and whole only at 26,070. At 26,013 it does 493 km/h where the coach's table has 465. The practice car is lost with the same presses in 1.8 to 3.7 s, and holds with the coach. checked: `centrifuge_coach_beside.txt`, `centrifuge_foretold.txt`
- **The blows from row 1445,** where N_plain-1 and N_wild-3 went off at 1590 and 1605, it came through. Once.
- **Thunderhead 2300: too little stick to the left** out of a hop at row 2180. Rows 2212 and 2222: +0.09 and +0.21, the coach +0.41 and +0.52. Then it runs along the right edge, 1 m and less from it, with the foot whole. So the weak stick of the last pages is not only to the right. Practice holds 6 s with the same presses and ends 7 to 8 m further left after one second: it does not know this fall. checked: `thunderhead_coach_beside.txt`, `thunderhead_foretold.txt`, `row_2200_beside.txt`
- **Sakura 720: too fast,** 335 km/h where the coach's table has 263, foot +0.63. The practice car is lost there too, as Charlie's page foretold (1 of 24 round). checked: `sakura_wildup_coach_beside.txt`, `sakura_wildup_foretold.txt`
- **Sakura 4000: the crest again.** H_foot came round 24 of 24 there in practice, which has no flight; from row 3714 on practice drives this very drive on for 6 s. So 24 of 24 on Sakura is worth nothing yet. checked: `sakura_hfoot_foretold.txt`

## Beside the older driver on Centrifuge
At row 25,000 the network had taken 208.1 s, the older driver 221.8; at 26,100, already falling, 216.2 against 231.0. That is its lap of 326.1 s (table 0.82), the record at hand; **its best is 298.4 s, and that one I did not compare.** checked: `centrifuge_beside_the_older_driver.txt`

## How far to trust it
- One drive of each. The same files twice have ended at half the way before, so "Centrifuge goes and Thunderhead does not" is not shown.
- Quicker than its elders on Thunderhead it was hardly: 14.57 and 24.58 s at rows 1000 and 2000, N_wild-3 14.58 and 24.62.
- **Correction:** on the board I first wrote two edges the wrong way round (Thunderhead left, Centrifuge right); put right there at 13:52.
- Weights fed the road's own grip; gears of 61eb889. Every car's weights compared byte for byte with the version's before the drive.
- The practice car I ask is the one of L420, not Bravo's newest.

Nothing of mine runs. Built and not driven, for want of a whole lap: `e_d902_wupb`, `wupsakb`, `wupcenb`, `hfsakb` in `Z:/consonance/b-d1002/car`. No change in the driver's repository.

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
- lighthouse: `exo_memory/handback/p-d1002-tracks-E_2026-12-31_evidence/`: where Sakura and Centrifuge were lost, beside the older driver, the coach and the practice car; the scripts, the carry
- lighthouse: `exo_memory/handback/p-d1002-wilddrive-E_2026-12-31_evidence/`: the quicker network's two drives beside N_plain-1's by time, row and the coach's presses; the script, the carry
- lighthouse: `exo_memory/handback/p-d1002-drive3-E_2026-12-31_evidence/`: the drive lost on the left edge, beside the two that spun: metres, wheel loads, blows, the coach, the practice car; the carry
- lighthouse: `exo_memory/handback/p-d1002-quickdrive-E_2026-12-31_evidence/`: M_wildup-1 on three tracks and H_foot on Sakura: where each was lost, beside the coach, the practice car and the older driver; the scripts, the carry
- lighthouse: `exo_memory/handback/p-d1002-leveldrive-E_2026-12-31_evidence/`: the four levels in the game on one picture, how far apart, the two falls; the scripts

## For the landing
Please pin this page's `carry.txt` as `exo_memory/pinned/E.md`: the one there is of L420. The CHANGELOG and README lines are those of `p-d1002-drive3-E`; none are new.

SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d1002_quickdrive_2026-12-31.md · C:/consonance-scratch/c-d988-rec/exo_memory/handback/p-d1002-quick-C_2026-12-31.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_the_driver_until_2230_2026-12-31.md
BASE: C:/consonance-scratch/e-l420 5853afadaf17efec828664bf60e04b83b9259ef7
BASE: C:/consonance-scratch/e-d988-rec 44d22e67413e1d6cde862a0c57f3045a9b38b719
NEXT: Charlie teach the late brake of Centrifuge and the weak stick of Thunderhead when this page is read
