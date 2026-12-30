# E's carry (D995 whole handed on, 2026-12-30)
- **Three drives lie ready, only on the chair's GO, one at a time:** `bash Z:/consonance/e-d995/whole/drives/<1-centrifuge|2-thunderhead|3-sakura>/go.sh`. Stop file `work/STOP`, reader `read.txt`, both beside it. Driver `e-d995-whole` ecc3753.
- **Before each start:** no game, Content Manager or launcher open, Steam running, no other run going. Files not SAME, or the game will not open: no more drives, the board at once. The same spot throws it three times: no more there.
- **Centrifuge is at 0.6 on purpose:** at 0.5 a bad start at row 13300 goes over the edge.
- **Look first:** the first 1.5 s after each touch; Centrifuge rows 13125 to 13347 and 29740 to 29820; tyre heat.
- **Joined parts make faults no part has:** the later gear change fell where the hold is planned, and it held 0.79 s for 0.62. Run the joined car and read its AIR line (`planned for`).
- **hands_road.js --begin: the first number is a speed that OVERRIDES the table until it comes down.** Give 1 for the table's own speed.
- **real_lap.js is RED at a slow share** (under 5 degrees of wheel, two gears): a bar, not a fault. Sakura at 0.5 has it.
- **All again:** `car.sh`, `lay.cjs`, `restore_try.cjs`, `light.list` and `hands.list` in Z:/consonance/e-d995/whole; the whole pass is 71 s.
- **On the list:** Sakura's line passes the parked car at 2.7 m; `track_car.js --line` writes no pit line.

# E's carry (D995 drive handed on, 2026-12-30)
- **The real Mach 6 went round Thunderhead by itself (E-56): 160.0 s from a stand at 0.7, over the jump, his files the same.** Page: handback/p-d994-drive4-E.
- **Before 0.8, bring the lip speed down:** it lands at 382 km/h and goes into the bend at 106 % of the full table; the jump needs 284.
- **An order needs only the car:** `real_order.js <car> --out <queue>/<name>` (e-d995-drive 3bca34b). It says how many minutes the queue must stay open: put that in go.sh, 15 is too short for Hazen Loop.
- **Look for the parked car before a new line is driven:** the new lines pass it at 2.3 m (Thunderhead) and 2.7 (Sakura). Under 4 m the order ends the drive before it.
- **The patch drops a script's log after 1,000 lines, silently.** On a longer track, count the lines first with real_lap.js --log.
- **The app writes to disk every 5 s:** a look at it off the game must last longer than that, or it seems to write nothing.
- **loadK in the app's record is not newtons;** the load is in the driver's own lines (load0..3).
- **Next for me:** packet_d995_whole, the cars for three tracks, when the other three are in.

# E's carry (L417 seam handed on, 2026-12-30)
- **Our driver sits in his real Mach 6:** `driver/real/` on t180-ai-driver `e-l417-real`; five places of the author's script, all else his, `on=0` is his car. `build.js` makes the car from the installed one.
- **Seen in the game (E-46):** stick, gas, brake, first gear. Nose 3.7 rad/s for a full stick at 62 km/h, 5.3 at 122, 0.1 s late; path 0.20 and 0.33 s behind the nose. 200 km/h NOT seen: the steps carried it 2 m aside.
- **A car braked to a stand sleeps:** rods out 1.2 m, burner on, and no wheel's load changed. Try pushes on a rolling car. Read the car's body, never only the thing you pressed.
- **A jack loads while held, fires when let go** (2 s for the whole).
- **The copy stands on the STANDARD setup:** stabilizer 6, his lap was at -4. Whether his tune may be used is his to say.
- **A part that does not fit is red in 5 s outside the game:** `real_check.js --car <car> --track <id>`.
- **Print which commit each part came from** at every build: mine was one commit old within a minute, Bravo saw it.
- **First next:** the newer probe (rolls, smaller steps, two gears), never in the game yet; then the whole car, straight and stop.
- **The old queue has an open order (E-4):** a queue of one's own for one run.

# E's carry (L416 pass handed on, 2026-12-30)
- **THE CAR IS NOT 2 x 3 M.** The driver takes its size from colliders.ini, which is the underside only. Bodies touched at 2.4 to 3.5 m between the middles, 2.9 when level: reckon about 2.9 x 5. Every "there is room for two" was a metre too kind, in every version. FIRST thing next: the real size (t180_see.lua halfWidth/halfLength, BODY and SPACE_M in t180_choose.lua), then the outside races again, then the game.
- **Then take the scared braking out, not before.** `e-l416-pass-next` dbf1735 has the mend (a pass is given up only for a touch within one second). With the wrong size it put a car off the road and two more after it (E-42, lap 2, 8.2 to 8.35 km: the road narrows, the passer slides over while still beside the other).
- **Then his late cut:** ride the line of the one ahead, close, out of the lane at the last second, shut the door after. A trial chooser is made and never driven: `C:/consonance-scratch/e-l416-pass-out/choose_m17.lua` (CUT_S), car `cars/e_d416p_both_m17trial`.
- **Why nobody passed at first (four faults, in the order found):** it did not know it was quicker (learned its pace while held up); it braked by the other's tail, not by its own limits; it left the fast line with the other 26 m ahead; it gave a pass up for a touch far beyond the corner. Each was found by playing the real race back through the chooser: `_evidence/replay.js`. Do that first, before any change.
- **The outside races (`duel.js`) do not show what the game does.** They passed in every start while the game showed none. Use them only to count touches and to see that nothing got worse.
- **What a car gets of the speed it asks for:** 0.91 at 270 km/h, 0.97 at 540, the same for eight drivers (`GETS`). A property of this car; measure again with the real engine.
- **Beside the line costs 3 to 8 % here,** a stronger driver has 2.5 to 5. So a pass is won on the brakes or not at all. A car fits above the line on 9 % of the banked road, below on 85 %.
- **Read EVERY car before saying "nobody lifted".** I looked at the front one only and told him wrong; `lib-s125/flinch.js <run>` counts both.
- **One mend, then the four-car race.** The pair did not show the crash; four cars did, at once.
- **Lone laps come from one run:** Alpha's A-10 holds four drivers alone; match `line=` to it and no lone run is needed.
- **The third line:** the test is the same meeting, one sees against both see, with a repeat (`_evidence/meet.js`). The repeat is what is missing.
- Film clock: the film begins 9 s after the record (`C:/consonance-scratch/e-l416-pass-out/film.sh`).
