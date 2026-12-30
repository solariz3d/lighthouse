# One angle, held in an arc: his word on the stick, beside his lap (librarian, L, 2026-12-30 07:0x)

HIS, 06:59: "its all about geometry, finding the right angle to move the stick into the turn, if  you find it right, riding the understeer in an arch is where it needs to be"
The same thought: 01:39, "holding a straight line or riding the arch of the oversteer"; 12-28 05:22, "turning the least you can to stay on the track".
**For the hands of the real car (`driver/real/t180_hands.lua`), after its first lap at 0.7. Not a change to L417's first hour.**

## In his lap (04:43, 101.2 s) and in the trial of the new hands
`python C:/consonance-scratch/lib-s125/arc.py`, and its functions on rows 440 to 1560, the long bend: 9.1 s, 315 to 486 km/h.
| rows 440 to 1560 | slide, 10 / 50 / 90 % | stick, degrees |
|---|---|---|
| his | **12 / 15 / 18** | 55 / 77 / 95 |
| ours, outside the game | **7 / 15 / 27** | 33 / 74 / 120 |
- **The middle is the same and the speed is the same; the spread is not.** He finds the angle and stays on it. Ours goes looking on both sides of it.
- His stick does move: 8 turns back over 30 degrees in those 9 s, ours 9. What he holds still is the car's angle, not his thumb.
- In the short bends: his stick goes in once and comes back once, in 15 of 25.
- His 25 shorter slides, by how steady the slide is: the steadier half kept its speed (0 km/h a second, the middle one), the other half lost 4. The same size of slide in both (27). It points his way; bends differ, so it is no proof.
- **Weak:** ours ran on a made-up car with a rough road put in, so some of its spread is the road's. The first real lap says.

## What it asks of the hands (mine)
Today the slide wanted is worked out anew at every row from the line's bend just there (`LEAD_S` 0.27 s ahead), so every small bend in the line becomes a new angle. His way: one angle for the whole arc, chosen on the way in, let go on the way out; the line may then be missed by a metre or two in the middle.
**Seen right when** in that bend its slide lies within 6 degrees (10 to 90 %), as his does. **Wrong if** it holds the angle and leaves the road, or a lap gets slower.

## Not known
He says understeer; the recording shows the nose 12 to 18 degrees in. Whether the front tyres are the ones giving way is not in the recorder's columns. Asked of him.

## Added 07:0x: found at turn-in, held, and the line one arc
HIS, 07:03: "you can make corrections in your angle, but the best drivers find the point as soon as you turn into it and hold it to not scrub speed, the line will be one smooth arch."
- **So three things, in this order:** the angle found at once · held, with small corrections round it · the line itself one smooth arc.
- **How soon he has it:** 0.3 s in the middle of his 19 longer slides, from 5 degrees to within 4 of what he then holds (`smooth.py`, last line, in `C:/consonance-scratch/lib-s125`).
- **PUT RIGHT, mine of 07:00:** I laid the hunting to kinks in the line. Our line is no rougher than the path he drove himself: rows 440 to 1560, its bend tightens and opens again 21 times, his path 27; the same in two other bends (8 against 9, 10 against 13). It was made from laps of his. **The difference is that he does not chase those small changes and our hands do.**
- **Neither is one arc yet.** So the next line is drawn, not copied: from turn-in to way out one bend that grows, holds and lets go, inside the room of the road. That is `least.js`'s place, with the bank and the load in it, which it leaves out today.
- **Order (mine):** first the hands hold one angle on today's line (one change, one lap), then the smooth line under the same hands.
- **Seen right when** the bend of its path in rows 440 to 1560 grows once and falls once. **Wrong if** a smooth line costs time against today's in the same car.
- **The turn-in, his and ours** (07:04): he is within 4 degrees of his angle after 0.3 s, ours after 0.5. In the next 0.6 s he goes 11 degrees past it and comes back to it, ours 3 past. So he throws the nose in and lets it settle; ours eases it in. For the hands: a quicker turn-in may go past the angle, as long as it comes back once and stays. Ours is outside the game.

## Added 07:1x: how much angle, his philosophy
HIS, 07:07: "my t-180 philsophy, the more banking, the less sideways you have to turn into it drift angle wise, but the flatter the turn, the more you have to send it sideways to maintain grip on the track, like a drone pilot or rally driver sending it sideways into a hairpin"

**In his own lap** (`python bank_slide.py` in `C:/consonance-scratch/lib-s125`; middle drift angle where he turns with 4 to 9 g):
| km/h | flat, under 10 deg | 10-25 | 25-40 | over 40 |
|---|---|---|---|---|
| 340 to 560 | 16 | 13 | 10 | **9** (and turning harder: 6.4 g against 4.8) |
| 260 to 340 | too few | 18 | 17 | 16 (7.7 g against 5.4) |
| 150 to 260 | too few | 26 | 26 | 26 |
- **It holds over 260 km/h and shows best when fast.** All his drives of tonight say the same above 340 (14, 12, 12, 8); at 260 to 340 the flat bends are out of order (18, 22, 19, 16).
- **Under 260 it does not show:** there he is far sideways on every bank, 26 degrees. That may be his hairpin; the slow bends of this track have hardly a flat one among them, so it cannot be told apart here.
- **What lies under it:** the angle goes with what the bank leaves over for the tyres to hold across the road. 0 to 1 g: 1 degree; 1 to 2: 4; 2 to 3: 7; 3 to 5: 14; 5 to 8: 17. One curve for flat and banked. The bank carries part of the turn; the sideways car carries the rest.

**The new hands reckon it this way already:** the slide wanted comes from the bend less what the road's lean gives (`t180_hands.lua`:108, `G * R.e[q].y`), by a curve measured on his recordings. So his rule needs no table by bank; what is still missing is above on this page: choosing it once and holding it.
**For the line:** a flat bend costs angle, so scrub; a bank is where the speed is kept. The line should do its turning on the bank wherever the road lets it choose.
**For the levels:** a lower driver misjudges it: too little angle on a flat bend and runs wide, too much on a bank and scrubs (mine).
