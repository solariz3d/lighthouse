# 11. Critic: the main page against the files

Written 2026-12-25. The page checked is `research/t180_v013_against_the_builder_2026-12-25.md`, sections 1 to 6 and the open items in section 8, with the eight readers' pages 01 to 08 beside it.

How this was done:

- Read only. Nothing was started, built or installed. No test was run.
- Opened: the mod's text source at v0.12.0, v0.13.0, 484bb5d and the 12-04 base; its git history (log, show, diff, read only); the builder at 29eb311e; both patch folders (`extension/config`, `extension/internal/lua-sdk`); the room's record where the pages cite it.
- One small node sum, kept outside the mod's folder, for the figures marked "my sum".
- Marks: **holds**, **wrong**, **overstated** (true of less than it says), **unsupported** (no file says it), **not checked** (the source is a web page, a game log or a folder outside the ones allowed here).
- "inferred" marks what I reasoned and did not read.

## What costs most, in order

1. **How much of the downforce the car gets (sections 1, 2, 8).** Neither side of the open disagreement is right as written. The old ray started at the physics body's origin and read about 0.40 to 0.455 m at rest, so the old car had the full 200. The new ray most likely starts 0.4 m above that origin and reads about 0.80 to 0.855 m, so the new car gets about 115 to 120 of the 150 at rest height, not 150 and not 82. Section 2's table is headed "the full 150 as the best case"; for the cases in that table (ceilings, crests, roads curving away) the car is unloaded, so the best case is the wrong column. Detail in 2a.
2. **Top speed 970 is not a jet number (sections 1, 2, 8).** By the files it is the rev limiter in the tallest gears the setup screen offers: 971 km/h. Those inputs did not change. Reader 02's "1,100 to 1,280" rests on a premise the room's own record contradicts, and its method does not give 970 for the old car. Detail in 2b.
3. **Two of the three "walls" in section 6 are stated too hard.** A driving surface a script adds can be removed again (`physics.addTrackSurface` returns a disposable handle). Copies of one model share their vertex buffers by the kit's own note. What is missing is narrower than the page says.
4. **The new cars on the old patch (section 5).** A third gap the page does not list: the S-125's thruster reads a field the 0.2.11 kit does not have. And one of the page's landing candidates (wheel-joint repair) does not apply: the cars switch it off themselves at both tags.
5. **The default steering controller (sections 4, 8).** The room's own record has a measurement that settles the rule the readers could not find: a default-setup car read the raw `DEFAULT` number. That gives Classic. Detail in 2c.
6. **Section 1's table leaves out the one change the downforce question turns on:** the ray's position source went from `car.position` to `Data.position` in the same commit that added the stalling law. Section 2 then lists "the ray's height" under "Stands".

## 1. The claims, sorted

### Section 1, the car

| Claim | Verdict | Checked at |
|---|---|---|
| Downforce 200 (160 for Mach 4 and Uniron) to 150 for every car | holds | `Source/base/data/script.lua:379 (v0.12.0)`, `:497 (v0.13.0)` |
| Old ray: 1 m ahead, 1 m long | holds | `script.lua:377 (v0.12.0)` |
| New ray: "straight down from the car's own position, 2 m long" | overstated. It starts 0.4 m up from `Data.position`, where the old one started 0.4 m up from `car.position`. The two names are different structures in the kit (2a). The table does not show this change | `script.lua:481-487 (v0.13.0)`; commit 1a3fae5, "Fix wrong access object for some data fields (using Data now, not car)" |
| Fades from 0.5 m, gone at 0.9 m; now gone at 2.0 m | holds | `script.lua:378 (v0.12.0)`, `:490 (v0.13.0)` |
| Below 0.5 m cut; zero at 0.4 m; "pushes the car off the road at 0.3 m" | overstated. The push off the road starts just under 0.4 m and reaches its full size at 0.3 m | `script.lua:493 (v0.13.0)` |
| AI cars stop at zero | holds | `script.lua:494 (v0.13.0)` |
| Mass 850 kg, both | holds | `Source/base/data/car.ini:14`, both tags |
| Type A and Fumée 3.43 to 3.04 m, track 1.8 to 1.6 m | holds | `Source/ohyeah2389_t180_typea/data/suspensions.addon.ini:3,6,9 (v0.13.0)`, same for fumee; file absent at v0.12.0 |
| Mach 6 peak torque 820 to 432 Nm; boost from the jet lower | holds | `Source/ohyeah2389_t180_mach6/data/power.lut:7 (v0.12.0)`, `:7-8 (v0.13.0)`; `script_turbojet.lua:127 (v0.12.0)`, `:171 (v0.13.0)` |
| Jet multiplier 1.5 to 3.15 | holds | `Source/ohyeah2389_t180_mach6/data/car_config.lua:25 (v0.12.0)`, `:19 (v0.13.0)` |
| Afterburner 2,500 N to 6,000 N, times 0.6 straight | holds | `script_turbojet.lua:109 (v0.12.0)`, `:131-151 (v0.13.0)` |
| Jet halved with no wheel load; the override button is not | holds. The corner pedal's afterburner is not cut either | `script.lua:244, 269-279 (v0.13.0)` |
| Stick rolls the car in the air | holds. It scales with ray distance, not wheel load, so if the ray reads above 0.5 m at rest (2a) part of it is live on the road | `script.lua:548-556 (v0.13.0)` |
| Jacks: "a tap gave almost the full kick" | overstated. The force was nearly full for any charge (the charge to the power 0.001), but the firing time was already in proportion to the hold at both tags (charge drains at 10 per second). Nobody computed the kick | `script_jumpjack.lua:110, 158 (v0.12.0)`, `:288, 293 (v0.13.0)` |
| New push and damping law at the shoe | holds | `script_jumpjack.lua:116 (v0.12.0)`, `:156-160 (v0.13.0)` |
| "Tyres, aero tables, gear ratios, rev limits unchanged" | overstated. True of the T-180s (`tyres.ini`, `aero.ini`, `ratios.rto`, the Mach 6 `final.rto` and `engine.addon.ini` compare equal). The protocars' tyre curves and the Mach 4's tyre size changed (02, section 3) | byte compare of those files, both tags |
| Final drive 2.571 to 2.625 | holds | `Source/ohyeah2389_t180_mach6/data/drivetrain.ini:20`, both tags |
| Drift dropoff was already off at v0.12.0 | holds | `script.lua:382 (v0.12.0)` |
| Stalling goes by distance, not g | holds | `script.lua:493 (v0.13.0)`. The author's own commit calls it "under high vertical compression" (1a3fae5) |
| Thrust cut lands on the afterburner and the reported value; core force uncut | holds. The cut value also feeds the shaft and the engine's boost | `script_turbojet.lua:137-146, 168 (v0.13.0)` |
| The rescale quote | holds | `briefs/t180_unmakeable_shapes.md:117` |
| Tag dates "v0.12.0 2025-12-25, v0.13.0 2026-12-25" | overstated by a time zone. The tags are dated 2025-12-24 22:00 and 2026-12-24 17:21, both -0500 | `git log -1 v0.12.0`, `v0.13.0` |
| "About 10% less cornering force at 460" (from 02) | overstated. 02 took both ride-height factors as 1. With about 115 of the 150 (2a) the tyre load at 460 falls about 23%, not 13% (my sum: 8.3 + 13.6 + 14.6 kN against 47.5 kN) | 02's own figures; `script.lua:490 (v0.13.0)` |
| "The jet is about doubled, so the same files point to a top speed above 970" | unsupported. See 2b | |

### Section 2, the builder

| Claim | Verdict | Checked at |
|---|---|---|
| `limits.js:49` holds 200; `:42` holds the whole old ray | holds | `src/validate/limits.js:42, 49` |
| Gap check, tube slot and pit lane rest on the old 1 m | holds | `src/validate/raygap.js:186, 216`; `src/core/document.js:153, 476`; `src/export/pitlane.js:142` |
| Jump note says one step | holds | `src/validate/index.js:145-149` |
| 6.67 m from Fumée and Type A | holds | `src/markers/layout.js:43-46`; `CHANGELOG.md:386 (v0.13.0)` "decreased physical size of car" |
| `flame` is now `plume` | holds | `Source/ohyeah2389_t180_mach6/extension/car_coordinates.lua:20`, both tags; `app/home/world/themes/turbine.js:94, 98` |
| Launcher's "t180" test | holds | `src-tauri/src/home.rs:140, 160-162` |
| The four sums (150.1 and 200.1 km/h; 709 and 1,260 m; 992 and 1,266 m; 6.46 and 4.85 g) | hold as arithmetic, from `src/validate/index.js:359-361, 373` | my sum |
| "the full 150 as the best case" | overstated as a guide. On a ceiling, a crest or a road curving away the car is light, so its body rides high, and the new ray reads more than at rest. The figure to use there is about 114 (2a), which gives: ceiling 262 km/h; tightest radius curving away 2,160 m; crest at 970 km/h 1,575 m; 3.70 g at 970 km/h | my sum, same formulas |
| "Stands: the ray's height and direction" | overstated. The 0.4 is the same number. The point it is added to changed (`car.position` to `Data.position`), and the builder's probe puts the ray's start 0.4 m above the road surface, which fits the old source only | `src/validate/raygap.js:186`; `script.lua:377 (v0.12.0)`, `:482 (v0.13.0)` |
| "Measured by driving, so unknown now: top speed 970" | overstated. 970 can be reproduced from four file values that did not change (2b). What is unknown is whether the car still reaches it and whether the jet now carries it past | 2b |
| Seventeen measured numbers | holds as a count | 03, B1 to B17 |

### Section 3, the AI driver

| Claim | Verdict | Checked at |
|---|---|---|
| Parked 2026-12-09 01:15 | holds | `briefs/t180_home_launcher.md:23` |
| "Rewritten on 2026-12-10 (6c138e7), 354 lines to 682" | overstated. 6c138e7 left 472 lines. 682 is the file at v0.13.0, after two more commits | `git show 6c138e7:Source/base/data/script_opponent.lua` |
| AI cars get no jacks, controls or steering controller | holds | `script.lua:217-241 (v0.13.0)` |
| 12-04 base and v0.13.0 shared physics differ in five files | holds | directory compare: `bumpstops.ini`, `script.lua`, `script_opponent.lua`, `script_telemetry.lua`, `script_turbojet.lua` |
| Scripted body: forceless tyres, one force, one torque, four hub springs | holds | `script_opponent.lua:293, 476-477, 666, 669 (v0.13.0)` |
| Speed from the line's curvature and a braking scan; drift is a pose, 5 degrees per g | holds | `script_opponent.lua:33, 304-306, 419-428, 516-517, 621 (v0.13.0)` |
| "Does not handle ... the start" | overstated. It holds the car on the brake until the session starts, then just runs | `script_opponent.lua:468-473 (v0.13.0)` |
| What a track needs: a line; sane side distances; road under the line; a smooth line; the speed field is not read | holds. Three conditions the page leaves out, all from the code: a ray counts only if the surface it hits is within about 45 degrees of the normal the car is carrying (`:210`); the line must lie between 0.5 m under and 5 m over the surface along that normal (`:199-203, 360, 434`); the car counts as on the road only under 2 m (`:485`) | `script_opponent.lua` as cited |
| "It aims at the middle of the two" side distances | holds. The middle is taken along a straight sideways vector at the line, not along the surface, so on a curved cross-section with unequal sides the target is off the surface (inferred) | `script_opponent.lua:387-393 (v0.13.0)`; `src/export/ailine.js:83` |
| The builder writes side distances that run up the walls; a vertical track gets no line | holds | `src/export/ailine.js:83`; `src/export/fromwords.js:108` |
| AI main jet always halved through a value never set | holds | `script.lua:246 (v0.13.0)`; `onRibbon` occurs nowhere else at v0.13.0 or 484bb5d |
| "Two calls used only by AI cars do not exist in patch 0.2.11" | holds, with one correction: they are two values of an enumeration, not calls, so on 0.2.11 the call receives nil | `script_opponent.lua:534-535 (v0.13.0)`; absent from `extension/internal/lua-sdk/ac_car_cphys/lib.lua (0.2.11)` |

### Section 4, how the car is driven

| Claim | Verdict | Checked at |
|---|---|---|
| Items found by a hash of their name; "This WILL break existing setups" | holds | commit 9b120cf, 2026-09-24 |
| "Saved setups lose every script setting" | unsupported as stated. 06 did not see what the patch does with entries that match nothing | 06, section 4.4 |
| Flight stabilizer untouched | holds | `Source/base/data/setup.ini:1099-1105 (v0.13.0)` |
| Corner items 10, 11, 12, 15: same ranges and defaults | holds | `setup.ini:407-453 (v0.12.0)`, `:1043-1090 (v0.13.0)` |
| Classic is the same law | holds | `script_wheelsteerctrlr.lua:202-262 (v0.12.0)` against `:187-246 (v0.13.0)` |
| "One change" | overstated. 06 lists two: the fade, and setup values read every tick instead of every 333 | 06, section 1.1, rows f and h |
| Afterburner at about 35% pedal, now about 77% | holds | `script.lua:173, 186 (v0.12.0)`, `:261, 277 (v0.13.0)`; 0.9^10 = 0.349, 0.95^5 = 0.774 |
| "All nine bindings still work" | unsupported as stated. The nine ids are unchanged (holds). That saved bindings carry over is 06's inference, and 0.3.0 changed how that file is read | `Source/base/extension/ext_car_controls.ini`, both tags; 06, section 3.2 |
| 23 live values | holds | `script_telemetry.lua:4-29 (v0.13.0)` |
| "Old replays lose their extra car data" | unsupported as stated. Inferred by 06 from a wiki page | 06, section 5.4 |

### Section 5, the patch

| Claim | Verdict | Checked at |
|---|---|---|
| Builds 3465 and 4302 | holds | `extension/config/data_manifest.ini:15-16`, both |
| old cars, old patch: one log, fourteen crash reports | not checked (game log folder) | |
| old cars, new patch: "Never run" | overstated. A 0.3.0 preview was run with the old cars on 2026-09-03; it crashed five times naming a Lua app and was rolled back. The final 0.3.x was never run with them | `librarian/2026-09-10.desktop.md:27-29` |
| Every call the old cars make is in the 0.3.1 kit | holds for the names I counted (`ac.onCarJumped`, `ac.awakeCarPhysics`, `math.nan`, `CarDisplay`, `physics.raycastTrack`) | `extension/internal/lua-sdk/ac_car_cphys/lib.lua (0.3.1)` |
| new cars, old patch: one line at load, and two AI-only gaps | overstated as a full list. A third gap: `Data.turboBoost`, read every step by the S-125's thruster, is a field of the physics structure in the 0.3.1 kit and not in the 0.2.11 kit. Not changed at 484bb5d. Inferred: on 0.2.11 the S-125's script does arithmetic on nil. The Mach 6 does not use it | `Source/base/data/script_turbothruster.lua:33 (v0.13.0)`; `lib.lua:10155 (0.3.1)`; `lib.lua:9078-9127 (0.2.11)` |
| Extra tyre contact option off to on, and these cars qualify | holds | `extension/config/general.ini:114 (0.2.11)`, `:149 (0.3.1)`; `car.ini:2` `VERSION=extended-2`; no `LATERAL_RAYS` in `tyres.ini` |
| "A wheel-joint repair that was on is off" | holds for the patch's default, but it does not reach these cars. They carry `[_EXTENSION] REPAIR_WHEELS=0` in their own suspension file at both tags, and the new option names two suspension types these cars do not use | `Source/base/data/suspensions.ini:4-6`, both tags; `general.ini:151 (0.2.11)`, `:143 (0.3.1)` |
| Clamp on mesh colliders is on | holds | `general.ini:109 (0.2.11)`, `:145 (0.3.1)` |
| "No saved physics settings, so the new defaults apply" | not checked (his settings folder) | |
| Up to about two dozen ray casts a step per AI car | holds: 4 under the car, 16 in the preview, 4 at the wheels, 1 for downforce | `script_opponent.lua:249-255, 282, 433-434`; `script.lua:487 (v0.13.0)` |

### Section 6, the big map

| Claim | Verdict | Checked at |
|---|---|---|
| `general.ini:354 (0.3.1)`, the streaming switch, with that text | holds | as cited |
| Not in 0.2.11 | holds | no `KN5_STREAMING` anywhere under `extension/config (0.2.11)` |
| A track's script starts from a `[SCRIPT_...]` section | holds | `extension/internal/lua-sdk/ac_track_script/lib.lua:14745-14749 (0.3.1)`; `extension/internal/lua-sdk/readme.txt:34-36` |
| "It can load and drop drawn pieces, build meshes in the background, ... tell the chunk system what is hidden. ... only the built-in streaming needs the newer patch" | overstated. Loading and dropping are in both kits. Building meshes in the background and the hidden hint are in the 0.3.1 kit only | `ac_track_script/lib.lua:9579, 9734, 9768, 10129 (0.3.1)`; `:8575, 8753 (0.2.11)`; `createMeshAsync` and `hintAsObscured` have no match in the 0.2.11 kit |
| Streamed meshes "aren't visible to things like Lua API" | not checked (web page) | |
| **Wall:** "The mesh that cars drive on cannot be unloaded, by a script or by the built-in streaming" | overstated. True of the mesh loaded from the track's own model files: no call unloads it. Not true of a surface a script adds: `physics.addTrackSurface` returns `ac.Disposable` in both kits. So a small driving mesh at load with surfaces added and removed near the car is possible on paper. Open: its cost (the kit says "huge lag", the 0.3.0 log says fixed), the physics leave it needs from the track, and that AI line and spawn points need their ground at load | `ac_track_script/lib.lua:11086-11093 (0.3.1)`, `:9939-9946 (0.2.11)`; `general.ini:151 (0.3.1)` |
| **Wall:** "No cheap copies of one thing by script" | overstated. The kit says of loading a model: "KN5 would be loaded in a pool and then copied here (with sharing of resources such as vertex buffers)". Copies that share memory are described. What was not found is a call that draws many copies in one go | `ac_track_script/lib.lua:9764-9768 (0.3.1)` |
| Hiding behind rock: boxes, walls or a mesh; the plan had the wrong name | holds, with a condition the page dropped: the mesh kind needs "masking culling", which ships off in both versions | `extension/config/tracks/loaded/ks_nordschleife.ini:3654 (0.3.1)`; `general.ini:295, 297 (0.3.1)`; `research/assetto_big_map_by_patch_2026-12-24.md:17` |
| The plan stopped on "build for 0.2.11, the streaming trial waits" | holds | `research/assetto_big_map_by_patch_2026-12-24.md:22-24` |
| Cars need only 0.2.9 | holds | `car.ini:5` `REQUIRED_VERSION=3435` |
| Loader mandatory and strips physics meshes | holds. 0.2.11 already ran the new loader by default; the change is the stripping and the lost switch | `general.ini:211, 216 (0.2.11)`, `:347, 352 (0.3.1)` |
| Download page labels; cache rebuilt on settings change | not checked (web pages) | |

## 2. The open disagreements

### 2a. What the downforce ray reads at normal ride height

**What the kits say.**

- `car.position`: "Car position in the world (corresponds to 0 coordinate in its model space)." `extension/internal/lua-sdk/ac_car_cphys/lib.lua:4633 (0.3.1)`, `:3891 (0.2.11)`. So it is the model's origin, not the centre of mass.
- The same structure keeps the two apart: `transform` is "Car physics transformation in world space (does not match body transformation! ...)", `bodyTransform` is "Car visual transformation (the one applied to 3D model)". `lib.lua:4630-4631 (0.3.1)`.
- `Data.position` (`Data = ac.accessCarPhysics()`, `script.lua:7 (v0.13.0)`): "Redirects to a corresponding value from `transform`", the physics structure's own transform, with no more said. `lib.lua:10142-10146 (0.3.1)`, `:9080-9084 (0.2.11)`. `README.md` has nothing on it (`README.md:11163`, an empty heading).
- So the kit settles the old car's source and leaves the new car's one step short of stated.

**What the mod says.**

- `GRAPHICS_OFFSET=0, -0.4, 0` (`car.ini:12`, both tags): the model sits 0.4 m below the physics origin.
- The collider file's own comment: "0,0,0 XYZ reference is the CoG" (`Source/base/data/colliders.ini:7`). The physics origin is the centre of mass.
- Where that origin rides. Tyre radius 0.395 (`tyres.ini:20`), `BASEY=-0.06` (`suspensions.ini:21 (v0.13.0)`). Reader 01 added them (0.335 m), as the comment in the protocars' old files words it (`Source/ma_proto_uniron/data/suspensions.ini:15 (v0.12.0)`). Three things in the files fit the other sign, 0.455 m, and not 0.335:
  - the opponent script wants `car.position` to ride 0.05 m over the road (`script_opponent.lua:8, 571 (v0.13.0)`); with the model 0.4 m under the origin that puts the origin at 0.45 m;
  - with 0.335 the model's origin would sit 6.5 cm under the road;
  - the collider box's underside is 0.05 m under the origin (`colliders.ini:7-8`), and the builder's replay reading has about 0.33 to 0.35 m of suspension travel and tyre squash with the box still just clear (`src/validate/limits.js:9-10`), which needs the origin near 0.39 to 0.41 m at rest.
  So the origin rides at about 0.40 to 0.455 m. Inferred, from those lines.
- Every other position in the v0.13.0 physics scripts still uses `car.position` (jacks `script_jumpjack.lua:135`, opponent `script_opponent.lua:360, 406, 505`). The downforce block is the only one moved to `Data.position`, by commit 1a3fae5, whose message says "Fix wrong access object for some data fields (using Data now, not car)" and, in the same commit, "Add aero \"stalling\" under high vertical compression (may help to combat loop clipping)". Before it the block started 0.4 m above and 1 m ahead of the car's position, with the 2.0 m ray already in place (a2a4224).
- `script_activesusp.lua` holds no height figure: only the speed table at `:49`.

**What follows.**

| | Ray starts | Reads at rest | Share of the coefficient |
|---|---|---|---|
| v0.12.0 (settled by the kit) | at the physics origin: model origin + 0.4 | 0.40 to 0.455 m | all of 200. It fades only once the body is more than 0.5 m up, gone at 0.9 m |
| v0.13.0, if `Data.position` is the physics origin | 0.4 m above the origin | 0.80 to 0.855 m | 0.80 to 0.76 of 150: **about 115 to 120**. More as the body is pressed down; all 150 only with about 0.35 m of sink; then cut |
| v0.13.0, if `Data.position` is the model origin | at the origin | 0.40 to 0.455 m | 0 to 0.55 of 150: **0 to 82**, cut to nothing by 5 cm of sink |

- The first v0.13.0 row is the one the files favour. On it the stalling law's three distances line up with the collider box meeting the road: 0.5 m is the box 5 cm clear, 0.4 m is the box 5 cm into the road, 0.3 m is 15 cm in. That is what the author's comment says the law is for (`script.lua:492 (v0.13.0)`: "combats \"clipping\""). On the second row the car would stall standing still, which no "too low" guard would be set to do. Inferred from the design; the kit does not say it.
- So reader 01 was right about where the new ray starts and wrong about the old car and about the height (its 0.735 m and its "82 to 126, up" do not hold: the old car had 200). The page's writer was right about the old car and, by the same evidence, wrong to carry the reading over to the new one.
- **Old to new, at rest height: 200 down to about 115 to 120**, a fall of about 40%, not 25%. At 970 km/h that is 6.46 g down to about 3.7 g (my sum).
- A side effect on the same row: the roll couple scales with (1 minus the fade), so about a quarter of it is live on the road at rest height (`script.lua:548 (v0.13.0)`).
- The one reading that settles it is the one section 7 already names: the live downforce value over 150 times speed, on the flat. About 0.76 to 0.80 means the first row; 0.55 or less means the second; 1.0 means neither.

### 2b. Top speed: up or down

**Reader 02's steps, against the files.**

| Step | Verdict |
|---|---|
| Jet thrust at 970 km/h, burner held, straight: 5,990 N old, 10,540 N new | holds as arithmetic on the shaft balance (my sum: 3,485 + 2,500 and 6,943 + 3,600). `script_turbojet.lua:101-109 (v0.12.0)`, `:137-151 (v0.13.0)`; `script_physics.lua:46` |
| Drag: 0.0224 m² of drag area, 996 N at 970 km/h | holds as arithmetic. `aero.ini:5-37`; `wing_body_AOA_CD.lut` (0.00700 at 0); `wing_fin_AOA_CD.lut` |
| Heat left out | this matters, and it cuts in 02's favour for the ratio. At 970 km/h with the burner held the old car's core heats at 268 per second against 141 of cooling and its frame at 114 against 78, so both run to their limits and the controllers cut thrust; the sustained old core thrust is about 1.8 kN, not 3.5 (my sum, rough). The new car at the same speed heats its core at 244 against 240 and its frame at 75 against 146: it is not heat limited there. `script_turbojet.lua:11-30, 79-84, 136-145 (v0.12.0)`, `:9-28, 105-111, 180-189 (v0.13.0)` |
| "970 is above the sixth-gear limit in both versions; the wheels push nothing; so 970 was reached on the burner" | **wrong.** 02 used only the default ratios and "no tyre growth". The setup screen offers a sixth gear down to 0.769 and a final drive down to 2.000 (`ratios.rto`, `Source/ohyeah2389_t180_mach6/data/final.rto`; `setup.ini:1149-1161 (v0.13.0)`), and the tyre's radius grows with wheel speed (`tyres.ini:51, 100`, `RADIUS_ANGULAR_K=0.0570`). And the room's record has his own words: "the gear ratios can push the mach 6 to the 970kmh, but standard ratio it caps out at 646" (`briefs/t180_export_ai_line.md:140`) |

**Does the method give 970 for v0.12.0? No.** Its own drag (996 N) is a sixth of the thrust it gives the old car at 970 km/h (5,990 N). Thrust against that drag balances far above any speed the car has shown. 02 did not predict 970; it started from 970 and scaled it by an assumed law for a resistance the files do not give. The page should say the method is not calibrated.

**What does give 970 for v0.12.0.** The rev limiter in the tallest gears, with the tyre growing (my sum; growth taken as `RADIUS_ANGULAR_K` times wheel speed in rad/s, in millimetres, which is the stock game's rule as I know it and is not written in these files):

| Gearing | Limiter | Speed | His figure |
|---|---|---|---|
| Standard, v0.12.0 (0.870 × 2.571) | 9,200 rpm | 650.6 km/h | "646" |
| Tallest (0.769 × 2.000), either tag | 9,200 rpm | **971.3 km/h** | the builder's "p99 970, max 971" (`src/validate/limits.js:70-71`) |
| Standard, v0.13.0 (0.870 × 2.625) | 9,200 rpm | 636.4 km/h | |

Both of his figures come out within 1%. The limiter, the ratio lists and the tyre file are byte-equal at the two tags. So the builder's 970 is a gearing ceiling of one tune, and that ceiling did not move.

**So what can the files say about the new car.** Push available at 970 km/h on the limiter in those gears (my sum, from `power.lut` at 9,200 rpm, the boost rule and the jet balance; resistance is not in the files):

| | v0.12.0 | v0.13.0 |
|---|---|---|
| Gas only: wheels + jet at 0.4 | 6.9 + 1.3 = 8.1 kN | 3.0 + 2.6 = 5.5 kN |
| Burner held: wheels + jet + burner, before heat | 7.1 + 6.0 = 13.1 kN | 3.0 + 10.5 = 13.6 kN |
| Jet alone, burner held, heat settled | about 4.3 kN | 10.5 kN |

- Gas only, the new car has about a third less push at the old ceiling. It may not reach 971. That is reader 03's "down".
- Burner held, the new car has as much total push as the old and far more on the jet alone, with a little less tyre load. It should reach the ceiling, and the jet may now carry it past the limiter, which by his words the old jet did not do. That is reader 02's "up", for a different reason and with no size.
- Neither "1,100 to 1,280" nor "probably down" is supported as a figure. The files cannot settle the direction without the resistance at 970 km/h, and they can say that the answer depends on the burner and on the gears chosen.

### 2c. The default steering controller

- The item: `[CUSTOM_SCRIPT_ITEM_10592772]`, `ID=STEER_CONTROLLER_MODEL`, `LUT=steer_ctrlr_models.lut`, `DEFAULT=1`. `Source/base/data/setup.ini:758-764 (v0.13.0)`; unchanged at 484bb5d.
- The table: `Classic|1`, `Modern|2`, `Active|3`. `steer_ctrlr_models.lut:1-3`.
- The Lua: the value indexes a list whose entry 1 is Classic, 2 Modern, 3 Active; the fallback 0 loads none. `script.lua:21-34 (v0.13.0)`.
- The doubt (06): is `DEFAULT` the value, or a row counted from 0 (row 1 is Modern)? Of the thirteen table items only two tell the readings apart: this one, and `STEERING_RANGE` with `DEFAULT=3` over values 0.5, 1, 1.5, 2 (`setup.ini:769-775 (v0.13.0)`; the same at v0.12.0, `:337-342`).
- **The room's record has the measurement.** On 2026-12-03 a default-setup car on patch 0.2.11 logged what its script got for that second item: "steering range R 3 from STEERING_RANGE (nil: false)" (`handback/p-d693-p4-airrun-B_2026-12-03.md:88-97`). 3 is the raw `DEFAULT`. It is not any value in the table, so it was not looked up by row.
- So the rule seen is: a fresh car gets the `DEFAULT` number as written. For this item that is 1, **Classic**. Reader 03's reading holds.
- What is left: that reading was of a car in an AI slot on 0.2.11. Whether opening the setup screen on 0.3.1 rewrites the value by row was not seen. One look at the screen still closes it.
- The same record line means a fresh car's steering range is 3, a value its own list does not offer. Classic then divides the stick by 1.5 and Modern by 3 (`script_wheelsteerctrlr.lua:193`, `script_wheelsteerctrlr_v2.lua:153 (v0.13.0)`). Reader 06 worked Modern's example with 2.

## 3. Stated as known, really one reader's inference

- "About 45% less push without the burner and 21% less with it" at 460 km/h: 02's sum, with no traction limit, no heat, and the boost rule assumed.
- "About 10% less cornering force": 02, with full downforce assumed at both tags.
- "The 970 was reached with the burner held": 02, and wrong (2b).
- "Saved setups lose every script setting": 06 did not see how unmatched entries are treated.
- "All nine bindings still work": 06, from the ids being unchanged.
- "Old replays lose their extra car data": 06, from a wiki page on changed layouts.
- "The steering fades in ... after a reset" is read from code; that the game calls `script.reset` on a teleport at all is not (01 notes `ac.onCarJumped` is gone, `script.lua:152 (v0.12.0)`).
- "His own car's script should cost less per step; each AI car much more": 07, from reading; no timing.
- "He has no saved physics settings, so the new defaults apply": 07, from which files a folder holds.
- "v0.13.0 still runs on 0.2.11": the author's statement, relayed. The files add three gaps against it (the load line, the two AI values, the S-125 field).
- The four landing candidates: 07's own ordering of changed defaults. One of them does not reach these cars (section 5 above).
- "It cannot be carried over by patching" (our AI driver): 05, from the record; the driver's code is not on this machine.
- "Early builds ran on the 12-04 head": 05, from the record. The five-file difference under it holds.
- "The side distances the builder writes run up the walls": read from the builder; what the opponent does with them was not tried by anyone.
- "Streamed meshes cannot be reached by a script", "the cache is rebuilt when graphics settings change": the patch's web page, through 08. No file here says either.
- The two walls in section 6: 08's "no call found", which is an absence, with the exceptions above.
- My own in this page: where the physics origin rides (0.40 to 0.455 m); that `Data.position` is that origin; the tyre growth rule; the heat sums; the push table in 2b.

## 4. Readers who contradict each other, not noticed by the main page

1. **02 against 05, on what the 970 is.** 02: above the sixth-gear limit, so jet only, so reached on the burner. 05 quotes his words that the gear ratios take the car to 970 and the standard ratio caps at 646 (05, section 6, item 14). The record and the files side with 05 (2b).
2. **01 against 03, on the ray's start.** 01 lists the position source as changed (`car.position` to `Data.position`). 03 lists "the ray starts 0.4 m above the car" under what stands (C2). The main page took 03's line and dropped 01's row.
3. **06 against 07, on `turboBoost`.** 06 lists it among the fields 0.3.0 added to the physics structure (section 7.3). 07 lists it among fields "declared in both kits" (B.2). The kits side with 06, and the S-125 reads it (section 5 above).
4. **06 against 04 and 07, on who runs the seed line.** 06: "runs for AI-controlled cars" (section 7.2). 04 and 07: it runs when the file loads, for every car, the player's too. The files side with 04 and 07 (`script.lua:19`, `script_opponent.lua:96 (v0.13.0)`). The main page used the right side and did not mark the difference.
5. **06 against 04, on a 0.13.1 release.** 06: the fix was "shipped as 0.13.1". 04: the version number is on main, and no 0.13.1 release existed when read. No tag contains 673e8a9 in the partial clone.
6. **07 against 08, on the tyre-contact engine.** 07 infers the default changed from ODE to Embree between the patches. 08 quotes the kit, which says in both versions "Requires AC to use Embree for raycasting (default settings)" (`ac_track_script/lib.lua:9939 (0.2.11)`, `:11086 (0.3.1)`). The 0.2.11 line 07 leans on sits in a section that is itself commented out (`general.ini:96-100 (0.2.11)`). The main page did not use this candidate.
7. **01 against the record, on the steering range.** 01 did not find which number the script gets; 06 worked with 2; the record measured 3 (2c).

## Not checked

- The game's log folder and crash reports (07, section F).
- His saved patch settings.
- Every web source: the patch's pages and change log, the download page's labels, GitHub releases and issues.
- The cars' model files: not in the text source.
- Our AI driver's code: not on this machine.
- The private folder was not opened.
- Nothing here was measured in the game. The three answers in section 2 each name the one reading that would confirm them.
