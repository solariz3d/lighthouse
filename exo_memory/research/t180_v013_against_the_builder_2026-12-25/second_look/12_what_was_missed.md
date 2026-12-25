# What the eight readers missed (second look, 2026-12-25)

Read only. Nothing was started: no game, no launcher, no builder test. The builder is at commit 29eb311e. Three marks are kept apart all the way down:

- **FILE / DOC / LOG**: a file on the machine, CSP's own documentation page, or CSP's own release notes says it.
- **REPORTED**: other people say it.
- **INFERRED**: I worked it out. Not checked by a run.

"Not found" always comes with where I looked.

## The short list: what would change what gets done first

1. **The "known track" for the first start is not a clean one.** Six of the thirteen AI-line crashes happened on the car author's own T-180 test track, and the AI line in that folder on this machine is not the one the track shipped with (section 2). A first start of v0.13.0 on 0.3.1 on that track can crash for a reason that has nothing to do with either new version.
2. **The other seven AI-line crashes are all builder tracks, and each cluster matches a dated fix already in the builder's AI line writer** (section 2). They are explained. They are not open.
3. **The function that crashed is probably not the one 0.3.1 runs.** 0.3.1's default settings switch the AI line's normals to CSP's own code (section 1c). So the builder's "no AI line on a road that goes vertical" rule and its two guards were measured against code that may no longer run. Both ways are open: the guards may be unneeded, or the new code may have other limits.
4. **The builder writes one mesh that is driven on and never drawn** (the catch under loaded road). That is the one mesh where "strips physics meshes" and "physics-only" meet (section 1a).
5. **The S-125 cannot use what a Mach 6 track asks at the top end**, and has no way to pitch in the air at all (section 4).
6. **An old saved setup loses its script items** (section 5). They are re-entered by name in the setup screen.
7. **The `_active` project was not found on the public web**, and no `_active` car is installed on this machine (section 3).

---

## 1. What the builder writes, against what CSP 0.3.x expects

What an exported folder holds (FILE, `src/export/fromwords.js:430-446`, `src/export/trackfiles.js:226-239`): one KN5, `models.ini`, `data/surfaces.ini`, `data/map.ini`, `map.png`, `ui/*`, `ai/fast_lane.ai` (left out when the road goes vertical), and the builder's own marker file. **No `extension/` folder, no `ext_config.ini`, no track script** (FILE, `src/export/layouts.js:20-21`: "this exporter writes none today"). So nothing in a builder track can ask for streaming, declare a script, or set a CSP track option. Everything below is about CSP's defaults acting on a plain track.

### 1a. The KN5, and "strips physics meshes"

**What CSP says.** Two lines, and no more:

- LOG 0.3.0: "New KN5 loader is always active, physics meshes data stripping enabled by default".
- FILE `extension/config/general.ini:352 (0.3.1)`: `STRIP_PHYSICS_DATA=1 ; Strip unnecessary data from physics meshes`. In 0.2.11 it was `0` and marked "only with ENABLED" (`general.ini:216 (0.2.11)`).
- The loader's own switch is gone: `ENABLED=1` (`general.ini:211 (0.2.11)`) became a commented-out `; ENABLED2=1` (`general.ini:347 (0.3.1)`). 0.2.11 already ran the new loader by default, so for him the loader is not new. The stripping is.

**Not found:** which data is "unnecessary", and how CSP decides a mesh is a physics mesh for this purpose. Looked in: the 0.3.0 and 0.3.1 notes, the KN5 streaming page, the three track-physics pages, the installed `general.ini`, and a web search for the setting's name.

**What the builder writes, sorted by that question** (FILE):

| Kind | Names | Drawn? | Where |
|---|---|---|---|
| Driven on and drawn | `1ROAD_…`, `1ROAD_…_chunk_n`, `1GRIPnnn_…`, `1ROAD_PIT_…`, the apron's `1ROAD_…`, and in a test export `1WALL_T180_END` | yes | `src/export/acready.js:267-275`, `src/export/gripkeys.js:4-7`, `src/export/pitlane.js:131`, `src/export/fromwords.js:96-104` |
| **Driven on, never drawn** | `1ROAD_CATCH_…` | **no** (`visible: false, renderable: false`) | `src/export/catch.js:33, 69` |
| Drawn, not driven on | `UNDERSKIN_…`, paint, markers | yes | `src/export/apron.js:474`, `src/export/underskin.js:420` |

Every vertex the writer puts down has position, normal, UV and tangent, 44 bytes (FILE, `src/export/kn5write.js:86-93`). Indices are 16-bit, so a mesh holds under 65,536 points (`kn5write.js:96-97`).

**What it means for a road named for physics (INFERRED).**

- The `1ROAD_…` naming is the game's own: a digit, then a surface key from `surfaces.ini`. CSP's settings state the scheme: "<digits><surfaceType>[more digits][the rest]" (FILE, `general.ini:203 (0.3.1)`, the same in 0.2.11 at `:153`). A name that does not fit is taken for a wall.
- The only data a physics mesh does not need is what drawing needs: normals, UVs, tangents. For the catch mesh, which is never drawn, losing them costs nothing.
- For a road that is both driven on and drawn, stripping the drawing data would break how it looks. Every stock track has roads like that, so I do not expect CSP strips the drawn copy. That is a guess from how common the case is, not from a CSP line.
- Stripping happens in memory at load. Nothing says it rewrites the file. The builder reads its own KN5 back from disk (`src/export/fromwords.js:367`), so its own check is not touched.

**To try:** one builder track that has a catch (a track with a load-sustained stretch), on 0.3.1, with `[NEW_KN5_LOADER] STRIP_PHYSICS_DATA` at 1 and then 0. Does the road draw the same; does the catch still stop a body. CSP's debug option to draw track physics meshes (LOG 0.3.0, read by reader 08) shows whether the catch is there.

### 1b. Walls: late, or not at all

**What CSP says.** FILE `general.ini:151 (0.3.1)`: `POSTPONE_WALLS_INIT=1`, "Do not wait for walls to be ready (during loading, at some point CSP pauses and waits for physics surfaces to get ready. They have to be ready for AI spline and spawn points to load properly, but it only applies to horizontal surfaces, not to the walls. With this option active, CSP will only wait for horizontal surfaces and let walls to load later.)". The key is not in the 0.2.11 file. LOG 0.3.0 also has: "Test Pad track no longer breaks with `Do not wait for walls to be ready` experiment".

**Not found:** how CSP tells a "wall" from a "horizontal surface": by the mesh's name, or by which way its triangles face. Looked in the same places as 1a.

**What the builder writes.** A builder road's walls are not separate meshes. The half-pipe's sides, a banked wall, a loop and a ceiling are all part of the road's own cross-section and carry the road's name, `1ROAD_…` (FILE, `src/export/ailine.js:31-42`, `src/export/acready.js:267-275`). The only mesh with WALL in its name is the end wall of a test export (`src/export/fromwords.js:96`), 150 m past the finish.

**So (INFERRED), two cases:**

- If CSP goes by name: the whole builder road is a surface and is waited for. Only the test end wall can come late, and nothing is near it at the start.
- If CSP goes by which way the triangles face: the steep parts of a builder road could be "walls" to it. They would still load, but after the AI line is prepared and the cars are placed. The grid stands on floor no steeper than 15 degrees (`src/export/markers.js:109`), so the start should be safe. The AI line is the risk: it runs on steep road, and it is prepared while that road may not be there yet.
- **"Not at all": no CSP line says a wall can fail to load.** The setting says "later". I found nothing either way on how much later.

**To try:** a builder track with a long steep stretch, `[PHYSICS_EXPERIMENTS] POSTPONE_WALLS_INIT` at 1 and then 0. Watch the load, the AI line line in the patch log, and the first seconds on a steep part.

### 1c. The AI line

**What the builder writes** (FILE, `src/export/ailine.js:1-29, 197, 220-224`): version 7; lap time 0; sample count 0; one record per point with position, running length and id; then 18 extra values per point (speed, gas, brake, radius, side distances, camber, the road's normal, forward vector and others); then `hasGrid = 0` and nothing after it. A track whose road stays vertical gets no AI line (`ailine.js:124`, `fromwords.js:108, 377`).

**What 0.3.x does differently.**

| Thing | 0.2.11 | 0.3.1 | Source |
|---|---|---|---|
| The missing grid | CSP builds its own (`ALT_GRID=1`) | the same | `new_behaviour.ini:36 (0.2.11)`, `:42 (0.3.1)` |
| Hidden list of rewritten parts | `CLOSED_CHECK, INDEX_SEARCH, INDEX_SEARCH_CACHE` | `FIX_WRAP_INDEX, OPTIMIZED_LENGTH_COMPUTE, OPTIMIZED_FILTERING, INDEX_SEARCH, INDEX_SEARCH_CACHE, CUSTOM_PAYLOAD_COMPUTE, CUSTOM_NORMALS_COMPUTE, IMMEDIATE_NORMALS_COMPUTE` | `new_behaviour.ini:40 (0.2.11)`, `:46 (0.3.1)` |
| Safer preparation | off by default | off by default | `SAFE_NORMALS_RAYCASTING=0`, `:39 (0.2.11)`, `:45 (0.3.1)`: "might help prevent crashes on some tracks where there is no physical surface below an AI spline" |
| Cached results | `CACHE_PAYLOADS=1` | the same | `:37 (0.2.11)`, `:43 (0.3.1)` |

LOG 0.3.0 (fragments, as the page gave them): "A lot of functions related to AI splines processing are rewritten to improve accuracy and stability"; "the AI-related crash with unusual AI splines fixed"; "AC no longer crashes if a spline overlaps itself"; "Old motion method no longer glitches on overlapping AI spline".

**What follows (INFERRED).**

- All thirteen old crashes are in the game's own `AISpline::calculateNormals` (section 2). 0.3.1's hidden list now holds `CUSTOM_NORMALS_COMPUTE` and `IMMEDIATE_NORMALS_COMPUTE`. By the names, the normals are now worked out by CSP's code, not the game's. That is read from two key names. No CSP line says what they do.
- The builder's guards were set by what crashed the old code: the vertical bar of 1.93e-4 (`ailine.js:49-56`), the 1.5 m pull-in at an open line's ends (`ailine.js:127-136`), and the refusal to write a line for a vertical road. On 0.3.1 each of them is a number measured on something else.
- The builder writes the road's normal into the file, and its own note says the game throws them away and works them out again (`ailine.js:102`). Whether 0.3.1 does the same is not said.
- "No longer crashes if a spline overlaps itself": a builder track that passes over itself does this, seen from above.
- `CACHE_PAYLOADS`: a re-export writes a new line into the same folder. Where the cache is and what it is keyed by is **not found**. If it is keyed by folder, an old cache could outlive a re-export. It is on in both versions, so if this were a problem it was one before too.

**To try:** (1) a builder track's line on 0.3.1 as it is; (2) a line the builder now refuses (a vertical stretch), written by hand past the bar, to see whether 0.3.1 loads it; (3) the same with `SAFE_NORMALS_RAYCASTING` at 0 and at 1; (4) a re-export with a changed line, then check the AI follows the new one.

### 1d. `data/surfaces.ini`: the soft block and extended physics

**What the builder writes** (FILE, `src/export/trackfiles.js:28-38, 56-74, 87-91`):

- `[SURFACE_0]` with `KEY=PIT` and `WAV_PITCH=extended-0`. No mesh uses PIT; it only carries the flag.
- One `GRIPnnn` surface per grip that is not 100.
- `[COLLISION_PARAMS_...]` with `MESHES=1ROAD?` (or `1ROAD?, 1GRIP?`), `SOFT_ERP=0.8`, `SOFT_CFM=0.00005`, `BOUNCE=0.1`, `FRICTION=0.05`, `MAX_DEPTH=4`. `INTENSITY`, `RIGID_WITH_BODIES` and `RIGID_WITH_BOXES` are left to CSP's defaults.
- No `[_EXTENSION]` section.

**Against CSP's pages.**

- DOC (enabling extended physics): the flag goes on `WAV_PITCH` in `[SURFACE_0]`. The builder does exactly that. The page also says the plain game "would crash" on that value, and that this file "is being checked for integrity with most online servers".
- DOC (collision parameters): every key the builder writes is on the page with the same meaning. The page's note: with `MAX_DEPTH`, set at least one other key too. The builder sets four. The page does not give CSP's real defaults for the three keys the builder leaves out; it shows example values only (`INTENSITY = 1`, both `RIGID_…` at 0). **Not found:** the defaults.
- DOC (general extended physics options): a track can state the CSP it needs, `[_EXTENSION] REQUIRED_VERSION`. **A builder track does not.** A track that needs the soft block states no version.

**What 0.3.x does differently with the block** (LOG 0.3.0 fragments): "custom collision settings for walls should work again"; "Track collider params using curves are treating friction and intensity correctly"; "Collisions with walls without thicknesss and other strange geometry should work better"; "preventing cars from phasing through walls or ground when pushed"; "Adaptive hard collisions fixed, now simulate actual rigid internal structure". Reader 08 also read "Car-track contacts getting more rigid with depth now do it better".

**What follows (INFERRED).**

- The builder's road is one sheet with no thickness (`src/export/catch.js:8`). Two of those lines name that case.
- `MAX_DEPTH=4` is the depth past which a soft contact turns hard. "More rigid with depth" is that same mechanism, changed.
- `SOFT_CFM=0.00005` was chosen from seven passes on 0.2.11, where the softer value let a car through the road twice (`trackfiles.js:21-27`). That choice was made against the old contact code.
- `CLAMP_MESH_COLLIDERS` went from 0 to 1 (`general.ini:109 (0.2.11)`, `:145 (0.3.1)`): it keeps the car's mesh collider from going below its box. The page lists this as a landing candidate. It also bears on the builder's chassis line at 40 g and the sustained line at 55 g, because both were read from how far the car's box stood over the road (`src/validate/limits.js:14-18, 30-34`).

**To try:** the same loaded turn that was used to choose the soft value, on 0.3.1, at both soft values; and the builder's own control export without the block (`fromwords.js:110`).

### 1e. Surface noise

LOG 0.3.0: "Surface noise reworked: a lot of fixes, now applies to all the contact points independently"; "Automatic Sine→Perlin upgrade (affecting invalid surfaces only) now upgrades to Simplex instead".

FILE: every surface the builder writes has `SIN_HEIGHT=0` and `SIN_LENGTH=0` (`trackfiles.js:69-70`, `src/export/gripkeys.js:69-70`). The road uses the game's own ROAD, which is also 0 (the game's `system/data/surfaces.ini:11`). The game's GRASS and SAND do carry noise (`:28, :60`), and the builder's header says walls may use them (`trackfiles.js:42`), but I found no builder mesh named for either.

**So (INFERRED): the noise rework has nothing to act on in a builder track.** Nothing to try here unless a GRASS or SAND mesh is added.

### 1f. Settings that would have to be flipped, in one place

| To put back or test | Section and key | 0.2.11 | 0.3.1 |
|---|---|---|---|
| Stripping | `[NEW_KN5_LOADER] STRIP_PHYSICS_DATA` | 0 | 1 |
| Walls late | `[PHYSICS_EXPERIMENTS] POSTPONE_WALLS_INIT` | no key | 1 |
| Car mesh collider clamp | `[PHYSICS_EXPERIMENTS] CLAMP_MESH_COLLIDERS` | 0 | 1 |
| Safer AI line preparation | `[AI_SPLINES] SAFE_NORMALS_RAYCASTING` | 0 | 0 |
| Track collision search | `[PHYSICS_EXPERIMENTS] HASH_SPACE_TRACK` | no key | 1 |
| The old loader | none | `ENABLED=1` | cannot be turned off |

LOG 0.3.0 also says: "Finished physics experiments can no longer be disabled online". So what can be put back offline cannot always be put back on a server.

---

## 2. The thirteen old crashes in the AI-line loader

Each report is an archive: a dump, the game's log, the patch's log, and the session file that names the track and the car. I read the three text files in each. All fourteen ran CSP 0.2.11 (build 3465). All fourteen were one car alone, the v0.12.0 Mach 6.

**The reports do name the track.** Here they are, without the names.

| # | Date | Track | Builder track? | Where it died |
|---|---|---|---|---|
| 1-3 | 2026-09-13, three in 23 minutes | the car author's own T-180 test track | **no** | `AISpline::calculateNormals` |
| 4-5 | 2026-11-01, two in 8 seconds | builder track A | **yes** | the same |
| 6-7 | 2026-11-18 morning, two in 11 seconds | the car author's test track | **no** | the same |
| 8-10 | 2026-11-18 later, three in 5 minutes | builder track B | **yes** | the same |
| 11 | 2026-11-20 | the car author's test track | **no** | the same |
| 12 | 2026-11-27 | builder track A | yes | **not the AI line.** In the game's main loop, long after loading |
| 13-14 | 2026-12-02, two in 2 minutes | builder track C | **yes** | the same |

The thirteen share one stack, line for line: `Sim::loadTrack` → `TrackAvatar::initPhysics` → `Track::initAISpline` → `AISplineRecorder::load` → `AISpline::calculateNormals`. In each, the patch log's last line before the crash is the AI line being loaded for that track.

How "builder track" was decided: the folder name carries the builder's own prefix, which the builder refuses to write without (`src/export/fromwords.js:432`). The test track's folder has no builder marker file and carries the car author's prefix.

**Seven of thirteen are builder tracks. Each cluster matches a dated note in the builder's AI line writer:**

- 2026-11-01: "a line whose least is 1e-6 crashed AC as it loaded" (`src/export/ailine.js:50, 52, 102-104`). A point one millionth off vertical. Fixed by the vertical bar.
- 2026-11-18: a second line, 1.4e-4 off vertical, "crashed it too (2026-11-18, AISpline::calculateNormals)" (`ailine.js:52-53`). Fixed by raising the bar to 1.93e-4.
- 2026-12-02: an open line whose first point looked down beside the road's start (`ailine.js:127-134`). Fixed by pulling the ends in 1.5 m.

So the builder's seven are tied to **the positions in the line**, not to the file layout. The reports give no sign that "version 7, no grid" is the cause: the same layout loaded on other days, and the builder's own count found a stock file with no grid (`ailine.js:8-10`). The record has no builder crash in this function after 2026-12-02; the last log in the folder is from 2026-12-14.

**Six of thirteen are not builder tracks, and they are not explained by the builder's notes.** What the files show:

- The AI line in the test track's folder is **not the file the track shipped with**. A backup of the original sits beside it, the same size, and the two differ. The live file was last written on 2026-09-13, between the second and third crash of that day (by the patch log's clock; the report names run on a clock six hours off it).
- The same altered file was still there on 2026-11-18 and 2026-11-20, and crashed again.
- The track's own files state its version as 0.7.1.
- **Not found:** who or what wrote the altered line, and why it loads on some days and not on others. It is not in the reports.

**On the setting the room's record points to.** Reader 07 wrote that `SAFE_NORMALS_RAYCASTING` was the likely cause and is now on. Each report holds a short file of the patch settings in force; in all fourteen it lists four sections and `AI_SPLINES` is not among them. INFERRED: the safer setting was off for every crash, if that file lists every setting moved off its default. The last builder fix and the setting both date from about 2026-12-02, so the quiet since then cannot be credited to one of them alone.

**The one that is not an AI-line crash (#12)** has, early in its patch log, an error in the Mach 6's own visual settings file (a material value that is worked out from two missing numbers). The same error is in the last log, on a session that did not crash. So it is not the cause of #12, and #12's cause is **not found** in the text files; the dump was not opened.

---

## 3. The `_active` cars

**What the mod's files say** (FILE): the Active steering model is "a port of roun12's custom steering controller from his T-180 Active project, including its enhanced gamepad support" (`Source/base/data/setup.ini:767 (v0.13.0)`). The file itself is headed "Authored by roun12 and ohyeah2389" (`Source/base/data/script_wheelsteerctrlr_active.lua:2 (v0.13.0)`). The changelog credits roun12 for the Active controller and for the gamepad axis code (`CHANGELOG.md:323, 343 (v0.13.0)`).

**What the web says: not found.** I looked for the project and its author by name in: two web searches, a repository search on GitHub, the author's name as a GitHub account (no such page), the list of the mod's forks (five, none by that name), the mod's README and its releases page. The mod's forum thread refused the request. The mod's README points to a Discord server; INFERRED, the project is shared there or person to person. I could not read it.

So three questions stay open, each for want of a source:

- What the project is, beyond the mod's one sentence: **not found**.
- Whether it has a release for v0.13.0: **not found**.
- Whether the built-in Active controller replaces it: the mod calls its controller "a port" of it. A port into the base means every v0.13.0 car carries it without a second folder. Whether the outside project goes on beside it is **not found**.

**On this machine** (FILE): no car folder ending in `_active` is installed, and none is in the backup taken before the update. The builder's note that its limits were read from an installed `mach6_active` script (`src/validate/limits.js:39`) was written against some other install.

**What in the builder still assumes `_active` folders** (FILE, grep of the builder, vendor code left out):

| Where | What it assumes |
|---|---|
| `app/home/controller.js:33-35, 123-127` | A folder `<id>_active` is the Active version of `<id>`; the two are shown as one car with a Normal / Active choice. Nothing breaks if none is installed: the choice is simply never offered. |
| `app/home/demo.js:50` | The demo data makes two `_active` cars. |
| `src-tauri/src/world.rs:5` | An `_active` folder names its model file after the base car, so the hub reads the model by content, not by folder name. Its tests use an `_active` folder throughout (`:224-325`). |
| `src/validate/limits.js:39`, `src/validate/raygap.js:4` | Comments only: the downforce ray was read from `mach6_active/data/script.lua:424-433`. Reader 03 has this as A10. |
| `app/test/home-controller.test.js:495-531`, `app/test/roadside-ring.test.js:73` | Tests of the pairing. |
| `MAP.md:135`, `CHANGELOG.md:371` | The pairing, described. |

**What the builder does not know** (INFERRED from the above): in v0.13.0 "Active" is a setup choice inside every car, not a second folder. The hub's Normal / Active choice picks a folder and writes nothing into a car (reader 03), so it cannot pick the new built-in Active. On a v0.13.0 install with no `_active` folders the hub shows no Active choice at all.

---

## 4. The S-125 on a T-180 track

**What the files give** (reader 02's page, section 8, each with its line; I opened the two files marked):

- Mass 850 kg, the same collider box, the same tyres and springs as a Mach 6. Wheelbase 2.856 m against 3.43 m.
- Downforce: the same 150 N per m/s of speed, the same ray.
- No jet and no afterburner (FILE, `Source/ohyeah2389_s125/data/car_config.lua:14-23 (v0.13.0)`, opened).
- Its thruster pushes with turbo boost × 3,000 N, times 0.6 when the car points straight and up to 1.0 sideways (FILE, `Source/base/data/script_turbothruster.lua:24-33 (v0.13.0)`, opened). At 1.8 boost that is 3.24 kN straight. A Mach 6 on full burner has about 9.5 to 10.5 kN (reader 02, inferred).
- Sixth gear at the limiter: 568 km/h (reader 02, inferred from the ratios).

**Top speed: an estimate, not a number.** 568 km/h is where the wheels stop pushing. Past that only the thruster pushes. The Mach 6's own measured top speed sat far above its gear limit, on jet thrust. The S-125 has a third of that thrust. The files do not give the tyre drag, so how far past 568 it goes is **not derivable**. I take 568 as the working figure below and say so each time.

**What that means for what a track asks.** These are my sums, with 850 kg and the full 150, the same best case the page used:

| What the track asks | Mach 6 (the page's figures) | S-125 at 568 km/h |
|---|---|---|
| Downforce at top speed | 4.85 g at 970 km/h | 2.84 g |
| A flat ceiling holds the car above | 200 km/h | 200 km/h, the same |
| The tightest inverted stretch curving away that any speed holds | 1,260 m, at 400 km/h | 1,260 m, the same, because 400 km/h is within its reach |
| The tightest crest at top speed | 1,266 m at 970 km/h | 661 m at 568 km/h |

So in the sums the S-125 is not worse on a ceiling or a crest. It is slower, so it asks less. **The trouble is the other way round: everything a track was shaped to need speed for.**

- **Loops and ceilings that hold only above a speed.** The holding speed is the same for both cars. What differs is whether the car arrives with it. With a third of the thrust, the S-125 gets back to speed far more slowly after a slow corner. The builder's lap speeds come from the Mach 6's acceleration table (`src/validate/limits.js:82`), which starts at 24.7 m/s² and was measured on the old Mach 6. **Not found:** any acceleration figure for the S-125.
- **Jump gaps.** The builder's reach bound assumes a take-off of at least 375 km/h (`limits.js:52`). 375 is under 568, so the car can get there in principle. Whether it does at a given lip depends on the same missing acceleration.
- **In the air.** The page's own line: "still no pitch control but the jet". The S-125 has no jet. INFERRED: it cannot pitch in the air at all. The builder's fall range of 3.2 to 6.3 g has the jet's override dive as its upper end (`limits.js:35-37`). The S-125 can only fly the clean end. A landing shaped to catch both is fine; a jump that needs the dive to make the landing is not.
- **Banked walls.** The builder's wall-ride line climbs to where speed balances the bank (`src/export/ailine.js:31-42`). A slower car sits lower on the wall. A wall with a flat floor under it is fine. A turn that is only wall, shaped for 460 km/h and up, leaves a slow car sliding down it.
- **Design speed.** The builder's default is 460 km/h (`limits.js:78`), the middle of a Mach 6 lap. That is 81% of the S-125's geared top.
- **Shorter body.** The downforce ray is one ray straight down from the car's own position, so wheelbase does not move it. The gap and tube-slot rules rest on the ray, not on length (the page, section 2). INFERRED: the shorter body changes nothing there.

**What a second car profile would need, without designing it.** The builder holds one frozen object for one car (`src/validate/limits.js:8-83`), and it is read by name in 29 places across 12 files (grep for `MACH6.`). A second car needs, at least:

- its top speed and its acceleration against speed (both measured, neither exists);
- its design speed;
- its jump fall range, measured with no jet;
- its take-off floor for the reach bound;
- its load limits (suspension stop, chassis, sustained, proven): the springs and box are the same as a Mach 6's, so these may carry over, but they were measured on the old Mach 6 and are already marked unknown;
- its longest body, for grid and pit slots (`src/markers/layout.js:46`);
- and the 29 call sites would have to be told which car.

The launcher also has to find the car first: reader 03 found it looks for "t180" in the id, tag or name and misses the S-125.

---

## 5. Old saved setups

What a saved setup holds is the driver's own and is not on this page.

- v0.12.0 saved a script item by its number (`[CUSTOM_SCRIPT_ITEM_<n>]`), and v0.13.0 looks for it under a number made from its name. So an old setup's script items match nothing, and each goes to its default (page 06, 4.4; what the patch does with the old entries was not seen).
- The items themselves still exist in v0.13.0 under the same names. Whoever wants an old setup back opens it once, enters the script items he had moved, and saves it again.

---

## 6. Online

**What a server running these cars checks.**

- DOC (extended track physics): `surfaces.ini` "is being checked for integrity with most online servers". A builder track's `surfaces.ini` changes when its grips change, so the server and every player need the same export.
- DOC (CSP-only servers): a server demands CSP by writing its track as `csp/<build>/../<track ID>`. The number is a **build**, the lowest allowed. The page's example is 3465, which is 0.2.11. A player with an older build gets a message with both numbers and an offer to download a newer one. A player without CSP cannot load the track at all. The page for this report gives 4302 as 0.3.1's build.
- DOC (same page): the server can add flags that force extended car physics and extended track physics for everybody, "as if" the files carried the `extended-` mark.
- DOC (same page): an optional extra step makes the server's copy of `surfaces.ini` pass the check only for CSP players.
- DOC (server extra options): `[VERIFY_INTEGRITY_...]` checks any file by its SHA-256. A track can do the same for its own data files with `[_VERIFY_INTEGRITY_...]` in `surfaces.ini` (DOC, general extended physics options).
- FILE: the cars ask for build 3435, CSP 0.2.9 (`Source/base/data/car.ini:5`, read by readers 06 and 07).
- LOG 0.3.0: "Finished physics experiments can no longer be disabled online to ensure the same conditions for everybody". And: "Online servers can add `[PHYSICS_EXPERIMENTS] ISOLATE_CARS=1 WHEEL_CAR_CONTACTS=1` for the new collisions".
- FILE: v0.13.0 adds "experimental online turbine data syncing" (`CHANGELOG.md:356 (v0.13.0)`).

**Not found:** whether a car's physics script runs for remote cars online, and what the server must allow for it. CSP's physics-scripts page does not mention online at all. Not found either: any page of the mod on how to set up a server for it. The README has none; the wiki was not reached.

**A builder track online (INFERRED from the above).** It sets extended track physics in its own `surfaces.ini`, so the plain game crashes on it. A server for it has to be CSP-only, and should demand at least the build the soft road was measured on. The builder writes no required version into the track, so today nothing but the server says so.

**A track that streams, or carries its own script, online.**

- Streaming online: **not found**. The streaming page does not mention servers. Neither server page mentions streaming. Reader 08 found the same.
- A server can demand the CSP that streaming needs: yes, by build, as above. The build number of 0.3.0 was **not found**; 0.3.1's is 4302.
- A track's own script online: **not found either way.** The server-options page says only that scripts sent by a server can do "pretty much the same set of functions track scripts can do". It does not say a track's own script is switched off online, or that it is not.
- A server can send a script of its own to every player: DOC, `[SCRIPT_...]` with a web address, and `REQUIRED=1` closes the game if it fails to load. That is a second way to carry the map's script, with no file in the track folder.
- Limits that bite online (DOC, general extended physics options): a track script has no physics access unless the track grants it (`[_SCRIPTING_PHYSICS] ALLOW_TRACK_SCRIPTS`), and custom gravity "does not apply online".
- LOG 0.3.0: "New option in General settings blocking car and track scripts from accessing web". A player can switch that on.
- The cache is built on each player's machine (reader 08). INFERRED: on a server, every player builds it at their first join.

---

## 7. Other things the page should have

1. **The first test track is not clean.** Section 7 of the page starts with "One Mach 6 on a known track". The obvious known track is the car author's test track, and on this machine its AI line was replaced and has crashed the loader six times. The original is in a backup beside it. Shown by: the track's `ai` folder and reports 1-3, 6-7 and 11.
2. **The page's line "the thirteen old crashes are not yet tied to any track" can be closed.** Seven builder, six not; section 2. Shown by: the session file in each report.
3. **A builder track states no CSP version.** `[_EXTENSION] REQUIRED_VERSION` is CSP's own way for a track to say what it needs. Shown by: `src/export/trackfiles.js:56-74` (no such section) against CSP's general extended physics options page.
4. **0.3.0 changed where the best ghost is kept.** LOG: "The best ghost is mirrored to where AC stored ghosts originally (including layout ID), with extra data stripped". The builder moves a track's ghosts aside when the road's shape changes, and finds them by the folder the game used (`src/export/fromwords.js:124-130`). Whether its move still catches every copy on 0.3.1 has not been looked at.
5. **The car mesh collider clamp bears on the builder's load limits, not only on landings.** Section 1d. Shown by: `general.ini:145 (0.3.1)` against `src/validate/limits.js:14-18, 30-34`.
6. **The v0.12.0 Mach 6 logs a settings error at every load on 0.2.11.** One material value is worked out from two numbers that are missing. It is cosmetic and it is not a crash cause, but it will be in the old-pair log if the page's "same run once on the old pair" is done, and should not be read as new. Shown by: the last patch log in the game's log folder. Whether v0.13.0 still has it: not checked.
7. **The builder's AI line carries one speed everywhere.** The writer fills the speed field with a single value and gas at 1 (`src/export/ailine.js:194`). The page notes the mod's opponent does not read the speed field. Whether the game's own AI reads it is marked unverified in the builder's own notes (`ailine.js:15-19`). If it does, a builder line gives it no braking points. This is old, not new; it belongs beside the page's "fits that on paper".
8. **No `_active` car is installed here.** Section 3. The builder's cited source for the downforce ray cannot be opened on this machine. Shown by: the game's cars folder and the backup.

## Not done

- Nothing was run. Every "to try" above is untried.
- The crash dumps were not opened, only the text beside them.
- The 0.3.0 notes are long; the page reader returned fragments of the longer lines. The fragments are quoted as given and are not whole sentences.
- CSP's Discord, the mod's Discord and the mod's forum thread were not readable.
- The 0.3.0 build number was not found.
- The mod's wiki was not read.

## Sources

- CSP 0.3.0 notes: https://c1xtz.github.io/csp-logs/0-3-0.md
- CSP 0.3.1 notes: https://c1xtz.github.io/csp-logs/0-3-1.md (seven lines; none on loading, physics, AI lines, streaming or servers)
- CSP documentation, front page and index: https://docs.acstuff.club/
- KN5 streaming: https://docs.acstuff.club/tracks/kn5-streaming/
- Tracks, enabling extended physics: https://docs.acstuff.club/tracks/physics/enabling-extended-physics/
- Tracks, general extended physics options: https://docs.acstuff.club/tracks/physics/general-extended-physics-options/
- Tracks, collision parameters: https://docs.acstuff.club/tracks/physics/collision-parameters/
- Cars, physics scripts: https://docs.acstuff.club/cars/physics/physics-scripts/
- Servers, CSP-only servers: https://docs.acstuff.club/servers/csp-only-servers/
- Servers, extra options: https://docs.acstuff.club/servers/server-extra-options/
- The car mod: https://github.com/ohyeah2389/Assetto-T-180
- The car mod's releases: https://github.com/ohyeah2389/Assetto-T-180/releases
- The car mod's forks: https://github.com/ohyeah2389/Assetto-T-180/network/members
- The car mod's forum thread (refused the request): https://www.overtake.gg/threads/assetto-t-180.281045/
