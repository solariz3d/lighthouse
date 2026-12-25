# 07. CSP old against new, and the four pairings

Reader 7 of the job "T-180 v0.13.0 against the builder". Written 2026-12-25, about 01:15 by the machine's clock.
Nothing here was run. The game was not started. Everything is from reading files and web pages.

Names used below:

- "old cars" = the mod at v0.12.0. "new cars" = v0.13.0. "main" = commit 484bb5d, three commits after v0.13.0.
- "old CSP" = 0.2.11, build 3465 (`extension/config/data_manifest.ini:14-15 (0.2.11)`). "new CSP" = 0.3.1, build 4302 (`extension/config/data_manifest.ini:14-15 (0.3.1)`).
- "kit" = CSP's own scripting definitions, `extension/internal/lua-sdk/`. The physics script kit is `ac_car_cphys/lib.lua`. Car scripts in a car's `extension` folder use `ac_car_scriptable_display/lib.lua` (`extension/internal/lua-sdk/rules.json`, same file in both CSPs).
- "0.3.0 log:NNN" = line NNN of the plain-text 0.3.0 changelog (link 2). It is an unofficial mirror of CSP's own notes.

Two limits to keep in mind all the way down:

1. The kit is a description. The code that runs is inside `dwrite.dll` (`extension/internal/lua.zip` is empty in both CSPs and says its content moved to the dll). I did not read the dll. So "present in the kit" means "CSP says this call exists", not "it was seen to work".
2. The old kit's files carry the date 2026-03-02 while the old `dwrite.dll` carries 2025-06-11. Inferred: that is the day the old CSP was put on this machine, not a newer kit. Its manifest says 0.2.11 and its enum lacks every value the new kit marks "Added in 0.3.0-preview…", which fits 0.2.11.

---

## A. What CSP the mod asks for

| Where | v0.12.0 | v0.13.0 | main |
|---|---|---|---|
| `README.md:35` | "Custom Shaders Patch public version v0.2.8 or preview version v0.2.9p1 or higher" | same text | same text |
| `Source/base/data/car.ini:5` | `REQUIRED_VERSION=3435` | same | same |
| `CHANGELOG.md` | file not present | `:179` (v0.10.0): "Lockout CSP version to v0.2.9public". The v0.13.0 section (`:288` on) names no CSP version | same |
| Version check in Lua | not found | not found | not found |
| Release notes on GitHub | no CSP version stated (link 9) | no CSP version stated (link 10) | |

Build 3435 is CSP 0.2.9 (link 1). Both 3465 and 4302 pass that gate.

Not found: a Lua call that reads the CSP version (searched `Source/base/data/*.lua` and `Source/base/extension/*.lua` at both releases for "patch", "version", "CSP").

What the author develops and tests on:

- The mod's author, to the owner directly (relayed 2026-12-25): v0.13 has the same CSP dependencies as v0.12; v0.13 was tested on CSP 0.3.1 public; v0.13 can still be run on CSP 0.2.11; the old advice against beta CSP versions no longer applies, the final 0.3.0 and later are fine.
- The files agree with that. v0.13.0 calls two enum values that the new kit marks as added in 0.3.0 previews (section B, rows 1 and 2), so the release was written against a 0.3.x kit. Commit 673e8a9 (2026-12-24, "Convert to numeric for CSP v0.2.11") then repairs one line for the old CSP. That reads as: built and tested on 0.3.1, then one fix so 0.2.11 still works. It does not read as "develops on 0.2.11".

---

## B. Every CSP call the mod makes, checked against both kits

Method: a pattern search over `Source/base/data/*.lua` and `Source/base/extension/*.lua` for `ac.*`, `physics.*`, `render.*`, `ui.*`, `math.*` (CSP's additions), then for the fields read from `car`, `sim` and the physics data object. Each name was then counted in the matching kit of each CSP.

Counts of distinct names (plain Lua `math`, `string`, `table` left out):

| | v0.12.0 | v0.13.0 |
|---|---|---|
| distinct `ac.*` / `physics.*` / `render.*` / CSP `math.*` names | 49 | 104 |
| `ui.*` calls in the car scripts | 0 | 0 |
| `render.*` names | 0 | 9 |
| `physics.raycastTrack` call sites | 2 | 4 |
| `ac.debug` call sites | 201 | 279 |

### B.1 Calls in v0.12.0

All of them are in both kits. List, with number of uses:

Physics side (`ac_car_cphys`): `ac.accessCarPhysics` 2, `ac.getCarPhysics` 2, `ac.getCar` 3, `ac.getSim` 1, `ac.connect` 2, `ac.StructItem.key` 2, `ac.SharedNamespace.CarDisplay` 2, `ac.ControlButton` 15, `ac.DataLUT11` 3, `ac.getScriptSetupValue` 19, `ac.addForce` 7, `ac.addElectricTorque` 2, `ac.awakeCarPhysics` 1, `ac.overrideBrakesTorque` 4, `ac.overrideCarState` 3, `ac.overrideEngineTorque` 3, `ac.overrideTurboBoost` 4, `ac.setEngineRPM` 3, `ac.setSteeringFFB` 1, `ac.setMessage` 2, `ac.getAirPressure` 1, `ac.isControllerGearUpPressed` 1, `ac.isControllerGearDownPressed` 1, `ac.onCarJumped` 1, `ac.Wheel.*` 10, `ac.debug`, `physics.raycastTrack` 2, `math.applyLag`, `math.clamp`, `math.cross`, `math.dot`, `math.lerp`, `math.nan` 4, `math.remap`, `math.sign`.

Graphics side: `ac.AudioEvent`, `ac.Particles.Flame` 2, `ac.Particles.Smoke`, `ac.Particles.SmokeFlags`, `ac.accessCarLight` 2, `ac.boostFrameRate`, `ac.findMeshes` 2, `ac.getCarID`, `ac.getCarPhysics`, `ac.ControlButton`, `ac.DataLUT11`, `ac.debug`.

State fields read: `car.acceleration, extraA/B/C, gas, gear, headlightsActive, index, isInPit, lapCount, lapTimeMs, localAngularVelocity, localVelocity, look, mass, name, position, rpm, speedKmh, steer, up, velocity, wheels[].tyreRadius`; physics data `ambientTemperature, brake, clutch, controllerInputs, gForces, gas, localVelocity, position, requestedGearIndex, speedKmh, steer, wheels[].load / slipAngle / ndSlip / fx`; `sim.ambientTemperature`; `scriptControllerInputs`.

### B.2 Calls new in v0.13.0

Physics side: `ac.CarPhysicsValueID.ForcelessTyres / DrivetrainEngagedGear / DrivetrainClutchOverride`, `ac.overrideSpecificValue` 3, `ac.overrideGasInput`, `ac.overrideTyreSmoke`, `ac.shiftPatchTemperatures`, `ac.addHubForce2`, `ac.addTorque`, `ac.setGearLabel`, `ac.INIConfig.carData` 7, `ac.DataLUT11.parse`, `ac.getCarName`, `ac.hasTrackSpline`, `ac.getTrackAISplineSides`, `ac.trackProgressToWorldCoordinate`, `ac.getGamepadAxisValue`, `ac.GamepadAxis.RightThumbX`, `ac.getJoystickAxisValue`, `ac.getJoystickCount`, `ac.getJoystickIndexByInstanceGUID`, `ac.getJoystickInstanceGUID`, `ac.StructItem.float` 23, `ac.SharedNamespace.Shared`, `ac.Wheel.All`, `ac.drawDebugArrow / Cross / Line / Square`, `math.seededRandom`, `math.perlin`, `math.saturateN`, `math.smootherstep`.

Graphics side: `ac.OnlineEvent`, `ac.StructItem.array / half / unorm8`, `ac.LightSource`, `ac.LightType.Regular`, `ac.findNodes`, `ac.getAirHumidity`, `ac.getSoundSpeedMs`, `ac.getSim`, `render.on` 2, `render.shaderedQuad` 4, `render.setBlendMode`, `render.setCullMode`, `render.setDepthMode`, `render.BlendMode.AlphaBlend / BlendAdd`, `render.CullMode.None`, `render.DepthMode.ReadOnlyLessEqual`, `math.lerpInvSat`, `math.smoothstep`.

New state fields: `car.isAIControlled, aiLevel, aiAggression, aabbSize, angularVelocity, bodyTransform, groundNormal, isRemote, nodeIndex, side, splinePosition, wheels[].suspensionTravel`; physics data `turboBoost, look, up, wheels[].contactNormal / side / suspensionTravel / position`; `sim.isInMainMenu, focusedCar, isFocusedOnInterior, isOnlineRace, isReplayActive, isSessionStarted, isSessionFinished, rainIntensity, trackLengthM, windVelocityKmh`.

Dropped in v0.13.0: `ac.getCar` (the script now uses the `car` global), `ac.onCarJumped`, `ac.Particles.Flame`, `ac.SharedNamespace.CarDisplay`, `math.nan`.

Every field in the lists above is declared in both kits (checked by name in `ac_car_cphys/lib.lua` and `ac_car_scriptable_display/lib.lua` of both CSPs). `car.isAIControlled` is in both. `ac.overrideTurboBoost` is in both with the same three parameters (`ac_car_cphys/lib.lua:8694 (0.2.11)`, `:9659 (0.3.1)`).

### B.3 The calls that could fail or behave differently

| # | Call, where | Old kit (0.2.11) | New kit (0.3.1) | What follows |
|---|---|---|---|---|
| 1 | `ac.CarPhysicsValueID.DrivetrainEngagedGear`, `Source/base/data/script_opponent.lua:534 (v0.13.0)`; same line on main | **absent**. The enum has four values only: `ERSRecovery`, `ERSHeatCharging`, `AWD2MaxTorque`, `ForcelessTyres` (`ac_car_cphys/lib.lua:8436-8441 (0.2.11)`) | present, value 13, "Added in 0.3.0-preview202" (same file, 0.3.1, in the `ac.CarPhysicsValueID` table) | On old CSP the name is `nil`, so the script calls `ac.overrideSpecificValue(nil, 1)`. Inferred: either an error on every physics step of an AI car, or a call that does nothing. Not fixed by 673e8a9. Only AI cars reach this line, and only after the session has started on a track with an AI line (`script_opponent.lua:468-473`). |
| 2 | `ac.CarPhysicsValueID.DrivetrainClutchOverride`, `script_opponent.lua:535 (v0.13.0)`; same on main | **absent** | present, value 11 | Same as row 1. |
| 3 | `math.seededRandom` with a string seed, `script_opponent.lua:90 (v0.13.0)` | documented as `seed integer|boolean|string` (`ac_car_cphys/lib.lua:4760-4764 (0.2.11)`) | same text (`:5543-5547 (0.3.1)`) | The kits say a string is allowed on both. The author's commit says otherwise for 0.2.11, and the 0.3.0 log says "`math.seededRandom()` fixed" (0.3.0 log:1192) without saying what was wrong. See section C for what the unfixed line does. |
| 4 | `physics.raycastTrack(pos, dir, length)`, `script.lua:487`, `script_jumpjack.lua:134`, `script_opponent.lua:203, :282 (v0.13.0)`; `script.lua:377`, `script_jumpjack.lua:107 (v0.12.0)` | five parameters (`lib.lua:9043 (0.2.11)`) | seven: adds `includeNoise` and `backfaceCulling`, both default `false` (`lib.lua:10098-10101 (0.3.1)`) | Signature grew, defaults keep the old meaning on paper. Not found: whether the ray engine behind the call changed. See D.2. |
| 5 | `ac.shiftPatchTemperatures(wheels, 80, 1.0)`, `script_opponent.lua:672 (v0.13.0)` | three parameters (`lib.lua:8641 (0.2.11)`) | adds `imoMask`, default 7 = all three patches (`lib.lua:9606-9607 (0.3.1)`) | Same result on paper. AI cars only. |
| 6 | `vec3:setCrossNormalized`, `script_jumpjack.lua:113 (v0.13.0)` | present (`lib.lua:7265 (0.2.11)`) | **removed from the kit**; replaced by `setCrossNormalized2`, the old one "had its arguments wrong way around" and is "deprecated and hidden" (`lib.lua:8155-8160 (0.3.1)`; 0.3.0 log:1230) | The call is the right side of `car.side or …`. `car.side` is declared in both kits, so the call is not reached. No effect expected (inferred). |
| 7 | `math.nan` passed to `ac.overrideBrakesTorque`, `script.lua:63-64 (v0.12.0)`, every step | present | present; "`math.nan` fixed" (0.3.0 log:1192) | Old cars only. Unknown what "fixed" changes for this use. |
| 8 | `ac.getScriptSetupValue("STEER_CONTROLLER_MODEL")` and the other lookups by ID, `script.lua:21, :43-46 (v0.13.0)` | "`@param id string` ID from section in setup.ini" (`lib.lua:8801-8805 (0.2.11)`) | same, with an `ID=` example added (`lib.lua:9822-9834 (0.3.1)`) | Lookup by ID is described in both. Each lookup has a fallback (`or refnumber(…)`), so a miss does not stop the script. |
| 9 | `ac.OnlineEvent`, `Source/base/extension/graphics.lua:183 (v0.13.0)` | present | present | Only does work online (`graphics.lua:204-215`). Not relevant to single-player runs. |
| 10 | `render.on('main.track.transparent', …)` + `render.shaderedQuad`, `graphics.lua:253, :265`, `afterburner_plume.lua:383, :406`, `vapor_cone.lua:300, :319 (v0.13.0)` | present | present | Shaders compile on first use (`async = true`, `cacheKey`, `afterburner_plume.lua:156-157`, `vapor_cone.lua:138-139`). Whether the shader text compiles on each CSP cannot be told from the kit. A compile error would show in the log. |
| 11 | `[RENDERING_CAMERA_0]`, `[TEXTURE_PREPROCESSING_0]`, `[INCLUDE: car_specific.ini]`, `Source/base/extension/ext_config.ini:191-213 (v0.13.0)` | not a Lua call; not checked against 0.2.11 | 0.3.0 log:1110 adds an option to `[RENDERING_CAMERA_…]`, so the section exists in 0.3.x | Not found: proof that 0.2.11 knows these sections. Unknown on old CSP. |
| 12 | `SCRIPT_INPUTS_REPLAY` with two more channels (`21:half, 22:half`), `Source/base/data/car.ini:6 (v0.13.0)` | not a Lua call | 0.3.0 fixed "a rare replay-related crash" tied to exactly this feature (0.3.0 log:1059) | See D.4. |

Deprecated: none of the calls the mod uses carries `@deprecated` in the 0.3.1 kit, apart from row 6.

Functions removed between the kits (whole kit, not only what the mod uses): `ac.compressTexture`, `math.angle`, `vec2/3/4:angle`, `vec3/vec4:setCrossNormalized`. The physics kit went from 944 to 992 top-level functions.

A general change that raises the stakes of rows 1 to 3: "Exceptions on C++ side when in Lua API now stop Lua scripts entirely" (0.3.0 log:1185). On new CSP a bad call can stop the whole script, where before it might have failed quietly (inferred from that line).

---

## C. The four pairings

### C.0 Commit 673e8a9, read exactly

`Source/base/data/script_opponent.lua:90 (v0.13.0)`:

A random number for each trait, seeded with the trait's name and the car's number joined as text, stretched to between -1 and 1, plus the driver's skill and aggression, each times the trait's own weight.

`script_opponent.lua:90-92 (main)`:

The same, but the seed is a whole number worked out from the car's number and the letters of the name.

Where it runs matters more than what it does. The line sits in `express`, and `express(genome)` is called at the top level of the file (`script_opponent.lua:96 (v0.13.0)`). The main script loads that file for every car, player included (`Source/base/data/script.lua:19 (v0.13.0)`), before `script.update` exists.

- On old CSP with the unfixed line (inferred, from the commit title only): the string seed does not work. Two ways that can go. If the call raises an error, the `require` fails, and the physics script of every v0.13.0 car fails to load, the player's car too: no turbine, no steering controller, no downforce. If the call returns a wrong or constant number instead, the script loads and only the AI drivers' traits are off. The author's statement that v0.13 can still be run on 0.2.11 does not tell these apart, because he made the fix the day before he said it.
- On new CSP with the unfixed line: the kit allows a string seed (`lib.lua:5544 (0.3.1)`), the 0.3.0 log says the function was fixed, and the author tested the release on 0.3.1. Inferred: it works.
- The fixed line uses a number, which both kits allow.

The machines have v0.13.0 as released, so they have the unfixed line.

### C.1 Old cars, old CSP (v0.12.0 on 0.2.11) — the pair that ran until 2026-12-24

- Known to load: yes. The one log that survives shows the Mach 6's car script and physics script "loaded and ready to run" with no Lua error (section F).
- Known to break: nothing in the cars' scripts. The crashes on record are in the game's AI-line loader and in CSP itself (section F).
- Unknown: how close to its physics-time limit it ran. No reading of late physics frames was ever logged.

### C.2 Old cars, new CSP (v0.12.0 on 0.3.1) — not installed; reachable only by putting the old cars back

- Known from the kits: every call v0.12.0 makes is still in the 0.3.1 kit (B.1).
- Known from the record: on 2026-09-03 a 0.3.0 preview (preview581) was tried with the v0.12.0 cars. Five crashes followed, each naming a Lua app (the FPV drone app), not the cars; it was rolled back (`librarian/2026-09-10.desktop.md:27-29`). That is a preview, eight weeks before 0.3.0 final. The log of 2026-12-14 shows that app was not loaded then, and the install note says it was set aside on one machine (`librarian/2026-12-24.desktop.md:297`).
- The mod's author, to the owner directly (relayed 2026-12-25): the CSP dependencies are the same for v0.12 and v0.13, and final 0.3.0 and later are fine.
- Unknown: row 7 of B.3; whether the v0.12.0 handling feels the same under the changed tyre contact defaults (D.2); the v0.12.0 script forces the car awake every step (`script.lua:158 (v0.12.0)`) while 0.3.0 changed the "awake in pits" tweak (0.3.0 log:958).

### C.3 New cars, old CSP (v0.13.0 on 0.2.11) — reachable by restoring the CSP backup

- Player car: depends on C.0. With the release as installed (unfixed line), loading is uncertain. With main's line, the player-car path uses only calls the old kit has.
- AI cars: rows 1 and 2 of B.3 are not in the old kit and are not fixed on main. Inferred: the new CPU-opponent model is not expected to work fully on 0.2.11. The changelog itself calls it "Experimental CPU opponent control/physics model" (`CHANGELOG.md`, v0.13.0, "Physics Code").
- Graphics: every Lua call is in the old kit. Row 11 (mirror camera sections) is unknown on 0.2.11.
- The mod's author, to the owner directly (relayed 2026-12-25): v0.13 can still be run on CSP 0.2.11.
- Unknown: everything that a start would show. Nobody on record has run this pair.

### C.4 New cars, new CSP (v0.13.0 on 0.3.1) — what is installed now, never started

- Known from the kits: every call and field v0.13.0 uses is in the 0.3.1 kit, including the two enum values of rows 1 and 2.
- The mod's author, to the owner directly (relayed 2026-12-25): v0.13 was tested on CSP 0.3.1 public.
- Known risk, stated as rumour by the author (same relay): jump landings may be less consistent on the newer CSP. The new suspension setup options in v0.13.0 are meant to help tune landings. See D.2 for what in CSP could be behind it.
- Unknown: whether the two shader effects compile cleanly here; whether saved v0.12.0 setups load (reader 6 covers this); frame time and physics time against the old pair; replays recorded on the old pair (the replay channel list changed, `car.ini:6`).
- The official download page still labels 0.2.11 "recommended", 0.3.0 "buggy", 0.3.1 "untested" (link 6). That label is CSP's own.

---

## D. CSP itself, 0.2.11 to 0.3.1

0.3.1 is a seven-line release (link 3): settings reload, a few shaders, gravel sparks, rim blur, marbles, glass damage, mirrors. Nothing on physics, AI, tracks, Lua or replays. So the distance is 0.2.11 to 0.3.0. There is no public 0.2.12 (link 6).

"Stated" = CSP's own notes or CSP's own config text. "Reported" = other people.

### D.1 Car physics scripts and the physics thread

Stated:

- "New threadpool implementation for cars physics should reduce late frames, main physics thread rewritten to prevent late frames as well" (0.3.0 log:446).
- "Physics thread performance computation updated to be more informative and precise" (0.3.0 log:448). So a physics-load number read on 0.3.1 is not measured the same way as on 0.2.11.
- "if physics workers aren't responding in 3 seconds, CSP will crash" (0.3.0 log:449).
- "First 400 late physics frames log some internal measurements to help diagnose issues" (0.3.0 log:729). This is new and is the best single thing to read after a start.
- "Main game loop rewritten … timing of rendering and physics threads rewritten … default timing modes are switched to high resolution timers" (0.3.0 log:905). In the installed config: `[THREAD_TWEAKS] PHYSICS_TIMING=4`, `RENDER_TIMING=4` (`extension/config/general.ini:429-430 (0.3.1)`). The old config has no `[THREAD_TWEAKS]` section.
- "CSP no longer uses MMCCS for physics" (0.3.0 log:906). The installed config still carries `MMCSS_PRIORITY_PHYSICS=1` (`general.ini:434 (0.3.1)`). The two do not agree; not resolved.
- "`Hyperthreading fix` option reworked … limits number of physics workers by default" (0.3.0 log:727). "ODE step multithreading kicks in only if solver takes a while" (0.3.0 log:728).
- "LuaJIT interpreter updated and synced with the latest changes upstream" (0.3.0 log:1177).
- "Exceptions on C++ side when in Lua API now stop Lua scripts entirely" (0.3.0 log:1185).
- "CSP shows a warning if a Lua script takes more than a second to do something" (0.3.0 log:897).
- "Regular car scripts are loading in background to prevent freezes" (0.3.0 log:1187). This is the graphics-side car script.
- Crash fixes naming car physics scripts (0.3.0 log:1046).
- "pinned graphics for `ac.debug()` of car physics scripts no longer duplicate on data changes" (0.3.0 log:1352).
- "`Awake physics in pits`: wheels no longer rotate, no longer applies outside of pits" (0.3.0 log:958).
- New in the kit, not used by the mod: `ac.onCarAIToggle`, `ac.onReplay`, `ac.extendCarState`, `ac.loadRenderThreadModule`, `ac.getCollidingShapesContacts`, `physics.Collider.Track / TrackGround / TrackWalls` (`ac_car_cphys/lib.lua (0.3.1)`).
- `sim.physicsLate` and `sim.cpuOccupancy` exist in both kits (`ac_car_cphys/lib.lua:4279-4280 (0.2.11)`, `:5043-5044 (0.3.1)`). An app can read them on either CSP.

Not found: any line saying the physics rate or the number of substeps changed.

### D.2 Tyres on steep surfaces and walls, raycasts, fast collisions, and landings

Stated, in the changelog:

- "Cars using original physics now use Embree for tyre-track contacts detection as well (still ignoring back faces, like original AC)" (0.3.0 log:476).
- "`Extra contact points` experiment is enabled by default, no longer moves contact point laterally so it won't affect FFB, multiple tyre contact points are faster" (0.3.0 log:462).
- "Surface noise reworked … now applies to all the contact points independently … better car placement and ground plane computation" (0.3.0 log:453).
- "Cars occasionally exploding on certain surfaces fixed" (0.3.0 log:455).
- "Collisions with walls without thicknesss and other strange geometry should work better" (0.3.0 log:482).
- "Car-track contacts getting more rigid with depth now do it better, preventing cars from phasing through walls or ground when pushed" (0.3.0 log:483).
- "`Clamp car mesh colliders` experiment is enabled by default, `Repair wheel joints` has been updated and is moved back to experiments, disabled by default to be tested properly" (0.3.0 log:463).
- "OPCODE collision detection got a few optimizations, a bunch of internal ODE optimizations" (0.3.0 log:475). One preview said the engine moved to a different collision library (link 5); the final notes speak of OPCODE. Which one ships: not resolved.
- "New KN5 loader is always active, physics meshes data stripping enabled by default" (0.3.0 log:116).
- "`physics.raycastTrack()` … argument for backface culling" (0.3.0 log:1329).

Stated, in the two default configs (section D.6 has the table):

- 0.3.1 says of its own default: "by default, CSP uses Embree to find tyre contact points" (`general.ini:165 (0.3.1)`, the text of `ODE_BATCH_RAYCAST=0`). 0.2.11 carries a commented-out line `CUSTOM_RAYCASTING2=0 … 0 for ODE, 2 for Intel Embree` and calls Embree "in experimental stage" (`general.ini:100 (0.2.11)`). Inferred: the default engine that finds tyre contact points changed from ODE to Embree between the two.
- The T-180s are extended-physics cars (`Source/base/data/car.ini:2`: `VERSION=extended-2`, both releases) and their `tyres.ini` sets no `LATERAL_RAYS` (searched, not found, both releases). The 0.3.1 default `EXTRA_CONTACT_POINTS=1` "adds extra lateral contact points to cars with extended physics that don't have those configured explicitly" (`general.ini:149 (0.3.1)`). In 0.2.11 the matching line is commented out with value 0 (`general.ini:114 (0.2.11)`). Inferred: on new CSP each T-180 tyre gets extra side contact points it did not have on old CSP.

What could make landings less consistent. The author's remark is a rumour by his own word; nothing below is proof. These are the stated changes that touch the moment a car comes down on its wheels, in order of how directly they touch it (the ordering is my inference):

1. Extra lateral contact points per tyre, on by default (above). More rays per tyre means the first touch can come from a different point of the tyre.
2. The tyre contact engine changed (above).
3. "Repair wheel joints" was on by default and hidden in 0.2.11 (`REPAIR_WHEELS=1`, `general.ini:151 (0.2.11)`: "forces wheels back to their neutral position when mislocated"). In 0.3.1 it is `REPAIR_WHEELS2=0`, off, "to be tested properly" (`general.ini:143 (0.3.1)`; 0.3.0 log:463). A hard landing is where a wheel joint gets pushed out of place.
4. Car-track contact stiffness with depth was changed (0.3.0 log:483).
5. `CLAMP_MESH_COLLIDERS` went from 0 to 1 (`general.ini:109 (0.2.11)` → `:145 (0.3.1)`): the car's mesh collider is kept from going below its box collider.
6. Collision search was changed in several places at once and all are on by default: `HASH_SPACE_TRACK=1`, `OPTIMIZE_COLLIDERS=1`, `NO_FULL_PRIM_BOX_TEST=1`, `TRIMESH_OBB_PREFILTER=1`, `TRIMESH_AABB_TEST=8`, `MT_ODE_STEP=1` "Parallel joints solver" (`general.ini:157, :160, :182-185 (0.3.1)`). None of these keys is in the 0.2.11 file. A parallel solver can give a different result from run to run (inferred, not stated).
7. Physics timing was rewritten (D.1). If physics frames arrive late in a different pattern, a touchdown lands on a different step.

Reported by others: nothing found on landings, jumps, steep surfaces or walls in 0.3.0 or 0.3.1 beyond the author's remark. Searched the CSP issue tracker and forum results (links 11-13).

Not found, in CSP's notes: any line that names loops, banked walls, wall-riding, very high speed, or tunnelling through thin geometry at speed.

The room's own note on why speed matters: the owner, 2026-11-27 05:43, relaying the mod's author: "the reason it affects t-180s is because they move so fast compared to average speed the engine was made to sustain. Its like a time thing, car moves too fast for the game to keep up" (`briefs/t180_unmakeable_shapes.md:117`). The mod's own comment gives the script rate as 333 Hz (`Source/base/data/script.lua:211 (v0.13.0)`). Nothing in CSP's notes changes that rate.

### D.3 AI cars

Stated:

- "A general issue with AI that has been around for a while affecting things has been fixed" (0.3.0 log:523). No detail.
- Trajectories, impatience, smoothing, lateral grip estimate, grip multiplier: 0.3.0 log:524-532. In the config: `NEW_LATERAL_GRIP_ESTIMATION=1`, `FIX_GRIP_MULT=1`, `NEW_AI_SMOOTHING=1`, `ADJUST_SHIFTING_FOR_SLOW=1` (`extension/config/new_behaviour.ini:17-18, :30-32 (0.3.1)`); none of these keys is in the 0.2.11 file.
- "the AI-related crash with unusual AI splines fixed" (0.3.0 log:544); "occasional crash happening at the start of a race with multiple AI cars fixed" (0.3.0 log:1006).
- "Custom AI disabled by default" (0.3.0 log:547).
- New event `ac.onCarAIToggle()` (0.3.0 log:1209). The mod does not use it; it reads `car.isAIControlled` each step (`script.lua:217 (v0.13.0)`).
- New values for `ac.CarPhysicsValueID`, among them the two the mod's AI model needs (0.3.0 log:1340).

How this meets the mod: the v0.13.0 AI model does not drive through the game's AI. It turns the tyres off (`ForcelessTyres`, `script_opponent.lua:477`), zeroes the brakes (`:476`), and moves the car with its own forces and torques (`:666-669`). So most of CSP's AI changes (steering, grip estimate, shifting) act on inputs the mod then overrides (inferred). What the mod still takes from the game is the AI line: `ac.hasTrackSpline`, `ac.trackProgressToWorldCoordinate`, `ac.getTrackAISplineSides` (`script_opponent.lua:194, :387, :468`).

The owner's own setting `[AI_SPLINES] SAFE_NORMALS_RAYCASTING=1` was carried over (it is in the saved settings beside the backup; the default is 0 in both CSPs: `new_behaviour.ini:39 (0.2.11)`, `:45 (0.3.1)`).

Reported: one forum user suspected a 0.3.0 preview to be heavy on the CPU with large grids of extended-physics cars (link 13; search snippet only, the page itself could not be read).

### D.4 Replays

Stated:

- "Replays saving and loading should be more sturdy (keep an eye on `Couldn't load the entire replay` in CSP log)" (0.3.0 log:767).
- Crash fixed: "Related to cars storing custom physics values in replays with `car.ini` config, a rare replay-related crash" (0.3.0 log:1059). That is the feature the T-180s use (`car.ini:6`, both releases).
- Car state saving now stores turbos, controllers and custom setup items (link 5, a preview page).

The room's record has an old-pair crash at the replay switch laid on CSP 0.2.11 (`briefs/t180_unmakeable_shapes.md:95`). Whether 0.3.1 removes it: unknown; the fixed crash above may or may not be the same one.

v0.13.0 adds two replay channels for turbojet heat (`car.ini:6 (v0.13.0)`: `21:half, 22:half`). Inferred: a replay recorded with v0.12.0 cars carries twelve channels and the new car expects fourteen; how CSP reads the mismatch is not found.

### D.5 Frame time and stability

Stated: the threadpool and timing rewrites (D.1); "Memory consumption should be slightly reduced" (0.3.0 log:978); a long list of fixed crashes; compiler change (link 6 page for 0.3.0). 0.3.1 itself names regressions that 0.3.0 brought in ("recent regression", link 3).

Stated label: 0.3.0 "buggy", 0.3.1 "untested", 0.2.11 "recommended" (link 6).

Reported:

- Game process that cannot be killed after exit on 0.3.1, a threadpool thread looping (link 11, issue 646, 2026-11-30).
- Online, the car moves from grid slot to pit box at the start on 0.3.1; 0.2.11 behaves differently (link 11, issue 642, labelled regression).
- A 0.3.0 preview hanging at the end of a race with the gamepad module (link 12, issue 634).
- Crashes on clicking Drive on a late 0.3.0 preview, some fixed in comments (link 14).

Not found: any measurement of frame time or physics time, 0.3.1 against 0.2.11, by anyone. Not found: any report about Lua physics cars on 0.3.x.

### D.6 Default settings that changed, and that touch any of the above

The owner's saved CSP settings hold no `general.ini` (the saved folder has only `chaser_camera`, `gamepad_fx`, `graphics_adjustments`, `new_behaviour`, `weather_fx` and a state folder). Inferred: for every key below, the machine now runs the 0.3.1 default.

| Key (`extension/config/general.ini`) | 0.2.11 | 0.3.1 | Touches |
|---|---|---|---|
| `EXTRA_CONTACT_POINTS` | `:114`, commented out, `EXTRA_CONTACT_POINTS2=0` | `:149`, `=1` | tyres, landings, walls |
| tyre contact engine | `:100`, commented out, `CUSTOM_RAYCASTING2=0` (ODE; Embree "experimental") | `:165`, `ODE_BATCH_RAYCAST=0` ("by default, CSP uses Embree") | tyres, landings |
| `REPAIR_WHEELS` | `:151`, `=1`, hidden | `:143`, `REPAIR_WHEELS2=0` | landings |
| `CLAMP_MESH_COLLIDERS` | `:109`, `=0` | `:145`, `=1` | car-ground contact |
| `HASH_SPACE_TRACK`, `HASH_SPACE_CARS` | absent (a commented `USE_HASH_SPACE=1`, `:98`) | `:160-161`, `=1` | collisions |
| `OPTIMIZE_COLLIDERS`, `TWEAK_TRACK_OBJECTS` | absent | `:157-158`, `=1` | collisions |
| `MT_ODE_STEP`, `NO_FULL_PRIM_BOX_TEST`, `TRIMESH_OBB_PREFILTER`, `TRIMESH_AABB_TEST` | absent | `:182-185`, `=1, 1, 1, 8` | collisions, physics time |
| `ISOLATE_CARS`, `WHEEL_CAR_CONTACTS`, `BODY_COLLIDERS_CONVEX`, `ONE_SIDED_BOXES` | absent | `:162-166`, all `=0` (new, off) | car-car, car-ground |
| `POSTPONE_WALLS_INIT` | absent | `:151`, `=1` | loading; walls ready later than the floor |
| `EXTRAPOLATE_STATE` | `:111`, `=1` | `:179`, `=4` ("Doesn't affect physics") | what the eye and a recorder see between physics steps |
| `AVERAGE_PHYSICS_STATE` | absent | `:181`, `=0` | same |
| `[THREAD_TWEAKS] PHYSICS_TIMING` | section absent | `:430`, `=4` (high resolution timer) | physics thread |
| `STRIP_PHYSICS_DATA` | `=0` (in `[NEW_KN5_LOADER]`) | `:352`, `=1` | track physics mesh |
| `NANORT_SCENE_RAYCAST` | `:330`, `=0` | `:407`, `=2` | Lua mesh rays (not the tyre rays) |
| `CACHE_CSP_CONFIGS`, `AABB_TRACKS` | `=0` | `=1` | loading, frame time |
| `new_behaviour.ini`: `NEW_LATERAL_GRIP_ESTIMATION`, `FIX_GRIP_MULT`, `NEW_AI_SMOOTHING`, `ADJUST_SHIFTING_FOR_SLOW` | absent | `:17-18, :30-32`, `=1` | game AI (which the mod's AI model overrides, D.3) |

The keys `ALT_COLLISIONS_HANDLING`, `ALT_COLLISIONS_PROCESSING`, `PARALLELIZED_CONTACTS`, `TYRE_*` noise keys are `=1` in both; they only moved to a "finished" block (`general.ini:116-122 (0.2.11)` → `:206-211 (0.3.1)`).

---

## E. What the mod's own code costs, old against new (from reading; no timing was taken)

Everything here is inferred from the code. "Should" means exactly that.

### E.1 Every physics step, player's car

| | v0.12.0 | v0.13.0 | Should cost |
|---|---|---|---|
| Forced awake | `ac.awakeCarPhysics()` every step (`script.lua:158`) | removed for the player; only AI cars call it (`script_opponent.lua:464`) | less; a parked player car can now go to sleep |
| Brake auto-hold | two or four brake overrides plus one `ac.debug` every step (`script.lua:57-67`) | removed | less |
| Debug values | `ac.debug` is not gated: 40 sites in the steering controller, 22 in the turbojet, 3 for aero (`script.lua:388-390`) | gated behind `DEBUG`, which is true only for the car named "T-180 Chassis DEV" (`script.lua:4, :559-564`; `script_turbojet.lua:191`) | less, and by the most: each `ac.debug` builds a string key and crosses into CSP |
| Downforce ray | one ray, 1.0 m, with temporary vectors made each step (`script.lua:377`) | one ray, 2.0 m, into reused vectors (`script.lua:481-487`) | about the same; a longer ray is slower per the kit ("smaller rays are faster", `ac_car_cphys/lib.lua:9036 (0.2.11)`), less garbage |
| Jump jacks | four rays every step, temporary vectors (`script_jumpjack.lua:107`) | four rays every step, reused vectors (`script_jumpjack.lua:134`) | slightly less |
| Steering controller | always loaded (`script.lua:13`) | loaded on first use, one of three (`script.lua:22-34`) | less memory and load time; per step the same or more, depending on the model chosen |
| Active suspension | not present | `activeSusp:update` every step (`script.lua:473`) | more (new work) |
| Telemetry | not present | 23 floats written to shared memory every step (`script_telemetry.lua:40-57`, `script.lua:530-543`) | a little more |
| Wheel force sum, roll control | not present | `script.lua:529`, `:548-556` (two more `ac.addForce`) | a little more |
| Opponent module | not present | loaded for every car, runs only for AI cars (`script.lua:19, :217`) | load time only, for the player |

Turboshaft cars keep ungated debug output in v0.13.0 (`script_customDrivetrain.lua:78-89`, 41 sites in `script_turboshaft.lua`). The Mach 6 is a single-turbojet car (`Source/ohyeah2389_t180_mach6/data/car_config.lua:9-11, :26-27`), so that does not apply to it.

Net for a Mach 6 driven by the player: should cost less per step than v0.12.0, mainly from the debug gating. Not measured.

### E.2 Every physics step, each AI car (new in v0.13.0)

v0.12.0 had no AI model; an AI T-180 ran the same script as the player. v0.13.0 runs `aiDriver:update` and `aiDriver:applyForces` (`script.lua:218, :523`). Per step that is: one surface frame under the car with wheel rays, four preview frames with rays (`script_opponent.lua:433-434`), sixteen spline samples for braking with no rays (`:421-422`), four tyre rays (`:282`), plus `ac.awakeCarPhysics` (`:464`). Inferred count: up to about two dozen `physics.raycastTrack` calls per AI car per step, against five for the player's car. Commit e043b9c "Physics code performance optimizations" rewrote most of this file (578 lines changed) to reuse vectors.

So a grid of AI T-180s should cost much more physics time per car on v0.13.0 than on v0.12.0. This is the place to look for late physics frames. Not measured.

### E.3 Every graphics frame

| | v0.12.0 | v0.13.0 | Should cost |
|---|---|---|---|
| Which cars run the script | `ACTIVE_FOR_LOD=256`, `ACTIVE_FOR_NEAREST=256` (`Source/base/extension/ext_config.ini:128-132`) | `ACTIVE_FOR_LOD=1`, `ACTIVE_FOR_NEAREST=4` (`ext_config.ini:124-128`; commit 54ee06c) | less with a grid: at most four cars run it instead of all |
| Flame | particle emitters, up to three `emit` calls per engine per frame (`graphics.lua:215-217`) | a mesh of 8 rings × 12 segments drawn as quads with a custom shader, plus a light (`afterburner_plume.lua:80-81, :387-406`); skipped when the level is near zero (`graphics.lua:253-258`) | unknown direction: fewer particles, more draw calls from Lua (up to 96 quads per plume per frame) |
| Vapor cone | not present | 24 × 4 quads per layer, drawn only above a threshold (`vapor_cone.lua:54-55, :267-319`; `graphics.lua:265-266`) | more, but only near the speed of sound |
| Mirror camera | not present | a second camera render, 315×250 at 40 Hz, on by default, plus a post-process pass (`ext_config.ini:191-211`) | more: a scene render that v0.12.0 did not do |
| Cockpit display | not present | nearest car only, on a timer (`graphics.lua:471-476`); the base `display.lua` is empty, the Mach 6 and Mach 4 have their own | a little more for those two cars |
| Debug values | ungated | `DEBUG = false` (`graphics.lua:5, :480`) | less |
| `ac.boostFrameRate()` | every frame (`graphics.lua:131`) | every frame (`graphics.lua:277`) | same |
| Baked vertex ambient occlusion | not present | shipped as patches (CHANGELOG "Add baked vertex ambient occlusion across all cars") | load time, not per frame (inferred) |

Net: on the graphics side there is no clear direction from reading. The script runs on fewer cars but each car draws more. One start with a frame-time reading settles it.

---

## F. How the old pair ran

From the game's log folder (read 2026-12-25; file names only, nothing else copied).

### F.1 The one surviving CSP log (2026-12-14, old pair)

- First line states the build: CSP v0.2.11 b3465.
- One car, the Mach 6, on one of the room's own tracks. About 26 seconds on track, clean exit.
- Car script: "Lua: <Car script: …:0 [SCRIPT_0]> loaded and ready to run", 27.7 ms. Physics script: "Lua: <Car physics script: 0> loaded and ready to run", 9.9 ms.
- Lua errors: none. Lines about late physics, "late", or CPU occupancy: none.
- One config error in the car's `ext_config.ini` (arithmetic on a nil value, key `FresnelC`). It is in the config, not in a script.
- Sixty lines "Setup item is missing: DAMPER_*_C0".
- `errors.txt`: 13 lines, all missing-key notices for the Mach 6's `car.ini` and `tyres.ini`.

So the old log says the scripts loaded. It says nothing about how hard the physics thread worked. There is no old number to compare a new one against.

### F.2 The crash reports (14, all old pair, all CSP 0.2.11 b3465, all one Mach 6)

| Date | Count | When | What the stack names |
|---|---|---|---|
| 2026-09-13 | 3 | 2 to 3 s, loading the track | the game's AI-line loader, `AISpline::calculateNormals`, reached from `Track::initAISpline` |
| 2026-11-01 | 2 | 3 to 5 s, loading | same |
| 2026-11-18 | 5 | 2 to 4 s, loading | same |
| 2026-11-20 | 1 | 3 s, loading | same |
| 2026-11-27 | 1 | after 13.4 minutes of driving | CSP's own dll, reached from the game's idle loop. Scripts had loaded cleanly; no Lua error in that report's log |
| 2026-12-02 | 2 | 3 to 5 s, loading | AI-line loader, same as above |

- Thirteen of fourteen die while the track's AI line is being read, before any car or script is loaded. The room's record gives `SAFE_NORMALS_RAYCASTING` as the likely cause (`librarian/2026-12-02.md:58`); that setting is now on.
- None names a T-180 script, a Lua error, or an app.
- The 2026-11-27 crash is recorded in the room as an access violation inside CSP 0.2.11 (`loop/stall_trace_game_crash_low_commit_2026-11-27.md:53`) and tied to the replay switch (`briefs/t180_unmakeable_shapes.md:95`).
- The reports are archives; only their text parts were read, not the memory dumps.

### F.3 The record

- Physics running late, or Lua errors, on the old pair: not found as an observation anywhere in the record. "physics late" appears only as a planned check (`research/realtyre_fable_2026-12-07/5_instrument.md:7`).
- The owner, 2026-12-07 08:52: "i wouldnt change versions since it would mess up t-180s." (`briefs/t180_export_ai_line.md:373`). That was the standing rule until his word of 2026-12-24 22:33 (`loop/plan_t180_cars_013_and_csp_2026-12-24-D.md:3`).
- The install: one machine on 2026-12-24 22:48 (`librarian/2026-12-24.desktop.md:297-299`), the other on 2026-12-25 00:22-00:26 (`librarian/2026-12-25.laptop.md:5-6`). Both notes say the game has not been started on the new pair. Old CSP and old cars are kept whole; the way back is to copy them over.
- The room's tracks were all made and driven on the old pair: every crash report and the one log are 0.2.11 with the v0.12.0 Mach 6. No track has been driven on the new pair.

---

## G. The run that would settle it (not run)

### G.1 Run 1: one v0.13.0 Mach 6, alone, on a track the old log already covers

Use the same track as the 2026-12-14 log, so the two logs line up. Drive two or three minutes, including top speed on the straight and one banked turn. Then exit normally.

Read `custom_shaders_patch.log` in the game's log folder:

1. Line 1: must say `CSP v0.3.1 b4302`. Old value: `CSP v0.2.11 b3465`.
2. `Lua: <Car physics script: 0> loaded and ready to run`. If this line is missing, or an error sits where it should be, the physics script did not load. That answers C.0 for new CSP. Old value: present, 9.9 ms.
3. `Lua: <Car script: ohyeah2389_t180_mach6:0 [SCRIPT_0]> loaded and ready to run`. Old value: present, 27.7 ms. Compare the two load times.
4. Search the whole file for `error`, `Error`, `attempt to`, `stack traceback`, `script.lua`, `script_opponent`, `graphics.lua`, `afterburner_plume`, `vapor_cone`, `shader`. The exact shape of a Lua error line is not known: no log on this machine has ever held one. Any hit naming one of those files is the finding.
5. Search for `late`. 0.3.0 logs measurements for the first 400 late physics frames (0.3.0 log:729). Count the lines. Old value: zero lines, but the old CSP did not write them, so zero-against-some is not a fair comparison. Only the new count means something.
6. Search for `more than a second` and `warning` near `Lua` (0.3.0 log:897).
7. `Setup item is missing` and `Found setup item`: count them. Old values: 60 and 12. Fewer missing lines is expected, since v0.13.0 adds the damper items.
8. `INI error in`: old log had one (`FresnelC`). See if it is gone.
9. `Couldn't load the entire replay`, if a replay is opened (0.3.0 log:767).
10. No `Crash!` line, and no new `crash_*.report` file.

Also read `errors.txt` and `log.txt` and compare with the old ones (13 missing-key lines; no `CRASH in:`).

Read in the game while driving (CSP's Lua Debug app and the room's own recorder app):

11. `sim.physicsLate` and `sim.cpuOccupancy` at the end of the run (both kits have them, `ac_car_cphys/lib.lua:5043-5044 (0.3.1)`). These are the physics-late count and the physics thread's load. There is no old reading. To get one, the same run would have to be done once on the restored old pair.
12. The Lua Debug app's time per script for the car's physics script and car script.
13. The mod's own values. Note: `aero.rideHeightSensor`, `aero.aeroForce`, `aero.suctionMult`, `aero.suctionStalling` are **not** shown for a release Mach 6. They are gated to the dev chassis (`script.lua:4, :559-564 (v0.13.0)`). What a release car does publish every step is the telemetry struct `<car id>_t180_telem_<index>`: `syntheticDownforce`, `driftAngle`, `systemTotalThrust`, `turbineRPM`, `turbineThrottle`, `turbineAfterburner`, `turbineThermalDerate`, `controlPedal`, and the jack values (`script_telemetry.lua:4-29`). Read `syntheticDownforce` at a known speed on the flat; it should be about 150 × speed in m/s while the ride height is between 0.5 m and the stall band (`script.lua:490-512`). On v0.12.0 the value was 200 × speed and was shown as plain `aeroForce` (`script.lua:379-388 (v0.12.0)`).

### G.2 Run 1b: landings (same start, or a second one)

The same jump, the same car, the same setup, the same entry speed, at least ten passes; more if the spread is wide.

For each pass read:

- vertical speed at the moment of touchdown (the car's velocity along the track normal on the first step any wheel load goes above zero);
- number of bounces: how many times all four wheel loads return to zero after the first touch;
- peak suspension travel per wheel and whether any wheel reaches its bumpstop;
- time from first touch until `syntheticDownforce` is steady again (it drops to zero when the ride-height ray finds nothing within 2 m, `script.lua:487-490`);
- roll and pitch at touchdown;
- whether the car ends on its line or is thrown off it.

Write down the spread of each number, not only the mean. That spread is what "less consistent" would look like.

What to compare against: nothing on record. There is no old-pair landing data. To say "worse than before" the same ten passes have to be done once on the restored old pair (old cars, old CSP), or with the new cars on the restored old CSP if C.3 loads. Without that, run 1b gives the new pair's spread only.

If the spread is wide, the settings to try one at a time, in this order, are the ones in D.2: `EXTRA_CONTACT_POINTS`, `REPAIR_WHEELS2`, `ODE_BATCH_RAYCAST`, `MT_ODE_STEP`. Then the new suspension setup items the author points to. This is a list of what the evidence names, not a recommendation to change them.

### G.3 Run 2: a grid of AI T-180s on a track with an AI line

What it adds that run 1 cannot:

1. Whether the new AI model runs at all: search the log for errors naming `script_opponent` once the session starts (rows 1 and 2 of B.3 run only then).
2. One line per car: `Lua: <Car physics script: N> loaded and ready to run` for every N on the grid.
3. Physics time under load: the count of late-physics lines in the log, and `sim.physicsLate` / `sim.cpuOccupancy`, with 1 car, then about 8, then a full grid. E.2 says this is where the cost is.
4. Frame time with more than four T-180s in view: the graphics script should run on four at most (E.3). Check that the far cars still show a flame at all, or show none.
5. Whether the AI cars stay on the surface on banked and steep parts, since their tyres are switched off and the script holds them to the surface itself (`script_opponent.lua:477`).
6. Whether the old AI-line loading crash returns on the tracks that had it (F.2), now on new CSP with the owner's safe-normals setting kept.

---

## Where I looked and did not find

- A Lua-side CSP version check in the mod: not found (A).
- What exactly was wrong with `math.seededRandom` on 0.2.11: not found. The kits allow a string on both; the changelog says only "fixed" (B.3 row 3).
- Whether `[RENDERING_CAMERA_…]` and `[TEXTURE_PREPROCESSING_…]` are known to 0.2.11: not checked against a 0.2.11 source (B.3 row 11).
- Any CSP note about loops, walls, wall-riding or very high speed: not found (D.2).
- Any change to the physics rate or substeps: not found (D.1).
- Any measured frame-time or physics-time comparison of 0.3.1 against 0.2.11: not found (D.5).
- Any report by others about jump landings on 0.3.x: not found, beyond the author's remark (D.2).
- Any old-pair reading of physics load or late frames: not found in the logs or the record (F).
- The exact text of a Lua error line or a late-physics line in the CSP log: not found; no log here holds one (G.1).
- The CSP wiki and the author's Patreon notes: not read. The official changelog pages were read through a summarising tool; the line numbers above come from the mirror's plain-text copy.
- The thirty-odd 0.3.0 preview pages: two read (links 4 and 5), the rest not.
- `dwrite.dll` of either CSP: not read (binary).

## Sources

Mod source, read at tags v0.12.0 and v0.13.0 and at commit 484bb5d: https://github.com/ohyeah2389/Assetto-T-180
Commits cited: 673e8a9, 42ab1e5, 484bb5d, e043b9c, 54ee06c, 38c0b86.

1. CSP changelog mirror (unofficial), version list with builds and dates: https://c1xtz.github.io/csp-logs/versions/
2. CSP 0.3.0, build 4293, published 2026-10-28, plain text (the "0.3.0 log" line numbers refer to this file): https://c1xtz.github.io/csp-logs/0-3-0.md
3. CSP 0.3.1, build 4302, published 2026-10-29: https://c1xtz.github.io/csp-logs/0-3-1.md
4. CSP 0.3.0-preview581: https://c1xtz.github.io/csp-logs/0-3-0p581/
5. CSP 0.3.0-preview520: https://c1xtz.github.io/csp-logs/0-3-0p520/
6. CSP download page with the version labels, and its per-version notes: https://acstuff.club/patch/ , https://acstuff.club/patch/?info=0.3.0 , https://acstuff.club/patch/?info=0.3.1 , https://acstuff.club/patch/?info=0.2.11
7. CSP 0.2.11 on the mirror: https://c1xtz.github.io/csp-logs/0-2-11/
8. CSP documentation, car physics scripts: https://cup.acstuff.club/docs/csp/cars/physics-scripts
9. T-180 releases: https://github.com/ohyeah2389/Assetto-T-180/releases
10. T-180 release v0.13.0: https://github.com/ohyeah2389/Assetto-T-180/releases/tag/v0.13.0
11. CSP issue tracker, issues mentioning 0.3.1 (642, 646): https://github.com/ac-custom-shaders-patch/acc-extension-config/issues?q=is%3Aissue+0.3.1
12. CSP issue 634: https://github.com/ac-custom-shaders-patch/acc-extension-config/issues/634
13. GTPlanet forum, seen as search snippets only (the pages refused to load): https://www.gtplanet.net/forum/
14. Comments on a late 0.3.0 preview: https://assettolab.ru/other/csp-0-3-0-preview728-custom-shaders-patch/
15. CSP Lua SDK repository (commit feed only; diffs not read): https://github.com/ac-custom-shaders-patch/acc-lua-sdk
