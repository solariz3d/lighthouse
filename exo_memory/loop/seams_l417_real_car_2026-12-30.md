# Seams of L417: our driver in his real Mach 6 (chair, L, 2026-12-30 06:4x)

For all four builders. The map is `loop/map_driver_in_the_real_car_2026-12-30.md`; **where this page and the map differ, this page holds.**

**Changed at 07:12 by his word:** the car is to be driven as an AI car; the player's seat is a test bench at most. `loop/change_the_ai_slot_first_2026-12-30.md` holds over this page. The parts and how they speak stay; only Echo's way into the car changes.

## Put right: December did drive this rule in the real car, and it swung
The map first said the turning-rate rule was never driven in the car (put right at 06:41). It was driven twice, and both are red:
- **Arm 7d, L-S4, 12-05** (`handback/p-d697-steer-B_2026-12-05.md` §19): v5, the inner loop on the measured turning. In the lane its cap of 0.1 under 90 km/h was too little. On the line, at 146 to 190 km/h, it swung from 36.6 m on one side to 55.1 m on the other and left the ground.
- **car0c2, Thunderhead, 12-07** (`handback/p-d706-scorecard-P_2026-12-07.md` §21; the driver is `driver/car0/` on the driver's main, its page `handback/p-d706-car0-B_2026-12-07.md`): his whole car, player's seat, no scripted force. It closed its loop on how fast the PATH turns, with one fixed gain of -2.0. The path follows the nose 0.4 to 0.6 s late, so it added stick, then swung back: about 0.5 Hz, growing, a spin at 248 to 279 km/h, rows 142 to 175, three times of three.

Measured, for a full stick (1.0 = 180 degrees), how fast the nose turns, rad/s:

| km/h | car0c2, tyres gripping (old car, 12-07) | his lap tonight (new car) |
|---|---|---|
| 80-150 | 1.9 | - |
| 150-250 | 3.3 | 1.8 |
| 250-320 | 7.3 (77 frames, mostly out of the spins) | 2.0 |
| 320-400 | - | 2.1 |
| 400-530 | - | 2.5 |

His figures: `node stick2.js` in `C:/consonance-scratch/lib-s125`, 58, 64, 67 and 81 degrees a second for 100 degrees of stick. In the same print his slide grows with the stick, from 4 to 26 degrees. **Why the two columns differ is not known.** The car differs too (0.12 then, 0.13 now), and so does the game's patch. What changed in the car is in `research/t180_v013_against_the_builder_2026-12-25.md`, sections 1, 4, 5 and 8 (read from its files, not driven): less downforce, cut when the body is squashed close to the road; a stronger burner, 0.6 of it with the nose straight; the jet halved in the air; the stick rolls the car in the air; a jack's push grows with how long it is held. December's figures for push, heat and jacks are the old car's.

So "with the turning-rate rule the swing still grows over 100 km/h" already has a red behind it. What is new must be named in the hand-back: what this rule does that 7d and car0c2 did not.

## The files, all new, all in `driver/real/`
| file | whose |
|---|---|
| `t180_hands.lua` | Bravo |
| `t180_feet.lua` | Charlie |
| `t180_air.lua`, `t180_speeds.lua`, `speeds.js` | Alpha |
| `t180_real.lua` (joins the four), `seam.lua`, `build.js`, `probe.lua` | Echo |

A helper file of your own begins with your part's name (`hands_…`, `feet_…`, `air_…`, `speeds_…`, `real_…`). `driver/race/`, `driver/car0/` and `follow/` are read, never written. The parked driver is the tag `race-driver-1`.

## How the parts speak: plain Lua, no call into the game
Bravo's, Charlie's and Alpha's files call no `ac.` function, so that each runs against his recorded lap. Each gives back `M.new(data)`; the object has `update(s, w, o)`, once a physics step, and `reset()`. `data` holds the car's own files and the line as text, read by Echo.

**`s`, what is (Echo fills it):** `dt`, `t` in seconds · `v` in m/s · `vel`, `pos`, `fwd`, `side`, `up`, each `{x,y,z}` in the world · `yaw`: `car.localAngularVelocity.y` as the car gives it, rad/s · `slide`: the angle from the way it goes to the nose, rad · `load[0..3]`, `ground` (wheels with load) · `rpm`, `gear`, `boost` · `turbine`, `heatCore`, `heatFrame` · `row` (with its fraction), `off` in m, as the line's file has them · `stickLast`.

**`w`, what is wanted:** `line` (the rows, read only) · `speed(row)` in m/s, from Alpha · `phase`: `ground`, `runup`, `air`, `landing`, from Alpha · `turn`, rad/s in the sign of `s.yaw`, set by Bravo each step, for the others to read.

**`o`, what a player writes, and nothing else:**

| field | meaning | who sets it |
|---|---|---|
| `stick` | -1 to 1, 1 is full lock. His sign: positive stick, falling `s.yaw` (his controller asks for -12 times the stick) | Bravo; Alpha in `air` |
| `gas`, `brake` | 0 to 1 | Charlie; Alpha in `air` and `landing` |
| `clutch` | 1 is engaged, 0 is his corner pedal pressed right down | Charlie |
| `gear` | the gear wanted, 1 up | Charlie |
| `burner` | true while the override is held | Charlie; never in `air` unless Alpha asks |
| `jackFL`, `jackFR`, `jackRL`, `jackRR` | true while held | Alpha |

Order in a step: Alpha's `phase` and `speed`, Bravo, Charlie, then Alpha again where the phase is not `ground`. **Nothing of ours pushes:** no force, no written revs, no changed tyre, brake, engine or suspension file.

## His lap, for trying things against
`C:/consonance-scratch/lib-s125/his_1230`, 50 lines a second, the columns named in the `H cols_S` line. `vs.js` there reads it; the lap of 101.218 s is its last file, `t` from 18.8 to 120.1. The stick is written in degrees of 180. Read only: work on a copy in your own scratch.

## The game tonight
Only Echo's probe may open it, and only by the way in Echo's order. The first drive of the whole car is the desktop's.

## Not in this lap's first hour
The opponent's `STEER_JOINT` test: December put its building at half a day (`handback/p-d706-aisteer-C_2026-12-07.md` §8, P-B). It goes on the desktop's list.

REPLACES: in the map, "What is known" 2's reading that the aim angle was the whole cause.
SOURCES: exo_memory/handback/p-d697-steer-B_2026-12-05.md · exo_memory/handback/p-d706-scorecard-P_2026-12-07.md · C:/consonance-scratch/l416-game/cars/l_d416_live/data/script.lua · C:/consonance-scratch/l416-game/cars/l_d416_live/data/script_wheelsteerctrlr.lua
