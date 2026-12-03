# A T-180 AI driver that reacts to other cars, AI and player: what a CSP car physics script can see, two behaviours, and a staged build (reader for the librarian, L, 2026-12-03)

Marks: **read:** = opened at the cited file:line or URL. **inferred:** = reasoning or arithmetic, not checked in AC. No car code was opened or is quoted here; the driver is described only from the task's own words. `SDK/` = `C:\Program Files (x86)\Steam\steamapps\common\assettocorsa\extension\internal\lua-sdk\`; unless another file is named, line numbers are in `SDK/ac_car_cphys/lib.lua` (9,263 lines). Hand-backs and research are under `exo_memory/`. Nothing was run in AC.

## Five-line answer
1. Yes, it is possible: the script can read every car's world position, velocity, orientation, box size, track progress, speed, pit and AI/player flags, and the road's side widths. All of that comes from `ac.getCar(i)`, which updates on the graphics thread, so it is one frame old: 1.7 m at 370 km/h and 4.5 m at 970 km/h at 60 fps.
2. First behaviour, "do not hit what is on my line": for each car ahead within the lookahead and overlapping my lane, cap my speed at sqrt(v_other² + 2·a·(d − gap)). Braking at 79 m/s² needs 67 m to stop from 370 km/h, 176 m from 600 and 460 m from 970.
3. **The owner's order of priority: staying on the road ranks above avoiding a contact.** The driver never leaves the road's edges, and never takes a move that could launch it, to dodge a car. Slowing and holding its line come before any swerve. "Go around" (move the script's own sideways target, `ac.trackCoordinateToWorld` X from −1 to 1, toward the side with more room by `ac.getTrackAISplineSides`) is a calm, early pass inside the edges. It is never an emergency swerve, and never on loops, jumps, inverted or past-vertical road, or narrow road.
4. **When its line is compromised and the only alternative is leaving the road, it takes the contact** (the owner's "carfu"). It holds its line, brakes in a straight line and keeps its own speed inside its target. It never steers toward a car off its line, never speeds up into one, and never chases. Every one of these rules can be checked in a recording (section C2).
5. Between AI cars and around the player, **only the car behind moves; a car being caught or passed holds its line and speed.** He closes from behind at roughly 100 to 250 km/h, so a predictable line matters more than an avoiding move. `ac.connect` lets the AI copies claim sides, so two passers never pick the same one. No contact cannot be promised when a car appears inside the braking distance: 67 m at 370 km/h, as in the 27.786 s crash.

---

## A. What the script can know about each other car

**Getting the cars**
- read: `ac.getCar(index)` returns `ac.StateCar?` (0-based). "Updates once per graphics frame. You can use it in physics scripts to access things such as tyre radius, but for anything live there please look for specialized physics-rate updating values." `:6430-6438`.
- read: `ac.iterateCars()` (all cars, 1-based in the loop) `:6456-6465`; `ac.iterateCars.ordered()` goes "from nearest to furthest" (to the camera, by `ac.getCar.ordered` `:6440-6444`), `:6467-6477`. inferred: "nearest" here means nearest to the camera, not to this car, so do not use it for this car's neighbours.
- read: `sim.carsCount`, "No less than 1" `:4222`.
- read: `ac.getCarIndexInFront` is "Broken, not sure why is it even here, kept for compatibility. @deprecated" `:3306-3311`. Do not use it.
- read: `ac.getCarBlindSpot(carIndex)` returns the distances to the nearest left and right cars within 20 m, "or `nil` if … blind spot detection is not available for this car" `:3410-3414`. inferred: useful only as a cross-check, since 20 m is 0.2 s at 370 km/h.

**Fields of `ac.StateCar` (class header at `:3837`)**
- read: `index` `:3852`; `aabbCenter`, `aabbSize` ("Size of AABB in meters (calculated from LOD D or collider mesh)") `:3850-3851`.
- read: `position` `:3891`, `velocity` (m/s) `:3892`, `look`, `up`, `side` `:3897-3899`, `transform` and `bodyTransform` `:3888-3889`, `worldToLocal` `:3890`, `localVelocity` `:3896`.
- read: `speedKmh`, `speedMs` `:3914-3915`.
- read: `splinePosition` (0 to 1) `:3933`; `sim.trackLengthM` "as defined by AI spline" `:4275`.
- read: `collisionDepth`, `collisionPosition` (in car space), `collidedWith` ("0 for track, non-zero for cars") `:3937-3939`.
- read: `isActive`, `isConnected`, `isRemote`, `isAIControlled` `:3951-3954`; `isUserControlled` `:3955`; `isInPitlane`, `isInPit`, `isRetired` `:3959-3961`; `hazardLights` `:3979`.
- read: `physicsAvailable`: "Cars in replays, or remote cars online do not have regular physics component running" `:4044`.

**Contact**
- read: `ac.onCarCollision(carIndex, callback)` "called once when collision starts (or when index of a car this car collided with has changed)" `:3439-3445`.
- read: `ac.areCarsColliding(car0, car1)` "Invokes ODE OPCODE computation, so don't use too much" `:3473-3477`.
- read: `ac.getCarColliders(carIndex, actualColliders)` returns a list of `{position, size}` boxes `:2636-2640`.
- inferred: these report contact after it has started. They serve the recorder and a "back off after contact" rule, not avoidance.

**The road**
- read: `ac.worldCoordinateToTrack(v)` gives X normalised across the track (−1 left edge, 0 middle, +1 right), Y height above the track in metres, Z progress `:2517-2523`; `ac.trackCoordinateToWorld(v)` is its inverse `:2525-2531`.
- read: `ac.getTrackAISplineSides(progress)` gives "distance from AI spline to left and right track boundaries" as vec2 (X left, Y right) `:2502-2505`.
- read: `ac.worldCoordinateToTrackProgress(v)` returns −1 when there is no spline `:2497-2500`; `ac.hasTrackSpline()` `:2493-2495`.

**Shifting a line sideways**
- read: **there is no `physics.setAISplineOffset` in the car physics library.** It is declared in `SDK/ac_apps/lib.lua:14227-14233` ("Offset from -1 (full left) to 1 (full right)… limited by track width"), and also in `ac_new_modes`, `ac_online_script` and `ac_tools`. The car physics `physics` namespace is "raycast only" `:9260-9263`.
- inferred: it moves the stock AI's line, and this driver owns its own gas, brake and steering, so it is not needed. The driver's own sideways target is a track coordinate X passed to `ac.trackCoordinateToWorld`.
- read (prior research): the AI Whisperer and DumbAI mods steer the stock AI through `setAISplineOffset`, `setAICaution`, the brake hint and the look-ahead each frame. "All of them modulate the stock AI; none replaces it." (`handback/p-d690-r6-lib_2026-12-02.md:251-254`).

**Freshness**
- read: "For any physics calculations avoid using structures provided by `ac.getCar()` and such: those update with graphics thread, so not often enough, plus if graphics thread would experience a freeze that data might get very out of date." `:8443-8446`.
- read: the script's `update(dt)` is "Called each physics frame… Usually would be around 0.003" `:9174`. That `ScriptData` block opens with a note about the joypad assist script at `:9171`, so the line is read here as applying to the car physics script too, with that caveat.
- read: `sim.frame`, the "Index of a current render frame" `:4209`; `sim.fps` `:4277`; `sim.physicsLate` (undocumented) `:4279`; `sim.dt` `:4225`.
- inferred: the script can detect a new graphics frame by watching `sim.frame` change. It can then extrapolate the other car's position by its velocity × (time since that frame). Its own car stays on `ac.accessCarPhysics()` at physics rate (`:8443-8446`; `research/t180_driver_reads_geometry_at_runtime_2026-12-03.md` §1).

**How stale is one frame at 60 fps** (inferred, arithmetic). One frame = 1/60 s = 0.0167 s.

| speed of the other car | m/s | metres moved in one frame |
|---|---|---|
| 370 km/h | 370 / 3.6 = 102.8 | 102.8 × 0.0167 = **1.71 m** |
| 600 km/h | 166.7 | 2.78 m |
| 970 km/h | 269.4 | 269.4 × 0.0167 = **4.49 m** |

- Measured tonight, given by the coordinator: on the 1,491 m bowl his clean lap was 15.181 s (232 to 507 km/h) and the AI's was 22.848 s (137 to 370 km/h). So he closes on a background car at about 100 to 250 km/h, mostly from behind. inferred: at those closing speeds one stale frame is 27.8 × 0.0167 = 0.46 m to 69.4 × 0.0167 = 1.16 m of gap error.
- At 30 fps these double (3.4 m and 9.0 m). A graphics freeze makes them unbounded (`:8443-8446`).
- What matters for a gap is the closing speed, not the absolute speed. Behind a car at the same speed, one stale frame is near 0 m of gap error. Against a stopped car at 970 km/h it is 4.49 m.
- Within one graphics frame the script itself runs about 0.0167 / 0.003 ≈ 5.6 physics steps. Over those, its own car moves 0.31 m per step at 370 km/h and 0.81 m per step at 970 km/h.
- Rule (inferred): add one frame of the other car's motion, plus one frame of closing, to every gap margin. Recompute the list of neighbours once per new `sim.frame`, not every physics step, which also keeps the cost down.

## B. First behaviour: "do not hit what is on my line"

**Which cars count** (inferred; the shape follows the TORCS tutorial, read: https://godidier.github.io/drafts/torcs-ai-tuto-06.html, which classifies opponents within `-BACK_COLLDIST < distance < FRONT_COLLDIST`, 50 m and 200 m there, and flags a likely collision when the sideways gap is under `WIDTH_MARGIN = 1.0` m):
1. **Along the track.** d = ((s_other − s_me) wrapped into (−L/2, L/2]) × L, where s = `splinePosition` (or `worldCoordinateToTrack(position).z`) and L = `sim.trackLengthM`. Count the car if 0 < d < D_look. A car at d ≤ 0 is behind, and **behind never changes anything** (see E).
2. **Height.** Skip cars whose track Y (height above the road) is more than a few metres: in the air, or on another pass of the road. Re-include them when they come down (inferred; Y from `:2517-2523`).
3. **Across the track.** Convert each car's normalised X to metres with `getTrackAISplineSides` at its progress: y = X × (left width if X < 0, else right width). The car is "in my lane" if |y_other − y_me_target| < (w_me + w_other)/2 + 1.0 m.
   - w is `aabbSize.x` (`:3851`; inferred that x is the width axis in model space).
   - y_me_target is my **target** sideways position at the point where I would reach the other car, not my current one.
4. **Inactive cars.** Skip cars with `isActive == false`, or `isInPit`, or in the pit lane with no road overlap (`:3951`, `:3959-3960`).

**Lookahead** (inferred): D_look ≥ my braking distance to the other car's speed + reaction + gap. At 970 km/h against a stopped car that is about 460 + 27 + 20 ≈ 510 m, which is a third of the 1,491 m bowl. Use D_look = max(150 m, that sum).

**The speed cap** (inferred, the same v²/2a pattern as the profile's braking pass; AssettoServer's traffic AI also uses v²/2a looked ahead over twice the braking distance + 20 m, read in `handback/p-d690-r6-lib_2026-12-02.md:243-244`):
- v_cap = sqrt( v_other_along² + 2 · a_plan · max(0, d − gap − v_me · t_r) )
- the target speed becomes min(profile × skill, v_cap)
- a_plan = 0.6 × 79 ≈ 47 m/s² for ordinary following, leaving margin for a stale frame and a bank
- gap = 2 car lengths + 10 m; t_r = 0.1 s, which covers about 6 frames of staleness at 60 fps
- if v_cap needs more than a_plan, switch to full braking at 79 m/s² and flag an emergency (used by C)

**Distances** (inferred: v²/(2a); 1 km/h = 1/3.6 m/s)

| my speed | v (m/s) | stop at 79 m/s² | stop at 47 m/s² (plan) | reaction 0.1 s |
|---|---|---|---|---|
| 370 km/h | 102.8 | 10,563 / 158 = **66.9 m** | 111 m | 10.3 m |
| 600 km/h | 166.7 | 27,778 / 158 = **175.8 m** | 293 m | 16.7 m |
| 970 km/h | 269.4 | 72,599 / 158 = **459.5 m** | 766 m | 26.9 m |

**Closing speed and the distance needed to match speed** (full braking at 79 m/s²; to that add gap + reaction):

| my speed | vs stopped car: closing / metres to match | vs car at half speed: closing / metres to match ((v/2)²/2a) |
|---|---|---|
| 370 km/h | 102.8 m/s / 66.9 m | 51.4 m/s / 16.7 m |
| 600 km/h | 166.7 m/s / 175.8 m | 83.3 m/s / 44.0 m |
| 970 km/h | 269.4 m/s / 459.5 m | 134.7 m/s / 114.9 m |

**A stopped car inside the braking distance**, in the owner's order (staying on the road ranks above avoiding contact):
- If d − gap ≥ stopping distance, brake to its speed with the cap. Done.
- If not, brake fully at once and **hold the line.** Braking sheds the most energy and keeps the car on the road.
- Move sideways only if the whole move stays inside the road's edges less the wall margin, needs no more than the planned lateral acceleration, and is not in a no-go zone (C).
- Otherwise keep braking in a straight line and take the contact (C2). Never swerve toward an edge, a wall or a lip at speed.
- "Stopped" means speed < about 15 km/h, or its velocity along the track tangent is ≤ 0 (facing backwards, or reversing).
- **A reset car appears without warning.** Treat any car whose position jumped by more than v·dt + 10 m between graphics frames as a new obstacle, and re-run the check at once.
- inferred, for tonight's crash: had the player's reset landed within about 67 m ahead at 370 km/h, braking alone could not have avoided it. Moving sideways by about 4 m in the remaining 0.65 s (67 / 102.8) needs a sideways acceleration of 2·4 / 0.65² ≈ 19 m/s² (about 1.9 g) on top of the bank's load, so even steering may not save it. The recorder's distance at the reset moment (not read here) settles which case it was.

## C. Second behaviour: "go around"

**Rank: the road first.** By the owner's rule ("in t-180s, sometimes it is better to stay on the track then fly off to avoid traffic", given by the coordinator), "go around" is a planned pass that starts early. It is not a dodge.
- The sideways target is always clamped inside the road: |y_t| ≤ side width − w_me/2 − 1.5 m.
- If the pass cannot be made inside that clamp at the planned rate, the car follows with the speed cap (B) instead.

**Choose the side** (inferred; the TORCS tutorial picks the side away from the opponent's own offset and bounds it by the segment width less a margin, `w = seg->width / WIDTH_DIV − BORDER_OVERTAKE_MARGIN` with 3.0 and 0.5 m, read at the URL above):
- At the other car's progress, with sides (L_w, R_w) from `getTrackAISplineSides`:
  - room_left = (y_other − w_other/2) − (−L_w)
  - room_right = R_w − (y_other + w_other/2)
- A side is usable if room ≥ w_me + 2 × 1.0 m + a wall margin of 1.5 m. Use the box width plus one frame of the other car's sideways motion.
- Pick the usable side with more room. On a tie, pick the side away from the other car's sideways velocity (`velocity` · track-right).
- **Commit:** hold the chosen side until the pass is done (hysteresis). Change sides only if that side becomes unusable, and then by slowing down, not by crossing over.

**Move the target smoothly** (inferred):
- The sideways target y_t moves toward the side's centre at no more than a set lateral rate (about 3 to 5 m/s) and a set lateral acceleration.
- Start the move early enough to be across by the time d = gap.
  - At a closing speed of 100 m/s and 4 m to move at 4 m/s, the move takes 1 s, so it starts at d ≥ 100 m + gap.
- The TORCS tutorial moves its offset by a fixed 0.1 m per time step and returns it toward zero the same way (read at the URL above). A rate in m/s is used here because this script's step is about 0.003 s (`:9174`).
- Aim the steering at `trackCoordinateToWorld(vec3(X_t, 0, s_ahead))`, with X_t = y_t / side width.
- inferred: the profile was computed on the centreline (`loop/plan_t180_ai_driver_2026-12-02.md`, "Read 15:5x"), so off the line its speed is not exact. On a bowl (the coordinator wrote "banked"; the road's cross-section was not checked), moving down the bank tightens the radius. Use v_target × 0.95 while |y_t| > 1 m until a run measures the real effect.
- **Return:** come back to the line only once the passed car is behind by more than gap + one car length, at the same rate.

**When not to try** (inferred; signals from `research/t180_driver_reads_geometry_at_runtime_2026-12-03.md` §C):
- Total width L_w + R_w < w_me + w_other + 4 m.
- On or within the braking distance of: a loop; inverted or past-vertical road (own `up.y` < 0, or the ray normal's y < 0); a stretch where the profile has a **floor** (a holding speed); a jump lip or landing zone; a ray-miss ahead.
  - In a loop the car can neither slow below the floor nor safely change its height on the wall.
  - In the air it has no control.
- So the decision belongs **before the entry**. If a car is stopped or slow inside a loop or a landing zone ahead, slow down and wait before the entry. Never enter behind it at less than the floor.
- When the other car is the player and is moving sideways faster than about 2 m/s (stunting), do not pass. Follow with the cap until his sideways motion settles.

## C2. When contact is the better choice

The owner's words, given by the coordinator: "carfu is a term in the community, the AI could decide to act in such a way if its line is comprimised. Not like death match AI but just like, it looks out for itself like a real driver, not needlessly ramming, but can if it needs to". Everything below is inferred; the thresholds are proposals for the first run to set.

**When contact is accepted.** All three of these must hold:
1. **Its line is compromised.** A car is in its lane (B's lane test) and closer than the stopping distance to that car's speed (d − gap < (v_me² − v_other²)/(2 · 79)).
2. **There is no room on the road.** C's clamp leaves no usable side, or the move is in a no-go zone (loop, floor stretch, jump, inverted road).
3. **The only other choice is leaving the road or losing the car.** That means a swerve past the clamp, a launch, or braking below the floor inside a loop.

**What it does.**
- Holds its line: the sideways target y_t does not change.
- Brakes in a straight line, as hard as the road allows (full 79 m/s² where there is no floor; down to the floor and no lower where there is one).
- Keeps its own speed inside its target: never above min(profile × skill, v_cap).
- After the contact it returns to its line at C's normal rate, then resumes the profile. The stuck check and tow stay as they are.

**What it must never do, each with the check in a recording** (recorder samples every 0.1 s, `loop/plan_t180_ai_driver_2026-12-02.md` P2; contact events from `ac.onCarCollision`, `:3439-3445`):
- **Never steer toward a car that is not on its line.** Check: across the whole run, the count is 0 of samples where y_t moved toward a car within 50 m whose lane test was false.
- **Never speed up to hit.** Check: in the 2 s before every car contact, the AI's throttle is 0 or its speed is falling. Its speed never exceeds min(profile × skill, v_cap) by more than 2 % in that window.
- **Never chase.** Check: no AI ever has `targetIdx` set to a car it has already contacted within the last 5 s, and its y_t never follows that car's y.
- **Never leave the road to avoid a car.** Check: `wheelsOutside` (`:3924`) is 0 at every sample within 3 s of a car being in its lane. Ray-missed (airborne) samples appear only at the track's own jumps.
- **Contact only when the three conditions hold.** Check: every car contact event is preceded within 1 s by a logged "compromised, no room" flag. A contact with no flag is a perception or braking fault, not carfu.

## D. AI to AI

**What `ac.connect` gives** (read: "car scripts can only connect to other car scripts", both sides must pass "exactly the same layouts", use `ac.StructItem.key(...)` `:6040-6050`; for physics/graphics exchange "you might have to append `car.index`" `:6082-6085`; types include `float`, `int8`, `uint8`, `boolean`, `vec3` and `array(elementType, size)` `:6101-6178`):
- inferred layout: one struct keyed `t180ai.v1`, with arrays sized to the maximum car count.
- Each AI writes only its own slot:
  - `mode` (follow / passing-left / passing-right / emergency)
  - `targetIdx` (the car it is passing)
  - `yTarget` (sideways target in metres)
  - `frame` (its own `sim.frame` at write)
- Readers ignore a slot whose `frame` is more than a few frames old.
- inferred: whether the cars' physics scripts run on one thread in sequence or on several at once is not stated, so one writer per slot is the safe choice.

**The simplest rule that stops two choosing the same side** (inferred):
1. **Only the car behind moves.** A car never changes its line for a car behind it (E), so two cars never swerve for each other. This needs no sharing.
2. **Claims are first come, first served.** Before committing to a side for a target, a car checks the slots: if another car has already claimed that side for the same target (or for a car within 50 m of it), it takes the other side if that side is usable, or else follows with the speed cap. Ties on the same frame go to the lower `index` (`:3852`).
3. When the player is the target, an AI never claims the side his sideways velocity points toward.

## E. Predictability for the player

The rule (inferred; the TORCS tutorial computes "behind and faster" but leaves it unused, read at the URL above, so this is a choice, not a borrowed rule):
- **A car behind changes nothing.** For a car behind, or alongside with overlap, the AI holds its line and its profile speed.
  - No moving over, no braking, no speeding up to block.
  - This is what lets him pass on either side at any time.
- **When it moves, it moves for a car ahead only, early, slowly and once:** rate-limited, committed to one side, and back to the line only when clear.
- **No sudden braking except the emergency case in B,** and even then in a straight line.
- **Sideways-overlap freeze:** while any car overlaps its length, y_t does not change at all.
- **He comes from behind most of the time,** closing at about 100 to 250 km/h (the coordinator's figures above). At those speeds he needs a fixed line to aim past more than he needs an AI that tries to help. So the AI never moves aside "to let him by". If he hits it from behind, it holds its line and does not counter-steer toward him; it recovers to its line at C's rate.
- **Staying on the road and predictability point the same way:** a car that holds its line and brakes straight is both the safest for itself and the easiest for him to read.
- inferred: a check for the recorder. "Change in y_t while a car is behind or alongside" should be exactly 0 m across a whole run.

## F. A staged build (four steps, each on a simple closed test track, such as the flat bowl from tonight or a flat oval from the ladder, `handback/p-l286-ladder-A_2026-12-03.md`)

1. **Perception only: log, change nothing.**
   - Adds: per graphics frame, for each other car, d along the track, y across, closing speed, the in-lane flag, the stale-frame count; written to the harness recorder.
   - Test: the player's car is parked on the line at a known spot, and then 3 m off the line; the AI laps at skill 0.61.
   - Shows it worked: logged d against d from world positions is within 2 m at 370 km/h. The in-lane flag is true at the line spot and false 3 m off it. d wraps correctly over the start line.
   - Wrong if: d jumps by ±L/2 near the start line, y flips sign, or the flag is true for the off-line car.
2. **Hold the line and stay on the road (B and C2).** This comes before "go around", by the owner's rule.
   - Adds: the speed cap, the straight-line emergency brake, the clamp of the sideways target inside the edges, and the C2 flag and its rules.
   - Tests: (a) player parked on the line on a straight; (b) the player drives on the line at about half the AI's speed; (c) the player parked off the line.
   - Shows it worked: (a) 0 contact events (`onCarCollision`, `:3439-3445`) and a stopping gap ≥ the set gap; (b) the gap holds within ±20 % for a lap; (c) the AI's lap time is within 1 % of an empty-track lap.
   - Test (d): the player resets onto the line closer than the stopping distance (under 67 m at 370 km/h). Here contact is expected: `wheelsOutside` = 0 throughout, the AI's sideways target does not change, its throttle is 0 before the hit, and the "compromised, no room" flag precedes the contact.
   - Wrong if: any contact in (a); in (c), braking for a car not in its lane (a false positive); any speed change caused by a car behind; or in (d) the AI leaves the road, swerves, or has throttle on into the hit.
3. **Go around (C).**
   - Adds: side choice, a smooth sideways target, the no-go zones.
   - Tests: player parked on the line on a wide section; then parked just after a loop entry or in a landing zone (if the track has one; otherwise a narrow section).
   - Shows it worked: on the wide section 0 contacts, sideways clearance ≥ 1.0 m, `wheelsOutside` = 0 (`:3924`), and the lap time lost is under 1 s. At the no-go spot the AI does **not** attempt a pass and stops or holds behind before the entry.
   - Wrong if: it crosses to the far side mid-pass, leaves the road, or tries to pass inside a no-go zone.
4. **AI to AI and the player passing (D, E).**
   - Adds: the `ac.connect` claims and the hold-line rule.
   - Tests: three AI cars at skills 0.5, 0.61 and 0.75 for 10 laps; then the player overtakes them repeatedly on both sides; then tonight's case replayed, the player resetting onto the line ahead at more than 67 m (at 370 km/h).
   - Shows it worked: 0 AI-to-AI contacts in 10 laps; the sideways-target change while a car is behind is exactly 0 m; 0 contacts in the reset case.
   - Wrong if: two AI cars claim the same side and touch, any AI moves for a car behind, or the reset case at more than the braking distance still ends in contact.

## G. What is not possible or not safe to promise
- **Contact will happen by design.** With the road ranked above avoidance, some contacts are the chosen outcome (C2). Whether a given contact then launches either car is up to the physics, and the script cannot promise it does not. inferred: at a 100 to 250 km/h closing speed, a hit from behind on a banked wall can still throw a car.
- **"Looks out for itself" is only as good as the C2 flag.** If the lane test or the stale frame (A) misjudges, a contact can happen without the three conditions holding. The recording check (a contact with no flag) exposes that; it cannot prevent it.
- **No contact is not possible when a car appears inside the braking distance** (67 m at 370 km/h, 176 m at 600, 460 m at 970), as with a reset, a landing or a spin. Braking cannot remove that much speed in that distance, and swerving may not have the room (inferred, B).
- **Inside loops, past-vertical road and jumps the AI cannot slow to a stopped or slow car's speed**, because it must hold the floor or is in the air. It can only wait before the entry, which needs the obstacle to be seen before the entry (inferred).
- **The other cars' data is a graphics frame late and can be much later in a freeze** (read `:8443-8446`). At low frame rates the margins must grow, and nothing guarantees a frame rate.
- **His intent cannot be predicted.** A stunting player can turn into the AI's chosen side after it has committed. The rule in E makes the AI predictable to him; it does not make him predictable to the AI.
- **The spline's progress and X can mislead where the road passes over itself** (loops, crossovers): `worldCoordinateToTrackProgress` is a nearest-point lookup (`:2497-2500`) and may snap a car to the wrong pass. The height check in B reduces this; it does not remove it (inferred).
- **Shape:** the box is from LOD D or the collider (`:3851`), not the true outline. Side-by-side contact on a banked wall at these speeds is not ruled out by a 1 m margin (inferred).
- **Online remote cars** have no physics component (`:4044`); position and velocity still exist, but their freshness online is not read here.
- **`setAISplineOffset` and the other stock-AI levers are not available** in this script type (read: absent from `ac_car_cphys/lib.lua`, present in `ac_apps/lib.lua:14227-14233`). They are also not needed, because the driver owns the controls.
- **Cost:** `areCarsColliding` is expensive ("don't use too much", `:3473`). The neighbour pass is cheap only if it runs once per graphics frame over at most a few dozen cars (inferred, not measured).
- **Every number in F is a proposed threshold**, not a measured one. The first AC run sets them, and the runs wait for him.

## Sources opened
- `SDK/ac_car_cphys/lib.lua` at the lines cited; `SDK/ac_apps/lib.lua:14222-14233` (to confirm where `setAISplineOffset` lives).
- `exo_memory/handback/p-d690-r6-lib_2026-12-02.md:225-255`; `exo_memory/research/t180_driver_reads_geometry_at_runtime_2026-12-03.md` §1, §C, §D; `exo_memory/loop/plan_t180_ai_driver_2026-12-02.md` (whole).
- Web, opened: https://godidier.github.io/drafts/torcs-ai-tuto-06.html (TORCS robot tutorial, collision avoidance and overtaking). One search was used; a second page (a wiki on TORCS robot driving) failed to load and is not cited.
