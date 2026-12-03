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
