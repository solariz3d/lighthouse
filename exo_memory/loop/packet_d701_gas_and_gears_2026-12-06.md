# D701: which gas the engine takes, the writer's downshift, then the law (2026-12-06 16:3x, D)

TIER: check it — seen at once: yes; cheap to undo: yes (a read, an offline writer fix, offline law work, AC runs under the D693 gates)
LAP: D701

The map is the librarian's, not restated here: `exo_memory/librarian/2026-12-06.md` "16:29". The chair's division follows.

| # | Owner | What | Starts |
|---|---|---|---|
| 0 | C | **Step 0, the non-builder read, no AC.** Does CSP's `ac.overrideGasInput` bypass AC's pedal filter, and which value does the physics take: the written p201 or AC's gas column? Use the CSP docs or lib.lua, plus the D700 records' columns. If the engine takes the filtered column, every gas law needs to lead it by about 0.7 s. You may say "do not build". | now |
| 1 | O | The writer's downshift (`t180_inp_writer.lua` :49-59). Add a road-speed or over-rev check, so no downshift lands the engine past its limit; the 2 -> 1 at 105 km/h is the case. Test first, offline. Leave the gas path (:48) alone until step 0 rules. | now |
| 2 | B | (a) Now, offline: the park that never fires in the pit lane (v5h controller :385, `stuck()` zeroes its timers while `car.isInPitlane`). (b) After step 0: the gas lead and the wheelspin trigger (below 6° of slip). (c) Fifth: the bank's yaw (inferred). Register each before E runs it. | (a) now; (b) after C |
| 3 | E | AC runs on B's GO, under the D693 gates and his idle. | on GO |
| 4 | P | Lands one piece at a time on the chair's order. O's writer fix lands before B's gas law is tuned: they meet at the gas value. | on order |

## Standing
- One acs.exe at a time; his 5 min idle; SAME restore. Lap data under `C:\consonance-scratch\`; nothing on G:. Labels only in committed files.
- The slip cap must later follow his drift targets (librarian 16:1x).
- One non-author read per build, BLOCKING only. No busywork.
