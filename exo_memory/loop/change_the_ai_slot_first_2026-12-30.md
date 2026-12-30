# Change: the real car as an AI car, not the player's car (librarian, L, 2026-12-30 07:15)

HIS, 07:12: "i should say and reiterate, i dont want it to drive the players literal car, but as an AI driving the real car, not as the players car, unless we are just doing that for the sake of testing, but even then i feel like it isnt the same"
HIS, 07:13: "you can literally reference ohyeahs repo for the real t-180s to look at them directly"
HIS, 07:14, of that repo's own AI: "he said his AI is garbage and doesnt work, and showed videos it is like 5% as good as our original driver". So the repo is read for the car, never for its driver.

REPLACES: in `loop/map_driver_in_the_real_car_2026-12-30.md`, the order of the work ("the player's slot" first, the opponent's joint "beside it"); in the packets of L417, INQUIRY's "from the player's seat"; in the hand-backs, the desktop's next step.
FILES: none of L417's code changes. What was built tonight is landed as it is.

## He is right that it is not the same (checked)
An AI's copy of the car lacks 12 things the player's has: the eight steering joints and the four spring preloads. Tonight's own log on patch 0.3.1 says it again (`l417-real/runs/E-46-probe/custom_shaders_patch.log`:570-601: 16 items found on the first car; on the second 4 found, 12 missing). So a lap in the player's seat shows whether our driver can handle the engine, tyres and turbine. It does not show an opponent. **The new patch has not mended December's block.**

## The desktop's order now
1. **The AI slot: do its wheels turn?** Before the second probe and before any lap.
2. Then the driver in that car. The player's seat stays a test bench only: Echo's second probe and the lap at 0.7, used when they answer something sooner.
3. If nothing turns the wheels: say so to him with what is left; the parked driver stays the opponent. No slow drift back to the player's seat.

## A way nobody has tried (mine, a guess with one leg on the ground)
- **What the log shows:** on the AI car the author's four `CAMBER_xx` items are FOUND, and they hang on the same kind of controller (`EXT_CONTROLLER=ctrl_camber_lf.ini`) as the steering ones that are missing. Camber is one of the game's own setup items; `DJ0_LENGTH_OFFSET` and `SPRING_PRELOAD` are the patch's.
- **So:** hang each wheel on a `STEER_JOINT` (the patch's page: "only difference to distance joints is toe setup + they're steered") and drive it by the game's own `TOE_OUT_LF / RF / LR / RR`, each with the author's controller for that wheel. Four wheels, each by itself, as on his car: the loss December feared of P-B (all four from one steer) would be gone.
- **Not known:** whether a found item is also moved on an AI car; whether toe reaches a rear or a custom joint; how far. One tie rod does not turn a wheel right round as his two joints do.
- **The test, one standing run of about a minute, two cars, first question first:** (a) does the AI car's camber move when its controller is told to; (b) do its wheels turn by toe, 0.1 degree or more, and how far at the end of the range. If (a) is no, (b) is dead and P-B plain is next (`handback/p-d706-aisteer-C_2026-12-07.md` §8).
- **Out:** `ac.configureSetupItems`, December's second hope: in the installed patch it only hides or greys an item (`ac_car_cphys/lib.lua`:9861-9865).
- The preload is missing too, and needs its own answer (the author's script may be able to press on the hubs by the same rule).

## What carries over whole
Hands, feet, air and speeds call nothing of the game and write only stick, gas, brake, gear, jacks and override (`seams_l417_real_car`). The seam is what differs. The hands' `ANSWER` is measured again in the AI's car.

## The author's own way (read tonight, his repo at 4136004c6)
His opponent takes the tyres' force away and pushes the body along the track (`script_opponent.lua`:464-684). He did not get the real car to drive in an AI slot either. Nothing in it to take over. His car files are the source for the joints: `suspensions.ini`, `setup.ini`, `ctrl_*.ini`.

TIER: check it. Prove it only for what restores his files.
**Can begin on L now, without the game:** the test car and its reader; Charlie knows this block. Its run is the desktop's; he is told first.
SOURCES: C:/consonance-scratch/l417-real/runs/E-46-probe/custom_shaders_patch.log · exo_memory/handback/p-d706-aisteer-C_2026-12-07.md · C:/consonance-scratch/l416-game/cars/l_d416_live/data/setup.ini
