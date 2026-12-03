# L286 R0 car rebuilt on carout-pbrunup with B's hook (pane C, L): script ca7cdffb52052276, the same bytes as B's fit check of my part; the tree differs from carout-pbrunup in exactly the script and the module; all checks pass

Seat: pane C (seat 0845a868, L). It answers the chair's orders of 2026-12-03T12:50:28Z and 12:51:36Z, "Ruled 06:5x: the order of
E's runs" and "Ruled 06:5x: where the flight extent goes, and B's call accepted" (packet
`loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md`, librarian e24e91d / 357bd20 / e6a9a9d).
- TIER: check it (a local car folder; my checks).
- **No car code is in this file or in any repo.** The evidence folder holds the check output and two file lists (sha256 and
  path).

## 0. The answer first

- **The R0 car: `C:\consonance-scratch\c-l286\carout-r0\b_d691_t180_ai\`.** It is B's `carout-pbrunup` (from
  `C:\consonance-scratch\b-l286\`, script `427439e7af12b827`) with two files changed:
  - `data/script_opponent.lua`, now **`ca7cdffb52052276`**;
  - `data/t180_flight.lua`, added, **`7c113c018408bee4`**.
  - checked: a sha256 compare of every file in the two trees (141 against 142) differs in exactly those two
    (`tree_diff_r0pr.txt`).
  - **The car's sha:** `3b580ce0dada28e7`. That is the sha256 of its sorted file list, `tree_r0pr.sha`, taken in the same form as
    `carout-pbrunup`'s, `aa30b31a6eae3859`.
- **B's hook, exactly** ("ADDED 12:4xZ (2)" of `p-l286-runup-B_2026-12-03.md`). B adopted my two wiring lines as the hook. I
  applied them to a fresh copy of B's `src.pbru`, each anchor found once, and added the part and the module, unedited. B's form has
  no header comment lines, and nor does this.
  - checked: assembled, the script is byte-equal to B's fit-check build, `b-l286/fit.src.pbru/script_opponent.lua`
    (`ca7cdffb52052276`).
  - checked: `diff -r` of B's fit copy against my rebuilt sources finds no difference.
  - **So B's read of the part and B's fit checks are of these exact bytes:** part `3503d1ecd8b377f7`, module `7c113c018408bee4`.
- **What the car carries:** what the R0 car did, on the run-up and put-back car:
  - channel 210 (WING_1);
  - the two test switches, read from `t180_flight_test.txt`;
  - the flight trace under `T180FLT`.
  - The controller is off. No test file is in the car: E copies `C:\consonance-scratch\c-l286\tests\t180_flight_test.r0.txt`
    into `data/` as `t180_flight_test.txt` for R0 and R0b, and takes it out for R1. The file is unchanged since `37480c34e`: the
    press from 0.00 for 0.16 s in flight 2, the burst from 0.05 for 0.15 s in flight 3.
- **B's three rules, against this car:**
  1. The stuck checks and the tow are the driver's. The part does not touch them.
  2. **The part never writes channel 209.** It writes only `Data.clutch` and channel 210.
     - Channel 211, for the part's own "acting" state, is left for the controller's build. R0's switch state is already in the
       trace's clutch and gas columns and in its head line. Adding 211 now would change the bytes B read.
  3. The part has no settle override in R0. The controller off means it overrides nothing on the ground.

## 1. Checks (each gated on tasklist in the same command; 0 AC processes each time; `r0pr_checks.txt`)

| check | result |
|---|---|
| B's `parseall.js`: the car's script, module and `t180_profile.lua` | parsed 3, failed 0 |
| B's `selfcalls.js` on the car's script | 45 calls, 0 undefined |
| B's `profcalls.js` (Profile against the car's `t180_profile.lua`) | 26 uses, 0 undefined |
| B's `modcalls.js` (Flight against the car's `t180_flight.lua`) | 24 uses, 0 undefined |
| LuaJIT (E's `luarun.ps1`) compiles the car's script, module and reader | 3 COMPILED |
| `flighttest.js` on the car's module | 67 of 67 |
| `parttest.lua` on the rebuilt sources' part | 44 of 44 |

- B's figures for the same bytes (45 / 26 / 24, 0 undefined) are reproduced here on the car itself.
- **Not checked, only AC can show,** as registered in `p-l286-flight-part-C_2026-12-03.md` and `p-l286-flight-trace-C_2026-12-03.md`:
  - WING_1's reading on car 1;
  - the clutch reaching the turbine;
  - the 333 Hz rate, and about 170 log lines at a flight's end.

## 2. Left

- **The R0 car built on the put-back car is moved aside**, to `C:\consonance-scratch\c-l286\carout-r0-putback-superseded\`. So the
  path `carout-r0` now means this car only. Nothing in it changed. It can be deleted at the chair's word.
- **The rebuilt sources:** `C:\consonance-scratch\c-l286\src.pbru.c\`. My `src.c\` (on the put-back sources) is unchanged.
- **The part still calls its hook "provisional"** in a comment (`30_flight.lua`'s header lines). It is left so the part stays
  byte-equal to what B read. It is corrected with the controller's change to the part.
- Nothing is in AC's folders, nothing was placed, and no process was left running. B's folder was only read and copied from.

## 3. Corrections

- None to the car. One to my own wait: at 12:5x AC was up (`acs.exe` pid 33356), so the first gated build did not run. I waited on
  that process's exit in the background, with no polling, and built after it closed.

BASE: none in a repository (the work is in my scratch; the room changed only by this hand-back and its evidence)
