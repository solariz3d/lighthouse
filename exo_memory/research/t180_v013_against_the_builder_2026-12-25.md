# The new T-180 release and the new CSP, against the builder, the AI driver and the big-map plan (Third Place, L, 2026-12-25)

**HIS, 00:45:** "compare the newest release of ohyeah t-180s to the current we built our whole track builder around, as well as the ai driver to see if anything needs to change, feel free to swarm a little bit, but you get what I mean right, maybe do research into the projects"
**HIS, 01:05:** "we also should tie in CSP and how the new versions runs vs the old csp and old t-180s"
**HIS, 01:09:** "the reason i am asking this, is because we came up with this idea, if we cannot fully optimize the world to load into assetto, we can use the newer csp, and make our own app for CSP that somehow bypassing the bullshit in assettos ancient engine, black magic type shit, look into the plan where ever it is saved currently"
**HIS, 01:14:** "is it possible we can utilize the native kn5 streaming, and then if it isnt enough, make our own app that goes beyond that for godlike optimization"
**HIS, 01:16:** "wait for the two general agents to come in, take everything we have learnt, and do one more pass with a small swarm to help us with our findings, when that is done, push all of it to the lib"
**HIS, 01:41,** on a risk I had named in the builder's export: "but you dont even know for sure u are inferring"

## How this was read

- The car mod's text source, from its public repository at three points: tag v0.12.0 (0cba88b), tag v0.13.0 (431aa8e), and its head three commits later (484bb5d). Also the shared base as it stood on 2026-12-04 (931d883), which our AI driver was built from.
- The builder at commit 29eb311e, read only.
- Both versions of the shader patch as they sit on L: 0.3.1 (build 4302) installed, 0.2.11 (build 3465) kept in the librarian's backup. Each carries its own scripting kit and default settings.
- Eight readers, one piece each: pages 01 to 08 in `t180_v013_against_the_builder_2026-12-25/`. Then a second look by three more: `second_look/11_critic.md`, `12_what_was_missed.md`, `13_numbers.md` (its sums script is kept on the private side). Every number below has its file and line in one of those.
- **Nothing was started.** No game, no builder test, no run. Everything here is from files and web pages. Section 7 lists what only a run can say.
- **This is the second version of this page.** The first was written before the second look, and the second look found it wrong in several places. Section 8 says what the first version claimed and what replaced it.
- What I opened myself: the downforce block at both tags (`Source/base/data/script.lua:377-386 (v0.12.0)`, `:478-556 (v0.13.0)`) and the line that sets where the new script takes its position from (`script.lua:7 (v0.13.0)`); the jet block at both tags; `car.ini:12, 14` and `colliders.ini:7-8`; the scripting kit's lines for a car's position, for adding a driving surface and for loading a model (`extension/internal/lua-sdk/ac_car_cphys/lib.lua:4630-4633, 10142-10146 (0.3.1)`, `ac_track_script/lib.lua:9764-9768, 11086-11093 (0.3.1)`); the patch's own lines on streaming, on stripping physics data and on late walls (`extension/config/general.ini:151, 352, 354 (0.3.1)`); the builder's `src/validate/limits.js` whole and the heads of `src/export/apron.js` and `src/export/catch.js`; his words at `briefs/t180_export_ai_line.md:140`; pages 03 and 11 whole.

## 1. What changed in the car

| What | v0.12.0 | v0.13.0 | Page |
|---|---|---|---|
| Downforce strength, N per m/s of speed | 200 (160 for the Mach 4 and Uniron) | 150, every car | 01 |
| Where the ray that feels for the road starts | 0.4 m above the model's origin, and 1 m ahead of the car | 0.4 m above the physics body's own position, with nothing ahead. The position it is taken from changed in the same commit that added the cut-off below | 01, 11 |
| How long the ray is | 1 m | 2 m | 01 |
| Where the downforce lets go | fades from a reading of 0.5 m, gone at 0.9 m | fades from 0.5 m, gone at 2.0 m | 01 |
| Squashed onto the road | no change | below a reading of 0.5 m it is cut; zero at 0.4 m; under 0.4 m it turns to a push away from the road, full at 0.3 m. AI cars stop at zero | 01 |
| Mass | 850 kg | 850 kg | 02 |
| Mach 6 size | wheelbase 3.43 m, track 1.8 m | the same | 02 |
| Cars that shrank | | Type A and Fumée (wheelbase 3.43 to 3.04 m, track 1.8 to 1.6 m), Uniron (3.29 to 3.12 m), Mach 4 (3.43 to 2.76 m, not in the changelog) | 02 |
| Piston engine, Mach 6 peak torque | 820 Nm | 432 Nm, and the boost the jet feeds it is lower | 02 |
| Jet, Mach 6 multiplier | 1.5 | 3.15 | 01, 02 |
| Afterburner | 2,500 N | 6,000 N, times 0.6 when the car points straight | 01 |
| Jet heat | with the override held the jet overheats in about 13 s and loses the burner | at speed it does not overheat | 13, 11 |
| Jet in the air | no change | the main throttle target is halved with no wheel load; the override and the corner pedal's burner are not | 01 |
| In the air | no roll control | the stick rolls the car; still no pitch control but the jet | 01 |
| Jump jacks | any tap shot the rod to its full length | a tap barely moves the rod; the push grows with how long the button is held. A new push and damping law at the shoe. Nobody worked out a jump height | 01, 13 |
| T-180 tyres, aero tables, gear lists, rev limits | | unchanged (the protocars' tyre curves and the Mach 4's tyre size did change) | 02, 11 |
| Final drive as shipped | Mach 6 2.571 | 2.625 (three other cars also moved) | 02 |
| New cars | | S-125 (shorter, no jet, a small thruster; geared top about 568 km/h) and Type R (a small Uniron, no jet, ordinary steering) | 02, 12 |

Three places where the release notes and the code do not agree:

- "Removed synthetic downforce dropoff with increasing drift angle": it was already switched off at v0.12.0 (`script.lua:382`).
- "stalling ... under high vertical G load": the code goes by how close the body is to the road, not by g (`script.lua:493 (v0.13.0)`).
- "Cut turbojet thrust when not drifting by up to 40%": the cut lands on the afterburner and on the value the car reports; the main jet force is put into the car uncut (`script_turbojet.lua:137-141 (v0.13.0)`).

The rescale he was told about months ago ("cars will be slower and smaller scaling, which means the tracks will be bigger", `briefs/t180_unmakeable_shapes.md:117`) did not happen across the board. Four cars are smaller. The Mach 6 is the same size and weight.

**How much downforce the car really gets: likely about 40% less, not 25%.** (11, section 2a; inferred, to be read in the game.)

- The old script took the car's position from a structure whose position is the model's origin, by the kit's own words, and the model sits 0.4 m under the physics body (`car.ini:12`). So the old ray started at the body's centre and read about 0.40 to 0.455 m at rest: the old car had the full 200.
- The new script takes it from the physics structure, whose position follows the physics body. The kit does not say more than that. If it is the body's centre, the new ray starts 0.4 m above it and reads about 0.80 to 0.855 m at rest, and the car gets about 115 to 120 of the 150. The cut-off distances then line up with the collider box meeting the road, which is what the author's comment says the cut-off is for.
- At 970 km/h that is 6.46 g down to about 3.7 to 3.9 g.
- The reading that settles it: the car's live downforce value divided by 150 times speed, on a flat. About 0.76 to 0.80 means this is right; 1.0 means the car gets all 150; 0.55 or less means the other reading.

**Top speed: the 970 is a gearing ceiling, and it did not move.** (11, section 2b.)

- His own words, 2026-12-03 05:30: "the gear ratios can push the mach 6 to the 970kmh, but standard ratio it caps out at 646".
- By the files: the rev limit in the tallest gears the setup offers (sixth 0.769, final drive 2.000) gives 971 km/h; the standard gears give 651. The limit, the gear lists and the tyre file are the same at both tags. (The tyre-growth rule in that sum is from the critic's knowledge of the stock game, not from these files.)
- What changed is the push at that speed. On gas alone: about 8.1 kN on the old car, about 5.5 kN on the new; it may not reach the ceiling. With the burner held: about the same total, and far more of it on the jet, so the jet may now carry the car past the limiter, which by his words the old one did not.
- No figure for a new top speed is supported. See section 8.

**Push and grip at 460 km/h** (02 and 13, an estimate, with the jet fresh and no traction limit): about 45% less push without the burner and about 21% less with it. Cornering force about 10% less if the car gets the full 150, and more than that if it gets about 115 (11).

## 2. The builder

All of this is in page 03, with the builder's file and line for each; the critic's checks are in 11.

**States something the new files contradict:**

- Downforce 200 (`src/validate/limits.js:49`). Now 150, and likely about 115 to 120 at ride height.
- The whole downforce ray (`limits.js:42`): 1 m ahead, 1 m long, gone at 0.9 m, full within 0.5 m. Now nothing ahead, 2 m long, gone at 2 m, cut below 0.5 m, and started from a different point. The gap check (`src/validate/raygap.js:186, 216`), the tube-slot rule (`src/core/document.js:153, 476`) and the pit lane's gap check (`src/export/pitlane.js:142`) rest on the old 1 m.
- A landing is described as downforce coming back in one step (`src/validate/index.js:145-149`). It now fades in from 2 m.
- The longest body is held as 6.67 m, from the Fumée and Type A (`src/markers/layout.js:46`). Both shrank. Their new length is not in the text source.
- The hub reads each car's `flame` block (`app/home/world/themes/turbine.js:94`). It is `plume` now, with other fields.
- The launcher finds T-180s by "t180" in the id, tag or name (`src-tauri/src/home.rs:140`). It misses the S-125 and the Type R.
- The hub pairs `<car>_active` with `<car>`. The mod ships no such folder, the project those came from was not found on the public web, and none is installed on L (12).

**What the checker would say wrong today**, by its own formulas with 850 kg (sums re-done in 13 and 11, and by me):

| Case | at 200 | at 150, if the car got all of it | at about 115 to 120, the likely figure |
|---|---|---|---|
| A flat ceiling holds the car above | 150 km/h | 200 km/h | about 250 to 261 km/h |
| The tightest inverted stretch curving away that any speed can hold | 709 m radius | 1,260 m | about 1,970 to 2,140 m |
| The tightest crest at 970 km/h | 992 m | 1,266 m | about 1,520 to 1,570 m |
| Downforce at 970 km/h | 6.46 g | 4.85 g | about 3.7 to 3.9 g |

On a ceiling, a crest or a road curving away the car is light and rides high, so the last column is the one to plan by. Between the old figure and the new the checker says "holds" where the new car lets go. The Level and Close tools shape roads to the same margin.

**Measured by driving the old car on the old patch, so unknown now:** the acceleration table, design speed 460, the jump fall range 3.2 to 6.3 g and the reach bound, the suspension stop at 25 g, the chassis line at 40 g, 55 g sustained and 90 g proven, the wall swerve, the roll-rate bars, the apron and catch sizes, and the soft-road value. Page 03 lists them, each with the lap or replay it came from. The 970 is of another kind: a gearing ceiling of his tallest tune (section 1). The acceleration table above 612 km/h only fits the files with that taller gearing (13).

**Stands:** mass 850 kg; the collider box (2.0 m wide); the ray's direction; the launcher, which names no setup item and writes nothing into a car.

The checker knows one car. Its one profile is read in 29 places across 12 files (12). The builder does not record which release its numbers were measured on.

## 3. The AI driver

Two things are called that. Pages 04 and 05.

**Ours** (parked at his word, 2026-12-09 01:15: "how about lets park the ai work"). It is a changed copy of the mod's opponent script as it stood in September, in its own car folder. It stood at 101.0 s on [L-S2] at pace 0.70 against his 88.5 s; the gears step did not pass and the landing was not started.

- The file it was built into was rewritten from 2026-12-10 ("New approach to opponent modeling", 6c138e7): 354 lines when we forked, 472 after that commit, 682 at the release. The steering and drift controllers, the look-ahead points and the per-wheel forces our edits hung on are gone. By the record it cannot be carried over by patching; its own code is not on L to check.
- AI cars get no jump jacks, no controls and no steering controller in the released code. Ours jacked.
- Moved under it: the jack law, jet thrust and afterburner, the jet halved in flight, the downforce and its ray, roll from the stick, engine torque, final drive, and the drift angle where the jet starts to help (20 to 30 degrees).
- Same: forceless tyres, tyre curves, mass, wheelbase, steer lock, the jack rod, both buttons, the flight stabilizer item, the gear lists.
- The early builds (car7 to car12, the 99.5 s one among them) ran on the mod's head of 12-04. Its shared physics differs from the release in five files only (11). Car14 onward ran on his installed v0.12.0.
- Every measurement of his own driving is of the old car on the old patch.

**The mod's own** (released with v0.13.0, marked work in progress). It is still a scripted body: tyres forceless, the car pushed by one force, one torque and four hub springs. So his line of 12-07, "it broke my heart that it wasnt really the t-180s", is true of this one too.

- It picks speed from how sharply the AI line curves and a braking scan. Its drift angle is a pose, 5 degrees per g. It holds on the brake until the session starts.
- It does not handle other cars, pits, walls, jacks or jumps.
- "Correctly configured tracks" is explained nowhere. From the code a track needs: an AI line; sane left and right side distances on it (it aims at the middle of the two, along a straight sideways line, not along the surface); a road mesh under the line, between 0.5 m under and 5 m over the surface; the surface within about 45 degrees of the way the car is already standing; a smooth line. It does not read the line's speed field.
- The builder's line fits that on paper: `ai/fast_lane.ai` with side distances (`src/export/ailine.js:83`). To try: the side distances the builder writes run up the walls, and a track that goes vertical gets no line at all (`src/export/fromwords.js:108`).
- Loose ends in the release: the AI's main jet is always halved through a value that is never set (`script.lua:246`); it casts 25 rays every physics step per car, against 5 for a player's car (13).

## 4. How the car is driven

Page 06; what is one reader's inference is marked (11, section 3).

- **Saved setups.** Script items are found by a hash of their name now; the author's commit says "This WILL break existing setups". What the patch does with an old entry that matches nothing was not seen. What his own setups hold is his and is not on this page. The flight stabilizer is untouched.
- **Classic is the same law.** Two changes: the steering fades in over a second after a reset, and setup values are read every step.
- **A fresh car starts on Classic.** The room measured the rule on 2026-12-03: a default car's script got the raw default number (`handback/p-d693-p4-airrun-B_2026-12-03.md:88-97`). That was an AI-slot car on the old patch; one look at the setup screen closes it.
- **The corner pedal is softer.** The afterburner came in at about 35% pedal; now about 77%.
- **The nine control names are unchanged.** That his saved bindings carry over is inferred; the newer patch reads that file differently. Three new names serve the Active twin-stick controller only.
- **For a recorder:** the car now publishes 23 live values (jack charge, force and position, jet throttle, afterburner, drift angle, downforce, corner pedal). None of this existed before. The override button itself is not among them.
- **Old replays** may lose their extra car data, because the replay layout changed (inferred from the patch's wiki).

His plan of 2026-12-05 04:34 covers this: "when the new release comes out, we will do a revise of classic to see if anything changed, and then attack the modern controller to see how much transfers over."

## 5. The patch, old against new

Page 07. The real distance is 0.2.11 to 0.3.0; 0.3.1 is a small release after it.

**From the car mod's author, to him directly, relayed 2026-12-25 01:07** (the words are on the private side): v0.13 needs nothing newer from the patch than v0.12 did; the final 0.3.0 and later versions are fine to use; v0.13 was tested on 0.3.1; it still runs on 0.2.11; he has heard that jump landings are less consistent on the newer patch; the new suspension options are meant to help tune landings.

| Cars | Patch | What is known |
|---|---|---|
| old | old | Loaded. The one surviving log shows no script error. |
| old | new | Every call the old cars make is still in the 0.3.1 kit. A preview of 0.3.0 was tried on 2026-09-03 and crashed in a Lua app, not in the cars. The final 0.3.x was never run with them. |
| new | old | The author says it runs. The files add three gaps: one line that runs for every car at load and was changed after the release for this patch; two values used only by AI cars that the 0.2.11 kit does not have; and a field the S-125's thruster reads every step that the 0.2.11 kit does not have. |
| new | new | Every call is in the kit and the author tested it. Never started on either machine. |

**The fourteen old crash reports** (12). Thirteen end in the game's own AI-line loader. Seven were on three builder tracks, on three dates, each matching a dated fix in the builder's `src/export/ailine.js`: the cause was point positions, not the file's layout. Six were on the car author's own test track, whose AI line on L is not the file he shipped: his original sits beside it as a backup, the two differ, and the live one was written on the first crash day. The fourteenth is in the main loop, cause not found.

**What changed in the patch that could sit behind the landing rumour.** None of the patch's notes mentions landings. Candidates from its notes and its default settings: an extra tyre contact option went from off to on, and these cars qualify for it; a clamp on mesh colliders is on and contact stiffness changed; the physics thread and its timing were rewritten. A wheel-joint repair also changed, but these cars switch it off themselves at both tags (11). Each default can be put back one at a time.

From reading only: his own car's script should cost less per step; each AI car much more.

## 6. The big-map plan on the new patch

The plan is `research/assetto_big_map_by_patch_2026-12-24.md`, from his idea of 12-24 13:27, with the test in `loop/map_first_assetto_test_2026-12-24.md`. It stopped on one open line: build for 0.2.11 and let the streaming trial wait, because the newer patch did not yet carry the cars and the author had been asked. The author's answer above closes that line, and both machines have 0.3.1. Page 08.

**His question of 01:14, the order: built-in streaming first, our own script beyond it. Yes.**

- **Built in.** `extension/config/general.ini:354 (0.3.1)`: "Allow KN5 streaming (generates cache files on first launch, but speeds up subsequent launches; works on configured tracks only, experimental)". Not in 0.2.11. The track carries a `[KN5_STREAMING_...]` section naming which files and meshes stream.
- **Our own.** A track's script loads with the track through a `[SCRIPT_...]` section in the track's settings, so nothing else is installed. Loading and dropping drawn pieces is in both kits. Building meshes in the background and telling the patch a piece is hidden are in the 0.3.1 kit only.
- **They do not meet on the same ground.** The patch's own page says streamed meshes "aren't visible to things like Lua API" (read on the web by 08, not in a file here). A piece of the world is streamed by the patch or handled by our script, not both.

**What is a wall and what is only untried** (corrected by 11):

- The driving mesh loaded from the track's own model files cannot be unloaded by any call found, and the built-in streaming loads it whole.
- But a surface a script adds to drive on comes back with a handle that removes it (`physics.addTrackSurface` returns a disposable, in both kits). So on paper: a small driving mesh at load, and the script adding and removing surface near the car. Untried. Open: its cost (the kit still says "Currently, causes a huge lag"; the 0.3.0 notes say that was fixed for low-detail surfaces), the leave the track must grant a script for physics, and that the AI line and start spots need their ground at load.
- Copies of one model share memory, by the kit's own note ("copied here (with sharing of resources such as vertex buffers)"). What was not found is a call that draws many copies in one go.
- Hiding things behind rock is done with occluder boxes, walls or a mesh; the mesh kind needs a culling option that ships off in both versions. The plan had the wrong key name.
- Whether dropping a piece by script gives the memory back is still not known.

**What it asks of players:** patch 0.3.0 or later, while the cars need only 0.2.9. The patch's download page labels 0.2.11 "recommended", 0.3.0 "buggy" and 0.3.1 "untested". The cache is built on each player's machine at first start and again when they change some graphics settings (the patch's page, through 08). A server can demand a least patch build (12).

**Not found:** where the cache is kept and how big it grows; whether streaming or a track's own script works online or in replays; any public track that streams.

**The builder's own exported tracks on the new patch: questions, not findings.** His catch of 01:41 stands: I had named a risk here from one line of the patch's notes. What the patch's own files say, and no more:

- `general.ini:352 (0.3.1)`: "Strip unnecessary data from physics meshes", now on, was off. Read plainly, it trims data from collision meshes; it does not say it removes any.
- `general.ini:151 (0.3.1)`, new: "CSP pauses and waits for physics surfaces to get ready. They have to be ready for AI spline and spawn points to load properly, but it only applies to horizontal surfaces, not to the walls. With this option active, CSP will only wait for horizontal surfaces and let walls to load later." On his tracks the road is a wall in places. Whether the patch means steep ground or only meshes named as walls, it does not say.
- New hidden settings for how the AI line's normals are computed (12, inferred from the key names): the code that crashed on old builder tracks may not be the code that runs now, in which case three of the builder's AI-line rules were tuned against code that is gone.
- The two builder pieces that matter here are different things. The **apron** (`src/export/apron.js`) is the strip outside the road's edge that catches a dropped wheel; it is drawn and driven as it is, the same kind of mesh as the road. The **catch** (`src/export/catch.js`) is a second surface 0.3 m under the road on the heaviest stretches; it is driven on and not drawn, the only such mesh the builder writes.
- A builder track writes no settings folder for the patch and names no patch version it needs.

## 7. What only a run can say, in the order it matters

1. **Does it start.** One Mach 6 on the new pair, on a track nobody has changed. Not the car author's test track as it sits on L (section 5), unless his original AI line is put back first. Read the build line, the two script-ready lines, any error naming the car's files.
2. **How much downforce the car really gets:** the live downforce value over 150 times speed, on a flat, a crest and a ceiling.
3. **Does it still reach the gearing ceiling,** on gas alone and with the burner, in his tallest gears; and a new acceleration table.
4. **Landings:** the same jump, car and setup, ten passes or more; touchdown speed, bounces, travel, the spread. Then with the patch's changed defaults put back one at a time.
5. **A builder track on 0.3.1:** does it load, does the AI line load, drop a wheel onto the apron, and look for the catch in the patch's collision view.
6. **The setup screen:** which steering controller a fresh car shows, and what an old setup file looks like when loaded.
7. **The mod's opponent on a builder track:** one car, then a grid; errors, and physics running late.
8. **Streaming:** the plan's own trial, both arms on 0.3.1. Then one driving surface added and removed by script, for its cost.

There is no reading of physics load or of landings from the old pair, so "worse than before" needs the same run once on the old pair too.

## 8. Where I was wrong, and what the second look changed

**Said to him, and wrong or too strong:**

- 01:06: that the author was "still testing on the old CSP" and 0.3.1 was the untested one. Read off one commit title and a download page's label. The author tested on 0.3.1.
- 00:58: that one lap "with his debug readout on" would give the ride height. That readout is closed on a release car. The live downforce value does the job.
- From 00:58 on: the downforce as "a quarter less". Likely about 40% less at ride height, because the ray's starting point moved too.
- 01:04 and 01:37: a top speed of "1,100 to 1,280" and then "about 1,225". The first came from a reader who scaled the 970 by an assumed law; the second from a balance that gave 789 for the old car's known 970. The 970 was never a jet number: it is the rev limit in his tallest gears, which he had said himself on 12-03, and a reader had quoted it.
- 01:14 and 01:22: that the ground cars drive on "can't be unloaded, by us or by CSP's streaming", and "no cheap copies". True of the mesh loaded from the track's files only; a surface a script adds can be removed, and copies share memory.
- 01:39: that the builder's catch layer was "the piece most at risk" from the new patch. An inference on a reader's inference from one line. He caught it at 01:41, and he had read it as the apron, which is a different piece and is ordinary road.
- 01:07: "a jack tap no longer gives near-full force". The old tap gave near-full force for an instant, which was enough to shoot the light rod to full length; the plain statement is about the rod, not the force.

**What the first version of this page said, and what replaced it:**

| First version | Now |
|---|---|
| The new ray is "straight down from the car's own position"; "the ray's height" stands | The point the 0.4 m is added to changed (section 1) |
| "the full 150 as the best case" in the sums | A third column at about 115 to 120 |
| "the same files point to a top speed above the 970" | The 970 is a gearing ceiling that did not move |
| Top speed 970 listed as "measured by driving, so unknown" | Reproduced from four file values that are unchanged |
| "354 lines to 682" at the rewrite | 354, then 472, then 682 |
| "does not handle ... the start" | It holds on the brake until the session starts |
| "Saved setups lose every script setting", "All nine bindings still work", "Old replays lose their extra car data", stated flat | Marked as one reader's inference |
| The default controller "open" | Classic, by the room's own measurement |
| old cars on the new patch: "Never run" | A preview was tried in September |
| new cars on the old patch: two gaps | Three |
| Four landing candidates | Three; the wheel-joint repair does not reach these cars |
| "The mesh that cars drive on cannot be unloaded"; "No cheap copies" | Section 6 |
| "the new model loader is mandatory and strips physics meshes" as a risk to builder tracks | The patch's own words, as questions |
| The thirteen crashes "not yet tied to any track" | Seven on builder tracks, explained; six on a changed test track |

**Where the readers disagreed** (11, section 4): what the 970 is (02 against 05); where the ray starts (01 against 03); whether one field exists in the old kit (06 against 07); who runs the line that was fixed after release (06 against 04 and 07); whether a 0.13.1 release exists (06 against 04: it does not); the tyre-contact engine (07 against 08). The critic's page says which side the files take in each.

## 9. Not done

- Nothing was run.
- The builder's `docs/` folder and the measuring tools its comments cite are not in the repo at this commit, so the source of each measured number is the comment's word.
- The cars' model files are not in the text source: no body or collider-mesh size was read.
- Our AI driver's own code is not on L; page 05 is from the record.
- The second look did not re-check the web sources, the game's log folder or his saved patch settings.
- The critic's own inferences are marked in its page: where the physics body rides, that the new position is that body's centre, the tyre-growth rule, the heat sums.
