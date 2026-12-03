# L286 flight part (pane C, L): the R0 car is built and checked. Controller off; channel 210 reads the stabilizer; two test switches (a clutch press in one flight, a gas burst in another) from a file in the car's data, off with no file

Seat: pane C (seat 0845a868, L). It answers the chair's order of 2026-12-03T12:21:16Z, "Ruled 06:2x: the flight control is built as its
own part by C, reviewed by B, and proved on the ladder's jump in C's order" (packet `loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md`,
librarian 1c8ec13).
- TIER: check it (a local car folder; my checks).
- **No car code is in this file or in any repo.** Everything below is in my scratch, `C:\consonance-scratch\c-l286\`, outside every
  repo.
- **Not yet carried by any run.** B reads the part before any car carries it.

## 0. The answer first

- **The R0 car: `C:\consonance-scratch\c-l286\carout-r0\b_d691_t180_ai\`.**
  - It is B's put-back car (`carout-putback`, assembled from B's `src.pb`, script sha256 2f7e54bb3537d055) with two files changed.
  - checked: a sha256 compare of every file in the two trees (142 against 141) differs in exactly:
    - `data/script_opponent.lua`, now 2c406de5bca7389e;
    - `data/t180_flight.lua`, added, df36c16606843573.
    - (`evidence/tree_diff.txt`)
- **The flight part, built as the ruling asks:** one new part, `src.c/parts/30_flight.lua` (72 lines), with its pure half in a module,
  `src.c/t180_flight.lua`. That is B's own pattern: the driver part and `t180_profile.lua`.
  - **It acts only while the driver is in a flight** (the profile's air row and no wheel within 0.45 m: channel 209 at 4).
  - With no test file, it changes nothing in a flight: it passes the driver's gas, brake and steer through and leaves the clutch
    released.
- **What the R0 car carries, and nothing else** (the flight controller is not in it):
  1. **channel 210**: the car's own reading of the setup item `WING_1`, through `ac.getSetupValue` (SDK `lib.lua:8824-8828`; B's
     scratch `tools/lib.lua`). It reads −999 when the item gives no reading.
     - The value is also logged once at the start: "WING_1 reads …".
  2. **two test switches**, read once from `t180_flight_test.txt` in the car's `data/`, as the pace sweep's file is read:
     - `press_flight = n`: in flight n, the clutch (the turbine's pedal) is fully pressed from `press_at_s` for `press_s`;
     - `burst_flight = m`: in flight m, the gas is held at 0 through the flight except from `burst_at_s` for `burst_s`, where it
       is 1. P's L-S1 pattern: off, a burst, off.
     - Defaults: press at 0.05 s for 0.30 s; burst at 0.10 s for 0.15 s.
     - Refused, with a warning in the log and no switch acting: the press and the burst in one flight, an unknown or repeated key,
       a flight outside 1 to 50 or not whole, a start outside 0 to 2 s, a length outside 0.02 to 1 s, or no flight named.
     - Flights are counted from 1 in the order the driver enters them. A bounce is not a flight, because it is on no air row.
     - The AC log gets one line at each flight's start (row, km/h), one when a switch acts, and one at its end.
- **The file for the R0 runs** (for E): `C:\consonance-scratch\c-l286\tests\t180_flight_test.r0.txt`.
  - It is for the ladder's jump, 4 laps:
    - flights 1 and 4 untouched;
    - **flight 2: a clutch press from 0.05 s for 0.25 s**, ending before run 8's 0.32 s flight lands;
    - **flight 3: a gas burst from 0.05 s for 0.15 s**, with the gas at 0 through the rest of that flight.
  - checked: it parses to exactly that (`evidence/r0_testfile_parse.txt`).
  - Copy it into the car's `data/` as `t180_flight_test.txt` for the R0 and R0b run. Take it out for R1's two runs, which are
    the switches off, at 6 and at −3.

## 1. The hook (provisional, until B's)

The ruling has B give the hook in the run-up car's hand-back. That hand-back is not filed yet, so the R0 car carries the smallest
hook I could make in my copy of B's parts:
- **`20_driver.lua`: one line.** The profile driver's last return goes through the part (`flightStep`), with the row, the in-flight
  flag and the driver's three commands.
  - The part returns the three commands. Only the gas can change, and only in a burst flight.
- **`40_update.lua`: two lines.** After the owned controls and the published commands, `flightApply` writes the clutch (1 unless a
  press is acting) and channel 210. So the part has the last word on both each step.
- **`00_header.lua`: two comment lines** naming the part.
- checked: the assembled script against B's `src.pb` differs by 78 lines, 77 added and 1 replaced (the return). My copy of B's
  `assemble_script.js` adds `30_flight` between the driver and update parts, and nothing else.
- **When B's run-up car is filed, the R0 car is rebuilt on it, with B's hook in place of mine.** R0 runs after run 9, at lip speeds
  in the window, so it needs the run-up fix.

## 2. Checks (each gated on tasklist in the same command; 0 AC processes each time)

- **The module, red first:** `node tools/flighttest.js <file>`, under B's `lua51.js`, with the expected values written by hand.
  - Against an empty stub: **15 of 66**, rc 1 (`evidence/flighttest_red_stub.txt`). The 15 that pass are refusal checks, which a
    missing function satisfies trivially; each missing function counts a failure.
  - Against `t180_flight.lua`: **48 of 48**, rc 0 (`flighttest_green.txt`).
- **The part, red first, under LuaJIT** (E's `luarun.ps1`, OBS's `lua51.dll`, loaded read-only): `tools/parttest.lua` runs the
  part with its module, with AC's globals stubbed.
  - It steps three flights: the press in flight 1, the burst in flight 2, nothing in flight 3.
  - Then a held step between flights, and no file, a refused file and no `WING_1` item.
  - Against an empty part: **8 of 18** (`evidence/parttest_red_stub.txt`). Against the part: **18 of 18** (`parttest_green.txt`).
- **Syntax:**
  - B's `parseall.js` parses the assembled script, the module, `t180_profile.lua` and the part: 4 of 4.
  - **LuaJIT compiles** the assembled script, the module and `t180_profile.lua` (`evidence/luajit_compile.txt`).
- **Not checked, because only AC can show them:** that `ac.getSetupValue('WING_1')` gives an AI car a reading, and that a written
  clutch of 0 reaches `script.lua`'s turbine law (`:223-227`, `:240`) on car 1.
  - R0 shows both: channel 210 against the set value, and the press flight's clutch, gas and turbine columns. **If 210 reads −999
    or the clutch column stays 1 in flight 2, the R0 car has failed** and nothing after it is run.

## 3. For E (the order's runs, and the recorder)

- **Run order, as ruled:** run 9 (B's run-up car); then R0, R0b and R1 on the ladder's jump at 6 and at −3; then R2 with the
  controller. R4 waits for L-S4's driven line.
- **The recorder needs channel 210** beside 200 to 209, 8 and 9. The record's own clutch and gas columns show the switches acting.
- **Also worth recording: channel 12**, the afterburner's throttle (`script.lua:254`). A full press should light it (`:240`, at
  "Afterburner Level"/10). Whether the AI's car reads that level as 10 is not known, and channel 12 shows it.
- **Channel 9 reads 0.6 of the applied core force** in a straight flight (my design note §7): divide by 0.6 for the force.
- **The stabilizer at −3 for R1:** route A of my design note §4, a copy of this car with `aero.ini` `[WING_1] ANGLE=-3`. Its §4
  questions are yours.

## 4. Left, and the scratch

- In `C:\consonance-scratch\c-l286\`:
  - `src.c/`, my copy of B's `src.pb` with the part, the module and the hook;
  - `tools/`, copies of B's `lua51.js`, `parseall.js`, `assemble_script.js` (with the one added part), `sweeptest.js` and
    `selftest.js`, plus my `flighttest.js` and `parttest.lua`;
  - `carout-r0/`, `tests/` and `evidence/`;
  - `stub_flight.lua`, `stub_part.lua`, `parttest_red.lua` and `compile_check.lua`, the red runs and the compile wrapper.
- Nothing is in AC's folders, nothing was placed, no process was left running, and B's scratch was only read and copied from.

BASE: none in a repository (the work is in my scratch copy of B's `src.pb`; the room changed only by this hand-back)
