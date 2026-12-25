# 03. The builder's car numbers, against T-180 v0.13.0

Written 2026-12-25. One of six readings. This one covers the builder only.

- The builder: the `t180-track-builder` repo at commit `29eb311e`. Read only. Nothing was run in it except node one-liners for the sums below, outside the repo.
- The mod: `ohyeah2389/Assetto-T-180`, text source at tags `v0.12.0` and `v0.13.0`. Read only.
- Builder files are named from its repo root. Mod files are named from the tag's root, with the tag in brackets.
- "inferred" marks what I concluded and did not read. "not found" says where I looked.
- Two helpers read the launcher and the export for me. I checked their main citations against the files (the lines quoted in A5, A6, C and the launcher section).

## What was not there to read

- `docs/` does not exist in the repo at this commit. `docs/FINDINGS.md`, `docs/ARCHITECTURE.md`, `docs/INTERFACES.md` and `docs/research/*` are cited all through the code comments, but `git ls-files` lists none of them. So every "FINDINGS.md:NNN" below is the code's citation, not something I opened.
- `tools/speed.cjs`, `tools/jump_flight.cjs`, `tools/read_track.cjs`, `tools/envelope.cjs`: not found in `tools/`. The only tool that reads the car limits is `tools/piecewise.cjs:20, 410` (the design speed).
- `.claude/skills`: not found.
- The mod's `collider.kn5` and body `.kn5` files are not in the text source, so no body or collider size could be checked.

## One thing about where the builder's ray numbers came from

`src/validate/limits.js:38-39` and `src/validate/raygap.js:3-4` say the ray was read from the installed `mach6_active/data/script.lua:424-433`. The mod has no `_active` folder at either tag (`Source/` listing, both tags). The mod's own setup help says "Active is a port of roun12's custom steering controller from his T-180 Active project" (`Source/base/data/setup.ini:767 (v0.13.0)`). So the installed `_active` cars are another project's builds (inferred). The numbers the builder read there are the same as the mod's v0.12.0 source (`Source/base/data/script.lua:377-384 (v0.12.0)`). Whether the `_active` builds follow v0.13.0 is not something these files say.

## The table

### A. Must change: v0.13.0's files contradict the builder

| # | What the builder states | Old | New | Builder | Mod |
|---|---|---|---|---|---|
| A1 | Downforce coefficient, N per m/s of speed | 200 | 150 | `src/validate/limits.js:43, 49` (`nPerMps: 200`). Also in words: `CHANGELOG.md:1112` ("200 N for every metre per second", "about 6.5 g at 970 km/h"); `test/validate_fullspeed.test.js:48, 59, 62` (6.46 g) | `Source/base/data/script.lua:379 (v0.12.0)`: `-200` (and `-160` for the Mach 4 and Uniron). `Source/base/data/script.lua:497 (v0.13.0)`: 150, one value for every car. Notes: `CHANGELOG.md:317 (v0.13.0)` |
| A2 | The ray starts 1.0 m ahead of the car | `aheadM: 1.0` | 0. The ray starts 0.4 m above the car's position, with no forward offset | `src/validate/limits.js:39, 42`; `src/validate/raygap.js:4-5, 18, 216`; `src/validate/index.js:132, 145-149`; `src/core/document.js:151-153, 476`; `src/export/pitlane.js:142` | `Source/base/data/script.lua:377 (v0.12.0)`: 0.4 m above and 1.0 m ahead of the car's position. `Source/base/data/script.lua:483-487 (v0.13.0)`: 0.4 m above the physics body's position, nothing ahead |
| A3 | The ray is 1.0 m long | `lengthM: 1.0` | 2.0 | `src/validate/limits.js:42`; used at `src/validate/raygap.js:186` | `script.lua:377 (v0.12.0)`: 1.0 m, straight down the car. `script.lua:487 (v0.13.0)`: 2.0 m |
| A4 | Suction is gone at 0.9 m | `noneAtM: 0.9` | 2.0 (still full at 0.5) | `src/validate/limits.js:40, 42`. No code reads this field (grep of `src`, `app`, `tools`) | `script.lua:378 (v0.12.0)`: from full at 0.5 m to nothing at 0.9 m. `script.lua:490 (v0.13.0)`: from full at 0.5 m to nothing at 2.0 m |
| A5 | Suction is full whenever the road is within 0.5 m ("with the suction full: a road under the ray") | full for any hit at 0.5 m or less | Full only at a ray distance of 0.5 m. Below 0.5 m a new "stalling" factor cuts it: 1 at 0.5 m, 0 at 0.4 m, and negative down to −1 at 0.3 m (the force then pushes the car away from the road). For AI cars it stops at 0 | `src/validate/limits.js:40, 46-47`; `src/validate/raygap.js:5-6` | `script.lua:493-494, 512 (v0.13.0)`: the factor runs from 0 at 0.4 m to 1 at 0.5 m, held between -1 and 1, and multiplies the force. Not in v0.12.0 (`script.lua:384`). Notes: `CHANGELOG.md:319 (v0.13.0)`. That it goes on under 0.4 m is inferred from the hold at -1 |
| A6 | The downforce "returns in one step when it finds the landing" | a step at 0.9 m | A fade, from 2.0 m in to 0.5 m | `src/validate/index.js:145-149` (the note every jump result carries), `:132` | `script.lua:490 (v0.13.0)` |
| A7 | The longest T-180 body is 6.67 m: "Fumee and Type A longest" | `lengthM: 6.67` | Not found: the body files are not in the text source. What the text shows: the Fumée's wheelbase 3.43 → 3.0377 and track 1.8 → 1.6, and the notes say both cars were made smaller. So the two cars the 6.67 came from are no longer that size | `src/markers/layout.js:42-46`; `app/core/spawnsui.js:30`; follows into `layout.js:50` (grid minimums), `app/core/spawnslayer.js:19`, `app/core/spawndrag.js:24` | `Source/base/data/suspensions.ini:9, 21 (v0.12.0)`; `Source/ohyeah2389_t180_fumee/data/suspensions.addon.ini:2, 5 (v0.13.0)` (file absent at v0.12.0); `CHANGELOG.md:384, 389 (v0.13.0)` |
| A8 | The hub reads each car's `flame = { color, afterburnerColor, size, … }` block | `flame` | `plume = { radiusStart, radiusChoke, … }`. No `flame` block | `app/home/world/themes/turbine.js:94, 98`; the file is let through at `src-tauri/src/world.rs:82` | `Source/ohyeah2389_t180_mach6/extension/car_coordinates.lua:20 (v0.12.0)` `flame = {`; same file `:20 (v0.13.0)` `plume = {`. The Mach 6 exhaust point also moved, z −1.91 → −2.3 (`:17`, both tags) |
| A9 | A T-180 car is one whose folder id, tag or name says "t180" / "T-180" | 14 such folders | The same 14, plus two new cars the rule does not match: `ohyeah2389_s125` ("Sports-125") and `ma_proto_typer` ("Type R Proto"). Neither id, tags nor name says T-180 | `src-tauri/src/home.rs:140` (`is_t180_id`), `:34` (`PINNED_CARS` is empty); the same test at `src-tauri/src/world.rs:88` | `Source/ohyeah2389_s125/ui/ui_car.json:2, 5-11 (v0.13.0)`; `Source/ma_proto_typer/ui/ui_car.json:2, 5-10 (v0.13.0)`. The rule already missed `ma_proto_uniron` and `ohyeah2389_proto_mach4` at v0.12.0 |
| A10 | "mach6_active/data/script.lua:424-433" as the place the ray is read | lines 424-433 of an installed build | The mod's source has it at `script.lua:478-520`; an installed build's lines were not read | `src/validate/limits.js:39`; `src/validate/raygap.js:4` | `Source/base/data/script.lua:478-520 (v0.13.0)` |

### B. Measured by driving v0.12.0, so unknown now

None of these can be checked from files. Each was read off a replay or a lap. The last column says what in v0.13.0 points at it. Directions are inferred unless a line is quoted.

| # | Number | Builder | Which measurement (the code's own comment) | What in v0.13.0 touches it, and which way |
|---|---|---|---|---|
| B1 | Top speed, `vmaxKmh: 970` | `src/validate/limits.js:70-75` | p99 of a Mach 6 lap on the exported 6 km oval, 2026-10-02 (p99 970, max 971) | Torque down (`CHANGELOG.md:295`), final drives recalibrated (`:301`), jet thrust cut up to 40% when not drifting (`:311`). The release is described as making the cars slower. Down (inferred); size unknown |
| B2 | The acceleration table, 24.71 m/s² at 100 km/h to 11.50 at 750 | `src/validate/limits.js:79-82` | p95 of the propulsive acceleration per speed band over seven laps (FINDINGS.md:494). "Full thrust" is itself an inference there | Same lines as B1, plus jet multiplier 1.5× → 3× and afterburner 2.5 → 6 kN (`CHANGELOG.md:309-310`). Torque down but thrust up, with a 40% cut on a straight: the net shape is not readable from here. Unknown direction per band |
| B3 | Design speed, `designSpeedKmh: 460` | `src/validate/limits.js:76-78` | Pooled p50 of the same seven laps (FINDINGS.md:474-476) | Follows B1 and B2. Down (inferred) |
| B4 | Jump fall range, `jumpG: [3.2, 6.3]` | `src/validate/limits.js:35-37` | Fitted from replay flights by a tool not in the repo (FINDINGS.md:336-337): the clean flight and the "override dive" | "Cut turbojet main throttle when in the air to decrease pitch down moment" (`CHANGELOG.md:312`), "roll control on steering axis while in the air" (`:320`), jump jack force fixes (`:334`), and the ray change A2-A4 (the car keeps some suction up to 2 m above a road, and keeps it until its own position passes the lip, not 1 m before). Both ends could move; direction unknown |
| B5 | Reach bound, `reach: { downDeg: 10, fallG: 6.5, minTakeoffKmh: 375 }` | `src/validate/limits.js:50-52` | FINDINGS.md:312-313, from measured flights | As B4, plus B1 for the 375 km/h |
| B6 | Suspension stop, `suspensionStopG: 25` | `src/validate/limits.js:9-13` | The CRAZY TEST replay of 2026-10-28, 6,530 frames: the suspension height's plateau from 25 g | "Changed suspension height control system from springrate stiffening to spring perch displacement" (`CHANGELOG.md:325`), driven from Lua (`:340`), new spring, damper and bumpstop setup options (`:296`), soft endstops (`:341`). Unknown direction |
| B7 | Body reaches the road, `chassisG: 40` | `src/validate/limits.js:14-18` | The same replay: the collision box under the mesh in half the frames from 47 g, less about 7 g of line error | B6's changes, plus the stalling factor A5, which cuts and then reverses the downforce as the car sinks. The notes say this "may help to combat loop clipping" (`CHANGELOG.md:319`). Up (inferred, from the stated intent) |
| B8 | `provenG: 90` and `sustainedG: 55` over `sustainedS: 0.5` | `src/validate/limits.js:26-34` | Highest load any track survived, on spikes of 0.1-0.25 s; and the ELYSIUM replay of 2026-10-16: seven passes held 56-62 g, the eighth went through the road | Same as B7. These also depend on the track's own soft-collision block, which the release does not touch (see C) |
| B9 | `wallSwerve: { tiltDeg: 60, sideG: 3, holdG: 1 }` | `src/validate/limits.js:19-25` | One pass in the CRAZY TEST replay: an 85° wall at 819 km/h, a 3.16 g swerve that recovered. `holdG` was inferred even then | Steering and downforce both changed. Unknown |
| B10 | Roll-rate bars, red 1.2144°/m, amber 0.9338°/m | `src/validate/index.js:32-36` | The maximum over a full-speed lap of track B (8,585 windows) | Not a car file number, but it is "the fastest roll a measured lap rode", so it is tied to that lap's speed. Unknown |
| B11 | Clearance over a lower road, `CAR_MARGIN_M = 3.1` | `src/validate/passclear.js:23-25, 39` | The Mach 6's box rode at most 2.42 m over its road on an ELYSIUM lap, at 955 km/h on a crest. The 3.1 itself is the camera's 3 m eye plus 0.1 m | Less downforce and a lower speed pull opposite ways on how high the car rides over a crest. Unknown. The 3 m eye still governs unless the box now rides more than 3.1 m up |
| B12 | "Bank, cup and edge stacked" bar, `STACK_CURL_DEG = 8` | `src/validate/index.js:41-51` | One test drive on TEST 10; the 8° is a judgment between two readings | Suspension changes. Unknown |
| B13 | Apron, `APRON_WIDTH_M = 2.0`, `WHEEL_REACH_M = 0.86`, `WHEEL_FALL_M = 0.31` | `src/export/apron.js:52, 95-99` | One measured wheel excursion | Suspension changes. Unknown |
| B14 | Catch depth, `CATCH_OFFSET_M = 0.3` | `src/export/catch.js:30` | Box clearance of 5-7 cm at 62 g and a tyre squash of about 17 cm | As B7 |
| B15 | Soft road, `SOFT_CFM=0.00005` | `src/export/trackfiles.js:20-37` | Seven helix passes by four cars on ELYSIUM, then one pass on the firmer value | A track setting, but tuned to how these cars sank. As B7 |
| B16 | AI line speed, 300 km/h, constant, full gas | `src/export/ailine.js:31-34, 157, 194` | The middle of the 250-350 km/h band where the platform test's jump holds at both `jumpG` landings | Follows B4. See the AI section below for whether anything reads it |
| B17 | One collider for every car, 2.67 × 5.95 × 0.99 m; bodies 2.20-2.65 m wide | `src/markers/layout.js:42-46` | `tools/kn5.cjs` over the installed cars' `collider.kn5`, 2026-10-09 | The mod's `collider.kn5` is not in the text source. Type A, Fumée and Uniron bodies shrank (A7). Unknown |

### C. Stands

| # | What | Builder | Why it stands |
|---|---|---|---|
| C1 | Mass 850 kg | `src/validate/limits.js:44, 49` | `Source/base/data/car.ini:14` reads `TOTALMASS=850` at both tags. No per-car override in the Mach 6 folder at either tag |
| C2 | The ray starts 0.4 m above the car, points down the car's own up axis, and a miss gives zero | `src/validate/limits.js:39-42` | `script.lua:483-486, 490 (v0.13.0)`: 0.4 m up, pointing down the car, and nothing on a miss |
| C3 | The force is along the car's own up, linear in the speed in the car's XZ plane | `src/validate/limits.js:43-44` | `script.lua:500, 512, 519-520 (v0.13.0)` |
| C4 | No fall of downforce with drift angle is modelled | (none in the builder) | `directionalDropoff = 1.0` at both tags (`script.lua:382 (v0.12.0)`, `:506 (v0.13.0)`). The notes list its removal (`CHANGELOG.md:318`), but the v0.12.0 tag already had it off, and the builder never counted one |
| C5 | Collider box 2.0 m wide, used as the car's width in the stack check (`STACK_CAR_W_M = 2.0`) | `src/validate/index.js:43, 51` | `Source/base/data/colliders.ini:8`: `SIZE=2.0, 0.5, 3.0` at both tags |
| C6 | Closed-tube minimum 9.74 m | `src/validate/index.js:37-38` | Sized to a 3 m camera eye, not to the car. Where the 3 m was read: not found in the builder |
| C7 | `seamP90Deg: 5.9`, `stackedM: 2`, `overheadM: 1`, `steepDeg: 50` | `src/validate/limits.js:53-69` | Measured on reference tracks or taken from CSP's behaviour, not from the car. (`nearEdgeM: 1` at `:64-66` is tied to the ray's old 1 m reach: see A2) |
| C8 | Road width presets, pit lane, pit boxes, grid defaults, slot box ±1.0 × ±2.4 m, marker heights | `src/geom/fonts.js:45`; `src/doc/widths.json`; `src/doc/pitlane.js:34`; `src/core/document.js:304`; `src/markers/layout.js:38-41`; `src/export/markers.js:19, 109` | From reference tracks, or marked "inferred (choices, not measurements)" in the code. Never measured on the car |
| C9 | Grid minimums `rowGapMinM = 6.67 + 1`, `colGapMinM = 2.67 + 0.5` | `src/markers/layout.js:50` | Follow A7 and B17, but the cars got smaller, so the minimums are still enough (inferred) |
| C10 | The launcher names no setup item, no setup index, no controller input and no steering mode | grep of `app/home/*`, `app/home/settings/*`, `src-tauri/src/*.rs` for `CUSTOM_SCRIPT_ITEM`, `SETUP_`, `CONTROLLER_`, `Classic`: not found | So "setup items by hashed ID" (`CHANGELOG.md:302-303`) and the new steering models (`:321-323`) break nothing in it. `src-tauri/src/launch.rs:334, 350` sends `FIXED_SETUP=0` and an empty `SETUP`, so a car loads its own defaults. The default steering model is 1, Classic (`Source/base/data/setup.ini:758-764 (v0.13.0)`; `steer_ctrlr_models.lut:1-3`) |
| C11 | The launcher reads no `data.acd`, `data/*.ini`, `setup.ini` or `script.lua` | same grep; `data.acd` appears only in `world.rs` tests, as a refused file | Nothing to break. It reads `ui/ui_car.json`, badge and skin pictures (`src-tauri/src/home.rs:156-171`), the body kn5 (`world.rs:56`), the sound bank (`:72`) and `extension/car_coordinates.lua` (`:82`, see A8) |
| C12 | Nothing is written into a car folder or a setup | `src-tauri/src/launch.rs:499, 502` write the hub's own `race.ini` and an assists preset in the app's data folder; the game is started through Content Manager (`:386`) | Unchanged by the release |
| C13 | "ABS and TC off (the cars have neither)" | `src-tauri/src/launch.rs:373` | `Source/base/data/electronics.ini:4, 11`: `PRESENT=0` at both tags |
| C14 | `<car>_active` is paired with `<car>` as one car | `app/home/controller.js:127-137` | Works on whatever is installed. The mod ships no `_active` folder at either tag. The hub's Normal / Active choice is a folder choice; it does not know about the mod's new in-car "Active" steering model |
| C15 | AI opponents: up to 31, each given the player's car | `src-tauri/src/launch.rs:34, 335, 353-358`; `app/home/controller.js:65-67` | Unchanged. What the AI cars now do is different (below) |
| C16 | The soft-collision block is required on the road | `src/validate/index.js:116, 438`; `src/export/trackfiles.js:28-37` | Not touched by the release notes. Its tuned value is B15 |

## What each check would say differently if its number moved

| Number | Checks that read it | If it moves |
|---|---|---|
| `downforce.nPerMps / massKg` (0.2353 → 0.1765 m/s² per m/s) | `holds-above` and `no-speed-holds` (`src/validate/index.js:330, 354-364`); `leaves-surface` on an open track (`:373, 381`) and in the lap proof (`:585`); Level's crest test (`src/core/level.js:93, 200`); Close's road-hold test (`src/core/finish.js:160-165`) | Lower: more crests and inverted stretches go red; every "holds only above N km/h" rises; Level and Close accept less |
| `downforceRay.aheadM` | The ray-gap probe's farthest reach (`src/validate/raygap.js:216`); the tube-slot refusal (`src/core/document.js:153, 476`); the pit lane's gap check (`src/export/pitlane.js:142`); the note on every jump (`src/validate/index.js:149`) | At 0 (inferred): only probes 0.1, 0.25 and 0.5 m do any work, so a slit between 0.5 and 1.0 m wide stops being red; an open tube may be held closer to closed |
| `downforceRay.upM`, `lengthM` | The probe ray's start and length (`src/validate/raygap.js:186-199`) | At 2.0: road up to 1.6 m below an edge counts as "road beyond the gap" (today 0.6 m), so more edges become ray-gap reds |
| `vmaxKmh` | Open-track speed (`index.js:183`); the lap sim's cap (`:194`); the curving-away test (`:361`); `finish.js:160`; `level.js:41, 93, 152, 214, 221` | Lower: every load on an open track falls with v²; fewer chassis, sustained and proven ambers; crests hold more easily; a stretch that only holds above a speed past the new top speed turns red |
| `accel` | The ghost lap on a closed track (`index.js:202`); the hotlap run-up (`src/markers/layout.js:67-76, 118`) | Lower: lower lap speeds, so lower loads and lower take-off speeds at jumps; a longer run-up |
| `designSpeedKmh` | Landing ramp length (`src/core/document.js:653`, `src/doc/vocab.js:149`, `src/core/adapter.js:554`); bank finish (`src/core/finish.js:204`); hotlap spawn (`layout.js:118`, `app/markers/index.js:36`); `tools/piecewise.cjs:410` | Lower: shorter landing ramps, a shorter hotlap run-up |
| `jumpG`, `reach` | `checkJump` and `landingRamp` (`src/validate/jumps.js:40-64, 77-89`); `landing-misses-zone` (`index.js:547-551`); the lap's warnings (`:589-590`) | A heavier fall raises the minimum take-off speed with its square root and shortens the flight |
| `suspensionStopG`, `chassisG`, `provenG`, `sustainedG/S`, `wallSwerve` | `on-the-stops` info, `load-on-the-chassis`, `load-above-proven`, `load-sustained`, `wall-swerve` ambers (`index.js:382-391, 94-112`); Level's ceiling (`level.js:200`); the connector's margin (`src/doc/connector.js:161`); the catch layer's default cells (`src/export/catch.js:19`); colours and labels (`app/validate-ui/colour.js:40`, `labels.js:33-34`) | None of these is red. They move where the ambers start |

## What the checker gets wrong today for a v0.13.0 car

The sums use the builder's own formulas with 850 kg, g = 9.81, and 150 in place of 200. They assume the suction is full. Under A5 it is full only at one ride height, so each "150" figure is the best case and the real one may be worse (inferred; the car's ride height in motion is not in the builder).

1. **A flat ceiling.** `index.js:360` gives the speed where downforce alone equals weight: v = g·m / n.
   - At 200: 9.81 × 850 / 200 = 41.69 m/s = **150.1 km/h**. This is what the checker prints as "holds the car only above".
   - At 150: 9.81 × 850 / 150 = 55.59 m/s = **200.1 km/h**.
   - The printed speed is low by a third. It is information, not a red, so nothing is refused either way.
2. **An inverted stretch that curves toward the car (the inside of a loop).** `index.js:359`. Radius 50 m: 61.3 → 65.4 km/h. 100 m: 78.1 → 85.4. 200 m: 95.9 → 108.1. 500 m: 117.5 → 139.2. Small, because the curve does most of the holding.
3. **An inverted stretch that curves away from the car.** `index.js:361` holds only if d² ≥ 4·|κ|·g, with d = n / m. So the tightest radius that any speed can hold is 4g / d².
   - At 200: **709 m** (the builder's changelog says "about 700 m", `CHANGELOG.md:1112`).
   - At 150: **1,260 m**.
   - Between 709 and 1,260 m the checker says "holds above N km/h". A v0.13.0 car holds at no speed. This should be the `no-speed-holds` red and is not.
4. **A crest on an upright road at full speed.** `index.js:373, 381`: the car stays on while g − v²/R + d·v ≥ 0, so R ≥ v² / (g + d·v).
   - At 970 km/h and 200: R ≥ **992 m**. At 150: R ≥ **1,266 m**.
   - A crest between those radii passes and would lift a v0.13.0 car at 970 km/h. The car stays on a 992 m crest only below about **790 km/h**.
   - In general the checker credits the car with 0.0588 m/s² too much per m/s: **1.62 g too much at 970 km/h**, 0.77 g at 460.
   - The downforce figure itself: 6.46 g at 970 km/h becomes 4.85 g; 2.40 g at 100 m/s becomes 1.80 g.
5. **Level and Close build to the same margin.** `src/core/level.js:93, 200` and `src/core/finish.js:160-165` shape crests and closing roads until this hold is ≥ 0 with 200. A road they finish at the margin is past it at 150.
6. **The speed the checker judges at is probably too high (B1, B2).** This cuts both ways.
   - Loads go with v². If the car is slower, the chassis, sustained and proven ambers fire where the car no longer reaches those loads. That errs on the careful side.
   - Jumps go the other way. `checkJump` compares the lap's speed at the lip with the minimum take-off speed. By the builder's formula a level 40 m gap off a 5° lip needs 306 km/h at 3.2 g and 430 km/h at 6.3 g; the 81 m gap with a 14 m drop off a flat lip needs 309 and 433 km/h. A jump the checker calls clear at the ghost lap's speed can be short for a slower car. It is a warning, not a red, and free jumps are not computed at all (`index.js:522-526`).
   - The reach bound assumes a take-off of at least 375 km/h (`limits.js:52`). At 100 m it allows a 47.0 m drop.
   - Landing ramps are sized at 460 km/h (`document.js:653`). A slower car lands earlier on the ramp, which is still road, if it clears the lip.
   - The curving-away test at `index.js:361` uses 970 as the top speed. A stretch whose lowest holding speed lies between the new top speed and 970 passes wrongly.
   - The hotlap run-up: the old table needs 352 m to reach 460 km/h and 2,511 m to reach 970. If the table fell, the spawn puts the car at the line below the speed it names.
7. **The ray-gap check describes a ray the car no longer has (A2, A3).** The check still finds slits and missing triangles, and those are still holes. What changed:
   - The car loses the road when its own position passes an edge, not 1 m before. The text at `index.js:132` and `raygap.js:4-6` is wrong on that.
   - The 1.0 m probe reach and the tube-slot refusal (`document.js:476`: "a slot under 1 m … which the car's downforce ray falls through") rest on the 1 m offset. With no offset the 1 m has no source in the car (inferred). A narrower rule might do; these files do not say what width a v0.13.0 car's ray falls through.
   - The probe looks 0.6 m down. The new ray reaches 1.6 m below the car's position and fades over that distance, so a step down the checker reads as "no road beyond" still gives the car some suction.
8. **The jump note** (`index.js:149`) tells the user the downforce returns in one step at the landing. It now fades in from 2 m (A6).
9. **Tests that pin the old numbers** and would need new expected values if A1-A4 are applied: `test/validate_fullspeed.test.js:48-62, 75, 89` (6.46 g, the R 3000 m and R 600 m crests, 41.7 m/s); `test/validate.test.js:51, 218-220`; `test/validate_raygap.test.js:14, 77`; `test/validate_raygap_lean.test.js:23, 59-78`; `test/export_apron.test.js:247, 263, 327`; `test/export_pitinfill.test.js:66`; `test/validate_speed.test.js:79-100`; `test/validate_chassis.test.js:54, 75`; `test/validate_sustained.test.js:77`; `test/validate_load_mutation.test.js:19-25`. For A7: `app/test/core-spawns-ui.test.js:94-139`, `app/test/core-spawndrag.test.js:205-308`.

## AI cars

- The export writes one AI file, `ai/fast_lane.ai` (`src/export/fromwords.js:441`): version 7, no grid (`src/export/ailine.js:224`), on the floor centre (`fromwords.js:377`), one constant speed with full gas and no brake (`ailine.js:194`), with `sideLeft` and `sideRight` as the distance along the surface to each edge (`ailine.js:83`).
- Not found in `src/`, `app/`, `src-tauri/`: `pit_lane.ai`, `ai_hints.ini`, a track `ext_config.ini`.
- A track that goes vertical gets no AI line at all (`fromwords.js:108`).
- The builder's README says AC accepting the line's speeds was never checked (`README.md:196`).
- The v0.13.0 opponent driver is new (`Source/base/data/script_opponent.lua`, absent at v0.12.0; switched on at `Source/base/data/script.lua:217 (v0.13.0)`). It reads the track's spline position (`script_opponent.lua:194`) and the spline's side widths (`:387`), casts rays at the road (`:203, 282`), and sets its own speed from curvature with a 1,000 km/h cap (`:24, 305`). So it uses the builder's line and side widths and does not need the 300 km/h field (inferred from `:305`).
- The release notes' phrase "correctly configured tracks" is not explained in `CHANGELOG.md`, `README.md` or `Reference/` at v0.13.0. Not found. What a track needs beyond a spline with sides is therefore unknown from these files.
- The side widths the builder writes run up the walls. The opponent keeps cars inside a share of that width (`script_opponent.lua:29, 507`). Whether that puts AI cars on the walls was not tested by anyone here.

## What the builder's documents say about the car

- `README.md:124`: loads are checked "at the car's top speed, 970 km/h". B1.
- `README.md:198-199`: "the checker judges every track against the Mach 6 … Other cars, T-180 or not, are not modelled; their own setups are not read." Still true; says nothing about a mod version.
- `README.md:155`: "The road carries the T-180 soft-collision setup." C16.
- `CHANGELOG.md:1112`: 200 N per m/s, 6.5 g at 970 km/h, 97 km/h as the slowest inverted hold on one track, about 700 m. A1 and sum 3.
- `MAP.md:202`: a car length of 5.60 m, "the median of the T-180 models on disk", used to scale the hub's scenery. Cosmetic; follows A7 and B17.
- `MAP.md:135`, `CHANGELOG.md:371`: the `_active` pairing. C14.
- No document names a mod version. The builder does not record which release its numbers were measured on; "v0.12.0" comes from the task, not from the repo.

## A date

The mod's own changelog heads the release "v0.13.0 - 2026/12/24" (`CHANGELOG.md:288 (v0.13.0)`).
