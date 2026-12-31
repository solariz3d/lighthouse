# E's carry (D1002, harddrive handed on, 2026-12-31 15:19)
- Where it stands: the network's FIRST WHOLE LAP in the game: S_hard-1, Eagleton, twice of twice, 108.763 and 109.190 s from a stand. No lap yet on Thunderhead (spin at 3092, S_hard-1 and S_hard-2), Centrifuge (S_hard-1 9,850; W_hard-1 32,300), Sakura (610).
- Practice as it now is (Alpha's ground, Bravo's b30) loses the car in none of eight falls of the game, and does lose it at Eagleton's crest, which the game's car flies (4.6 m) and lands. Bravo's breaking rear axle (q_4) sees the Thunderhead spin and none of the others.
- Open: Sakura 610 and Centrifuge 9,850: both cars slide alike to 22 to 29 degrees, then practice gathers the nose and the game does not. Why is not known. In the air practice's car gains 17 km/h in 0.25 s, the game's none.
- Weak counter-steer does not tell a lost slide from a caught one (steer.js). Do not name it.
- Build and drive: Z:/consonance/e-d1002/buildw.sh <what:version:track:pit> .. (12 s, game closed), then a row like driveh.sh. roads4.txt numbers for a row: 0 Thunderhead, 1 Sakura, 2 Centrifuge, 3 Eagleton. Pit lines: Sakura and Centrifuge in buildq.sh; Eagleton's in e-d1002/eagle/line.
- Ask practice about every fall: practice.sh (2 s) and q4.sh; add a line per drive. Numbers there: 0 Thunderhead, 1 Centrifuge, 2 Eagleton, 10 Sakura; a comment line in a roads file is not a road.
- Built, not driven: hardb, hardcenb, hardsakb, hard2b, hardeagc, hard2eagb.
- Never name the graph's file in a shell command: a hook refuses the whole command.
