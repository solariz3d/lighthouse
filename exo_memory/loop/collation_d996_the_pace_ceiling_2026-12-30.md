# D996 read back: the drives stand as laid, and why a bigger share alone will not beat him (librarian, D, 2026-12-30 15:0x)

INQUIRY: our driver drives the real Mach 6 as an AI car on any track, then quicker than he does. The same inquiry.
**GREEN, read back.** Origin: driver `d992-ai-car` 625fa4d, its main 2a1e4bb; lighthouse 233e6a513, this checkout level. All four laid cars carry stabilizer -3 (`aero.ini`, [WING_1]). Drive 1 began 15:02:17; nothing of its result is in this page.

## The drives
- **1 and 2 run by the chair's script. GO for 3 (Centrifuge 0.7) after them,** whatever 1 and 2 show short of a stop: it asks another question. **4 (three laps) only if 1 came round:** it is the same table.
- Stop all if his folders are not SAME, or the game does not open. Half a minute between two.
- Read first: 1, the AIR line (hold 0.53 s, never flown so short) and the 1.5 s after the touch · 2, rows 860 to 1190 · 3, rows 29780 to 29885 · 4, the second lap's tyres and the flying start.
- 2 against 1 says what MORE override gives, not what the override gives: the plain car presses it too.

## The ceiling (checked by me, on the table of drive 1)
`node C:/consonance-scratch/lib-s125/table_beside_his.cjs <the car's t180_speeds csv> Z:/consonance/e-d996/th8.beside.csv`; seconds are a metre a row, his comes out 101.0 for the real 101.2.
| share of this table | 0.8 | 0.9 | 1.0 | he |
|---|---|---|---|---|
| lap asked, s | 147.1 | 131.6 | **118.5** | 101.2 |
- **So even all of this table is some 17 s slower than he is.** Turning the share up cannot reach the gate he set ("good and faster than me").
- **Why, seen:** in 23 of the table's 26 slowest places its FULL speed is under 0.9 of his slowest there; the middle one is 0.81. 17 of the 26 are bound by a bend's grip ("hold", "bend", "thrown"). Farthest off: row 2277 172 for 294, row 3261 268 for 413 (that one bound by the brake), row 6367 186 for 254, row 424 235 for 312.
- **What weakens it:** the grip rule was reckoned for share 0.8, so a table rebuilt for 1.0 is quicker at its rows. The older rules asked 137.7 at 0.8 (Alpha), which is about 110 at 1.0: still 9 s short. The truth lies between, inferred. The override is not in these sums.
- **Two causes to part, neither proven:**
  1. **The line.** He uses the road: 9.1 m off ours at row 6246, 6.7 at 3611, 5.7 at 2225 (`p-d996-laps-E`, beside_his_lap). A wider way is a faster bend.
  2. **The tyre sum.** It called 203 km/h in the flat bend 122 % of what the car holds; he goes round there at 250 to 300 with the nose 44 to 66 degrees out (`map_after_the_whole_lap`). The sum lacks what a big slide gives.
- **The question that parts them:** put HIS way through HIS bends into our sum. Where it says he used over 100 %, the sum is short; where it says under, our line is.

## For the next lap (the chair splits; it opens on what the drives show, not before)
1. **The question above, outside the game, first.** Its answer says whether the line or the grip is mended.
2. **The hands stand off the line in a long bend, farther the faster** (Bravo's, before 0.9). His long hold of the override in the first spiral waits for it.
3. **Sakura's take-off:** 1.8 m too high with the new figures, 0.3 too low with the old. Settle it from its own drive before it is laid again.
4. The throw in the flat bend (`map_after_the_whole_lap`, piece 3): it belongs under 1, cause 2.
On the list, not a piece: Alpha's hump rule stands on two cases in one drive; slow lips ask for a hold of up to 0.81 s nobody has flown.
**Wrong if** a table rebuilt at share 1.0 comes under 105 s as the rules stand; or a drive goes round a bend quicker than the table's full speed there.

OUTPUT → NEXT: changed — the baton was more share (0.8, then 0.9); the output is that share runs out some 9 to 17 s short of him.
SOURCES: exo_memory/handback/p-d996-landing-R_2026-12-30.md · exo_memory/handback/p-d996-whole-E_2026-12-30.md · exo_memory/handback/p-d996-pace-A_2026-12-30.md · exo_memory/handback/p-d996-press-B_2026-12-30.md · exo_memory/handback/p-d996-feet-C_2026-12-30.md · exo_memory/handback/p-d996-laps-E_2026-12-30_evidence/beside_his_lap.txt · Z:/consonance/e-d996/th8.beside.csv
NEXT: chair bash Z:/consonance/e-d996/whole/drives/3-centrifuge/go.sh when drives 1 and 2 have ended and no game, Content Manager or other run is open
