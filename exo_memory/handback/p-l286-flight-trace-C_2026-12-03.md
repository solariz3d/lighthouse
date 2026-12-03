# L286 flight trace (pane C, L): the R0 car's flight part now traces every flight at the physics rate and writes it to the AC log under T180FLT. One flight's 169 rows, from the LuaJIT part test, are shown below. The R0 press now ends at 0.16 s

Seat: pane C (seat 0845a868, L). It answers the chair's order of 2026-12-03T12:30:25Z, "Ruled 06:3x: three things before the jump
runs", item 2 (packet `loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md`, librarian 9fc9720), and the flag beside it.
- TIER: check it (a local car folder; one flight's rows shown).
- **No car code is in this file or in any repo.** The part and the car are in my scratch, `C:\consonance-scratch\c-l286\`.
  The evidence folder beside this file holds test output only.
- **Not yet carried by any run.** B reads the part before any car carries it.

## 0. The answer first

- **The trace is in the R0 car:** `C:\consonance-scratch\c-l286\carout-r0\b_d691_t180_ai\`. It is in the flight part
  (`src.c/parts/30_flight.lua`, now 168 lines) and its module (`src.c/t180_flight.lua`). It is on in every car built from them,
  with or without a test file.
  - checked: a sha256 compare of the two trees against B's put-back car (141 files against 142) differs in the same two files as
    before (`tree_diff_trace.txt`):
    - `data/script_opponent.lua`, now 89205b192fe2b84d;
    - `data/t180_flight.lua`, now 7c113c018408bee4.
- **The rate is one row each physics step.**
  - checked: `script.lua:183` gives the step as 333 Hz.
  - checked: in the test, steps of 0.003 s give 333 rows a second; the order asks for at least 100.
  - inferred: in AC the rate is the car script's step, 333 Hz by that comment. The first R0 trace shows it in its t_s column.
- **The span:**
  - **Start:** the flight's first step, so t_s = 0 is the step the driver enters the flight (209 at 4).
  - **End**, whichever comes first:
    - 0.25 s after the first step with a wheel hub within 0.45 m of a surface **once the flight has ended**. 0.45 m is the
      driver's own contact rule.
    - 3 s (the tow's).
    - a step the driver does not reach (held, put back).
    - the next flight's start.
  - The end line names which one it was.
  - **So the trace runs past the CSV's last air row to the contact** whether or not 209 leaves 4 at that row (ruling item 3,
    B's to answer). Read together, the start/end log lines and the trace's `contact_t` show how far apart the two are.
- **Written to the AC log at the trace's end**, every line starting `T180FLT <flight n> `:
  - one `head` line: the row, km/h, the WING_1 reading, which switch acted (press / burst / none) and the column names;
  - one line a row;
  - one `end` line: the row count, the reason, and `contact_t`.
  - It uses the same `ac.log` that writes the tow lines E's scorer already reads.
- **Columns:** `t_s,pitch_deg,q_dps,path_deg,h_m,hub_m,load_n,clutch,gas,ch8,ch12`. A reading the script cannot take prints `na`.
  - **t_s:** time from the flight's first step.
  - **pitch_deg:** the nose above the horizontal, in the world.
  - **q_dps:** the change in pitch_deg since the step before, ÷ dt. It is the angle's rate, as in P's table, not a body-axis rate.
  - **path_deg:** the velocity above the horizontal. Body − path is pitch_deg − path_deg.
  - **h_m:** the car's point over the road, straight down.
  - **hub_m:** the lowest wheel hub over a surface, along the car's down axis, within 2 m. The driver's contact ray is the same,
    at 0.45 m.
  - **load_n:** the four wheels' load summed.
  - **clutch and gas:** as written to the car this step, after the switches.
  - **ch8 and ch12:** the turbine's throttle and the burner, explained below.
  - **Two columns past the order's list:**
    - hub_m marks the contact the trace ends on;
    - load_n settles an open question from my flight read: `script.lua:214-215` halves the jet's throttle when the four
      loads sum to 0, and the AI's tyres are forceless (the R0 car's `script_opponent.lua:1114`, the head's line). inferred: on car 1 the loads may read 0 on the
      ground too, which would halve the jet everywhere. The trace shows it on its first run.
- **Channels 8 and 12 sit on the row of the controls they answer.**
  - checked: `script.lua:188-189` runs the AI's update first; the if closes at `:212` and the turbine runs after it (`:214-254`, writing 8 at `:250` and 12
    at `:254`).
  - So each row's 8 and 12 are read on the next step: the turbine's answer to that row's own clutch and gas.
  - The test checks this: a mutant that read them on the row's own step was caught.
  - inferred: the script can read back channels the car's script wrote (same `Data`). An unreadable channel prints `na`.

## 1. One flight's rows (from the LuaJIT part test; evidence `trace_one_flight.txt`, all 171 lines)

**The test's stub world, not AC:**
- the nose falls at 40°/s from +1° and the car falls at 4 g from 2 m;
- the air rows end at 0.20 s;
- a hub reaches 0.45 m at 0.2524 s;
- a stand-in for script.lua's turbine writes 8 and 12 after the part;
- the test file presses from the lip for 0.16 s.

```
T180FLT 1 head row=100 kmh=800.0 wing=6 test=press cols=t_s,pitch_deg,q_dps,path_deg,h_m,hub_m,load_n,clutch,gas,ch8,ch12
T180FLT 1 0.0000,1.00,-40.0,-0.00,2.000,1.700,0,0.00,0.70,1.000,1.000
T180FLT 1 0.0030,0.88,-40.0,-0.03,2.000,1.700,0,0.00,0.70,1.000,1.000
...
T180FLT 1 0.1590,-5.36,-40.0,-1.61,1.504,1.204,0,0.00,0.70,1.000,1.000      last pressed row
T180FLT 1 0.1620,-5.48,-40.0,-1.64,1.485,1.185,0,1.00,0.70,0.200,0.000      released; 8 and 12 follow on the same row
...
T180FLT 1 0.1980,-6.92,-40.0,-2.00,1.231,0.931,0,1.00,0.70,0.200,0.000      the last air row's step
T180FLT 1 0.2010,-7.04,-40.0,-2.03,1.207,0.907,0,1.00,0.70,0.200,0.000      the flight has ended; the trace runs on
...
T180FLT 1 0.2550,-9.20,-40.0,-2.58,0.724,0.424,8000,1.00,0.70,0.200,0.000   contact: first hub under 0.45 m
T180FLT 1 0.2700,-9.68,0.0,0.00,0.600,0.300,8000,1.00,0.70,0.200,0.000      landed (the stub stops the nose)
...
T180FLT 1 0.5040,-9.68,0.0,0.00,0.600,0.300,8000,1.00,0.70,0.200,0.000
T180FLT 1 end rows=169 reason=contact contact_t=0.2550
```

The words after the rows are mine, not the log's.

## 2. The flag: the R0 press now ends at 0.16 s (my decision)

- **Old:** the R0 file pressed from 0.05 s for 0.25 s, to 0.30 s. The librarian's arithmetic puts contact at 0.315 to 0.323 s, so
  the press ended 0.015 s before it. My design's controller releases 0.15 s before contact.
- **New:** `tests\t180_flight_test.r0.txt` presses **from 0.00 s for 0.16 s**. That releases 0.155 s before the earliest predicted
  contact, as the controller would, so flight 2 lands with no press acting.
  - checked: it parses to exactly that (`r0_testfile_parse_trace.txt`).
  - The burst is unchanged: flight 3, 0.05 s for 0.15 s, ending at 0.20 s.
- **Why:**
  - R0 asks which way a press turns the nose in the air. At 333 rows a second the answer is in q_dps during the press and after
    it, against flights 1 and 4 at the same t_s. It does not need the press to reach the ground.
  - A press still acting at contact lands the car nose-down at full jet. That mixes the landing into the sign, and risks the run
    before flight 3's burst.
  - Starting at the lip gives back most of the length lost at the end.
  - A press ending at 0.16 s is also unaffected if 209 leaves 4 at the last air row (about 0.25 s).
- **The cost:** a shorter press gives a smaller response than 0.25 s would.
- **Registered before the run** (it adds to R0's line, it does not change it):
  - "If flight 2's rows show the clutch at 0 and channel 8 no higher than flight 1's at the same t_s, a written clutch does not
    reach car 1's turbine, and R0 has failed."
  - "If channel 8 rises and q_dps in flight 2 is not lower than flights 1 and 4 at the same t_s, from 0.05 s to the contact, the
    press does not turn the nose down, and §2 of my design is rebuilt before anything else."

## 3. Checks (each gated on tasklist in the same command; 0 AC processes each time)

- **The module, red first** (`node tools/flighttest.js`, B's `lua51.js`): 19 new checks for the constants, the pitch, the path,
  the rate and the row's text, with the expected values worked by hand.
  - Against the R0 module: **48 of 82** (`flighttest_trace_red.txt`). Each missing function counts its own failure.
  - Against the new module: **67 of 67** (`flighttest_trace_green.txt`).
- **The part, red first, under LuaJIT** (E's `luarun.ps1`): `tools/parttest.lua` now runs a moving stub world.
  - 26 new checks:
    - the rows' count, rate and columns;
    - each column against the stub, row by row;
    - the clutch and gas written;
    - 8 and 12 aligned to their row;
    - the run past the flight's end to the contact, and the end line;
    - the burst flight's gas;
    - the held, cap and next-flight ends;
    - `na` channels;
    - no trace with no flight.
  - Against the R0 part: **19 of 44** (`parttest_trace_red.txt`).
    - The column checks first passed on an empty trace, so they now require rows (that run was 29 of 44).
  - Against the new part: **44 of 44** (`parttest_trace_green.txt`).
- **Hand mutants of the trace:** applied 8 / caught 7 / NOT APPLIED 0 (`trace_mutants.txt`, `tools/trace_mutants.js`).
  - The one missed writes the press value in place of the clutch written. It is equivalent: the part writes the one to the other
    on the line before.
  - This is not the tier's harness, which "check it" does not ask for. It only shows that the new checks can fail.
- **Syntax:** B's `parseall.js` parses 4 of 4. **LuaJIT compiles** the assembled script, the module and `t180_profile.lua`
  (`luajit_compile_trace.txt`).
- **Not checked, only AC can show:**
  - that AC steps the script at 333 Hz;
  - that ac.log takes about 170 lines in one step at a flight's end without dropping any;
  - that channels 8 and 12 read back.
  - The end line's `rows=` against the row lines counted in the log shows the second: **E's scorer should refuse a trace whose
    count differs.** A stall at a flight's end would show in the next rows' t_s steps.

## 4. Corrections, mine

- **My first test was wrong.** I wrote the expected rate as `landed and 0 or (atLanding and nil or -40)`. In Lua that gives −40 on
  the landing row, never nothing, so the test failed against a correct trace. Every row read −40 or 0 as it should
  (`trace_one_flight.txt`). The expectation is now written out branch by branch.
- **B's `lua51.js` has no `math.asin`.** The angles use `atan2(y, √(x²+z²))`, which is the same angle and is in Lua 5.1 and
  LuaJIT both.

## 5. The hook, and B

- **The hook is still mine, provisional.** One line changed in it: `flightApply(dt)`, so the trace has the step's length.
  - checked: the assembled script differs from the R0 car's by 111 lines (`diff` of the two).
- B's run-up car hand-back is filed (`p-l286-runup-B_2026-12-03.md`, room f2c3b28db). It gives no hook and no read of the part. So
  the R0 car is not yet rebuilt on it; that stays as before, when B's read is in.

BASE: none in a repository (the work is in my scratch copy of B's `src.pb`; the room changed only by this hand-back and its evidence)
