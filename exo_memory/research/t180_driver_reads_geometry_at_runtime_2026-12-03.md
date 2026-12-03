# A T-180 driver that reads the track's geometry at runtime: what a CSP car physics script can see, and a staged build (reader for the librarian, L, 2026-12-03)

Marks: **read:** = opened at the cited file:line. **inferred:** = reasoning or arithmetic, not checked in AC. No car code was opened or is quoted here. The SDK is `C:\Program Files (x86)\Steam\steamapps\common\assettocorsa\extension\internal\lua-sdk\` (below `SDK/`). The builder is `C:\Users\zackn\Downloads\t180-track-builder` at `origin/d691-speed-profile-a` (below `speedprofile.js`; the task named `src/export/limits.js`, but on that branch the file is `src/validate/limits.js`). Hand-backs are under `exo_memory/handback/`.

## Five-line answer
1. A car physics script can read the road ahead at runtime by two routes: the AI spline (progress to world position, nearest-point progress, side widths, lap length) and `physics.raycastTrack` against any physics surface, which needs no track permission. It also sees its own wheel contact points, normals, loads and g-forces at physics rate.
2. Track has an AI line: sample the spline once per metre at load, cast one ray per sample to get the road's up vector (the spline exposes no camber), and run the builder's ceiling/floor model and its two passes over the whole lap in memory. No file is needed.
3. Track has no AI line: the script walks the road surface ahead with rays, using the car's own contact normal as the first "down". It keeps a rolling window, and that window caps speed at sqrt(2·79·W). Braking from 600 km/h needs W ≥ 176 m and from 970 km/h W ≥ 460 m, before any margin.
4. The gaps: rays return no surface type, so road and wall look the same; the spline carries no camber, speed or radius; car scripts have no file I/O (`withoutIO`) and no mesh access; and `ac.connect` joins car scripts only to car scripts.
5. Build order: the line case first, checked against the exported CSV on his tracks A and B. Then the surface walk, checked on the same tracks with the line ignored. Then loops, inversion and jumps. Then raise the cap from 600 to 970 km/h.

---

## 1. What a car physics script can use (SDK/ac_car_cphys/lib.lua, compared with ac_apps)

**The AI spline**
- read: `ac.hasTrackSpline()`, `SDK/ac_car_cphys/lib.lua:2494-2495`.
- read: `ac.worldCoordinateToTrackProgress(v)` "Finds nearest point on track AI spline (fast_lane) … If there is no track spline, returns -1", `:2497-2500`.
- read: `ac.getTrackAISplineSides(progress)`, distance from the spline to the left and right boundaries, `:2502-2505`.
- read: `ac.trackProgressToWorldCoordinate(v, linear)` and `…To(v, r, linear)`, where `linear` defaults to false (so a smooth interpolation by default), `:2507-2515`.
- read: `ac.worldCoordinateToTrack` and `ac.trackCoordinateToWorld`, with X normalised across the track (−1 left edge, +1 right), Y height above the track, Z progress, `:2517-2531`.
- read: `sim.trackLengthM` "Track length in meters, as defined by AI spline", `:4275`.
- read: `ac.getTrackUpcomingTurn(carIndex)` gives the distance and angle (in degrees) of the next turn, or −1 if it fails, `:2909-2913`. inferred: it is a flat-plane turn read off the spline, so it is useless on banks and loops.
- read: `ac.onTrackPointCrossed`, which "won't be triggered … if car … recently jumped", `:3190-3198`.
- read (R2 C, `p-d690-r2-C_2026-12-02.md:91`): there is **no getter for the line's speed, gas, brake or radius** in any of the SDK's contexts. inferred, from the same list at `:86-91`: there is no camber getter either, although the file stores camber (field 8, `:76-78` of that hand-back).
- read: the car's own `splinePosition` (`:3933`, in the graphics-rate `ac.StateCar`).

**Raycasts**
- read: `physics.raycastTrack(pos, dir, length, point, normal)` returns the distance to a hit on "any physics surfaces", or −1. It can also fill in the contact point and normal. "smaller rays are faster to cast. Also, rays going straight down are slightly faster as well." `:9033-9043`.
- read: `physics.allowed()`: "If not, only `physics.raycastTrack()` is available", `:9029-9031`.
- read: in the car physics library, the `physics` namespace is "raycast only. For more functions, try a different type of script", `:9260-9263`.
- read: the namespace that is unrestricted when a track allows it (`[_SCRIPTING_PHYSICS]` in `surfaces.ini`) declares no functions in the car physics library, `:6803-6822`.
- R6 agrees: `p-d690-r6-lib_2026-12-02.md:189-193`.
- read: the ray returns **no surface type, grip or valid-track flag**. Its signature has only distance, point and normal (`:9043`).

**Surface under the wheels, not ahead**
- read: `ac.StateWheel` carries `surfaceGrip`, `surfaceValidTrack`, `surfaceType`, `surfaceExtendedType` and `surfacePitlane`, `:3824-3835`.
- read: `ac.getCarWheelSurface(i)` → `ac.StateCphysSurface` with `grip`, `isValidTrack` and `isPitlane`, `:8455-8458` and `:9140-9155`.

**Car state at physics rate**
- read: `ac.accessCarPhysics()` → `ac.StateCphysCar`. The doc says to avoid `ac.getCar()` for physics because it updates on the graphics thread, `:8441-8446`.
- read: the fields include `transform`, `side/up/look/position`, `gForces`, `localAngularVelocity`, `localVelocity`, `speedKmh`, and `gas`, `brake` and `steer` writable, `:9078-9126`.
- read: per wheel, `load`, `velocity`, `contactPoint` and `contactNormal`, `:9044-9073`.
- read: the graphics-rate `ac.getCar(0)` adds `acceleration`, `collisionDepth`, `isInPitlane` and `splinePosition`, `:3892-3959`. Its warning is at `:6428-6438`.
- inferred (R6 `:23-24` gives 333 Hz for custom AI): the script runs at the physics rate, 333 Hz. That leaves about 3 ms per step for everything AC does, so the per-step budget for this script is small.

**Limits**
- read: `SDK/rules.json:17` gives `"ac_car_cphys": … "withoutIO": true`, and P3 found the same (`p-d691-p3-B_2026-12-02.md:17`, `:70`).
- read: `io.load` and `web.get` are still declared in the library (`:3506`, `:6766`). inferred: the declarations come from shared files, and whether either works under `withoutIO` is unknown until a run (B says the same of `io.load` at `p-d691-p3-B_2026-12-02.md:80`).
- read: `io.save` is absent from the car physics library and present in apps (`SDK/ac_apps/lib.lua:3545`).
- read: `ac.readDataFile` reads the car's `data.acd`, `:2577-2579`.
- read: `ac.store` and `ac.load` give session-only shared Lua/Python storage ("not a long-term storage"), and the data string "can contain zeroes", `:3328-3342`.
- read: `ac.connect`: "car scripts can only connect to other car scripts, and track scripts can only connect to other track scripts", `:6044-6050`.
- read: the AI hooks a car physics script has are `ac.setAILookaheadBase`, `…GasBrake`, `ac.setAIBrakeHint`, `ac.setExtraAIGrip` and the mistakes, `:8910-8937`. There is no top-speed setter.

**Present for apps, absent here**
- read: `ac.findNodes` and `ac.findMeshes` (`SDK/ac_apps/lib.lua:9478`, `:9489`; also in track scripts, `SDK/ac_track_script/lib.lua:9319`, `:9330`).
- read: every `physics.setAI*` call, including `physics.setAISpline(carIndex, filename)`, which loads a different spline ("Experimental"), `SDK/ac_apps/lib.lua:14134-14277` and `:14244-14246`.
- read: `io.save`, `SDK/ac_apps/lib.lua:3545`.
- read: `raycastTrack` has the same signature in apps (`SDK/ac_apps/lib.lua:14119-14129`), so a car script gives up no ray ability.

## 2. The model the script must reproduce (builder, read, not changed)

- read: the station frame is T (along), L (left) and U (the road's up), with κ⃗ = dT/ds, κn = κ⃗·U, κl = κ⃗·L and the carried numbers Uy, Ly and Ty (`speedprofile.js:15-19`, `:76-78`).
- read: the car holds where N = κn·v² + d·v + g·Uy ≥ 0 and μN ≥ |F|, with F = κl·v² + g·Ly (`:17-19`, `:81-84`).
- read: the ceiling is the top of the highest band of speeds that hold, and the floor is the bottom of that same band. A loop's top with no downforce gives sqrt(g·r) (`:20-24`, `:87-108`).
- read: braking at a point is min(79, sqrt((μN)² − F²)) + g·Ty (`:28-30`, `:111-114`, `:178`).
- read: thrust is 1.2 × the lap sim's table, minus g·Ty, and is not tyre-limited (`:30-31`, `:186`).
- read: a closed lap runs each pass twice around (`:31-32`, `:175`, `:184`).
- read: in the air the speed does not change (`:32-33`, `:173`).
- read: at a jump lip the take-off window, from `validate/jumps.js checkJump`, replaces the lip's ceiling and floor (`:34-38`, `:121-146`, `:166-171`).
- read: gaps are known at export from the segment list (`segments … g.kind === 'gap'`, `:124-126`). A runtime script has no segment list.
- read: the car constants are μ 2.2, downforce 200 N per m/s on 850 kg, thrustK 1.2, brake 79 m/s² and top speed 970 km/h (`speedprofile.js:51-70`; `src/validate/limits.js:49`, `:75`, `:82`). These were fitted on one track and one driver, "a starting point, not a measurement of the car" (`speedprofile.js:50`).
- inferred: the whole model needs only positions (for T and κ⃗), U, and whether a road is underneath. A runtime script can get all three from §1. The jump window is the one part that needs the landing geometry as well.

## A. The three cases

**(a) The track has an AI line.**
- What the script reads:
  - read: `hasTrackSpline`, `trackLengthM`, and `trackProgressToWorldCoordinate` per metre (progress = s / trackLengthM).
  - read: the side widths from `getTrackAISplineSides`.
  - The road's up vector U cannot come from the spline (no camber getter, above). inferred: it comes from **one ray per sample**, cast from p + h·U_prev along −U_prev and seeded at the car's own `contactNormal` at the start line. Each sample's normal then aims the next ray, so the cast follows the road through banks and over a loop's top.
- Turning it into the model's inputs (inferred):
  - T_i = (p_{i+1} − p_{i−1}) / 2Δs
  - κ⃗_i = (p_{i+1} − 2p_i + p_{i−1}) / Δs²
  - U_i = the ray's normal
  - L_i = U_i × T_i, then κn, κl, Uy, Ly and Ty exactly as `speedprofile.js:76-78`
  - bank is not needed as an angle, because the model uses Ly and Uy directly
  - slope = asin(Ty); vertical curvature = κn
- Noise (inferred): second differences amplify position noise by about sqrt(6)/Δs². The default (non-linear) spline interpolation is smooth, so take positions from the spline and only U from rays. If a ray-walked trace is used instead, take Δs of 5 to 10 m.
- **A trap:**
  - read: `worldCoordinateToTrackProgress` finds the **nearest** spline point (`:2497`).
  - read: the builder allows stacked roads under 2 m apart (`src/validate/limits.js:57-60`).
  - inferred: on a loop, a crossover or a stacked pass, the nearest point can be the wrong pass. Track progress by a local search around the last progress, not a global nearest.
- Where the line runs:
  - read: the builder's own line climbs the outside wall in turns (`src/export/ailine.js:35`), so the profile is computed on that line.
  - read: community lines are Kunos-like: camber never past 0.53 rad and side widths p50 4.6 m (`p-d690-r2-C_2026-12-02.md:76`, `:99`). They carry no loops.
- Cost (inferred, to be measured in step 1): his track A is 25,764 rows, one per metre (`speedprofile.js:49`). That is about 26k spline calls, 26k rays and four passes of arithmetic over 26k points. LuaJIT does the arithmetic in milliseconds; the ray cost is unknown. Spread the work over the first seconds if it stalls a frame.

**(b) No AI line, but a road surface the rays can find.**
- What the script reads: rays and its own state only. `trackLengthM` is "as defined by AI spline" (`:4275`), so there is no lap length either (inferred).
- **The surface walk** (inferred):
  - Start at the wheels' mean contact point and normal (`:9072-9073`), with heading = the velocity projected on the road plane.
  - Each step: move Δs along T, cast down −U from h above, and take the hit as the next p with its normal as the next U.
  - Every k steps, cast a fan of rays across the road (±W along L). The edges are where the hits stop, or where the normal turns past a wall angle. The midpoint re-centres p, so the walk follows the road through a turn instead of running straight off its edge.
- Cost (inferred): a window is extended only by the distance driven. At 970 km/h and 333 Hz the car moves 0.81 m per step, so about one walk step (Δs 4 m) every 5 physics steps, plus a fan of about 9 rays every few steps. The cost tracks speed, not window length; filling the first window at the start costs once.
- Failure points (inferred):
  - the ray cannot tell road from wall, fence or scenery (no surface info, `:9043`);
  - forks and pit-lane splits;
  - an overpass hit before the road when h is too large;
  - a road that leaves the ray's reach at a jump. That last one is a signal, not only a failure (C below).
- Optional, inferred: keep the walked trace in memory (no I/O needed). After one lap, run the case (a) whole-lap passes on it. This is one automatic lap, not per-car training.

**(c) Neither: no line, and the rays ahead find no usable road.** (This covers the air, the far side of a crest at range, and roads the rays cannot tell from terrain.)
- read: the script still has `contactNormal`, `contactPoint` and `load` per wheel (`:9044-9073`), `gForces` (`:9085`), `collisionDepth` (`:3937`) and the wheel surface flags (`:3830`, `:9145`).
- inferred: with no preview, the safe speed is whatever stops within the distance the script can still see. That is about 0 at speed, so case (c) is a **fallback, not a mode**:
  - hold speed above the floor computed from the current contact (κn from the change of the contact normal over distance) while inverted;
  - cap speed elsewhere at sqrt(2·b·D), where D is the last distance the walk confirmed;
  - go back to (b) as soon as rays find road.
- inferred: in the air, nothing the script does changes the speed much (`speedprofile.js:32-33`), so case (c) in flight only aims the landing.

## B. Whole lap at load, or a rolling window

- **Case (a): the whole lap at load**, inferred.
  - The spline gives every position up front, `raycastTrack` takes any world point (`:9043`), and the two passes over about 26k points are cheap.
  - AC's collision mesh is presumably loaded whole (inferred, not checked), so rays far from the car should hit.
  - Run the passes twice around for a closed lap, as the builder does (`speedprofile.js:175`, `:184`).
- **Case (b): a rolling window**, because the road is not known until walked. Its far end needs a boundary speed:
  - The safe choice is v_end = 0, or v_end = the floor where the road is inverted, since stopping there is not safe.
  - With v_end = 0 a window of length W caps speed at v = sqrt(2·b·W).
- Arithmetic (inferred), b = 79 m/s² (`speedprofile.js:64-67`), d = v² / (2b):

| case | v (m/s) | v² | d = v²/158 |
|---|---|---|---|
| 600 km/h to 0 | 600/3.6 = 166.67 | 27,778 | **175.8 m** |
| 970 km/h to 0 | 970/3.6 = 269.44 | 72,600 | **459.5 m** |
| 970 to 600 km/h | | 72,600 − 27,778 = 44,822 | 283.7 m |
| 970 km/h to 0, straight down (b_eff = 79 − 9.81 = 69.19) | | 72,600 | 72,600/138.38 = **524.6 m** |
| 600 km/h to 0, straight down | | 27,778 | 27,778/138.38 = 200.7 m |

- Check: a window of W = 250 m caps speed at sqrt(2·79·250) = sqrt(39,500) = 198.7 m/s = 715 km/h, which clears the 600 cap. 460 m gives 269.6 m/s = 970.5 km/h.
- Margins (inferred):
  - Add v·0.1 s for the walk's staleness: 16.7 m at 600 and 26.9 m at 970.
  - Add a margin because b falls below 79 wherever the turn uses grip (`brakeAt`, `speedprofile.js:111-114`) or N is small (crests, inverted road).
- **Proposal:** W = 250 m for the 600 km/h stage, and 600 to 650 m for 970 km/h.

## C. Loops, banks past vertical, jumps

**Signals the script has** (inferred, from the model's terms):
- **Inverted or past vertical:** Uy < 0 from the ray normal, or the car's own `up` (`:9082`) with Uy < 0. Past vertical in the road's plane means Ly is large with Uy ≤ 0. The floor applies wherever the band of holding speeds has a lower edge (`speedprofile.js:87-108`).
- **A loop:** κn > 0 and large (the road curving toward the car), while U·ŷ sweeps through −1 over a run of samples.
- **A jump:**
  - The walk's down-ray misses (−1, `:9036`) ahead while the road behind was found. On a line track, the spline point has no road within h under it.
  - The lip is the last hit. The landing is found by casting along the predicted flight: short ray segments along the parabola from the lip at a candidate speed. The first hit and its normal give the landing.
  - Then the builder's `checkJump` logic gives the window (`speedprofile.js:121-146`). That code is MIT and the builder's own, so it can be re-implemented in the script.
- **Contact:** the per-wheel `load` (`:9054`) and the contact normals tell the script, after the fact, whether it is still on the road.

**What is missing** (inferred):
- **No surface identity in rays.** A loop's inner face, a wall and a fence all return a normal. The walk must use continuity (each normal close to the last one) to stay on the road.
- **No camber from the spline**, so even on line tracks U costs a ray per sample.
- **A jump's intent.** The builder knows which gaps are meant (segment kind 'gap', `speedprofile.js:124-126`). The script cannot tell a meant jump from a crest it should hold down over. inferred: treat any ray-miss as a jump, and any crest where N reaches 0 below the ceiling as a speed cap.
- **Drag in the air and the measured fall range** (`speedprofile.js:37-38`, `limits.js:37` jumpG 3.2 to 6.3 g) are constants the script must carry.
- **Grip ahead** is unknown; there is grip only under the wheels (`:3824`, `:9140-9145`).
- **The ray can be blocked** by the road's own other pass on a loop. Casting from a small h along −U limits this.

## D. Not available to a car physics script

| need | car physics script | where it exists |
|---|---|---|
| write a per-track cache to disk | no (`rules.json:17` `withoutIO`; no `io.save`) | apps `SDK/ac_apps/lib.lua:3545` |
| read a file beside the track (the CSV) | unknown (`io.load` declared `:3506`, but `withoutIO`; `p-d691-p3-B_2026-12-02.md:80`) | apps |
| read the road MESH (kn5 triangles, node names) | no `findMeshes`/`findNodes` | apps `:9478`, `:9489`; track scripts `SDK/ac_track_script/lib.lua:9319`, `:9330` |
| the spline's camber, speed, radius | no getter anywhere (`p-d690-r2-C_2026-12-02.md:91`) | only by parsing `fast_lane.ai` outside the game (layout at `p-d690-r2-C_2026-12-02.md:55-62`) |
| load a different spline | no | apps/track `physics.setAISpline` `SDK/ac_apps/lib.lua:14244-14246` |
| teleport or reset the car | no | track scripts and apps (`p-d690-r6-lib_2026-12-02.md:119-120`, `:207`) |
| hand data from an app to the car script | `ac.connect` is car↔car only (`:6044`) | inferred bridge: `ac.store`/`ac.load`, session-shared strings that "can contain zeroes" (`:3328-3342`), untested |
| survive a session | `ac.store` is "not a long-term storage" (`:3328`) | apps with `io.save` |

Three ways around these:
- **An app** can do the expensive or persistent half (inferred). Cache a ray-walked profile per track to disk with `io.save`, and on later sessions hand it to the car script through `ac.store`.
- **An external program** can parse `fast_lane.ai`, which gives camber and sides (`p-d690-r2-C_2026-12-02.md:64-78`), or a track's physics mesh offline, and run the builder's own `speedProfile` on it.
- **CSP's custom AI** (`p-d690-r6-lib_2026-12-02.md:125-160`) needs a `surfaces.ini` permission on each track.

All three are fallbacks. inferred: the car script by itself covers cases (a) and (b) without them.

## E. A staged build (four steps)

**Step 1. The line case, whole lap at load, capped at 600 km/h.**
- What it adds: the script samples the spline per metre, casts one ray per sample for U, and computes ceiling, floor and the two passes in memory.
- Test tracks: his tracks A and B. Both have an exported line and an exported `t180_profile.csv`, which is the reference (the plan's test set, `loop/plan_t180_ai_driver_2026-12-02.md:55-57`; his laps 144.828 s and 85.494 s, `:22`).
- Getting the numbers out: the script cannot write a file, so it publishes them via `ac.store` and the harness app (P2) saves them.
- The number that shows it worked:
  - the per-metre |runtime ceiling − CSV ceiling| at p50 and p95, with the p95 under 5 %;
  - the load-time cost in ms;
  - a driven lap completed on both tracks.
- What shows it is wrong:
  - the disagreement concentrates on banks, walls or inverted road (U from rays is wrong, or progress jumps between passes);
  - or the load cost stalls the session by more than a frame for every second of loading.

**Step 2. The surface walk with a rolling window (case b), still capped at 600 km/h.**
- What it adds: the ray walk with cross-fans, a window of W ≥ 250 m, and the boundary speed of 0 (or the floor).
- Test tracks: A and B again, with the spline ignored, compared to the same CSV. Then C2, a community track with no AI line (`plan:56`).
- The number that shows it worked:
  - on A and B, the share of metres where the walk's centre is within the road's edges (from `getTrackAISplineSides`) is at least 99 %, and its ceiling p95 is within 10 % of the CSV;
  - on C2, laps completed out of 5 with no stuck or tow.
- What shows it is wrong:
  - the walk leaves the road at turns, walls or crossings;
  - or speed collapses on straights because the window keeps ending at a false miss.

**Step 3. Loops, past vertical, jumps.**
- What it adds:
  - the floor enforced from the walk's Uy and κn;
  - ray-miss jump detection with landing rays along the flight arc;
  - the take-off window per `checkJump`, re-implemented in the script.
- Test tracks: a builder test track with a loop, an inverted stretch and one meant jump, exported with its CSV. Then C1, the community track with jumps and no line (`plan:56`). The steep oval covers past-vertical.
- The number that shows it worked:
  - speed at every inverted metre at or above the CSV floor;
  - landings on the road, 10 of 10 jumps;
  - zero falls in 5 laps.
- What shows it is wrong:
  - a fall at a loop's top while the logged speed was above the computed floor, which means the model or the U estimate is wrong, not the governor;
  - or rays hitting the loop's own other face and reporting road where there is air.

**Step 4. Raise the cap to 970 km/h, with W = 600 to 650 m, and add the skill dial.**
- Test tracks: the 16 tracks of his 53 clean laps (`plan:22`), plus C1 and C2.
- The number that shows it worked:
  - lap completion of at least 95 % across them;
  - per-track lap time within a stated band of his, against the yardstick P4 (`plan:50-51`);
  - load-time and per-step cost unchanged from steps 1 and 2.
- What shows it is wrong:
  - raising the cap lowers completion, because the window boundary or b at speed is over-trusted;
  - or the model's car proves faster than the real one, as P1c already warned: the profile car laps A in 101 s against his 145 s (`plan:100-104`). In that case grip and thrust must be re-fitted from AC runs before any pace claim.

## Not settled here
- inferred, open: the actual cost of `raycastTrack` per call and of `trackProgressToWorldCoordinate`. Step 1 measures both.
- Open: whether `io.load` or `web.get` work in a car physics script under `withoutIO`.
- inferred, open: whether `ac.store` can carry about 26k rows (around 0.5 MB) between an app and a car script.
- inferred, open: whether `trackCoordinateToWorld` at X = ±1 follows the road's bank or a flat sideways direction. If it follows the bank, it would give U on line tracks without rays.
