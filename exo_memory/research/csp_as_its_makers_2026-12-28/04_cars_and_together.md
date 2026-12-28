# CSP as its makers know it, part 4: cars, opponents, replays, playing together (2026-12-28)

Read only; the game was not started, so nothing here was tried in it. **READ** = opened at the place given. **OWN** = my reasoning, not tested.
Installed: CSP 0.3.1, build 4302 (READ, changelog page 0-3-1 below). Paths starting `sdk/` are under `<assettocorsa>/extension/internal/lua-sdk/`,
`shared/` under `extension/internal/lua-shared/`, `modes/` under `extension/lua/new-modes/`. `log/X` = https://c1xtz.github.io/csp-logs/X (a community copy of the
changelogs). `docs/X` = https://docs.acstuff.club/X. `aisteer-C` = `exo_memory/handback/p-d706-aisteer-C_2026-12-07.md`.

## What this lets us do that we did not know

1. **Our "no" on steering the real car as an opponent was measured on the old patch, 0.2.11.** 0.3.x adds two handles that were never tried (section 2). Not proven open.
2. **An opponent does not have to be simulated by Assetto at all.** A new mode can load extra cars and place them itself every frame (`ALT_ONLINE_CARS`). The patch
   ships that for two-player driving, and its author names "some weird drifting AI that doesn't have to obey rules of physics" as a use (READ `modes/p2p-1v1/mode.lua:59`).
3. **Two people can race with no server**: a shipped mode, P2P 1v1, does it peer to peer (READ `modes/p2p-1v1/manifest.ini`). Its relay is locked to that script; Steam's is free to use (READ `mode.lua:3-5`).
4. **A stored run can be a solid car on the track**, from any list of positions: the author's own example (READ github acc-lua-examples `new_modes/altonline_ghost/script.lua`).
5. **All players already share a seed and a clock**: `sim.randomSeed` "Synced between clients online", `sim.currentServerTime` "synced on all clients" (READ `sdk/ac_apps/lib.lua:5444, 5449`).
   So an event for everyone at one moment needs no messages (OWN).
6. **Other cars can be read at physics rate, not one frame late**: a physics worker's `physics.getBodyTransform(carIndex)`, 333 times a second (READ `sdk/ac_background_pw/lib.lua:9651-9656`, `sdk/ac_apps/lib.lua:15009-15026`).
7. **A rewind button exists as two calls**: `ac.saveCarStateAsync` and `ac.loadCarState` (section 1). Offline only by the docs.

## 1. What scripts may do to cars

**Who may call the physics list.** The same 114 functions are declared for apps, tools, track scripts and online scripts, 115 for a new mode (READ, counted). Being declared is not being allowed:
- The track must allow it: `surfaces.ini` `[_SCRIPTING_PHYSICS]` with `ALLOW_TRACK_SCRIPTS=1`, `ALLOW_NEW_MODE_SCRIPTS=1`, `ALLOW_TOOLS=1`, `ALLOW_DISPLAY_SCRIPTS=1`, plus extended physics `WAV_PITCH=extended-0` (READ `sdk/ac_apps/lib.lua:8055-8072`).
  The installed library also holds `ALLOW_APPS` and `ALLOW_CPHYS_SCRIPT` (READ, strings of `dwrite.dll`); neither is in that SDK note.
- Or a new mode says `ALLOW_PHYSICS_ALTERATIONS=1`: "allows teleports and physics API to Lua apps, for modes without competitive aspect" (READ `modes/splitscreen/manifest.ini`). Then **any track** works (OWN).
- Ask with `physics.allowed()`; if false, only `physics.raycastTrack` works (READ `sdk/ac_apps/lib.lua:15105-15107`).
- A few work in a new mode without permission: tyres out, penalties, wrong way, assists (READ `:15041-15061`).
- Most calls spoil the lap time; the docs say which. 0.3.0 has an option to switch that off (READ log/0-3-0).
- A car's own physics script does not get this list: it has raycasts and its own-car calls only (READ `sdk/ac_car_cphys/lib.lua:9385-10101`).

| Want | Call (READ `sdk/ac_apps/lib.lua`) |
|---|---|
| Place, aim, throw | `setCarPosition` (car settles on the surface), `setCarVelocity`, `teleportCarTo` (:14748-14759) |
| Push | `addForce`, `addWheelTorque`, `setWheelAngularVelocity` (:14961-14973). Continuous force: use a physics worker (:15009-15026) |
| Freeze or hold | `setCarNoInput` (parked), `lockUserControlsFor`, `lockUserGearboxFor`, `setGentleStop`, `forceUserBrakesFor` (:14779-14803, 15067) |
| Grip and weight | `setGripDecrease` 0 to 1 (only reduces), `setExtraAIGrip` (opponents), `setCarBallast`, `setCarRestrictor`, `setAirDensityMultiplier` (:14819-14901) |
| Engine, fuel, damage | `setEngineRPM`, `setEngineStallEnabled`, `setCarEngineLife`, `setCarFuel`, `setCarBodyDamage`, `setSuspensionDamage`, `resetCarState` |
| Contacts | `disableCarCollisions(car, off, applyToRemote)`: without the third argument it skips online cars (:14924) |
| Take over his car | `setCarAutopilot`, `overrideUserSteering(value, share)`, `offsetUserSteering`, `forceUserThrottleFor` (:14808, 15067-15098) |
| Other | `RigidBody`, `addTrackSurface`: loose objects and a new drivable surface, live (:11442-11451) |

**Rewind.** `ac.saveCarStateAsync(callback, car)` keeps speeds, momentum, engine, gearbox and damage; a save "can't be applied to a different car". `ac.loadCarState(data, next, blend, …, car)`
blends between two saves, so it can run smoothly backwards (blending READ, use OWN). "Available in few basic modes in offline only (such as practice with a single car), invalidates lap" (READ `:15475-15496`).
- 0.3.0 saves controllers, extra COSMIC bodies and custom setup items as well, and says loading "should be available to online scripts" (READ log/0-3-0). The two sentences disagree; the call returns `false` when refused.
- `shared/sim/cars.lua` can move, turn or speed up a saved state before loading it (READ).

**Online or alone.** An online script (sent by the server) may use the physics list, and its workers too since 0.3.0 (READ log/0-3-0 "Physics"). Our own app on someone else's server gets it only if the track grants it (OWN).
Remote cars have no running physics here ("do not have regular physics component running", READ `sdk/ac_car_cphys/lib.lua:4793`), so only your own car can really be pushed (OWN).

## 2. Computer opponents

**Every handle** (READ `sdk/ac_apps/lib.lua:15103-15286`), all by car number, changeable while driving:
- Line: `setAISplineOffset` (-1 to 1), `setAISplineAbsoluteOffset` (metres), `setAISpline(car, file, hintsFile)` (a different line per car; loads in the background), `setAISteerMultiplier`.
- Nature: `setAILevel` 0 to 2, `setAIAggression` 0 to 1, `setAICaution` 0 to 16 (gap to the car ahead, default 1).
- Pace: `setAITopSpeed`, `setAIThrottleLimit`, `setAILookaheadBase`, `setAILookaheadGasBrake`, `setAIBrakeHint`, `setAIAeroHint`, `setAITyresHint`, `setExtraAIGrip`, `setAIShiftingThresholds`.
- Mistakes on purpose: `setAIBrakeMistake(car, seconds)`, `setAITractionMistake(car, seconds, severity)`.
- Stop, start, place: `setAIStopCounter`, `setAINoInput`, `setAITimeToStart`, `setAICarPosition` (no direction given = lined up with the racing line), `preventAIFromRetiring`, pit and fuel calls.
- Own driving: `physics.overrideSteering(car, value)`, or `ac.overrideCarControls(car)` with steer, gas, brake, clutch, handbrake and gear ("only controls for AIs and user cars", READ `:15781-15784`, `:18246-18279`).
- **`physics.estimateAIControls(car, {straightening, level, aggression, ignoreOthers, noMistakes})`**: from a physics worker, asks what the game's AI would do with any local car, the player's included, and returns steer, gas and brake (READ `sdk/ac_background_pw/lib.lua:9694-9699`). A second opinion for our driver, traffic sense included (OWN).
- **A starting grid by script:** `ac.overrideSession{order = {…}, spawn = 'START', startTime = …}` in a new mode; "Experimental" (READ `sdk/ac_new_modes/lib.lua:12805-12816`).
- **Correction:** `importRacingLineAsync` is NOT a racing line for opponents. It moves the rain module's dry-line state between players (READ `:15027-15040`).
- **Custom AI** (an outside program drives any local car, 333 Hz): off by default in the install (READ `extension/config/new_behaviour.ini:119-121`); the track needs `[_EXTRA_PERMISSIONS] ALLOW_CUSTOM_AI_MANIPULATION=1`;
  gives gas, brake, clutch and **one** steer value; not for remote cars (READ docs/lua/custom-ai/).

### Can a script steer the real car as an opponent, when it steers by custom joints on all four wheels?

**Nothing I read shows that it can, and nothing I read settles 0.3.x. Our test does not cover the installed patch: it ran on 0.2.11 build 3465** (READ aisteer-C §2, §11).

Where it stops (READ aisteer-C §7, §8, §11): the script runs on the opponent and its eight servo numbers are right. The joint lengths are set through setup items (`DJn_LENGTH_OFFSET_xx`), and the log lists these as "Missing" for the second car.
The refused command (`suspensionJointReseatDistance`, 74,264 times) acts on Assetto's own links, not on COSMIC joints, so it probably could not have worked on any car (aisteer-C's inference; car 0 was never sent the command).

| Door | What I found | Verdict |
|---|---|---|
| `ac.addElectricTorque` | Turns wheels about the axle, like a motor (READ name and arguments `sdk/ac_car_cphys/lib.lua:9733-9737`) | Not steering (OWN) |
| `setUserControlledCar` + `overrideCarControls` | Changes which car the user drives (READ `sdk/ac_new_modes/lib.lua:12777-12780`). Fills the same inputs, which already reached the script; does not create the missing items | Unlikely (OWN) |
| Split screen | The second player sits in an opponent's slot (READ `modes/splitscreen/`, `AI_LIMIT=1`) | Same block likely; a cheap look, no code (OWN) |
| `ac.configureSetupItems` (0.3.0) | Only hides or disables items (READ `sdk/ac_car_cphys/lib.lua:9861-9865`) | Closed; aisteer-C hoped for this one |
| Saved state (0.3.0) | Now carries controllers and custom setup items; takes a car number (READ log/0-3-0, `sdk/ac_apps/lib.lua:15475-15496`) | Long shot; a save is tied to its own car (OWN) |
| **`ac.addCosmicTorque` / `addCosmicForce` (0.3.0)** | Turn or push a named COSMIC body, from the car's own script; no setup item in the path (READ `sdk/ac_car_cphys/lib.lua:9427-9443`) | **Best door in the installed patch.** Below |
| **`ac.setSuspensionPointOffset` (0.3.2-preview67)** | Replaces the refused calls, "doing the job correctly and not messing things up" (READ log/0-3-2p67) | Not installed; whether it takes COSMIC joints or opponents is not stated |
| **Custom AI v2 (0.3.2-preview67)** | "override car setup" (READ log/0-3-2p67) | Aims at the very thing missing; no page describes v2; may not reach hidden items |
| `ALT_ONLINE_CARS` | Extra cars placed by script (READ `shared/sim/altonline.lua`) | Open, but no tyres: we compute the motion |

**The torque door, spelled out (OWN, untried).** On a copy of the car made for opponents, the two rods that hold each wheel's angle must go or become soft springs, since a rigid rod would beat any torque.
Then the car's own script turns each wheel body with a torque, as a servo, from the angle it already computes. It keeps real tyres and four separate wheel angles.
Risk: a stiff servo at 333 steps a second can shake. The unknown: whether a torque is applied on an opponent. First step: one standing car, one wheel, does the angle move.
`ac.addTorque(…, hubIndex)` does the same on a wheel hub and has existed since 0.2.8 (READ `:9423-9425`), so this was open to us on 0.2.11 too; I did not find it in aisteer-C.

**A warning for the tie-rod plan (P-B in aisteer-C):** `RACK_TRAVEL_LUT` is switched off for opponents, and since 0.3.0 for the autopilot too (READ log/0-3-0). A plan that needs that table will steer wrongly.

**Newer behaviour that touches our opponents** (READ log/0-3-0): AI paths fixed so they should no longer hit other cars; an estimate of sideways grip; a grip cut when a car may tip over. Any of these can change how ours drives compared with 0.2.11 (OWN).

## 3. Ghosts and stored runs

- **`ac.setReplayBasedGhost(target, source, delay, collisions)`**, new modes only: a real car in the race repeats what another car did N seconds ago, with smoke, sound and contact ("stiff", "pushable", "knockable"). "Hacky and very experimental"; same car model needed (READ `sdk/ac_new_modes/lib.lua:12786-12793`).
  It replays **this session's** recording, not a file (READ `modes/revenant/mode.lua:488-497`; OWN that no file can be given). The shipped mode Revenant is built on it and works around several faults worth copying.
  "CSP replay extensions currently won't work" on it, so extra data such as our wheels or jets may not show (READ first half, OWN second).
- **A run from a file:** `ALT_ONLINE_CARS=1` and `altonline.submitState(car, {position, rotation, velocity, steerAngle, wheelAngle, engineRPM, gear, wheelAngularSpeed, …})` (READ `shared/sim/altonline.lua`).
  It has **one** `wheelAngle`, so four wheels at four angles need something extra from us (OWN).
- **The usual see-through ghost:** `shared/sim/ghost.lua` can make one from positions (`ghost.create`), load a file, name it and shift its time (READ). 0.3.0 keeps the 5 best and 5 last laps, with setup and weather (READ log/0-3-0).
- **Replay streams:** `ac.ReplayStream(layout)` stores up to 256 bytes a frame, 32 for car scripts, 320 streams a session; blended on reading. `ac.writeReplayBlob(key, data)` stores one lump not tied to time (READ `sdk/ac_apps/lib.lua:11544-11570`).
- **From 0.3.2-preview67:** CSP records replays itself, no time limit, about 35 KB a minute per car, readable by script with `ac.ReplayFile()`; old builds cannot play them (READ docs/general/replays/, log/0-3-2p67). Our own `acreplay.js` reads the old format (OWN: it will need the new one).

## 4. Online

**What our app can do on any server, stock included** (READ `sdk/ac_apps/lib.lua:7449-7497`):
- `ac.OnlineEvent`: a message to all players, or to one by `target`. On a stock server: **under 175 bytes, at least 200 ms apart, no UDP**, because it travels as hidden chat. Test with `sim.directMessagingAvailable` and `sim.directUDPMessagingAvailable`.
- UDP is for apps and online scripts only, on servers that carry it.
- Every player who should react needs the same script with the same layout. Others see nothing (OWN from "both of them should … pass exactly the same layouts").
- Car scripts talk only to car scripts, track scripts to track scripts. **So the track or the car can carry the feature, and everyone who has the track has the script** (OWN).
- `repeatForNewConnections` re-sends a state to people who join later.

**One moment for all.** Shared triggers exist in the patch's own messages (types 10000 and 10001, READ docs/servers/online-messages/). For our own: choose from `sim.randomSeed` and start at a fixed `sim.currentServerTime` (it returns to 0 at each session) (OWN).
If one player sets it off, send the server time at which it starts, a second ahead, not "now" (OWN). Trains and such need `[EXTRA_TWEAKS] ACTUAL_TRACK_TIME=1` on the server (READ docs/servers/server-extra-options/).

**What a server's owner can add with a stock server**: text hidden in the welcome message (READ same page):
- `[SCRIPT_…] SCRIPT = <web address>`: our script runs for every player with CSP. No files or programs from it. This is the strongest tool, and it needs only the owner.
- Better motion and softer contact: `CUSTOM_MOTION`, `NEW_MOTION_PREDICTION`, `REAL_MASS`, `YIELDING_COLLIDERS`, `[CUSTOM_COLLISIONS]`.
- `CAMBER_TOE_STATE=1` sends each car's toe and camber to the others: a possible way to show our four wheel angles (OWN; range unknown).
- `DISABLE_SURFACE_SNAPPING` per slot, "Useful for planes": worth trying for T-180 jumps, where a remote car is otherwise pulled to the ground (OWN).
- `[EXTRA_RULES] ALLOW_AI=1`: a player may let the autopilot drive online; 0.3.0 fixed it (READ log/0-3-0). It gives no extra opponents.
- Requiring CSP and extended physics is done in the track name, `csp/<build>/../<flags>/../<track>` (READ docs/servers/csp-only-servers/).
- Voice: `[MUMBLE_INTEGRATION]`, voices placed at the cars; needs a Mumble voice server somewhere (READ).

**`ALT_ONLINE_CARS` is a new-mode setting, not an online-server one** (READ `shared/sim/altonline.lua:2`): one player's machine shows cars the script places. A car's whole state packs into 36 bytes, so our own relay could carry several players or opponents (OWN).
Its author sends from a physics worker to keep delay low, and times it by shared clock (READ `modes/p2p-1v1/mode.lua`). Our 12-09 file left open whether a normal online session can use it; I found nothing that says yes.

**Cars parked together:** every car's position and speed are readable by any app, so "these four have stood within 10 m for 5 seconds" is a few lines (OWN). Remote cars standing still could read as moving; fixed only in 0.3.2-preview67 (READ log/0-3-2p67), so allow a small speed.

**Our own lap board:** `web.post` and `web.socket` are there for apps and online scripts (READ `sdk/ac_apps/lib.lua:8029, 8053`; `sdk/ac_online_script/lib.lua:7671`). Hook lap completion, send time, car, track and splits. `shared/utils/signing.lua` signs files so altered cars can be told apart (READ `:20`).
It needs a small web service of ours; times from a player's own machine can always be faked, signing only makes it harder (OWN).

## 5. Wheel, gamepad, mouse: scripts of our own

- **Force feedback:** a folder in `extension/lua/ffb-postprocess/`. The script gets the force and returns another; it can also set the steering value, scale the raw force and replace the soft lock (READ `sdk/ac_ffb_postprocess/lib.lua`, functions near the end; two examples installed). Apps can add a push with `physics.offsetFinalFFB` ("use very carefully").
- **Gamepad:** `extension/lua/joypad-assist/`. Runs with the physics; sees sticks, slip of each tyre and sliding speed; writes steer, gas, brake, gears and rumble (READ `sdk/ac_joypad_assist/lib.lua`, `ac.StateJoypadData`). Four are installed. A T-180 pad mode that holds a slide is a natural fit (OWN).
- **Mouse and keyboard:** `extension/lua/mouse-steering/` (three installed: base, omsi, wooting); since 0.3.0 these can replace keyboard control in general (READ log/0-3-0). No SDK folder of their own.
- **Help from the car itself:** its physics script can change the driver's inputs, so an assist can ship inside the car and work for all devices (READ docs/cars/physics/physics-scripts/ "Modify user controls"; use OWN).
- 0.3.2-preview76 reads Xbox pads just before each physics step, for less delay; preview67 sets the wheel's own rotation limit for most brands (READ).

## 6. Patch notes, 0.3.0 to the newest preview (READ log/0-3-0, 0-3-1, 0-3-2p67, 0-3-2p76)

- **0.3.0:** everything above marked so. Also a server switch for new car-to-car collisions (`ISOLATE_CARS=1 WHEEL_CAR_CONTACTS=1`), and cheat checks that show a message before closing the game.
- **0.3.1 (4302, 29 Oct, installed):** small fixes; nothing on opponents or online.
- **0.3.2-preview67 (4372, 20 Dec):** own replays, `ac.ReplayFile`, `setSuspensionPointOffset`, Custom AI v2 changes, new physical damage (off online unless the server asks), option for a ghost to give slipstream, working steer-ratio overrides (`SteerRatio2`, "that actually work": so the 0.3.1 ones do not), faster script maths.
- **0.3.2-preview76 (4382, 24 Dec, newest):** better guessing of remote cars' motion, the original AI overtakes more, Traffic mode repaired ("it failed with module 'TrafficConfig' not found"), tyre puncture calls. Whether Traffic is broken in our 0.3.1 is not stated.
- A preview is a risk: 0.3.0-preview581 crashed five times in 30 minutes here (READ aisteer-C §8). I would wait for 0.3.2 proper, unless the standing torque test fails.

## Our older files, checked

- `multiplayer_ai_options_2026-12-09.md`: holds. Add: P2P 1v1 needs no server; `ALLOW_AI` was repaired in 0.3.0; "mode code uses autopilot online" rests on a commented-out line in the installed copy (READ `modes/p2p-1v1/mode.lua:79`).
- `t180_driver_reacts_to_other_cars_2026-12-03.md`: "one frame old" is right for `ac.getCar`, not a limit: a physics worker reads bodies at 333 Hz. A car script cannot start one, so a mode or track script must, and hand the numbers over; whether a car script may receive them is limited by the car-to-car rule (READ `sdk/ac_apps/lib.lua:7263`) and untested.
- `plan_driver_among_others_2026-12-28.md`: nothing contradicts it. For its step 2, the grid, see `ac.overrideSession` in section 2. For its open question on sharing a side: car scripts may connect to car scripts (READ `:7263`), so two of ours can.
- `librarian/2026-12-06.md:886`, "no script route moves an AI slot's own steer joints": true of what was tried on 0.2.11; too wide as a statement about the installed patch.

## Not found

- Any page or note saying how COSMIC joints, setup controllers or custom setup items behave on opponents, in any version read.
- Any description of Custom AI v2, or the exact form of `ac.setSuspensionPointOffset`.
- Whether `addCosmicTorque` or `addTorque` on a hub takes effect on an opponent. Only a run tells.
- A way to give `setReplayBasedGhost` a saved file.
- How many `ALT_ONLINE_CARS` are allowed, and their cost in frames.
- Whether `ALLOW_APPS` in `surfaces.ini` opens the physics list to apps online: the word is in the library, its page is not.
- Preview changelogs were searched by keyword, not read line by line; 0.3.0's opponent, online, physics, car-script and new-mode parts, and 0.3.1 to 0.3.2-preview76, were read whole.
