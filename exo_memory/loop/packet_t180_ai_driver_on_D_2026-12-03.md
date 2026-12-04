# Packet D693: the AI driver on D, from the private repo, while he sleeps. Librarian, D, 2026-12-03 13:0x

TIER: prove it (install) — seen at once: no (a car or track placed wrong in AC's folders, or a file of his changed, shows only later); cheap to undo: yes (placed per run, removed after, every file of his backed up and restored)

His words (brief `t180_export_ai_line.md`, 12:45 and 12:4x): "keep working and building the AI driver", the channel is the private
repo, AC runs on D are allowed while he sleeps, and **"on every track you make to test the AI, have the script spawn my car, the player
car, in the pit so that it doesnt fuck up the AI driving. So make sure it has a dedicated pitlane."** His 13:03: the laptop pushed.

**The repo:** `github.com/solariz3d/t180-ai-driver` main **5490c02** (419 files, 4.0 MB; what each folder holds:
`loop/handoff_t180_2026-12-02-L.md`, "2026-12-03 13:0x (L)"). Clone to `C:\Consonance\t180-ai-driver`. Where L stood:
`loop/handoff_t180_2026-12-02-L.md` "07:4x" and the packet `loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md` (last "Ruled").

## Standing rules for every part (both machines' rules, plus his new one)
- **The spawn gate:** a run starts only if the player's car is placed in a pit box of a track with a dedicated pit lane, off the AI's
  line. If the run's settings do not put it there, the run refuses to start, in the same command.
- No heavy run while his game or app is up, gated in the same command (`[ "$(tasklist | grep -i -c acs.exe)" = 0 ] && ...`). One AC
  run at a time, under the heavy-run lock. Never close an acs.exe that Content Manager, Steam or the AC launcher started.
- G: is his games drive: the AI car folder, the test tracks and the harness app are placed for a run and removed after. Every file of
  his that a run touches (race.ini, video.ini, cfg/extension state, replays, odometers, telemetry) is backed up first and compared
  after (E's SAME check). Windowed, from a backed-up `video.ini`.
- Nothing of the car author's, no other author's track name or geometry, and no tune goes into any repo. Hand-backs use labels.
- A line is registered before each run and scored as worded.

## The parts
- **P1 (B): the car.** Clone the repo. Build `carout-rx` from D's installed car with `driver/build/build_script.js`, which checks the
  original's sha256 and refuses on a mismatch. On a mismatch, stop and report: D's car may be another version from L's. Then run
  `placecheck.js`. Hand back the built script's hash beside L's `072b953f21717f42`.
- **P2 (A): the test tracks, each with a dedicated pit lane.** Re-export the nine ladder tracks from `tracks/` with the builder. Re-make
  2b and the oval: their project files are not in the repo (A's L note `handback/p-l286-repo-tracks-A_2026-12-03.md`). Use the
  hand-backs' descriptions, or ask him. Every export gets a pit lane and pit boxes away from the racing line. A's two pit-lane refusals
  in the builder (`handback/p-l286-pitlane-A_2026-12-03.md`) are worked around, not fixed in this lap. Exports go to scratch, and are
  placed in AC only per run.
- **P3 (E): the harness on D, with the spawn gate.** Clone `harness/`. Make its tests run on D (a LuaJIT of D's own, or OBS's
  `lua51.dll` if present; nothing installed without his word). Add the spawn gate above, with one red-first test: a settings file
  that puts the player on the grid is refused. Then the place, run, remove and restore cycle, dry-run first.
- **P4 (B and E, after P1 to P3): the runs.** L's "FIRST THING NEXT SESSION", on D's own tracks:
  - B reads the seam at rows 1660 to 110 on 2b before any hold test;
  - then `carout-rx` on 2b and the oval, sweep 0.60 / 0.05 / 0.70, with L's registered lines (the packet's "Ruled 07:3x"; the
    librarian's wheel-travel line);
  - then L-S4's first jump with the flick (D692 "Heard 12:06"; landing yaw 17-27° nose-left). Its zero-steer run is the control. L-S4
    is installed on D; the player still spawns in its pit.
- **P5 (C, offline, no AC): the flight model** from D692 "Ruled 12:3x":
  - fit the forward flight on the no-jack flights (N2-3 #3, #5, #6, B's Part 5 §4);
  - the jack as a kick input at the lip (P's `kickdetect.js`);
  - check against TH's and L-S4's passes;
  - then the backward plan: yaw toward a turn within ~150 m, brake in the air within ~100 m.
  
  Builder branch from `d691-speed-profile-a`, pushed only, sidecar only. Then the builder's jump window from the same model: L-S2's
  jump, which he makes at 452 km/h and the released rule gives no window.
- **P6 (the librarian's research subagent, no AC): how players get it,** his 12:45 question. Compare three routes:
  - a CSP Lua app;
  - the logic shipped inside the car mod with the per-track data written by the builder;
  - a companion launcher beside Content Manager.

  For each, what CSP and CM actually allow (sources), what a player installs, and what it needs from the car's author.

NEXT: chair dispatches P1 (B), P2 (A), P3 (E), P5 (C) now, in parallel; P4 when P1-P3 ring green; the librarian runs P6 itself. Each rings the librarian with its hand-back path.

## Collated 13:0x: P1 (B, `handback/p-d693-p1-B_2026-12-03.md`, git-blob afb08f15 matches)
- `carout-rx` built on D from the author's original at e20c2488 (sha256 68e7aaff…, = ORIGINAL_SHA; a second copy from D691's scratch gives the same). The script is **072b953f21717f42, the same as L's**; the reader is a690f047. placecheck is green, and both gates were shown red once. D's installed car is v0.12.0, the same as L's. Its `data.acd` carries no `script_opponent.lua`.
- **Owed before P4:** the 141-file car folder. The repo's README step 2 runs the author's `builder.py` (Python 3.12).
## Ruled 13:0x: the car folder without Python
- **Python on D is for Blender scripts only** (his word of 2026-11-11, memory `blender-on-d`: "every other room script stays Bash or Node"). So `builder.py` is not run on D without his word.
- B builds the folder with Node: the data from D's installed `data.acd` (unpacked with the repo's `acdread.js`, which B already ran), the built `script_opponent.lua` and reader in place of the author's, then `assemble.js` and `assemble_split.js`. If `assemble.js` strictly needs the builder's `Build/` layout, B makes that layout with Node from the unpacked data and the author's source checkout (copies, no Python).
- **The check:** B's own falsifier. The folder matches L's 141 files except the art (L's file list: `driver/CARS.md` or B's L hand-back). The build goes into scratch, and is placed on G: only per run.
- If it cannot be done without Python, stop and ask him. Do not install or run Python.
OUTPUT → NEXT: changed — P1's car script is equal to L's, so the car is L's car. What is left is the folder, and the room's Python rule decides how it is built.
NEXT: chair sends B the car-folder build now (packet "Ruled 13:0x"); B rings the librarian when done.

## Collated 13:0x (2): P6 (`handback/p-d693-p6-lib_2026-12-03.md`)
- The route with the least player setup is the driver inside the car mod, computing its speed profile from the AI spline and raycasts when the track loads. The player then installs the car and the track and nothing else. It needs the car's author to ship it. A CM companion can sit on top (`acmanager://race/quick` or `race/config` starts a preset race with no dialog). An app can cap speed and steer but cannot hold a speed.
- Four one-run checks are open (the report's last section). They fit P4's runs on D when the harness is up.
OUTPUT → NEXT: changed — the answer to his question points the build at runtime compute inside the car script, which `research/t180_driver_reads_geometry_at_runtime_2026-12-03.md` already began; it goes to him as a recommendation, not built tonight.

## Heard 13:10, and ruled: difficulty tiers, awareness of other cars, and the order
His words (brief, 13:10). The spawn gate stands as P3's hard rule.
- **Difficulty (later, after the solo car is good):** four tiers on one slider. **Easy** is a decent but slower pace. **Amateur** sits between. **Fast** is his pace, calibrated per track to his laps (D692's grip and his tunes' caps). **Speed racer** is ~99.5 % of the best line, beyond him; it needs the least-time line search to resume on a calibrated car (D691 P1c's stop rule). The car already has a skill dial (target = profile × skill, D691 P3), so the tiers become named settings on it once the profile is calibrated.
- **Awareness of other cars: designed in now, built after solo is stable** (my ruling, his call to change). The driver's controller follows a target line and speed. Traffic changes the *target* (an offset across the road, a speed held behind a car), never the controller. So:
  1. the controller must follow any offset line, not only the centreline (the racing-line sidecar already carries an offset);
  2. **an early break test, not a late one:** once `carout-rx` holds 2b alone, one run with **two AI cars** on 2b, registered before it runs (a line: no contact and no put-back in N laps, or it breaks, and where). That shows what traffic breaks while the solo car is still being built, not after it is perfect.
- Order tonight: P4's solo runs → the two-car run on 2b → L-S4's jump.

## Collated 13:1x: P2 (A, `handback/p-d693-p2-A_2026-12-03.md`, git-blob 2bd43712 matches): GREEN for P4
- All nine ladder tracks exported on D with a pit lane. 36 of 36 pit boxes stand on the lane mesh, 26 m from the AI's line (16 m outside the road's edge). The CSV and AI-line sha256 are byte-equal to L's on all nine. The exports are in scratch `a-d693/out/`, to be placed per run.
- **A's correction, accepted:** 2b and the oval ARE in `tracks/` at 5490c02 (ladder 2b and ladder 1; shas match the README). My packet's "not in the repo" came from L's 13:0x note, and both were wrong.
- **For E and P4:** the player spawns at `AC_PIT_0..3`. On 2a-2c, `_0` sits on the entry taper, so prefer `_1` or `_2`. No export writes `ai/pit_lane.ai`, so whether AC lets the player start in a box without one is untested. P4's first placement checks it, and E's gate must fail closed if the player ends up anywhere but a box.
OUTPUT → NEXT: unchanged — P4 waits on B's car folder and E's harness.

## Heard 13:13: the traffic design, his target (design only, not built tonight)
His words (brief, 13:12-13:13). Alone, ahead or far behind, the car drives as it does now. Near others, the lines affect each other in real time.
Design, inferred from the SDK read (`handback/p-d693-p6-lib_2026-12-03.md`) and the multi-agent failures named to him at 13:12 (phantom jams, mirroring, convoys):
1. **A bubble:** traffic mode switches on inside a time gap to another car (a number to fit), with hysteresis so it does not flicker.
2. **AI to AI, intent is shared, not guessed:** car scripts can `ac.connect` to other car scripts (SDK `ac_car_cphys/lib.lua:6044`), so each AI can publish its planned line and speed for the next few seconds. **Humans are predicted** from their motion (position, velocity, yaw rate) over a short horizon.
3. **Roles break the loop:** the car ahead keeps its line; the car behind chooses (follow and draft, or commit to a side and pass); once a side is picked, it is held for a minimum time. Asymmetry and commitment stop two cars reacting to each other forever.
4. **Traffic changes only the target** (an offset across the road, a speed held), never the controller. That is "Heard 13:10, and ruled", item 1.
5. **Damped reactions:** a car responds to the car ahead with lag and damping, so small errors do not grow down a line of cars.
Tonight's two-car run on 2b is the first look at what breaks. It has no traffic logic yet.

## Collated 13:1x (2): P1b (B, `handback/p-d693-p1b-B_2026-12-03.md`, git-blob da7a99a3 matches): the car folder, Node only, GREEN
- B rebuilt the author's builder in Node (`nodebuild.js`, read from `builder.py`, never run). The repo's `assemble.js` and `assemble_split.js` (unedited) then give 143 files: 139 equal to L's, the script `072b953f…` as `expect.sha256` asks, the ui compile stamp (equal to L's once the stamp is swapped), and 2 extra stale files from D's installed `extension/` (`sound.lua`, deleted upstream 2025-12-19, and a sync temp file). Placecheck is green. D's installed car is unchanged (`cmp`).
- B's falsifier fired as worded on those 3 files. Its intent holds: physics, script, reader and config are L's byte for byte.
- **Ruled: P4 places `final141`** (B's §5): it matches L's runs, and `sound.lua` reads the player car's physics. Repo follow-up, not tonight: `assemble_split.js` or the README should say that `extension/` follows the installed car whole.
- Seen in passing: D's installed car carries a `~syncthing~` temp file, so Syncthing has run on this AC folder. inferred: a possible machine-to-machine channel for large files; his call, not used.
OUTPUT → NEXT: changed — the car is ready, so P4 now waits only on E's harness.

## Heard 13:18: how players use it, the librarian's proposal to him (not built; his call)
From P6 (`handback/p-d693-p6-lib_2026-12-03.md`):
1. **The launch: a "Race the AI" button in the Track Builder,** a front that drives CM and is not a launcher of its own. After an export, it writes a CM Quick Drive preset (N AI T-180s, the difficulty tier, the player in a pit box) and opens `acmanager://race/quick?presetFile=…`, which CM starts with no dialog. Sourced from CM's code; untested.
2. **The driving: in the car, not a CSP add-on.** An app can only cap speed. The AI car is built on each player's machine from their own installed car plus our parts, the way B built it today (`assemble.js`), so none of the author's files are redistributed. The Builder could offer "Install AI car". Long term, the cleanest form is the author shipping it in the official car.
3. **The data:** the Builder already writes `ai/t180_profile.csv` for its own tracks. For other tracks, the car computes the profile from the AI line when the track loads (P6 route 2).
- To settle before any public release: the licence of a shared patch (the car's code is CC BY-NC-SA, art BY-NC-ND), and his word, since his rule so far is local only.

## Heard 13:23: the front's scope (future project, after the AI is good; the librarian's view, his call)
- **Recommended: a single-screen front, not a CM replacement.** It covers car (thumbnails, names), track (preview images), time, weather, session, AI count and tier, then Go through CM's link, plus results, media and content. Settings stay in CM. All of it reads files AC already keeps: car and track `ui/` images, `out/race_out.json` for results, the replay and screenshot folders. inferred; not checked file by file.
- **Not recommended: replicating all of CM.** CM is years of one developer's work: content install, CSP install and updates, settings, the online lobby. Copying it means chasing a moving target alone.
- **Online:** a server is AC's own server program, and CM is only a client front. So a player on the front and a player on plain CM join the same server and race together. Whether CM has a join link (`acmanager://` with a server address) is **not checked**: CM's argument handlers are the source (`ArgumentsHandler.*.cs`).
- Proposed order: (1) the AI good alone and in traffic; (2) one "Race the AI" button (a preset plus the link); (3) the single screen; (4) online joining through CM.

## Collated 13:2x: P3 (E, `handback/p-d693-p3-E_2026-12-03.md`, git-blob 4aa24588, read whole; the clone's commit c83f0fabc is local, not pushed)
- The harness on D runs under OBS's LuaJIT (nothing installed): 94 of 96 pass, 2 skip with reasons. **The spawn gate was shown red before green.** A run starts only if every session is `SPAWN_SET=PIT`, the track has a box per car, `ai/pit_lane.ai` is a real pit line, and the player's box is ≥10 m from the AI line. 26 of 26 seeded faults were caught. N AI cars are supported. Dry run 1 restored his Documents SAME. Dry runs 2-3 were refused because **Content Manager is open on D**.
- **E's finding, for him: the harness at 5490c02 wrote `SPAWN_SET=START`, so every L run started both cars on the grid.** That is the cause of the crash he named at 12:4x.
- Two other findings: D's `core.autocrlf=true` corrupts the recorded fixtures (B's and A's clones: set it false in the clone); `mut286` P18 is pre-existing and not caught.
- **Conflict found in collation:** E's gate requires `ai/pit_lane.ai`, and no export writes one (A's P2; the builder's CHANGELOG). Every test track would be refused.
## Ruled 13:2x: a test-only pit line, and the first registered line
- **A writes `ai/pit_lane.ai` for the nine test exports**, from each export's own pit-lane geometry, in AC's version-7 layout (`handback/p-l286-pitai-A_2026-12-03.md`: the format read from AC's installed lines). It is a scratch tool, not a builder change. **Whether the builder itself writes a pit line stays his open call (P7).** The gate keeps its rule.
- **P4's first line, E's proposal, adopted:** at load, car 0 `isInPit` is true, and car 1 reaches the AI line by the pit lane within N s (E sets N before the run). If car 0 is not in its box, the run is void as a gate test. If AC ignores PIT in a race session, the fallback is a practice session (TYPE=1, PIT, as Kunos writes it), with the app's lap counting checked.
- **Runs wait for Content Manager to close** (the guard; asked of him).
OUTPUT → NEXT: changed — the gate and the exports disagreed on the pit line; a test-only pit line closes it without touching the builder.
NEXT: chair sends A the test pit lines now; P4 starts when A rings them in and CM is closed.

## His word, 13:28: "try to work until around 11pm, unless you finish first of course then you can stop."
The D693 runs and builds go on until 23:00 at the latest, or until done. Content Manager must be closed for any AC run. At the end: a handoff for him, the replays and pictures of the key runs, and the push of everything.

## Collated 13:3x: P5 (C, `handback/p-d693-p5-C_2026-12-03.md`, git-blob 2b7cd394 matches; builder `d693-flight-model-c` f0a7276, pushed only)
- **The flight model's force law,** fitted on the three no-jack flights (N2-3 #3, #5, #6) only. Normal force along the body's down = s²(2.254 + 0.350·alpha) g; thrust 0.342 g at full gas, lag 0.1 s. It predicts air time within 0.03 s on all 7 TH passes and on N2-3's plain jacked flights, without being fitted to them.
- **Registered lines, scored as worded:** R-A FAIL 11/13, R-B FAIL 8/10, R-C FAIL 10/13, R-D FAIL 5/7, R-E PASS 3/3. Each miss has a named cause:
  - N2-3 #7's jack push carries on past the lip;
  - L-S4 reads ~0.3 g heavier than the model (replays from March and June: an older car version is possible, not checked);
  - the peak fall is under-read;
  - two TH kicks peaked before the lip.
- **Not modelled:** a pitch law (the two fits on three flights disagree ~5x, so attitude is an input band [1.8, 5.8]°), the brake in the air, and yaw. The air plan (`airPlan`) writes (c′) and (d) as rules.
- **L-S2's jump:** the released rule's minimum is 714.7 km/h, so it gives no window. The model gives 622-970 km/h with no jack, and **387.7-970 with his 4.9 m/s kick**, so his 452 sits inside it. No attitude in the band lands it robustly. So: **his jack is what makes that jump at his speed.**
OUTPUT → NEXT: changed — the builder's jump window can come from a fitted model, and L-S2's jump needs the jack at his speed, which settles that the AI needs the jack (or more speed) there. Both go to him; the branch goes to L.

## Collated 13:3x (2): P2b (A, `handback/p-d693-p2b-A_2026-12-03.md`, git-blob b852f054 matches): GREEN; P4 may start
- All nine exports carry a test-only `ai/pit_lane.ai` (format 7, built with the builder's own encoder; lead and trail on the AI line, the middle in the lane at 80 km/h). E's gate was refused on 27 of 27 before the write and passes on 18 of 18 after, with 1 and 3 AI cars. **With 4 lane boxes, N ≤ 3 AI cars.**
- Checked 13:3x: Content Manager is closed on D (`tasklist`: 0). **P4 starts now:** B and E, `final141`, E's cycle with the real AC folder, one run at a time, E's first line first (car 0 `isInPit` at load; car 1 reaches the AI line by the pit lane).
OUTPUT → NEXT: changed — every gate is green and CM is closed, so the runs begin.

## Heard 13:3x, his answers (brief)
- **L-S4's first jump: no jack.** So tonight's AI attempt there (the flick, the speed, the pedals) is a fair copy, not a control.
- **The jack for the AI is planned, not built tonight:** use it when the speed at the lip is short of the jump's window (after a spin, say), or at jumps that need it. **Most jumps are made by the stabilizer setting instead:** negative is more downforce, 0 and positive more lift. A failed L-S2 jump means the stabilizer should be set higher (toward lift). For the flight model: the stabilizer (WING_1) becomes an input beside the kick. C's model is fitted at his tunes' settings, so per-track stabilizer is the next fit, "later" by his 12:01. The AI's jack logic: `airPlan` gains "kick if lip speed < window minimum", designed now, built after the solo runs.
- **Nose-down landings: he doesn't know.** The AI tries both (match the slope, or his nose-down) on one long flight, and the landing's put-back and speed loss are compared.

## Collated 13:4x: B's seam read (`handback/p-d693-p4-seam-B_2026-12-03.md`, git-blob 2ce62335 matches)
- **The join at rows 1660-110 on 2b is clean** (S1, S3 hold; S2 holds but could not have failed as worded, and B corrected it to the real effect: 0.033° per metre of offset, once a pass). The lap line is not in the window (it is at row 977). D's 2b is L's (CSV sha256 c5295cd7). So the 14.7-16.4° swings are not the seam.
- **Adopted for run 1, B's place line:** read the nose over rows 1640-1676 and 0-23 on every lap, beside rows 815-875 (turn 1's exit). If turn 2's exit swings over twice turn 1's on most laps, the cause is at that exit only; if they swing alike, the 14.7° was one lap's pass.

## Heard 13:40, and P7 ordered: a practice recorder for his jumps (built tonight, used when he practises)
His words (brief, 13:40): which jumps need the jack and which stabilizer each needs is "a tricky equation", and he wants "a new tool that can measure my jump jack presses when i practice on each track to gain the measurements we need".
**P7 (P, no AC run tonight; he runs it):** a CSP Lua app for HIS car while he drives, built from E's recorder (`harness/`). Per frame: gas, brake, steer, clutch (the turbine pedal), **the jack buttons** (front, rear, left, right, all four; the car's `__EXT_LIGHT_JUMPJACK_*` / `__EXT_LIGHT_A` inputs, per `p-l286-jack-track6-C` §0.1). Per session: the active setup's **stabilizer (WING_1)** and the tune name. Per jump (found by wheel clearance, P's method): lip state, kick, flight, landing. Find out from the SDK what an app may read of a car's extra buttons and setup, cite it, and build only what it allows. Writes one file per session into a folder of his; nothing of his is changed; an off switch. Tested offline on recorded data. Installed only at his word.

## Collated 13:5x: P4 run 1 (E, `handback/p-d693-p4-run1-E_2026-12-03.md`, git-blob e65e2e22 matches the ring; registered at 355618eb1, evidence at 740ee36e4)
- **R0 holds:** AC accepts a race session spawned at PIT. **His half of the gate held:** his car started parked in a pit box (`in_pit=1`, 0.05 m from it). The practice-session fallback is not needed.
- **R1 is VOID as registered:** AC ignores `STARTING_POSITION` for a PIT spawn. The player is always in AC_PIT_0, and AI car k in AC_PIT_k.
- **R2 FAILS, in its registered words: "off the pit lane" and "hits car 0".** The AI car left AC_PIT_1, turned round, drove back down the lane into his parked car (60 contacts at 30-54 km/h; his car pushed 2 m), then crossed 23 m of grass to its line. Then it drove a clean lap (31.3 s).
  - Inferred (E): the driver does not read `pit_lane.ai`; it heads for the nearest point of its own line.
  - Inferred (mine, from E's "0.03 m from the pit line" at the box): the test pit lines run through the boxes, so an AI following the lane would also pass over box 0.
- **R3: Documents SAME; AC NOT SAME.**
  - The restore first failed: EXDEV, a rename between G: and C:. The dry runs had AC on C: (E's own correction).
  - Fixed test first: red, then green 36/36; mutants 21 applied / 17 caught; P21 (times of our own moved-out copies) not caught. Clone 224d0de1c; re-run restore exit 0.
  - **7 of his AC settings files were rewritten by AC at its exit.** One has new bytes (`apps/lua/FpvDrone/settings/settings.json`, same size); six have a new time only. They cannot be put back: the snapshot kept no copy. Inferred: his apps saving their own state at shutdown, as every session of his does. **Told to him.**
- **This is his 12:4x fear, the other way round:** the AI ran into his parked car. It is the reason for the gate, and the gate as built checks only the fast lane.

## Ruled 13:5x: three parts in parallel, and run 2 waits on all three
- **B, the driver leaves its box by the pit lane** (the fix to the thing that makes the thing: on any T-180 track a player may sit in box 0). From its box, follow the pit lane in the lane's direction until the merge; never turn back down the lane. B first finds and cites what a car script can read of the pit lane (car scripts are `withoutIO`; `final141` already carries its CSV in `data/`). Test offline on run 1's record: the replayed exit must not reverse and must stay within 5 m of the pit line. B's own runs follow this, on 224d0de1c's restore.
- **A, test pit lines that keep box 0 clear:** boxes beside the lane's drive line, not on it, by at least a car's width plus a margin; AC_PIT_0 at the lane's entry end, so no AI car leaving its box passes it. All nine exports re-written; E's gate re-read on each.
- **E, two additions to the cycle, test first:**
  - (1) The snapshot keeps AC's settings files (E's item 2: 197 files, 2.23 MB, measured), so R3 can read SAME.
  - (2) The gate also refuses a player box within 3 m of `pit_lane.ai`'s drive line, beyond the entry end. Run 1's export must be refused by it, red first.
- **Run 2 asks `box=0`.** R2 stands as registered (30 s, 3 m, 5 m, no contact). The two-car run and the L-S4 flick follow, as ordered.
OUTPUT → NEXT: changed — run 1 showed that the pit spawn holds but the AI's way out of its box does not, and that the restore failed across drives. Three parallel fixes now come before any further AC launch.
NEXT: chair sends B (pit exit), A (pit boxes beside the lane, box 0 at the entry) and E (settings snapshot and pit-line gate) now; run 2 launches when all three ring in green.

## Collated 13:5x (2): P7 (P, `handback/p-d693-p7-P_2026-12-03.md` at origin 3ca12b2d0, git-blob 5453aeba, read from origin; app clone-local 9f2d62f, branch p-d693-practice, not pushed, not installed)
- **Built and tested offline:** a CSP Lua app, "Jump practice". It records his jack **button presses to the frame** (his hold is measured, no longer inferred), the stabilizer `WING_1`, pedals including the turbine (`car.clutch`, raw), and one line per jump (lip, kick, flight, landing). One file per session under `Documents/Assetto Corsa/jump_practice/`. An off switch.
- **The jack's own charge cannot be read** (it lives inside the car's script). The kick is measured from the car's motion. The tune's name is known only if he loads or saves a setup while the app runs.
- The jump finder is `kickdetect.js` ported to Lua. 10/10 tests under LuaJIT: on the seven TH passes it equals kickdetect's own result; seen red with the walk-back disabled. SDK lines cited (`lib.lua` 17295-17366, 15064-15072, 3487, 14129).
- **Unproven until he runs it:** whether the app's button read sees the same key his car reads; `WING_1`'s units; the frame rate.
- P's correction: `kickdetect.js`'s header says "non-air frames", while its code searches every row to the lip. The port follows the code; kickdetect is unchanged (e5db1fe5).
OUTPUT → NEXT: unchanged — P7 is ready as ordered, and the install is his word.
NEXT: librarian asks him for the install word now; on a yes, P copies `practice/jump_practice/` into his `apps/lua/` with AC closed, and he opens "Jump practice" on his next practice.

## Collated 13:5x (3): P2c (A, `handback/p-d693-p2c-A_2026-12-03.md` at 1ccf83654, git-blob bb3f99d4 matches): GREEN, with one deviation named and accepted
- **The pit line now passes every box 4.00 m to the road side in plan (4.27 m in 3D), on all 36 boxes of the nine exports.** Run 1's line ran straight over them. Done without a builder change: the lane is exported 12 m wide (a document field, allowed 2-30), and the drive line runs at w/3 toward the road. That leaves 2 m body to body between a parked car and a passing one. CSV and `fast_lane.ai` are byte-equal to P2's on all nine.
- **E's gate at 703ddac** (the player's box off the pit lane): the new exports pass 18 of 18 (1 and 3 AI cars); P2b's kept exports are refused 18 of 18 ("AC_PIT_0 is 1.5 m from the pit lane's drive line"). That is the red, from the old exports.
- **Deviation, A's own words:** box 0 is the entry end of the ROW, not of the LANE. The builder centres the row and has no field to move it. **Accepted:** an AI car leaving box 1-3 forward never passes box 0. A car coming down the whole lane (one that pits, or one reversing as in run 1) passes it 4 m to the side, not over it. B's fix removes the reversal.
- P2b's exports are kept in `a-d693/out_p2b_kept/` until run 2 is green.
OUTPUT → NEXT: unchanged — A's part is green, and run 2 still waits on B (pit exit) and E (settings snapshot).
NEXT: chair sends run 2 when B and E have both rung green; A is free.

## Collated 13:5x (4): E's cycle-2 parts (`handback/p-d693-p4-cycle2-E_2026-12-03.md` at 6edf6547c, git-blob 74b1583f, read from that commit; the ring's digest bdab0460 is the stub that points to it): GREEN
- **The snapshot keeps his AC settings files** (`.ini/.json/.txt/.cfg` under `apps/`, `extension/config-ext/`, `cfg/`, `system/cfg/`, each under 1 MB). On run 1's snapshot that is 197 files and 2,230,528 B, and all 7 files AC rewrote in run 1 are covered. Restore puts back any that changed, were deleted or were re-timed, and keeps the run's version. Red first: 3 of 17. Green: 42/42.
- **Gate check 6:** the player's box must be more than 3 m (3D) from `pit_lane.ai`, read as an open line. Run 1's export: PASS at 224d0de1c, REFUSED now (exit 5). Red first: 2 of 16. Seeded faults: gate 52/52; place 23/26 (P8, P13, P21 not caught, as before; P18 retired).
- **A's nine already pass at 703ddac** (A's P2c, `gate_c_703ddac.out`, 0 of 18 refused). So E's "A re-reads" is done.
- E's limit, accepted: if he plays between a snapshot and its restore, the restore undoes what his apps saved then. As built, snapshot, run and restore are one script with nothing between, so it does not arise. Run 1's FpvDrone file stays unrecovered (no copy existed).
- E's correction to run 1: the time-only files are five `sol_*` (four `settings.ini`, one `presets.ini`) plus `last_used.json`. The total of 7 stands.
OUTPUT → NEXT: unchanged — run 2 now waits on B's pit exit alone.
NEXT: chair sends run 2 (box=0, A's new 2b, R2 as registered, cycle at 703ddac84) when B rings its pit exit green.

## Collated 14:2x: B's pit exit (`handback/p-d693-p4-pitexit-B_2026-12-03.md`, git-blob bf0c8d37 matches): GREEN offline
- **The cause of run 1's turn-back is found at the command level.** The car crept backward a few cm in its box. The driver's steering frame is the velocity, so the frame turned round with the creep and the steer flipped from -1 to +1 (T7: forward creep -1.000, backward +0.416).
- **`carout-pit`** (on `carout-rx`; script `e0051ad80f8dd7c4`; clone d8e6af7, local):
  - reads a pit line from a CSV in the car's `data/` (car scripts cannot open `ai/`: `rules.json:17` withoutIO; no pit-spline reader for car scripts);
  - leaves its box along it in the lane's order, steering by the chassis whenever the velocity points backward;
  - drives at 60 km/h or the pit limit, merges onto the profile, and restarts the exit after a put-back.
- **Test on run 1's record:** red on `carout-rx` 16/32, green on `carout-pit` 32/32 (at most 2.00-3.13 m off the pit line, merge in 8-9 s); seeds 13/13. Limit named by B: the kinematic model has no slip or creep, so the reversal is covered at the command (T7, T4b), not reproduced.
- **Registered for run 2 (B's P1-P5, adopted beside R2):** the log's pit-line lines; 209 = 6 until the merge; steer within ±0.3 for the first 1 s; never more than 1 m back along the lane; |206| ≤ 5 m in the exit. Unwelcome: P5 above 3.5 m or P3 fires, after which the next step is the exit's steer gain on the real car. **E's scorer must know that 205/206 are the PIT row and offset while 209 = 6.**
- B's correction: `final141` carries no CSV in `data/`; the harness places the profile per run (my "Ruled 13:5x" line was wrong).
- **Found in passing (B §7, read, not run):** the put-back's settle-and-wait sits inside the release branch, so it runs only on the releasing step. Inferred: dead in every car since `carout-putback`. The pit exit does not depend on it (T8 passes).

## Ruled 14:2x
- **E: `place286.js` places the pit line**, as B proposed: when the track has `ai/pit_lane.ai`, write `pitcsv.js`'s CSV to `data/t180_pit_<track name>.csv`, recorded so restore removes it. Done in the harness rather than the export, so any track with a pit line works and A's exports stay as they are. Test first: a track with no `pit_lane.ai` places none. Then **run 2:** `final141pit`, A's new 2b, box 0, cycle at E's tip; scored on R2 and B's P1-P5.
- **B, in parallel, not in run 2's car:** the dead put-back settle (§7), test first, as a new car folder. It goes into the car after run 2 is scored.
OUTPUT → NEXT: changed — B's fix needs the harness to place a second file, so run 2 waits on one small E change.
NEXT: chair sends E the pit-CSV placement and then run 2 now; B the put-back settle fix in parallel; run 2 launches when E's placement test is green, gated on acs.exe and CM = 0.

## Collated 14:3x: B's settle fix (`handback/p-d693-p4-settle-B_2026-12-03.md`, git-blob 32d6cc5a matches): GREEN offline, held out of run 2's car
- **The defect is checked, not inferred,** on `carout-pit` and `carout-rx` (T12 red). Since `carout-putback`, every car drove off at once after a put-back: the settle and the wait for a car in front of its box never ran. The older cars are inferred by descent.
- **`carout-settle`** (script `84167d7798c74204`, clone ec96010, local) moves the runner's five lines after the release branch, and nothing else. T12 red 6/39 on `carout-pit`, green 39/39. Seeds: settle 7/7, pit 13/13 on the new car. The car folder is `b-d693/final141settle`; `final141pit` is untouched (`e0051ad80f8dd7c4`).
- **Limits (B's own words):**
  - the settle's force is a no-op in the model, so whether 2 s settles the real hover car is a run's question;
  - "ahead" is read along the profile, not the pit lane. On a track whose pit lane runs against the nearby profile, a car ahead in the lane would not be waited for. Open, not built.
OUTPUT → NEXT: unchanged — the settle car enters after run 2 is scored, as ruled.
NEXT: chair sends run 3 on final141settle (the two-car run on 2b, registered first) when run 2 is scored; E's placement and run 2 are in flight.

## Collated 14:3x (2): P4 run 2 (E, `handback/p-d693-p4-run2-E_2026-12-03.md` at 9491aa714, git-blob f7aed8fa, read from that commit; registered at 388fd0f08 before the launch): HIS CAR UNTOUCHED
- **R0, R1, R2 HOLD.** His car started in AC_PIT_0. The AI car left AC_PIT_1 along the pit lane (max 4 m off it), reached the AI line in 6.83 s at 60 km/h, and there were **0 collision events**. This is run 1's collision fixed, seen in AC.
- **B's P1, P2, P4 HOLD:** the pit CSV reached the car (629 rows); mode 6 from release to the merge at pit row 419 (7.28 s); the pit row never fell.
- **P3 FAILS, B's named unwelcome outcome:** in the first second the steer command chattered from -0.869 to +0.869 (21 sign changes). It was over ±0.3 only below 2 km/h, in the first 0.3 s. The wheel stayed within -0.373 and +0.227, and the car never moved back. Inferred (E): the velocity's direction is noise at a standstill, where `noBackFrame` switches on and off.
- **P5 holds at 5 m; its 3.5 m line is crossed by the start, not the drive:** |206| was 4.00 m at release, because A put the boxes 4.00 m from the line after B set the 3.5 m line. The car was under 0.8 m from t 13 to the merge.
- **R3 HOLDS: Documents SAME, AC SAME (42,740 files).** The 7 settings files AC rewrote at exit, FpvDrone's with new bytes again, were put back from the snapshot's copy. So the snapshot does its job.
- E's note: "a track with no pit_lane.ai places no CSV" could not go red, because the gate refuses that track first. Kept as a guard; the red came from the placement test. Seeds 26/29 (P8, P13, P21 as before).

## Ruled 14:3x (2)
- **B: the standstill steer**, its own named next step, built on `carout-settle` (so the two-car car carries both fixes). Below a set speed in the exit, steer by the chassis, not the velocity. Test first on **run 2's record** (a real standstill, now on disk): the replayed command within ±0.3 in the first second.
- **P5 re-registered for every later run, written before them:** |206| ≤ the start's offset + 1.5 m (B's own offline rule), and ≤ 1 m from 2 s after release to the merge. Run 2 is not re-scored by it.
- **Then the two-car run on 2b** (B+E): the player in box 0, AI in boxes 1 and 2, on that car. Registered before it: no contact between any two cars; each AI car leaves by the pit lane and merges; no put-back left unsettled; N laps set by E.
OUTPUT → NEXT: changed — the pit exit holds in AC, and the one failing line narrows to the first 0.3 s at a standstill, so a small fix rides into the two-car car.
NEXT: chair sends B the standstill steer on carout-settle now (test first on run 2's record); then the two-car run (B+E) when B rings it green and acs.exe and CM are 0.

## Collated 14:4x: B's standstill steer (`handback/p-d693-p4-standstill-B_2026-12-03.md`, git-blob 482ef403 matches)
- **The chatter is gone.** `carout-stand` (on `carout-settle`; script `7c1b1135d246270d`; clone e869b96, local) steers by the chassis under 15 km/h in the pit exit, and only there.
  - On run 2's recorded first second: 1 sign change (record 21; today's driver 23).
  - Under 10 km/h, turning the direction of travel 90° moves the command by 0.000000 (was 1.918).
  - Seeds: stand 4/4, settle 7/7, pit 12/13. The survivor, "the frame may point backward", is now covered by the new line; above 15 km/h, backward in the exit, it is untested.
- **The order's ±0.3 line (T13a) FAILS as worded: 0.729.** That is the honest aim from a box 4 m off the pit line. Before its frame flipped, the real car's own driver ramped to -0.736 in run 2's record; the fix reproduces that and holds it.
- **MY MISS:** I wrote the ±0.3 into "Ruled 14:3x (2)" from B's P3, which was set on run 1's 2 m geometry. I had collated A's 4 m boxes an hour before and did not carry the geometry into the line. E's run 2 note said so; B's correction says the same of its own P3.

## Ruled 14:4x
- **T13a is struck as a proxy set on the wrong geometry. It stays in the record as FAILED as worded, and in the tool as a named, expected failure on 4 m boxes.** This order is scored by T13b and T13c, which name the failure run 2 showed. No magnitude bound at the box. If one is ever wanted, it goes into its own packet on the exit's steering law.
- **The two-car run goes on `final141stand`**, as ruled at 14:3x (2) and registered before it by E and B.
OUTPUT → NEXT: changed — the chatter fix holds on the checks that name it; the one line that failed was mine, set on the wrong geometry, so the two-car run proceeds.
NEXT: chair sends B+E the two-car run on 2b with final141stand (player box 0, AI boxes 1 and 2, lines registered and pushed before the launch) now, when acs.exe and CM are 0.

## Collated 14:5x: P4 run 3, two AI cars (E `handback/p-d693-p4-run3-E_2026-12-03.md`, git-blob 7153c377; B `handback/p-d693-p4-run3-B_2026-12-03.md`, git-blob deaef279 matches; registered at 7b2cdd2a5 and 1872e07f3 before the launch at 20:49:34Z): GREEN on every gate
- **His parked car moved 0 m. 0 collision events; the closest two cars came was 8.74 m** (cars 1 and 2 in the lane, 2.0 s after release; E's C2 and B's B5 agree).
- **Both AI cars left by the pit lane** (4 m max off it), reached the AI line in 6.65 / 6.12 s, held 209 = 6 until the merge, ran 2 laps each (16.0 s flying laps), ended `reason=laps`, about 440 km/h, no wheel off the road. P5 (re-registered) holds: |206| ≤ 0.86 m from release + 2 s to the merge.
- **R3: Documents SAME, AC SAME**; the 7 settings files were put back, as in run 2.
- **B's lines:** B1-B7 hold. The standstill fix is seen on the real car: 1 sign change of the command per car (run 2: 21); T13b 0.000000.
  - **B8 FAILS for car 2** (0.874 against a range set from one car). B's correction: the range should have come from the replayed spread.
  - **B9 and E's U, the settle: NOT EXERCISED.** No put-back happened. The settle is still untested on a real car.
- **Seen outside the lines (B §2, not registered):** in the first 0.3-0.5 s the nose swings to 30-39° at 12-26 km/h, then back to 3-10° by 0.8 s. That is the steer through the car's large yaw gain at low speed, inferred from B's wiggle finding. It did no harm in this lane. It is the exit's steering-law packet named at 14:4x, if a lane ever has a car beside the box.

## Ruled 14:5x: the rest of P4, in the order already ordered (packet P4, lines 36-41)
- **Next AC run, B+E: `carout-stand` on 2b and the oval, sweep 0.60 / 0.05 / 0.70**, with L's registered lines ("Ruled 07:3x" in the L packet; the librarian's wheel-travel line) and B's place line (adopted 13:4x: rows 1640-1676 and 0-23 beside 815-875). The seam is already read clean (13:4x), and the car is `carout-rx` plus the three pit fixes, which touch only the pit exit and the put-back. Registered and pushed before the launch.
- **In parallel, offline, B: the L-S4 flick run's prerequisites.** On D, L-S4 is his installed track (another author's, so labels only and nothing of it in any repo). Say, with the sources cited:
  - where the AI's profile and pit line come from on a track we did not export;
  - whether E's gate passes its own pit boxes;
  - what the flick command is (D692 1b/12:06: a hair of left steer before the lip; landing yaw 17-27° nose-left on his hotlaps).
  Register the flick run and its zero-steer control before either runs.
- **The settle needs a put-back to be tested.** No run is forced for it tonight; it is scored whenever a run brings one.
OUTPUT → NEXT: changed — the pit exit and two-car start hold in AC, so P4 goes on to the hold sweep and then the L-S4 flick.
NEXT: chair sends B+E the sweep run (carout-stand on 2b and the oval, 0.60/0.05/0.70, lines registered first) and B the L-S4 flick prerequisites offline in parallel, now, when acs.exe and CM are 0 for the run.

## Collated 15:0x: the L-S4 flick prerequisites (B, `handback/p-d693-p4-flick-B_2026-12-03.md`, git-blob 1bb99054 matches; registered at bb5d86559 before either run)
- **Neither L-S4 run can start yet.** On D his installed L-S4 has an empty `ai/`, no profile and no pit line, and E's gate refuses it (checks 3 and 4: no fast_lane, no pit_lane; checks 5 and 6 cannot be computed). It finds 24 pit boxes, box 0 and box 1 among them. L's L-S4 profile stayed on L by the push rule, so it is made again on D from his hotlap replays.
- **No AI line is needed:** the driver finds its row from its position (L drove L-S1 for 150 s with no `fast_lane.ai`), and nothing goes into his `ai/` folder.
- **The flick, specified, not built:** `carout-flick` on `carout-stand` adds 0.010 left to the steer for the last 0.20 s before the lip, then holds steer 0 in the air, as now. 0.010 is about 1.6° of nose-left slide by B's measured yaw gain, matching his -1.1 to -1.7° at the lip (inferred at that speed; the run measures it).
- **Registered:**
  - F0, his lip state: 473-523 km/h, left half of the ramp, heading within 5° of his; else VOID as a flick test.
  - C1: the control lands within 5° of the path, predicted to hold.
  - F1: the flick lands 17-27° nose-left.
  - F2: the flick sets a rate.
  - F3: lip speed and offset within 2% and 0.5 m of the control's.
  - One re-dose allowed. If that also misses, the next step is C's flight model, not a third dose.

## Ruled 15:0x: owners of P1-P5
- **P1, the L-S4 profile (P):** from his L-S4 hotlap replays on D, by L's 06:2x recipe (the driven line, his lip speeds ±5% as windows). Scratch only; labels only in anything committed.
- **P2, the L-S4 pit line (B):** from the boxes to his driven line. **The lane's direction must be read from a source (a replay of his that starts in the pit, or the road mesh around the boxes) and cited. If it cannot be, there is no run:** "the AI's first metres could run toward his car" is run 1's failure, and it is not risked on his track.
- **P3 and P4, E's cycle and gate for an installed track:** place scratch profile and pit CSVs into the car's `data/`, and judge checks 5 and 6 against those scratch lines. Test first (L-S4 as installed stays refused without them). **E does this after the sweep is scored**, not between its launches.
- **P5, `carout-flick` (B):** red then green offline, on `carout-stand`.
- Order: P1, P2 and P5 start now in parallel. The control run launches when P1-P4 are green; the flick run follows the control.
OUTPUT → NEXT: changed — the flick runs need four pieces first; owners are named and three start now.
NEXT: chair sends P (P1), B (P2 and P5) now; E P3-P4 when the sweep is scored; the L-S4 control run when P1-P4 ring green and acs.exe and CM are 0.

## Collated 15:0x (2): the hold sweep on 2b (E `handback/p-d693-p4-sweep-E_2026-12-03.md`, git-blob a64426b4; B `handback/p-d693-p4-sweep-B_2026-12-03.md`, git-blob b5e9b933; lines registered at 5bf1d6cca and de31a92c8 before the launch at 21:02:04Z)
- **The drive:** the skill sets the pace (laps 38.3 s from the box at 0.60, 18.813 s at 0.65, then 17.533 s four times at 0.70, equal to the millisecond). 0 contacts. The pit exit is the same as run 3. Documents and AC SAME. No put-back, so the settle is still not exercised.
- **Held:** W1-W4 (B), R1 (damping ratio 0.95, k2 0.0300), R3 (k1 -17.8%).
- **Failed as worded, all three named in advance:**
  - my line, the largest 1 s straight window under 8.18°: 11.08° (8.85° at 0.60);
  - B's R2, over 6°;
  - B's R2-median, over 2.0°: 5.38°.
- **My wheel-travel line also FAILS as worded** (0.0026 m against his 0.093 m), on a flat road where nothing moves a wheel, as said before the run.
- **B's place line: ALIKE.** Turn 2's exit swings 4.1-4.3° and turn 1's 6.5-6.9° on every lap, so "the 14.7° was one lap's pass" (L).
- **E's read outside the lines, inferred, not re-scored:** the 5-11° windows are the ones that take in a turn's exit (6.2-6.9° and 4.1-4.3°, the same every lap). The windows wholly on the straight after are **0.4-0.9°**. On that reading the 1 s window measures the car settling out of each turn, not a weave on the straight. His own figure on straights (L, 07:4x) is 1.0 / 2.6° (p50 / p90).
- So the wiggle he saw at 07:04 on L, the weave along a straight, may be gone from the straights on 2b, while the turn exits settle over 1-2 s. Whether his own exits settle like that is not measured.

## Ruled 15:0x (2): one line added for the oval, registered before its launch
- **The three failed lines stand as FAILED.** They are not re-scored by E's reading.
- **Added for the oval, and every later straight-hold read:** the nose swing over 1 s windows that lie wholly on a straight and **start at least 1 s after a turn's exit ends** (E fixes the row ranges from the oval's profile before the launch). Lines: **p50 ≤ 1.0° and p90 ≤ 2.6°**, his own (L 07:4x). Unwelcome, in its words: *the straight windows that exclude the exits are still over his p90.* Then the weave is real on the straight, and E's reading is wrong.
- **His exits, for later:** the exit-settling figure (6-7° over ~1 s) is read against his own exits once a replay of him on a matching turn is found. Not tonight's run.
OUTPUT → NEXT: changed — the 2b sweep shows straights at 0.4-0.9° once a turn's exit is left out, so the oval adds that line before it launches.
NEXT: chair sends E now: add the straight-only line (rows fixed from the oval's profile, p50 ≤ 1.0°, p90 ≤ 2.6°) to the oval's registration and push it, then launch the oval when that push is read back and acs.exe and CM are 0.

## Collated 15:1x: P1, the L-S4 profile (P, `handback/p-d693-p1ls4-P_2026-12-03.md` at 31b1cb530, git-blob 71e13956): GREEN, scratch only
- **The profile:** `p-d693/ls4/ls4_driven_lips_D.csv` (sha256 bbe7c148…), 10,534 rows. It is built from his full lap in hotlap B (115.83 s), which closes on itself within 0.94 m and has exactly five flights. Each lip carries his own take-off speed ±5% with `holds` 1; 0 rows have `holds` 0. Without his lips the model marks 30 rows unholdable, because the builder's window sits above his lip at every jump, as on L.
- **The second source:**
  - jump 1's lip agrees with B's D692 read to 0.1 km/h on all three passes, by a different method;
  - of his 12 other lip reads, 10 lie inside the windows and 2 lie 1.0-1.7% outside (hotlap A lap 1). His laps differ by up to 6.6% at jumps 2 and 5.
- **The line:** his ground frames lie within 2.99 m of the profile (p50 0.69 m). It is 1.2% shorter than his driven length, as on L.
- **The pace, a finding:** the model laps at 63.8 s at skill 1.00 against his 115.83 s, so **his pace is about 0.55**. L's sweep of 0.60-0.70 would run this profile above him. Inferred (P), not run.
- **Open for the run, flagged by me:** F0 needs the AI at his lip (473-523 km/h at jump 1). Whether the driver holds the lip window whatever the skill, or scales it with the skill, decides what skill the run uses.

## Ruled 15:1x
- **B, with P2 and P5:** read and cite whether `carout-stand` applies the skill to a `holds` 1 lip window. Then set the L-S4 runs' skill so that jump 1's lip lands in 473-523 km/h, and add it to the registration (§5 of B's flick file) **before** either run. If the skill scales the lip, the run uses the skill that puts the lip there and says what that does to the rest of the lap.
- P is free. The profile stays in scratch; nothing of it goes into any repo.
OUTPUT → NEXT: changed — the profile exists, and it shows the skill question has to be settled before F0 can be met.
NEXT: chair sends B now: the skill-at-the-lip read and the L-S4 runs' skill, added to the registration before launch, alongside P2 and P5; the control run waits on P1-P4 green and that line.

## Collated 15:3x: the hold sweep on the oval (E's "Run 2 of the sweep: the oval" and B's "The oval", both at 0ec87c508; the straight-only line registered and read back on origin at 82addec3a before the launch at 21:13:02Z): GREEN
- **The straight-only line (SX), the one added at 15:0x (2): HOLDS.** p50 0°, p90 0.07° over 290 windows, against his p50 ≤ 1.0° and p90 ≤ 2.6°. The largest is 0.91°. 173 windows read 0°, and E checked that this is the car, not rounding (heading drift under 0.005° peak to peak at 490-500 km/h, steer -0.004).
- **The window lines that failed on 2b hold here:** 4.5° largest (under 8.18° and 6°), median 0°. The five largest windows all sit on a turn's edge, as on 2b.
- W1-W4 and R1 (damping 0.90, k2 0.0329) hold. Laps: 69.955 s at 0.65, 65.31-65.32 s four times at 0.70. The pit exit on a 3,706-row pit line took 99.4 s. B's pit-row line holds at its bound: a fall of 1.00 row (inferred, one locate step). 0 contacts, Documents and AC SAME.
- **My wheel-travel line FAILS as worded again** (0.0005 m), on a flat road. It is decided only on a track that moves wheels (L-S1, where he saw the bounce).
- **The settle is still not exercised**, after five runs and 0 put-backs.
- **Read for him:** on both test tracks the weave along the straight is gone at every skill. What is left is the car settling for about a second out of each turn (6-7° on 2b's tight exits, up to 4.5° on the oval's). Inferred: the skill moves the lap time, not the swing on the straight.

## Ruled 15:3x
- **The sweep is done.** P4's remaining items, in order:
  1. **E: P3-P4 now** (the cycle and gate for an installed track, test first).
  2. **Then the L-S4 control run, then the flick**, when B's P2, P5 and the skill line are green.
- **The bounce line (L-S1) is not run tonight:** it needs his eyes from behind (L 07:4x "he watches"). It goes into his handoff.
OUTPUT → NEXT: changed — the sweep shows the straight is clean, so the remaining runs are the L-S4 pair.
NEXT: chair sends E P3-P4 now; the L-S4 control run when B's P2, P5 and skill line and E's P3-P4 all ring green and acs.exe and CM are 0.

## Collated 15:4x: P3-P4 (E, `handback/p-d693-p34-E_2026-12-03.md` at 55aba3da3, git-blob d2304f97; clone 8e00feb83, local): GREEN
- **The cycle** places a scratch profile and pit CSV into the AI car's `data/` for an installed track, records them so restore removes them, and never writes his track folder (a test compares every byte of it before, during and after). It refuses half a pair, or scratch lines beside a track it places.
- **The gate** reads the scratch pair in place of `ai/`, judges checks 5 and 6 on them, and names which lines it measured. Without scratch lines nothing changes (L-S4 as installed is still refused).
- Red 9 of 27 on the tip, green 56/56; mutants gate 67/67, place 26/29 (P8, P13, P21, the same as before this change).
- **On his installed L-S4, read only:** without scratch lines, refused. With P1's profile and B's pit line as it stood on disk at 15:26, box 0 PASSES: 23.32 m off the profile and 6.63 m off the pit line. Box 1 is refused at 2.27 m, the AI car's own box. **Provisional:** B has not rung P2. The read is re-run on B's rung line, and the cited lane direction is B's to answer.
- E's named deviation, accepted: "more than 3 m", not "≥ 3 m", as the gate already holds it (mutant G23).
OUTPUT → NEXT: unchanged — the control run waits on B's P2 (with the cited lane direction), P5 and the skill line.
NEXT: chair sends the L-S4 control run when B rings P2, P5 and the skill line green, E has re-read the gate on B's rung pit line, and acs.exe and CM are 0.

## Collated 15:4x (2): P2 and P5 (B, `handback/p-d693-p2p5-B_2026-12-03.md` at 009b254e6, git-blob debaa608 matches; clone 2c95af23, local)
- **P2, the lane's direction is cited.** No replay of his starts in the pit (online: glitched; hotlaps: about 256 m away). So it is read from the road mesh, the second source the ruling allows:
  - the 24 `AC_PIT_n` boxes all face one way;
  - a flood fill connects box 1's pit floor to his road;
  - his own hotlap frames at that join (4 passes, 380-408 km/h) all run one way, to the right.
  - So the lane leaves the box along its facing, then turns about 70° right onto his line, in his direction. Inferred: the pit floor is the game's pit lane, since no file names it.
- **The line** (`b-d693/p2/ls4_pit_D.local.csv`, sha256 7c88f99d…): 62 rows, all on a reached surface within 1.0 m of height. The car's own reader takes the exit (0.40 m off at box 1) and merges at row 43. It stays 6.23 m from his box (box 0 is 2.3 m ahead and 6.2 m right of box 1). Tests 51/51 with 4 named expected failures (the reader's overpass case, not hit at L-S4); seeds 8/10, the two survivors explained. B's own bug, caught before green: the first read joined the bridge 20 m overhead.
- **Risk named by B:** the tightest turn is 24.1 m; the car has shown 28.9 m. Inferred within grip at 60 km/h, not measured. Registered PX1-PX4 (merge at row 40-46; 209 = 6 until the merge, ≤ 60.5 km/h; |206| ≤ 3.0 m; no contact and never within 4.0 m of car 0). My reading of the geometry: understeer in this right turn carries the car left, away from box 0, which is to the right.
- **P5, `carout-flick`** (script `619f2cbfae72819c`; car `b-d693/final141flick`): -0.010 steer in the last 0.20 s before a lip, 0 in the air. Left is negative, measured from 200k sweep samples. Red 0/3 on `carout-stand`, green 21/21, seeds 13/13. Nothing else moved: pitexit is identical on both cars. It finds his 5 lips on P's profile. **It fires at every lip of a lap**; F0-F3 score only jump 1.
- **Not yet answered: the skill line** (Ruled 15:1x: whether the skill scales a `holds` 1 lip, and the run's skill). The control run cannot launch without it, because F0 depends on it.
OUTPUT → NEXT: unchanged — the control run waits on the skill line and E's gate re-read on B's rung line (7c88f99d).
NEXT: chair sends B the skill line now (cite whether carout-stand scales a holds-1 lip by the skill; set the run's skill so jump 1's lip is 473-523 km/h; push before launch) and E the gate re-read on 7c88f99d now; the control run on final141stand when both are green and acs.exe and CM are 0.

## Collated 15:4x (3): E's gate re-read on the final inputs (`handback/p-d693-p34-E_2026-12-03.md`, last line, at a49fab767): PASSES
- Box 0 is 6.63 m from B's rung pit line (7c88f99d) in 3D, by the gate's rule, and 23.32 m from P1's profile (bbe7c148). E reconciled B's 6.23 m as the horizontal distance on the same file; the box sits 2.27 m above the line.
OUTPUT → NEXT: unchanged — the L-S4 control run now waits on B's skill line alone.
NEXT: chair sends the L-S4 control run (final141stand, box 0, AI in box 1, P1 profile, B's pit line) when B's skill line is pushed and acs.exe and CM are 0.

## Collated 15:4x (4): the skill line (B, `handback/p-d693-p2p5-B_2026-12-03.md` §4b and `handback/p-d693-p4-flick-B_2026-12-03.md` §5b, at dcc69e425; p2p5 git-blob e4d7b384 read from that commit; written before either L-S4 run)
- **The lip window overrides the skill at every skill** (`t180_profile.lua` `takeoffFloors` :105-136, `buildTarget` :139-146): jump 1's lip target is 488.9 km/h from skill 0.40 to 1.00. The skill only moves the road before the lip. **The skill cannot tune a lip, in either direction.**
- **Found:** `holds` is parsed and read nowhere (`grep`: only the parse). L's recipe set it to 1 to mean "held"; it means nothing to the driver.
- **The runs' skill is 0.55**, held on every lap by a sweep file (base 0.55, step 0.05, max 0.55). Registered:
  - K1: the log shows skill 0.55 on every lap, else VOID;
  - K2: jump 1's lip at 473-523, predicted 479-489.
  - Unwelcome: under 473, in which case the run-up sets the lip and the next step is the climb rate, not the skill.
- **Every piece is green:** P1 (profile), P2 (pit line, lane cited), P3-P4 (cycle and gate; re-read passes at 6.63 m), P5 (flick car), and the skill line.

## Ruled 15:4x: the L-S4 control run
- **E launches the control:** `final141stand`, his installed L-S4 with P1's profile and B's pit line as scratch lines, player in box 0, AI car 1 in box 1, skill 0.55, one launch. It is scored on F0, C1, K1, K2 and PX1-PX4, all registered and pushed before this ruling. Then E restores, reads SAME, and **nothing is written to his track folder** (E's byte check).
- **The flick run follows** on `final141flick`, the same setup, when the control is scored by B, on the chair's message.
OUTPUT → NEXT: changed — every prerequisite is green, so the first AI drive on his own track goes.
NEXT: chair sends E the L-S4 control run now, when acs.exe and CM are 0; B scores F0/C1/K1/K2/PX1-PX4 when E's record is written.

## Collated 16:0x: the L-S4 control run (E `handback/p-d693-p4-ls4ctl-E_2026-12-03.md`, git-blob 95a7d913; B `handback/p-d693-p4-ls4ctl-B_2026-12-03.md`, git-blob 0d652e05 matches; registered before the launch at 0b334d77e and earlier)
- **VOID as a flick test: F0 fails on speed alone (K2: 344.4 km/h at jump 1's lip, against 473-523).** The skill (K1) and the line held: 4.63 m left of centre, 2.4° right of the ramp, his own. From the box the car has 698 m to the lip and averaged about 6.4 m/s² at full gas, against the reader's 8. B's correction: the 479-489 prediction was traced from the lap's run-up, not the box's.
- **AI car 1 hit his parked car three times** (153 collision events on car 0, at t 263, 481 and 567; nearest 1.69 m; car 0 pushed at most 0.26 m), **each time on an exit straight after the game put car 1 back in its box.** In 5 of 11 such exits the car spun in the box (up to 180°). The settle passed it at once (`settled after 0.00 s`, `waited 0.0 s`) and the car went to full gas with full lock. Exit 1, from the start, was clean: nearest 5.96 m, no contact. **The settle's first real test FAILS.** It checks wheel height and vertical speed only (`20_driver.lua:577`). Not yet read: why the post-put-back exits get full gas at once.
- **His files: Documents SAME, AC SAME, his track folder BYTE-EQUAL** (E's TF check).
- **Why the put-backs:** jump 2's flight ended `stuck (no ground)` 5 times, plus stops at rows 3506, 7941, 8131 and 10426. Car 1 never completed a lap in 600 s (ended on the cap).
- **Seen, not scored (B beside 2): with no steer in the air at 344 km/h, the car yawed nose-left by itself, to 28.4° at 0.8 s, and was back to 13.5° at the landing.** This bears on his flick: at least at this speed, the car rotates left on its own. **For him.**
- PX: PX2 holds; PX1, PX3 and PX4 fail as worded, all from exits after a put-back (exit 1 held every PX line). PX3's registered outward form (the 24 m turn) did not come true.

## Ruled 16:0x: his car first; no L-S4 run until all of this is green
1. **E, an abort on contact with his car (a gate, prove it):** the harness ends the session within one frame of any collision event between car 0 and any AI car, and records the abort as the run's end reason. Test first; this run's record is the red (it ran 300 s past the first contact). Applies to every run on every track from now on.
2. **B, the settle requires a still, upright car (prove it):** before `drives off`, the car must be upright (|roll| and |pitch| small), its speed, roll rate and yaw rate near 0, for a held time. If it is not, the car holds (brake 1, gas 0, steer 0) and never drives off; a cap ends in a hold, not a launch. Also read why the post-put-back exits get full gas at once, when exit 1 eased in. Red on this record's exits 5, 10 and 12 and the two other spins.
3. **B (and C), offline, why the car cannot finish an L-S4 lap:** B reads each stop from this record (jump 2's `stuck (no ground)` at rows 2568-2645; rows 3506, 7941, 8131, 10426). **C:** does the recorded lip state at jump 2 clear its gap, by C's flight model? That tells a lip-speed cause from a landing cause. Also: the reader's climb at 8 m/s² against the car's 6.4 (target unreachable by design?).
4. **The flick run is not launched.** It cannot meet F0 from the box: his lip needs a run-up of about 1,330 m at this car's acceleration, so the test is jump 1 on a second lap, which needs (3) first. It is re-registered then.
OUTPUT → NEXT: changed — the AI touched his car, so the abort and the still-car settle come before any run; the flick waits on a completed L-S4 lap.
NEXT: chair sends E (1), B (2 then 3) and C (3, jump 2 by the flight model) now, all offline; any further L-S4 run when (1) and (2) are green on this record and (3) has named the stops.

## Collated 16:1x: Ruled 16:0x item 1, the abort on contact (E, `handback/p-d693-p4-abort-E_2026-12-03.md` at 10840a937, git-blob 5fdfa1c4; clone 6366032ec, local): GREEN offline
- **Every frame, before anything else**, the app reads car 0's `collisionDepth` and `collidedWith`, plus an `onCarCollision` latch. On a contact with a car, in that same frame, it pauses (`tryToPause`), writes `contact_abort` and `reason=contact`, and calls `shutdownAssettoCorsa`. A track contact does not abort; an unknown counts as a car. There is no setting: every run on every track has it. The launcher reports `RUN ABORTED`, exit 7.
- **Red, then green on real records:** the whole app, run under LuaJIT on slices of the control record and run 1's, shuts down at 263.457 and 12.447, the frames of the first touch (red on the old app: never). Tests 134/135 (1 skip, older); mutants: contact 7/7, rules 19/19, gate 70/70.
- **Bound:** one app frame (2 ms median, 14 ms max on these records). Not measured, needs AC: whether the pause stops physics before the next step, and how long AC takes to close. Registered for the first run carrying it: abort in the frame of the first car contact, no sample after, and AC closed within a second.
- E's own catch: the first fixtures carried track names. The scan found them, they were recut, and the local commit was amended. Nothing pushed carried them.
OUTPUT → NEXT: unchanged — the abort is green; B's settle and the stop reads (B, C) are still owed.
NEXT: chair holds every L-S4 run until B's still-car settle is green on the control record and B and C have named the stops.

## Collated 17:1x: B's still-car settle and the stops (`handback/p-d693-p4-settle2-B_2026-12-03.md` at e348e2d83, git-blob c19c44ff, read from origin; B's rings did not reach me), with C's jump 2 (`handback/p-d693-p4-jump2-C_2026-12-03.md`, git-blob 5e4c9d35 matches)
- **The still-car settle, `carout-settle2`** (clone 19fd1cfc, local; on `carout-flick`, so **the flick fires at every lip in it**). After a put-back the car holds (gas 0, brake 1, steer 0) until it has been still for 0.5 s on end. Still means: every wheel within 0.45 m of the road, upward speed under 1 m/s, roll and pitch within 5° of the road, under 1 km/h, roll and yaw rates under 5°/s. **A cap never ends in a drive-off.** Red 0/27 on `carout-flick` (every put-back drove off at +0.002 s); green 27/27 (all 11 put-backs held for the 3 s); seeds 17/17.
- **B's correction:** exit 1 did not "ease in". The command reached 1 within 0.1 s on every exit; only the recorded `gas` column lagged. The spin began at the put-back itself, within 10-40 ms, before any command. In 6 of the 7 put-backs that came with the tow on (207 = 1) the car was kicked over 20°; it was 0 of 3 with the tow off. Cause inferred on the game's side; not established.
- **The stops, named.** Each begins with a hard contact at a landing or in a flight at 320-352 km/h: jump 1 three times, the row-10165 jump once, jump 2 three times. Then it falls off the course or lands on its roof. The tow then aims at a row tens of metres above (3506, 7941), or 250 m back over jump 2 (2645), and the game's reset ends it. Two recovered.
  - **Jump 1:** all 12 take-offs at 340-352 km/h with roll -13 to -16. **The sign of the roll at the first contact splits the outcomes 12 of 12:** rolled one way (-53 to -75) the landing is clean (5); rolled the other (+20 to +74) the low side hits the landing's edge at row 797 (7).
  - **Jump 2 (C):** the lip clears the gap at twice the speed needed. The car floats with its nose over its path, rolls (twice to 149-167°), falls at 0.1-1.2 g against the model's 1.9-2.4 g, and lands 52-57 rows past his landing or not at all.
  - **C, the climb:** 24-25 m/s² on level road, 3-10 on 30-50° banks. The reader's one `CLIMB_MS2 = 8` has no bank to know where it fails. At jump 2 it was not what bound: the car lost 100 km/h in under a second at rows 2226-2245, at gas 1, cause unread.
  - B's catch: on its roof the driver's "height above the road" is taken along the car's up, so a car under the road "arrived" (inferred, not read in code).
- **What it adds up to:** the AI has **no control of its attitude in the air.** It flies the jumps as thrown, and roll and pitch decide the landing. That is the next real problem, and it is the law his 12:10 asked for ("fix the thing that makes the thing").

## Ruled 17:1x
1. **A safety run on L-S4, to prove both gates in AC (E+B):**
   - **The setup:** `final141settle2` (B builds the folder), E's app at 6366032ec (the abort), the same setup as the control, cap 600 s. It is not a control: the flick fires, the lip is short. Landings are read, not scored against his.
   - **Registered before launch:** every put-back holds in 209 = 5 until still for 0.5 s, and no drive-off happens with |roll| or |pitch| over 5° or a rate over 5°/s. If any car touches car 0, `reason=contact` comes in that frame, with no sample after and AC closed within 1 s. Otherwise 0 contacts with car 0. SAME, and the track folder byte-equal.
2. **C, with B on the car's own script, offline: the AI's control of its attitude in the air.**
   - Which in-air inputs move pitch and roll on this car: gas or the turbine (his 05:59-06:00 words), the stabilizer, steer, brake. Cite each from the car's script (read locally; nothing of it committed) and from his flights (D692: gas off at the lip, blips in the air, the brake for the last 0.2-0.3 s).
   - Then propose an air controller that holds roll near 0 and pitch to the landing (rule (b)), and register it against the control record's 12 jump-1 passes and C's jump 2, before any build.
3. **B: tow sanity.** Never tow toward a row more than a set height above or below the car, or back over a jump. Off the course, hold and let the game's reset come. Red on this record's 3506, 7941 and 2645.
4. The flick run stays unlaunched until (2) gives landings that hold.
OUTPUT → NEXT: changed — the stops show the missing piece is air control, so that becomes the build; the safety run proves the two new gates in AC meanwhile.
NEXT: chair sends B the final141settle2 folder then E+B the L-S4 safety run when it is registered and pushed and acs.exe and CM are 0; C (with B) the air-control read and B the tow sanity, offline, now.

## Collated 17:4x: the safety run (E), tow sanity (B), air control (C)
**The safety run on L-S4** (`handback/p-d693-p4-safety-E_2026-12-03.md` at f710a8f56, git-blob 902dac18; registered at c4cc2b352 before the launch):
- **The abort HOLDS in AC on all four points.** Car 1 touched car 0 at t 307.275 (depth 0.021). In that frame the app wrote `contact_abort` and `reason=contact`, with no sample after; the launcher printed RUN ABORTED; **AC closed 0.613 s after the flush**.
- **The settle worked on 8 of 9 put-backs:** each held 2.3-3.9 s and drove off upright and still (|roll| ≤ 0.17°, |pitch| ≤ 0.29°, 0.25 km/h, gas 0). None of the 8 came near car 0; in the control, 3 drive-offs hit it.
- **The 9th put-back is the touch, and it came before any command:** after a fall off the course at jump 1, the car sat with gas 1.00 for 3 s. The game put it back with the gas still reading 1.00, and 26 ms later it was at 25.7 km/h and rolled 30.7°. The hold took effect over 0.8 s.
  - Inferred: the game's put-back carries state, or kicks, before our script acts (B's earlier read: the kick goes with the tow being on).
  - **This is the remaining risk to his parked car: box 1 is 6.5 m from box 0 on L-S4.**
- E's note for B: rates from finite differences read 5.1-6.5°/s at the start of five still windows, where the car's own `angularVelocity` read under 5. Two measures; B's to read.
- **Documents and AC SAME (198 settings copies); his track folder BYTE-EQUAL.**

**Tow sanity** (`handback/p-d693-p4-tow-B_2026-12-03.md` at 324f59a3f, git-blob fb899d4c; `carout-tow` da3945dd, local; folder `final141tow`):
- **The fix:** no tow toward a road more than 10 m above or below the car, or back over a jump. Instead the car holds (new mode 209 = 7, gas 0, brake 1) for the game's reset, or until it is on its own road again.
- **Why:** 7 of the control's 12 tows aimed 24-59 m up. Replayed on the record's 7 tow starts: red on `carout-settle2`, green on `carout-tow`.

**Air control** (`handback/p-d693-p4-aircontrol-C_2026-12-03.md` at 41d1a9a12, git-blob 67bd268a; registered 23:24Z before any build):
- **Steer is the car's roll input in the air** (the car's own script makes a roll couple from steer once no road is within 2 m), **and the AI holds steer 0 in every flight.**
- **What rolls the car is the wheels' gyroscope:** roll acceleration = −0.525 × krpm × yaw rate, fitted on jump 1's 12 flights; jump 2's 5, held out, give −0.509. The AI holds gas 1 in the air, so the engine revs to the limiter and the coupling grows 1.8×.
- **The 12/12 split, explained:** every clean pass left jump 1's lip yawing positive (+25 to +53°/s), every bad one negative (−7 to −61). The gyro turns that yaw into roll.
- **Pitch:** the turbine (clutch) and the brake pitch the nose down, the gas pitches it up, and the stabilizer trims. This is his own toolset: gas off at the lip, the brake for the last 0.2-0.3 s, and the turbine pushing down (05:59).
- **The controller:** gas 0 at the lip; steer holds roll to the landing's bank; turbine and gas hold α in P5's band; in the last 0.4 s, turbine or brake brings the nose to the landing slope.
- **Registered:**
  - L1-L4 are the levers. If L1, the steer's roll authority, is under 134, the roll lines are void.
  - R1 jump 1 roll within 10° of the bank on 12/12 (today 0/12); R2 no flight ends at row 797 (today 7/12); R3 jump 2 roll.
  - P1 jump 1 pitch within 5° of the slope on ≥ 10/12 (today 0/12); P2 jump 2 lands on rows 2541-2575.
  - Degenerating, named: if L1 holds and R1 fails on 2 or more, a torque is missing and must be named before any gain changes.

## Ruled 17:4x
1. **B builds C's controller as `carout-air` on `carout-tow`**, exactly as registered (§3), test first offline on the control record's flights where it can be (the levers' signs, the timing from the profile's air rows). C reads the build against its design before any run.
2. **Then one L-S4 run with `carout-air`** (E+B+C), scored on C's L1-L4, R1-R3, P1-P2, plus the settle and the abort lines.
3. **The put-back kick near his car (the 9th put-back) is the one open risk to his car.** Until it is understood, the abort is the guard. B adds one read on the safety record: the car's state (gas, tow, rpm, velocity) in the frame before and after each put-back, against whether it kicked. That read comes before the run in (2). If the kick follows a state our script can clear before the game's reset (gas 1 while stuck, the tow on), clear it in `carout-air`.
4. B scores E's settle lines (PB, DO) on the safety record when it can; this is not a blocker.
OUTPUT → NEXT: changed — the missing piece has a mechanism and a registered controller, so it is built next, with the put-back kick read first.
NEXT: chair sends B now: the put-back kick read on the safety record, then carout-air (C's §3) on carout-tow, test first; C reads B's build when B rings; the L-S4 air run when C has read it and acs.exe and CM are 0.

## Collated 19:1x: B's put-back kick read and `carout-air` (`handback/p-d693-p4-air-B_2026-12-03.md` at 9d8c198f5, git-blob 2158b7b8; clone c39b21c, local; folder `final141air`): the kick is FOUND and cured offline; the air build is HELD for C
- **The kick that touched his car, found.** Every put-back that came during a tow kicked (6 of 6: 5.9-29.9 km/h, 11-31° roll in 0.3 s), and none of the other 3 (1.1 km/h, ≤ 2.2°). Gas is not the cause: the command clears in 1-2 frames, and the car's `gas` column lags in the quiet put-backs too.
  - **Mechanism:** `runTow` queued `ac.addForce` at the car's world position. The game moved the car 64-145 m before the physics applied it, so the force acted on a 64-145 m lever. The sign agrees on 6 of 6.
  - **Cure in `carout-air`:** the tow force and the settle damper are applied at the car's local origin (`posLocal` true), so no teleport gives them a lever. Inferred that the origin is near the centre of mass; not checked in AC. The still test also gains |pitch rate| ≤ 5°/s (E's rate question).
- **The air controller is built to C's §3, but B found three points where it cannot be built as written, and holds the car for C's ruling:**
  1. **The steer's sign.** C's law needs the roll per unit steer to be positive. The car's own frame and both records lean negative, weakly (pooled R² 0.05-0.17; one clean fit −80.8 at R² 0.79; 14 of 19 spells negative; four held-steer spells read positive). With the sign wrong, the law is positive feedback (roll 164-279° in B's test).
  2. **The brake does nothing in the air for the AI:** the author's script zeroes the AI's brake torque (`script_opponent.lua:1205`); the one airborne brake spell took rpm down 4%, not under 500. So L4 and the brake half of rule (b) cannot act.
  3. **α\* has no source:** P5's `airPlan` gives yaw and brake, not attitude. It is set to nil, so rule 3 is neutral.
  - Also unknown: the steering range the AI reads (2, or 180 by the script's fallback). That decides the steer's scale.
- **C has not answered.** The questions were posted on the board 23:2xZ-00:2xZ, and C's file is unchanged since 41d1a9a12.

## Ruled 19:1x
- **C rules on the three points, from the car's own script first** (the frame convention for the steer couple; `script.lua:485` and its sign), records not alone:
  1. **The sign:** if the script fixes it, use the script's sign. If not, the run's first flight measures it: L1 is read with the sign free, and the roll lines are VOID unless the sign agrees with what was built. No guessing in the build.
  2. **The brake:** dropped from the controller. Rule (b) uses the turbine (nose down) and gas (nose up) only, and L4 is struck as inapplicable (the script zeroes it), recorded so.
  3. **α\*:** C names a value with its source (P5's band and his flights' attitude), or rule 3 stays neutral and P1 is scored on rule (b) alone. Say which, before the run.
  - **The steering range:** C reads it from the car's setup path, or the run logs what the AI's car reads on its first frame.
- **Then B amends `carout-air`, C reads it, and the L-S4 air run goes** (E+B+C), with the kick cure in it. The run's put-back lines read whether the kick is gone.
OUTPUT → NEXT: changed — the kick that touched his car has a found cause and an offline cure; the air controller waits on C's three rulings.
NEXT: chair sends C now: rule on the steer's sign, the brake and α* (and the steering range), from the car's script, per "Ruled 19:1x"; B amends when C rings; the L-S4 air run when C has read the amended build and acs.exe and CM are 0.

## Collated 19:5x: C's four rulings (`handback/p-d693-p4-aircontrol-C_2026-12-03.md` §7, at a500dee82, git-blob 3847e694, read from that commit)
- **The steer's sign is fixed by the car's script, and it is the opposite of §3:** `script.lua:485-491`, a couple at local x ±10. Positive Data.steer gives a torque about +look, which lowers the record's roll. So A ≈ −268°/s² per unit of couple, and **§3's law as written was positive feedback** (B's catch).
  - **The new rule 2:** s = clamp(+0.134 × (φ − φL) + 0.036 × φ̇, −1, 1), and Data.steer = s × (90 × R / 180), using the script's own R reference.
  - **L1 is re-registered sign-free:** it must read negative, at a magnitude of 200-600. If it reads positive, or under 134, R1-R3 are VOID. B's four positive held-steer spells are unexplained, and the first flight decides them.
- **The brake: dropped.** The script zeroes the AI's brake torque and its tyre brake needs a wheel within 0.45 m. **L4 is struck as inapplicable, not failed.** Rule (b) now uses the turbine (nose down) and gas (nose up). P1 rests on L3, the turbine, and is scored beside L3's value.
- **α\*: none named.** His band comes from his launches, which carry the jack the AI cannot fire, so rule 3 stays neutral (gas 0, clutch 1). P1 and P2's pitch half are scored on rule (b) alone. P2's landing rows read where a free attitude with gas off carries the AI; any later α\* comes from that.
- **The steering range R cannot be read from the files.** The run logs `ac.getScriptSetupValue('STEERING_RANGE')` on the first frame. Because rule 2 writes through that same R, the couple is right for any R.
- **Named, not ruled (B §6):** past the landing row T̂ = 0, so on a long flight the steer is cut for its last 0.5-0.7 s. It stands as built and registered; changing it would be a new registration.

## Ruled 19:5x
- **B amends `carout-air` to §7:** rule 2 with the script's sign through R; no brake; rule 3 neutral; R logged on the first frame. Red, then green, on the test copy. Keep the kick cure.
- **C reads the amended build against §7.** Then the **L-S4 air run (E+B+C):** one launch, the same setup, E's app with the abort. It is scored on L1-L3 (L4 struck), R1-R3 and P1-P2 as amended, plus the settle, the abort and the kick lines (0 kicks on any put-back during a tow).
OUTPUT → NEXT: changed — the sign error is caught before any run, and the controller can now be built right.
NEXT: chair sends B the carout-air amendment to §7 now; C reads it when B rings; the L-S4 air run when C has read it and acs.exe and CM are 0.

## Collated 20:0x: `carout-air` amended to C's §7 (B, `handback/p-d693-p4-air-B_2026-12-03.md` §11, at 6b7af944b, git-blob 20bbc9e9; clone 7ecf7e64, local; script f9db3315…, folder `final141air` updated in place, never launched; the §3 build kept byte-for-byte in scratch)
- **Built as §7, nothing left unbuildable:**
  - rule 2 with the script's sign, written through 90 × R / 180, so the couple fraction is s at any R;
  - no brake in any flight step;
  - rule 3 neutral (α\* removed);
  - R logged once on the first ground frame;
  - the kick cure and the settle's pitch rate kept.
- **Red then green:** on the §3 parts 54 of 80 fail; on the amended parts 80/80. With the script's A = −268 the loop settles (−0.35° at 0.5 s); with the old sign it diverges to 279°. Seeds 35/35 (one equivalent survivor replaced). Settle, tow, flick, fx and line tests pass; pitexit unchanged (T13a, struck at 14:4x).
- Named for the run's report: at an R outside {0.5, 1, 1.5, 2} the steer can exceed 1, and what AC does with that is unread.
OUTPUT → NEXT: unchanged — C reads the build, then the air run.
NEXT: chair sends C now: read carout-air (clone 7ecf7e64, script f9db3315 in final141air) against §7; then the L-S4 air run (E+B+C) when C rings the read and acs.exe and CM are 0.

## Collated 20:2x: C's read of `carout-air` (`handback/p-d693-p4-airread-C_2026-12-03.md` at 54b9d7c83, git-blob 44de7ebd) and E's staging (`handback/p-d693-p4-airrun-E_2026-12-03.md` at e371a9b66: registered and staged, the dry cycle clean, not launched)
- **All five §7 items match the build**, read line by line in the built script f9db3315: rule 2's sign through R, no brake, rule 3 neutral, R logged, the kick cure kept. The roll, roll-rate, bank and pitch-rate signs agree.
- **C's stop: the air steer also feeds the AI's own steering.** `Opponent:update` passes the same steer to `updateSteer` (front wheels up to 108°; the rear through a drift PID with no integral limit and no loop closed in the air) and to `ac.overrideCarState('steer', …)` (unclamped, up to ±90 at R 180).
  - So the PID's integral winds up in the flight, and the rear wheels land turned. C's sim: up to 58° on jump 1 with no disturbance, up to 78° with it, and up to 67° on jump 2.
  - No registered line reads it, but it acts exactly at contact.
- **Named, not stops (C §2.2):**
  - the front wheels' own gyro on `Data.steer`, which L1 absorbs;
  - R outside the LUT;
  - the head's suspension lift;
  - B's §6 timing.

## Ruled 20:2x
- **C's cure, adopted:** while the driver is in a flight (209 = 4), `updateSteer` and `overrideCarState('steer', …)` get 0. `Data.steer` keeps s × 90 × R / 180 for the couple. B builds it test first: in the air the rear PID's integral and the front angle stay at the control record's values while the couple steer runs; seeds for each of the two paths. C re-reads that diff only.
- **Then E re-stages with the new script sha, amends the car line, and launches** the L-S4 air run as registered at e371a9b66.
OUTPUT → NEXT: changed — a contact-time yaw kick is caught before the run, and its cure is one line.
NEXT: chair sends B now: C's cure, test first, as carout-air (same folder, new sha); C re-reads the diff when B rings; E re-stages and launches the L-S4 air run when C's re-read is clean and acs.exe and CM are 0.

## Collated 20:3x: C's cure built (B, `handback/p-d693-p4-air-B_2026-12-03.md` §12 at efe76d9d1, git-blob 1b495210; clone 1eaca1cb, local; script b6926231…, `final141air` updated in place)
- **Built in carout-air's own driver, not in the shared update** (which every car uses). In a flight, `runProfileControl` returns steer 0, and the couple travels in `airSteer` to `Data.steer` and 203 only. So `updateSteer` and `overrideCarState('steer')` get 0 in the air; on the ground all four get the profile's steer, as before.
- **Red then green on the car's own update**, cut from the author's original with the shared diff applied. New cases: D (flight: override 0 on every step, integral and wheel angles unchanged) and G (ground and the landing step).
  - A side effect is cured too: on the §7 build, the first ground step after a flight put the rear at −180°; now it is −36.7°.
- **Named by B, for C to judge:** with a drift angle in the air, the PID's integral still moves on that angle alone (0.2 → 0.19932 in 6 steps at 2.15°). Freezing it entirely would mean touching the shared update or the head's `updateSteer`. Not built.
OUTPUT → NEXT: unchanged — C re-reads the diff, then E launches.
NEXT: chair sends C now: re-read `git -C C:\Consonance\t180-ai-driver diff 7ecf7e64 1eaca1cb` only, and judge B's named residual (the integral on the drift angle alone); E re-stages with script b6926231 and launches the L-S4 air run when C rings clean and acs.exe and CM are 0.

## Collated 21:0x: C's re-read, CLEAN (`handback/p-d693-p4-airread-C_2026-12-03.md` §4-§5 at 9c30a3c65, git-blob 22dd8807); E re-staged on b6926231, dry clean (`handback/p-d693-p4-airrun-E_2026-12-03.md` at 284b70f8f)
- **B's cure matches:** in a flight `autoSteer` is 0, and the couple goes only to `Data.steer` and 203. At the cut `airSteer` is 0, not nil, which is right.
- **The residual is bounded, and it is the control record's own state.** The PID integrates the real slip, under pid_v2's saturation guard and the 3 s flight cap. The control record flew with exactly this (PID output at contact −0.39 to +0.08).
- **Registered by C before the launch, Y1:** holding roll keeps the lip's yaw rate through the flight (the gyro cross-coupling). On jump 1, the passes with |lip yaw rate| > 25°/s land with |slip| over 37° (today's largest) on at least half of them. If it fails, something damps yaw that C's model lacks. Named as a design trade-off for the run to measure, not a defect.
OUTPUT → NEXT: changed — every read is clean, so the air run launches.
NEXT: chair sends E the L-S4 air run now (script b6926231, as registered at e371a9b66 and amended at 284b70f8f, plus C's Y1), when acs.exe and CM are 0; B and C score their lines when E's record is written.

## Collated 21:5x: the L-S4 air run (E `handback/p-d693-p4-airrun-E_2026-12-03.md` at 1d48a20ec; B `handback/p-d693-p4-airrun-B_2026-12-03.md`, git-blob 26f2b623; C `handback/p-d693-p4-airrun-C_2026-12-03.md` at 256f9b0d9, git-blob 4a98994b; registered at e371a9b66, 284b70f8f and C's Y1 before the launch)
- **The run:** 121 s, ended `reason=stalled`. After jump 2 the car was off the course with its road 48 m above; tow sanity held it for a game reset that did not come within the 30 s stall. **0 contacts with car 0**; Documents and AC SAME; his track folder BYTE-EQUAL. A small sample: 2 jump-1 passes, 1 jump-2 pass.
- **The kick cure HOLDS in AC (B's K1, 1 of 1):** a put-back during a tow (93 m) read 1.1 km/h and 2.2°, the tow-off numbers to the decimal. The settle held 2.27 s.
- **The roll lever works (C's L1 HOLDS):** −297.6°/s² per unit couple, r −0.95, with the script's sign. **The car held its roll where the controller aimed** (−1.4° and −3.0° at contact, against the control's ±20-75°), within ~0.3° of what gyro plus couple predict. No missing torque.
- **R1-R3 fail, and C names why:** the target was not the landing road's bank. The two down-rays find nothing in flight, the fallback `roadUp` only exists after a lap, and jump 2 had none. So the target was about 0° or −5°, against a bank of about −8 to −13. A source problem, not a gain problem; no gain change is proposed.
- **R2's premise is refuted:** a level car still touches at row 797. Inferred: that is where a level car lands at ~345 km/h, not a roll artefact.
- **Pitch (rule (b)): P1 1 of 2, P2 0 of 1.** The registered degenerating line fires: "the timing is wrong".
  - On pass 1 the turbine press came too late for its authority against a rising nose.
  - On jump 2 the landing row was predicted once at the lip (2552, 1.74 s), and the car flew 2.33 s to 2610.
- **L2 and L3:** the rpm part holds on jump 1 and fails on jump 2; the coupling reads −0.63, just outside its band. The turbine's channels hold 3 of 3, and the nose-down kick reads −136 to −272°/s² depending on the window, which was not fixed at registration.
- **Y1 HOLDS 2 of 2, and it is the unwelcome finding:** holding roll keeps the lip's yaw, so the car landed level but 41-58° sideways. Pass 1 lost half its speed in one frame and crashed. **Yaw is now the open failure, and nothing acts on it in the air.** Its source is the yaw rate at the lip (−28°/s on both passes) set by the run-up, which is exactly what his flick sets (his 11:51: "your momentum turns for you in the air so when you land you land turned into the next banked turn").
- C corrected three of its own registered baselines (in C's file).

## Ruled 21:5x: no more AC runs tonight; the next lap is planned, not run
1. **The landing bank needs a source that exists in flight.** P: add a bank column to the L-S4 profile from his own driven frames (the wheels' up vector at each row; P1 already has it). Scratch only, labels only, the reader's header extended. Offline, tonight if it fits by 23:00.
2. **Timing:** re-predict the landing row through the flight from C's flight model, not once at the lip. C writes the design and registers it. Next session.
3. **Yaw:** set the lip's yaw rate to land at the slip the next turn wants. That is his flick, and the flick part exists (`carout-flick`). Registered against his own lip yaw and landing slip (D692 1b: body −1.1 to −1.7° at the lip, 17-27° nose-left at touch-down). Next session, with the bank and the timing.
4. **The stall:** a car held for a game reset that never comes must end the session sooner, or ask the game for the reset. B reads it next session.
5. **His handoff is written now** (librarian), with P's replays and pictures.
OUTPUT → NEXT: changed — roll is controlled, and the open failures are the bank's source, the timing, and the yaw his flick sets; they are tomorrow's lap.
NEXT: chair sends P item 1 now (offline, scratch, by 23:00 or left half-done with a note); C, B and E stop new work at 23:00; the librarian writes his handoff now.

## Stopped 21:5x (D): stop notes in from C (`p-d693-p4-airrun-C` last section, at 8854ec5bb), B (`p-d693-p4-airrun-B` "STOP NOTE", at c32c36c18) and E (`p-d693-p4-airrun-E` "STOP NOTE", at e987a0e4f)
- **No AC running, nothing in flight.** E checked G: for anything left newer than the runs. C's branch `d693-flight-model-c` f0a7276 is pushed. P's bank column (Ruled 21:5x item 1) is the only open order.
- **NOT DONE: the private repo is still at 5490c02** (read 21:5x with `git ls-remote`). B's driver (clone 1eaca1cb: carout-pit through carout-air, tools, tests) and E's harness (6366032ec) exist only on D. The push is the first thing next session, or tonight if a pane can do it before 23:00, by the rules of `loop/handoff_ai_driver_push_L_to_repo_2026-12-03.md`.
- His handoff: https://claude.ai/artifact/Rv8Q8P5bCyvRRZ4etMQTSs, and `loop/handoff_t180_2026-12-02-D.md` "Added 22:0x".
OUTPUT → NEXT: unchanged — the lap stops; one push is owed.
NEXT: chair sends B and E the push to the private repo when either is free before 23:00, else at the next session's start; P rings the bank column or a stop note by 23:00.

## Collated 22:0x: the L-S4 bank column (P, `handback/p-d693-p1ls4-P_2026-12-03.md` §7, at 8c4806bc6, git-blob 04f90eda); and B's driver push (private repo 68ed01a2, read back)
- **`ls4_driven_lips_bank_D.csv`** (sha256 a49dcb4f…, scratch only): a tenth column, `bank_deg`, in the air script's own roll convention. The first nine columns are byte-equal to bbe7c148. Air rows carry their landing row's bank.
- **Checked against the road mesh:** median 1.13°, p99 5.99° over 9,392 rows; within 3.0° at all five landings. Jump 1 lands on −14.1° (mesh −11.1), the size and sign of C's "about −8 to −13".
- **P's correction to the order:** the ordered source, his wheels' up, was wrong at the very rows the air script reads (off 7.9-10.5° at four landings). The reason: at touch-down his fronts land first and the rears sit 0.6-1.4 m up for 60-180 ms, so that frame's up is the car's attitude, not the road. The column uses the road instead. A reader for it is in scratch (7 tests, mutants 11/11). The air script does not read it yet; that is next session's.
- **B's driver push:** `github.com/solariz3d/t180-ai-driver` main = 68ed01a2 (ls-remote). 49 files under `driver/` and the CHANGELOG. No .csv, .ini or .kn5. 0 hits for the track names in the local key (checked by me). E's harness push is pending.
OUTPUT → NEXT: unchanged — the bank source exists for next session; E's push is the last item tonight.
NEXT: chair has E push harness/ on top of 68ed01a2 with scans and a read-back when it can finish before 23:00; next session's first lap reads Ruled 21:5x items 2-4 with P's bank column.

## Collated 22:0x (2): E's harness push (`handback/p-d693-p4-airrun-E_2026-12-03.md` "THE HARNESS PUSH", at 2cfe378fd): DONE, checked by me
- Private repo main = **5ddb0f20** on B's 68ed01a2 (ls-remote). Every changed path is under `harness/` or `CHANGELOG.md`; no .kn5, .dds, .acd, .csv or replay; 0 hits for the local key's track names; the CHANGELOG diff deletes 0 lines (appended after B's bytes). **E's CHANGELOG call is accepted:** appending keeps one record, and B's lines are unchanged. E's key scan 0/54, tests 55/55, `gh` reads the repo PRIVATE.
- **The night's code is now off D:** B's driver (carout-pit through carout-air) and E's harness (spawn gate, pit placement, abort on contact, installed-track scratch lines). Scratch data (L-S4 profile, pit line, bank column, records, replays) stays on D by rule.
OUTPUT → NEXT: unchanged — the lap is closed for the night.
NEXT: chair closes D693 for the night now; the next session opens on "Ruled 21:5x" items 2-4 with P's bank column, reading this packet's last sections first.
