# THE SEAM: the table cannot see the nose angle he drives long bends at (librarian, 2026-12-31 03:58). Read by TABLE, WAY, JOIN, CAR, WITNESS, READER
HIS, 03:55, on the picture: "you see how my lap on the first spiral at the beginning of the track, i straighten up as much as i possible can for the turn? while the AI driver is scared to find the seem, look into the room"
**What it is (checked):** the table's noses lie 11.25 degrees apart (`togo.js` OPTIONS nb 9 over 45 degrees each side): 0, 11, 22.5, 34, 45. In the first spiral, rows 420 to 900, its lap stands at exactly 22.6 degrees in 88 of 241 looks. He holds 12 to 14 in the middle there in 14 of 15 drives.
**What it costs, by our own car file** (`car.json`, override, his speed and press): at row 540, 366 km/h, his 12.2 degrees holds what the bend asks (6.1 g) and gains 11.7 m/s2; 22.5 degrees holds 9.3 g, far more than asked, and gains 5.7. Half the push is scrubbed away.
**His rule, older words, same thing:** "turning the least amount they need to to not overly scrub speed" (12-05 00:38); "the best drivers find the point as soon as you turn into it and hold it to not scrub speed" (12-30 07:03).
**So:** noses finer where the bends are held, about 6 to 20 degrees (uneven steps are better than many), in the table AND in the moves of the driver (`t180_way.lua` W.NOSES jumps 8.6, 17.2, 25.8). This is the system's own eye, no rule for a place: all tracks.
**Seen right when** in every long hold the nose is the least that holds the bend, never a number of the grid. The trial of it: `SEAM/` beside this page.

## 04:09, what the tries showed (librarian; scripts and outputs in `SEAM/`). My first cause above is the SMALL one
- **The nose's steps alone do little:** nb 25 for 9 took the spiral's nose from 22 to 21 degrees and the lap from 110.0 to 109.2 s (`drive.cjs`).
- **The big one is the PLACE ACROSS THE ROAD.** He rides the first spiral at d -1 to +2 (rows 480 to 1560). The table's lap goes at -4 to -7, low on the inside, where the bank carries less: at row 900, 440 km/h, the bend asks 12.4 g at d -5, 9.5 at 0, 8.4 at +1, 7.7 at +3 (`lane.cjs`, our road file).
- **By our own car and road his lane is the quicker one:** d +1 held all through 8.56 s and out at 542 km/h, nose 15; d -5 9.21 s, 466, nose 25; the table 9.42 s, 416. He: 8.70 s, out 475. With only 0.85 of the hold counted on, d +2 is still the best lane (8.74 s) and d -5 cannot be held for 3 s of it. So caution should send it OUT to his lane, not in.
- **Why the table does not see it, one stretch made with other steps (`scare.cjs`, `scare2.cjs`):**
| | s | out km/h | d mid |
|---|---|---|---|
| as it is (13 across, 13 directions, 0.8 to 0.9 of the hold) | 9.39 | 416 | -5.5 |
| 25 directions | 9.16 | 411 | -4.7 |
| 25 across | 9.09 | 418 | -4.3 |
| the whole hold counted on | 8.91 | 485 | -3.4 |
| **whole hold, 25 across, 25 directions** | **8.76** | **474** | **-0.6** |
| no price near the edge (wall 0) | 9.33 | 414 | -5.3 |
  The road there is -15 to +3.6: his lane is 2 to 4 m from the high edge. Steps of 1.5 m and 1.9 degrees smear the wall inward (at 400 km/h 1.9 degrees is 3.7 m a second sideways), so the good lane looks like a fall.
- **To do, for all tracks, no rule for a place:** finer steps across near the edges and finer directions near straight (uneven steps, so that the size stays under 145 MB); then how much of the hold to count on, judged in cars it does not know. The check that shows it: hold each lane by the car file (`lane.cjs`) and see that the table's lap is no slower than the best lane, in every long hold of all three tracks.

## 04:17, HIS, on the drives: "it got thrown off by overcorrecting" (checked in the records by the librarian)
- **The gentler teaching drive (`JOIN/drive4`), Sakura, 34.8 to 36.7 s, 450 to 480 km/h, no throw of the teaching near it:** out of a long bend it crosses the road from d 11 to -4; the nose goes to 46 degrees, the stick stands at its end for a quarter of a second, the nose whips back through straight to 15 the other way, the car shoots across to d 14 and off the high side. One big answer after another, each late.
- **Drive 2 against drive 1 (the same files):** alike to row 220. At row 229, 5.6 s, a hair decides: drive 1 lets the brake go, drive 2 keeps the whole brake. `holds` (what the driver believes the car holds just now) had fallen to 0.60 to 0.71 in both, on the brake. Drive 1, off it, reads 0.99 within 40 m and stays on the road. Drive 2 brakes on from 235 to 139 km/h, runs 12 m wide, stick to its end one way, then the other in 0.8 s, and spins.
- **Mine out of it, to be tested:** (1) the whole brake takes more of the hold than the car file says, so braking in the bend reads as "it does not hold", and the answer to that is more brake: a circle. It is his own rule from the other side: never brake for the mistake. (2) `holds` read on the brake must not be carried over to the feet off and flat. (3) The answer is too big and too late: the sum of the stick already on its way must be in it, and near a tie the choice should stay with what the car is doing.
- **Seen right when** after a knock the nose comes back in ONE swing and stays, as his does.
