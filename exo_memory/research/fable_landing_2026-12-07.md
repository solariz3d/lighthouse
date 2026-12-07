# Fable reader 1: why the landings slide (2026-12-07, D)

Asked by the librarian at his word (05:51). The reader was a read-only Fable subagent with no AC.
- Its readers and outputs are in `C:\consonance-scratch\lib-fable\landing\` (td.js, lip.js, run.js and their .out files).
- It covers 13 TH passes: tth (car16), car18, car18b, car19, car19d and car19e.

## Finding (checked on the records unless marked)
- **The lip sets the touchdown, in three classes.** No ground channel separates them beforehand. This agrees with A,
  p-d706-lip-A.
  | lip yaw | passes | touchdown off the line | roll at touchdown |
  |---|---|---|---|
  | −7.4 to −8.1°/s | 7 | 0.4-0.6 m | 11-13° |
  | −11.4 to −11.8°/s | 5 | 1.6-1.8 m | 17-19° |
  | +0.8°/s | 1 | 2.7 m off on the other side | −1.4° |
- **Mechanism A, the line law (car16 p1, car18, car18b, car19), 8 of 8 passes.** The car slides when the law gets authority with
  the car 1.5 m or more off the line and ramps 203 past 0.2.
  - With the car within 0.6 m, it stays under 9° of slip.
  - The holds made the offset themselves: car18 went from −0.49 m to −1.55 m in 0.5 s with the steer at 0.
- **Mechanism B, the intercept (car19d, car19e).** It lands every lip class cleanly.
  - Slip stays at 4-9° to row 5655.
  - By row 5660 the car is within 0.5 m of the line at 376-382 km/h, as car16's clean passes are.
  - From row 5700 it over-rotates in the bend: a yaw rate of −89 to −97°/s at row 5730, against −38 for car16.
  - inferred: the cause is the 0.6 s lookahead turning in early.
- **Gas against brake: wrong as the explanation.** Neither is necessary or sufficient.
- **The upstream hypothesis (the librarian's 05:44) is incomplete.** It is right for car16's law, and wrong as the account of
  car18-car19e: each of those failed on its own steer, at the same row whatever the lip did.
- **What it means for car20r:** expect a tumble on about 5 of 13 passes, the bad-lip ones (inferred).

## The one next car
car19e with the intercept on the landing straight only, handing over to car16's law by about row 5660.
- That is a steer window of about 1.2 s with the 4.0/s rejoin kept.
- It needs a separate constant: LAND_REC_S also gates the brake ramp (:1824).
- **Prediction:** on every lip class, |slip| ≤ 12° from touchdown to row 5800, |206| ≤ 0.5 m at row 5738, and no spin.
- **It is wrong if** either happens:
  - a pass passes 15° before row 5800 with 214 = 0 from before row 5690;
  - a pass slides before row 5655.
