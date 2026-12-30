# The turbine override, his way, for our driver in the real car (librarian, D, 2026-12-30 12:3x)

HIS, 12:28: "since its the real car it can utilize it now on the straights, look at my telemetry for turbine overrides from replays, even tho older version the turbine philosophy remains, only fire it when the nose is closer to straight as u can. but it changes how the steering arch goes and you have to correct if you go with it slightly into a curve, like how my thunderhead replay will show you right into the first spiral at the beginning, i get into the groove and fire the thruster, even with the turn, but the point is to stay as straight as u can through the turn to turbine."
Before it: 12-30 05:00 (`loop/plan_driver_next_rounds_2026-12-29.md`, "the override") and 12-04 03:25 (`briefs/t180_export_ai_line.md`:232).

## His lap of this morning in this same car (101.2 s; `node C:/consonance-scratch/lib-s125/spiral.cjs`, `burner.js`)
The old records do not show the button (`research/realtyre_fable_2026-12-07/3_hishands.md`:3, `8_hisinputs.md`:4); this lap does.
**The first spiral, one hold of 7.0 s, rows 396 to 1187, 312 to 490 km/h:**
| row | km/h | nose off its way, degrees | stick |
|---|---|---|---|
| 396, he presses | 312 | 35 | 121 |
| 450 | 319 | 14 | 102 |
| 504 | 339 | 9 | 62 |
| 624 to 1176 | 377 to 488 | 6 to 11 | 46 to 93 |
- He throws the nose in, presses as it swings back, takes the stick half off as it comes in, then turns the whole bend with the nose 6 to 11 degrees off. That is "the groove".
- **He presses before it is straight:** 8 of his 11 holds begin at 19 to 39 degrees. 0.8 s later 9 of the 11 are at 13 or less. The slow one is the jump's run-up (row 5024).
- With it he gains 62 to 89 km/h a second between 250 and 450, without it 30 to 49.

## What ours does (driver ca32833)
1. **It has the button and hardly used it:** 20 of 953 log rows of the third drive (`packet_d994_jump_2026-12-30.md`:25). At 0.7 the gas alone reaches the speed asked, and then the rule says no.
2. **It comes later than he does:** not over 18 degrees (`t180_feet.lua`, SLIDE_ON). In the spiral that is about half a second after him.
3. **The hands do not know it is on:** no word of it in `t180_hands.lua`. His "you have to correct" is missing there.
4. **The speeds do not know where it is on:** `speeds.js`:125 spreads it evenly, his share of the time over every metre, except before a lip.

## What to make, with the step past 0.7 (mine)
1. **Press by where the nose is going, not where it is:** when it is coming back and will be under about 12 degrees within some 0.6 s. Let go when it goes further out. The heat limits stay.
2. **The hands told of it:** what the push does to the nose and the path in a bend, read from his lap (same speed and load, with and without), put in as a rule: the stick comes off as the nose comes in, then one angle held.
3. **Line and speeds planned with it:** on a long bend the car sets itself early, then holds 6 to 11 degrees; the table has the override where the nose can be that straight, and nowhere else.
One change, one drive, in this order: 1 with 2, then 3. For any track: angles and loads, no rows.
**Seen right when** in the first spiral it is one long hold with the slide inside 6 to 12 degrees, on the road, and quicker than the same share without it. **Wrong if** it hunts on and off, is held over 20 degrees and not coming back, runs hot in three laps, or pushes the car wide.
**Not known:** why he presses before it is straight; the turbine's time to come up may be why (a guess, not looked up). One lap of his, not many.
TIER: check it — seen at once: yes; cheap to undo: yes
