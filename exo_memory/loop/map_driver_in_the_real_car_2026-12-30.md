# Map: our driver in the real Mach 6 (librarian, L, 2026-12-30 05:5x)

**CHANGED 07:15 by his word: the real car as an AI car, the AI slot first. `loop/change_the_ai_slot_first_2026-12-30.md` holds over this page.**

**HIS GO:** 05:39, "but see we are still building on the original model, the fake engine" · "we need to try make the newer better one". Before it, 04:53: "just how we have now, but it drives the real car". 05:03: "why dont we park this driver as the dedicated one if we cannot get the real powertrain model to work as good".
**When:** a lap of its own, opened after L416 has landed. L416's driver is tagged and kept; nothing here touches it.

**What he will see:** his own Mach 6, real engine, gears, tyres and turbine, driving Thunderhead by itself from the grid, on his stick and pedals, with the revs up and no endless backfire. First clean, then faster than his 101.2.

## READ FIRST
- His words: `briefs/t180_export_ai_line.md` (the newest at the end) · `loop/his_line_the_road_and_the_foot_2026-12-28.md` · `loop/plan_driver_next_rounds_2026-12-29.md` (HIS ORDER; last part, the override).
- `handback/p-d697-steer-B_2026-12-05.md` §13 to §19: our rule in his real car; §19 is the fourth run, red.
- `handback/p-d697-p3-B_2026-12-05.md`:105-151, his controller read line by line · `loop/our_driver_how_it_works_2026-12-28.md` · `handback/p-d706-aisteer-C_2026-12-07.md` §8, §11, the opponent's slot.

## What is known (checked tonight unless marked)
1. **In the player's seat the real car steers.** December, arm 7: off by 18 m to on the line in 2.4 s, then overshot, a growing swing, off. In an opponent's slot its wheels stay at 0.000 (CSP 0.2.11; not tried again on 0.3.1).
2. **Why it swung: the stick is not a wheel angle, it asks how fast the nose shall turn.** `script_wheelsteerctrlr.lua` (v0.13.0): `targetYawRate = steerNormalizedInput * -12`, the same at every speed. December's first rules sent it an aim angle.
3. **His lap says the same** (`C:/consonance-scratch/lib-s125/stick.js`, `stick2.js`): stick against the nose's turning -0.80, at once; the path follows about 0.15 s later. 100 degrees of stick give 58 to 81 degrees a second from 150 to 530 km/h, nearly one number. He is within 5 degrees of straight 28 % of the lap, past 70 for 31 %, and changes side 44 times.
4. **PUT RIGHT 06:4x (the chair caught it): the turning-rate rule WAS driven in the real car, and it swung** (`handback/p-d697-steer-B_2026-12-05.md` §19; again on 12-07, `handback/p-d706-scorecard-P_2026-12-07.md` §21). The aim angle was not the whole cause. `loop/seams_l417_real_car_2026-12-30.md` holds over this page. The rule, v5: an outer rule (path, its bend, how fast the nose should turn) and an inner one on the car's own measured turning (§18; 20 of 20 on made-up cars). v4's caps by speed came from the old car.
5. **The seam** (`script.lua`:211-240): `if car.isAIControlled` our driver, else `controls.update()`, the jacks, the car's own steer controller. The real car needs ours to write what a player writes: stick, gas, brake, gear, jacks (`state.jumpJackSystem`), override (`controls.turbine.burner`), corner control (clutch); and none of ours that pushes: no scripted wheel force, no written revs, tyres and brakes as the author's.
6. **How he uses it:** 93 % of the lap over 7,000 rpm, up at about 9,130, 20 upshifts; override 11 holds, only flat out as the nose comes back (`gears.js`, `burner.js`); foot flat 79 %, brake 12 %.
7. **What carries over from L416:** where to be and when to brake, the road, the jumps' take-off speed, seeing and choosing, the freeze mend. **What does not:** the wheels, the push, the launch's steadying, the landing's.
8. **Why the fastest line waits for this:** the fake wheels stop feeling the road's load at 4 g, so the high line, his, cannot pay in full there (`our_driver_how_it_works`:60).

## Pieces and seams (the chair splits)
- **The hands:** stick by turning rate, inner loop on the car's own; the gain read from his lap (3), not guessed.
- **The feet and gears:** gas and brake for a speed with a real engine and real brakes; shifts by his revs; override by his rule inside the heat model.
- **The body in the air and after:** jacks, nose, landing, with his real suspension.
- **The speeds asked:** worked out again for the real car's grip and push; begin at 70 % and raise.
- **The game:** the player's slot, his input kept out and put back; a run is his car's COPY, never his files; the queue and restore as in L416.
- Order in the game: straight and stop · a lap at 70 % without a word about time · the jump · then pace. One change a run.
- **Beside it, one standing test of about a minute, for opponents later:** on 0.3.1, an opponent's copy with the wheels hung on the game's own `STEER_JOINT` (C's P-B), do they turn by 0.1 degree or more. Red is an answer too: then the parked driver stays the opponent.

TIER: check it. The first drives show themselves on the screen. Prove it only for what restores his files.

## Falsifiers
- **Wrong if** with the turning-rate rule the swing still grows on the first straight at any speed over 100 km/h.
- **Wrong if** after a clean lap the revs sit under 7,000 most of the time, or it backfires without end.
- **Wrong if** the lap is quick because something of ours still pushes: on the finish straight, flat out, it may not gain more than his 10.6 m/s² with the same gear and override.

## Not known, said plainly
- Whether the script may write steer in the player's slot on 0.3.1 as it could on 0.2.11.
- Whether an opponent can ever have it. If not, the real car races him only as the one car in the player's seat, or as a second client; opponents stay the parked driver.
- **The best line, by a sum:** tried tonight (`lib-s125/least.js`) and not to be used: it takes the road as flat across and leaves out the load, so it sends every bend to the inside, against his rule and his lap.
- His lap, the replay and these scripts are on L only until the hand-off carries them.
SOURCES: exo_memory/handback/p-d697-steer-B_2026-12-05.md · C:/consonance-scratch/l416-game/cars/l_d416_live/data/script.lua · C:/consonance-scratch/l416-game/cars/l_d416_live/data/script_wheelsteerctrlr.lua · C:/consonance-scratch/lib-s125/his_1230

## Added 06:4x, after L416 landed: what can begin on L before 07:25
- His lap is here, whole, at 50 lines a second: the hands' rule can be built and tried against it without the game. The seam in `script.lua` and the feet and gears likewise.
- The standing test of an opponent's `STEER_JOINT` can be built; driving it is about a minute of the game.
- **The game opens on L only if a piece is ready by 07:10, and he is told first.** Else the first drive is D's.
- Every branch on origin by 07:45. Half done is fine when it is said; the hand-back names the next step.
- Base: driver main 2a1e4bb, the car that landed (`l416-game/cars/e_d416p_four_m16`). The parked driver is the tag `race-driver-1`: nothing here changes it.
