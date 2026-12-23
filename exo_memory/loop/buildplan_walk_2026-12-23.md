# Build plan: walk round the hub (facts for the builder, D, 2026-12-23)
Goes with `loop/map_walk_the_hub_2026-12-23-D.md` (what it must do: W1 to W5). Read only: nothing here was run, built or tested; only small sums from the source.
**Short names.** HUB = `app/home/world` at 200fe70f9 (`C:/consonance-scratch/e-d765-base`). GAME = the desktop's `dreamzone-3` at c2af9d9; `world.cpp` etc. are in `GAME/sim`.
**SEEN** = read at that line. **SUM** = worked out from SEEN numbers. **GUESS** = not checked. Example sizes are for 12 cars or fewer (`rr` = 30, SUM); 18 cars give `rr` 41.4.

## 0. Four things to know first
1. **The game is left-handed, three.js is right-handed.** In the game yaw 0 faces +Z and right is +X (SEEN input.h:23, world.cpp:801-802). In three.js, facing +Z, right is -X. So the pure walker takes a wish direction (x, z), never a yaw; only the key and mouse file knows left from right. Copying `right = {cy, 0, -sy}` swaps A and D.
2. **The map leaves moves out, the game's defaults have them on.** Any tape must be made with the parameter file in part 4, or it measures a different game.
3. **The hub's lens is 30 degrees tall** (SEEN themes/og.js:52, :178): a telephoto, wrong on foot. The game's is 100 wide on 16:9 (SEEN game/settings.h:30), which is 67.7 tall (SUM). Og sets the lens back by itself the next time it places the camera (SEEN og.js:316).
4. **The chosen car's turntable turns** (0.36 rad/s, SEEN turn.js:22; deck and car are in one turning group, og.js:257). The game never carries or pushes a body. Hold the turn while walking (part 3).

## 1. What a body stands on and bumps into
Use the hub's own vocabulary, `disc`, `ring`, `box` with `y0`, `y1` (SEEN sizes.js:17-21). Every solid is then one thing: its top is a floor, its underside a ceiling, its sides a wall. Do NOT reuse the parts' `footprints` as they are: they are for shadows, and rounder than the truth (pillar and column sizes differ, shell.js:80-81). They are a good cross-check.

### Ground floor
| Thing | Shape | Source |
|---|---|---|
| Floor | disc r = edge + 0.35 (48.35), y 0 | SEEN floor.js:16 |
| Paving under the pillars | ring edge + 0.3 to edge + 5.3, y 0 (overlaps the floor: no gap) | SEEN shell_geo.js:124; foot = edge + 4.5, sizes.js:97 |
| Sand outside | y -0.05, dead level to r 130 | SEEN sizes.js:51, outside/land.js:13 |
| Path through the gate | half width 3.6, y 0, falling to -0.03 between gate.r1 + 2 and + 22 | SEEN roads_shape.js:24-25, :80 |
| Loop road | ring rr + 5.4 to rr + 13.2 (35.4 to 43.2), y 0 | SEEN sizes.js:73 |
| Kerbs | loop's outside: 0.25 wide, 0.12 high; its inside: a flush band 0.015; the way in: 0.015 rising to 0.12 | SEEN roads_shape.js:27, :136-142 |
| Turntable and plinth | treat as ONE disc r 4.65, y 0 to 0.16 | SEEN ringlayout.js:11, bays.js:32-34 |
| Cars | box len x wid x hgt on y 0.16, from `sl.size`, else 4.6 x 1.9 x 1.3 | SEEN world.js:305, :395-396; standHeight og.js:417 |
| A car's heading | rotation about y = `sl.sg.rotation.y + sl.angle`, length along local z | SEEN world.js:396, :443 |
| Blade masts, two a bay | box 0.44 x 0.2, floor to ceiling, at slot-local camFwd x 6.2 +/- camRight x 5.2, set back 0.13 (foot plate 0.04 high: walked over) | SEEN bays.js:69, ringlayout.js:48 |
| Columns | box 0.8 x 0.8 turned to the radius, corners cut 0.12; `S.columns` has x, z, a. They open out above 3.7 into ribs at 6.5 | SEEN shell_geo.js:9, :50, :54; sizes.js:117 |
| Planters on the floor | arc r = R +/- 0.55, 0.8 high, `hl` half long; at rr + 14.9, and some at rr | SEEN garden.js:27, :70-78 |
| Wall round the ground's bed | ring edge - 1.2 to edge + 0.4, lips 0.76, soil 0.63, open at the gate | SEEN shell_geo.js:119-120, :128 |
| Lower ring's pillars | at edge + 3.55; box from 0.92 in to about 0.7 out, 0.22 half thick up to 3 m | SEEN sizes.js:97, :102; shell_geo.js:98; the 0.7 is SUM |
| Gate piers | 1.5 thick, middle 7.75 across, from edge - 1.5 out to r1 1.5 short at the foot | SEEN sizes.js:98-99, shell_geo.js:134 |
| Well: outer wall | ring 11.26 to 11.5, 0.6 high | SEEN garden.js:26, :138 |
| Well: soil, pool, island | soil 0.55; water 0.42 from r 3.3 to 6.1; pool lips 0.58 | SEEN garden.js:138-139, :147 |
| Well: trees | one of girth 0.34 near (0.4, -0.3); six about r 7.8 to 8.6, girth 0.2 to 0.25 | SEEN garden.js:91-92 (places are seeded random) |

### Spiral
| Thing | Shape | Source |
|---|---|---|
| Lane | ring r 12.75 to 19.65, from `wayIn.footA` to `landing.a`; y = `S.spiral.y(s)`, s = (a - a0) x 16.2 | SEEN sizes.js:54-58, :92; roads_shape.js:95-97 |
| Slope | 8.0 % on the middle line, 10.2 % at the inner edge: 4.6 to 5.8 degrees (limit 50) | SUM; limit params.h:30 |
| Walls | 0.25 wide outside each edge, 0.12 at the foot rising to 0.9 between s = -1 and 6 | SEEN roads_shape.js:28, :138 |
| Rail | top 1.12 over the lane | SEEN roads_shape.js:28, :176-177 |
| Under it, first part | SOLID to the floor until the underside is 1.9 up: s about 29.6, about 105 degrees round | SEEN roads_shape.js:29, :141, :148-154; s is SUM |
| Under it, the rest | underside y - 0.32, r 12.5 to 19.9 | SEEN roads_shape.js:26, :149-152 |
| Uprights (about 16) | r 11.72 to 12.38, 0.3 thick; a bracket widens to r 15.6 under the slab, starting 1.7 below it (never under 0.9) | SEEN roads_shape.js:30, :161-163; count SUM |
| Landing | flat at deckY 7.85 to the opening's edge r 20 | SEEN roads_shape.js:99-100 |

### Roof
| Thing | Shape | Source |
|---|---|---|
| Deck | ring 20 to edgeR (52.8), y 7.85; underside 7.4; lip round the opening down to 6.5 | SEEN roof.js:29, sizes.js:51, :132; shell_geo.js:87 |
| Planter wall round the opening | ring 20 to 21.6, 0.9 high, soil 0.74, rail to 1.32; gap = `landing` | SEEN roof_plan.js:59, roof.js:84-94 |
| Its end by the lane | inner end follows `landing.a + acos(12.75 / r)`: use that, not a straight cut | SEEN roof.js:85-86 |
| Raking posts | every second panel angle, r 20.8 at the foot, 0.085 thick | SEEN roof.js:133-137 |
| Upper ring's pillars | at edge - 6.5 (41.5), same outline as below; ring's underside 5.45 over the deck | SEEN sizes.js:127, roof.js:103 |
| Charging posts; wheel stops | 0.24 x 0.4, 1.48 high, r = rows[0].r1 + 0.28; 1.7 x 0.17, 0.11 high | SEEN roof.js:75-81 |
| Terrace beds | r 49.2 to 50.9, 0.62 high; `plan.beds`, `terrace.half` | SEEN roof_plan.js:89-90, roof.js:106-107 |
| Benches | in front of each bed: 0.53 deep, top 0.45 | SEEN roof.js:109-110 |
| Rim | inner wall about 1.0 over the deck, soil 0.88, outer lip 1.3 at r 54.6 to 55 | SEEN shell_geo.js:117-118, :128; heights SUM |

### Where a body falls through, sticks or gets out
1. **THE HARDEST SPOT: the inner foot of the spiral.** Between the well's wall (11.5) and the spiral's inner wall (12.5) is an alley 1.0 m wide, about 105 degrees long. It ends at the first upright, which stands 1.2 m along the lane past the end of the solid foot (SEEN roads_shape.js:161). At r 12.4 that leaves about 0.77 m (SUM). The body is 0.70 wide, 0.74 with the game's 2 cm of air (physics.cpp:74). The ceiling there is 1.9. A body can get out by about 3 cm, or hop the 0.6 well wall. It needs its own test.
2. Under the spiral a standing body (1.8) has 0.1 m to spare at the lowest place. No crouch is forced there, but every jump hits the ceiling: upward speed must stop.
3. Well wall to upright: 0.22 m. No body fits. A push from one must not push into the other.
4. Slit of 0.07 m between turntable (3.6) and plinth (3.67): covered by using one disc. Pool: with no floor given, a body falls through the drawn water. Give it a floor at 0.30: the way out is 0.28 up.
5. Seams: floor to sand 0.05; loop band 0.015; kerb 0.12; plinth 0.16. All under the 0.4 step, so walked over.
6. **Over 0.4, so a jump is needed:** bench 0.45, terrace bed 0.62, ground wall 0.76, planters 0.8, walls 0.9, rim 1.0. A full jump is 1.2, so ALL of them can be jumped on, and the spiral's rail (1.12) can be cleared by 8 cm.
7. Ways off: over the rail or the opening's wall, a fall of up to 7.85 m into the well or on to the lane; over the rim, about 9.2 m to the sand. Falling at that speed is 0.11 m a tick (SUM), so no floor is skipped if the test is "crossed since the last tick".
8. Planter ends stand 0.5 m from the column beside them (0.9 less 0.4, SEEN garden.js:73): blocked, not a trap.
9. Roof planter end at the outer side of the landing is a straight cut while the lane slants (SEEN roof.js:86): a wedge of open deck. Deck lies under it, so no hole (SUM).
10. Drifted sand against the outside of the ground wall is drawn some tenths of a metre deep (SEEN shell_geo.js:157-162) and is left out: feet will sink in it. Bushes, vines and the trees in the beds have no body either.
**My choices, for the lander to weigh.** Cars solid up to 3 m, so nobody stands on a bonnet or meets the light bars. An unseen wall at the rim (r = edgeR + 0.24) so the roof is left by the spiral, the opening or not at all. Outside: free to r = lower.r1 + 8 (63), then only the gate path, to r 126. Below y = -3, or a position that is not a number: back on his feet at the car.

## 2. The movement rules, in the game's order
**Tick: 240 a second** (SEEN core/time.h:9). Times become whole ticks by rounding: 0.12 s = 29 ticks (SEEN core/time.h:12-15). Speeds are in doubles here and floats there: fine for 2 cm.
Body: upright cylinder r 0.35, 1.8 tall, 1.0 crouched (SEEN params.h:26-28, physics.cpp:360-368). It stands until its whole foot has left an edge (SEEN physics.cpp:360-362).

One tick (SEEN, world.cpp):
1. Which buttons are newly pressed (:794). Wish direction and length, at most 1 (:800-806).
2. Ages: jump press, crouch press, since last slide boost (:809-811); slide cooldown down one (:814); `air_age` 0 if on the ground, else + 1 (:817).
3. Sprint: held, forward > 0, not crouched on the ground (:835-836). Level rises over 0.6 s, falls over 0.25 s (:837-841). Top speed = 3 + 4 x level (:173-176, long build off).
4. A ground state with no ground under it becomes Air (:904-906). **The ground check used is the last tick's.**
5. On the ground (:909-926), first match wins: jump if a press is 29 ticks old or less (:897, :915-920); else slide if crouch is held AND (newly pressed OR landed last tick) AND speed >= 5 (:923-925).
6. Sliding: jump (keeps the slide's speed), or end if crouch is let go or speed < 2 (:927-934).
7. In the air, the late jump: a NEW press, left by walking off, `air_age` <= 29 (:943-944). `jump()` sets 7.5 m/s up and uses the press up (:244-252; the 7.5 is SUM from params.h:147).
8. Speed by state:
   - Ground (:961-979): crouch or stand if there is room (:963); **friction, then acceleration** (:964, :967); then cap at the larger of limit and speed after friction (:970-975). Friction 6 a second, acting as if at 2.5 when slower (:186-194). Acceleration 10 x wished speed (:179-184).
   - Slide (:980-1005): steer toward the wish at most 1.8 rad/s (:986-992); slow by 2.0 rising to 4.0 over 2 s (:993-996); add gravity along the slope (:998-1000).
   - Air (:1011-1020): stand if possible; if jump is let go while rising, halve the upward speed once (:1013-1016); weak steering, no speed gained (:196-211); gravity 23.4 rising, x 1.6 falling, moved by the MEAN of old and new speed (:227-232).
9. Speed cap: drag over 14, never over 20 (:213-223).
10. Move, with step up 0.4 and stick down 0.4 only when following the ground (:1068; physics.cpp:473-474).
11. Walls take away the speed into them, except when a step was climbed (over 5 mm up) or a lip no higher than 0.4 was passed with at least half the distance made (:1072-1087).
12. Landing: on ground and not rising (:1089-1094), `land()` (:254-264). Else on foot: still on ground, or drop up to 0.4 to it (:1099-1108; physics.cpp:528-537), or walk off: Air, late jump allowed (:1110-1115).

Slide start (:1119-1138): crouch, + 2.0 m/s if the 1.5 s cooldown is over; a boost within 3 s of the last is halved again. The slide's own first tick runs in the same tick (the switch at :960 comes after).
A jump pressed early fires BEFORE friction, so no speed is lost on landing: do not reorder steps 5 and 8.
Crouch under a low ceiling: `stand_if_possible` asks each tick and stays crouched if the taller body does not fit (SEEN :160, :963; physics.cpp:539-547).
**On the spiral:** a slide downhill gains 1.9 m/s each second on the middle line and 2.4 on the inner edge, against 2.0 to 4.0 lost (SUM): it hardly slows for the first second. This is the game's own rule, but the game's gym has no slope (SEEN gym.cpp: boxes only) and I found no slope test in `sim/tests`: **no tape can check it.**
Left out: vault, climb, wall-run, dive, roll, ladder, long build, momentum. Also the stagger after a fall over 6 m (:266-281): my choice, since the roof is 7.85.
**Tests to port, by name** (`GAME/sim/tests`; all SEEN):
- ground_tests: `spawned_on_a_floor_the_player_is_on_the_ground_and_stays_put`, `walking_converges_to_walk_speed_and_no_higher`, `walking_reaches_walk_speed_quickly`, `with_the_long_build_off_sprinting_converges_to_sprint_speed_and_no_higher`, `sprint_builds_up_from_a_walk_in_the_set_time`, `releasing_sprint_falls_back_to_walk_speed`, `sprint_needs_forward_input`, `letting_go_stops_the_player_within_a_moment`.
- jump_tests: `a_full_jump_reaches_its_apex_height`, `..._in_the_set_time`, `falling_gravity_is_the_set_multiple_of_rising_gravity`, `releasing_jump_early_makes_a_shorter_jump`, `holding_jump_does_not_jump_again_on_landing`, the three `coyote` tests, `the_jump_buffer_remembers_a_press_up_to_the_window_before_landing_and_not_a_tick_earlier`, `a_buffered_jump_on_landing_keeps_speed_that_a_plain_landing_loses`, `holding_forward_in_the_air_adds_no_speed`, `air_strafing_steers_but_gains_no_speed_by_default`, `a_sprint_jump_on_the_flat_covers_the_analytic_distance`.
- slide_tests: all nine.
- collision_tests: `a_thin_wall_stops_the_player_at_14_m_per_s`, `a_thin_floor_stops_a_fall_at_30_m_per_s`, `stairs_are_climbed_at_a_sprint_without_losing_much_speed`, `a_floor_seam_a_few_millimetres_high_is_run_over_at_a_sprint_without_losing_speed`, `stairs_are_descended_without_leaving_the_ground`, `falling_speed_is_capped`, `a_body_grazing_a_door_jamb_is_neither_thrown_nor_held`.
- determinism_tests: `two_runs_of_the_same_inputs_give_a_bit_identical_state_hash` (compare whole paths), `spawning_again_leaves_no_trace_of_the_run_before`.

## 3. The smallest design
Three new files, two small edits. The first two are pure: no three.js, no page, run by node.

**`HUB/hub/feet.js`** (module, like roof_plan.js): what there is to stand on.
- `hubSolids(S, { fins, planters, trunks }) -> [solid]`: part 1 as `disc | ring | box`, `y0`, `y1`; `y1` may be a function of the angle (the lane, its walls, its underside). Uses `hubSizes` and `roofPlan` (both pure). `fins` from `roadShape(S).fins` (pure); `planters` from the garden's `footprints` (SEEN garden.js:119-120, :156).
- `carSolid(x, z, rotY, len, wid)`; `standAt(S, i) -> { x, y, z, face }`: `rr + 5.3` out on the bay's own line, looking at the car. This is on the camera's side, just off the plinth (4.65) and short of the loop (5.4).
- Trunks: the garden does not give their places. It would need one more returned list. Leave the seven well trees out at first, or add that list.

**`HUB/walker.js`**: the body. No knowledge of the hub.
- `NUM`: the game's numbers under the game's names, so a test can hold them against `dz-sim params`.
- `createWalker(solids) -> { spawn(p), tick(input), state(), setMoving(list) }`; input `{ wx, wz, forward, jump, crouch, sprint }`; one call = 1/240 s.
- Inside: `accelerate`, `friction`, `airSteer`, `startSlide`, `land`, one function each as in the game; `slideAlong(pos, move, h)` pushes the circle out of every solid between feet + step and head, twice round, then takes the speed into it away; `floorUnder(pos, from, to)`; `roomFor(pos, h)`.
- No tree or grid: a few hundred solids x 4 ticks a frame should be far under 0.1 ms (GUESS; W5 measures it). If not, sort by angle.

**`HUB/walk.js`**: keys, mouse and eye, written with noclip.js's shape: `on, enter, exit, down, up, letGo, look, wheel, frame` (SEEN noclip.js:14-25), so world.js can hold either one.
- `frame(dt)`: adds dt (at most 0.1, as noclip.js:76) to a store, runs whole ticks, returns `{ eye, target, fov }`. The position is drawn between the last two ticks; the look is drawn at once. That makes 60 and 360 a second the same path (W4): the input tape in the test is read by tick number, not by frame.
- Eye 1.65, crouched 0.85 (SEEN game/camera.cpp:94-97), eased over 0.12 s, steps over 0.10 s (SEEN game/settings.h:66-67). No bob or lean at first.
- Keys: W A S D, Shift, Space, and Ctrl or C to crouch (the game's, SEEN game/bindings.cpp:103). Keep the lost key-up net (noclip.js:77). Look: noclip's 0.004 rad a pixel is fast on foot; the game's is 0.00077 a count (SUM from settings.h:26, input.h:17). Start near 0.002 (GUESS).
**world.js, how the keys and camera are taken and given back** (all SEEN):
- F7's code already does it: a capture-phase listener on window swallows every key (:563-580), blur and hidden let go (:581-582), pointer lock (:549), a covered page ends it (:143, :558-562).
- Smallest edit: `nc` becomes "whichever has the camera", flight or walk. `flyOn(who)`; the start key picks which. Every `flying` guard then covers both (:450 idle cameras, :457 and :467 drags).
- **Given back exactly:** the hub's camera is never written to. The pose is laid over it at :454, after the hub has placed its own; the next frame after Esc is the hub's own pose. Do the same for the lens: set `fov` there, and og puts its own back (og.js:316).
- One line at :441: while walking, do not step the turner, so the car and its deck stand still.
- Esc may be taken by the pointer lock before the page hears it (noted at :543). On foot, treat losing the lock as a pause: a click takes it again, as now (:585).
- Start key: no F6, F8, F9 or F10 was found in the home code by a search; a Drive button is the better way in.
**themes/solar_carpark.js:105**: return `feet: () => ({ solids, standAt })` beside `...w`. A theme without `feet` has no walk. This keeps the other showrooms out of it.
**Tests** (in `app/test`, node only): `world-walker.test.js` (ported tests, tape), `hub-feet.test.js` (below), `world-walk.test.js` (keys and pose, a copy of world-noclip's first three).
- `hub-feet`: for 1 to 40 cars as the other hub tests do: a floor under every point of the lanes (`laneAt`); every `standAt` is free; the spiral walked up and down, both edges; the alley of part 1 left by itself; an hour's random walk from a fixed seed (864,000 ticks) that never leaves the bound, never enters a solid, and never stays within 0.5 m for 10 s while pushing in changing directions.
- Cross-check against the drawn hub: `world-solids.test.js` already gives the nearest real triangle to a point (SEEN its header). Stand 200 seeded points on the solids and ask that a drawn face is within 5 cm underfoot. This is the test that finds a wrong formula in part 1.

## 4. A path from the game's own tool
`dz-sim script` runs a text tape with no window; `--trace 1` prints every tick: position to 1 mm, speed, state (SEEN tools/dz-sim/main.cpp:1-23, :117-124, :211-247). The built program is newer than the last commit to its source (SEEN by date; not run).

Parameter file, `walk.params` (names SEEN params.h; what it turns off SEEN world.cpp:334, :367, :465, :266):
```
sprint_peak_speed = 7      # no long build
vault_min_speed   = 999    # no vault
mantle_max_height = 0      # no climb
wallrun_min_speed = 999    # no wall-run
safe_fall_height  = 999    # no stagger, no roll
```
Tape, `flat.tape` (station `sprint`: from (6, 2, 21) facing +Z, flat, clear to z 66; SEEN gym.cpp:74-85). About 33 m (SUM, rough):
```
0.5
1.0   forward
1.5   forward sprint
0.3   forward sprint jump
0.2   forward sprint
0.05  forward sprint jump     # pressed just before landing: the early press
0.8   forward sprint right
2.0   forward sprint crouch   # slide
0.5
1.0   forward crouch yaw=180
0.05  jump                    # a tap: the short jump
1.0
```
The command (Git Bash; NOT run; do not start it while timing runs hold the machine):
```
"$USERPROFILE/Desktop/dreamzone-3/build/bin/dz-sim.exe" script flat.tape --station sprint --params walk.params --trace 1 > flat.path.txt
```
- `--record` is refused together with `--station` (SEEN main.cpp:236-239); it is not needed, the trace is the path.
- More tapes, same command: `--station dead_end` (walk at a slant into a 2 m wall, corridor 2 m wide), `--station slide_120` (slide under a bar, stand up after), `--station stairs` (up twelve steps of 0.2). Build the same boxes from gym.cpp in the test.
- In the test, turn the game's yaw into a wish direction with the GAME's own formula (world.cpp:800-806). No mirror is needed there, because the walker takes directions.
- Hold to 2 cm on `flat`, `dead_end` and `slide_120`. On `stairs` hold the end place and the time, not each tick (part 5, guess 1).

## 5. Guesses, weakest first
1. **That a hand-written push-out matches the game's physics library to 2 cm at steps and corners.** The game moves its body with a library's own step-up and contact rules (SEEN physics.cpp:469-526). Open floor and jumps should match far closer than 2 cm, since that part is plain sums. Stairs and slanted walls may not. If they miss, loosen those tapes and say so; do not tune the numbers.
2. That on a slope the game keeps level speed and only follows the height. Not tested in the game either.
3. That the cost is far under 0.1 ms.
4. Look speed 0.002; and that the panel over the Drive screen can stay while walking (not looked at).

## Settled by the librarian, 14:29 (his to change)
- **Cars cannot be stood on.** A foot on somebody's paint looks like a fault.
- **No unseen wall at the roof's rim.** He may jump off: he lands on his feet outside, no stagger, no hurt, and walks back in. A wall nobody can see is the worse surprise. If the ground outside holds no feet yet, the fall puts him back beside his car.
- **The alley by the well wall** (0.77 m clear, the body needs 0.74): either it lets a body through without catching, or it is closed by something that can be seen. W3's random walk has to go in there on purpose.
