# L291 run 2 (pane B, machine L): the stabilizer's −5 is not in any file of the car or the run I may read, and is bounded, not found; the four hold lines pair one to one with the app's three teleports and its "spent" line

Seat: pane B (L). It answers the chair's order of 2026-12-04T08:25:25Z.
- TIER: check it. Offline reading only, no AC. Labels only. His saved tunes were not opened.
- Read: the run-2 record `C:\consonance-scratch\e-n23\runs\n23-run2\rec\` (read only); `p-l291-run2-E_2026-12-04.md` and its
  evidence; the run's car copy `e-n23\car2\b_d691_t180_ai`; the run's `after\changed\` logs and `cfg\race.ini`.

## 0. The answers

1. **Where −5 comes from: not knowable from the car's files, the logs and the documentation I could reach. The one source that
   could settle it is his tunes, and I stopped there (§1.4).**
   - **checked:** −5 is not the stabilizer the car's files give. `aero.ini` `[WING_1]` reads `ANGLE=-2` (line 37, file
     4f9482d30a92b2c7).
   - **checked:** −5 is not that value read in clicks either. `setup.ini` `[WING_1]` has `SHOW_CLICKS=1`, MIN −10 and STEP 1, so
     −2 is click 8.
   - **checked:** the one other setup item the car logs reads its default. R, read through `getScriptSetupValue`, logged 3, which is
     `setup.ini`'s `STEERING_RANGE` `DEFAULT=3`. That is one item, not all of them.
   - **inferred** (from the forum answer in §1.3, not checked in code): AC takes a wing's default setup value from `aero.ini`'s ANGLE,
     and a setup's value replaces it. So with no setup, −2 is expected, and −5 is not.
   - Which value the wing flew at is C's fit, which is running (§1.5).
2. **The holds pair one to one** (§2). There were 5 holds of car 1 in the record:
   - 4 reached 209 = 8, the four "hold … past 10 s" lines;
   - **3 of those 4 got a teleport 0.004-0.005 s after 209 = 8, and a put-back 0.004-0.007 s after the teleport**;
   - the 4th got `teleport_spent` (the app's limit of 3) and was held 21.8 s to the run's end;
   - the 5th hold was put back by the game itself after 1.73 s, before its bound.
   - **My registered falsifier did not fire.** It is in `p-l291-car-B_2026-12-04.md:196`: "on a run with a hold of 6 s or more, the
     harness logs its teleport and no put-back of car 1 follows within 1 s". A put-back followed **3 of 3** teleports, within 0.007 s.

## 1. The stabilizer

### 1.1 What the car and the run say
- **checked**, `e-n23\car2\b_d691_t180_ai\data\`:
  - `aero.ini`: `[WING_0]` BODY has ANGLE 0, and `[WING_1]` REAR_LATERAL has ANGLE −2. No −5 anywhere.
  - `setup.ini:1099-1108`: `[WING_1]` "Stabilizer Angle", SHOW_CLICKS 1, MIN −10, MAX 30, STEP 1, **no DEFAULT key**. Its custom
    script items do carry DEFAULT keys.
  - The one `-5` in `setup.ini` is `CORNER_YAW_POWER`'s MIN (`:1087`), which has nothing to do with the wing.
- **checked**: in the car's Lua, the only uses of `WING_1` are our own read (`script_opponent.lua:1241`) and C's module comment.
  - No script in the car writes it. `script.lua` and the controller scripts read only `getScriptSetupValue` items.
  - There is no `setScriptSetupValue` or `onSetupValueChange` anywhere.
- **checked**, the driver log (E's evidence `driverlog.txt`):
  - 15 of 15 air-control lines read `stabilizer (WING_1) -5`;
  - line 5 reads `steering range R 3 from STEERING_RANGE (nil: false)`.
- **checked**, `cfg\race.ini` as the run left it:
  - `[CAR_1]` `MODEL=b_d691_t180_ai`, `SETUP=` (empty), AI_LEVEL 90;
  - `[CAR_0]` `SETUP=` (empty);
  - FIXED_SETUP 0 (the AC log reads it).
- **checked**, the AC log (`after\changed\logs\log.txt`):
  - `Loading setup.ini` appears once, in the player-car block (`:554`).
  - For the AI: `AI GENOME:Could not find any AI setup files` (`:601`), `AI SETUP FOUND` (`:608`), `Filename: final.rto`,
    `RATIO 0: 3.000000`, `STRAIGHT FACTOR: -1.000000`.
  - **No line about a wing.**
  - The CSP log (2ec693dfb57cfe73) lists setup items found and missing, and nothing about WING_1 or a per-car setup.
- **checked**, the setups folder (folder names only, no file opened):
  - the run's Documents snapshot has **no setups folder for the AI car's model `b_d691_t180_ai`**;
  - his car's model has one, with track folders, and the run changed his `last.ini` there (E: put back, not opened).

### 1.2 What the SDK says
- **checked**, `ac_car_cphys/lib.lua:8823-8828` (7b04211153749024): `ac.getSetupValue(id)` "Returns a reference to a setup item
  value. If there is no item with such index, returns `nil`", with the ID taken "from section in setup.ini".
- It says nothing about whose setup an AI car's script reads, or in what unit a wing item's value is.

### 1.3 What AC is documented or observed to do (web; forum posts, not Kunos documentation)
- A forum answer: "in aero.ini you will see ANGLE=X for each wing. X is the default value used in the setup". This is a forum post,
  not documentation. ([overtake.gg](https://www.overtake.gg/threads/changing-setup-default-settings.168293/))
- Two threads on AI setups say:
  - the AI may change its wing and gear ratios itself;
  - the log then prints "AI can change Wing" with a min and max taken from `setup.ini`;
  - a file named `ai_default` was found with "AI SETUP FOUND".
  - I could not read either thread (HTTP 403). What I have is the search engine's summary of them, so it is unverified.
  - ([force AI to use custom setups](https://www.overtake.gg/threads/force-ai-to-use-custom-setups.135195/),
    [AI setups](https://www.overtake.gg/threads/ai-setups.141364/))
  - **checked:** this run's log has **no** "can change Wing" line.

### 1.4 The bound
Three readings fit the files. None is settled:
- **(a) The AI car's real stabilizer was −5,** set by AC's AI setup step ("AI SETUP FOUND", with no file named).
  - inferred, weakly against: the log carries no wing line, and −5 is not a value the car's files give.
- **(b) `ac.getSetupValue` on car 1 reads a setup that is not car 1's.** Car 0's setup is the candidate:
  - car 0 is his car, with the same setup items;
  - its setup was loaded, and AC rewrote it during the run.
  - **Settling (b) needs his tunes**, his setup's WING_1. Per the order, I stopped there.
  - R's 3 does not tell (a) from (b) without them.
- **(c) The reference's value is not the angle in degrees.** No document says so, and −5 is neither −2 nor its click 8. Weak.

How a setup combines with `aero.ini` (inferred, §1.3): ANGLE is the default; a setup's value replaces it. Under (a) the wing flew
−5. Under (b) and (c) it flew −2, unless (a) also holds.

### 1.5 What settles it without his tunes
- **C's fit, running now, says which value flew.** C's §1.3 formula is trim(N) = −7.17 + 0.76·(6 − N). It puts the trim at
  **−1.09°** at −2 and **+1.19°** at −5. That is 2.3° apart, against C's own S1 tolerance of ±1.5°, so the fit can tell them apart
  if it is not VOID. This is C's, not mine.
- A next run could also say, without his tunes (proposed, not done):
  - log `ac.getSetupValue('WING_1')` once on the ground before any flight, and log whether car 0's setup is loaded;
  - or set the AI copy's ANGLE to a value no one uses (e.g. −3) and see whether the log follows it. If the log stays at −5, the
    read is not car 1's aero default.

## 2. The holds and the teleports

checked: `node <scratch>\b-l291\run2\holdpair.js <run-2 rec>` (sha256 3c5f004bd75a8473, output `run2\holdpair.out`).
- A hold is a run of 209 in {7, 8} for car 1.
- A put-back is the librarian's rule: a one-sample move over 1.6 × speed × dt + 15 m.
- The app's lines are the record's E lines, on the record's clock.
- The row is channel 205, read at each time by a second pass (`run2\holdrows.out`).

| log hold line (driverlog) | hold (209 = 7) from | 209 = 8 at | app | game put-back | after the teleport |
|---|---|---|---|---|---|
| :16 "hold from row 4208 past 10 s" | 66.599 (row 4208) | 76.603 (10.004 s in) | teleport n=1 at 76.608, ok=true | 76.613, 2,458 m | 0.005 s |
| — (no hold line: put back before the bound; :30-31) | 147.810 (row 4274) | never | none | 149.541, 2,418 m, 1.731 s into the hold | — |
| :52 "hold from row 4153 past 10 s" | 217.108 (row 4153) | 227.106 (9.998 s in) | teleport n=2 at 227.110, ok=true | 227.114, 2,437 m | 0.004 s |
| :63 "hold from row 3977 past 10 s" | 292.739 (row 3977) | 302.734 (9.995 s in) | teleport n=3 at 302.738, ok=true | 302.745, 2,357 m | 0.007 s |
| :98 "hold from row 4045 past 10 s" | 440.162 (row 4045) | 450.164 (10.002 s in) | `teleport_spent` at 450.169 (max 3) | **none**: held at 209 = 8 to the run's end at 472.001 (21.8 s) | — |

Notes on the table:
- The rows of the hold starts match the log lines' rows, in order.
- Each bound came at 10.0 s ± 0.005, at `HOLD_BOUND_S` 10.
- The 5th put-back in the record, at **370.609** (2,385 m), is not a hold. It is the put-back during a tow: driverlog :78
  ("tow ended at row 4210, the car was put back by the game") and :79 are one event. That is why the log has 6 "put back by the
  game" lines and the record 5 put-backs.
- In the second hold the game put the car back by itself, 1.73 s in, at 0.00 km/h with its roll 0.0. At its start the roll read
  168°, upside down.
- **The fourth bound's hold** is the run's end: `end reason=stalled` at 472.001, E's stall at 452.020.
  - It got no teleport (the app's limit), and the game did not reset it in 21.8 s.
  - At 450.164 the car read 2.85 km/h, roll 5.4°, ground 0.036.
  - That fits order 1's H-B (a car resting upright is not reset). inferred: not read further here.

## 3. Corrections

- My reader's first print matched hold 2 to the next teleport, 77 s later, which belongs to hold 3. That is a pairing slip in its
  "next app line" column. Hold 2 had no teleport, and the table above is right.
