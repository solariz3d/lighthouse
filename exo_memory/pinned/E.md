# E's carry (D993, the third drive read, 2026-12-30)
- **The real Mach 6 drove all of what it was asked: row 10 to 5200, 5.19 km in 88 s** (E-54, driver `e-d993-whole` 5bb2ad3, car `Z:/consonance/e-d993/cars/e_d993_whole`). His files the same. He watched it: "it drove rlly nice and consistent to the jump, but was super ultra slow".
- **Next is the jump and one whole lap, then speed** (plan_real_car_day_2026-12-30.md, 12:20). No mending was ordered with the reading.
- **The table stops the car before the lip on purpose** (rows 5150 on, `why` = stop) and holds 147 km/h at 4960 to 5035 where he drove 194 to 204. Both must go before a jump. The lip is asked for by itself, never times the share.
- **Rows 4250 to 4560 are where more speed will bite first:** 164 m/s2 in the hollow at 4280, then 4.9 m left of the line. The trial does not show it, even begun in the game's state.
- **Roughness 0.4 in the trial is too much** up to row 4230: 0.2 to 0.35. At 0.4 it threw cars the game did not.
- **Positive "off" is LEFT** in way.js, hands_game.js and hands_road.js.
- **`_evidence/rough.js` gives Bravo's 3.1 on the second drive** (raw, span 0.035), so its figures compare with his.
- **Line, up and speeds are one set.** Never move the line without the other two: `Z:/consonance/a-d993/final.sh`.
- **The run's clock starts at loading, 12 s before the lights.** Exit code 3221225477 is how every run ends that our app closes.
- **A new drive needs a new folder:** copy third/, new run name in lay.cjs, go.sh, restore_try.cjs, then lay, then restore_try on copies with that exact order.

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
