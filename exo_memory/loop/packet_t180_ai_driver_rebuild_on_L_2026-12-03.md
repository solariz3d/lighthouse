# Packet (on L; two builders in parallel, and an exporter): rebuild the AI harness and the local AI driver on L, for a first run tonight

TIER: check it — seen at once: yes (he watches the first run in AC); cheap to undo: yes (local scratch only; car folder and app placed per run and removed after)
TOUCHES: export — the exporter only runs the pushed branch d691-speed-profile-a to make CSVs; no builder code changes

The lap id is lap-row.js's. The librarian does not coin it.

**His words, 00:37** (verbatim in `briefs/t180_export_ai_line.md`): "i cant grab the folder from one drive, god damnit both of you guys
can be so dumb transfering shit, our onedrive doesnt work right so dont use it. Now we are fucked working on this for the night"
- The D librarian put the harness and driver in OneDrive (`loop/handoff_t180_2026-12-02-D.md`, "Added 23:3x"), and they never reached L.
  That was the librarian's miss. **We rebuild them on L tonight from the hand-backs, which ARE in the room.**
- The plan they follow is `loop/plan_t180_ai_driver_2026-12-02.md`. Targets, his (14:01): (1) a general AI that finishes laps at a steady
  pace and never stays stuck; (2) later, his pace.

## Never
- **Nothing of the car's code goes into any repo** (its LICENSE: physics CC BY-NC-SA 4.0, art CC BY-NC-ND 4.0; his rule: local only). Work
  in your scratch. Not OneDrive.
- Do not launch AC or his app. The first run is with him, at the chair's word.
- Never write over his installed car or his settings. Back up every file a run would touch.

## Role 1, the local driver (B; it wrote D's: `handback/p-d691-p3-B_2026-12-02.md`, read whole first)
- Clone the car's public GitHub head at **e20c2488** into scratch, the same base as D's. Check the head's `script_opponent.lua` sha256
  starts `68e7aaff623a3b51` (354 lines).
- Rebuild from B's hand-back:
  - `t180_profile.lua` (reads the CSV, builds the target, finds the car on the line);
  - the driver added to `script_opponent.lua` (profile × skill, the floor respected, jump windows, owned controls, the stuck check and the
    tow, the head's driver kept as the fallback);
  - the car as its own folder `b_d691_t180_ai`, built as §1 says, from L's installed mach6 model.
- The same three offline checks, each with seeded faults: parse, every CSP name against the SDK `lib.lua` on L, and the profile reader on
  real CSVs. The CSVs come from Role 3.
- Hand back: what differs from D's (by sha where you can say), the checks, and B's §5 falsifiers carried over.

## Role 2, the harness (E; it wrote D's: `handback/p-d691-p2-E_2026-12-02.md`, and the plan in `handback/p-d690-r4-E_2026-12-02.md`
"THE HARNESS PLAN", read first)
- Rebuild the CSP Lua app: it records every 0.1 s, acts only when car 1 is named for the run, and ends itself.
- Rebuild the place-and-restore scripts: the app folder and the car folder go into AC only for a run and come out after; `race.ini`,
  `video.ini` (windowed, if he wants) and every file in E's "Every file my D690 runs changed" list are backed up and restored.
- **Restore is proved before any run:** a dry run that places, then removes, and shows his Documents and AC folders equal to before (the
  1,451-file compare E made on D, made here).
- AC's paths on L differ from D's. Documents is `C:\Users\zackn\OneDrive\Documents\Assetto Corsa`; AC is under
  `C:\Program Files (x86)\Steam\steamapps\common\assettocorsa`. Read them, never guess.

## Role 3, the CSVs (A)
- Build `d691-speed-profile-a` 5d10860 in a worktree and export his tracks A and B (R3's labels: `handback/p-d690-r3-O_2026-12-02.md`)
  into scratch, never into his AC folder. Hand B the `ai/t180_profile.csv` of each. Read A's own `handback/p-d691-p1-A_2026-12-02.md` first.

## Then
- Each role rings the librarian. When all three are in, the librarian asks him for the first run: track A, skill below 1, windowed,
  recorded, everything restored after.
- **Heavy work waits:** the 0.4.43 suite and these builds do not run while AC runs.

## Ruled 00:5x, after A's role 3 (`handback/p-l286-csv-A_2026-12-03.md` §1 and §2, git-blob 626faa7c; read)

Track A is not on L, and B was never a builder track. So the first runs are these two, in this order:

1. **Run 1: F1, the builder's flat bowl fixture** (A's `out\f1_closed\`: 1,491 m, a 250-point line, 229.5–626.8 km/h, floor 0 everywhere,
   "loads" under all four readings). It tests the harness and the driver alone: no wall, no floor, no load-crash doubt. Its top speed sits
   at his 00:45 "even if it is only up to 600kmh at first".
2. **Run 2: t09, his 3,793 m closed lap** (A's `out\t09_closed\`: 633 points, 197–919 km/h, floor > 0 on 1,051 rows, vertical from
   s ≈ 1,403 m and upside down at s 2,080 m). It tests the floor and the walls. It is also the load test of L's new CSP setting: A's
   replay predicts a crash at point 254, and D loaded 4 of 4 such lines with the setting on.
   - If AC crashes at load on t09, read the crash report's `Rdi`. `0xfe` (254) confirms the mechanism. That is a finding, not a failed run.
- **Why F1 first:** one unknown at a time. If the first run were t09 and failed, it could be the load, the climb, the floor or the driver,
  and nothing would say which.
- **E's scripts take a track folder as an argument** and place F1 or t09 as its own test folder, removed after. B's driver gets the
  matching CSV in the car's `data/` per run.
- **Both runs wait for P's suite to finish** (no heavy run while AC runs), then for him: he watches run 1 start.
- Registered before run 1: on F1 at skill 0.6, the driver finishes 3 of 3 laps without the tow. If it cannot finish one lap of a flat
  bowl, the driver is wrong before any wall is.

## Collated 01:1x: all three roles are in (librarian; both files read whole)

- **A, the tracks:** `handback/p-l286-csv-A_2026-12-03.md` §2 (git-blob 626faa7c). F1 and t09, whole exports in A's scratch.
- **B, the driver and the car:** `handback/p-l286-driver-B_2026-12-03.md` (git-blob 4465bc3c). The car folder `b_d691_t180_ai` is in B's
  scratch. Offline checks pass with seeded faults: parse 25 of 25; SDK names 0 problems, 27 of 27 faults caught; the reader on A's four
  CSVs, 15 of 15 faults caught. **The driver's behaviour is unchecked until a run** (B §3, last line).
- **E, the harness:** `handback/p-l286-harness-E_2026-12-03.md` (git-blob 1591ca91). Three dry runs on his real folders with AC closed
  each ended Documents 234 of 234 and AC 36,958 of 36,958 equal. Tests 37 of 37.
- **Checked by the librarian, one run, varied from the authors' commands:**
  - AC's `content/tracks`, `content/cars` and `apps/lua` hold no `e_l286`, `b_d691`, `dryrun` or `l286` name (E grepped `e_l286` only): 0;
  - his `race.ini` names no test track or car (0 hits); `video.ini` reads FULLSCREEN=1; `replay.ini` reads RACE=2. So the dry runs' edits are out;
  - B's car folder: 146 files, 182,588,151 B, both Lua files in `data/`, no `data.acd`, one skin folder, `default`;
  - `place286.js` sha256 `737447968b148c14`; A's CSVs `5be9c8b106e55ca3` (F1) and `4680981a0efddfc4` (t09).

### One step before run 1 (E, now, AC closed; the normal heavy-run slot)
- A dry run with **B's real car**, F1 and the app: snapshot, place, compare, restore, compare. E's dry runs used a two-file stand-in car.
- Show in the placed tree, before restore: `content/cars/b_d691_t180_ai/data/t180_profile_e_l286_f1.csv` with A's F1 sha; `race.ini`
  `[CAR_1]` MODEL = `b_d691_t180_ai`, SKIN = `default`, and the AI level below.
- It ends as the others did: both compares SAME, nothing of ours left in AC.

### Run 1, the plan (it starts only at his word, after 0.4.43 is out and installed)
- **Track** F1 as `e_l286_f1`. **Car 1** B's car, skin `default`. **AI level 63**, which B's rule turns into skill 0.60 (0.95 × 0.63).
- **3 laps, windowed 1280 × 720, CAP_S 300.** Car 0 is his own car on the grid: he can sit, drive or switch the camera to car 1.
- **E starts `acs.exe` directly.** Content Manager stays closed: it writes its own `race.ini` at launch, and E's guard refuses while
  it runs. Steam is running on L (checked 01:1x).
- **After AC closes itself:** E restores and shows both compares, then reads the record with `read286.js`.
- **What run 1 can show first (E's S0 list):** that the windowless app's update runs, that `tryToStart` leaves the start screen, and that
  the record is written. If the record is empty, run 1 is still his look at the car driving, and the harness is fixed before run 2.
- **Registered, before the run:** the librarian's (F1 at skill 0.60, 3 of 3 laps without the tow) and B's seven (B §4, D's words).
  B's 1 (load), 2 (steer sign), 3 (pedals) and 6 (stuck) can fire on F1.
- **Run 2 (t09) is ruled only after run 1's record is read.**

## 01:1x, E's real-car dry run is in (`handback/p-l286-harness-E_2026-12-03.md`, "ADDED 07:1xZ", git-blob 3486c558; read)
- B's real car, F1 and the app were placed, shown and removed: Documents 234 of 234 and AC 36,958 of 36,958 equal after restore.
- While placed: the F1 CSV sat in the car's `data/` with A's sha `5be9c8b106e55ca3`; `[CAR_1]` MODEL `b_d691_t180_ai`, SKIN `default`,
  AI_LEVEL 63; `[RACE]` CARS 2, RACE_LAPS 3; run.ini LAPS 3, CAP_S 300, STALL_S 30.
- Checked by the librarian after it, one run: no test name in AC's tracks, cars or apps (0); `race.ini` clean (0); FULLSCREEN=1;
  replay RACE=2; no app state file under `cfg/extension/state/lua/app`.
- **Run 1 is ready.** It waits for 0.4.43 to be out and installed, then for his word. No ring to the chair for this: nothing is to be
  dispatched until then. It rides the release ring.

## Ruled 01:3x: run 1 may go in the gap after P's suite, not only after the release (he is back at 01:26)
- **Read at 01:27 (P's `suite2/suite.tap`):** 4,440 results after 46 minutes. Earlier whole suites on L ran 5,129 to 5,452 results in 46
  to 63 minutes (the `duration_ms` lines of P's l270, l272 and l275 TAPs). inferred: about 10 to 15 minutes are left.
- **Not ok so far, 8:** three are TODO rows (24, 327, 2450). Five are timing rows: 326 (D642, known at its bar on L), 899, 903, 904 and
  1644. No functional red. P reads the four unknown timing rows against 2406936 under one exclusive hold, as the release packet says.
- **So the release is still some way off after the suite** (the timing read, the build, the publish, the install). Run 1 takes about
  five minutes. It goes first if he says go:
  - when the suite ends, P does its light steps (the one phrase, the CHANGELOG tests) and then **asks the chair before any exclusive
    hold or build**;
  - if he has said go, E runs run 1 then, and P's heavy steps start when AC has closed and E's restore compare is SAME;
  - if he has not, P goes on at once and run 1 waits for the release as before.
- The standing rule holds either way: no heavy run while AC runs.

## 04:1x, HIS WORD, and run 1 is started (librarian)
- 04:10: "also lets get the work back going, what is next up on the list" (verbatim in `briefs/lighthouse_the_room.md`). Run 1 is the
  next item, so the librarian read that as the go and told him so in the same reply. Relayed to the chair for E at 04:1x.
- Pre-flight, one run at 04:10: no acs.exe, AssettoCorsa.exe, Content Manager or builder; Steam up; no hold; both slots free; E's tools on disk.
- The registered lines stand as written above ("Registered before run 1", and B's seven).

## Collated 04:2x: run 1 (`handback/p-l286-harness-E_2026-12-03.md`, "ADDED 10:2xZ", git-blob a37aa370; read whole)

- **The driver did what it was built to do, for the 8.8 s that were recorded.** It loaded the CSV (B's 1 did not fire), held 0.971 to
  0.998 of profile × skill over all 88 samples (B's 3 did not fire), stayed within 0.165 of the half-width with all four wheels on the
  road, and was never towed (B's 6 did not fire). B's 2 was not tested.
- **AC crashed 36.9 s after launch, in its renderer** (`Sim::renderScene` and DWrite frames), about 12 s after the window was resized to
  2560 × 1566 and back. Not settled. E's inference: a resize crash in CSP's renderer, not this car or track.
- **The skill was 0.40, not 0.60.** `AI_LEVEL=63` reads as `aiLevel` 0.397. The librarian's inference from that one point: `aiLevel` =
  (AI_LEVEL / 100)², since 0.63² = 0.3969. B's rule then clamped 0.95 × 0.397 up to its floor, 0.40.
- **The librarian's registered line (3 of 3 laps at skill 0.60) is not scored.** 0 laps were finished and the skill was not 0.60. It is
  registered again below, unchanged in what it asks.
- **A gap in E's app:** it sampled only while `isSessionStarted`, which lagged about 10 s, so the start of the drive is not in the record.
- **His words** (`briefs/t180_export_ai_line.md`, 04:13 to 04:17): he saw it drive, "looked slow but stayed on the track"; "also just
  crashed"; the builder can make any track we need to test on; he will drive alongside it with a controller.

## Ruled 04:2x: run 1 again, as run 1b, then the ladder (same lap; three panes, disjoint pieces)

**E, the app's fix and run 1b (AC closed while building; the run starts only at his go, relayed):**
- Sample whenever `sim.isLive`; stop pressing Start once a try returns `true`. The touched tests only. No seeded-fault pass for this change.
- **Run 1b:** F1 again as `e_l286_f1`, B's car, `AI_LEVEL=80`. **His own video settings: no windowed override**, so nothing resizes and
  he can drive alongside in his normal view. `RACE_LAPS` and LAPS 15, CAP_S 900, STALL_S 30.
- **Laps 1 to 3 are the measured ones.** He has been asked to stay clear of car 1 for those; after them he may drive at it. Score the
  first three apart from the rest, and say from the record whether car 0 came within 5 m of car 1 during them.
- After AC closes: restore, both compares, the record read, ring.

**A, the ladder (builder branch `d691-speed-profile-a` only; exports into scratch, never his AC folder; no AC):**
- His word: use the builder to make the tracks we need. One track per thing measured, each a closed loop, each exported whole with its CSV:
  1. a flat oval with two straights long enough for the car to reach its top speed (thrust and drag);
  2. flat constant-radius turns at three radii (grip, and how it grows with speed);
  3. a constant-radius turn at a steep constant bank;
  4. a loop of known radius (the floor); 5. a jump of known gap. Use the fixtures that already do 4 and 5 if they do.
- A picks the sizes from the profile's own model, so the ceilings span about 200 to 900 km/h, and says in one table what each track
  measures and the model's figure for it. Plain names; no lap ids, room tags or other authors' track names in any file.

**B, the pace sweep (local car only; nothing of the car's code in any repo; no AC):**
- An option, off by default, read from a small file E places in the car's `data/` for a run: skill starts at a base and rises by a step
  each lap. One run per ladder track then finds the lap where the car first fails to hold the road.
- Say what the SDK on L documents about `aiLevel`, to confirm or refute the square law above. Do not change the skill rule yet.

**Registered before run 1b:**
- the librarian's, again: on F1 at skill 0.60 (here 0.95 × 0.640 = 0.608), car 1 finishes laps 1 to 3 without the tow;
- the square law: `AI_LEVEL=80` reads as `aiLevel` 0.640, within 0.001. Any other reading refutes it, and the dial is re-read before B touches the rule;
- the crash: if AC crashes again with no resize in CSP's log, the resize was not the cause, and the next suspect is what our run adds
  to the screen.
- B's seven stand as written.

**Run 2 (t09) is ruled after run 1b's record is read.** The ladder runs come after it, one track per run.

## 04:21, HIS GO for run 1b, given ahead: "ready when u are" (verbatim in `briefs/t180_export_ai_line.md`)
- Run 1b starts as soon as E rings ready and the pre-flight is clean. No further word from him is needed.
- Not rung to the chair yet: E, A and B are working, and a ring now would land in the middle of E's fix. It rides E's ready ring.

## Collated 04:2x: run 1b (`handback/p-l286-harness-E_2026-12-03.md`, "ADDED 10:3xZ (later): RUN 1b", git-blob dc2593ec; read whole)

- **Car 1 drove AC's lap 1 and 591 m of lap 2 with no tow and no stuck,** max 369.7 km/h, lateral at most 0.362 of the half-width, wheels
  outside 0. Then AC crashed, 40.0 s after launch.
- **Scored:**
  - the librarian's line (laps 1 to 3 without the tow): not finished, not fired. The crash came before lap 3;
  - the square law: **HOLDS.** `AI_LEVEL=80` reads `aiLevel` 0.640;
  - the crash line: **FIRES.** No resize in CSP's log, so the resize was not the cause. The stack is again `Sim::renderScene` under
    frames in the module AC's log calls DWrite. inferred by the librarian: that module is CSP's own dll, so the crash is inside CSP.
  - B's 1, 3 and 6 did not fire; 2, 4 and 5 had no occasion.
- **Two things for B from the record:** car 1 drives from the first frame, 11.5 s before AC's session start, so AC's lap 1 time
  (12.486 s) is not a lap; and the car sat in neutral with throttle twice in the first 9 s.
- **Read by the librarian in the two CSP logs:** run 1b has `[KN5MMF_BS] Failed to move updated cache file` 3.8 s before the crash; run 1
  has no such line. The report zips hold logs and a minidump only.
- **His words** (`briefs/t180_export_ai_line.md`, 04:23): "it crashed BUT THEY DID A LAP LETS GO"; "the blank texture makes it hard for me
  to see depth". He drove car 0, never within 5 m of car 1, and left the road at 417 km/h 4 s before the record ends.

## Ruled 04:2x: run 1c, the crash split (E's own proposal, taken)

- **Run 1c:** the same test track `e_l286_f1` and the same app, but **car 1 is his installed mach6, driven by its own stock AI.** No
  local car is placed and no CSV. `AI_LEVEL=80`, LAPS 5, CAP_S 180, STALL_S 30, his own video settings.
- **He is asked to keep car 0 on the road, or parked, for this run,** so a fall below the world is not a second unknown.
- **Registered before run 1c:**
  - if AC crashes inside the 180 s, the local car is not the cause, and the next split is the track and its fresh caches against a
    track he already drives;
  - if AC runs the 180 s with no crash, the local car is what CSP crashes on, and B reads what the copy changed (the renamed model, the
    unpacked `data/`, the scripts from the public head against his installed ones).
  - One run of 180 s is 4.5 times the longest crash so far. It is one reading, not a proof.
- **His go stands** ("ready when u are", 04:21; told at 04:2x that run 1c starts when E's report is in, and to say hold otherwise).
- **For A, when its current exports are done:** the ladder tracks get a surface with a visible pattern (a grid or lane lines), his
  "blank texture" word. **For B, after the sweep:** the driver waits for AC's session start before it moves, so lap 1 is a lap.
- A and B hold test runs from the start of run 1c until E's restore compares are SAME.

## Collated 04:3x: the ladder (`handback/p-l286-ladder-A_2026-12-03.md`, git-blob 1b2cc9fd; read whole)

- **Seven closed test tracks are exported with their CSVs** into `C:\consonance-scratch\a-ladder\out\`, none placed: 1 the flat oval
  (two 4,000 m straights; the model reaches its 970 km/h cap 1,824 m after the turn); 2a, 2b, 2c flat turns at r 57.4, 204.6 and 413.6 m
  (ceilings 190.9, 496.6 and 899.4 km/h); 3 a 60° bank at r 400; 4 a loop of r 99.6 m (floor at the top 78.0 km/h); 5 a 30 m jump (window
  786.9 to 970.0 km/h at the lip).
- **A's four "cannot measure as drawn" are taken as written** (its second section): no drag term in the model; the 60° bank is at the cap
  on every row; the loop's floor is never approached by a sweep that goes up; the jump tests the model's own window figure.

## Ruled 04:3x on A's two questions, and his word on the surface (not rung yet: E and B still owe; this rides the next ring)

- **His word, 04:29** (`briefs/t180_export_ai_line.md`): "can you add the simple asphalt texture to all tracks you make?" **Every track we
  export for a run carries the builder's own asphalt surface** (road surface "Asphalt (made here)", kind `asphalt`,
  `app/core/textures.js`). A re-exports the seven and F1 with it; the CSV and the AI line of each must stay byte-equal, and A says so by
  sha. **This replaces the librarian's "visible pattern (a grid or lane lines)" line of "Ruled 04:2x: run 1c".**
- **Track 3 stays at 60°** (one prediction: the car holds the cap on a steep bank). **A adds 3b:** the same plan at a bank under 24.4°,
  with the radius chosen so the model's ceiling is near 600 km/h. That is a finite figure that includes the bank term.
- **Track 4 becomes r 200,** with the exit far enough from the entry that the export carries no clearance note. A states the model's
  load through it. The r 100 export is kept, not run.
- **The order of the ladder runs, once AC stays up:** 2b, 2a, 2c (grip at three speeds), then 1, 3, 3b, 4, 5. One track per run.
- **For B, added to the sweep file's options:** a lift window on a named lap (gas 0 and no brake from one distance to another), so the
  oval's straight reads the car slowing with no thrust. A's point 1: full thrust alone cannot tell thrust from drag.
- **Later, named, not ordered:** a sweep that goes down below skill 0.40 on the loop, to find the lap where the car leaves the top. It
  is the one measure of the floor, and it also tests the tow.
- **None of the ladder runs is dispatched until the crash split is read.** Three runs so far, none past 40 s.

## Collated 04:3x: run 1c (E, "ADDED 10:3xZ (run 1c)", git-blob 2196b6e2) and the sweep (B, `handback/p-l286-sweep-B_2026-12-03.md`, git-blob 883b11ae); both read whole

- **Run 1c did not answer the split.** AC exited code 0 after 35.0 s with no crash line. His word, 04:30
  (`briefs/t180_export_ai_line.md`): "i closed it also not a crash". Neither registered line is scored. It ran 30.5 s after CSP's
  load: past run 1's crash point (21.4 s), short of run 1b's (32.7 s).
- **The stock AI sat in neutral the whole run** (gear 0 in every sample, 102 m, 34.8 km/h at most). D's S1c, repeated on L. His word
  for it: "redlining neutral".
- **B:** the sweep car is `carout-sweep/b_d691_t180_ai` (2 of 146 files differ from the run-1 car); the sweep is off unless
  `t180_pace_sweep.txt` is in `data/`; the driver now holds on the brake until AC's session start. The SDK documents only the range of
  `aiLevel`, 0 to 1. B's four lines (§6) are registered. B's §8: one node run of under a second overlapped run 1b's last 17 s; run 1
  crashed with none beside it.
  - The ring's digest (ea21c0f6) is the file before §8. Read at 883b11ae, commit 76fd908cd.
- **A re-exported the seven with a grid surface** (git-blob 88c2d9d1), on the librarian's line that his 04:29 word has since replaced.
  Every CSV is byte-equal to the plain export's.

## Ruled 04:3x: run 1d, and three reads beside it

- **Run 1d is run 1c again, unchanged** (`runs/run1c.cmd`), left to its 180 s cap. He is told to park car 0 and let it close itself
  (04:31). **The run 1c registration stands for run 1d, unscored so far.**
- **A, after run 1d's restore reads SAME:** re-export the seven and F1 with the builder's own asphalt (the panel's default,
  `{ make: ASPHALT }` in `app/core/textures.js`; his word). The grid set is kept beside it as `out-grid\`, not run. Each CSV and AI line
  stays byte-equal, shown by sha.
- **B, reads only** (hashing and reading files is not a test run; nothing that exercises the driver while AC is up): what in
  `carout/b_d691_t180_ai` differs from his installed mach6 among the files CSP loads to DRAW the car (`extension/`, the car's visual and
  display scripts, skins, lods, shadows), by file, with sha heads, the head e20c2488 against the installed v0.12.0.
  - inferred, the librarian's lead: the copy pairs the head's `extension/` and scripts with the installed release's model
    (`handback/p-l286-driver-B_2026-12-03.md:45-47`). A mismatch there is a candidate for a crash inside the renderer.
  - Then, design only: the driver holds a gear from the release, so it does not sit in neutral with throttle (two spells in run 1b).
- **C, reads only:** the minidumps in the two crash reports (run 1, run 1b; `runs/<run>/after/added/logs/`): the exception code, the
  faulting address as module and offset, the faulting thread's stack as module and offset, and whether both crashed at the same site.
  The module list also says which file "DWrite" is. And launch286's `race.ini` against the one in his Documents before the run
  (`runs/run1b-f1/before/doc-copy/cfg/race.ini`): sections and keys ours lacks or adds.
  - checked: no cdb on L (not on PATH, not under Windows Kits); python and `dumpbin` are there. The minidump layout is Microsoft's
    documented format; C looks it up.
  - Module and offset only in the hand-back. No AC or CSP code or listing into any repo.
- **The ladder and the sweep wait** for the crash to be understood.

## Collated 04:4x: run 1d (E, git-blob c702aca5), the crash dumps (C, `handback/p-l286-crash-read-C_2026-12-03.md`, git-blob f2589f38), the draw files (B, `handback/p-l286-drawdiff-B_2026-12-03.md`, git-blob da00076c); all read whole

- **Run 1d: no crash in 63.3 s, ended from inside AC** (58.6 s after CSP's load). His word, 04:39
  (`briefs/t180_export_ai_line.md`): "the car is bricked but it went over 40 seconds". **The run 1c registration is NOT MET either
  way:** no crash, and no 180 s.
  - What is in hand: two crashes with the local car at 21.4 and 32.7 s after load; two clean runs of his installed car at 30.5 and
    58.6 s. A lean toward the local car, not the registered test.
  - The `KN5MMF_BS` warning came at 33.4 s and nothing crashed for 29.5 s after it. So that line alone does not crash the game.
- **C: both crashes are one fault.** An access violation reading 0xFFFFFFFFFFFFFFFF on the main thread, in CSP's own dll (`dwrite.dll`
  in the AC folder: "Custom Shaders Patch for Assetto Corsa", 0.2.11.0), at +0x11CB614 and +0x11CB617, with the same 11 CSP return
  addresses under it in both runs, eight CSP frames inside AC's render call. The dumps cannot say what CSP was drawing. The
  librarian's inference that "DWrite" is CSP holds. Launch286's `race.ini` lacks nothing of his own file.
- **B: the local car draws with the head's `extension/`, against the installed model.** That folder adds what his installed car has
  none of: a cockpit display script that draws DirectWrite text into three off-screen canvases with two fonts loaded from files, a
  render camera that draws the scene a second time 40 times a second, and two effect scripts; `ACTIVE_FOR_LOD` goes from 256 to 1.
  Five mesh and node names those scripts look for are not in the installed model. Every other draw file is byte-equal or differs by
  the rename.
- **A reader subagent's web search** (`research/csp_crash_public_reports_2026-12-03.md`): nothing public matches the crash. A
  third-party archive of CSP's changelogs lists, after 0.2.11, "custom DWrite fonts no longer crash when pointing to a non-existent
  directory" and "rare crash related to caching for car physics scripts". Leads, not findings.

## Ruled 04:4x: run 1e, the local car with the installed car's draw files

- **B builds the split it proposed (its §3):** a second local car, the run-1b car `carout/b_d691_t180_ai` with its `extension/` and
  `skins/` replaced by the installed car's, and nothing else changed (the head's `data/` scripts and the run-1b driver stay). Its own
  folder; the run-1b car is kept. B shows the file list that differs, by sha, and runs its SDK-name and parse checks on what changed.
  - B also reads, in the head's display script, how the two font files are found (a path built from the car's folder, or fixed).
    One sentence in the hand-back; no car code.
- **A exports F1 and the seven with the builder's asphalt now** (AC is closed, both slots free at 10:4xZ).
- **Run 1e (E):** F1 with asphalt, B's new car as car 1, `AI_LEVEL=80`, LAPS 15, CAP_S 900, his own video settings. He drives car 0 as
  he likes.
- **Registered before run 1e:**
  - **if AC is still up 180 s after CSP's load, the cause is in what changed:** the head's draw files, or, less likely, the blank
    road surface together with them (runs 1c and 1d stayed up 30 and 59 s on the blank surface). The local car then runs with the
    installed draw files from here on;
  - **if AC crashes at the same site** (C's reader on the new dump: +0x11CB614 or +0x11CB617, the same path), the head's draw files
    are cleared. The next split is then the cold caches: the same run twice with AC's new cache files left in place between them
    (the web reader's lead);
  - a crash at a different site is a new fault and is read before anything else runs;
  - if he closes it before 180 s, it scores nothing, as runs 1c and 1d did.
- **After run 1e, whichever way:** B builds the gear hold (its §4, with its three registered lines) into the sweep car.

## Collated 04:4x: both pieces for run 1e are ready (A's "Asphalt" section, git-blob 467041c0; B's `handback/p-l286-split-B_2026-12-03.md`, git-blob a052842b; both read whole)

- **A:** F1 with the builder's asphalt is `C:\consonance-scratch\a-ladder\out\F1-bowl-default-lap-closed\` (kn5 `t180b_f_lap_bowl.kn5`).
  Its CSV (sha256 5be9c8b1…) and AI line (3e5a2909…) are byte-equal to the plain F1's. The seven are in `out\` too, 7 of 7 CSVs and AI
  lines byte-equal to the grid set's; the grid set is in `out-grid\`.
- **B:** the split car is `<B's scratch>/carout-split/b_d691_t180_ai`, 141 files: the run-1b car with `extension/` and `skins/` taken
  from the installed car (13 files equal to the install's, 128 equal to the run-1b car's, the driver `f36cb4a2…` among them). Parse and
  SDK-name checks pass on the three changed Lua files.
  - B's §4: the head's display script names its two fonts by bare file name, with no directory, and one name differs from the file
    on disk by case. inferred by the librarian, a lead only: the web reader's changelog line "custom DWrite fonts no longer crash when
    pointing to a non-existent directory" (`research/csp_crash_public_reports_2026-12-03.md`) is the nearest public fix to that.
- **Run 1e is as ruled above** ("Ruled 04:4x"), with its four registered lines. His word, 04:46: "also for the next test put the
  asphalt on".

## Collated 04:5x: run 1e (E, "ADDED 10:5xZ (run 1e)", git-blob aa999db1; read whole)

- **No crash. AC was up 290.1 s after CSP's load** and closed cleanly, ended from inside by him after the 180 s mark. His word, 04:54
  (`briefs/t180_export_ai_line.md`): "it went well. I let it do lots of laps."
- **The first registered line holds:** the cause was in what changed, the head's draw files (or, less likely, the blank surface with
  them). **The local car runs with the installed car's draw files from here on.**
  - The two changes are not split from each other. The split (the same car on the blank F1) is not ordered: no later run uses a
    blank surface, at his word, so it would spend his screen on a question nothing depends on.
- **The driver:** 11 laps at skill 0.61. The seven laps with no contact are 22.848 to 22.916 s, a range of 0.068 s, at 1.06 times the
  profile's own lap (21.52 s). Wheels outside 0, lateral at most 0.384 of the half-width. His words, 04:54: "very slow"; "could take
  more of an outside line with speed straightening up a little"; "super consistent at current pace".
- **The contact:** car 0 and car 1 collided at 27.8 s (he had reset onto the line). Car 1 flew 5.5 s, was towed, hung 1.4 m above the
  ground with the gas at 1, and its progress jumped back 344 m at 44.3 s.
- **Scored:** the librarian's run-1b line fires as worded (a tow in lap 2) with its condition unmet (the tow followed car 0's hit);
  on the laps with no contact the car needed no tow. B's 3 and 5 fire as worded inside the contact episode only; 1, 6 and 7 did not
  fire; 2 and 4 had no occasion.

## Ruled 04:5x: run 3, the pace sweep on F1, and what goes out beside it

- **B builds the car for run 3,** its own folder, the earlier cars kept: the sweep car (`carout-sweep`: the start hold and the sweep
  reader) with the installed car's `extension/` and `skins/` (as in `carout-split`), plus the gear hold of
  `handback/p-l286-drawdiff-B_2026-12-03.md` §4. Its checks as before; the differing files by sha. B's registered lines stand: the
  sweep's four (`p-l286-sweep-B` §6) and the gear hold's three.
  - **B also reads the tow in run 1e** (E's lap 2 lines): why the car moved at 179 to 314 km/h with the brake at 1 during the tow,
    why the tow dropped after 8 s with the car still off the ground, and what moved it back 344 m. Read and say; a change is ruled
    after.
- **Run 3 (E), when B's car is ready:** F1 with asphalt, that car as car 1, `t180_pace_sweep.txt` with `base=0.60`, `step=0.05`,
  `max=1.00`; LAPS 14, CAP_S 600, his own video. Nine laps bring it to 1.00.
  - He drives as he likes. **A lap with a contact from car 0** (a collision event on car 1, or car 0 within 5 m of it) **is not
    read;** the first failure that counts is one on a lap with no contact.
- **Registered before run 3, the librarian's:**
  - the profile's ceiling is its own claim of what holds. **On F1 car 1 finishes a lap at skill 1.00 with all four wheels on the road
    and no tow.** If it leaves the road or is towed at a skill under 0.90, on a lap with no contact, the model's car is faster than
    the real one on this bowl, and the grip figure is refitted from the ladder before any racing-line work;
  - **clean-lap time is within 1.10 times the profile's lap at every skill.** If the ratio passes 1.15 as the skill rises, the car's
    thrust or the pedals limit it, not the profile (B's line 3).
- **A, now:** his own 3,793 m lap (t09) exported with the builder's asphalt, its CSV and AI line byte-equal to the plain export's.
  Then the two ladder additions ruled at 04:3x and never rung: **3b,** the bank track's plan at a bank under 24.4° with the radius
  chosen so the model's ceiling is near 600 km/h; and **the loop at r 200** with no clearance note and the model's load through it.
  Both with asphalt, their figures added to the table.
- **A second pane, the builder's tests on GitHub:** `loop/packet_t180_ci_shards_2026-12-03.md`. GitHub's machines do the testing;
  nothing heavy runs here.
- **A third pane, the dream watcher's false stall line:** `loop/packet_room_dream_watch_skip_line_2026-12-03.md`. Its one test run
  waits while AC is up.
- **Default after run 3, to be ruled from its record:** his own lap (t09) at a skill the sweep showed safe, then the ladder in the
  order of "Ruled 04:3x", each with the sweep. B's lift window for the oval is built after run 3, not into this car.
- **Later, named:** the driver reacting to other cars (his question, 04:56). A reader's design note is being written to
  `research/t180_driver_reacts_to_other_cars_2026-12-03.md`.

## Read 04:5x by the librarian: his own laps in run 1e's record (one `node -e` over `runs/run1e-f1-rec`, car 0)

His words, 04:57 (`briefs/t180_export_ai_line.md`): "if you look at the two semi fast laps i did you can see closer to my pace ... u can
still see my line". No replay is needed: the recorder samples both cars every 0.1 s.
- **His clean flying lap** (270.278 to 285.459 s): **15.181 s,** average 354 km/h, 232 to 507 km/h, no events, wheels outside 0.
  The two laps before it (25.709 and 27.443 s) each hold a stop and a flight off the road.
- **The AI's clean lap** (254.599 to 277.447 s): 22.848 s, average 235 km/h, 137 to 370 km/h.
- **Across the road** (`lat`, a fraction of the half-width; both run to the same side of the centre): his median is 0.46, from −0.26
  to 0.66; the AI's is 0.23, from −0.10 to 0.38.
- **By tenth of the lap, median km/h and `lat`:**

| tenth | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| him, km/h | 419 | 476 | 263 | 306 | 369 | 450 | 487 | 375 | 340 | 326 |
| the AI, km/h | 224 | 277 | 186 | 212 | 280 | 334 | 358 | 284 | 213 | 164 |
| him, lat | 0.37 | 0.36 | 0.53 | 0.47 | 0.09 | −0.18 | 0.32 | 0.50 | 0.54 | 0.63 |
| the AI, lat | −0.02 | −0.02 | 0.23 | 0.24 | 0.23 | 0.18 | 0.14 | 0.30 | 0.28 | 0.26 |

- inferred: at 1.06 times the profile's time, the AI would lap in 15.2 s at a skill near 0.92 (21.52 × 0.61 × 1.06 / 15.18). So the
  sweep of run 3 passes his lap's pace around its seventh or eighth lap, if the car holds.
- **For the racing line (P1b, later):** his line uses the road from −0.26 to 0.66 of the half-width and crosses the centre once; the
  AI holds 0.14 to 0.30 in the same stretch. This is the first reading of his line on a track the builder made.
- **His rule for traffic, 04:58:** "in t-180s, sometimes it is better to stay on the track then fly off to avoid traffic". Passed to
  the reader writing `research/t180_driver_reacts_to_other_cars_2026-12-03.md`: staying on the road ranks above avoiding a contact.

## Collated 05:0x: his own lap with asphalt, and 3b and 4b (A, last section, git-blob ffddc432; read whole)

- **His 3,793 m lap with asphalt:** `C:\consonance-scratch\a-ladder\out\own_lap_3793m\`, 11 files; its CSV (sha256 `4680981a0efddfc4…`)
  and AI line (`9706baf14f0d566d…`) are byte-equal to the plain export's.
- **3b,** `ladder_3b_bank15_r100`: the bank track's plan at 15.00°, ends r 100.3 m, 1,530.8 m; the model's ceiling 599.1 km/h through
  the constant bank, least 574.0 km/h in the ramp.
- **4b,** `ladder_4b_loop_r200`: a loop of r 199.6 m, 5,387.8 m; floor at the top 95.8 km/h; the profile enters at 595.8 km/h and
  takes the top at 724.4. No clearance note and no load note.
- **The model's load in the loops:** track 4 (r 100) at most 53.2 g; 4b (r 200) at most 39.9 g, over 20 g on 2,348 of 2,457 loop
  samples. A corrected its own "roughly halve": the bigger loop is entered faster, and the load goes with the speed squared.
  - So neither loop is a low-load case at the profile's speeds. On the loop tracks the first laps of a sweep, at low skill, are the
    low-load reading; the profile's top speed there is not a first run.
- **The ladder order stands, with 3b after 3 and 4b in place of 4 first:** 2b, 2a, 2c, 1, 3, 3b, 4b, 4, 5.

## Ruled 05:0x for A (to go with the next ring): his line in run 1e against the racing line we already have

TIER: check it — seen at once: yes (two lines on one road, in metres); cheap to undo: yes (a read in scratch, nothing lands)

His words, 04:54: "could take more of an outside line with speed straightening up a little". The record of run 1e holds his clean lap
(270.278 to 285.459 s, car 0; `C:\consonance-scratch\e-l286\runs\run1e-f1-rec`, columns in each file's `H cols_S` line).
- Export the asphalt F1 from builder `origin/d691-racing-line-a` (40f4187) so that it writes `ai/t180_racing_line.csv`.
- **Per metre of the lap, three offsets across the road, in metres from the centre:** his (the record's `lat` times the half-width), the
  racing line's, and the AI's clean lap (254.599 to 277.447 s, car 1).
- **Report:** the median and 90th-percentile gap between his line and the racing line, and between his line and the AI's; where on
  the lap the racing line and his disagree in sign; the profile's lap time on the racing line against the centre line's.
- **Registered:** the racing line is the better base for the driver on this track if its median gap to his line is under half the
  centre line's median gap to his line. If it is not, the minimum-curvature line is not his line on this bowl, and what he
  does differently is named from the record (where he runs wide and where he cuts in).
- No change to the driver in this step. `tasklist` first; the export under `heavy-run`; nothing while AC runs.

## Added 05:1x by the librarian: both clean laps drawn on the bowl, for him

- A page for him, from run 1e's record and the F1 export's own centre line (`C:\consonance-scratch\lib-local\line1e\page.js`, one run):
  https://claude.ai/artifact/TtxeSSgDMEdCHMH26FcwXk (private to him). The bowl from above with both laps, and the lap unrolled.
- **Read while making it** (one run of `page.js`): a positive `lat` is toward the OUTSIDE of the loop (290 of 290 samples with
  |lat| over 0.15, tested against the centre line's centroid); the half-width is 15.52 m (the car's distance from the centre line over
  |lat|, median; 15.50 to 15.59 at the 10th and 90th percentiles). The lap is two long turns of about 177 m and 194 m radius
  (rows 310 to 864 and 889 to 1,473) and one straight through the start.
- **In metres from the middle, positive outward:** his clean lap runs from −4.0 to 10.2, median 7.2; the AI's from −1.6 to 5.9,
  median 3.5. He is the further OUT, which is what he asked of the AI ("more of an outside line").
- **Corrected in place, before any ring:** the ruling for A above said "banked bowl" and "high on the bank". The centre line's height
  is 0 on every row of the CSV, and the road's cross-section was not checked by me; the words are now "this bowl" and "where he runs
  wide and where he cuts in". The same word in my prompt to the traffic reader is marked in its note.

## Collated 05:1x: the run-3 car, and the tow in run 1e (B, `handback/p-l286-run3car-B_2026-12-03.md`, git-blob c8dd587e; read whole)

- **The run-3 car is built:** B's scratch `carout-run3/b_d691_t180_ai`, 141 files. It differs from the split car (run 1e) in two
  files: the driver script (sha256 `2c41083d707ded8f`) and the sweep reader (`9da80db640a50d71`, unchanged since the sweep hand-back).
  Its `extension/` and `skins/` equal the installed car's 13 files. Parse 25 of 25; CSP names 0 problems, with three seeded wrong
  names caught; the reader's 52 of 52. The earlier cars are kept.
- **The gear hold:** after AC's session start the car waits, for at most 2 s, until it is in gear and the controls are unlocked, then
  logs the release. A spell out of gear with gas is warned, never cut. Its three registered lines stand, with the sweep's four.
- **The tow in run 1e, read (no change built):**
  - **Car 1 was sent to its own pit box twice** (record 33.41 s and 44.0 s; both land at row 238, within 0.2 m of the model's
    `AC_PIT_1`). Neither was our tow nor E's app (no teleport in either; B's grep). inferred by B: AC or CSP moves a stuck AI car.
  - The 179 to 314 km/h was the tow pulling the car 264 m in a straight line across the infield to a target fixed before the first
    pit move. The brake at 1 was a pedal command only; during a tow the wheels and the car's brake are off.
  - The tow let go at its 8 s limit with the car 10.7 m up and still moving, because its 3 g cap is on the whole pull and the
    target was far away sideways. The car fell, lay with no wheel loaded for 3.7 s, and AC's second pit move put it back on its wheels.
  - **Three faults named by B:** the tow keeps its target when the car is moved under it; it caps the vertical with the
    horizontal; it can let go of a car 10 m up.
- **Ruled:** run 3 goes with this car as it is. **B writes the tow change now, with no runs while AC is up:** end the tow when the car
  jumps more than 20 m in one step (something else moved it); cap the vertical part apart from the horizontal; never let go more than
  2 m above the road (lower it first). Each with its registered line, read on E's record. Its checks run when AC has closed. The
  fourth idea (leave a car in its pit box to AC) waits for a record that shows which program moves it.
- **For E's report on run 3, per lap of car 1:** the skill from CSP's "pace sweep" line; the lap time from crossing to crossing in the
  record; its ratio to the profile's lap at that skill; the largest |lat|; wheels outside; tows; whether car 0 touched it or came
  within 5 m. The release line and any gear warning. And car 0's laps the same way, with his `lat` range on each clean one.
- **A's read ("Ruled 05:0x for A") uses run 3's record as well as run 1e's** for his line, and its export runs after AC has closed.

## Amended 05:0x at his word: which laps of run 3 are read

His words, 05:09 (`briefs/t180_export_ai_line.md`): "make it so as long as i dont touch him its good".
- **A lap of car 1 is read unless car 0 touched it in that lap** (a collision event on car 1 with car 0 near, as in run 1e). Coming
  close without a touch no longer drops a lap. The "within 5 m" rule in "Ruled 04:5x" and in the 05:1x report list is withdrawn.
- E still gives car 0's closest distance on each lap, as a figure beside the lap, so a lap that reads oddly can be looked at.
- The librarian's two registered lines already say "on a lap with no contact", and stand as written.

## Read 05:1x by the librarian: run 3 from E's files, before E's ring (`runs/run3-f1.out`, CSP's log, the record; `lib-local/line1e/run3.js`, `run3b.js`, one run each)

His words, 05:14 (`briefs/t180_export_ai_line.md`): "it was amazing, just about as fast as me if i was at home on my setup".
- **AC ran 268.7 s and exited code 0; the run ended by itself** (`end reason=laps`, car 1's 14 laps). CSP's log has no `Crash!`, no
  stuck line and no tow line.
- **The start:** `released in gear 6 at 0.00 s after the start`; car 1 first moved at 11.69 s (the session started at 11.57 s); its
  longest spell in neutral with gas in the first 20 s is 0.0 s.
- **The sweep:** one "pace sweep" line a lap, 0.60 to 1.00 in steps of 0.05, then 1.00.

| lap | skill | lap s (crossing to crossing) | km/h, least to most | `lat`, least to most | wheels out | car 0's nearest, m | times the profile's lap |
|---|---|---|---|---|---|---|---|
| 2 | 0.65 | 21.536 | 145–394 | −0.12..0.40 | 0 | 55.3 | 1.066 |
| 3 | 0.70 | 20.149 | 154–424 | −0.13..0.42 | 0 | 5.4 | 1.074 |
| 4 | 0.75 | 18.941 | 164–452 | −0.17..0.47 | 0 | 159.4 | 1.082 |
| 5 | 0.80 | 17.989 | 174–478 | −0.19..0.52 | 0 | 214.9 | 1.096 |
| 6 | 0.85 | 17.219 | 184–505 | −0.20..0.57 | 0 | 8.2 | 1.115 |
| 7 | 0.90 | 16.699 | 194–523 | −0.21..0.62 | 0 | 17.8 | 1.145 |
| 8 | 0.95 | 16.302 | 205–528 | −0.22..0.64 | 0 | 10.7 | 1.180 |
| 9 | 1.00 | 16.148 | 215–533 | −0.23..0.65 | 0 | 6.0 | a collision event on car 1: not read |
| 10 | 1.00 | 18.623 | 7–534 | | 0 | 7.8 | starts inside that contact's recovery: not read |
| 11 | 1.00 | 15.641 | 218–537 | −0.21..0.62 | 0 | 5.4 | 1.192 |
| 12 | 1.00 | 15.638 | 218–538 | −0.21..0.64 | 0 | 104.4 | 1.191 |
| 13 | 1.00 | 15.654 | 218–537 | −0.21..0.64 | 0 | 14.2 | 1.193 |
| 14 | 1.00 | 17.017 | 218–537 | −0.21..0.64 | 0 | 3.9 | the record has a 1.38 s gap at 252.08 s; without it 15.64 |

- The profile's lap at skill 1.00 is 13.13 s (summed over the CSV), 230 to 627 km/h.
- **Scored, the librarian's two lines (registered at "Ruled 04:5x"):**
  - **MET:** car 1 finished laps at skill 1.00 (11, 12, 13) with wheels outside 0 and no tow. Nothing left the road at any skill.
  - **FIRED:** "clean-lap time is within 1.10 times the profile's lap at every skill." The ratio rises from 1.066 at 0.65 to 1.115 at
    0.85, 1.145 at 0.90, 1.180 at 0.95 and 1.19 at 1.00. By the line, the car's thrust or the pedals limit it, not the profile: at
    skill 1.00 the gas is at 1 on 44% of lap 12's samples and the car tops out at 538 km/h against the profile's 627, while its
    least speed is 218 against the profile's 230. **The model's car is faster than the real one at the top end on this track.**
- **Against his lap of run 1e** (15.181 s, 232 to 507 km/h): the AI at 1.00 laps in 15.64 s, 218 to 538 km/h. It is quicker
  where the lap is fastest and slower where it is slowest. inferred: the 0.46 s between them is the line, as he said at 04:54.
- **As the skill rises the car runs wider:** the most outward `lat` goes from 0.40 at 0.65 to 0.64 at 1.00 (9.9 m from the middle of
  a road whose edge is at 15.5 m). It is tracking error, not a chosen line.
- His own laps in run 3 hold no clean one (stops, flights and contacts on each), so his line is still read from run 1e.
- B's sweep lines and gear-hold lines: none fired by this read; E scores them in its report.

## Ruled 05:2x: after run 3, the long oval next (run 4), then his own lap (run 2) with the fixed tow

- **AC closed at 11:14:15Z** (run 3's `.out`; `tasklist` 0 at 11:2xZ; the restore printed SAME twice). The orders that waited on that go now:
  **A's export and read** ("Ruled 05:0x for A"), and **B's assembly and checks of the tow change** in its own car folder.
- **Why the oval comes before his lap:** run 3 fired the line on the top end (538 km/h reached against the profile's 627), and track 1
  is the one track built to read thrust: two 4,000 m straights. His own lap has a climb to vertical and an upside-down stretch; a
  fall there meets the old tow, whose three faults B has just named. So his lap runs with the fixed tow, one run later.
- **Run 4 (E), after E's report on run 3 is filed:** `C:\consonance-scratch\a-ladder\out\ladder_1_oval` (9,142.5 m, asphalt), the
  run-3 car (`carout-run3`) with that track's CSV, `t180_pace_sweep.txt` `base=0.80`, `step=0.10`, `max=1.00`; LAPS 5, CAP_S 480,
  his own video. The profile's lap is 55.7 s at 0.80, 49.5 at 0.90, 44.5 at 1.00; ends at 387 km/h, 3,812 rows at the 970 cap.
  - **Report:** on each lap at skill 1.00, car 1's speed every 250 m down each straight from the turn's exit, with the gas; the
    distance from the exit at which it first passes 600, 700, 800, 900 and 950 km/h; its least speed and largest |lat| through each
    end; tows; touches (a lap he touched it in is not read). The same for car 0 where he has a clean lap.
- **Registered before run 4, the librarian's:**
  - **the model's thrust is too strong.** The model reaches its 970 km/h cap 1,824 m after the end's exit. On a lap at skill 1.00
    with the gas at 1 down the straight, car 1 does NOT pass 950 km/h within 2,000 m of the exit. If it does, the thrust is right,
    run 3's shortfall was the driver lifting in the turns, and B reads the gas trace of run 3's lap 12 instead;
  - **the ends hold:** at skill 1.00 car 1 takes both ends with wheels outside 0 and no tow, at no less than 0.90 of the
    profile's 387 km/h. If it runs off or is towed there, the grip figure is too high at this radius (149.7 m) and 2a, 2b and 2c
    come next, ahead of his lap.
- **Then run 2: his own 3,793 m lap** (`out\own_lap_3793m`, asphalt; the profile's lap 27.1 s at 1.00, 197 to 919 km/h, a floor on
  1,051 rows), with B's tow car once its checks are in and read, the sweep from 0.60. Ruled in full after run 4's record.
- **A, after its line read:** refit the model's thrust from run 4's speed-against-distance at full gas, and say what the refit
  changes in F1's and his lap's profiles. No profile is re-exported into a test track until that is read.

## Collated 05:2x: run 3 (E, "ADDED 11:2xZ (run 3)", git-blob b3d7a43f; read whole)

- **E's report agrees with the librarian's read above on every scored line:** the first line HOLDS, the second FIRES (1.115 at 0.85,
  1.180 at 0.95, 1.191 to 1.192 at 1.00); B's sweep lines 1 to 3 and gear-hold lines 1 to 3 did not fire; restore SAME and SAME.
- **Three corrections of the librarian's read, from E's:**
  - **Laps at 1.00:** four clean ones, 11 to 14, by AC's own timer 15.640, 15.643, 15.652 and 15.643 s (a range of 0.012 s). Lap 14
    is a whole lap: the record's clock ran on through a 1.28 s hitch that AC's timer did not count. The librarian's table gave the
    record's 17.017 s and a "1.38 s gap".
  - **Two touches, not one:** lap 1 at 28.3 s and lap 9 at 180.5 s (depth 0.279). The librarian told him one.
  - **Gas at 1:** 38 to 41% of samples on laps 11 to 14 by E's count (the librarian's 44% counted gas at or over 0.99).
- **What E adds:** the share of the lap at full gas grows with the skill (0% at 0.65, 14% at 0.80, 31% at 0.90, 38 to 41% at 1.00)
  while the median speed against target falls (0.953 to about 0.87). From 0.85 up the car is at full gas and still under target.
  Lap 1 is now a standing-start lap (24.511 s), since the car waits for the start.
- **The ruling stands as rung** ("Ruled 05:2x"): run 4 on the long oval reads the thrust; his own lap follows with the fixed tow.

## Read 05:2x by the librarian, at his word: is the model's 627 km/h out of the car's reach, or only out of this line's? (`lib-local/line1e/acc.js`, one run over run 3's record)

His words, 05:19 (`briefs/t180_export_ai_line.md`): "the 627 is probably the perfect lap".
- **Forward acceleration with the gas at 1,** the car on laps 11 to 14 (median of sample-to-sample speed changes) against the model's
  own thrust-limited rows in the CSV, by speed:

| km/h | the model, m/s² | the car, m/s² | samples (model, car) |
|---|---|---|---|
| 250–300 | 29.8 | 21.6 | 35, 16 |
| 300–350 | 28.6 | 11.7 | 44, 97 |
| 350–400 | 27.0 | 19.8 | 54, 53 |
| 400–450 | 24.3 | 16.2 | 88, 48 |
| 450–500 | 22.9 | 21.5 | 157, 26 |
| 500–540 | 23.2 | 20.2 | 81, 20 |

- **By tenth of the lap, the share of samples at full gas and the median speed over the target:** 72%/0.88, 30%/0.84, 0%/0.87,
  97%/0.84, 100%/0.76, 100%/0.78, 76%/0.86, 0%/0.92, 0%/0.95, 0%/0.89. The car is furthest under its target in tenths 5 and 6, at
  full gas, inside the first long turn (rows 310 to 864).
- **What it supports of his point:** above 450 km/h, where the lap is straightest, the car gains speed at 0.87 to 0.94 of the model's
  rate. The engine is not far short. Where it is turning hard (300 to 450 km/h) it gains at 0.41 to 0.73 of the model's rate.
  inferred: the model lets the car take full thrust while cornering at its limit, and the real car loses much of it there; a line
  that straightens the exit, as he asked at 04:54, would recover part of it. Whether a perfect line reaches 627 is not shown.
- **This leans against my own first line for run 4** (registered before this read: the car does not pass 950 km/h within 2,000 m of
  the exit). The line stands as registered; the oval's straight decides it. Small samples (20 to 26 at the top), one run.
- **For A's refit, after run 4:** two terms, not one: the straight-line thrust (from the oval), and what turning costs the
  acceleration (from the bowl, the table above), before any change to the thrust figure alone.

## Collated 05:2x: the tow car (B, `handback/p-l286-tow-B_2026-12-03.md`, git-blob 7e0a12b3; read whole)

- **Built:** B's scratch `carout-tow/b_d691_t180_ai`, 141 files, one of them different from the run-3 car: the driver script
  (sha256 `7cf187c8c86672ca`, 867 lines). `carout-run3` is untouched for run 4.
- **The three changes, as ruled:** the tow ends at once if the car moves more than 20 m in one physics step, and the driver
  re-finds the line; the pull along the road's normal is capped at 2 g apart from the 3 g across it; and it never lets go more
  than 2 m above the road. At 8 s it no longer drops the car: it holds on, aims at the nearest row and lets go once the car is at
  2 m or under and slower than 5 m/s. Each release logs its height.
- **Checks, each gated on no acs.exe:** assembled 867 lines; parse 25 of 25; CSP names 0 problems, with four seeded wrong names
  caught; the sweep reader's 52 of 52.
- **Not checked, said by B:** how the tow behaves. B's interpreter has no physics, so the caps, the jump and the release height are
  read from the code. **The first run with this car is their first test.**
- **B's three registered lines stand** (its §4: the jump, the vertical cap, the release height), **and one cost B named:** with no
  time limit past 8 s, a car the tow cannot bring down stays held; a tow still running 20 s after its stuck line reads against the
  design.
- This car goes into his own lap (run 2), ruled after run 4's record is read.

## Collated 05:2x: his line against the racing line (A, `handback/p-l286-line-A_2026-12-03.md`, git-blob 6b94ae3d; read whole)

- **The registered line FAILS on both of his clean laps.** The least-curvature racing line of 40f4187 is not his line on this bowl:
  its median gap to him is 9.37 m (run 1e) and 5.85 m (run 3), against the centre line's 6.67 and 7.93 m. It had to be under half
  of the centre's.
- **By the line's other branch, what he does differently:** he runs wide through both long turns (about +7 to +9 m outward) where
  the racing line goes to the inside (−7 to −9 m), and he does not swing to the outer edge on the exits where it does (+13 m).
  **His line is close to a constant +7 m outward:** a constant +7 m line lies 1.94 m (run 1e) and 1.60 m (run 3) from him at the
  median, inside his own lap-to-lap spread of 2.53 m.
- **The racing line is also the slower one by the model's own clock:** 13.516 s against the centre line's 13.126 s.
- **A found a clean lap of his in run 3** (32.193 to 48.522 s by the CSV's metre 0, 16.329 s, wheels out 0, no collision) that
  the librarian's read and E's table had not counted; their windows are AC's line.
- **The road is cupped:** A reads his +17.7 m in run 3 (past the 15.52 m half-width, `lat` 1.149, wheels outside 0) as the cup's
  edge, and says of the racing line that its cost "counts the turn the tyres hold, not the cup's own wall, which carries a car round
  the outside". inferred by A. So the librarian's "banked" was not wrong about the edges and was still unchecked when written.
- **Checked by A:** `lat` times 15.52 agrees with the car's own position to 0.004 to 0.015 m on all four laps; the export's AI line
  and CSV are byte-equal to the F1 that runs 1e and 3 drove.

## Ruled 05:2x: the outside line, built from his own line and read on the bowl

TIER: check it — seen at once: yes (a lap time and a line in metres, in E's record); cheap to undo: yes (a CSV in scratch and a run)

- **The question his 04:54 words and A's read leave:** does the car lap faster on his line because the cup's wall carries it, and
  does the model know that? The model's profile is computed on the centre line.
- **A, after the thrust refit** (writing may start now; exports and runs only with AC closed, gated):
  - a profile for the asphalt F1 along a line a constant **+7 m outward** of the centre, with the road's own cross-slope at that
    offset in the ceiling. Same CSV shape, its rows the offset line's own points.
  - Report: the model's lap on it against the centre's 13.126 s; its least speed in each turn against the centre's 230 km/h; the
    cross-slope at +7 m; and the same at +5 m and +9 m, so the choice of 7 is seen and not assumed.
  - **Registered:** the model's lap on the +7 m line is shorter than on the centre line. If it is not, the profile does not see what
    the cup's wall gives, and the cross-slope is what is missing from it; that is named before any run on the line.
- **B, now, a read with no runs:** does the driver follow the CSV's own points (so that a CSV whose rows are the offset line is driven
  with no change to the driver), or the game's spline with the CSV for speed only? If the second, what the smallest change is.
- **Then run 5 (E), ruled after both are read:** F1 with asphalt, the offset line's CSV, the sweep from 0.90. The reading is car 1's
  clean lap at 1.00 against 15.64 s (the centre line, run 3) and his 15.18 s.
- **Not a rule for other tracks yet.** One bowl, two of his laps. His own 3,793 m lap (run 2) still comes first, on its centre line.

## Read 05:3x by the librarian: run 4 from E's files, before E's ring (`runs/run4-oval.out`, CSP's and AC's logs, the record; `lib-local/line1e/run4.js`, `run4b.js`, one run each)

His words, 05:23 (`briefs/t180_export_ai_line.md`): "something isnt right, it did a lap, but its like will glitch out and fly into the
air when resetting, i think it did crash by itself tho".
- **Not a crash by the game's own files:** acs.exe exited code 0 after 236.9 s; AC's `log.txt` ends `CLEAN EXIT`; CSP's log ends with
  the replay recorder closing and has no `Crash!`. Restore SAME and SAME. The record has no `end` event from E's app (no lap count
  or cap reached), so something else closed it; what, is not read yet.
- **Lap 1 at skill 0.80 was whole:** 776 km/h held down both straights (0.80 of the 970 cap) with the gas at 0.4 to 0.6 on the way
  up; the ends at 280 to 300 km/h; wheels outside 0. **But it was already wide in the ends:** `lat` to 0.68 in the second end and
  0.85 in the first, with the steering never past 0.30 of lock.
- **At skill 0.90 it left the road at the entry to the second end, with no one near it** (car 0 was about 4 km away). From 72.4
  to 73.4 s `lat` went 0.05 → 1.03 at 378 → 315 km/h; its speed was never over 0.96 of its target; **its steering never passed
  0.32 of lock.** From 73.6 s there is no ground under it.
- **Then the old tow, five times** (CSP's log: stuck "off the line" at rows 8857, 4285, 8417, 8873, 4279, 8906; four "tow dropped
  after 8 s"), with flights of 5 to 10 s in the record. That is what he saw. This car has the old tow by the librarian's ruling.
- **Scored, the librarian's two lines for run 4:**
  - **the ends: FIRES,** and earlier than written. The car ran off and was towed at the second end at 0.90, on a lap with no
    contact. By the line, 2a, 2b and 2c come ahead of his lap.
    **Its stated cause is not shown.** The line blames the grip figure; the record shows a car under its target speed running
    wide with two thirds of its steering unused. The first suspect is the driver's steering at speed, not the tyres. The same
    drift is in run 3 (the most outward `lat` grew from 0.40 to 0.64 as the skill rose).
  - **the thrust: NOT SCORED.** No lap at skill 1.00 was driven. What the record does show: at 0.80 the car followed its target
    up the straight on part gas.
- **THE LIBRARIAN'S MISS:** "Ruled 05:2x" put the oval before his lap because "a fall there meets the old tow", and sent the
  old tow to the oval as if nothing could fall there. The ends are 150 m turns entered from 776 km/h. He watched the old tow's
  faults again for it.

## Ruled 05:3x: after run 4, the steering is read before any more runs; his own lap waits

- **The old tow runs nowhere again.** Every run from here uses `carout-tow` or a car built on it.
- **B, now (AC is closed; runs gated):** read the driver's steering law against two traces in E's records:
  run 4, car 1, 72.4 to 73.4 s (`lat` 0.05 → 1.03 with the steering at 0.05 to 0.32 of lock and the speed under target), and
  run 3's laps 2 to 13 (the most outward `lat` growing from 0.40 to 0.64 with the skill).
  - Say which it is: a cap or a gain in the driver that falls with speed; the look-ahead; or tyres with no more to give (what
    the record's slip or load columns show at that moment). Name the evidence for the one chosen and against the others.
  - If it is the driver: the smallest change, in a car built on `carout-tow`, with its registered line (for example: on the oval's
    ends at 0.80, the largest |lat| is under 0.30).
  - The earlier question (does the driver follow the CSV's own points) rides with this answer.
- **Run 5 (E), ruled in full after B's answer is read:** the same oval, the sweep `base=0.70`, `step=0.10`, `max=1.00`, with B's new
  car. It reads the ends again and, if a lap at 1.00 is reached, the thrust line that run 4 could not score. One track, so the
  change is read against run 4 and nothing else moves.
- **2a, 2b and 2c follow run 5,** as the fired line says, if the car still leaves the road with its steering used.
- **His own 3,793 m lap waits** until the car holds the oval's ends at 0.90: his lap asks for more than they do.
- **A's thrust refit from run 4 is narrowed:** no lap at 1.00 exists. A reads what run 4's lap 1 gives (the speed against
  distance up the straight at 0.80, the gas used, and the coast-down from 776 km/h with the brake at 0.1) and says what it can
  and cannot fix in the model. The +7 m outward profile for F1 stands as ruled.

## Collated 05:3x: what the driver steers by (B, `handback/p-l286-tow-B_2026-12-03.md` §5, git-blob bd865569; §5 read whole)

- **The driver steers by the CSV's own points, never the game's spline** (B's grep of its two driver parts: 0 reads of the spline).
  Where the car is, the pull toward the line, the two aim points (rows 30 and 45 ahead, scaled by speed), the speed target, the
  "off the line" check and the tow's target are all CSV rows. **A CSV whose rows are an offset line is driven with no driver change.**
- **Three conditions on that CSV, for A:**
  1. rows about 1 m apart along the offset line itself (resampled at 1 m of its own length, `s_m` counting those metres). The driver
     counts rows as metres, so the centre's rows pushed sideways would stretch the aim and braking distances by (R + 7)/R on a turn;
  2. speeds computed for the offset line (the centre's speeds would only hold the car back);
  3. the last row within 5 m of the first, which an offset of a closed line keeps.
- **What still follows the game's spline:** AC's lap count (so the sweep's steps), and E's `lat` and progress columns.
- **For the steering read ruled at 05:3x:** the aim points sit 30 and 45 rows ahead "scaled by speed". That scaling is the first
  thing to hold against run 4's 72.4 to 73.4 s.

## Collated 05:3x: run 4 (E, "ADDED 11:3xZ (run 4)", git-blob 592406fc; read whole)

- **E's report agrees with the librarian's read on the run's shape:** no crash (ended from inside AC, as runs 1d and 1e were; `CLEAN
  EXIT`); lap 1 at 0.80 whole (AC 60.322 s against the profile's 55.7 s); at 0.90 the car ran off end 2 on its first entry,
  untouched (car 0 was 4,110 m away); restore SAME and SAME.
- **Corrections of the librarian's read, from E's:**
  - **Six stucks, five tows dropped and one arrived** (the librarian wrote "five times" and "four dropped").
  - **The entry:** end 2 at row 8670 at 337 km/h against a target of 352. At 0.80 the car was already under its target in the
    ends (least 283.5 and 266.3 km/h against 310) and out toward the edge (`lat` 0.85 and 0.68).
  - **The steering column is contested.** E reads `steer` as degrees ("−0.3° to 0°", "never beyond ±1.0° over the whole run") and
    infers that B's driver places the car itself, so "the steer value says nothing". The librarian read the same column as a
    fraction of lock ("never past 0.32") and told him so. B's own read of run 1e called the column's swings "full lock". **Neither
    reading is checked;** B's steering read, already ordered, settles what the column is before anything rests on it.
  - The profile reaches its cap 1,886 m after the end's last row by E's measure; the packet's 1,824 m is from a point 62 m later.
- **What E adds:** at 0.80 the car met the target's speed against distance with the gas at 0.37 to 0.59, so the drive was not the
  limit there. Car 0 reached 646 km/h on his one lap and passed 600 km/h 565 m after an end; the profile at 1.00 passes it at 358 m.
- **Both of the librarian's lines for run 4 are not scorable as worded** (no lap at 1.00); the ends' failure branch is met one step
  lower, at 0.90, and its consequence is 2a, 2b and 2c ahead of his lap.

## Ruled 05:3x, amending the ruling above: run 5 is the mid-speed turn track (2b) with the tow car, now

- **Why now, before B's read is in:** the run is useful under either answer. It measures the speed at which this car, with this
  driver, stops holding a steady 204.6 m turn; and it is the tow change's first test. He is at the screen.
- **Run 5 (E):** `C:\consonance-scratch\a-ladder\out\ladder_2b_turns_r206` (1,676.3 m, asphalt; the model's ceiling in the ends is
  496.6 km/h), **`carout-tow`** with that track's CSV, `t180_pace_sweep.txt` `base=0.50`, `step=0.05`, `max=0.90`; LAPS 10,
  CAP_S 480, his own video. The profile's lap is 23.6 s at 0.50 and 13.1 s at 0.90.
  - **Report, per lap of car 1:** the skill; through each end, the least and median speed, the largest |lat|, wheels outside and
    samples with no ground; the sideways acceleration held (v²/r at the median speed); tows, with B's new lines and their heights;
    whether car 0 touched it. The first skill at which it leaves the road. B's three tow lines scored (its tow hand-back §4).
- **Registered before run 5, the librarian's** (from the oval: about 4.0 g held at 0.80 with `lat` to 0.85; lost by about 6 g):
  - car 1 first leaves the road (|`lat`| over 1, or no ground) at a skill from 0.60 to 0.80, which is 298 to 398 km/h and 3.4 to
    6.1 g on this radius. **If it still holds the ends at 0.85** (422 km/h, 6.9 g), the oval's failure was the turn-in from the
    straight and not the steady turn, and the driver's entry is what B changes;
  - **if it leaves the road under 0.60,** the model's grip is more than twice too high at this speed and no track's profile above
    0.5 can be trusted until A refits it.
- **The oval again (the run ruled above as "run 5") becomes run 6,** after B's steering read, with a car built on `carout-tow`.
- 2a and 2c follow 2b with the same sweep, one track per run, unless B's read changes the driver first.

## Collated 05:3x: the thrust refit (A, `handback/p-l286-line-A_2026-12-03.md` "Part 2", read whole; the ring's git-blob d08a1ed5, the file since moved to 1c383167 with a Part 3 that is read below ahead of its ring)

- **His car (car 0) tops out at about 646 km/h on the flat.** 313 of 347 full-gas samples over 600 km/h sit at 645 to 646, all in 6th
  gear at 8,352 to 9,205 rpm. inferred by A: the rev limit in top gear, not drag. The model caps the car at 970 km/h.
- **Its full-gas acceleration fits at 0.858 of the thrust table** (median over 374 samples from 50 to 644 km/h; the model uses
  1.2). So the model gave the car 1.40 times the thrust his car showed, and 324 km/h more top speed.
- **What the refit (0.858, 646) changes, nothing re-exported:** F1's profile lap 13.126 → 13.566 s (top 626.8 → 594.9 km/h, 819 of
  1,491 rows move); his own lap 27.120 → 29.786 s (top 919.0 → 646.0, 3,219 of 3,793 rows move, the most by −273 km/h). On his
  lap the top speed matters most: "the profile asked 919 km/h of a car that stops at 646".
- **Car 1 is left out of the fit:** its recorded `gas` is not what drives it (11.5 m/s² gained at a recorded 0.46 to 0.49). It
  reached 776 km/h held, and 872.6 at most, in the same run.
- **THE QUESTION THIS OPENS, the librarian's, not answered by any file read here:** car 0 stops at 646 and car 1 does not. They are
  not driven the same way. If B's driver moves car 1 by its own forces (E's inference at run 4, and B's "it moves the car by force
  only" at the tow read), then **the profile's car should be HIS car's limits, so that skill 1.00 is his car's perfect lap,** and the
  refit is the right direction whatever car 1 itself could do. B says how car 1 is propelled and turned, in the steering read. No
  profile is re-exported into a test track until that is read.
- **For him:** whether his car passes 646 km/h by any means (a boost) is his to say; the model's 970 came from somewhere.
- **Part 3, read ahead of its ring (the +5, +7 and +9 m outward profiles on F1):** the registered line HOLDS: the model's lap on
  the +7 m line is 10.681 s against the centre's 13.126 s, and the cup's cross-slope is what gives it (7.46° at +7 m; with the
  slope taken out the lap is 13.072 s). But the model's least speeds on the +7 m line, 424.6 and 324.2 km/h in the two turns,
  are far over his own there (231.6 and 308.2 in run 1e; 251.4 and 287.2 in run 3). inferred by A: either he is not at the limit
  in turn 1, or the model reads more grip from the wall than the car has. The three CSVs are in A's scratch with 1,491 rows each,
  which is the centre's count: **B's condition 1 (rows 1 m apart along the offset line itself) is not yet met,** and they are in
  the racing-line file's shape, not the profile's.

## Read 05:3x by the librarian, at his question: why the AI car passes 646 km/h (run 4's record, one awk pass; `handback/p-d691-p3-B_2026-12-02.md:54-62`)

His words, 05:30 (`briefs/t180_export_ai_line.md`): "the gear ratios can push the mach 6 to the 970kmh, but standard ratio it caps out
at 646. so how did you go faster>". This answers the question left "For him" in the thrust refit's collation: 646 km/h is the
standard ratios, and 970 is reached with other ratios in a tune.
- **Nobody changed a ratio. An AI-driven car of this mod is not driven through its gearbox.** B's read of the car's source at the
  GitHub head, checked there with lines (`p-d691-p3-B_2026-12-02.md:54-62`): for an AI car the car's own script turns the tyres'
  forces off, and "everything that moves it is scripted": a drive force at each wheel while the road is within 0.45 m, and the jet.
  "With forceless tyres the engine drives nothing at the road in any gear." B's driver sets the pedals, the steering and gear 6.
- **The record shows it** (run 4, `S` rows; gear and rpm columns):

  | | car 0 (him) | car 1 (the AI) |
  |---|---|---|
  | over 600 km/h at full gas / over 700 km/h | 331 samples, all 6th, 8,574 to 9,204 rpm | 205 samples, all 6th, 9,032 to 10,786 rpm |
  | at 400 to 500 km/h | 4th (17) and 5th (108) | 6th (53), 5,591 to 7,295 rpm |
  | km/h per 1,000 rpm in 6th | 70.7 | 70.5 at 400 to 500 km/h; 75.1 over 700 |
  | fastest held | 646 km/h | 775.7 km/h at 9,965 rpm (the target's cap at 0.80) |

  Car 1 sits in 6th at every speed and its revs pass the 9,204 rpm his car stops at. Its 872.6 km/h maximum came at 187.5 s,
  after it had left the road, and is not a driven speed.
- **So the AI car's top speed is the profile's own cap times the skill,** and nothing in the car holds it lower. The model's 970
  is his car with long ratios; 646 is his car as it is on L.
- **NOT CHECKED:** B read the head's source. Whether the installed 0.12.0 release treats an AI car the same way is not read.
- **THE LIBRARIAN'S MISS:** asked the same thing ten minutes earlier, the librarian answered "the likeliest reason is that the newer
  source behaves differently", an inference, with `p-d691-p3-B_2026-12-02.md:57-61` in its own grep output and not read through.
- **What it settles for the ruling:** the question "whose limits should the profile carry" (the thrust refit's collation) no
  longer waits on B. The AI car has no limits of its own from the gearbox, so **the profile's cap and thrust are set to his
  car with the tune he uses on that track.** On L tonight that is 646 km/h. What his tuned car's thrust is, is measured on D.
- **What it opens:** if the AI's cornering is also scripted (B's driver hand-back: "while towed, the wheels push nothing (no hover,
  drive or grip)"), then where car 1 runs wide is the script's grip and not the tyres'. B says so in the steering read.

## Read 05:3x by the librarian, at his word: where the AI car is put back (runs 4 and 5's records, `lib-local/line1e/jumps.js`, one run with AC closed; run 5's CSP log)

His words, 05:33 (`briefs/t180_export_ai_line.md`): "i figured it out, it respawns IN THE SPOT MY CAR IS SITTING ON THE TRACK when it
flies off" and "there is no dedicated pitlane respawn".
- **Checked, and he is right about where it lands.** A one-step move is a move of car 1 longer than 1.6 times its speed allows
  plus 15 m. Run 4 has 12 and run 5 has 2. **All 14 land at one fixed point:** 39.1 to 40.2 m from car 1's own start and 31.2 to
  32.2 m from car 0's start, on both tracks.
- **It is a fixed point, not his position.** When he was parked there, it landed 8.0 to 8.8 m from him (run 4 at 210.1 and 225.7 s;
  run 5 at 198.4 s, car 0 at 0 km/h). When he was driving, it landed at the same point with him 205 to 4,060 m away.
- **inferred: it is car 1's pit box,** which sits on the road because these tracks have no pit lane. B read the same in run 1e
  (`handback/p-l286-tow-B_2026-12-03.md`, row 238, `AC_PIT_1`). Which program sends it there, AC or CSP, is still not checked.
- **It is not the tow.** In run 5 the tow car logged it both times: `stuck (off the line) at row 1337; towing to row 1337`, then `tow
  ended at row 1337, the car was moved 585 m in one step`; the same at row 497 (548 m). B's first tow line (the jump) holds on
  both.
- **In run 4 the old tow fought it:** the car was put at the point at 78.6 s, dragged 283 m away and put back at 83.6 s, dragged
  122 m and put back at 89.3 s. The same three-step pattern repeats from 124.9 s and 155.6 s. That is the flying he saw.
- **Run 5, from CSP's log alone, ahead of E's report:** laps at 0.50 to 0.70 were driven; the first stuck came on lap 6, at skill
  0.75. That is inside the librarian's registered band (0.60 to 0.80). E's report scores it.
- **For B:** what sends a stranded AI car to its pit box, and whether it can be switched off for this car, so the tow is the only
  thing that puts it back. If it cannot, the driver treats the jump as a fresh start at the pit box.
- **For the builder, his call, not started:** an exported track with no pit lane has its pit boxes on the road, so a stranded AI
  car reappears on the driving surface. Whether exports get a spot off the road is a product question for him.

## Filed 05:3x: how car tunes work in AC, a reader subagent's note (`research/ac_setups_for_ai_cars_2026-12-03.md`; the reader's claims are not re-run by the librarian except the one count below)

- checked by the librarian (one `find`, names not read): his car has saved tunes on this laptop too: 11 `.ini` files in 12 track
  folders, 5 of them named like "top speed". The reader counted 22 in 13; the two counts are not reconciled. He said his tunes are on the desktop; which of L's are current is his to say.
- The reader's headline, unverified: a tune is an INI under `setups/<car>/<track or generic>/`; the AI's copy of the car is a
  separate car folder, so a tune would have to sit under that name; nothing the reader could open shows a tune reaching an AI car;
  the car-physics script can read the live gear ratios, final drive, rev limiter and tyre radius. Its web claims are marked
  unverified in the file (three pages refused the fetch).

## Collated 05:3x: the refit narrowed, and the +7 m file made drivable (A, `handback/p-l286-line-A_2026-12-03.md` parts 2b and 3b, git-blob bfff205a; both read whole; the ring's digest fa244eec is the file before part 3b)

- **A CORRECTION OF THE LIBRARIAN'S READ:** the packet's "why the AI car passes 646 km/h" says car 1's 872.6 km/h "is not a driven
  speed". It is. A's per-sample read finds two held stretches over 760 km/h after lap 1, at 105.5 to 115.0 s and 183.5 to 193.1 s,
  topping at 872.6: the 0.90 target's cap (970 × 0.90 = 873) on the straights, between falls. So **car 1 drove at 873 km/h.**
- **Part 2b, what run 4's lap 1 gives for the AI's car:**
  - up the straight at 0.80 it gained at 0.56 to 0.71 of the model's table, which is 0.73 to 0.92 of what its own target asked
    (the target's acceleration is 0.64 of the model's). **Nothing in run 4 shows the model's thrust or its 970 too strong for the
    AI's car;** the full-thrust curve is not in the record, because every plateau is a target's cap;
  - **the record's `gas` column for car 1 is in doubt:** it reads 0.01 to 0.02 while the car holds 775.7 km/h for 7.8 s. inferred
    by A: it is AC's own pedal, not the script's command. **The librarian's other reading, not checked either:** it is the script's
    command and the AI's car has almost no drag. A's coast-down fits both (28.5 to 29.1 m/s² from 725 down to 425 km/h, flat with
    speed, which is the driver's own 30 m/s² braking plan and no drag that grows with speed);
  - **what rests on that column and is now in doubt:** E's "gas at 1" shares for run 3, and the librarian's "model against car at
    full gas" table (`lib-local/line1e/acc.js`, the 05:2x read at his word). Both stand as figures and not as findings until the
    column is settled.
  - A withdraws part 2's "646 only" and "refit (0.858, 646)" rows for the AI's car: 646 km/h and 0.858 are his car through his
    gears. They stay as the reading of HIS car on L.
- **Part 3b:** the part-3 CSVs failed B's condition 1 (918 of 1,490 steps off 1 m by more than 2% on +7 m). Resampled:
  **`C:\consonance-scratch\a-line\offset\offset_7m_1m.csv`** (1,535 rows, steps 0.999 to 1.001 m, closes at 0.849 m, sha256
  `4c85990b7083f491`, 81,104 B), with `offset_5m_1m.csv` and `offset_9m_1m.csv`. The model's lap on it is unchanged, 10.681 s.
  Made at the model's car (1.2, 970).
- **A's ask, ruled yes:** the record gains the script's own commands. **B's driver publishes, each step, what it commands and what
  it aims at** (gas, brake, steer, the target speed, the CSV row, its distance from the CSV line, the tow's state), by a route the
  SDK gives and B names with its line; **E's app records them as new columns for car 1.** One small change on each side, in
  scratch, tier check-it. Until it is in, no finding rests on car 1's `gas`, `brake` or `steer` columns.

## Collated 05:3x: the steering read (B, `handback/p-l286-steer-B_2026-12-03.md`, git-blob 43a5dc2d, 137 lines; read whole)

- **The `steer` column is settled: it is the driver's own command, −1 to 1, a fraction of lock** (B §1: the driver overrides the
  state with its PID's output each step; run 1e shows it pinned at exactly ±1.000 for whole seconds). The librarian's reading
  stands; E's "degrees" does not. E is right that AC's own steering does not move car 1.
- **How car 1 is moved, checked by B in the code (§2):** AC's tyres give no force. Each wheel is a script force: a hover spring,
  a drive of 5000 × gas N, a brake damper, and **a sideways force of 300 N per m/s of the wheel's sideways speed that has no
  ceiling.** The jet adds thrust by `Data.gas`. Mass 850 kg. The gearbox and rev limit play no part.
  - So **"tyres with no more to give" is ruled out for car 1:** there is no grip limit in it to reach. What a turn needs is set
    by the steering.
  - And so **the profile's ceilings are not car 1's limits.** They are the model's, which is to say his car's. They are what keeps
    the AI at a human car's pace.
- **THE CAUSE (§3), derived and not measured:** the aim angle is measured from a heading that is 0.8 the chassis and 0.2 the
  velocity. In run 4 at 72.4 to 73.4 s the same law measured from the velocity asks for full lock from 72.8 s; the driver gave
  0.23 to 0.32. inferred by B: the car slid nose-inward (7° at 72.40 s to 53° at 73.12 s, by inverting the law), and the law,
  reading the nose, saw itself aimed at the target. All four wheels were loaded through 73.1 s. The record has no heading column.
- **Nothing in the law falls with speed** (B read each gain); the look-ahead rises with speed, which makes the angle larger.
- **THE CHANGE (§4): one constant.** The profile driver measures the aim angle from the velocity (`PROFILE_DIR_BLEND = 1` in place
  of 0.2). The car is `carout-steer`, which is `carout-tow` with only the driver script changed; built and checked after AC closes.
  Its named cost: the yaw no longer damps the steering through the measurement.
- **B's registered lines (§5), verbatim.** For run 6 on the oval: "1. On the oval's ends at skill 0.80, the largest |`lat`| is 0.30 or
  more. Run 4 at 0.80 reached 0.85 and 0.68. 2. In an end, `lat` passes 0.40 while |`steer`| stays under 0.50: the law still not
  using its lock. 3. **Oscillation:** on the oval's straights, |`steer`| goes over 0.05 or |`lat`| over 0.10, outside the 2 s after
  each end." For run 5, registered before B read its record: "at car 1's first departure (|`lat`| over 1 or no ground, on a lap
  with no contact), the speed is at or under its target and |`steer`| stays under 0.50 while `lat` passes 0.80. If instead `steer`
  is at 0.9 or more as it leaves, the law was using its lock, and this read's cause is wrong for 2b."
- **Owed by B in an ADDED section:** run 3's per-lap read (it can count against the cause: "if the lead does not grow with the
  skill, the chassis heading is not the whole cause"), and `carout-steer` with its sha.
- **What this does to the librarian's two lines for run 5:** both speak of "the model's grip" as if car 1 could run out of it.
  It cannot. They are scored as worded when E's report is read, and what they measure is the steering law's limit.

## Collated 05:4x: run 5, the 204.6 m turns with the tow car (E, "ADDED 11:4xZ (run 5)", git-blob 0f969afa; read whole)

- **Car 1 held both ends from 0.50 to 0.70 and left the road at 0.75, twice,** with car 0 175 m and 452 m away. No crash; ended from
  inside AC; restore SAME and SAME.
- **Per lap, the largest |`lat`| in the ends grew steadily with the skill:** 0.47, 0.56, 0.63, 0.72, 0.81 at 0.50 to 0.70, at 2.28
  to 4.36 g. At 0.75 the target asks 5.3 g; it went in at 374 km/h against 372 and ran out.
- **RULED on lap 6 (E's question 1):** his rule (05:09) takes out a lap in which he touched car 1. He touched it 8 times at 181.1
  to 181.7 s; the first leave was at 170.2 s, 10.9 s earlier. **What happens in a lap before its first touch is read; the lap's
  time and everything after the touch are not.** This is the librarian's reading of his word, and he is told.
- **Scored, the librarian's two lines:** line 1 HOLDS as worded (first leave at 0.75, inside 0.60 to 0.80; the 0.85 branch not
  reached). Line 2 NOT FIRED. **Their premise was wrong:** both speak of the model's grip, and car 1 has no grip limit (B's read).
  What run 5 measured is where the steering law loses a steady turn.
- **Scored by the librarian, B's line for run 5** (one gated awk pass on the record): at the first leave the speed was 367 → 327
  km/h against a target of 372, and `steer` was −0.29 as `lat` passed 0.80, never past 0.38 before the ground was lost. The same
  at the second leave (−0.29 at 0.89; 0.37 at most). On the five whole laps the largest |`steer`| was 0.27. **B's line HOLDS:** the
  law was not using its lock. B scores it too in its ADDED section.
- **Seen in the same pass:** car 1's `gas` rose from 0.05 to 0.99 as its speed fell under the target. That fits the column being
  the script's command; it does not settle A's doubt.
- **B's three tow lines: none fired** (E). Both tows ended in under 2 s by the game's one-step move, logged by the tow. Line 3 is
  only partly tested (no tow ran to its own release). **Not covered by any line:** after each placement the car rose to 3.79 and
  3.92 m within 0.7 s at 7 to 24 km/h and dropped back.

## Ruled 05:4x: car 1 cannot fit the model; run 6 is the same turns with the steering change; the game's own reset is read

- **The model is not fitted from car 1, on any track.** Car 1 has no gearbox limit and no grip ceiling (B's read), so nothing it
  does measures what his car can do. **The model's grip, thrust and top speed are fitted from HIS car, on D, with his rig and his
  tunes** (plan P8). On L the lap is the DRIVER: following the profile it is given, the reset, the line, then traffic.
  - A's refit and E's "grip at this radius" stay as records. They are not inputs to the builder.
  - 2a and 2c are driver tests from here on (a slow tight turn and a fast wide one), not grip measurements.
- **Run 6 (E), as soon as B's hand-back has its ADDED section naming `carout-steer` with its sha and green checks; no further ruling
  is needed for it:** `ladder_2b_turns_r206` again, the same CSV, the same sweep (`base=0.50`, `step=0.05`, `max=0.90`), LAPS 10,
  CAP_S 480. One thing changed against run 5, so the per-lap table is set beside run 5's.
  - **Registered before run 6, the librarian's:** (i) at skill 0.70 the largest |`lat`| in the ends is under 0.40 (run 5: 0.81
    and 0.80); (ii) car 1 holds both ends at 0.75 and at 0.80 with ground under it in every sample. **If (i) fails, the heading the
    aim angle is measured from is not the main cause on a steady turn. If (i) holds and (ii) fails, the gain and the pull toward
    the line are read next.** B's oscillation line applies on 2b's straights as on the oval's.
- **Run 7:** the oval with `carout-steer`, the sweep from 0.70; B's three registered lines. **Then** F1 on the +7 m line
  (`offset_7m_1m.csv`), from 0.60, because that file's speeds are far over his own there. **Then** his own 3,793 m lap.
- **B, in this order:**
  1. `carout-steer`, its checks, and the run-3 per-lap read (its ADDED section), then ring;
  2. **the game's reset:** what sends a stranded car 1 to its pit box (AC or CSP), what triggers it, and whether it can be switched
     off for one car. All 14 one-step moves in runs 4 and 5 land at one point (the section "where the AI car is put back"). And the
     3.8 to 3.9 m bounce after placement. If the reset cannot be switched off, the driver's handling of it is designed with
     registered lines;
  3. the driver publishes its own commands (ruled above), with E.
- **E:** run 6. If its own checks pass before B's car is ready, the recorder gains each car's chassis heading and velocity
  direction, so the slide angle B derived is measured; otherwise they go in for run 7. Then the published commands.
- **A, a read only, in the builder, nothing built:** where the export puts the start positions and the pit boxes, with and without
  a pit lane or apron; and what it would take for a track with no pit lane to have its pit boxes off the driving surface. His
  words, 05:33: "there is no dedicated pitlane respawn". The product decision is his.

## Collated 05:4x: the steering car, and B's own line fired (B, `handback/p-l286-steer-B_2026-12-03.md` "ADDED 11:4xZ", git-blob 62b6ebda, 209 lines; the section read whole)

- **`carout-steer` is built:** `carout-tow` with one file changed, `data/script_opponent.lua` sha256 `d425a3e85aa165ce` (870 lines;
  the tow car's is `7cf187c8c86672ca`). The change is the one constant. Checks green: parse 25 of 25, CSP names 0 problems, seeded
  wrong names 2 caught of 2, the sweep test 52 of 52. Run 6 runs on it (AC is up at 11:4xZ).
- **B's run-5 line HOLDS by B's own pass,** agreeing with the librarian's (367 → 338 km/h against 372; `steer` −0.29 at `lat` 0.81,
  −0.38 at most).
- **B'S OWN REGISTERED LINE FIRES on run 3** ("if the lead does not grow with the skill, the chassis heading is not the whole
  cause"). Per lap from 0.60 to 1.00 the derived nose lead is 13.7° then about 10°, flat; what grows is `lat` (0.40 → 0.65), while
  the recorded command is a steady 0.22 to 0.25 of what the law asks when measured from the velocity.
- **B's reading after the line fired, marked post hoc by B and not scored as a prediction:** the head's drift controller turns the
  body toward a slide angle equal to the steering command (`script_opponent.head.lua:9`, `:100-102`, checked by B). The law reads
  0.8 of its heading from the body, so its own command comes back to it as a heading error and it cuts its output to a fixed
  fraction, at every speed. The turn's demand grows with speed, so the car runs wider as the pace rises. The change is the same.
- **The test that can fail it is the librarian's line (i) for run 6** (at 0.70 the largest |`lat`| in the ends is under 0.40;
  run 5: 0.81 and 0.80), as B says itself.

## Collated 05:5x: where the export puts the pit boxes (A, `handback/p-l286-pits-A_2026-12-03.md`, git-blob d47c9e57, 97 lines; read whole; anchors at builder 5d10860)

- **With no pit lane, every pit box is on the road's centre line, on the start straight, 8 m behind the last grid slot**
  (`src/markers/layout.js:256-258`, `u: 0`). checked by A on F1's export: `AC_PIT_0` at metre 245 and `AC_PIT_1` at metre 237, both
  0.01 m from the centre line; the grid at metres 253 to 277, 2.94 m either side. A start placed by hand keeps the same boxes
  (`app/core/coreshell.js:1952-1955`).
- **With a pit lane, the boxes are taken off the road and put along the lane** (`src/markers/index.js:26-42`). The apron never
  carries a box; the marker placement knows only the road's own cross-section.
- **This fits the librarian's read of runs 4 and 5** (the one point, 8 m from where he was parked): car 1's box and his.
- **Three ways to get the boxes off the line, as A costs them; none chosen:**
  1. **the pit lane the builder already has:** no export change; the cost is a lane on every track he wants AI on;
  2. **a level apron shelf beside the start straight:** the most code (placement that knows the apron, a wide and level apron
     there, a cross-tilt check for boxes);
  3. **boxes at the road's edge:** the smallest change (`layout.pits.u` is already in the layout's shape); off the driving line,
     not off the driving surface.
- **Outside the builder, and first:** whether AC or CSP moves a stuck AI car to its box at all can be switched off is B's read,
  still owed. Each option only changes where the car lands.
- **Put to him 05:5x; no option is taken until he says.**

## Read 05:5x by the librarian: run 6 from E's files, before E's ring (`runs/run6-2b-rec`, CSP's log; `lib-local/line1e/laps2b.js`, one gated run)

His words (`briefs/t180_export_ai_line.md`): 05:46 "it went in. I am so excited for this to actually work, it is going to blow peoples
minds. Ever since the mod was a thing people have wanted AIs more than anything to race against. The one thing that troubles me is
jumps, and perhaps even loops or corkscrews, but i think the jumps will be the worst"; 05:47 "but see that run I also moved my car
over from the spawn area to the side" and "to avoid collisions and mishaps".
- **The steering change held every lap.** CSP's log has eleven sweep lines (0.50 to 0.90, then 0.90 twice more) and **no stuck and no
  tow line.** AC's log ends `CLEAN EXIT`. In the record, car 1 has 0 samples off the road on any lap.

  | skill | 0.50 | 0.55 | 0.60 | 0.65 | 0.70 | 0.75 | 0.80 | 0.85 | 0.90 |
  |---|---|---|---|---|---|---|---|---|---|
  | largest \|`lat`\| in the ends, run 6 | 0.13 | 0.15 | 0.16 | 0.18 | 0.19 | 0.21 | 0.23 | 0.25 | 0.25 |
  | the same, run 5 (E's table) | 0.47 | 0.56 | 0.63 | 0.72 | 0.81 | off | | | |
  | median speed in the ends, run 6 (km/h) | 245 | 269 | 293 | 317 | 341 | 364 | 385 | 398 | 399 |
  | largest \|`steer`\| in the ends, run 6 | 0.21 | 0.23 | 0.24 | 0.26 | 0.28 | 0.30 | 0.33 | 0.37 | 0.38 |

- **Scored by the librarian, ahead of E:** line (i) HOLDS (0.19 at 0.70, against a bar of 0.40). Line (ii) HOLDS (0.75 and 0.80
  held with ground under the car in every sample). E's report scores them again, and B's oscillation line: on the straights the
  largest |`steer`| was 0.15 to 0.23 and |`lat`| 0.09 to 0.15, with the 2 s after each end not yet taken out.
- **Seen and not explained:** from 0.85 the median speed in the ends stops rising (398, 399, 397 km/h, where the target at 0.90
  is 447). The car holds the turn and does not reach its speed there.
- **His car was parked to the side.** It bears on nothing above: no reset happened in this run, so there was nothing to land
  near him.

## Ruled 05:5x: run 7 is the oval with the steering car; run 8 is the jump, moved up at his word

- **Run 7 (E), once run 6's compares are SAME:** `ladder_1_oval`, `carout-steer`, `t180_pace_sweep.txt` `base=0.70`, `step=0.10`,
  `max=1.00`, LAPS 6, CAP_S 480. B's three registered lines for the oval are scored. **The librarian's two lines from run 4 stand
  as worded and are scored on the laps at 1.00** (does car 1 pass 950 km/h within 2,000 m of an end's exit; do the ends hold at
  no less than 0.90 of 387 km/h).
- **Run 8 (E): the jump,** `C:\consonance-scratch\a-ladder\out\ladder_5_jump_30m` (5,193.7 m; a 30 m gap with a 2 m drop at 1,800 m
  along a straight; the take-off window at the lip is 786.9 to 970.0 km/h, the profile takes off at 808.3, 55 rows in the air),
  `carout-steer`, the sweep `base=0.80`, `step=0.10`, `max=1.00`, LAPS 4. It goes ahead of the bowl's +7 m line and of his own
  lap. Why: he names jumps as the worst, no real CSV with an air row has ever been driven (`handback/p-l286-driver-B_2026-12-03.md`,
  "No real CSV on L has an air row"), and a jump is the one place where the driver has no say after the lip.
  - **E reports, per crossing of the jump:** the speed at the lip against the window and against the target; the rows where the
    ground is lost and found again, against the CSV's air rows; the greatest height; `lat` at take-off and at landing; the
    wheels loaded after landing and how high the car rises again; any stuck or tow line.
  - **Registered before run 8, the librarian's:** car 1 leaves the lip inside the window, comes down on the landing road within
    15 m of the CSV's last air row with |`lat`| under 0.5, and drives on with no stuck line. **If it lands more than 15 m short or
    long at a lip speed inside the window, the AI car's flight is not the model's** (the model's fall is the one measured on the
    player's car, and car 1 is moved by other forces), and that flight is measured before any other jump is driven. **If its lip
    speed is under 786.9 km/h, the run-up is what failed, and the jump itself is not yet tested.**
- **After run 8:** the bowl's +7 m line, then his own 3,793 m lap, as ruled.
- **For him, and standing until the reset is settled:** his car parked off the line behind the grid is the right place. The pit
  boxes are on the centre line 8 m behind the last grid slot (A's read).

## Collated 05:5x: the game's reset (B, `handback/p-l286-reset-B_2026-12-03.md`, git-blob b7b0eea7, 137 lines with its ADDED section; read whole; the ring's digest 3fa75cfa is the file before the ADDED section)

- **What sends car 1 to its box: AC's own teleport of a stuck AI, which CSP can stop and by default does not.** checked by B:
  CSP's `extension/config/new_behaviour.ini:27`, `[AI_TWEAKS] STOP_TELEPORTING_STUCK=0 ; Prevent stuck AIs from teleporting to pits`.
  His own override file sets only the safe-normals line, so the default stands on L. inferred by B: the teleport is AC's; no run
  with the option set has been made.
  - A second route, default on: `:91`, `[AI_RACE_RETIREMENT] TELEPORT_WITH_DAMAGE=1` ("Teleport to pits if taken too much damage").
- **It cannot be switched off for one car, and not from the car's script.** The option is global, for every AI, in his CSP
  settings. `physics.blockTeleportingToPits()` is not in the car-physics lib and takes no car index.
- **What triggers it, measured by B on runs 4 and 5** (the librarian's 14 moves): 13 came after car 1 had had no road under it
  for 3.2 to 5.3 s, 8 of them at 5.1 to 5.3 s. inferred: about 5 s of no road or no progress. One (run 4, 161.09 s) came 0.2 s
  after leaving the road and is not explained.
- **The bounce: B's first reading is withdrawn by B.** At the race start car 1 is placed from the same 1.55 m and rises 0.09 to
  0.10 m; a move in run 1e landed at 0.04 m and stayed. The rises of 3.8 to 5.0 m follow moves made while a tow was running. No
  mechanism is read for it.
- **The tow and AC's clock overlap:** a tow starts at 2 to 3 s and AC moves the car at about 5 s, so both of run 5's tows were
  ended by the move.
- **B's design for the driver (§4), not built:** a put-back is a fresh start at the box: see the move, end any tow, find the line
  again, clear the timers and the steering's memory, hold still with a vertical damper until the wheels are down, wait up to 10 s
  if a car is within 15 m ahead, then drive off. Four registered lines, verbatim: "a. A one-step move of car 1 (the librarian's
  rule) has no `put back` line in CSP's log within 0.1 s, by the log's ms stamps. b. After a put-back, car 1's `ground` goes over
  1.5 m. Runs 4 and 5 reached 3.79 and 3.92. c. After a put-back, car 1 moves more than 2 m before its `settled` line, or touches
  car 0 within 10 s (a collision event on both). d. A tow starts within 10 s after a put-back with ground under the car."

## Ruled 05:5x: the put-back handling is built; the switch is his

- **B builds §4,** after the published commands, as a car on `carout-steer`, tier check-it, with its four lines. Why whatever he
  decides on the switch: anyone who races these AIs has the default, and the damage teleport is a second route.
- **The switch (`STOP_TELEPORTING_STUCK`) is his setting and is put to him.** Nothing sets it until he says. If he says yes for
  test runs, E's harness sets it in his Documents override for a run and restores it under the same compare as `race.ini`.
- **Open, the librarian's, for a later read:** which rescue the released AI should use. With the default, AC's move wins at about
  5 s and the car goes to the start straight. With the option on, the tow alone puts the car back near where it left. Whether
  an exported track or a car can carry that option for its users is not read.

## Collated 05:5x: run 6 (E, "ADDED 11:5xZ (run 6)", git-blob f4e96045; read whole), and the published commands (B, `handback/p-l286-publish-B_2026-12-03.md`, git-blob fc50a8d2, 85 lines; read whole)

- **E's report agrees with the librarian's read and is the master for the figures.** All 10 laps driven, 0.50 to 0.90; no leave,
  stuck, tow or touch; `end reason=laps`; restore SAME and SAME. **Both of the librarian's lines HOLD:** (i) 0.174 and 0.177 at 0.70
  against run 5's 0.811 and 0.799; (ii) both ends held at 0.75 and 0.80 with ground in every sample.
  - **The librarian's table above is one lap out:** it cut laps by distance from the grid, not by AC's laps. E's per-skill figures
    for the largest |`lat`| are 0.116, 0.132, 0.146, 0.160, 0.177, 0.194, 0.212, 0.229, 0.251 (0.50 to 0.90). What he was told
    (0.13, 0.19, 0.21, 0.25) is within 0.02 of them.
- **New, measured for the first time (the recorder's `hdg` and `vdir` columns, 29 of 29 tests, seen red):** **the slide angle
  between where the car points and where it travels is 25° median at 0.50 and about 42° from 0.80 on, with peaks from 35° to 84°.**
  inferred by E: the car goes round the turn sideways, more so as the pace rises, and stays on the road.
- **The speed in the ends stops rising above 0.85:** median 398.9 km/h at 0.85 and 397 to 401 at 0.90 (target 447), about 6.1 g;
  the lap's ratio to the profile steps from 1.070 to 1.119. Not explained.
- **B's oscillation line fires as worded on 2b's straights, on `steer`** (0.12 to 0.15), and so did the old law in run 5 (0.094 to
  0.143); |`lat`| on the straights is now at most 0.049. inferred by E: 2b's 250 m straights are mostly the turn's run-out; the
  oval's are where that line was written to be read. B's line 2 did not fire (0 samples; run 5 had 9 to 61 a lap).
- **The published commands (B):** the driver writes ten values each physics step to `Data.controllerInputs[200..209]`
  (`ac_car_cphys/lib.lua:9127`), and an app reads them at `ac.getCarPhysics(1).scriptControllerInputs` (`ac_apps/lib.lua:3878`):
  200 layout version, 201 gas, 202 brake, 203 steer, 204 target speed, 205 the CSV row, 206 the offset from the line in metres,
  207 the tow's state, 208 the skill, 209 the mode (4 is "in a flight"). The car is **`carout-pub`**, one file off `carout-steer`:
  `data/script_opponent.lua` sha256 `ea4e06d4dc922f26` (900 lines). Checks green; a seeded misnamed method survived B's name check,
  so B added a check for it (`tools/selfcalls.js`), which catches it. Three registered lines for the first run with the columns
  (its §5).

## Ruled 05:5x: the jump (run 8) is driven on `carout-pub` with the driver's own columns in the record

- **Run 7 is running on `carout-steer`, as ruled.** Nothing changes for it.
- **E, between run 7 and run 8:** the app reads channels 200 to 209 and records them as new columns for car 1 (skipped unless
  channel 200 reads 1), with its own checks, tier check-it. **Run 8 then uses `carout-pub`.** Why here: no jump has ever been
  driven, and channel 209 says when the driver believes it is in a flight, 204 what speed it wanted at the lip, 201 and 202 what
  it asked for. Tonight three readings went wrong on columns that were not the driver's own.
  - If E's checks are not green within about 15 minutes of run 7's compares, run 8 goes on `carout-pub` without the new columns.
    The writes move nothing, so the car is the same either way.
  - B's three lines for the published columns are scored on run 8.
- **B builds the put-back handling on `carout-pub`,** not on `carout-steer`, so there is one line of cars.
- **B, after the put-back car, a read:** the slide angle and the plateau in run 6 (and run 7's record): is 25° to 42° of slide
  what the head's drift controller asks for at these commands, and is the plateau near 6.1 g the wheels' scrub against the thrust.
- **For him:** whether a car going round a turn at 40° of slide looks right is his eye's to judge; he watched run 6.

## Collated 05:5x: what moves car 1 in the air (B, `handback/p-l286-air-B_2026-12-03.md`, git-blob 524e49ef, 48 lines; read whole; a read of code, nothing run)

- **In the air car 1 has: gravity; the jet at reduced throttle; AC's own aero; nothing from the wheels; no torque from the driver.**
  - **The jet** pushes along the car's nose and its throttle sinks toward half with no load on the wheels (`script.lua:215`, `:242`;
    lag 0.55). On the profile's air rows the driver holds the last gas it had on the ground, brake 0, steer 0.
  - **AC's aero stays:** the forceless-tyres switch removes only the tyres' forces; `aero.ini` keeps a body wing and a rear fin.
    inferred by B: they lift, drag and pitch the car in the air; their size at the jump's speed is not read.
  - **Nothing holds pitch or roll in the air.** Whatever the lip gives is kept, and the jet's thrust turns with it.
  - The hover spring (under 0.4 m) is what catches the landing.
- **What can stop a flight:** past the air rows the "no ground" timer starts and tows at 3 s; AC's put-back comes at about 5 s. A
  flight under 3 s meets neither.
- **B's three lines for run 8, verbatim:** "1. **A measurement more than a falsifier:** fit car 1's height (the record's `y`) over
  each flight, after its first 0.2 s, to a parabola. If its vertical acceleration differs from −9.81 m/s² by more than 3 m/s²,
  item 3 (the aero) or a force not listed here is large at that speed. 2. The brake column is above 0 between a take-off and its
  landing on the jump. That is B's line 5, as worded. 3. A flight on the jump shorter than 3 s ends in a tow or a put-back."
- **Bears on the `gas` column's doubt:** the AI's car keeps AC's aero, so it has drag. The librarian's other reading (the column is
  the command and the car has almost no drag) is weaker for it. The published columns settle it.
- **Bears on the librarian's line for run 8:** the model's fall is "heavier than gravity"; B's line 1 measures car 1's own fall, so
  where it lands and why are read together.

## Ruled 06:0x, at his word: a real track with a jump (L-S1), prepared while the ladder's jump runs

His words, 05:57 (`briefs/t180_export_ai_line.md`; the track's name is replaced by its label): "it was fast, i think it works on ovals,
i think we should try a real track with a jump, and see what it does, [L-S1] is a long track, but good, if it can manage that it
can do anything".
- **What L-S1 is** (checked on L by the librarian, names in the local key): another author's track, 21,768 m, 26 pit boxes,
  installed. **Its `ai` folder is empty**, so it has no AI line. It has no builder document, so the builder cannot export a
  speed profile for it.
- **What exists for it on L:** a walk of its road surface from 2026-09-27, `C:\Users\zackn\Downloads\track_study\` (the file for this
  track: 5,212 stations with a centre point, the road's up vector, width and both edges; 20,965 m walked; closed), with
  `ARCHITECTURE.md` and `FINDINGS.md` beside it. Also 4 saved tunes of his for this track, a ghost lap, and two replays from
  2026-03. This is the route the plan's test set names: "lines for both would come from his laps or the road surfaces, local only".
- **Run 8 (the ladder's 30 m jump) goes first, as ruled.** It is ready, its geometry is known, and it measures the flight.
- **A, now, tier check-it, everything in scratch and nothing of the track's geometry in any repo:**
  1. read the study's two notes and say what a station is, how it was made, and how a gap in the road (a jump) shows in it;
  2. make a profile CSV for L-S1 from the stations with the builder's model: the centre line resampled at 1 m of its own length,
     speeds from the surface's normal and the line's own curvature (as `offset.js` does), B's three conditions met and shown;
  3. **the jumps:** list every place the road is missing under the line, with the gap and the drop as far as the stations give
     them, and say for each whether the model can set a take-off window there. Where it cannot, say so; his own lap is then the
     source for that lip's speed;
  4. a check against him: the profile's lap at skill 1.00 beside his best recorded lap on this track, if one of his files gives it;
  5. say whether the 837 m between the walk's 20,965 m and the track's stated 21,768 m is the walk's or the listing's.
  Ring the librarian with the CSV's path, sha256 and what is not known.
- **E, a read first, after run 8:** what AC needs to put an AI car on a track with an empty `ai` folder (does it load, does it
  crash, does the car spawn in a pit box), from its own D-side reads and the SDK. If an AI line file is needed, A writes one
  from the same stations with the builder's writer, and E's harness places it for the run and takes it out again under the same
  compare.
- **Registered before any run on L-S1, the librarian's:** car 1 completes a lap of L-S1 at skill 0.60 without leaving the road
  outside the jumps. **If it cannot, the first place it leaves is read against the stations there** (their spacing is about 4 m and
  their width is the walk's, not measured by a car), before the driver is blamed.
- The model's car is the builder's as it stands (970 km/h, thrust 1.2). His tunes for this track are on L; they are not used
  until P8.

## Ruled 06:0x, at his word on how a jump is flown: the record gains pitch, the car's flight control is read, and his own jump is the reference

His words, 05:59 (`briefs/t180_export_ai_line.md`): "well see, this is a hard equation to get right, the aero is dictated by the flight
control setting in tune, as well, the turbine when pressed pushes the car down in the air, with the right aero and modulating the
turbine, that is how you get the right feel for each jump. Usually each track with jumps makes you lock in an aero setting, then if
it needs, you use the turbine to modulate your pitch to land as smooth as possible".
- **Run 8 goes as ruled.** It shows what the driver's "hold the pedals" rule does on a real jump, which is the baseline.
- **E:** the recorder gains each car's pitch and roll (from the car's look and up vectors), with the 200 to 209 columns if run 8
  has not started, otherwise before the next jump run. With them B's line 1 no longer has to leave the jet's lift and the aero
  untold apart.
- **C (idle; a read of the car's files in B's scratch, cites with lines, no car code in the file), tier check-it:**
  1. where the jet's force is applied on the car and in what direction, and so what pressing the turbine does to the car's
     pitch and height in the air. He says it pushes the car down; B's read has it along the nose;
  2. the tune's flight control item: its id, what it changes (the aero, or something in the script), its range and default, and
     which value the AI's car runs with today;
  3. what the car's script gives a driver to work with in a flight: its own pitch and rate, and any control besides the gas.
  Ring the librarian.
- **Asked of him:** to take the test jump himself in a run, the way he normally would. His throttle and pitch through the air
  are then in the record, and they are the reference for the AI's.
- **Not built:** a pitch controller for the flight. It is designed after run 8's record and C's read, with registered lines.

## Collated 06:0x: run 7, the oval with the steering car (E, "ADDED 12:0xZ (run 7)", git-blob 9692e8f3; read whole)

- **All six laps were driven on `ladder_1_oval` with `carout-steer`:** 0.70, 0.80, 0.90, then three at 1.00 (67.243, 58.038, 52.604,
  50.146, 50.000, 50.124 s). No leave, stuck, tow or touch; `end reason=laps`; restore SAME and SAME. Run 4's car ran off end 2 at
  0.90, and its lap at 0.80 took 60.322 s.
- **The librarian's two run-4 lines, on the laps at 1.00:**
  - **Thrust: the prediction was wrong.** Car 1 passed 950 km/h at 1,846 to 1,873 m in all six straights; the line said it would
    not within 2,000 m. **The line's own consequence ("the thrust is right") is not drawn:** car 1 is not the model's car ("Ruled
    05:4x"), and its gas read 1 for only the first 500 m or so, then 0.56 to 0.58. inferred by the librarian, on a column that is
    in doubt until the published columns are recorded: the AI's car follows the model's speed trace on about 0.57 gas above
    600 km/h, so it has thrust to spare over the model there.
  - **The ends: neither branch as worded.** At 1.00 both ends were held (wheels outside 0, no tow), at a least speed of 263 to
    276 km/h, which is 0.68 to 0.71 of 387 against the line's 0.90.
- **New, measured with `hdg` and `vdir`: a spin at each turn-in at 1.00.** The chassis yaws up to 113° off its direction of travel
  and back within about a second, with all four wheels loaded, and the speed falls about 120 km/h (lap 6, end 2: slide 30° → 113°
  → 17°, 395 → 271 km/h, steer −0.20 → −0.48 → −0.03). The ends at 1.00 are slower than at 0.90 (median 300 against 321 km/h).
  inferred by E: "a turn-in pirouette, not a lack of grip in the steady turn".
  - The largest slide by skill: 53° at 0.70, 65° at 0.80, 77 to 80° at 0.90, 105 to 113° at 1.00; the median in the ends is 37° to 49°.
- **B's three oval lines:** 1 NOT FIRED (0.199 and 0.199 at 0.80; run 4 had 0.85 and 0.68); 2 NOT FIRED (0 samples); **3 fires as E
  reads it, only within 250 m of an end** (155 samples: 94 after an exit, 61 before an entry). More than 500 m from either end
  (1,396 samples) |`steer`| is at most 0.005 and |`lat`| at most 0.006. Whether the transitions count as straight is B's to say.

## Ruled 06:0x: after run 7

- **The oval is held to 1.00 without leaving the road,** with one fault named: the turn-in at 1.00.
- **B, order unchanged, one read widened:** the put-back car first. Then ONE read of the car's attitude in a turn: the steady slide
  (25° to 49° median), the plateau near 6.1 g on 2b, and the spin at turn-in at 1.00 on the oval, with a proposed change and
  registered lines. B also says what its line 3 meant by "straights".
- **Until that read lands, a run on a real track stays at skill 0.80 or under.** The largest slide at 0.80 was 65°.

## Ruled 06:0x, at his word: his own flight over L-S4's first jump is the reference for flying a jump

His words, 06:00 (`briefs/t180_export_ai_line.md`; the track's name is replaced by its label): "the [L-S4] jumps are a pain,
specifically the first on in the lap, im sure we have some replay to go off of, you can see my technqiue for the jumo" then "jump".
- **checked on L by the librarian:** no replay of L-S4 is on L (11 replays in his replay folder, none of that track). On L from
  2026-03: a ghost lap (512,128 B; its header carries the track and the car), a lap-telemetry file (80,040 B), one saved lap
  file, and ONE saved tune for it (`1.ini`, 2026-03-21). L-S4 is installed (10.3 km listed, 24 pit boxes, `ai` folder empty). The
  September walk has it: 2,463 stations, 10,098 m, closed (`C:\Users\zackn\Downloads\track_study\`). Paths are in the local key.
  - **not decoded:** the librarian's one probe of the telemetry file's layout did not read it. What either file carries per
    sample is not known here.
  - His tune there holds 20 `CUSTOM_SCRIPT_ITEM_n` values, `WING_1`, `FINAL_RATIO` and six gear items. Which item is the flight
    control is C's item 2.
- **P (idle; its L288 check waits on AC), a read, tier check-it, scratch only; the track is "L-S4" in anything committed and nothing
  of its geometry goes into any repo:**
  1. what the ghost file and the telemetry file each carry per sample (position, orientation, speed, throttle, brake), read from
     the files, with the layout shown against each file's size. C's 12-02 evidence folder
     (`handback/p-l279-replay-C_2026-12-02_evidence/`) and his own parser at `C:\Users\zackn\blackbox\ui\acreplay.js` are where
     the room last read his driving;
  2. the first jump of the lap in his ghost lap, found against the walk's stations (where the car is off the surface);
  3. for that flight: his speed at the lip, the flight's length and time, his height over the surface, his pitch through the air
     if orientation is there, and his throttle through the air if the telemetry carries it by lap position;
  4. the lap's other jumps in one short table.
  Ring the librarian. **If neither file carries throttle or pitch, say so plainly:** the source is then a replay on D, or one lap
  by him with E's recorder running.
- **C:** its item 2 has a file to map: his L-S4 tune on L. C may open THAT one file to say which item is the flight control and
  what he set. His other tunes stay unopened.
- **A, after L-S1's profile:** the same script on L-S4's walk (the profile CSV and the list of gaps), so the first jump's take-off
  window sits beside what he did.
- **For D** (`loop/handoff_t180_2026-12-02-L.md`): his replays of these two tracks.
- **Not built:** the flight control. It is designed from C's read, P's read and run 8's record, with registered lines.
- **Added 06:0x, his pointer for P's item 2** (06:03, in the brief): "the jump is like within the first 10-20 second of [L-S4] lap
  btw". P looks in the first 10 to 20 s of the ghost lap first, and says where the lap's clock starts in that file.

## Collated 06:1x: run 8, the 30 m jump on `carout-pub` (E, "ADDED 12:1xZ (run 8)", git-blob fc9e4c5b; read whole)

- **The jump is not yet tested as registered.** On all four crossings car 1 left the lip at 583 to 595 km/h, under the window's
  786.9. The librarian's line: first clause not met; second not reached; **third MET** ("the run-up is what failed, and the jump
  itself is not yet tested").
- **What failed is the driver's own target** (channel 204). It falls 27 to 42 rows before the lip to 545, 571, 598 and 598 km/h at
  skill 0.80, 0.90, 1.00 and 1.00, and the driver brakes. The profile asks 808.3 at the lip.
  - The librarian's pass on the record, first crossing at 1.00 (row: target / speed): 1697: 815 / 816; 1742: 794 / 795; 1764:
    598 / 787; 1785: 598 / 682 with the brake command at 0.97.
  - The three low targets lie on one line in the skill, 333 + 265 × skill, within 1 km/h (two constants, three points). inferred:
    a floor mixed with a row's speed by the skill. Which rows is B's to read.
- **It crossed anyway, four times, and landed straight:** on the road at row 1857 (2 m past the CSV's last air row), |`lat`| at
  most 0.012, no stuck or tow line, all four laps done, `CLEAN EXIT`, restore SAME and SAME.
  - **Against the model's window, at face value:** the builder's model puts this jump's least take-off speed at 786.9 km/h. Four
    crossings at 583 to 595 km/h landed on the road. Not explained.
- **The fall: 1.94 to 2.04 m in 0.313 to 0.324 s, 3.9 to 4.1 g from rest** (E, from `y` against time).
  - **E's inference is not taken** ("brought down onto the CSV's landing row by the script, not by gravity"). checked by the
    librarian: the builder's own model (`src/validate/jumps.js:5-9`, worktree `t180-wt-ai`) is a projectile at a constant fall
    taken from measured T-180 flights, range 3.2 to 6.3 g. Car 1's 3.9 to 4.1 g is inside that range. Neither B's nor C's read
    of the car lists a force that places it on a row in a flight.
  - So the fall does not show that the AI car's flight differs from the model's.
- **After each landing, a second flight:** `y` rises 0.4 to 0.6 m, all four wheels lift at rows 1870 to 1877 and come down at 1912
  to 1928 (40 to 55 m). In the second after landing all four wheels were loaded in 0 to 3 of 10 samples.
- **Ground is lost at row 1793, 7 m before the lip row, every time.** Not separated (the row mapping, or the braking).
- **B's three lines for the published columns:** 1 NOT FIRED. **2 FIRES as worded** (391 of 1,409 samples, at most 0.129); E shows
  the record's `steer` equals channel 203 one sample earlier (0.0028 mean against 0.0094): a timing offset; B's to rule.
  3 NOT TESTABLE (no tow).
- **Settled by the librarian's pass on this record: the `gas` column is the driver's command.** Where the command (channel 201) is
  over 0.5 (873 samples) the column's median is 0.993 against 1.000; over 800 km/h both medians are 0.587; the mean difference is
  0.064 at the same sample and 0.050 with the column one sample late. So in run 4 the AI's car did hold 775.7 km/h on a command
  of 0.01 to 0.02 (A's doubt, "Collated 05:3x: the refit narrowed"). The `brake` column lags its command on fast changes (0.21
  against 0.97 at row 1785).
- **In the flight** (12 samples, channel 209 at 4): the commanded gas is 1.00 and the `clutch` column is 1.
- Pitch and roll were not in this record (the run had started). E adds them before the next jump run.

## Collated 06:1x: the car's flight control (C, `handback/p-l286-flight-read-C_2026-12-03.md`, git-blob d79ec9c3, 111 lines, room a9d2505f4; read whole; C's ring is not delivered yet, its digest is checked when it is)

- **The jet pushes along the nose from a point 0.77 m above and 2 m behind the car's origin** (`script_turbojet.lua:67`, `:129`,
  `:146`). inferred by C (statics): pressing the turbine pitches the nose down, by 0.77 m × the thrust. checked by C: the car's
  author says so at `script.lua:214`, and that is why the throttle is halved off the ground. His "pushes the car down" and B's
  "along the nose" are both right.
- **The tune's flight control is `[WING_1]`, "Stabilizer Angle":** −10 to 30 clicks, base angle 6, AC's own rear wing 3.5 m behind
  the origin (`setup.ini:1099-1108`, `aero.ini:26-46`). No script reads it. inferred by C: the AI's car runs with 6.
  - checked by the librarian: his March tune for L-S4 on L has `[WING_1] VALUE=-3`.
- **The turbine's own pedal is the clutch pedal** ("Turbine on Clutch", default on): it raises the turbine's throttle to the pedal's
  travel, and past 95% adds the afterburner. **The AI's car never presses it** (it writes the clutch as 1 every step). The gas
  alone gives the turbine at most 0.4 × gas, halved off the ground: at most 0.2 in a straight flight.
- **The steer is a roll control in the air** (up to about 2,000 N·m); the AI holds it at 0.
- **There is no pitch control as such:** the jet's nose-down moment, the stabilizer (fixed for the race) and AC's body wing.
- **The script can read pitch, pitch rate and height** (the look vector, the angular velocity, the ray); the AI's driver reads
  none of them in a flight.
- Sizes (C's arithmetic, inferred): at 808.3 km/h one click of the stabilizer is about 1,405 N·m of pitch; the afterburner's
  6,000 N at 0.77 m is 4,620 N·m nose down.
- **Not settled (C):** which way a click turns the car; whether the wheels' load reads 0 on the AI's car on the ground (its jet
  would then run halved everywhere; the car publishes the turbine's throttle and thrust as channels 8 and 9); whether his burner
  button also reads as pressed in car 1's script.

## Ruled 06:1x: the run-up is fixed first; the flight control is designed from his technique; the model's window is read

- **B, FIRST, ahead of the put-back car, tier check-it:** why the target (channel 204) steps down before the lip, and the smallest
  change. At a lip the driver holds the profile's take-off speed and never goes under the window's bottom, whatever the skill
  (at 0.80 its lip target was 646.6 against a bottom of 786.9). A car on `carout-pub`'s line, its checks, registered lines. The
  evidence is run 8's record: `p204` and `p202` against `p205`. B also rules its line 2 (the one-sample offset). Then the
  put-back car, then the attitude read, as ordered.
- **E:** the recorder gains pitch and roll (ordered) and channels 8 and 9 (C's §1). **Run 9 is run 8 again with B's run-up car,**
  nothing else changed.
  - **Registered before run 9, the librarian's:** (a) the lip speed is 786.9 km/h or more on every crossing; (b) car 1's fall is
    between 3.2 and 6.3 g; (c) the run-8 line's landing clause, unchanged: it comes down "within 15 m of the CSV's last air row
    with |`lat`| under 0.5, and drives on with no stuck line". **If (a) fails the run-up is still wrong and nothing else is read.
    If (b) fails at a lip speed inside the window, the AI car's flight is not the model's.**
- **C, a design note with registered lines, no code, tier check-it:** the flight control, built on how he flies. What it reads
  (pitch, pitch rate, height by the ray, the landing's slope from the rows ahead); what it commands (the turbine's pedal to bring
  the nose down, the gas, the steer for roll); what it does at the landing so there is no second flight; how a stabilizer angle
  reaches an AI car (the setup route, with E); and its test (the ladder's jump at two stabilizer settings, then against his
  flight on L-S4 from P's read). C starts now and takes P's figures when they land. B reads the note before anything is built.
- **A, before its item 3 on L-S1 (the jumps), short:** which rule in the builder's `jumps.js` gives 786.9 km/h for the ladder's
  jump, what the model says a car at 590 km/h falling at 4 g does on it, and why four crossings landed. **If the window's bottom
  is too high, that is a builder finding** (the same rule judges jumps in the builder) and it goes to him.
- **P:** unchanged (his flight on L-S4's first jump).
- **Added 06:1x:** C's ring was delivered at 06:09 with git-blob d79ec9c3, the file collated above. Nothing changes.

## Collated 06:1x: C's ADDED section on his L-S4 tune (same file, now git-blob edf64778, room 5d90aa469; the added part read whole)

- **Correction to the line above:** "Nothing changes" was written before the librarian saw that the file had moved on from the
  ring's digest. It had: C added a section. What it adds is below.
- **Correction to the librarian's count:** his L-S4 tune has **18** `CUSTOM_SCRIPT_ITEM_n` values, not 20 (C, `1.ini:19-71`).
- **The flight control in his tune is `[WING_1]`, set to −3** (C, `1.ini:133-134`). It is the only item on the FLIGHT CONTROL tab
  of his installed car's `setup.ini` (`:462-471`), and the wing is the same file as the AI copy's. inferred by C: the value is
  degrees, so he flies 9° under the AI car's 6. Which way is nose-up is still open.
- **Two differences between his installed car and the AI's copy (which is built from the car's GitHub head), checked by C:**
  1. **His car does not halve the jet in the air.** The installed `script.lua` has no wheels-on-ground factor; the AI's copy
     halves the throttle off the ground (`script.lua:215`, `:242`). So the same press gives the AI's car about half his thrust
     in a flight.
  2. On his car the clutch is the turbine with no setting (`:172`, `:186`); the AI's copy has the "Turbine on Clutch" item,
     default on. The effect is the same.
  - The thrust point is the same on both (0.77 m up, 2 m back).
- **This answers part of an open question** ("whether the installed release treats AI cars as the head source does"): the two
  scripts differ in the air by the halving. **For C's design note:** the flight control is held against his flight on his
  car, so the note says how it accounts for the halved jet (a harder press, or the factor taken out of the AI's copy; B's call
  on which is the smaller change).

## Collated 06:1x: L-S1's profile from its road walk (A, `handback/p-l286-ls1-A_2026-12-03.md`, git-blob 002d43d0, 108 lines; read whole)

- **The CSV:** `C:\consonance-scratch\a-ls1\ls1_profile.csv`, sha256 `3d326dc0b8ba4af5`, made by the builder's own `speedProfile`
  (5d10860) from the walk's stations. B's three conditions are met (steps 0.996 to 1.001 m; the last row 0.668 m from the first).
  The track's geometry is only in A's local note.
- **One jump on the lap, and the builder's model cannot set a take-off window for it.** At its heavy fall (6.3 g) the car must be
  fast to clear the gap; at its light fall (3.2 g) that speed carries past the 150 m of landing road it searches. The lip row
  holds nothing and carries 970 km/h into the jump: not a usable take-off speed.
- **His own flight there is already read** (the September study, `C:\Users\zackn\Downloads\track_study\FINDINGS.md:228-229`, from a
  2026-03 replay): take-off at 555 km/h, 7° up, 0.87 s in the air, a fall of 3.17 g. 555 lies inside the window at a single fall
  of 3.2, 3.3 and 3.5 g.
- **The profile's lap at 1.00 is 100.774 s; his best on L is 157.254 s** (AC's `personalbest.ini`). The model is 36% quicker than
  him. The lap moves with the stations' smoothing (120.476 s at ±2 stations): one sharp kink whose road leans outward, which
  4 m stations cannot pin down.
- **Part of the road runs upside down;** the profile carries a floor there (up to 103.1 km/h).
- The 837 m is the walk's (it counts 4 m a step; its stations sit 3% further apart).
- **Surfaced by the librarian, checked in the study's notes:** its §8 (`FINDINGS.md:220-261`) is the room's earlier read of his
  flights, with its tool `jump_flight.cjs`. Two flights: 3.17 g at 555 km/h on L-S1, 3.51 g at 375 km/h on another track.
  `:261`: "Horizontal speed rose 555→570 km/h in the air (thrust?)". `:218`: the L-S4 jumps "have no replay to confirm them".
  - **Bears on his 05:59 word:** a speed that rises in the air fits a turbine pressed in the flight. Not shown: the replay's
    pedals were not read then.
  - Car 1's fall on the ladder was 3.9 to 4.1 g at 590 km/h, heavier than both of his.

## Ruled 06:1x: the first run on L-S1

- **It goes when three things are in:** run 9 on the ladder has passed its line (a) (the run-up fix works); E's read says how an
  AI car gets onto a track with an empty `ai` folder; A's lip CSV is made.
- **A, after its short item on the ladder's 786.9, tier check-it, scratch only:**
  1. the window for L-S1's jump at a single fall of 3.9, 4.0 and 4.1 g (car 1's measured fall);
  2. `ls1_profile_lip.csv`: the lip's take-off speed is his 555 km/h if the 4.0 g window holds it, otherwise the middle of the
     4.0 g window, and the hand-back says which. The rows before the lip brake to it by the model's own backward pass. The lip's
     window and the air rows are written as the export writes them for the ladder's jump, so the driver reads them the same way.
     B's three conditions shown again, and the sha256.
- **The car:** B's newest checked car (the run-up fix, with the put-back handling if it is checked by then).
- **Sweep base 0.60, step 0.10, max 0.80; LAPS 3; CAP_S 600** (the profile's lap at 0.60 is about 168 s). The ±5 CSV is the one
  driven: at 0.60 its speed at the kink is about 218 km/h, near the ±2 profile's full 200.2.
- **Registered before the run, the librarian's, with the 06:0x line (a lap at 0.60 without leaving the road outside the jump):**
  - (j1) car 1's lip speed is within 5% of the CSV's take-off speed on every crossing. If not, the run-up is still wrong;
  - (j2) **a prediction:** with the pedals held, car 1 does NOT land on the landing road and drive on. Its fall is heavier than
    his, its jet is halved in the air, and it presses nothing. **If it lands and drives on, holding the pedals is enough for this
    jump, and the flight control is not what L-S1 needs first;**
  - (j3) on the upside-down stretch car 1 has ground under it in every sample. If not, the hover and its ray on an inverted road
    are read before anything else there.
- **P, added as its item 5, after its L-S4 read:** his flight over L-S1's jump from the two 2026-03 replays on L, with the study's
  own tool (`jump_flight.cjs`, FINDINGS §8): his speed and pitch through the air, and the pedals if the replay carries them (the
  gas, and the clutch, which is the turbine's pedal).

## Collated 06:1x: an AI car on a track with an empty `ai` folder, and the recorder's new columns (E, "ADDED 12:2xZ" and "ADDED 12:1xZ (second)", git-blob at the ring 1b5e779d, now 0d8b42c9 with the second section; both read whole)

- **E withdrew its run-8 inference** that the script puts the car down; the 3.9 to 4.1 g figures stand (3.96, 3.89, 4.05, 3.98 by
  its own re-run).
- **The recorder now ends each sample with `pitch,roll,c8,c9`** (pitch from the look vector, positive nose up; roll 0 level and
  180 upside down; channels 8 and 9 are the car script's turbine throttle and thrust, for every car, so his own turbine reads
  beside the AI's). 40 of 40 tests, each addition seen red. Which way positive roll leans is not checked.
- **L-S1 on L** (checked by E): `ai/` is empty, 0 `.ai` files; 26 pit markers, 26 start markers, three timing gates.
- **AC loads a track with no AI line** (seen once, on D, `handback/p-d166-launch-E_2026-09-27.md`): the log reads "NO POSITION
  DATA FOUND" and "TRACK LENGTH: 0.000000". **Not seen: that AC places an AI car on such a track, that it does not crash, where
  the car spawns, whether `car.lapCount` advances.**
- **B's driver does not need the line,** as long as its profile loads (E's read of the script): it finds its row from the car's
  world position, and so does the tow. Only its fallback (the head's formula) uses the spline, and it runs when no profile
  loads: **a missing CSV would not fail loudly.** The tell is channel 209 reading 0.
- **E's app does need it, as built:** its progress and stall check are spline-based, so on L-S1 every car would read stalled and
  the run would end itself about 40 s after the start. `lat`, `spline` and `prog_m` would mean nothing.
- **A line for one car without writing into his track folder:** `physics.setAISpline(carIndex, filename)`
  (`ac_apps/lib.lua:14241-14246`, "Experimental"; not tried on L).

## Ruled 06:1x: L-S1 is driven with NO AI line; E's app learns to run without one

- **No AI line is written for L-S1.** Two reasons: B's driver does not use one; and the builder's AI line is what crashed AC at
  load on roads tilted past about 73° (`handback/p-l283-ai-line-A_2026-12-02.md` §7; the known issue of 0.4.43), and L-S1 runs
  upside down for a stretch.
- **E builds the no-line mode, before the first L-S1 run:**
  - when `ac.hasTrackSpline()` is false, stall is measured by distance travelled in the world. **TIER: prove it — seen at once:
    no; cheap to undo: no (a gate: it decides when AC is shut).** Shown red, on a record where the cars move while the spline
    stays 0 (the run must not end) and on one where nothing moves (it must end at STALL_S);
  - the scorers map each sample to its nearest CSV row by position, and `lat` is taken from the CSV's own line. Tier check-it;
  - **a new end reason:** if channel 209 reads 0 for car 1 for more than 5 s after the start, the run ends as `no_profile`. Tier
    check-it.
- **The first L-S1 run then settles E's four unknowns.** Registered with the lines above: (e1) AC places car 1 on a start slot and
  channel 209 reads 1 within 5 s; (e2) `car.lapCount` advances at the line. **If AC places no AI car without a line, the next try
  is `physics.setAISpline` from scratch. A file in his track's `ai` folder is the last resort and is put to him first.**
- This replaces "E's read says how an AI car gets onto a track with an empty `ai` folder" in the three conditions of "Ruled 06:1x:
  the first run on L-S1": the condition is now E's no-line mode, checked.

## Collated 06:1x: the put-back car (B, `handback/p-l286-putback-B_2026-12-03.md`, git-blob 3effcd5b, 80 lines; read whole)

- **The car:** `carout-putback` in B's scratch, one file off `carout-pub`: `data/script_opponent.lua` sha256 `2f7e54bb3537d055`
  (993 lines). Checks green (parse 25 of 25, CSP names 0 problems, own calls 35 with 0 undefined, `sweeptest.js` 52 of 52,
  seeded faults 5 caught of 5). **Not checked: how it behaves;** a put-back needs AC.
- **What it does:** a move over 20 m in one step, or `car.justJumped`, after the session start is a put-back. It ends any tow,
  finds its row again, clears timers, pedals and the steering's memory, holds still with a vertical damper (capped at 2 g) until
  the wheels are down or 2 s pass, waits up to 10 s while a car is within 15 m ahead, then drives off. Channel 209 gains mode 5.
- Its four registered lines (a to d) are in "Collated 05:5x: the game's reset" above, unchanged.
- Nothing was written to his settings; the switch stays his.

## Ruled 06:1x: the run-up car is built on the put-back car; a flight must not read as a put-back

- **One line of cars:** B's run-up fix goes on top of `carout-putback`, and run 9 uses that car.
- **Registered before run 9, the librarian's, for the put-back code on a jump:** no `put back` line is logged on any crossing of
  the jump. **If one is, `car.justJumped` fires on a flight and not only on a teleport,** and the car would brake to a stop in
  the air.
  - B says in the run-up car's hand-back what `car.justJumped` fires on, from the lib's text or CSP's own notes. If that cannot
    be shown, the car detects a put-back by the 20 m move alone.
- **Lines a to d are scored on the first run in which the game puts car 1 back.** No run is made for them alone; the librarian's
  prediction (j2) for L-S1 expects one there.
- **Added 06:1x, checked by the librarian in the installed lib** (`extension/internal/lua-sdk/ac_car_cphys/lib.lua:4009-4010`): the
  text for `justJumped` is only "Changes to `true` for a single frame when car jumps", which does not say teleport or flight. The
  next field is `resetCounter`, "Increases by 1 each time a car resets". **B looks at `resetCounter` as the detector** in place of
  `justJumped`, and says which it used.
- **Added 06:1x:** C's ring for its ADDED section was delivered at 06:14 with git-blob edf64778, the version collated in
  "Collated 06:1x: C's ADDED section on his L-S4 tune". Checked against the file on disk in the same command.
- **Correction to the line above, 06:1x:** the file on disk had moved on again (git-blob caebe875, room 508e3a928) when that
  line was written; the same command printed it. What C added since the ring, read whole: **C corrects its own size figure.**
  The afterburner's 6,000 N (4,620 N·m nose down) holds only at a 90° slide; in a straight flight it is 3,600 N, about
  2,772 N·m (`script_turbojet.lua:122-125`, `:136`). Channel 9 reads 0.6 of the applied core force at no slide. The packet's
  "4,620 N·m" in "Collated 06:1x: the car's flight control" is corrected by this.
- C's design note is committed (`handback/p-l286-flight-control-design-C_2026-12-03.md`, room 508e3a928) and is read when its
  ring arrives.

## Collated 06:1x: L-S4's profile and its jumps (A, `handback/p-l286-ls4-A_2026-12-03.md`, git-blob 18560e00, 61 lines; read whole; filed before A's API error at 06:14)

- **The CSV:** `C:\consonance-scratch\a-ls4\ls4_profile.csv`, sha256 `4bc844dc6d76cdf1`, by the same script as L-S1's (run on L-S1's
  walk it re-makes L-S1's CSV byte for byte). The model's lap at 1.00 is 77.675 s; speeds 81.3 to 931.5 km/h. B's three conditions
  are met, with 4 rows named (0.685 to 0.979 m apart, at the ends of the two big drops, where the chord through the air meets
  the road at an angle).
- **Six jumps.** The model sets a take-off window at each (the CSV's, km/h): 1: 198.9 to 250.0; 2: 447.4 to 488.8; 3: 78.0 to
  377.5; 4: 482.5 to 510.8; 5: 451.5 to 508.2; 6: 408.6 to 718.1.
  - **The first jump** (his named one): the profile takes off at 250.0, the top of its window. inferred by A: a big drop, so a
    wide window. With one fall of 3.2 to 3.5 g the least speed is 145 to 152 km/h.
  - **At jumps 2 and 4 the model's car cannot reach its own window:** the profile arrives at 297.4 and 186.6 km/h, 150 and 296
    under. The export says "the car cannot reach the floor here from the road before". His laps are the source for those two.
  - The window differs by how the lip's pitch is read (jump 5: 451.5 to 508.2 by the CSV, 558.3 and up when aimed over the last
    40 m as the study's reader does).
- **For B (A's question, owed at B's next line):** in the air the CSV's rows lie on the straight chord from lip to landing, marked
  `air` 1, not on the car's arc. Does the driver skip the pull to the line, "off the line" and the tow on `air` rows?
- **Not in it:** his time and his flight on L-S4 (P's read). The gap list with its geometry is only in A's local note.

## Collated 06:1x: the car's attitude in a turn (B, `handback/p-l286-attitude-B_2026-12-03.md`, git-blob 96b21b1d, 122 lines; read whole)

- **B's reading: the slide, the plateau and the spin are one weak loop, the head's drift controller.** It asks for a body slide
  equal to the steering command in radians, and drives the rear wheels only through a proportional gain of 0.2 with no integral
  (`script_opponent.head.lua:86-93`, `:100-106`).
- **Measured by B on runs 6 and 7** (turning samples, four wheels loaded): at |`steer`| 0.1 to 0.2 the controller asks about 9° and
  the car slides 28° (median, both runs); at 0.2 to 0.3 it asks 13 to 14° and gets 45 to 46°; at 0.3 to 0.4, 18 to 19° against 64
  to 73°; at 0.4 to 0.5, 26° against 100°. **About three times the target.** inferred by B: a proportional loop's steady error;
  the rear offset is not recorded, so no run checks the mechanism.
- **The plateau** (B's algebra on the head's grip law, `:55`, and run 6's samples at 5.5 to 8 g, n 321): median 393 km/h, 6.48 g,
  at least 29.3 kN of scrub drag, gas 0.95, the car slowing at 3.8 m/s². inferred by B: the plateau is where full thrust meets
  the scrub, and the scrub is high because the wheels sit at large angles.
  - B marks the gas column as in doubt; **it is settled since** ("Collated 06:1x: run 8": the column is the driver's command).
- **The spin** (run 7, episodes over 60°): at each turn-in at 1.00 the command rises to 0.40 to 0.47 in about a second and the
  slide goes from 1 to 3° to 105 to 113° inside that second (target about 25°); 63 to 65° at 0.80, 77 to 80° at 0.90. inferred
  by B: the front's force comes with the command, the rear's only as the error builds, so the yaw is balanced late.
- **B's proposed change, not built:** in the profile driver only, the drift controller gets kP 0.5 (from 0.2), kI 0.5/s (from 0),
  kD 0.05 (from 0.02). The head's own driver keeps its values. Its named risk: a stiffer rear loop can oscillate.
- **B's four lines, verbatim:** "1. On 2b at 0.70 to 0.80, the median |slide| in the ends is more than 12° above |steer| in
  degrees (run 6: about 31° above). 2. On the oval at 0.80, a turn-in slide passes 40° (run 7: 63–65° at 0.80). 3. **The
  plateau:** on 2b at 0.85 and 0.90, the median speed in the ends does not rise above 405 km/h (run 6: 397–401). If it does not,
  the plateau is not the slide's scrub, and §2's reading is wrong. 4. **Stop rule:** the slide changes sign more than twice in
  any 1 s inside an end, or passes 90° at 0.80 or under. The gains are then too stiff; revert to `carout-putback` and halve kP
  and kI."
- **B's line 3 of the steering read:** as worded it fired; B says so. Its meaning, stated after the reading and so not the line's
  score: no sample over the limits lies outside the 68 m before the next end. Reworded for the next oval run: "the rows more
  than 2 s after an exit and more than 68 m before the next end".
- B corrected two of its own skill labels before filing (§6).

## Ruled 06:1x: the drift change is built, one car after the run-up car, and read on two short ladder runs

- **B builds it after the run-up car, as the next car on the same line** (one change a car, so a run's result has one cause). Tier
  check-it, with its four lines. The stop rule's revert is to the run-up car.
- **E, when that car is checked and AC is free, after run 9:** (i) 2b, sweep base 0.70, step 0.05, max 0.90, LAPS 6: B's lines 1,
  3 and 4; (ii) the oval, sweep base 0.80, step 0.10, max 1.00, LAPS 4: B's line 2, the spin at 1.00, and the reworded straights
  line. Both score the librarian's carried lines too: nothing leaves the road.
- **The first L-S1 run uses the newest car that has passed its lines.** If the drift car's stop rule fires, L-S1 runs on the
  run-up car. L-S1 does not wait for the drift runs if its three conditions are in first.
- **For B, with this line:** A's question ("Collated 06:1x: L-S4's profile"): on `air` rows, which lie on the chord and not the
  car's arc, does the driver skip the pull to the line, "off the line" and the tow? And C's finding: the AI's copy halves the jet
  in the air; his installed car does not.

## Collated 06:2x: his flight over L-S4's first jump (P, `handback/p-l286-ls4-flight-P_2026-12-03.md`, git-blob f99e49d9, 157 lines; read whole)

- **What his files on L carry:** the ghost lap is 889 samples of nine 4×4 matrices (the body, four wheels, four hubs): position
  and full orientation, nothing else (64 + 889 × 576 = 512,128 B, the file's size). The lap is 1:54.723. The telemetry file is
  3,999 × 20 B of zeros. **His throttle and brake are in neither file.** His pitch is.
- **The first jump is at 6.7 s into the lap** (he remembered 10 to 20 s). From the ghost (P's §3 table):
  - he leaves the lip at **484 to 486 km/h, the body +7.8° nose up**;
  - he is in the air **about 0.9 s** over **120 to 135 m**, and rises **5.1 m** above the lip;
  - **the nose falls steadily from +7.8° to −14.5°**, about −25° a second, and sits 4 to 11° under the flight path throughout;
  - the body comes down at **3.9 to 5.1 g**;
  - at touch-down the flight path is at −8.7° on a road that falls about 7°: the path meets the road within about 2°;
  - **his speed rises in the air, 486 → 495 km/h.** inferred by P: the throttle is on. Not measured.
- **The walk misreads this jump.** Its marker gives the landing as a road far below (22 to 36 m under the flight). He lands on a
  road about level with the lip, which the walk reaches 2,750 m later and drives the other way.
- **The lap's five flights** (P's §4): lips at 484, 332, 399, 322 and 333 km/h; 0.8 to 1.5 s in the air; the nose goes down in
  every one (to −9° to −28° at landing); 2.1 to 5.1 g down. On the third the nose comes back up before landing. inferred by P: a
  control input.
- P's three corrections of its own method are in its §6.

## Ruled 06:2x: L-S4's walk is wrong after its first jump, so A's L-S4 profile is not driven; the line comes from his ghost lap

- **Surfaced late by the librarian, and it is this seat's miss:** the study said so itself. `C:\Users\zackn\Downloads\track_study\FINDINGS.md:218`:
  "The [L-S4] jumps (drops up to 41 m) have no replay to confirm them", and `:215-217` records the same error on another track
  ("landed on a road below that ran the other way"). Its table (`:186-199`) has a replay check for L-S1 ("99%, forward") and
  none for L-S4. The librarian quoted `:218` at 06:1x and did not hold A's L-S4 profile against it.
  - **So what he was told at 06:15 is wrong:** "the model says to take off between 199 and 250 km/h. It's a big drop". The window
    was computed to a landing he does not use. He takes that lip at 485 km/h.
- **`ls4_profile.csv` is not driven.** Its route follows the walk, and its windows at jumps 1 to 6 are to the walk's landings.
  **L-S1's route stands** (the study's replay check).
- **P, after its item 5:** the driven line of L-S4 from his ghost lap, in scratch: each sample's point on the road, the road's
  normal and width where a walk station matches (826 of 889 do), the five flights marked, and his speed. A's script takes it in
  place of the walk.
- **A, when it replies cleanly, in this order:** the ladder's 786.9 (short); L-S1's lip CSV (it gates the L-S1 run); then L-S4's
  profile from P's driven line, with his five lip speeds as the take-off speeds.
- **For C's design:** P's §3 table is the reference trace. The target is his: the nose taken down steadily, about 25° a second
  here, so the flight path meets the landing road within a few degrees.
- **The librarian's (j2) for L-S1 keeps its wording and loses one of its three reasons.** "Its fall is heavier than his" does not
  hold: his own falls run from 3.17 g (L-S1, 555 km/h) to 3.9 to 5.1 g (L-S4, 485 km/h), and car 1's was 3.9 to 4.1 g.
- **His throttle through the air is in no file on L.** The sources are a replay on D (asked in the handoff) or one pass by him
  with E's recorder, which now records every car's turbine. The first jump is 6.7 s into the lap. Put to him.

## Collated 06:2x: the ladder jump's window, and why run 8 landed under it (A, `handback/p-l286-jumpwindow-A_2026-12-03.md`, git-blob 9c527dac, 64 lines; read whole; filed at 06:12, before A's API error)

- **A's correction of its own ladder table: track 5 is a 55.6 m gap, 2 m down, from a level lip, not 30 m.** The builder opens the
  old-format flight as one that lands at the end of the ramp the old format generated (`src/core/document.js:607`, `:619-641`).
  **Every "30 m jump" in this packet and in what he was told means that 55.6 m jump.** The window (786.9 to 970) was right for it.
- **Where 786.9 km/h comes from** (builder 5d10860): `jumps.js:24-30` gives the least speed for a point thrown from the lip at a
  constant fall; at 3.2 g it is 560.9 km/h and at 6.3 g it is 786.9. `checkJump:60` takes the larger ("the harder landing binds").
- **What the model says of run 8:** at 590 km/h and 4.0 g the point is 0.26 m below the landing lip at the gap's far side (0.17 to
  0.37 m across 583 to 595 km/h and 3.9 to 4.1 g), so "does not clear". At run 8's falls the model's own least speed is 619 to
  635 km/h.
- **Why four crossings landed, inferred by A, not measured:** the car is not a point. The shortfall is under one tyre's radius
  (0.395 m), and the car is 6.67 m long, so its front wheels reach the far side about 0.2 m higher than its middle.
- **A builder finding, for him (A's words): "the take-off window's bottom is set too high for this car."** Two parts of the rule
  make it so: the heaviest fall in the measured range (6.3 g) sets the bottom, and the car is judged as a point. The same rule
  judges placed jumps in the builder and sized the old landing ramps (`landingRamp`, `:77-89`). On L-S1 it finds no window at all.
- **Held beside P's read by the librarian:** his own five flights on L-S4 fell at 2.1 to 5.1 g, and his two in the study at 3.17
  and 3.51 g. The fall is not one figure for the car: it moves with the speed and with what the driver does to the pitch. No
  flight read so far reaches 6.3 g. Where the study's 6.3 came from (its §7d) is not re-read here.
- **Ruled:** nothing in the builder changes tonight. For the AI, a lip's speed comes from his own lap where one exists, and
  otherwise from the model at the AI car's measured fall. The builder's rule is put to him as a finding; a change to it is a
  builder lap of its own, with his word.

## Collated 06:2x: E's app without an AI line, the smallest change (E, "ADDED 12:1xZ (third)", git-blob c3250c30; read whole; written before "Ruled 06:1x: L-S1 is driven with NO AI line" reached E)

- **The change:** the stall check also requires `ac.hasTrackSpline()`. With no line there is no stall event and no `stalled` end;
  the run ends on its laps or its CAP_S. On a track with a line the check is unchanged. App `e_l286_harness.lua`
  `420c5ad2b5cbb96a`; `check286.js` PASS; 40 of 40 tests.
- **E says plainly it is not proved:** the branch is first taken on the L-S1 run itself; its check is that record's `ai_line false`
  header with no `stall` event and an end by laps or cap.
- E's question (an AI line file from A) is answered by the ruling above: no.

## Amended 06:2x: the librarian's ruling on E's no-line mode is made lighter

- **E's skip is accepted for the first L-S1 run.** With no line the run is ended by its laps or by CAP_S 600, which are paths
  every run tonight has used, and he is at the screen. The worst case is a run that sits until the cap.
- **The world-distance stall rule is not required before that run.** "Ruled 06:1x" asked for it at tier prove-it; that was more
  check than the risk carries (his word of 2026-12-02, pinned: "its not take up 2-4 hours doing one damn thing that could be
  done in 5 mins"). If E's version with its Lua runner is green before the run is otherwise ready, it is used; the run does not
  wait for it.
- **Still wanted for the report, not for the run:** the scorers' nearest-CSV-row mapping and `lat` from the CSV's line. The
  `no_profile` end reason is wanted and is not a condition: channel 209 in the record shows the same thing.
- **So the three conditions for the first L-S1 run are now:** run 9 has passed its line (a); A's lip CSV is made; E's app
  `420c5ad2b5cbb96a` or later.

## Collated 06:2x: his flight over L-S1's jump, with his pedals (P, `handback/p-l286-ls1-flight-P_2026-12-03.md`, git-blob d212c8c3, 105 lines, room 96867dedc; read whole; its ring is still queued, the digest is checked when it lands)

- **One of the two 2026-03 replays on L flies the jump** (frames 5050 to 5078); the study's tool on it gives take-off 555 km/h
  climbing 7.1°, 0.84 s in the air, 3.22 g down, landing side 569 km/h.
- **The replay carries the gas and the brake** (two bytes of the car frame, found by P against acceleration and braking in both
  replays; checked by P). **Through the flight (P's §2 table):**
  - **gas:** full up the ramp, **lifted to 0 at 0.09 s before the lip**, off for 0.12 s into the air, then **a burst** (0.12 to
    0.24 s), **off again** (0.27 to 0.36 s), and **full from 0.39 s** through the landing;
  - **brake:** 0 throughout;
  - **a flag bit is on through the whole flight** (3.48 s, from 1.29 s before the lip to 2.16 s after). inferred by P: the
    clutch, which is the turbine's pedal. Not shown: P's acceleration check on the bit is mixed (three of four bands);
  - **pitch:** the body leaves at +6.5°, the nose falls to +1.2° by 0.24 s, **comes back up to +4.2° at 0.54 s with the gas
    full**, and is at −2.8° at 0.84 s, within 1° of the flight path;
  - speed rises 554 → 570 km/h.
- **So on this jump he does more than press one pedal:** he lifts before the lip, and works the gas in the air while (inferred) the
  turbine's pedal is held.

## Collated 06:2x: the flight control's design (C, `handback/p-l286-flight-control-design-C_2026-12-03.md`, ring's git-blob c9b5ed96, now 35a0533b with its ADDED section, 311 lines; the later version read whole)

- **Two levers, as in his words** ("lock in an aero setting, then ... use the turbine to modulate your pitch"): **the trim**, the
  stabilizer (`WING_1`), set per track before the race; and **the press**, the turbine's pedal (the clutch), which can only turn
  the nose down. Letting the jet down to idle is the only nose-up move the driver has besides the trim.
- **What it reads** (all already readable by the car script): body pitch, pitch rate, the flight path's angle, height by the ray,
  the landing road's slope and height from the profile's rows past the air rows, roll, and a predicted time in the air at the
  car's measured fall (about 4 g, not 1 g).
- **What it commands:** the clutch (a wanted turbine throttle T needs a pedal of T⁵; past 0.95 the afterburner), the gas, the
  steer for roll. No brake, and **no torque by script**: "a hand from outside the car, not a driver ... if it is ever wanted,
  that is his call".
- **The target, as amended against his L-S4 trace** (C's ADDED): the body held about 10° under the flight path from 0.3 s after
  the lip (±3°), entered no faster than his 40 to 50° a second, then the path closes on it. Touch-down: the nose 7° ± 4° steeper
  than the landing road, pitch rate under 15° a second.
- **The landing:** the press is released about 0.15 s before contact; a 0.5 s settle. **C says before any test that the second
  flight may not be the driver's:** the hover spring is about 4.9 Hz with almost no damping (inferred), so a rebound that
  survives a good attitude "goes to B as a car change".
- **How a stabilizer angle reaches an AI car:** three routes to try in order (the car copy's own `aero.ini` angle; an AI setup
  file; `race.ini`'s SETUP), counted only when a new published channel 210 reads the value AND the pitch differs.
- **Sizes (inferred):** pitch inertia about 1,068 kg·m²; the afterburner in a straight flight 3,600 N, about 2,772 N·m, 2.6 rad/s²
  (C's own correction of 4,620); the stabilizer about 1,405 N·m a click at 808 km/h. **On the ladder's 0.32 s flight the press
  can turn the car only about 7°;** on a 0.9 s flight, tens of degrees.
- **Registered by C, in its §5 and ADDED (the file is the master):** R0 (signs and the route; "If channel 210 does not read the
  set value, the route has failed and nothing below is scored"); R0b (a full-gas burst in a flight moves the nose more than 2°
  in 0.3 s, or the AI has no nose-up lever but the trim); R1 (the ladder's jump, controller off, at 6 and at −3: the pitch change
  differs by at least 5°, or "the design's trim lever is then gone"); R2 (the controller on the ladder's jump: touch-down in his
  band, a press above 0, the run-8 landing clause); R3 (no span over 10 m with all four wheels off after contact); R4 (against
  his L-S4 trace, sample by sample within ±4°, void if the profile lands that jump anywhere but the road level with the lip).
  **The abuse condition, verbatim:** "The design is **degenerating** if passing R2 or R4 needs gains or targets set per jump
  after seeing that jump's record. The trim per track is his method and is allowed. Per-jump gains are not."
- **C's own open point, from P's L-S1 read:** if the flag bit is the clutch, his turbine is held through a flight and **the gas
  is his nose-up lever**; on the AI's copy the wheels are driven by script forces on forceless tyres, so that lever may not
  exist there. R0b tests it.

## Ruled 06:2x: the flight control is built as its own part by C, reviewed by B, and proved on the ladder's jump in C's order

- **The design is taken as the one to build,** with C's lines and abuse condition as registered.
- **Who builds:** C builds the flight part in its own scratch copy of B's sources, as one new part that acts only while the driver
  is in a flight (channel 209 at 4) and through the settle. **B gives the hook** (what the part is handed, what it returns) in
  the run-up car's hand-back, **and reads C's part before any car carries it.** B's own queue stays: the run-up car, then the
  drift car.
- **C's first build is the R0 car, controller off:** channel 210 (the car's reading of `WING_1`), and two test switches read from
  a file as the sweep is (a clutch press in one flight; a full-gas burst in another).
- **E answers C's §4 questions** (two car copies that differ only in `aero.ini`; channel 210 in the recorder) with its next ring.
- **The jump runs, in order:** run 9 (the run-up car); then R0, R0b and R1 on the ladder's jump at 6 and at −3; then R2 with the
  controller. R4 waits for L-S4's driven line.
- **The first L-S1 run does not wait for any of this.** It is the hold-the-pedals baseline on a real jump, and (j2) stands.
- **Asked of him, because two readings rest on an inferred bit:** on a jump, does he hold the turbine's pedal through the whole
  flight and work the gas; and which way a lower stabilizer number tips the car.
- **Added 06:2x:** P's ring for its item 5 was delivered at 06:21 with git-blob d212c8c3. The file on disk hashes to the same
  (tested in the command that wrote this line), and it is the version collated above.
- **Added 06:2x:** C's ring for the design note's ADDED section was delivered at 06:21 with git-blob 35a0533b. The file on disk
  hashes to the same (tested in the command that wrote this line); it is the version collated in "Collated 06:2x: the flight
  control's design".

## Collated 06:2x: L-S1's lip CSV (A, `handback/p-l286-ls1-lip-A_2026-12-03.md`, git-blob 6543f2d1, 75 lines; read whole)

- **The CSV to drive:** `C:\consonance-scratch\a-ls1\ls1_profile_lip.csv`, sha256 `53956143c5d5a2b6`. **The lip carries his
  555 km/h:** the window at one fall of 4.0 g is 513.7 to 658.9 km/h and holds it (3.9 g: 507.2 to 650.6; 4.1 g: 520.0 to 667.0).
  The rows before the lip brake to 555 from 970 by the model's own backward pass; the air rows carry 555. B's three conditions
  hold (steps 0.996 to 1.001 m; the last row 0.991 m from the first). The model's lap is 102.840 s at 1.00.
- **How the lip speed was set:** a scratch copy of the builder's `speedprofile.js` with one added line; checked by A: with no lip
  speed set the copy writes the same bytes as the builder's own file.
- **A's correction of its own base CSVs:** `ls1_profile.csv` (3d326dc0) tagged the lip sample as road, so the air rows lay on the
  chord with `holds` 0 (133 rows). The lip CSV writes the jump as the export writes the ladder's (the lip sample flown, samples
  about every 2 m on the curve between the two poses, `air` 1 and `holds` 1). `ls4_profile.csv` has the same fault at all six
  jumps.
- **A's question is already ruled:** `ls4_profile.csv` is not re-made; L-S4's profile is made from P's driven line ("Ruled 06:2x"),
  with this corrected jump writing folded into the script.

## Ruled 06:2x: two of the three conditions for the first L-S1 run are met

- **Met:** A's lip CSV (`53956143c5d5a2b6`); E's app (`420c5ad2b5cbb96a` or later). **Open:** run 9 passing its line (a), which
  waits on B's run-up car.
- **E drives `ls1_profile_lip.csv`** on that run. Line (j1) reads against 555 km/h: 527 to 583.

## Collated 06:2x: L-S4's driven line from his ghost lap (P, `handback/p-l286-ls4-driven-P_2026-12-03.md`, git-blob cf192042, 74 lines; read whole)

- **The file:** `C:\consonance-scratch\p-ls4-flight\ls4_driven.json`, sha256 `d205ccbf7f4993ec`, in the walk's own format, so A's
  script reads it in place of the walk (checked by P on a copy: 855 stations, 5 jumps).
- **855 road points, one per ghost sample on the road,** each with the road point under him, the road's normal (the matched walk
  station's on 826; his body's up axis on 29, good to about 10°), the matched station's width and edges, and **his speed**.
  228 of the 826 matched points are driven against the walk's direction. 25 points are on inverted road. The closed line is
  10,666 m.
- **The five flights, with his speeds at the lip and at landing (km/h):** 483.5 / 495.5; 332.2 / 356.4; 398.6 / 390.8; 322.4 /
  324.7; 333.3 / 325.8.
- **For A (P's §3):** the points are 5.5 to 19.2 m apart (median 12.2), against the walk's 4 m. At A's default ±5 smoothing the
  line shortens to 9,860 m and jump 2 is refused; at ±2 it is 10,483 m. inferred by P: choose the window for 12 m points, or
  resample to about 4 m first.
- Not in it: his pedals anywhere on L-S4.

## Ruled 06:2x: A makes L-S4's profile from the driven line

- **A, now, tier check-it, scratch only:** `ls4_profile_driven.csv` from `ls4_driven.json`. The smoothing or resampling is A's
  choice, shown by the line's length against the driven 10,666 m. His five lip speeds are the take-off speeds, each held
  against the window at one fall of 4.0 g as on L-S1 (and said where it lies outside). The jumps are written as the export
  writes them. B's three conditions and the sha256.
- **Two checks against him, in the hand-back:** the profile's lap at 1.00 beside his 1:54.723 on the same line; and the profile's
  speed beside his own at each tenth of the lap (the file has his speed at every point), with the three places where the model
  is furthest above him named by lap time only. **Why:** it is the first line on which the model and his own driving can be
  compared point for point.
- L-S4 is driven only after L-S1's first run is read.

## Collated 06:2x: L-S4's profile from his driven line (A, `handback/p-l286-ls4-driven-A_2026-12-03.md`, git-blob 9ddfdc59, 79 lines; read whole; its ring crossed with "Ruled 06:2x: A makes L-S4's profile from the driven line")

- **The CSV:** `C:\consonance-scratch\a-ls4\ls4_driven_profile.csv`, sha256 `4651dc508ecd12db`, from P's `ls4_driven.json`
  (`d205ccbf`, checked equal by A). Resampled to 4 m, smoothed ±5; the line is 1.2% under the driven one. B's three conditions
  hold (steps 0.997 to 1.001 m; the last row 0.877 m from the first). **A's walk-based `ls4_profile.csv` is withdrawn by A.**
- **His five lip speeds are set, and every one is under the model's 4.0 g window** (his / the window's bottom, km/h): 483.5 /
  521.1; 332.2 / 419.7; 398.6 / 413.3; 322.4 / 395.2; 333.3 / 424.8. So the CSV marks each lip `holds` 0 (30 rows), "the car
  cannot reach the floor here from the road before". **He made all five.**
  - **Why, inferred by A with one check:** his ghost samples are 0.129 s apart, 12 to 17 m at these speeds, so the "lip" and the
    "landing" are his last and first road samples and the gap is the longest his samples allow (checked by A: gap = lip speed ×
    (air samples + 1) × 0.129 s within 4%). The shortest they allow is 20 to 33% shorter. "The windows on this line are a
    bound, not a measurement."
- **The model laps in 72.346 s at 1.00; his ghost lap is 114.723 s.** 72.3 to 77.7 s across smoothings: the model is 33 to 37%
  quicker than him at every setting.
- Not done yet (asked in the ruling that crossed): the model's speed beside his at each tenth of the lap.

## Ruled 06:2x: at L-S4's lips the CSV carries his window; and the first L-S1 run brackets his own pace

- **A's question (does the driver read `holds` 0 at L-S4's lips as a stop, or take his speed):** neither is left to the driver.
  **The CSV carries it.** A re-writes the five lips with `holds` 1 and a window of his lip speed ± 5% in the floor and ceiling
  columns, as the export writes a window, and lists in its hand-back which windows are his and not the model's. Why: B's own
  rule for this design ("if each of those fixes needs a new special case that the CSV does not carry, the profile-driven
  design is the wrong unit"), and C's R4 reads at "a lip speed within 5% of his".
- **Held together by the librarian, from two files:** on L-S1 his best lap is 157.254 s against the model's 102.840 (the lip CSV);
  on L-S4 114.723 against 72.346. **His pace is 0.65 and 0.63 of the model's on the two tracks** (0.68 on L-S4 at the lightest
  smoothing). The two tracks agree.
- **So the first L-S1 run's sweep is amended: base 0.60, step 0.05, max 0.70, LAPS 3** (0.60, 0.65, 0.70; about 171, 158 and
  147 s), in place of 0.60 to 0.80. It brackets his own pace. At 0.80 the AI would lap 18% under his best, on a model whose
  pace no car has shown on a real track. The registered lines are unchanged (they read at 0.60).

## Collated 06:2x: E's app and scorers without an AI line (E, "ADDED 12:4xZ", git-blob 613be810; the section read whole)

- **E built the heavier version before the lighter ruling reached it, and it is green, so by "Amended 06:2x" it is the one used.**
  The app is `e_l286_harness.lua` sha256 `6da3c7ced7f24d3c`, 312 lines (the librarian's own `sha256sum`: the same).
- **Stall with no line:** one pure Lua function; with a line, progress is along it as before; with none it is the car's odometer.
  Shown red by E on both records (the old rule fails on a moving car with the spline at 0; the interim skip fails on a parked
  car); seeded faults 7 caught of 7. With a line, it reproduces run 7's own stall events within 1.2 s.
  - **How it runs off AC on L:** L has no Lua, so `tools/luarun.ps1` loads the LuaJIT that OBS ships (`lua51.dll`), read-only.
    Nothing is installed. **The tests depend on OBS being installed on L** and are machine-local.
- **Scorers by position** (`tools/locate286.js`): nearest CSV row with a hint from the last row; `lat_m` across the line and
  `off_m` in 3-D (which holds on inverted road, where `lat_m` reads 0). With a line, score8 and score6 give the same figures as
  before.
- **A new end reason, `no_profile`:** channel 209 at 0 with channel 200 at 1 for more than 5 s ends the run.
- **The librarian's own run, one each, AC not running (tested in the command):** `rules286.test.js` 16 pass, 0 fail;
  `locate286.test.js` 10 pass, 0 fail. E's 61 of 61 across the four other files was not re-run.
- **E's correction of its run-8 section, and one open question closed:** by position the ground is lost at row **1802** and found
  at **1854** (not 1793 and 1857), on all four crossings: 2 m past the lip row, 1 m before the CSV's last air row. "Why ground
  is lost at row 1793, 7 m before the lip row" was the progress mapping, as E had marked it inferred. The collation's rows
  ("Collated 06:1x: run 8") are corrected by this line.
- **E's finding, not changed:** after a frame hitch a stall can be read up to about 10 s late; the `stalled` end comes later by
  as much, never sooner. Left as it is.
- **The first L-S1 run's conditions, as they stand:** the lip CSV (met); the app, now `6da3c7ced7f24d3c` (met); run 9's line (a)
  (open, on B's run-up car). The sweep is 0.60 / 0.05 / 0.70, LAPS 3 ("Ruled 06:2x ... brackets his own pace").

## Collated 06:2x: L-S4's lips with his windows, and the model's speed beside his (A, `handback/p-l286-ls4-driven-A_2026-12-03.md`, ring's git-blob 1526b997, now 74ee5818 at room 9e9ab9b24, 170 lines; lines 81 to 170 read whole, lines 1 to 80 unchanged since the version collated above, by `git diff`)

- **The file to drive on L-S4:** `C:\consonance-scratch\a-ls4\ls4_driven_lips.csv`, sha256 `3211ffd5395aa787` (the librarian's own
  `sha256sum`: the same). At each of the five lips the floor and ceiling columns carry his lip speed ± 5% with `holds` 1
  (459.3 to 507.7; 315.6 to 348.8; 378.7 to 418.5; 306.3 to 338.5; 316.6 to 350.0 km/h). 0 rows with `holds` 0. The speed column
  is the base's, so the lap is still 72.346 s. B's three conditions hold. `ls4_profile_driven.csv` (a same-bytes copy) is
  deleted by A; the base `ls4_driven_profile.csv` (`4651dc50`) is kept.
- **The model's speed beside his, by tenths of his lap** (A's `vshim.js`; each of his 855 points takes the nearest CSV row's
  speed, p50 0.9 m away): **the model is above him in every tenth, by 132 to 344 km/h.** Furthest above him at single points:
  52.65 s (888.8 against 396.2), 33.81 s (635.3 against 208.4), 66.98 s (604.9 against 193.4). The model is under him on 4 of
  855 points (jump 2's landing, where his speed rose in the air).
  - **Worked by the librarian from A's table:** his speed is 0.53 to 0.68 of the model's in each tenth (mean 0.61; the lap
    ratio is 0.63). **So the gap is spread over the whole lap; it does not sit in a few places.**
  - A's own reading, inferred: "Its car takes more speed in every kind of road than he does, or he drives well under the limit
    everywhere. This check cannot tell which."
- **For the L-S4 run when its turn comes (a default, decided after L-S1's first run is read):** `ls4_driven_lips.csv`, a sweep
  around his pace as on L-S1.
- **Added 06:2x:** A's ring for "His windows at the five lips" was delivered at 06:26 with git-blob 74ee5818. The file on disk
  hashes to the same (tested in the command that wrote this line); it is the version collated just above.

## Collated 06:3x: the R0 car, the flight part with its controller off (C, `handback/p-l286-flight-part-C_2026-12-03.md`, git-blob d35704fa, 101 lines, room 05ec53184; read whole)

- **The R0 car:** `C:\consonance-scratch\c-l286\carout-r0\b_d691_t180_ai\`: B's put-back car with two files changed (the script,
  sha256 `2c406de5bca7389e`; a new module `t180_flight.lua`, `df36c16606843573`). checked by C: every other file equal.
- **The flight part** is one new part of 72 lines with its pure half in a module, B's own pattern. It acts only while channel 209
  is 4. With no test file it changes nothing in a flight.
- **What the R0 car carries, and no controller:** channel 210 (the car's reading of `WING_1`; −999 when there is none, and one log
  line at the start); two switches read from `t180_flight_test.txt` (a full clutch press in one flight; the gas at 0 with one
  burst in another). The file for the R0 run: `C:\consonance-scratch\c-l286\tests\t180_flight_test.r0.txt` (flight 2: a press
  from 0.05 s for 0.25 s; flight 3: a burst from 0.05 s for 0.15 s; flights 1 and 4 untouched).
- **The hook is provisional** (one line in the driver part, two in the update part) until B's. The R0 car is rebuilt on B's
  run-up car.
- **C's checks, red first:** the module 48 of 48 (15 of 66 against an empty stub); the part under LuaJIT 18 of 18 (8 of 18
  against an empty part); the assembled script parses and compiles. **Not checked, only AC can show:** that `WING_1` gives an AI
  car a reading, and that a written clutch reaches the car's turbine law.
- **Registered by C:** "If 210 reads −999 or the clutch column stays 1 in flight 2, the R0 car has failed and nothing after it is
  run."
- C asks E's recorder for channel 210, and channel 12 (the afterburner's throttle).

## Measured 06:3x by the librarian, before run 9: the recorder's rate in a flight, and where the model lands the car at the window's speed

One node pass over run 8's 33 record files (AC not running, tested in the command), and arithmetic on A's formula.

- **The recorder samples car 1 every 0.101 s** (p50 and p90; 1,535 samples). **A flight on the ladder's jump holds 3 samples**
  (12 samples in mode 4 over four crossings).
- **At the window's lip speeds and car 1's measured fall, the model's own arithmetic lands the car past the landing lip:**
  the 2 m drop takes 0.315 to 0.323 s at 4.1 to 3.9 g; at 786.9 km/h that is 13.3 to 15.1 m past the landing lip, at 808.3 km/h
  15.2 to 17.0 m. **The car passes the CSV's last air row at about 0.25 s and is still in the air for about 0.07 s more.**
  (786.9 km/h lands exactly on the lip only at a 6.3 g fall; that is what the bound means, A's read.)

## Ruled 06:3x: three things before the jump runs, from that measurement

1. **Run 9's line (c) is annotated before the run, and its wording is not changed.** (c) says the car comes down "within 15 m of
   the CSV's last air row". By the arithmetic above the model itself puts the landing 13 to 17 m past it. So (c) is scored as
   worded, **and beside it** the landing is scored against the predicted point for that crossing: lip speed × √(2 × 2 m ÷ (9.81 ×
   the crossing's own measured fall in g)) − 55.61 m, within 5 m. **If (c) fails as worded with the landing within 5 m of the
   predicted point, the 15 m was mine and mis-set, and nothing is read from it against the flight.** If the landing is more
   than 5 m from the predicted point, the flight is not the model's, as (b) and the run-8 line say.
2. **A flight is read from a trace at the physics rate, written by the flight part.** Three samples cannot show R0's press,
   R0b's "more than 2° in 0.3 s" or R1's 5°. **C adds to the part, in the R0 car and every car after it:** while a flight
   runs, a buffer of at least 100 rows a second (time from the flight's start, body pitch, pitch rate, the flight path's angle,
   height, the clutch and gas written, channels 8 and 12 where the script can read them), written to the AC log at the flight's
   end under one tag. E's scorer reads it from the log, as it reads the tow lines. Tier check it; C shows one flight's rows from
   its LuaJIT part test.
   - E says, with its next ring, whether the app can also sample car 1 faster while it has no ground without disturbing the
     scorers. Wanted, not a condition.
3. **B, in the run-up car's hand-back:** does channel 209 leave 4 at the CSV's last air row, or at contact? At the window's speed
   the car is in the air for about 0.07 s and 15 m past the last air row. If it leaves 4 at the row, the driver steers by the
   profile with no wheel on the ground for that stretch (in the air the steer is a roll control, C's read), and C's part stops
   acting there. **Wanted: a flight lasts from the lip until a wheel is within 0.45 m,** with the tow's 3 s as its cap. B says
   whether that is in the run-up car or follows it.
- **For C, flagged, C's to decide:** the R0 file's press ends at 0.30 s and contact is at 0.315 to 0.323 s. C's own design
  releases the press 0.15 s before contact.
- **E's recorder takes channels 210 and 12** beside 200 to 209, 8 and 9.

## Collated 06:4x: the run-up (B, `handback/p-l286-runup-B_2026-12-03.md`, git-blob 3f3ff7b7, 180 lines, room 6a396eb43; read whole)

- **Why the target stepped down before the lip (checked by B on run 8's record and the real reader):** the reader gave a flight's
  rows the target of the row they land on, and the landing's target was pulled down by the braking for the corner 290 m after
  it. The driver looks 0.2 s ahead (43 to 45 m at these speeds), so it read the flight's low target from about row 1757.
  B's reader on run 8's CSV gives the air rows 545.5, 571.4 and 598.0 km/h at 0.80, 0.90 and 1.00: channel 204's exact values.
  - **B's correction of the ruling's figure:** the lip row's own target at 0.80 was 786.9, not 646.6.
- **The change, three parts in two files:**
  1. **A take-off is held.** For each flight the take-off is the lip's profile speed (or its floor if higher, capped by its
     ceiling). The lip and every air row get it as their target **at any skill**; the run-up climbs to it at 8 m/s².
  2. **The look-ahead stops at a flight** (it never reads past the first air row).
  3. **The climb chain is capped where it passes a ceiling.** The old reader lifted a slow corner 2.3 km before the lip above
     speed × skill for nothing (418 rows at 0.80, already in run 8).
- **So run 9 is not run 8 with only the run-up changed** (B's words): at 0.80 and 0.90 the car takes that corner slower and
  starts the run-up faster. Where there is no flight nothing changes (A's four exports, the oval and 2b: identical targets).
- **B's named cost:** the car lands at about 808 km/h on a target of 545 to 598, so it brakes hard as it lands.
- **The car:** `carout-runup` = `carout-pub` with two files changed (script `f303bd342604fb86`, reader `a690f047319a4cca`; the
  librarian's own `sha256sum` of both: the same; 141 files). **It is built on `carout-pub`, not on the put-back car:** B's order
  was the earlier one, and the later ruling was still in B's queue. Run 9 then differs from run 8 by the run-up only.
- **Checks (B):** the test failed first on the old reader (12 checks) and passes on the new; seeded faults 21 caught of 21; the
  script parses, names 0 problems, `sweeptest.js` 52 of 52. Not checked: how it drives.
- **Registered by B before run 9, verbatim:**
  1. "On any crossing, channel 204 falls under 786.9 between row 1501 and the lip (row 1801). Or, in a flight sample (209 = 4),
     it is not 808.3 ± 0.5."
  2. "On any crossing, the brake command (202) passes 0.30 between row 1700 and the lip (run 8: 0.82 to 0.99)."
  3. "On any crossing, car 1 leaves the lip slower than 793 or faster than 823 km/h (808.3 ± 15). **The unwelcome outcome,
     named:** if the lip speed is under 786.9 while lines 1 and 2 hold, the target is right and the car could not reach it:
     thrust or drag, not the driver's target."
  4. "Between the landing and row 2200 (the slow corner after it), car 1 leaves the road, gets a stuck line or tows. That is the
     named cost of braking as it lands."
- **Published line 2, ruled by B:** it fires as worded (389 of 1,404), and its premise was wrong. **The `steer` column is the
  command smoothed with a time constant of about 0.14 s** (a first-order lag fits to 25 samples over 0.01, rms 0.0028).
  B corrects three of its earlier files for it. Reworded for run 9: "wrong if, in mode-1 samples, the steer column departs from
  a first-order lag of channel 203 (a fitted per run between 0.40 and 0.60 per 0.1 s) by more than 0.02 in over 5% of samples."

## Measured 06:4x by the librarian: B's new reader on a file B did not test, and how hard car 1 brakes

Both gated on AC not running, in the command. Rows are given from the lip; the lip's place stays local.

- **B's reader on L-S1's lip CSV** (`runup_targets.js`, new reader beside old, at 0.60, 0.65, 0.70 and 1.00):
  - **the lip and the air rows read 556.8 km/h at every skill.** The old reader gave 502.1 on the lip at 0.60 to 0.70, under the
    4.0 g window's bottom (513.7), and 333 to 389 through the flight. So the fix does on a real track's file what it was made
    for, and (j1) (527 to 583) is met by the target.
  - **the run-up dips under the take-off before it:** 518.2 at 200 m before the lip at 0.60; 537.9 at 100 m before at all three.
    The car slows under the take-off and must regain 19 to 39 km/h at the reader's 8 m/s².
  - **the landing is a step:** the first road row after the flight reads 333.0, 360.8 and 388.5 (0.60, 0.65, 0.70) against 556.8
    in the flight: 168 to 224 km/h to lose from the moment of touch-down.
- **Car 1's braking, from run 8's record:** with the wheels down and a brake command of 0.82 to 1.00 it slowed at **29 to 33 g**
  at 620 to 750 km/h, and at 9 to 12 g at 450 to 520 km/h. After each landing the command was 1.00 for about 0.3 s with no
  slowing at all while the car was off the ground again. **So a full brake at touch-down is already in run 8's four landings,
  and car 1 drove on from each.** (His own car lost 147 km/h in 0.9 s after his L-S4 landing: about 4.6 g. The builder's
  profile brakes at about 8 g.)

## Ruled 06:4x: run 9 goes now on `carout-runup`

- **E, now:** run 9 = run 8's set-up (the ladder's 55.6 m jump, sweep 0.80 / 0.10 / 1.00, LAPS 4) with `carout-runup`.
  **Scored:** the librarian's (a), (b), (c) with its 06:3x annotation; B's four lines above; B's reworded line 2; B's air lines;
  pitch, roll, channels 8 and 9.
- **Not scored on run 9:** "no `put back` line is logged on any crossing". This car has no put-back handling. The line moves to
  the first run of the car that has both.
- **B, next, as already ruled:** the car with both the run-up and the put-back handling (B's `carout-pbrunup` is in its folder),
  then the drift car. In that hand-back: when channel 209 leaves 4; `justJumped` or `resetCounter`; A's question on `air` rows;
  the hook for C. **And B's own call, from the L-S1 table above:** whether the dip before the lip and the step at the landing
  stay as they are. Run 9's (a) and B's line 4 read both first, on the ladder.
- **B's work is in a session temp folder** (2,281 MB under `AppData\Local\Temp\claude\…\scratchpad\l286`), which a reboot or a
  cleanup can clear. **The librarian copied its sources and tools** (`src*`, `tools`, `steer`, `fixtures`, `acd`; 180 files,
  3 MB) to `C:\consonance-scratch\b-l286-mirror\` at 06:40, with a README. The car folders are not copied; each is rebuilt
  from those sources. B moves its working folder to `C:\consonance-scratch\b-l286\` when its current item is filed.

## Looked up 06:4x, at his word on L-S4's grip (his words, 06:39, verbatim in `briefs/t180_export_ai_line.md`: the track "has very low grip friction values that slows you down, i think the model cheats that track")

Read by the librarian from the files on L (the game's folder, read only):

- **He is right about the file.** L-S4's own `data/surfaces.ini` gives its road (keys `ROAD` and `1ROAD?`) **FRICTION 0.75**. The
  game's default road (`system/data/surfaces.ini`, `ROAD`) is **1**.
- **L-S1's `surfaces.ini` has no road entry** (only `PIT` 1 and `RUNOFF` 0.92), so its road takes the default, 1. A track the
  builder exported (`t180b_test_track_100`) has only `PIT` 1 too, so its road is also 1.
- **Where the record disagrees in part:** his pace is 0.63 of the model's on L-S4 (friction 0.75) and 0.65 on L-S1 (friction 1).
  The low grip is real, and the same gap is there on a track with full grip. So it is not the whole reason.
- **inferred, from `src/validate/limits.js:8-45` only (the profile's own file not read by the librarian):** the builder's limits
  are loads on the car (the chassis at 40 g, a sustained 55 g, the jump's fall) and staying on the road. No line there stands
  for what the tyres hold sideways, and none reads a track's friction. If that holds in the profile too, **the model does not
  only cheat L-S4; it has no grip in it anywhere,** and that would be why it is a third quicker than him on both tracks.

## Ruled 06:4x: grip is read from three sides, one pane each (TIER: check it — scratch only; no track geometry in any repo)

- **A, the model's side:** what limits the profile's speed in a turn (each term, with its file and line); whether any term stands
  for tyre grip; whether anything reads a track's friction. Then, on L-S4's driven line, the sideways g the profile asks at each
  of his 855 points (speed² × the line's curvature in the road's plane), by tenth of the lap.
- **P, his side (it has the readers and both of his laps):** his own sideways g at each point of his L-S4 ghost lap (friction
  0.75) and of his L-S1 replay lap (friction 1): the most he holds at each speed band, with the road's bank named where the
  station carries it. **That envelope is his car's grip as he drives it, measured, on both frictions.**
- **C, the car's side, after its flight trace:** where the AI car's grip comes from. Does its script scale the wheel forces by
  the surface under each wheel (a friction or grip value of the surface), or is its grip the same on any track? And the same
  question for his installed car: do AC's own tyres carry it? By file and line, no code in the hand-back.
- **Why all three:** if the AI's car has the same grip on any surface and the profile has no grip in it, then on L-S4 the AI
  would hold speeds his car cannot, which is what he means by cheating. The fix is then a grip limit in the profile, taken from
  his own envelope and the track's friction, and the AI's car held to it (the plan's P9).
- **The librarian's line, registered before the three reads:** the sideways g the profile asks on L-S4 is above the most he
  holds at the same speed in at least 8 of the 10 tenths. **If it is not, grip is not what separates him from the model,** and
  the gap is in the straights (thrust and braking) instead.
- L-S1's first run is not held by this: its sweep already brackets his pace.

## Collated 06:4x: the run-up car on the put-back car (B, `handback/p-l286-runup-B_2026-12-03.md`, section "ADDED 12:4xZ", git-blob 69572c74, 234 lines; the section read whole; the ruling it answers reached B at 06:35)

- **The car:** `carout-pbrunup` = `carout-putback` with two files changed: the script `427439e7af12b827` (1,003 lines) and the
  reader `a690f047319a4cca`, byte for byte the run-up reader (the librarian's own `sha256sum` of both: the same; 141 files).
  `carout-runup` (on `carout-pub`) is superseded by B.
- **The put-back detector no longer acts on `car.justJumped`.** A put-back is a rise of `car.resetCounter` from one step to the
  next, or a move of more than 20 m in one physics step (a flight at 808 km/h moves 0.67 m a step). `justJumped` is only
  logged: `justJumped with no reset and no move (<m> m) near row <k>; not a put-back`.
  - inferred by B from the lib (`lib.lua:3421`: a car jump is "when a car teleports somewhere or its state gets reset"): it very
    likely means a teleport.
  - **B's named gap:** a teleport of under 20 m that does not raise the reset counter would go unseen. Whether AC's stuck-AI
    teleport raises `resetCounter` is not known.
- **Checks (B):** assembly, parse, names, `sweeptest.js` 52 of 52, `runprofile_takeoff.js` on run 8's CSV; seeded faults 4 caught
  of 4. Not checked: behaviour.
- **Registered by B, line 5, verbatim:** "On a crossing, a `justJumped with no reset …` line is logged. That would show
  `justJumped` fires on a flight, and **settles that dropping it was needed**. If none is logged on any of the crossings, it is
  no evidence either way about teleports: run 9 has no put-back."

## Amended 06:4x: run 9 is driven on `carout-pbrunup`, not `carout-runup`

- "Ruled 06:4x: run 9 goes now on `carout-runup`" was written two minutes before this section was delivered. **Run 9's car is
  `carout-pbrunup`.** Why: it is the car the ruling asked for and the one L-S1 needs; one run then answers the run-up and
  whether a flight reads as a put-back; and if the put-back code acts when it should not, its own log line says so.
- **Scored again on run 9:** "no `put back` line is logged on any crossing of the jump" (the librarian's), and B's line 5.
  Everything else in the ruling stands.
- **With run 9's (a) met on this car, the first L-S1 run's three conditions are all met**, and it is driven on the same car.

## Traced 06:5x by the librarian: the game crashed 69.8 s into run 9's first attempt (his words, 06:42, in the brief: "i swear i pressed like left on the d pad or something and it crashed", "could be a coincidence")

Read from E's run folder (`C:/consonance-scratch/e-l286/runs/run9-jump*`), AC not running. That attempt was on `carout-runup`
(the placed script hashes to `f303bd342604fb86`); the amendment to `carout-pbrunup` had not reached E.

- **What the crash is in (AC's own `log.txt`, kept by E in `run9-jump/after/changed/logs/`):** "CRASH in:" then
  `aispline.cpp (1090): AISpline::getPointWithOffset` ← `aispline.cpp (1138): AISpline::getCornerRadiusAt` ←
  `aidriver.cpp (2812): AIDriver::getDistanceToNextCorner` ← `aidriver.cpp (552): AIDriver::acquireControls` ←
  `car.cpp (1671): Car::pollControls` ← `car.cpp (414): Car::step`. **It is the game's own AI driver asking the AI line for a
  point.** acs.exe exited with code 1; CSP wrote `crash_20261203_124205.report` (kept in `run9-jump/after/added/logs/`).
- **The last lines of AC's log before it:** `goToSpawnPosition PIT`, `LAP VALID: 1 CUTS:0, COUNT: 1`, `goToSpawnPosition PIT`,
  `LAP VALID: 0 CUTS:0, COUNT: 1`, then the crash. **Two moves of a car to a pit box, the second directly before the crash.**
- **His pad (the report's `controls.ini`):** `[GLANCELEFT] XBOXBUTTON=DPAD_LEFT` (a look to the left), and
  **`[__CM_TO_PITS] XBOXBUTTON=DPAD_DOWN`**: the d-pad's DOWN sends his car to its pit box.
- **The record:**
  - his car sat behind the grid, crept about from 20 to 33 s, and at **44.09 s jumped in one step to prog 4,578** and stood
    still: a pit box. A's read (`handback/p-l286-pits-A_2026-12-03.md`): with no pit lane the export puts the boxes on the
    road's centre line, 8 m apart, behind the grid.
  - **at 50.95 s car 1, at 435 km/h on its line (`lat` 0.01), hit his car in that box.** It lost 210 km/h within one sample,
    was thrown 1.4 m up for 0.9 s, and touched his car again at 51.82 s. His car was thrown down the road at 213 km/h.
  - at 51.97 s car 1 was standing 63 m back, 8 m behind his box (the next box), and drove on by the profile for 8 s.
  - the record ends at 59.94 s with his car still where it came to rest. No sample shows a second jump of his car.
- **inferred, not shown:** the second `goToSpawnPosition PIT` is a second press, and the game fell over in the same frame, before
  the recorder sampled again. Each of the two is followed by a `LAP VALID` line, which reads as the player's lap.
- **Not known:** why a move to the pits makes the game's AI driver fail on the line. The dump is not read.
- **What run 9's first attempt did show, one crossing at 0.80** (E's output; E's to score): the lip at **800.6 km/h**. Run 8's
  were 583 to 595.

## Ruled 06:5x: run 9 again, on `carout-pbrunup`; and what the crash changes

- **E, now:** run 9 again as amended (`carout-pbrunup`, script `427439e7af12b827`). The first attempt's one crossing is scored
  as a partial and named as on `carout-runup`.
- **Told to him:** the d-pad's DOWN is "to pits" on his pad, and the pit box is on the driving line. His bindings are his.
- **Registered by the librarian:** if the game crashes again in `AISpline::getPointWithOffset` with no `goToSpawnPosition PIT`
  line after the start in AC's log, the move to the pits is not the trigger, and the dump is read next.
- **E, after run 9, a read (tier check it):** does the jump track's `ai` folder hold a pit-lane line, and what does AC's AI do
  for a car in a pit box when it has none? **The crash is not reproduced on purpose without his word.**
- **The test tracks get their pit boxes off the road:** A, after its grip read, re-exports the ladder tracks with a pit lane
  (A's read: "With a pit lane, the boxes move onto the lane, off the road"), or says what stops that. His choice among A's
  three options for the builder itself stays his.
- The put-back car's wait (up to 10 s while a car is within 15 m ahead) is the driver's own answer to a car in the next box;
  `carout-runup` did not have it.

## Collated 06:5x: the flight trace in the R0 car (C, `handback/p-l286-flight-trace-C_2026-12-03.md`, git-blob 409ecc85, 161 lines, room 37480c34e; read whole)

- **The flight part now traces every flight at the physics rate** (one row a step; `script.lua:183` gives 333 Hz) and writes it to
  the AC log at the trace's end, every line starting `T180FLT <flight n> `: a `head` line, one line a row, an `end` line with
  the row count, the reason and `contact_t`.
- **Columns:** `t_s,pitch_deg,q_dps,path_deg,h_m,hub_m,load_n,clutch,gas,ch8,ch12`. `hub_m` (the lowest wheel hub over a surface)
  and `load_n` (the four wheel loads summed) are C's additions.
- **The trace runs from the flight's first step to 0.25 s after the first contact,** so it covers the stretch past the CSV's
  last air row whether or not channel 209 leaves 4 there.
- **The R0 car** is now script `89205b192fe2b84d`, module `7c113c018408bee4` (still on the put-back car, with C's provisional hook).
- **The R0 press now runs from 0.00 s for 0.16 s** (C's decision on the flag): released 0.155 s before the earliest predicted
  contact, as C's controller would.
- **Checks (C), red first:** the module 67 of 67 (48 of 82 against the old one); the part under LuaJIT 44 of 44 (19 of 44
  against the old one); 8 hand mutants, 7 caught, the eighth equivalent. Not checked, only AC can show: the 333 Hz step,
  that `ac.log` takes about 170 lines in one step, that channels 8 and 12 read back.
- **Registered by C before the run, verbatim:**
  - "If flight 2's rows show the clutch at 0 and channel 8 no higher than flight 1's at the same t_s, a written clutch does not
    reach car 1's turbine, and R0 has failed."
  - "If channel 8 rises and q_dps in flight 2 is not lower than flights 1 and 4 at the same t_s, from 0.05 s to the contact, the
    press does not turn the nose down, and §2 of my design is rebuilt before anything else."
- **For E (C's ask):** the scorer reads the `T180FLT` lines and **refuses a trace whose `rows=` differs from the row lines
  counted in the log.**
- **C's open point the trace settles on its first run:** if the wheel loads sum to 0 on the ground too (the AI's tyres are
  forceless), the car's script halves the jet everywhere, not only in the air.

## Collated 06:5x: the drift car, and B's in-flight answers (B, `handback/p-l286-drift-B_2026-12-03.md`, git-blob 87980274, 101 lines, room 318329b32; read whole)

- **The drift car:** `carout-drift` = `carout-pbrunup` with one file changed (script `cdc994c19227ff5d`, 1,007 lines; the reader
  stays `a690f047319a4cca`). **The one change:** when the profile loads, the profile driver gives itself its own drift
  controller, kP 0.5, kI 0.5/s, kD 0.05. The head's (0.2 / 0 / 0.02) is untouched for the head's own driver.
- **Checks (B):** `driftgains.js` failed first on the run-up car and passes on this one; assembly, parse, names, `sweeptest.js`
  52 of 52; seeded faults 5 caught of 5. Not checked: how it drives.
- **B's four lines stand as registered** (`p-l286-attitude-B` §4), with the revert now to `carout-pbrunup`. B's own note: lines 1
  and 2 read the slide against the `steer` column, which is the command 0.14 s late; channel 203 is the better column.
- **A's question, answered from the driver's lines:** "in a flight" is an air row AND no wheel within 0.45 m
  (`20_driver.lua:268-270`). In a flight the pull to the line is skipped (steer 0, the gas held, brake 0), and the "no ground"
  check is skipped on any air row. **The "off the line" check (over 30 m for 2 s) is not skipped, and a tow can start in the
  air.** B's smallest guard, not built: hold that timer at 0 in a flight.
  - This also answers half of "Ruled 06:3x" item 3: **channel 209 leaves 4 at the CSV's last air row.**
- **C's finding confirmed by B:** the AI's copy (the car's GitHub head) halves the jet with no load on the wheels
  (`script.lua:215`, `:242`); his installed car's script is an older version with no such multiplier (`:187`). **Other
  differences in the same block:** on his, the clutch's turbine factor is `^0.1` and always on (the head: `^0.2` behind a setup
  item); his afterburner comes on fully past 0.9 (the head: the setup's level ÷ 10 past 0.95); the drift helper's angle is
  computed differently. B: "Whether the AI's copy should match his car is a ruling: it is the car's author's code".
- B's doubt on the gas column is closed (the column is the command).

## Ruled 06:5x: the order of E's runs after run 9, and the drift lines' column

- **After run 9, in this order:** (1) **the first L-S1 run** (his word at 05:57 is the reason this lap exists), on
  `carout-pbrunup` if run 9's (a) held on it; (2) the two drift runs on `carout-drift` (2b: 0.70 / 0.05 / 0.90, LAPS 6; the
  oval: 0.80 / 0.10 / 1.00, LAPS 4); (3) R0, R0b and R1 on C's R0 car once it is rebuilt on `carout-pbrunup` with B's hook.
- **B's drift lines 1 and 2 are scored on channel 203** (the command), with the `steer` column's figure shown beside it. Said
  before the run, at B's own note.
- **The "off the line" guard in a flight is not built now.** No flight on L today is 2 s long (his longest is about 0.9 s).
- **Two versions of the car are in play, and that is put to him:** the AI's copy is the car's newest public version; his
  installed car is older and differs in the turbine (above). R0 measures the AI's copy as it is.

## Ruled 06:5x: an AI line for L-S1 is prepared now, and placing it is put to him

- **Why now:** the crash at 06:42 was in `AISpline::getPointWithOffset`, called from the game's own AI driver, which runs for
  car 1 while B's script drives it. L-S1's `ai` folder is empty.
- **The librarian's line, registered before the first L-S1 run:** with no AI line, the game crashes in `AISpline` (or
  `AIDriver`) within 10 s of car 1 being placed. **If car 1 drives for 30 s with no line, this is wrong,** and (e1) and (e2)
  are read as written.
- **A, in scratch (tier check it):** L-S1's `fast_lane.ai` written by the builder's own AI-line writer from
  `ls1_profile_lip.csv`'s line, with the writer's version and the file's sha256. Nothing is placed by A.
- **Placing it in his track's `ai` folder for a run is his call** ("Ruled 06:1x: L-S1 is driven with NO AI line": "A file in his
  track's `ai` folder is the last resort and is put to him first"). E's harness would place it and remove it, and compare the
  folder before and after, as on every run tonight.

## Collated 06:5x: B's hook for C's part, when a flight ends, and B's call on L-S1's lip (B, `handback/p-l286-runup-B_2026-12-03.md`, sections "ADDED 12:4xZ (2)", "ADDED 12:5xZ (3)", "ADDED 12:5xZ (4)" and "Moved 12:5xZ"; git-blob 2530481a at room 0a65c179a, 444 lines; lines 236 to 444 read whole; the ring's digest 3f2e2d89 was an earlier state of the same file)

- **The hook:** C's provisional hook is adopted by B as the hook. `flightStep(dt, row, inFlight, gas, brake, steer)` returns gas,
  brake, steer and is the driver's last step; `flightApply(dt)` runs after the controls and may write the clutch and channels
  210 to 219. **Three rules by B:** the stuck checks and the tow are not the part's; channel 209 stays the driver's (the part's
  own state goes on 211); "through the settle" is the part's own phase, bounded by its 3 s cap.
  - **B read C's part whole, and its fit check ran after AC closed:** C's part fits the run-up car's and the drift car's sources
    with no edit (parse, names, `selfcalls.js`, `profcalls.js`, a new `modcalls.js`: 0 problems on both). Not checked:
    behaviour.
- **When channel 209 leaves 4:** at the CSV's last air row, or at contact if that comes first. **Measured by B on run 9's first
  attempt:** mode 4 ended at the landing row with no wheel loaded, **0.075 s before the first load** (the librarian's arithmetic
  said about 0.07 s). In that stretch the driver drives as on the ground: the gas falls with the landing's target (0.39 held in
  the flight, 0.16, then 0 with brake 0.88 at contact), and the pull to the line steers (a roll input in the air).
- **B's answer on the wanted extent: it follows, as its own car.** Designed, not built: a flight state that starts at the lip,
  holds while no wheel is within 0.45 m whatever the row, and ends at contact or 3 s, with one log line a flight; B would
  credit the no-ground timer with the flight's time. **Registered by B for its first run:** "1. Channel 209 leaves 4 while all
  four wheels' `lk` read 0 and the flight is under 3 s old. 2. Channel 209 stays at 4 in a sample where any `lk` is above 0.5,
  more than 0.05 s after that load first shows. 3. A flight's end line reports `cap` on the ladder's 30 m jump, where flights
  last under 1 s."
- **B's call on the librarian's L-S1 table: leave the dip and the step as they are for the first L-S1 run.**
  - The dip is the climb pass working. **Run 9's first attempt shows the car follows that climb** with a steady 7 to 8 km/h
    under the target (735.1 against 742.4; 798.6 against 806.2 at row 1784) on a gas command of 0.38 to 0.39. B expects about
    549 km/h at L-S1's lip at 0.60.
  - The step is the named cost; a softer landing belongs to the settle in C's part.
  - **Registered by B for the first L-S1 run:** "1. car 1 leaves L-S1's lip under 527 km/h at any skill from 0.60 to 0.70, or
    more than 15 km/h under channel 204 there; 2. from touch-down to 300 m after it, car 1 has any wheel outside for more than
    0.5 s, a stuck line or a tow. **If 2 fires** and the brake command was at 1 at touch-down, the step is the cause, and the
    fix is a release ramp after a flight: in C's settle first, or in the reader."
- **B's working folder is now `C:\consonance-scratch\b-l286\`** (2,774 files, 2,461 MB, the same before and after; the two cars'
  hash lists unchanged). B names one more temp folder, not its own: the four real exports its "identical where no flight"
  check reads. **The librarian copied those** (`out/` and the small tools, 28 MB) to
  `C:\consonance-scratch\a-l286-exports-mirror\` at 06:52.

## Ruled 06:5x: where the flight extent goes, and B's call accepted

- **B's call on L-S1's lip is accepted.** The first L-S1 run is driven with the dip and the step as they are, and B's two lines
  are scored beside (j1) to (j3).
- **The flight extent is built on `carout-pbrunup`, beside the drift car, as its own car,** with the no-ground timer credited as
  B prefers. Why beside: the drift change has a stop rule that reverts it, and the extent must not ride on a car that may be
  reverted. When both have passed, B joins them.
- **C rebuilds the R0 car on `carout-pbrunup` with B's hook now.** R0, R0b and R1 do not need the extent: the press ends at
  0.16 s and the burst at 0.20 s, before the last air row at about 0.25 s. **R2 (the controller) runs on the extent car.**
- **Added 06:5x:** B's ring for the fit check was delivered at 06:51 with git-blob aa0647fd, an earlier state of the file. The
  file on disk is still 2530481a (tested in the command that wrote this line), the later version, which holds that paragraph
  and was collated above. B's NEXT ("the librarian rules which car first carries C's part") is answered by "Ruled 06:5x": the
  R0 car on `carout-pbrunup`.

## Collated 06:5x: grip, from three sides (A `handback/p-l286-grip-A_2026-12-03.md`, git-blob e9776d79, 126 lines; P `handback/p-l286-grip-his-P_2026-12-03.md`, git-blob 2fdd634c, 103 lines; C `handback/p-l286-grip-source-C_2026-12-03.md`, git-blob b463aec6, 95 lines; each read whole, each tested unchanged in the command that wrote this)

**His word (06:39, in the brief): L-S4 has low friction and "the model cheats that track". The three reads agree with him, and go further.**

- **The model (A):** its grip is one fixed number, μ 2.2 (`src/export/speedprofile.js:56` at 5d10860), fitted on his own builder
  track. Nothing in the profile reads a track's friction. **It does not read the builder's own per-piece grip either**
  (`src/core/document.js:235` `gripOf`; `speedProfile` never reads `grip`; inferred from the read, not run): a builder track at
  grip 75 would get the same profile as at 100.
- **The AI car (C):** AC's tyres are switched off on all four wheels (`script_opponent.head.lua:321`); the script pushes each
  wheel sideways by its own slip, 300 N per m/s, times the vertical g held between 1 and 4. **No surface term and no ceiling:**
  it holds any sideways g by sliding more. The 0.75 changes nothing for it.
- **His car (C):** AC's own tyres carry it (`tire_lat_curve.lut`: 2.000 at 1,000 N, 1.379 at 15,000 N), times the surface's
  FRICTION (inferred: the key's purpose; AC's tyre code is not in these files), under a suction of <masked> N per m/s of speed.
- **What he holds (P):** on L-S1 (friction 1) 18 to 19 g sideways from 300 to 650 km/h, the most 19.07 g; on L-S4 (0.75) 13.9
  to 15.7 g from 250 to 450 km/h. **Where both laps have turns, L-S4's most is 0.73 to 0.82 of L-S1's; the friction ratio is
  0.75** (three bands, different corners: consistent, not shown). Above 450 km/h on L-S4 his figures are a lower bound.
- **What the model asks (A):** 2 to 4 times his sideways g at the median of every tenth of L-S4; its largest ask in a tenth is
  28.9 to 91.4 g, at 443 to 886 km/h. He never passed 532 km/h on that lap.
- **At L-S4's own friction the model is still far quicker (A; inferred that FRICTION scales grip in proportion):** μ 1.65 laps in
  83.7 s against his 114.7 s; it takes μ 1.1, half, to reach his time (116.9 s).
- **Where the model's 41.4 s comes from (A's split):** 2.2 s on steps at its sideways limit, 39.3 s on steps where it is
  accelerating or braking. The braking is grip too, where it is under the 79 m/s² cap.
- **C's pointer for a fix:** CSP gives a car script the grip of the surface under each wheel (`ac.StateWheel.surfaceGrip`,
  `tools/lib.lua:3824`).
- **Registered by C, verbatim:** "If car 1's sideways g at the same speed and the same line curvature differs between L-S4
  (0.75) and a friction-1 track by more than the scatter between two crossings of one track, something in the AI car reads
  the surface that this read did not find."

**The librarian's line (06:4x), scored: NOT DECIDED by its own rule.** 3 tenths above, 0 not above, 7 with no data: in those
seven the profile's hardest turn is at a speed he never drove, so "the most he holds at the same speed" does not exist. **The
rule was mine and it was badly formed.** It is not counted as a hold. A's split leans to its "if not" branch.

## Collated 06:5x: L-S1's line file, in scratch (A, `handback/p-l286-ls1-ailine-A_2026-12-03.md`, git-blob 3b8371d1, 53 lines, room c010e0ebe; read whole)

- `C:\consonance-scratch\a-ls1\fast_lane.ai`, sha256 `d63a6847c5418059`, 330,764 B, written by the builder's own
  `src/export/ailine.js` at 5d10860 from `ls1_profile_lip.csv`'s line; version 7, closed (0.99 m short of its start), read back
  by `readAiLine`. **Nothing was placed.**
- The sides are the walk's edges; the speed field is the writer's default 300 km/h (our driver reads the CSV, not that field).
- Not checked: AC's side rays against the track's own mesh.
- The pit-lane re-export of the ladder is ready and had not run (AC was up). AC closed at 06:52.

## Heard 06:52, and read against the record: the test jump is a level ledge (his words, in the brief: "it made the jump, but the jump it made was not like how real jumps on real tracks are")

- **Run 9b ran to its end** (E's `runs/run9b-jump.out`: `RUN9B_JUMP_PBRUNUP`, acs.exe exit 0 after 162.0 s, end "laps", 4 laps
  of 4, Documents and AC SAME). **E's hand-back is still to come and nothing is scored here.**
- **From E's score file, four crossings:** the lip at 801.0, 802.6, 806.9 and 806.9 km/h; in the air 0.253 and 0.244 s on the
  two read; no put-back line, no tow.
- **The ladder's jump is a 55.6 m gap, 2 m down, from a level lip** (A's correction, "Collated 06:1x"). The car drives off an
  edge at 800 km/h and is down again in a quarter of a second.
- **His own jump on L-S1 (P's read):** he leaves at 555 km/h climbing 7.1°, and is in the air 0.84 s.
- So the record agrees with him. The ledge tested the run-up. It is not a test of a flight.

## Ruled 06:5x: a test jump shaped like a real one; the in-air tests move to it; grip gets its first check

- **A, now (TIER: check it; a test track in scratch, the builder's own pieces):** ladder track 6, a jump shaped like his:
  - the road pitched up into the lip, so the car leaves climbing about 7°;
  - the landing placed and pitched so that, at the middle of the jump's window, the flight lasts 0.7 to 1.0 s and the path
    meets the landing road within 4°;
  - the window's middle between 500 and 600 km/h;
  - a pit lane, so the boxes are off the road; exported by the builder with its CSV and AI line, as tracks 1 to 5 were.
  - A says the window the builder's jump rule gives it, and the heights along the centre line (ramp, lip, landing), or what in
    the builder stops such a jump.
  - The pit-lane re-export of tracks 1 to 5 runs now that AC is closed.
- **R0, R0b and R1 run on track 6, not on the ledge.** On the ledge a flight is 0.25 s and the press acts for 0.16 s. **C sizes
  the test file's press and burst for the longer flight, and restates R1's 5° if the longer flight changes it, before the run.**
- **The ledge (track 5) stays the run-up's test.**
- **P, now (TIER: check it; scratch):** L-S4's profile with the sideways ask capped at what he held. The rule, fixed here before
  the run: the cap by speed band is his most on L-S4 in P's table (9.95 g under 200 km/h; 11.45; 15.73; 13.95; 13.90; 14.01 up
  to 450 km/h), and 15.73 g above 450 km/h, where his own figures are a lower bound. A's scripts in
  `C:\consonance-scratch\a-ls4\` are read, not changed.
  - **Registered by the librarian:** with that cap the model's L-S4 lap is between 103.3 and 126.2 s (within 10% of his 114.723).
    **If it is under 103.3 s, the turns are not the whole gap,** and thrust and braking carry the rest. **If it is over
    126.2 s, the cap is tighter than what he does,** and the profile's sideways g is not the same quantity as P's.
- **Not ordered now, named for P9:** a ceiling on the AI car's sideways force that reads the surface under the wheel (a car
  change, B's line, after the flight extent); the profile reading the builder's per-piece grip (a builder change on the AI
  branch).
- **E's order stands:** the first L-S1 run, the two drift runs, then the R runs once track 6 and C's car are both ready.

## Heard 06:53 to 06:55, and looked up: the test jump is to be L-S2's jump, on the layout he named (his three messages are in the brief)

- **His words carry four things:**
  1. he drove the ledge himself and **needed the jump jack to make it**, on a stabilizer of −5;
  2. **a lower stabilizer number gives more downforce, and "can mess up some jumps"** (this answers half of the question asked
     twice: which way the number goes);
  3. **the method: on a track with a prominent jump the stabilizer is found for that jump,** not for downforce round the lap;
  4. **the test jump is to replicate L-S2's jump,** on the second of its two layouts (the one he named; the key is local).
- **Looked up on L (file names and two small layout files only; nothing of his opened):**
  - L-S2 has two layouts, each its own road model; 9,271 m, 18 m wide, 48 pit boxes; road FRICTION 0.82; both `ai` folders
    empty.
  - **His own lap on that layout is on L:** a ghost (409,622 B), one `.lap` and one telemetry `.tc`. No replay. Two tunes,
    unopened.
  - **There is no walk of L-S2** in `Downloads/track_study/`. The walker is there (`read_track.cjs`, `kn5.cjs`,
    `jump_flight.cjs`).

## Amended 06:5x: track 6 is a replica of L-S2's jump, not a jump designed from L-S1's figures; who does what

This replaces the first two bullets of "Ruled 06:5x: a test jump shaped like a real one" (the librarian's, three minutes old, not
yet rung). The rest of that section stands, except that the capped-grip lap moves from P to A.

- **P, now (TIER: check it; reads in scratch `C:\consonance-scratch\p-ls2-jump\`; his files read from copies; nothing written
  into his folders or into `track_study`):**
  1. walk L-S2's layout he named with the study's walker (its road model as that layout's model list names it);
  2. read his ghost on that layout: every flight, and which one is the prominent jump (the longest in the air); for it, his
     lip speed, the climb at the lip, the time in the air, the fall in g, the landing speed, and body − path by time from the
     lip, as on L-S4's first jump;
  3. **the jump's side profile, to a LOCAL note only** (`JUMP.md` and a json there, never committed): heights along the centre
     line from 300 m before the lip to 300 m after the landing, the gap, the pitch of the ramp and of the landing road, the
     width and the bank.
  - The hand-back gives figures from the lip (speeds, times, angles), the local note's sha256, and how many flights the lap has.
- **A:** (1) the pit-lane re-export of tracks 1 to 5, running; (2) **the capped-grip lap of L-S4** as ruled above for P (A's own
  scripts; the cap, the rule and the librarian's registered line unchanged); (3) **when P's local note is in: track 6, a
  replica of that jump built from the builder's own pieces** (ramp, gap and landing from the note; a run-up long enough for his
  lip speed; a pit lane; exported with its CSV and AI line). A says how close the replica's centre-line heights are to the
  note's, what window the builder's jump rule gives it, and whether his own lip speed is inside that window.
  - **The replica is a scratch track. Its figures stay in scratch,** as L-S1's and L-S4's lips do.
- **C (TIER: check it, a read):** the jump jack, in the AI's copy and in his installed car: what it does, what triggers it, and
  whether the AI's script can trigger it. He needed it on the ledge; the AI has no hand on it today. And into the design, his
  word: a lower stabilizer number is more downforce, and the stabilizer is chosen for the track's prominent jump.
  - **R1 on track 6 becomes the search he describes:** the stabilizer value at which car 1 lands the replica inside his band.
    **C names its value from its own arithmetic before the first run on track 6.** His own L-S2 value is asked of him and is
    compared last.
- **E:** unchanged. The first L-S1 run goes when a slot is free.
- **Added 06:5x:** P's ring for its grip read was delivered at 06:58 with git-blob 2fdd634c, the version collated above (tested
  in the command that wrote this line). Its NEXT, the scoring of the librarian's line, is done in that section: not decided.

## Collated 07:0x: run 9, both attempts (E, `handback/p-l286-harness-E_2026-12-03.md`, sections "ADDED 12:4xZ (run 9)" and "ADDED 12:5xZ (run 9 again)", lines 1691 to 1875; git-blob 53727a7e at room 100483bea, tested in the command that wrote this; both read whole. The ring delivered at 06:59 carried 9c09f78d, an earlier state, for the first section only)

- **Run 9b, on `carout-pbrunup` (script `427439e7af12b827`), 4 laps of 4, clean exit, restore SAME and SAME:**

| lap | skill | lip km/h | in the air, s | fall g (whole-flight fit) | predicted / measured past the landing lip, m | pitch at the lip / at landing, ° |
|---|---|---|---|---|---|---|
| 1 | 0.80 | 801.0 | 0.248 | 5.19 | +2.75 / +2.43 | −0.71 / +1.94 |
| 2 | 0.90 | 802.6 | 0.240 | 5.61 | +0.94 / +0.77 | −1.87 / +2.75 |
| 3 | 1.00 | 806.9 | 0.248 | 5.21 | +2.70 / +2.37 | +0.40 / +0.82 |
| 4 | 1.00 | 806.9 | 0.239 | 5.12 | +1.00 / +1.82 | −1.59 / +3.56 |

- **After each landing the car leaves the ground again,** once for about 20 to 27 rows and once more briefly (E's "second
  flight" column).
- **In the flights the jet is all but off:** channel 8 (the turbine's throttle) reads 0.004 to 0.067, channel 9 (thrust) 0.
- **The first attempt's one crossing (on `carout-runup`):** 800.6 km/h, 4.67 g by the whole-flight fit, +3.19 / +2.59 m.
- **E's correction of its own first account:** his car was not creeping; it was moved to a pit box. Taken from the librarian's
  trace.
- **His car in run 9b (E):** it drove 18 km and was moved to the pits 4 times (one-step moves at 25.0, 91.3, 118.4 and
  148.4 s). AC's log has one `goToSpawnPosition PIT` line for each. No touch between the cars, **and no crash.**

**Scored (E's scoring, read against its table):**
- **The librarian's (a): HOLDS on all four** (801.0 to 806.9 against 786.9). **(c): HOLDS on all four** (+2 or +3 m past the last
  air row, |lat| at most 0.006, drove on). **The 06:3x annotation:** every landing within 0.82 m of its predicted point.
- **(b): the measure is the whole-flight fit, ruled here at E's ask.** The from-rest figure assumes no downward speed at the lip,
  and the road already falls from row 1801. **By the fit (b) HOLDS on all four** (5.12 to 5.61 g against 3.2 to 6.3). By the
  from-rest figure crossings 2 and 4 read 6.34 and 6.39.
  - **The librarian's 06:3x arithmetic used 3.9 to 4.1 g. The car fell at 5.1 to 5.6 g.** The landing points were predicted
    from each crossing's own measured fall, which is why they agree.
- **"No put back line is logged on any crossing": HOLDS** (none at all).
- **B's run-up lines:** 1 fires on crossing 1 only, on a target that rises from 771.1 to 808.3 with the brake at 0 (B's to rule:
  the line was written against a drop); 2, 3 and 4 hold. **B's line 5:** no line logged; no evidence either way, as B said.
  **B's reworded line 2:** holds (a = 0.52, 1.0% over 0.02).
- **B's air lines:** 1 fires on all four (the fall is 5 g, not 1 g); **2 fires on crossings 2, 3 and 4** (the brake column
  above 0 in the flight, at most 0.04); 3 holds.
- **Not testable:** B's put-back lines a to d (AC did not put car 1 back).

## Corrected 07:0x: the librarian's reading of the crash (what I told him at 06:5x was partly wrong)

- **I wrote, as inferred: "the second `goToSpawnPosition PIT` is a second press", with the game falling over in the same frame.**
- **Run 9b reads against that:** each of his four moves to the pits has one PIT line, and the game did not crash. In the first
  attempt the record has exactly two one-step moves: his car at 44.09 s and **car 1 at 51.97 s, into the next pit box, after
  the hit.** Two lines, two moves. **The second line is more likely car 1's** (E's reading), and the crash came some seconds
  after it, while car 1 drove on from the box.
- **So his button alone does not crash the game** (4 of 4 without one). What the first attempt has and run 9b has not: an AI
  car put in a pit box by the game, on a track with no pit lane.
- inferred, not shown: the game's AI driver, for a car it has put in a pit box, asks for a line the track does not have.
- **The registered line (06:5x) is not fired** (no second crash).
- **Told to him, and my ask to keep off the d-pad's DOWN is withdrawn.**

## Ruled 07:0x: after run 9

- **The first L-S1 run goes on `carout-pbrunup`;** its three conditions are met (E's own count, checked against the table).
  **No separate probe:** the run's first 30 s are the probe, and the librarian's 06:5x line (a crash within 10 s with no AI
  line) is read there.
- **B:** rule run-up line 1's wording; read air line 2 (a brake command of up to 0.04 in three of four flights).
- **C:** in every flight of run 9b the turbine's throttle is 0.004 to 0.067 and its thrust 0, and the nose comes up 0.4° to
  5.2° between the lip and the landing with nothing pressed. Read against the design's §2 before R0.
- **E, with the read ruled at 06:5x** (what AC's AI does for a car in a pit box on a track with no pit-lane line): the two
  runs above are the evidence to start from. A's re-exported tracks have a pit lane; the drift runs use those.
- **Added 07:0x:** C's ring for its grip read was delivered at 07:01 with git-blob b463aec6, the version collated in
  "Collated 06:5x: grip, from three sides" (tested in the command that wrote this line). Its NEXT (a grip limit in the AI
  car, the profile, or both) is answered there: both are named for P9 and neither is ordered until A's capped-grip lap is in.

## Collated 07:0x: the flight-extent car (B), and the R0 car rebuilt on the run-up car (C); both read ahead of their rings

- **B's ring for "ADDED 12:5xZ (3)"** was delivered at 07:01 with git-blob 9c4a6d83, an earlier state; the file on disk is still
  2530481a, collated at 06:5x. Its NEXT (where the extent car goes) was ruled then, and B has built it.
- **The extent car (B, `handback/p-l286-extent-B_2026-12-03.md`, git-blob baa347ee, 90 lines, room ae6c8def5; read whole):**
  `carout-fx` = `carout-pbrunup` with one file changed (script `0d812a902792d785`, 1,029 lines; the reader unchanged). It is
  beside the drift car, not on it.
  - **A flight now starts at the lip row, holds while no wheel is within 0.45 m whatever the row, and ends at contact or at
    3 s,** with one log line a flight: `flight from row <a> ended at row <b> after <t> s, contact|cap`. A capped flight leaves
    its time with the no-ground check, so a car with no road under it is towed 3 s after the lip, not 6.
  - **For C's part:** the `inFlight` it is handed now means this extent, with no change to the hook.
  - **Checks (B):** new `fxtest.js`, 9 checks, 7 of 9 failed on the run-up car first; seeded faults 7 caught of 7 (two
    survived a first pass, and B added the two cases that catch them); the script checks and `sweeptest.js` 52 of 52. **Not
    checked: behaviour in the game.**
  - **Registered by B, line 1 corrected before any run:** "channel 209 leaves 4 more than **0.10 s** before the first sample
    with any `lk` above 0, while the flight is under 3 s old." (The first wording would have fired on correct behaviour: the
    ray finds the road at 0.45 m, and the load shows under 0.4 m.) "2. Channel 209 stays at 4 in a sample where any `lk` is
    above 0.5, more than 0.05 s after that load first shows. 3. A flight's end line reports `cap` on the ladder's 30 m jump,
    where flights last under 1 s."
- **The R0 car on the run-up car (C, `handback/p-l286-r0-on-pbrunup-C_2026-12-03.md`, git-blob 55da8ddb, 73 lines, room
  4bc3d0ffa; read whole):** `carout-r0` = `carout-pbrunup` with the script (`ca7cdffb52052276`) changed and the module
  (`7c113c018408bee4`) added. **The script is byte-equal to B's fit-check build,** so B's read is of these bytes. The module
  67 of 67, the part 44 of 44, LuaJIT compiles all three. The older R0 car is moved aside
  (`carout-r0-putback-superseded`). The part writes only the clutch and channel 210.

## Ruled 07:0x: the extent is tested alone on the ledge, and the in-air test car is then built on it

- **E, after the first L-S1 run:** `carout-fx` on the ledge (track 5 as re-exported with a pit lane), sweep 0.80 / 0.10 / 1.00,
  LAPS 4. Scored: B's three lines; the librarian's (a) and (c) as on run 9b, to show nothing else moved; and E's "second
  flight" column beside run 9b's (does holding the flight to contact change the hop after the landing).
- **C, if B's three lines hold there:** the R0 car is rebuilt on `carout-fx` (the same two wiring lines; B says the hook does
  not change). **Why:** R0, R0b and R1 now run on track 6, the replica, where a flight is most of a second and the CSV's air
  rows are only the chord. The 06:5x reason for leaving the extent out (the press ends before the last air row) was about
  the ledge.
- **If a line of B's fires, the R runs stay on today's R0 car** and B reads the extent first.
- **Then, as ruled:** the two drift runs, and the R runs once track 6 exists.
- **Added 07:0x:** B's ring for "ADDED 12:5xZ (4)" and "Moved 12:5xZ" was delivered at 07:01 with git-blob 2530481a, the version
  collated at 06:5x (tested in the command that wrote this line). Its NEXT (which car the first L-S1 run drives) is answered:
  `carout-pbrunup`, ruled at 06:5x and again at 07:0x.
- **Added 07:0x:** A's ring for L-S1's line file was delivered at 07:02 with git-blob 3b8371d1, the version collated at 06:5x
  (tested in the command that wrote this line). Its NEXT (put the placing to him) was done at 06:50 and again at 06:5x; he
  has not answered, and the first L-S1 run goes with no line, as ruled.

## Collated 07:0x: L-S2's jump and his flight over it (P, `handback/p-l286-ls2-jump-P_2026-12-03.md`, git-blob dbb9bc95, 76 lines; read whole, ahead of its ring)

- **His lap on the layout he named has ONE flight** (his body's distance to the layout's own road mesh: 11 of 711 ghost samples
  are more than 0.8 m off it; P's first list by the walk-station test gave 39 and was replaced). His lap: 1:31.714.
- **The jump, from the lip:**

| | his flight on L-S2 | the ledge, run 9b |
|---|---|---|
| speed at the lip | **452 km/h** | 801 to 807 km/h |
| the climb at the lip | path +9.1°, body +7.0°, ramp +7.5° | level |
| in the air | **about 1.5 s** | 0.24 to 0.25 s |
| the fall | 3.51 g | 5.1 to 5.6 g |
| landing | 458 km/h; path −12.0°, body −16.8°, onto a road at −10.4° to −9.8° | 2 m down, level |

- **Body − path:** about level off the lip; nose down to −4.9° by 0.72 s; held at −4.0° to −4.9° to the landing. The body turns
  from +7.0° to −14.9° in 1.28 s.
- **The walk:** 2,229 stations, 9,075 m, closed, one JUMP record; the landing station is right (his first sample back on the
  road is 12.6 m past it).
- **The side profile is in the LOCAL note only:** `C:\consonance-scratch\p-ls2-jump\JUMP.md`, sha256 `4e231423a79df7b8`, and
  `jump.json`, sha256 `58c25c5b03d17644`.
- **Not known:** his pedals and the jack on L-S2 (his telemetry file there is empty past its header); his stabilizer there.

**Set beside C's design by the librarian (arithmetic on P's figures, checked here):**
- **C's touch-down band, taken from L-S4's first jump ("the nose 7° ± 4° steeper than the landing road"), holds on L-S2:**
  −16.8° on a road at −10.4° to −9.8° is 6.4° to 7.0° steeper.
- **C's in-flight target ("about 10° under the flight path") does not carry over:** on L-S2 he holds 4° to 5° under.
- So the quantity that is the same on both tracks is the nose against the LANDING ROAD, not the nose against the path. Two
  jumps; consistent, not shown.

## Collated 07:0x: L-S4's lap with the turns capped at what he held (A, `handback/p-l286-capped-A_2026-12-03.md`, git-blob 1c91ecfc, 69 lines; read whole, ahead of its ring)

- **With the cap the model laps L-S4 in 89.620 s** (89.4 to 93.0 s across the smoothings; 89.369 s with the cap on turns only),
  against his 114.723 s and the uncapped 72.3 s.
- **The librarian's registered line (06:5x): the lap is NOT between 103.3 and 126.2 s. The claim failed, on its first branch:
  "the turns are not the whole gap, and thrust and braking carry the rest."** The cap gives back 17.3 s of the 42.4 s.
- **The capped model still reaches 732.9 km/h; his top on that lap is 532.** It is above him in every tenth, by 47 to 172 km/h.
- **What the cap breaks:** 42 stretches (5.3% of the metres) where the car cannot reach the speed the model says it needs to
  stay pressed on an inverted or steep part. He drives them. The capped CSVs are for scoring, not for driving.

## Collated 07:0x: the ladder re-exported with a pit lane (A, `handback/p-l286-pitlane-A_2026-12-03.md`, git-blob 3269317b, 66 lines; read whole, ahead of its ring)

- **All nine ladder tracks are in `C:\consonance-scratch\a-ladder\out-pitlane\<track>\`,** each with the builder's own pit lane.
  36 of 36 pit boxes stand on the lane's mesh and 36 of 36 grid slots on the road (a ray from every marker, read back from
  each kn5). **Each CSV and AI line is byte-identical to the earlier set's.**
- **Two findings in the builder, for him, not changed (the export's own refusals):**
  1. a pit lane placed by the panel's own checkbox is refused red when its join falls between two of the road's samples
     ("downforce-ray-gap"); A moved each join onto a segment boundary;
  2. on the two loop tracks' longest straight the lane refuses on either side, one of them with "That is a fault in the
     builder, not in your track". Not traced; the second-longest straight exports clean.

## Ruled 07:0x: track 6 is built now; thrust and braking are read next; the design takes L-S2's flight

- **A, now:** track 6 from P's local note, as ruled at 06:5x.
- **P, now (TIER: check it; scratch):** his forward and braking g by speed band on both laps, the way his sideways g was read
  (the most and the 95th percentile in each band, with the road's pitch share shown apart).
- **A, after track 6:** L-S4's lap with three caps: the turn cap as run, his most braking g and his most forward g by band from
  P's table.
  - **Registered by the librarian before either is run:** with the three caps the model's L-S4 lap is between 103.3 and
    126.2 s. **If it is under 103.3 s, the car's limits are not what holds him back:** he drives inside his own envelope for
    most of the lap, and the share he uses is the number the AI's skill should stand for. **If it is over 126.2 s,** P's
    figures are not the profile's quantities.
  - **My first line of this kind failed an hour ago.** This one is registered knowing that.
- **C:** P's L-S2 flight goes into the design: the touch-down band holds on a second track (above); the in-flight target is
  restated against the landing road, or C says why not; for track 6, **C registers before the first run there** what car 1's
  body − path and touch-down attitude must be against his L-S2 samples, as R4 does for L-S4. C's stabilizer arithmetic for
  track 6 has its inputs: 452 km/h, 7.5° of ramp, about 1.5 s, 3.51 g.
- **E:** the extent run and the drift runs use the tracks in `out-pitlane`.
- **Added 07:0x:** C's ring for the R0 car on `carout-pbrunup` was delivered at 07:04 with git-blob 55da8ddb, the version
  collated at 07:0x (tested in the command that wrote this line). Its NEXT is answered by "Ruled 07:0x: the extent is tested
  alone on the ledge": the R runs are on track 6, on the R0 car rebuilt on `carout-fx` if B's lines hold.

## Heard 07:04 to 07:05, and a first look at the record: the first L-S1 run (his three messages are in the brief)

- **His report, from watching car 1 from behind on L-S1:** (1) on a straight it sometimes "wiggles back and forth when it should
  just be going straight"; (2) "its like the suspension is going through bumps when it shouldnt"; (3) he ended the session to
  say so, "bc its a big problem"; (4) "besides that the car takes the track really good at a decent pace."
- **The run (E's `runs/ls1-first.out`; E's hand-back is to come and scores it):** `carout-pbrunup` on L-S1 with no AI line, CSV
  `53956143c5d5a2b6`; acs.exe ran 163.8 s and exited with code 0 (he ended it).
- **The librarian's own pass on `runs/ls1-first-rec` (31 files; one node pass; not E's scoring):**
  - car 1 is sampled from 0.10 to 149.99 s, every 0.102 s; channel 209 reads 1 in 1,362 of 1,469 samples; top speed 582 km/h.
  - **The 06:5x line of mine ("with no AI line, the game crashes in `AISpline` or `AIDriver` within 10 s of car 1 being
    placed") is WRONG:** car 1 drove 150 s with no line and the game did not crash. **The question to him about placing a line
    file is withdrawn.** A's `fast_lane.ai` stays in scratch, unused.
  - **The wiggle is in the record, in the one stretch my filter kept** (2 s from 59.4 s, 341 km/h, the direction of travel
    steady within 1.5°): the nose swings 6.7° peak to peak against the direction of travel, reversing 4 times in 2 s (about
    1 Hz), while the steer command (203) moves 0.036 peak to peak. My filter kept only that one stretch, so this is one sample.
  - **The bumps:** 13 of car 1's 24 take-off and landing pairs lasted under 0.15 s (0.05 to 0.07 s where read): all four wheels
    unloaded and loaded again. 9 lasted over 0.5 s.
  - **What the record cannot show:** it samples every 0.1 s on the ground, so nothing faster than 5 Hz. C's read puts the
    hover spring near 4.9 Hz with almost no damping (inferred, `p-l286-flight-control-design-C` §3).
- **An unweighed lean, mine, to be checked and not acted on:** a steer command of 0.036 is small for a 6.7° swing, and this car
  is already known to be loose in yaw (B's attitude read: 31° of slide above the steer in the ends). The wiggle may be the
  car's own motion more than the driver's steering. The bounce may be the hover spring ringing on the mesh's seams; his own
  car has AC's tyres and suspension, and the AI's tyres are off.

## Ruled 07:0x: the wiggle and the bounce come first

- **E, first, from records already on disk (TIER: check it; no run needed):**
  1. score the first L-S1 run as ruled ((e1), (e2), the 0.60 line, (j1) to (j3), B's two), as far as 150 s allows;
  2. **his two observations, measured on L-S1 and beside it on the oval (run 7) and 2b (run 6):** on stretches where the CSV
     line's own heading is steady, the nose's swing against the direction of travel (size and rate), the direction of
     travel's own swing, the steer command's swing and rate, and the `ground`, pitch and roll swings with any slope taken
     out; and the brief unloads a kilometre. **The point of the two ladder tracks:** are both things there on our own meshes
     and lines too, or only on L-S1?
  3. for the next run: every-frame samples for car 1 on the ground as well as in the air, so a rate above 5 Hz can be read.
- **B, with E's read (TIER: check it; a read, then one test each):** what swings the nose on a straight (the pull to the line,
  its lag, the drift controller, or the car's wheel forces with nothing damping yaw), and what bounces the body (the hover
  spring, C's §3). **B names one run that separates the driver from the car for each** (for the wiggle, for example, a test
  switch that holds the steer at 0 over a straight on the oval: if the nose still swings, it is the car), registers its
  line before that run, names the smallest change, and says what `carout-drift` already changes about it.
- **E's runs, in this order after its read:** the extent car on the ledge (short, and independent of this); **the drift car
  on the oval, read first for the wiggle on its straights**; 2b. The second L-S1 run waits for B's change.
- **Asked of him:** on the oval run, a look from behind as on L-S1. His eye found this; the recorder at 0.1 s did not flag it.
- **Added 07:0x:** E's ring for run 9 again was delivered at 07:08 with git-blob 53727a7e, the version collated in "Collated
  07:0x: run 9, both attempts". (b)'s measure was ruled there (the whole-flight fit).

## Collated 07:1x: four hand-backs read whole ahead of their rings (each tested unchanged in the command that wrote this)

**Track 6, the replica of L-S2's jump (A, `handback/p-l286-track6-A_2026-12-03.md`, git-blob 57e31bbc, 62 lines):**
- Built from the builder's own pieces and exported: `C:\consonance-scratch\a-ladder\out-six\ladder_6_replica\` (CSV sha256
  `66fd0bf46a7ba7b2`, AI line `64bb7e0c113aed63`, a pit lane with all 4 boxes on it). Its geometry is in A's LOCAL note only.
- **How close:** the lip's pitch and the landing road's pitch equal P's note (7.46° and −10.35°), the gap and the drop to
  0.01 m; the landing road within 0.39 m over its first 140 m; the ramp within 0.16 m over its last 40 m (1.87 m off at its
  start, 100 m and more before the lip).
- **The builder's jump rule gives this jump NO window** ("no take-off speed lands on the landing road"), and the CSV carries
  813.4 km/h at the lip. **His own 452 km/h is outside every window a single fall would give** (at his 3.51 g: 533.8 to 650.3).
- **A's reading, checked against P's table:** he left on a path of 9.09°, steeper than the 7.46° ramp, and rose about 8.9 m; a
  point falling at 3.51 g off that lip rises 3.86 m (5.71 m off 9.09°); his speed clears the gap only if the fall is at most
  2.52 g (3.02 g off 9.09°). **"The point model is what's wrong for it."**
- **Set beside it by the librarian (arithmetic on A's and P's figures, done here):** a path 1.63° steeper than the ramp at
  452 km/h is about 3.6 m/s of climb the ramp did not give; and a rise of 8.9 m from 19.8 m/s of climb is a fall of about
  2.25 g on the way up, against 3.51 g over the whole flight. **His word at 06:53: he needed the jump jack on the ledge.**
  inferred, not shown: the jack is the 3.6 m/s, and the fall is not one number through a flight.

**The first L-S1 run (E, `handback/p-l286-harness-E_2026-12-03.md`, section "ADDED 13:1xZ", lines 1877 to 1948, git-blob 6e47b01c):**
- **AC placed the AI car with no line and did not crash. Car 1 drove 138.8 s and 16.0 km,** within about 2 m of the CSV's line
  (the furthest 3.94 m; 10 of 1,469 samples over 3 m; no wheel outside), through all three upside-down stretches, holding its
  target speed within 10 to 20 km/h. **It did not reach the jump** (row 17940; the record ends at row 15846).
- AC's log there: "NO PIT LANE FOUND", "TRACK LENGTH: 0.000000"; car 1 started 2.86 m off the line (inferred: in a pit box).
- **Scored by E:** the librarian's 06:5x line WRONG (as in the librarian's own pass). (j1), (j2), B's two lip lines: NOT TESTED.
  The 0.60 lap line: not decided (no lap completed). (e2): not settled.
- **(j3) FIRES as E measured it, by wheel load:** on all three inverted stretches no sample has a loaded wheel, **yet the car
  held the line within 1.39 m and channel 209 stayed at 1.** The wheels of a hover car read no load upside down.

**His forward and braking g (P, `handback/p-l286-fwd-brake-P_2026-12-03.md`, git-blob 7a531562, 84 lines):**
- **Forward:** L-S1 3.1 g at 300 to 350 km/h, falling to 1.5 g at 750 to 800; L-S4 4.3 to 4.4 g at 150 to 300, 1.5 g at 500 to
  550. Each band's 95th percentile is within 0.1 to 0.3 g of its most: he is on full thrust.
- **Braking:** L-S1 −4.9 to −8.3 g where the brake is pressed; L-S4 −3.8 to −5.7 g in every band but one (−10.7 g, one
  stretch). The seam of the L-S4 lap and its landing points are left out (P's own correction).
- **Beside it, from this packet:** the model brakes at up to 79 m/s² (8.05 g); car 1 braked at 29 to 33 g on run 8.

**B's two lines after run 9b (B, `handback/p-l286-run9b-B_2026-12-03.md`, git-blob 7fa5c8a8, 71 lines):** both fired as worded and
B rules both wordings wrong, its own; **neither is re-scored on run 9b.** Reworded for the next jump run, verbatim:
- run-up line 1: "a. channel 204 is under 786.9 **within 100 m of the lip** (rows 1701 to 1801). b. 204 **falls by more than
  25 km/h from one sample to the next** anywhere from row 1501 to the lip. c. in a flight sample (209 = 4), 204 is not
  808.3 ± 0.5 (unchanged)."
- air line 2: "it is wrong if channel **202** (the command) is above 0 in any flight sample (209 = 4). The column is not the
  measure."

## Ruled 07:1x

- **Track 6's lip carries his window, as L-S4's lips do:** A re-writes the CSV with 429.4 to 474.6 km/h (452 ± 5%) at the lip.
  The model's 813.4 km/h is not driven there.
- **C, before the first run on track 6 (TIER: check it):**
  1. is the 3.6 m/s the jack (C has read the jack: its force and how long it acts);
  2. the fall through a flight from the car's own parts (the wing at a stabilizer setting, the speed, the body's angle), set
     against his 2.25 g up and 3.51 g overall;
  3. **registered by C before the run:** where car 1 comes down on track 6 at his lip speed, with the AI's car as it is today
     (no jack, its own stabilizer, the jet halved in the air): short of the landing road, on it, or past it.
- **(j3)'s measure, restated by the librarian AFTER seeing the run, and marked as that:** "ground under it" is read from the
  driver's own rays (channel 209 never 4 outside the jump) and the distance from the line (under 3 m), not from wheel load.
  **The first run is recorded as: fires as measured by load; holds by 209 and the line.** It is not counted as a clean hold.
- **A, now (P's table is in):** the three-cap lap of L-S4. **The registered measure is his MOST by band, as registered,** the one
  −10.7 g stretch included; the 95th percentiles are run beside it and shown, not scored.
- **The second L-S1 run:** it waits for E's read of the wiggle. **If that read finds the wiggle on L-S1 and not on our own
  tracks, the next run is L-S1 again on the same car,** with every-frame samples on the ground, left open to the jump.
- **B's rewordings are accepted for the next jump run.**
- **Named for P9, not ordered:** the AI car's brake has no ceiling either (29 to 33 g against his 4 to 8).
- **For him:** the builder's jump rule would call L-S2's jump undrivable. That is a finding about the rule in the released
  builder, beside his open call on it.
- **Added 07:1x:** B's ring for the extent car was delivered at 07:10 with git-blob baa347ee, the version collated at 07:0x
  (tested in the command that wrote this line). Its NEXT is answered there: B's corrected line 1 stands as registered, and
  the first run of `carout-fx` is the ledge with a pit lane. E's status line says that run is already in AC.
- **Added 07:1x:** A's ring for the pit-lane ladder was delivered at 07:11 with git-blob 3269317b, the version collated at 07:0x
  (tested in the command that wrote this line). E has the folder (ruled 07:0x).
  - **The ring's map-gate note ("40 source file(s) created or deleted") is not A's doing,** checked: the builder checkout it
    names is on its local `main` at 3b33b38 (dated 11-10), an ancestor of the AI branch's 5d10860 that A named as its base; the
    gate compared the two. That checkout has 0 uncommitted files.
- **Added 07:1x:** A's ring for the capped-grip lap was delivered at 07:12 with git-blob 1c91ecfc, the version collated and
  scored at 07:0x (tested in the command that wrote this line). A's correction of its pit-lane ring (the room commit is
  568737ef2; the hash first given does not exist) is checked. **Seen on disk and NOT collated: C's
  `p-l286-jack-track6-C_2026-12-03.md` is unfinished** (uncommitted at 07:12; its §0.5, the value named before the run, is
  not filled). It is collated when C rings.
- **Added 07:1x:** P's ring for L-S2's jump was delivered at 07:12 with git-blob dbb9bc95, the version collated at 07:0x (tested
  in the command that wrote this line). Its NEXT is done: A built track 6 from the note. **Seen on disk and NOT collated: B's
  `p-l286-wiggle-B_2026-12-03.md`** (127 lines, uncommitted at 07:13). It is collated and ruled when B rings.

## Collated 07:2x: the wiggle and the bounce (B and E), the extent run, three caps, track 6's window, C's value

Each file below was tested unchanged in the command that wrote this section. Where a file grew after it was first read, the
earlier part was tested equal to the version read (its first lines hash to the earlier git-blob) and the new part was read.

**The wiggle. Both reads agree on what it is, and it is on our own tracks.**
- **E** (`handback/p-l286-harness-E_2026-12-03.md`, "ADDED 13:2xZ (2)", git-blob c264c92c, lines 1996 to 2076; tool `wiggle.js`
  `fc1d14a217522d2f`): on straights, in 2 s windows, the nose against the direction of travel swings, peak to peak:
  - L-S1 (194 to 549 km/h): 6.1 to 31.2° in its four windows, with the steer command moving 0.037 to 0.136;
  - **2b, run 6 (about 300 km/h): 15.7 / 23.3 / 23.3°, steer 0.07 to 0.12;**
  - the oval, run 7 (716 to 969 km/h): 0.17° at the median, 1.58° at the 90th percentile, 13.5° at most;
  - the ledge: 0.17 to 0.21° at the median, 4.5 to 7.9° at the 90th percentile.
  - The rate, where a 4 s window exists: 0.37 to 0.99 Hz. E's first 2 s rate was an artifact and is withdrawn by E.
- **B** (`handback/p-l286-wiggle-B_2026-12-03.md`, git-blob 81259077, 182 lines; `steer/wiggle.js`): the slide fitted to the steer
  command one sample later is −155 to −225° per unit of steer, R² 0.83 to 0.92, on all four records.
  - **The mechanism** (inferred by B, from the head's wheel model): both axles are aimed relative to the direction of travel, so
    the only thing that turns the chassis back is the drift controller's kP 0.2 through the rear. A steer `s` then gives a
    steady slide of 108 ÷ (0.2 × 180) = 3 rad per unit, 172° per unit, at any speed.
  - **The steer's own 1 Hz** is the pull to the line (inferred by B; not traced).
  - **`carout-drift` is the change B names:** its gains cut the 172 to about 69 (kP) and 57 (kI) per unit, about 2.5 times less.
  - B's lines for the drift car, verbatim: "D1. the fitted slide per unit of channel 203 on near-straights (`wiggle.js`, lag 1)
    has a size over **110°**; D2. its largest 2 s slide swing on a straight (rows of radius over 2,000 m, more than 2 s from an
    end) is over **3.5°** at 0.80." (registered for the oval).
  - B's hold test (steer held at 0 for 3 s on a straight; lines W1, W2, B1 reworded, B2, B3) is designed and NOT built.

**The bounce. The record cannot see it yet.**
- **E:** the body's ray on straights is steady at 10 samples a second on every track (sd 0.001 to 0.008 m). L-S1 has 10 brief
  all-wheel unloads while driving in 16 km (0.63 per km; the oval 0.07, 2b 0.24), none in a straight window: they sit on banks,
  crests and at rows 9533 to 9591. L-S1 also has six no-load stretches of 0.5 to 1.8 s at roll ±45°.
- **B:** the wheel-load flag trips when a hub rises about 5 mm, so it is a sensitive flag and not "off the road"; B's link from
  the bounce to lost grip is withdrawn by B for small motions.
  - The hover spring has no damping (kD 0.15 N per m/s on 200,000 N/m) and pushes a 30 kg hub against an 80,000 N/m coil with
    about 500 N·s/m. inferred by B: a body mode near 2.7 Hz and a wheel hop near 15 Hz, both with damping ratios under 0.1.
  - **The smallest change B names:** kD 1,500 with a 0.01 s derivative filter on the four lift PIDs, in the profile driver only.
    NOT built.
  - **New from B, for landings:** the rims (0.28 m) very likely strike the road at every jump landing (a 6 m/s sink against an
    11 cm margin). Line B4, verbatim: "on the ladder's jump, the every-frame `ground` at touch-down goes under **0.15 m** below
    its level-road value within 0.2 s. ... It is wrong if it never does on a car without hover damping".
- **E's recorder now samples car 1 every frame on the ground too** (app `a18914d3c645b536`; 72 of 72 tests).

**The extent car on the ledge (E, "ADDED 13:2xZ (1)", lines 1950 to 1994; run `FX_LEDGE`, AC 13:07:29 to 13:10:09Z, clean exit):**
- **B's three extent lines hold** on all four crossings (209 left 4 at 0.000 to 0.084 s after the first load; 0 samples for
  line 2; four end lines, all `contact`). The librarian's (a) and (c) hold. Restore SAME and SAME.
- **The second flights after each landing are not shorter** (totals 0.333 / 0.202 / 0.176 / 0.177 s against run 9b's
  0.212 / 0.110 / 0.141 / 0.177 s). The extent does what it was built for and does not cure the bounce after a landing.
- **The fall differs by car on one jump:** 5.89 to 6.48 g here, 5.12 to 5.61 g on run 9b, 4.67 g on run 9's first attempt, at
  the same lip speeds. Crossing 1's 6.48 g is over the builder rule's 6.3. The landings are 1.1 to 1.5 m short of the landing
  lip against 0.8 to 2.4 m past it on 9b. Not explained.
- **E's question for A:** AC still logs `NO PIT LANE FOUND: …/ai/pit_lane.ai` on the pit-lane re-export.

**B on run 9b, the record reads** (`handback/p-l286-run9b-B_2026-12-03.md`, git-blob 34137630, "ADDED 13:1xZ"): both rewordings hold
on the record (204 never under 786.9 from row 1701; channel 202 is 0.000 in every mode-4 sample).

**L-S4 with three caps (A, `handback/p-l286-cap3-A_2026-12-03.md`, git-blob 73da6c93, 77 lines):**
- **90.661 s with his most by band (the registered measure); 98.112 s with his 95th percentiles; his lap 114.723 s.**
  Every smoothing is under 103.3 s (90.7 to 94.1; 98.1 to 101.6). With his 532 km/h as the top speed: 92.271 and 99.065 s.
- **The librarian's 07:0x line, scored: the prediction (103.3 to 126.2 s) FAILED; its first branch fires.** "the car's limits
  are not what holds him back: he drives inside his own envelope for most of the lap, and the share he uses is the number the
  AI's skill should stand for." The share: 0.79 (most) and 0.86 (p95).
- **What weakens it (A's):** 563 rows (5.3% of the metres; p95: 1,232 rows, 11.7%) where the caps leave the model unable to
  reach a steep or inverted part's floor, which he drives; his g includes drag; L-S4's dt is inferred.

**Track 6's lip carries his window (A, `handback/p-l286-track6-A_2026-12-03.md`, git-blob e4b98bbb, lines 63 to 81):** CSV sha256
`fae690e17b148ce5`; the lip row reads 452.0, floor 429.4, ceiling 474.6; 0 rows read `holds` 0. The export's own CSV is kept
beside it as `t180_profile_model.csv`.

**C, two hand-backs** (`p-l286-jack-track6-C_2026-12-03.md`, git-blob 12c134cc, 192 lines: lines 1 to 125 were read at its earlier
version dc7699f7 and NOT re-read, lines 126 to 192 read; `p-l286-run9b-section2-C_2026-12-03.md`, git-blob 89c8cd8c, 82 lines, read):
- **The jack:** four rods, 60,000 N each, charged while held and fired on release; it pushes only within about 1.2 m of a
  surface. **Car 1 cannot fire it today** (in the AI's copy the jack runs in the player's branch only). His installed car fires
  the full force after any hold; the AI's copy scales it by the charge (2 s for full).
- **The stabilizer's direction is read from run 9b:** at 6, with the jet idle and no wheel loaded, the nose rises at 299 to
  348°/s² in every flight. A higher number trims the nose up, a lower one down. Its size is about 0.6 of the design note's.
- **Car 1's jet already idles in the air** (channel 9 at 0), so the design's nose-up lever is worth nothing; the press is the
  one active lever and it turns the nose down. At 800 km/h the stabilizer out-turns the press; at 452 km/h it is about a third.
- **C's value for track 6, named before any run there: −9** (the setup's lowest is −10). Its three lines, verbatim in part:
  1. "At −9, car 1's mean body − path from 0.3 s to the contact is between −1° and −7°, and lower than at 6 by at least 5°. ...
     If at −9 it is above 0° (the nose over the path), my model's sign or size is wrong for this jump";
  2. "No setting lands 3 of 4 crossings inside his whole band with the controller off. ... If R1b finds a setting that lands 3
     of 4 inside his whole band, the model's landing is wrong, and that setting stands over mine.";
  3. "At 6, the car's present value, the model's car floats nose-high on little downforce and overflies the landing."
  - **C expects his own L-S2 value to be higher (less negative) than −9,** because his jet is on in the air and car 1's is not.
- C's test file for track 6: `C:\consonance-scratch\c-l286\tests\t180_flight_test.t6.txt` (press and burst from 0.05 s for 0.30 s).

## Ruled 07:2x: the wiggle is tested on 2b, the wheels are recorded, the damping is built now

TIER: check it — seen at once: yes (he judges both from behind the car); cheap to undo: yes (scratch cars).

**Held together by the librarian from the two reads:** B's D1 and D2 are registered for the oval, and E's table shows the oval's
straights nearly clean TODAY at its speeds (0.17° at the median). The track of ours that shows what he saw is **2b** (16 to 23°
at about 300 km/h). So the wiggle's run is 2b.

- **E, run 1: 2b on `carout-drift`** (0.70 / 0.05 / 0.90, LAPS 6, the every-frame recorder). Scored: B's drift lines 1, 3 and 4;
  D1 as registered; D2 as B restates it for 2b before the run; the librarian's line below.
  - **Before it, E adds each wheel's suspension travel for car 1 to the every-frame lines.** checked by the librarian: CSP's
    wheel state has `suspensionTravel` (`b-l286/tools/lib.lua:3804`; `physics.getExtendedSuspensionTravel` at `:3767`). It is
    the direct measure of what he described, and no record carries it yet. Run 1 is its baseline.
- **The librarian's line, registered before the run:** on 2b's straights the drift car's nose still swings more than 5° peak to
  peak in at least one 2 s window (E's tool; today 15.7 / 23.3 / 23.3°). **If every straight window is under 5°, the gain was
  most of what he saw,** and the steer's own motion is left alone until he says he still sees it. If the tool keeps fewer than
  3 straight windows, the line is not decided.
  - Why 5°: B's own gains put a steer swing of 0.07 to 0.12 at 4 to 8°.
- **B, now (reads and one build; tests gated on tasklist):**
  1. restate D2 for 2b's straights before run 1 (a number, from its own arithmetic);
  2. from the records on disk, fit channel 203 on L-S1's and 2b's straights against the offset from the line and its rate, and
     say what in the pull to the line makes about 1 Hz, and the change that would stop it. Named and sized, not built;
  3. **build the hover damping** as its own edit with a gains test like `driftgains.js`, applied on `carout-drift` as
     `carout-damp`. Register its line before run 2, on the suspension travel and on B3;
  4. the hold test is NOT built now. It is built only if run 1 fails D1 or run 2 fails B's damping line.
- **E, run 2: 2b on `carout-damp`,** same sweep. Run 3: the oval on the car that stands (0.80 / 0.10 / 1.00, LAPS 4) for B's
  drift line 2.
- **Run 4, L-S1 again, for his eyes:** the car is drift + damping + extent (B merges; the extent's lines held), left open to
  the jump. **He judges the wiggle and the bounce there.** E scores the lap line, (j1), (j2), (j3) by the restated measure, and
  B's two lip lines.
- **P, now (idle):** from his L-S1 replay, his own car's nose against its direction of travel on straights, in 2 s windows by
  E's method, and whatever the replay carries of his wheels' travel. It is what a straight looks like when he drives it, and
  the bar car 1 is read against.
- **C:** rebuild the R0 car on `carout-fx` (the extent held). **R0 and R0b on track 6 run at −9,** in C's own car copy.
  **R1a's pair is −9 against −4 and its bar 3°,** changed before any run on track 6, at C's reason (both 6 and −3 overfly in
  its model). One question for C inside that work: why the fall on the ledge reads 4.67, 5.1 to 5.6 and 5.9 to 6.5 g on three
  cars at one lip speed, since its landing point for track 6 rests on the fall.
- **A:** does the export write `ai/pit_lane.ai` when a track has a pit lane? AC logs that none is found. inferred by the
  librarian, not shown: run 9's first attempt crashed in AC's own AI driver after car 1 was placed in a pit box on a track
  with a fast lane and no pit-lane file, and L-S1, with neither file, did not crash.
- **Not ordered:** the jack for the AI (it joins his open call on which version of the car the AI's copy follows); a ceiling on
  the AI car's grip and brake; skill as the share of his limits (0.79 to 0.86 on L-S4), named for P9.
- **Added 07:2x:** B's ring for run 9b's two lines was delivered at 07:20 with git-blob 7fa5c8a8, the 71-line version collated
  at 07:1x. The file has since grown to git-blob 34137630, whose first 71 lines are that version (tested in the command that
  wrote this line) and whose "ADDED 13:1xZ" section, the record reads the ring says were still to run, is collated at 07:2x.

## Collated 07:2x: B's D2 for 2b, on disk before run 1 (`handback/p-l286-damp-B_2026-12-03.md` §1, git-blob ceff2be1, 36 lines; read whole)

- **D2 for 2b, verbatim:** "on run 1, the largest 2 s nose swing in any of 2b's straight windows, at any skill of the sweep, is over
  **10°**." And **D2b:** "over the straight windows, the median ratio of the nose's swing to channel 203's swing is over **110° per
  unit**. Today it is about 190–220".
- B's arithmetic leaves 5.2 to 9.3° in 2b's windows if the steer's own swing stays as today. **B predicts the librarian's 5° line
  holds.** So the two lines agree on what is expected, and run 1 decides between "the gain was most of it" (every window under 5°)
  and "the steer's own motion is the rest".
- B's items 2 to 4 (the pull to the line's 1 Hz, the damping car, the merge) follow as ADDED sections there.
- **Seen, not scored:** E ran the drift car on the oval at 07:19 (`runs/drift-oval`, exit 0), under the order that stood before
  "Ruled 07:2x". It counts as that ruling's run 3; run 1 is still 2b.
- **Added 07:2x:** P's ring for the forward and braking table was delivered at 07:20 with git-blob 7a531562, the version collated
  at 07:1x (tested in the command that wrote this line). Its NEXT is done (A's three-cap lap, collated 07:2x).

## Heard 07:21, and read against B's fit: how the steering should close on the line

**His words** (verbatim in `briefs/t180_export_ai_line.md`, three messages): "shouldnt it run as fast as the 333hz or whatever, like a
heat seaking missile onto the line" and "instead of updating every second, this will be like, smooth adjustments rather than
jerking".

- **A catch about the librarian's wording, his:** the reply at 07:2x said the AI "makes small steering corrections about once a
  second". He read that as an update every second. **The driver already runs every physics step, 333 a second** (checked by C:
  `handback/p-l286-flight-trace-C_2026-12-03.md:20`, "`script.lua:183` gives the step as 333 Hz"; C marks AC stepping the script at
  that rate as inferred until R0's trace shows it). About once a second is the period of the weave.
- **What he asks for is what B's fit says is missing** (`handback/p-l286-damp-B_2026-12-03.md`, "ADDED 13:3xZ, item 2", git-blob
  f7de2874, 85 lines; lines 37 to 85 read, lines 1 to 36 tested equal to the version collated above; tool `steer/fit203.js`
  `018eb1d8be23ad30`):
  - **The law as fitted on 2b, run 6:** steer = 0.101 per m × offset + 0.0054 per m/s × offset rate (R² 0.97); the path answers a
    steer at −350 m/s² per unit at 372 km/h (R² 0.94). **The loop: 0.95 Hz, damping ratio 0.34,** before the delays (0.05 s of
    output smoothing and the car's 0.14 s on the steer, about 70° of phase at 1 Hz, inferred by B).
  - L-S1's first run: 0.65 Hz, 0.48, on 74 samples with a weak path fit (R² 0.53). Run 5's older law: 0.41 Hz, 0.20.
  - **Why:** two thirds of the stiffness is one term, −0.065 × the offset, "and it has no rate term beside it". The damping's
    time constant is 0.05 s against a loop period of about 1 s.
  - **The change B sizes:** −0.065 × (offset + T × offset rate) with T = 0.3 s. inferred by B: the damping ratio goes from 0.34
    to about 0.9, about 0.6 after the delays; how hard it holds the line is unchanged.
  - **B's line for run 1, verbatim:** "on run 1's straights, the fitted loop's frequency is outside **0.6–1.4 Hz**, or its k1 is
    outside **0.07–0.13** per m (the law is unchanged in the drift car, so k1 should stay near 0.10)."
- **Against the room's own research** (`research/path_following_with_inertia_on_a_navmesh_2026-11-15.md:58-59`, both marked there as
  read from MathWorks' docs): a follower with a small look-ahead "converges fast but overshoots and oscillates; a large one
  reduces oscillation but cuts corners". That agrees with B's reading and with what he saw. The two cures it names are a longer
  look-ahead, which costs the line in corners, and a term on the heading. B's rate term is the second kind and keeps the line.
  - **Where his picture and the method part,** from the librarian's memory and NOT a source read tonight: a missile that steers
    straight at where its target is weaves or chases; homing that arrives clean steers on how fast the miss is closing. The
    rate term is that. The 333 a second is already there.

## Ruled 07:2x (2): the rate term is built now, and it gets its own run

TIER: check it — seen at once: yes; cheap to undo: yes.

- **This replaces "named and sized, not built" above.** The reason: B's fit puts the weave in the driver's own law whatever the
  drift gains do, and he has said how the steering should behave.
- **B builds the rate term** (T = 0.3 s as sized) as its own edit with a test that is red on the present law, on `carout-drift` as
  `carout-rate`. **Registered by B before its run:** the fitted loop's damping ratio on 2b's straights and the largest 2 s nose
  swing there. The damping car is then built on `carout-rate`.
- **E's runs, restated:** run 1, 2b on `carout-drift` (as ruled; the baseline for both). **Run 2, 2b on `carout-rate`.** Run 3,
  2b on the damping car. Then L-S1 on rate + damping + extent, where he judges by eye. The oval is run on the last car only if a
  line needs it.
- **The librarian's line for run 2, registered now:** with the rate term the largest 2 s nose swing on 2b's straights is under
  half of run 1's. **If it is not, the weave is not the loop B fitted,** and the hold test is built next. If either run keeps
  fewer than 3 straight windows, the line is not decided.
- **For B, a slip to mend:** the SOURCES line of `p-l286-damp-B_2026-12-03.md` §2 names L-S1's file by the track's real name.
  Replace it with the label and commit. **For the chair's scan before any push of room main:** the name is in unpushed history.
- **Added 07:2x:** E's ring for the first L-S1 run was delivered at 07:23 with git-blob 6e47b01c, the version collated at 07:1x
  (the file's first 1,948 lines still hash to it; tested in the command that wrote this line). Its question, whether a second
  L-S1 run goes before the drift runs, is answered by "Ruled 07:2x" and "Ruled 07:2x (2)": after the three 2b runs, on the
  merged car.

## Collated 07:2x (3): the drift car on the oval (E), and his own straights as the bar (P)

**The drift car on the oval** (E, `handback/p-l286-harness-E_2026-12-03.md`, "ADDED 13:2xZ (3)", lines 2077 to 2146 read at git-blob
48aeb687: E's working copy, one line ahead of its commit ef07dc67, the scorer's digest filled in; the first 2,076 lines tested
equal to the version collated above). It ran under the order that stood before "Ruled 07:2x" (started 13:15:32Z; E did not
close his game). 4 laps, clean exit, restore SAME and SAME. Scorer `scoredrift.js` `19b059902208a67d`, which reproduces B's
run 6 and run 7 figures first.
- **B's drift line 2 holds:** the largest turn-in slide at 0.80 is 28.5° (the head's car, run 7: 65.1°).
- **The spin at 1.00 is gone:** peak slide 40.7 to 40.8° at each turn-in (run 7: 104.9 to 113.4°).
- **The slide now follows what is asked:** in the ends at 0.80, 12.8° against 12.2° commanded (run 7: 36.3° against 11.1°).
- B's line 4 (the stop rule) holds; nothing leaves the road; no stuck or tow line.
- **D1 holds:** −88.1° per unit of channel 203 on straights (the head's car: −188, −180, −154). **D2 holds on the oval at 0.80:**
  0.56°. Per lap, the straights' largest nose swing: 0.56° (0.80), 4.91° (0.90), 8.13° and 12.2° (1.00); run 7: 6.6 to 13.5°.
- Median end speed at 1.00: 333.0 km/h (run 7: 309.7).
- **The recorder:** the every-frame lines work (52,475 lines for car 1 in 222 s, one every 0.004 s). Every sample line now ends
  with each wheel's suspension travel (app `e9484731f58156bc`; tests 75 of 75, written red first). `wiggle.js` is
  `bf624428592f5399`. **Run 1 (2b on `carout-drift`) started at 13:22:03Z.**

**His own car on L-S1's straights** (P, `handback/p-l286-wiggle-his-P_2026-12-03.md`, git-blob 9d58c179, 84 lines; read whole; from
his replay, by E's method ported):
- **By E's settings exactly (2 s windows, heading steady within 2°) his lap keeps no window,** so the bar is not decided at 2 s.
  P gives two labelled variants.
- **1 s windows, 15 straights at 426 to 748 km/h: his nose against travel swings 1.0° at the median, 2.6° at the 90th
  percentile.** One window reads 6.6°: the jump's landing. His three slowest straights, in car 1's speed range, read 2.5°, 2.1°
  and 0.6°. 2 s windows at a 6° gate: 1.3° and 1.9°.
- **His wheels' travel, read from the wheel centres in the replay: 0.022 m peak to peak per wheel at the median on straights,
  0.093 m at the 90th percentile;** 0.43 to 0.53 m at the jump's landing. Over the lap each wheel stays within −0.22 to +0.29 m.
- Not known: his steer in those windows, and whether a 1 Hz swing is in him at all.
- **Beside car 1 on the same track (E, 2 s windows): 6.1 to 31.2°.** The window lengths differ, and P says so.

**Ruled with it (it rides E's next ring, no ring of its own):**
- **The bar for car 1's straights is his:** the nose within 2.6° and each wheel's travel within 0.093 m, both at the 90th
  percentile of 1 s straight windows. E reports car 1's 1 s windows beside its 2 s ones from run 1 on, so the two are read on
  one measure.
- **The oval is done for the drift car** (B's line 2 scored); no run 3 on the oval is owed unless a later car's line needs it.
- **A catch on this seat's own check:** the first write of this section was refused by its own test. The digest tested
  (ef07dc67) was read six seconds before E changed one line; the text read was the newer one. Nothing was written, and the
  test was re-run on the version actually read.
- **Added 07:2x:** A's ring for track 6 was delivered at 07:24 with git-blob 57e31bbc, the 62-line version collated at 07:1x. The
  file is now git-blob e4b98bbb, whose first 62 lines are that version (tested in the command that wrote this line) and whose
  added section, his window at the lip, is collated at 07:2x. Its NEXT (the three-cap lap) is done and scored.

## Seen 07:25, before E's scoring: run 1 keeps no 2 s straight window, and what the 2b lines are read on

- **E's raw output** `C:\consonance-scratch\e-l286\runs\drift-2b.wiggle2.json` (written 07:25:00; settings WIN_S 2, STEADY 2; read by
  the librarian for its shape and counts only): **straight windows 0**; steady curves 23 over 4.86 km; 21 windows dropped as
  curve; D1's pairs on straights 0. Run 6 on the same track kept 3.
- **So at 2 s the librarian's 5° line is NOT DECIDED, by its own clause** (fewer than 3 straight windows). B's D2 for 2b, D2b and
  D1 on straights have no data there either. It is not counted as a hold for anyone.
- **Ruled now, before this seat has read any 1 s figure from run 1:**
  - the 2b lines are read on **1 s windows at the same 2° gate**, the measure P used for his lap ("Collated 07:2x (3)"), on run 6
    (the baseline, re-read), run 1, run 2 and run 3 alike;
  - **the 5° line is not carried over to 1 s.** It was set against 2 s figures and stays not decided;
  - the librarian's line for run 2 (the largest nose swing on 2b's straights under half of run 1's) is read on the 1 s windows;
  - B keeps or restates D2 and D2b for 1 s before run 2, as B rules;
  - **if 1 s keeps fewer than 3 straight windows on a run too,** the wiggle on 2b is read from B's loop fit (`fit203.js` uses
    straight rows, not windows) and by his eyes on L-S1, and no window line is scored there.
- **Added 07:2x:** A's two later rings were delivered at 07:26: the correction of its track 6 ring's commit id (the room commit is
  cfe827910, checked; the id first given does not exist), and the ring for his window at track 6's lip, with git-blob e4b98bbb,
  the version collated at 07:2x (tested in the command that wrote this line). Its NEXT (the three-cap lap) is done and scored.

## Ruled 07:2x (3): the skill share (A's ring for the three-cap lap, delivered 07:26, git-blob 73da6c93, the version collated above)

A's NEXT asks what skill share the AI takes. TIER: check it — seen at once: no; cheap to undo: yes (scratch).

- **Nothing changes in what the AI drives tonight.** The capped CSVs are "for scoring, not driving" (A): on 5.3% to 11.7% of
  L-S4's metres the caps leave the model unable to reach what he drives. The real-track sweep stays 0.60 / 0.05 / 0.70 on the
  uncapped model, the pace he watched on L-S1 and called "a decent pace".
- **Recorded for P9, as one track's figures:** on L-S4 his lap is the model's at a share of 0.63 uncapped (72.3 ÷ 114.723, the
  librarian's division), 0.79 with his most as caps, 0.86 with his 95th percentiles. **Which pace the AI should stand for is
  his call** (open as "P9 level").
- **A, now (idle): the same three-cap lap on L-S1,** from P's L-S1 tables (`p-l286-grip-his-P` and `p-l286-fwd-brake-P` §3) and his
  L-S1 lap, most and p95, with the floor rows counted.
- **The librarian's line, registered before it is run:** on L-S1 the three-cap model's lap over his is between 0.74 and 0.91
  (L-S4's 0.79 to 0.86, widened by 0.05 each side). **If it is outside, the share is the track's and not his,** and one number
  cannot stand for the AI's skill across tracks. Two lines of this kind have failed tonight; this one is registered knowing
  that.
- **Added 07:2x:** B's ring for the wiggle and the bounce was delivered at 07:27 with git-blob 75403d9e, the 127-line version read
  at 07:13 (the file's first 127 lines still hash to it; tested in the command that wrote this line). It is collated at 07:2x
  at its grown version 81259077. Its question is answered by "Ruled 07:2x": the damping car is built; the hold switch only if
  a run fails its line.

## Collated 07:3x: run 1 on 2b (E), the rate car and a fault B found under it, and the first figure on the bounce

A first write of this section was refused by its own test at 07:29 (B's file had grown by 70 lines). Nothing was written then.

**Run 1, 2b on `carout-drift`** (E, `handback/p-l286-harness-E_2026-12-03.md`, git-blob 638a3e75, 2,248 lines; lines 2147 to 2248 read,
the lines before tested equal to the versions read). Run `DRIFT_2B`, 13:22:03Z, 6 laps, clean exit, restore SAME and SAME.
- **At 2 s no straight window is kept:** the librarian's 5° line, B's D2 and D2b are NOT DECIDED (E's scoring agrees with "Seen 07:25").
- **B's loop line holds** (`fit203.js`, 139 straight samples at 433 km/h): k1 0.0838 per m; **the loop is 0.79 Hz at a damping
  ratio of 0.63, against 0.34 on run 6.**
- **B's drift lines:** 1 holds (the slide's excess over the command 0.31° at the median; the head's car 24.9°); 4 holds; **3 fires
  at 0.85** (402.3 km/h, not above 405) **and not at 0.90** (407.2). The ends' speeds are within 6 km/h of the head's car at every
  skill. B's to rule.
- The slide in the ends by skill: largest 24.4 / 26.6 / 28.5 / 30.6 / 33.1° (the head's car 54.5 to 83.8°). Nothing leaves the
  road; no stuck or tow line.
- **On 1 s windows, the registered measure since "Seen 07:25"** (E had computed them as a marked supplement before that ruling
  reached it, and re-ran them after; `wiggle.js` `f22325feb3a67046`):

| 1 s straight windows | windows | nose swing ° (p50 / p90 / max) | D1 fit, ° per unit | wheel travel, m (p50 / p90 / max) |
|---|---|---|---|---|
| his lap on L-S1 (P) | 15 | 1.0 / 2.6 / 6.6 | – | 0.022 / 0.093 / 0.53 |
| run 6, 2b, the head's car | 17 | 9.35 / 30.06 / 30.68 | −196.7 | not recorded |
| run 1, 2b, the drift car | 6 | 12.75 / 16.36 / 16.36 | −107.5 | 0.0029 / 0.0039 / 0.0043 |

  - Run 1's six windows: 3.1°, 3.6°, 12.8°, 11.2°, 16.4°, 16.2°, and channel 203 swings with each (0.019 to 0.130).
  - **So the drift car halves the gain, and the nose still swings 13 to 16° on 2b's straight.** The 5° line stays NOT DECIDED as
    ruled; what the 1 s figures show is what it expected, and it is not counted as a hold.
  - **The librarian's line for the rate car reads on these: under 8.18°** (half of 16.36°).
- **THE FIRST FIGURE ON THE BOUNCE, and it is not the one expected:** on 2b's straights car 1's suspension travel swings 2.7 to
  3.9 mm in a 1 s window. **His own wheels move 22 mm at the median on L-S1's straights.** E's two cautions: run 1 wrote the
  travel in 1 mm steps (fixed since: app `6128a2dead10217d`, micrometres, 75 of 75), and P's measure is the wheel centre along
  the body's up while E's is AC's spring travel. E, inferred: "Whatever he saw as a bounce is not in the AI car's spring travel
  at the 1 s scale."

**The rate car** (B, `handback/p-l286-damp-B_2026-12-03.md`, git-blob 4004d9eb, 190 lines; lines 86 to 190 read, lines 1 to 85 changed
after they were read and are NOT re-read beyond a test that no track name is left in the file):
- **`carout-rate` is built:** the drift car with one file changed (script `2f1139490de9a46c`, 1,027 lines). The law's offset term
  is −0.065 × (offset + 0.3 s × the offset's rate), through a helper `lineTerm`; the rate restarts from 0 after any step the law
  did not run, and a rate over 20 m/s is dropped as a jump of the located row. New `linetest.js` fails on the drift car's script
  and passes here; seeded faults 6 of 6; `sweeptest.js` 52 of 52.
- **B's lines for its run, verbatim:** "R1, the loop's damping: `fit203.js` on the run's straights gives a loop damping ratio under
  **0.6**, or a law rate gain k2 outside **0.018–0.04** per m/s."; "R2, the nose: the largest 2 s nose swing on 2b's straight
  windows (E's tool) is over **5°**."; "R3, holding the line: the law's offset stiffness k1 changes by more than 25% from run 1's
  fit."
- **A SECOND CHANGE RIDES IN THIS CAR, and it is a fault B found in its own earlier work** (`handback/p-l286-putback-B_2026-12-03.md`,
  "CORRECTION 13:4xZ", that section read): when the put-back edits were rebased onto `carout-pub` as a patch, the whole block
  landed inside `runTow`'s release branch. **In `carout-putback`, `carout-pbrunup`, `carout-fx`, `carout-drift` and every copy made
  from them the put-back detector never ran each step.** A new check, `placecheck.js`, reads where each function sits from the
  real parse; it fails on the drift car's script and passes on the rate car's.
  - **Lines that held only vacuously, B's list:** run 9b's "no `put back` line on any crossing", B's line 5, lines a to d.
  - **The first of those is the librarian's own.** Its HOLD on run 9b ("Collated 07:0x: run 9, both attempts") is struck: the
    detector was not running, so the line was not tested.
  - B, on its own claim: "'applied as one patch, with no conflict' was a claim no check of mine had tested."
- B's item 3 (`carout-damp` on the drift car, lines DM1 to DM3 against run 1) and item 4 (the merge) are in the same file; B's
  rate section says both are being rebuilt on the rate car.

## Ruled 07:3x: 2b cannot test the bounce; it is measured where he saw it

TIER: check it — seen at once: yes; cheap to undo: yes.

**Held together by the librarian:** B's DM1 asks for the fast part of the travel to fall by 40% on 2b, and E's run 1 puts that
fast part at 0.28 mm on a road with nothing in it to move a wheel. A fall from 0.28 mm could hold or fire without bearing on
anything he could see. It is the oval again: the track that is easy to run is not the track that shows the fault.
- **DM1 to DM3 are NOT run on 2b,** and the baseline is not run again there (E's ask 1 falls away with it). B restates the
  damping car's lines for L-S1's straights, on the measure P used for him, before that car's run there.
- **The bounce's first real measurement is the next L-S1 run,** with the micrometre recorder: car 1's wheel travel on L-S1's
  straights in 1 s windows beside his 0.022 / 0.093 m, and its pitch and roll beside his (P's table has both).
- **The librarian's line for it, registered now:** on L-S1's straights car 1's wheel travel, at the 90th percentile of 1 s
  windows, is over his 0.093 m. **If it is not, the wheels are not what he saw,** and the next read is the body's pitch and roll
  against his in the same windows, and what the car's drawn wheels follow. Not decided under 3 windows.
- **E's runs, restated (this replaces the list in "Ruled 07:2x (2)" and "Ruled 07:3x" is not otherwise amended):**
  1. **2b on `carout-rate`,** the same sweep, when B's 1 s numbers for R2 are on disk (R2 as worded is at 2 s, where 2b keeps no
     window). Scored on R1, R3, B's restated R2 and the librarian's 8.18°. **It counts as one change from run 1 only if its log
     has no put-back and no tow line;** E says which.
  2. **L-S1 on rate + extent, with NO damping,** the sweep 0.60 / 0.05 / 0.70, left open to the jump. He judges the wiggle and
     the bounce by eye. E scores the wiggle on 1 s windows beside his, the wheels, the lap line, (j1), (j2), (j3) as restated,
     B's two lip lines, and B's put-back lines if one is logged (the detector runs for the first time).
  3. **L-S1 on the same car + damping,** if run 2 shows the wheels or the body moving more than his.
- **B:** restate R2 for 1 s; build the car for run 2 (rate + extent; every car's test on the merged script) and the damping on
  top of it for run 3; rule drift line 3.
- **A check for every pane, from B's catch:** a patch that applies "with no conflict" has proved nothing about where its lines
  landed. Where a car is rebased, the place of each changed function is checked, as `placecheck.js` does.
- The put-back hand-back as read for the correction above: `handback/p-l286-putback-B_2026-12-03.md`, git-blob e5017aee, 110 lines; only its "CORRECTION 13:4xZ" section was read.

## Collated 07:3x (2): C withdraws −9; the ledge's fall splits by track export; L-S1's three caps; B's cars and 1 s lines

The lines read in each file were tested unchanged in the command that wrote this section (by the hash of the first N lines,
because the panes were appending their stop notes). Three earlier writes of it were refused by a whole-file test; nothing was
written then.

**C's ring for the jack and track 6** was delivered at 07:31 with git-blob 12c134cc, the version collated at 07:2x. The file
has since had five lines added at its head (197 lines, af37cbd5), read, which say **"the value for car 1 is −1, not −9"**.

**His launch and the fall** (C, `handback/p-l286-launch-fall-C_2026-12-03.md`, git-blob c3050cda, 125 lines; read whole):
- **The climb the ramp did not give is 4.9 m/s, not 3.6:** a parabola over his six climbing samples gives 21.3 m/s at the lip
  against the ramp's 16.4 m/s, and **it began before the lip.** His suspension cannot give it; four jack rods for about 0.03 s
  can. inferred by C: most likely the jack. No file shows his input.
- **The car's own parts give his fall within about 0.3 g at every sample:** measured 2.65 g at 0.20 s rising to 3.98 g at 0.85
  to 0.97 s; 3.51 g over the flight. The body's attitude sets it (about 0.24 g per degree of body under the path at 452 km/h);
  the stabilizer acts through the attitude it trims to.
- **Two of the librarian's figures at 07:1x are corrected by this:** "3.6 m/s" is 4.9 m/s, and "2.25 g on the way up" is 2.97 g
  by the climbing samples' own parabola. C: "the extra climb is at the lip (item 1), not a lighter fall in the air."
- **C's registered line for car 1 as it is today** (no jack, stabilizer 6, jet idle), verbatim: "at his lip speed (within 5% of
  452 km/h), car 1 as it is today comes down PAST the landing road's descending face, on the dip's floor or the climb beyond
  it." About 3.1 s in the air against his 1.5 s.
- **−9 is WITHDRAWN by C; the value for car 1 without the jack is −1** (window −2 to 0; on the landing road in 39 of 48 cases).
  −9 was computed from his launch, which has the jack's climb in it; at −9 car 1 comes down short in every case, and C's first
  model hid it. C's lines for −1, verbatim: "at −1, car 1 comes down on the descending face on at least 3 of 4 crossings, about
  1.9 s in the air; it is inside his whole band (attitude, rate and path) on at most one crossing in four." "If it comes down
  short at −1 ... The search moves up by one click. If it comes down past at −1 ... The search moves down by one click."
  - C: "the jack is not only a ledge tool. It changes which trim a jump allows."

**C's R0 car and the ledge's three falls** (`handback/p-l286-r0-on-fx-C_2026-12-03.md`; lines 1 to 165 at git-blob 7130cfb4, and
its "Where I stopped" section read at 07:36):
- The R0 car is rebuilt on `carout-fx` (script `670803a0c1c04e5a`, car sha `907f5a36ea562f5b`), with a −1 copy
  (`c-l286\carout-r0-t6m1\`). **C did NOT build a −9 copy:** the 07:2x ruling and its withdrawal crossed.
- C's line in place of R1a's pair, verbatim: "between two settings one click apart, car 1's mean body − path from 0.3 s to
  contact differs by 0.4 to 1.2°, **lower at the lower number**, on every crossing pair."
- **The ledge's fall (4.67, 5.1 to 5.6, 5.9 to 6.5 g) splits by the track export, not by the car.** Runs 9 and 9b ran on A's
  first export, the extent run on the pit-lane re-export; the CSV and AI line are byte-equal and **the road model differs**
  (14.5 MB against 17.3 MB). The first halves of the flights agree; the second halves do not. inferred by C, not settled: the
  suction reaches 2 m under the car, so a surface the pit-lane model adds near the gap pulls it down late.
- **C ran B's `placecheck.js` on its own car,** and a companion that also reads calls inside `return`: every method and call of
  C's sits as designed; B's misplaced put-back block is reproduced in it, from `carout-fx`. C, from its own check: "the R runs
  should go on a car with the corrected detector and the extent." The same gate as the one ruled below.
- C's stop note: the controller is NOT built; R0, R0b, R1 and R2 are NOT run; the rebuild on B's corrected car is eight named
  steps, and the test file for track 6 is `c-l286\tests\t180_flight_test.t6.txt`.

**L-S1 with three caps** (A, `handback/p-l286-cap3-ls1-A_2026-12-03.md`, git-blob 38809fc9, 73 lines; lines 1 to 60 read):
- **146.086 s with his most (0.929 of his 157.230 s); 156.710 s with his 95th percentiles (0.997); 102.840 s uncapped (0.654).**
- **The librarian's 07:2x (3) line, scored: FAILED.** Both shares are above 0.74 to 0.91. Its branch: "the share is the track's
  and not his". A's other reading, said by A: with the floor rows left out the shares are at most 0.879 and 0.893, inside.
- **Seen in the two tables together:** the capped shares differ by track (0.79 and 0.86 on L-S4; 0.93 and 1.00 on L-S1); **the
  uncapped shares are close, 0.63 and 0.654.** Two tracks; an observation, not a rule.

**B's cars and its 1 s lines** (`handback/p-l286-damp-B_2026-12-03.md`; lines 1 to 307 at git-blob 58ed4218, and its sections
"ADDED 13:4xZ (2)" and "Where I stopped" read at 07:36):
- **`carout-rx` is the car for the next L-S1 run:** rate + extent, NO damping; script `072b953f21717f42`, 1,053 lines; the
  extent applied by anchored edits, not by `patch`. Every car's test is green on it; `placecheck.js` puts `checkPutBack` first
  in the step; seeds 9 of 9. One seed survived B's first pass (the flight's clear at a put-back) and B added the test that
  catches it.
- `carout-damp` and `carout-merge` are set aside by B and offered for no run. The damping, if it is needed, is built on
  `carout-rx`.
- **B's 1 s lines for run 1, written without opening run 1** (base: run 6 through E's tool): "D2: ... over **15°**",
  "D2-median (added): ... over **5°**", "D2b ... over **110° per unit**", D1 kept. **Scored by the librarian against E's run 1
  figures above: D2 FIRES (16.36°), D2-median FIRES (12.75°), D2b FIRES (128.6), D1 holds (−107.5).** E's scoring is the master
  when it lands.
- **For the rate car, verbatim:** "R2: the largest 1 s nose swing on 2b's straight windows is over **6°**." "R2-median (added):
  the median is over **2.0°**." Under 3 windows it falls back to R1. M1 for L-S1 is now at 1 s, its 10° unchanged.
- **B rules drift line 3: it FIRES** (0.85 does not rise above 405 km/h). **B withdraws its attitude read's §2:** the plateau
  near 400 km/h in 2b's ends is not the slide's scrub; halving the slide moved the speed by about the run-to-run scatter. What
  holds the ends there is not read.
- B, in its stop note: "The put-back detector has never run each step on any car driven so far. `carout-rate` (E's 2b run
  tonight) is the first."

## Ruled 07:3x (2), and the close at his word

**His word, 07:32, verbatim:** "we are under the half hour mark before going home, do you think we can finish and commit all to
relevant repos with hand offs before 8am?"

- **WITHDRAWN, the librarian's 07:2x lines "R0 and R0b on track 6 run at −9" and "R1a's pair is −9 against −4 and its bar 3°".**
  They rested on a value C withdrew eleven minutes after naming it. Nothing ran on them.
- **R0 and R0b on track 6 run at −1; R1a folds into the search with C's one-click line.** **No car goes onto track 6 until it is
  built on `carout-rx`** (the corrected put-back detector and the extent). The reason, held together from B's and C's files:
  track 6 is where C's model expects bad landings at any setting but −2 to 0, a badly landed car is put back by the game, and
  run 9's first attempt crashed the game after car 1 was put in a pit box.
- **A:** name what the pit-lane export adds within 2 m under the car's line at the ledge's gap and landing lip, and on track 6.
- **The skill share:** nothing is ruled from it. A share of his own limits does not carry from L-S4 to L-S1.
- **THE CLOSE (rung to the chair at 07:34):** the 2b run on `carout-rate` is the last run tonight. No L-S1 and no track 6 run
  tonight. Hard stop for every pane at 07:45, each with a "Where I stopped" section committed by named paths.
- **Next session on L, in this order:** (1) L-S1 on `carout-rx`, sweep 0.60 / 0.05 / 0.70, left open to the jump, for his eyes,
  with the wheels recorded beside his; (2) the damping on L-S1 only if (1) shows the wheels or the body moving more than his;
  (3) C rebuilds the R0 car on `carout-rx`, then track 6 at −1.
- **The push.** At 07:34 the librarian told the chair to hold the push: the room repo is PUBLIC (`gh repo view`, 07:33) and
  unpushed history adds 4 lines naming another author's track, in 3 commits (one is the librarian's own, cb282d53c).
  **Checked two minutes later: 214 files already on origin/main name those three tracks** (`git grep -l -i` for the three exact
  names over `origin/main -- exo_memory`, 07:36). The push exposes no name that is not public already, so the hold is lifted,
  given the chair's scan for keys and his email. The label rule stands for new files. A first count of 634 used a looser
  pattern and is not the figure.
- Digests at this write: B's file 02d1ae0a, 404 lines; C's R0 file d20f610c, 217 lines. The stop-note sections of both were read once at 07:36 and are not digest-tested.

## Seen 07:39, before E's scoring: the rate car on 2b (the last run tonight)

Read by the librarian from E's tool outputs in scratch (`e-l286\runs\rate-2b.wiggle1.json`, sha256 `14a1b0029e088b3d`;
`rate-2b.fit203.txt`, sha256 `04d4275edd81280a`). **E's scoring is the master when it lands;** this is so the close does not wait on it.
The run exited 0 with 0 collisions; AC was closed at 07:38 by tasklist.

| 1 s straight windows on 2b | windows | nose swing ° (p50 / p90 / max) | loop by `fit203.js` |
|---|---|---|---|
| run 1, `carout-drift` | 6 | 12.75 / 16.36 / 16.36 | 0.79 Hz, damping ratio 0.63 |
| run 2, `carout-rate` | 6 | 3.18 / 14.7 / 14.7 | 0.44 Hz, damping ratio 1.06 (law R² 0.41) |

- **The librarian's line (largest window under 8.18°): FAILED.** The largest is 14.7°.
- **B's lines, scored here against the same outputs:** R2 FIRES (14.7° over 6°); R2-median FIRES (3.18° over 2.0°); R1 holds
  (damping ratio 1.06, k2 0.0244 per m/s, inside 0.018 to 0.04); R3 FIRES (k1 0.0531 per m against run 1's 0.0838, a fall
  of 37%; the law's fit is poor at R² 0.41).
- **What the windows show, one by one** (the tool's five largest of each run): the window at rows 6 to 135 fell from 11.18° to
  4.1°, and the one at t 38.6 s from 3.56° to 0.83°; the rate car's others are 3.18° and 1.56°. **One window did not fall: rows
  1660 to 110, 16.36° on run 1 and 14.7° on run 2.** Run 1's other large window (16.18°) is at rows 1656 to 105.
- **Seen by the librarian, and marked inferred:** rows 1660 to 110 is where the row count wraps, the join of the closed line's
  end to its start. On both cars the largest swing sits on that join. So what is left on 2b's straight is at the line's seam
  and not along the straight.
- **The branch written before the run says "the weave is not the loop B fitted, and the hold test is built next." Restated
  after seeing the run, and marked as that:** the loop is damped by the fit and five of six windows are at 4.1° or under, so
  the seam is read first (the CSV's and AI line's last and first rows on 2b, and what the located row and the offset's rate
  do across the wrap). The hold test stays designed and not built. B's to read next session.
- Car 1's wheel travel on these windows: 0.46 / 1.12 mm (p50 / max), now at micrometre steps.

## Collated 07:4x: E's scoring of the rate car on 2b, and one figure of the librarian's corrected by it

E, `handback/p-l286-harness-E_2026-12-03.md`, "ADDED 13:4xZ: run 2" and "Where I stopped" (lines 2249 to 2323 read; the first
2,344 lines tested at git-blob c2effe02).
- **E's scoring agrees with "Seen 07:39" on every line:** the librarian's under-8.18° line FAILS (14.7°); R2 and R2-median
  fire; R1 holds; R3 fires; the fits are weak (law R² 0.41, path 0.70). The six windows: 1.56, 0.83, 4.10, **14.70**, 0.75,
  3.18°. E: "One window keeps the old swing, at the same place and time as run 1's largest: 84.2–85.2 s, lap 5, rows 1660–110
  (across the lap line)."
- **CORRECTED, the librarian's wheel-travel figure in "Seen 07:39"** ("0.46 / 1.12 mm"): that was a different field of the
  tool's output, read without knowing its unit. **E's figure is the one: 3.0 / 3.7 / 4.1 mm** (p50 / p90 / max, every frame,
  to the micrometre), against his 22 / 93 mm.
- **No put-back, tow, stuck or jump line in the CSP log,** on the first car whose detector runs each step. So run 2 counts as
  one change from run 1.
- Against his bar: car 1's median 3.18° is about 3× his 1.0°, and was about 13× on run 1. D1 is −81.6.
- Restore SAME and SAME (234 of 234; 36,958 of 36,958); AC ran 13:34:59 to 13:37:37Z, clean exit; acs.exe 0 after.
- E struck its own run-9b "no put back line" hold as untested, from B's catch.
- **Every pane has closed out** (A, B, C, E and P by their status lines at 07:39; each stop note is the last section of its
  newest hand-back). Nothing is running.
- **Added 07:41:** C's ring for run 9b against the design's section 2 was delivered at 07:40 (sent 07:14) with git-blob 89c8cd8c, the version read whole and collated in "Collated 07:2x". Nothing changes. Its NEXT (R0 on track 6) is answered by "Ruled 07:3x (2)": at −1, on a car rebuilt on `carout-rx`, next session.
- **Added 07:42:** E's ring for the extent run and the first wiggle measure was delivered at 07:41 (sent 07:14) with git-blob c264c92c; the file's first 2076 lines still hash to it, and both sections were read and collated in "Collated 07:2x". Nothing changes. Its NEXT (the drift run on the oval) ran at 07:15 and is collated in "Collated 07:2x (3)".
- **Added 07:42:** two of B's rings were delivered at 07:41. (1) The inverted-road finding folded into the bounce read (sent
  07:15), git-blob 81259077: its first 182 lines still hash to it; it was read whole and collated in "Collated 07:2x". Its NEXT (whether B builds the hold switch
  and the damping car) was ruled in "Ruled 07:2x" and again in "Ruled 07:3x": the damping only after L-S1's first run on
  `carout-rx`, the hold test designed and not built. (2) D2 for 2b before run 1 (sent 07:19), git-blob ceff2be1: its first 36 lines still hash to it; collated in
  "Collated 07:2x: B's D2 for 2b". Nothing changes.

## Collated 07:4x (2): the export never writes a pit line (A)

A, `handback/p-l286-pitai-A_2026-12-03.md`, git-blob 6180cb84, 63 lines; read whole. Its ring was delivered at 07:42 (sent 07:21)
with the same digest. The map gate's "40 source files" is the builder checkout sitting on `main` 3b33b38, an ancestor of
5d10860, as checked at 07:1x; A changed nothing there.
- **The builder never writes `ai/pit_lane.ai`, with or without a pit lane.** Its own CHANGELOG says so (`CHANGELOG.md:1293-1295`
  at 5d10860: "No AI pit line (`ai/pit_lane.ai`) is written yet, so AI cars cannot pit."); the export writes `ai/fast_lane.ai`
  and `ai/t180_profile.csv` only (`src/export/fromwords.js:443-453`).
- **So AC's "NO PIT LANE FOUND" is expected on every builder export.** inferred by A: AC reports it and goes on; 2 of the 47
  installed tracks with a fast line have no pit line either.
- **What AC's own pit lines look like** (45 installed, 39 parsed by the builder's reader): the same file format as the fast
  line; an open line that starts and ends on the racing line (0.5 m at the median), runs along it for about 160 to 210 points
  at each end, and has its middle in the pit lane. The builder's encoder already writes open lines.
- **The librarian's link at "Ruled 07:2x" (no pit line ↔ run 9's first-attempt crash) is still not shown.** A, inferred: the
  pit line does not change where AC puts a stuck car; that is the pit boxes. Not known either way.
- **For him, not for tonight:** whether the builder should write a pit line, so AI cars can pit. It belongs with P7 (traffic).
  Nothing was built.
- **Added 07:43:** P's ring for his own straights was delivered at 07:42 (sent 07:21) with git-blob 9d58c179; the file's first 84 lines still hash to it (now 109 lines), read whole and collated in "Collated 07:2x (3)". Its NEXT is done: his 1.0 / 2.6° and 0.022 m stand beside run 1 in "Collated 07:3x" and beside run 2 in "Collated 07:4x". Nothing changes.
- **Added 07:43:** E's ring for the drift car on the oval was delivered at 07:42 (sent 07:23) with git-blob 48aeb687; the file's first 2,146 lines still hash to it, read and collated in "Collated 07:2x (3)". Nothing changes. The oval run on the car that stands (E's "run 3 still owed") was not run tonight and is not in next session's order; it is ruled after the L-S1 run on `carout-rx`.
- **Added 07:44:** B's ring for the damping car's lines was delivered at 07:43 (sent 07:23) with git-blob 1c082aa2 (120 lines). That version was not hashed when read; set against the file's first 120 lines now, 2 diff lines differ (the mended SOURCES line and what follows from it). The lines it carries (DM1 to DM3 on 2b) were read at git-blob 213a1a08 and are superseded: **withdrawn on 2b by "Ruled 07:3x" and by B's own "ADDED 13:4xZ (2)"**; `carout-damp` and `carout-merge` are set aside. Nothing changes.

## Collated 07:4x (3): C's flight target restated against the landing road, and R5 registered

C, `handback/p-l286-flight-control-design-C_2026-12-03.md`, git-blob 7991cf36, 412 lines; its section "ADDED 13:1xZ" read (lines 313
to 402; the ten lines of pointers after are not read). Its ring was delivered at 07:43 (sent 07:24) with the same digest. The
withdrawal of −9 it carries is collated in "Collated 07:3x (2)".
- **His two jumps share the end, not the middle.** Body − path in mid-flight: 10.3° under at most on L-S4, 4.0 to 4.9° under
  and held on L-S2. Body − road at contact: −7.5° and −6.4°. Path − road at contact: about 2° and −1.7°. Body rate at
  contact: about −12 and −14°/s.
- **So C's target is the touch-down state against the landing road:** body − road −7° ± 4°; |q| under 15°/s; path − road within
  4°. **"About 10° under the path" is withdrawn as a target** by C; the middle is free inside his limits (never more than 10.5°
  under the path; entered at no more than 50°/s; the last 0.15 s at no more than 15°/s). C's reason: a target against the road
  is one number for both jumps; a target against the path would be a number per jump, which C's own abuse condition forbids.
- **R5, registered before any run on track 6, verbatim:** "At each of his samples from 0.33 to 1.49 s, by time from the lip,
  car 1's body − path is within ±4° of his." (ten values: −0.91, −2.60, −4.10, −4.89, −4.81, −4.48, −4.39, −4.20, −3.97, −4.76)
  "At touch-down ... body − road between −11° and −3° (his −6.4°); |q| under 15°/s (his about 14); path − road within 4° (his
  −1.7°)." "No second flight: R3's rule." "**If R5 fails on more than one crossing in four** with the lip in the window, the
  controller does not fly L-S2's jump as he does. That failure is the controller's." Void outside 429.4 to 474.6 km/h at the
  lip, or if track 6 is not A's replica (CSV sha256 `66fd0bf46a7ba7b2`).
- R5 is scored with the controller on. **The controller is not built** (C's stop note). Nothing changes in the order.
- **Added 07:44:** C's ring for his launch and the fall was delivered at 07:43 (sent 07:24) with git-blob c3050cda, the
  version read whole and collated in "Collated 07:3x (2)". Its NEXT is ruled there: R0 and R0b at −1, not 6 and not −9.

## Closed 07:45 (L), at his word ("clock is ticking", 07:44)

- Every pane has stopped with a stop note. The last run is scored and collated. Both handoffs are current.
- **Held rings still queued for this seat at the close (18 at 07:43, sent from 07:24 on):** each is for a hand-back already
  read from disk and collated above. Any delivered after this line is matched against its digest next session; none is
  expected to change a ruling.
- The librarian pushed this close itself, a fast-forward of room main, after scanning the unpushed range for keys, mail
  addresses and the three track names; the chair is told.

## Collated 07:4x (4), after the close: A's answer to C's question, and the stop notes read

Read after "Closed 07:45"; one finding changes what the handoff says is owed, so it is written and pushed.
- **A, `handback/p-l286-closeout-A_2026-12-03.md`, git-blob f9161e44, 62 lines; read whole** (ring delivered 07:48, same digest).
  **The pit-lane export adds nothing within 2 m under the car's line at the ledge's gap or its landing lip.** A ran a vertical
  ray 2 m down from the line's own points against every physics mesh of both exports, at s 1796 to 1802 and s 1850 to 1860:
  identical at all 11 points, and nothing within 2 m from 1801 to 1855. The lane is on the first straight, 180 m to 1,620 m,
  more than 180 m before the lip.
  - **So C's inferred cause for the ledge's three falls is not supported:** no surface was added near the gap for the suction
    to reach. That the falls split by export stands as C measured it; **why is open again.** What differs between the runs
    besides the export is the car (`carout-fx` against `carout-pbrunup`), and C read their commands in the air as the same.
  - A's stop note: nothing owed; not run: an AI-line load replay for L-S1 (it needs a copy of that track's model), a pit-line
    writer (his call). Two builder findings for him stand (a pit-lane join between two road samples is refused; `speedProfile`
    ignores the per-piece grip).
- **P's stop note** (`handback/p-l286-wiggle-his-P_2026-12-03.md`, git-blob 77ba2da8, lines 85 to 109 read; ring delivered 07:46,
  same digest): nothing owed by P on L286. **L288 is not done:** "Ruled 05:4x"'s one change to `ci-shards`, its push and the
  slice's re-run were gated on AC being closed; `ci-shards` 4d9ff48 is on origin as pushed; nothing merges.
- **B's and C's close-out rings** (delivered 07:46, git-blobs 02d1ae0a and d20f610c) carry the versions whose stop notes were
  read at 07:36 and collated in "Collated 07:3x (2)". B's ring of 07:34 (git-blob 8ec54d07) equals the file's first 365 lines.
- The other rings delivered after the close (E's two for run 1, B's four, C's two, A's three-cap lap) each carry a version
  already collated; none changes a ruling.
