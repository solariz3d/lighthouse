# L296 piece 5: instruments for his jump inputs, and the jack charge from his session files (pane P, machine L, 2026-12-05)

This answers the chair's L296 piece 5 (09:42:37Z, BASE de6273a8a) and its same-lap charge addition (09:47:58Z, BASE 1ba27983b). Tier: check
it. Offline.
- **AC:** I ran nothing while acs.exe ran. Every run below followed 10:09:33Z, when AC had closed.
- **Untouched:** the installed Jump practice app (`apps/lua/jump_practice`, `jump_practice.lua` sha256 d259575a46d72d24…) was not
  changed. His files were copied to scratch before any read.
- **Labels:** the track is L-S2, and his session files are named here by their time stamp only.

**His words.**
- 03:40: "make sure you have instruments to measure the jump jacks and the turbine override".
- 03:41: "can you record my jump jacks and the turbine once i make the run".
- 03:46: "you need to see the charge power of the jump jacks or its useless knowing when i pressed it".

**Sources:**
- His 29 session files: `Documents\Assetto Corsa\jump_practice\` (OneDrive Documents), 03:49-04:08. Copied to
  `C:\consonance-scratch\p-l296i\his\`, with their sha256 list in `p-l296i\his.sha256`.
- His two L-S1 replays, copied to `p-l296i\rep\`.
- His car's jack script: B's read-only extract of his installed `data.acd`, at `C:\consonance-scratch\b-l286\acd\installed_data\`.

## 0. The answers

**1. The jack charge, per jump and per corner, prints from his session files** (`jp_read.js`, the section "CHARGE AT RELEASE"; the
per-frame charge per corner goes to `jack_charge_frames.csv` with `--csv`).

His 29 files hold 65 jump lines. Five jack presses were recorded (corrected from "six", §3), all on the "all" button, so every corner had
the same charge. Three of them fired before a jump the app closed (the per-pass read is §6):

| session | lip (s) | km/h at the lip | each corner's charge at release | release before the lip | held | drive (charge / 10) | kick measured (m/s) | B's model of his jack at that hold (m/s) |
|---|---|---|---|---|---|---|---|---|
| 035024 | 65.95 | 454 | **0.237** | 0.072 s | 0.475 s | 24 ms | **6.91** | 8.95 |
| 040110 | 70.15 | 444 | **0.234** | 0.068 s | 0.468 s | 23 ms | **7.12** | 8.95 |
| 040223 | 66.08 | 454 | **0.251** | 0.067 s | 0.502 s | 25 ms | **8.96** | 9.46 |

- **The other two presses fired on big-jump passes the app never closed** (corrected, §3 and §6).
  - 035620 and 040351 (held 0.255 and 0.252 s, charge 0.128 and 0.126) end their files about 3.4 s after the release, with no landing written.
    The S rows show each car past the lip and falling. inferred: he restarted before he landed, and a flight with no landing writes no J or F lines.
- **The three flights:** each has 1.47-1.57 s of air and a top of 8.7-9.8 m over the lip.
  - They land at 461, 388 and 191 km/h, with the nose at −16°, −7° and −42°.
- **His car's charge does not set the push's force** (see 2). In his car, 0.23-0.25 of charge drives the jacks for 23-25 ms at full force.
  The release comes 67-72 ms before the lip, so the drive ends 42-49 ms before the lip.

**2. His player car's law: the same charge, a different force.** checked: his installed `data.acd` is sha256 310923234c261cf6…, dated
2026-03-02. That is the file B extracted on 12-03 (`p-l286-driver-B` records the same sha). In the extract:
- **The charge, the same as the head's:**
  - `script_jumpjack.lua:82`: while a corner's button is held, charge = min(charge + dt / 2, 1). The 2 s is written into the line; there is
    no chargeTime parameter.
  - `:158`: after release it drains at 10 per s, and the jack is active until the charge reaches 0.
- **The force, unlike the head's:** `:110` fires at **60,000 × charge^0.001**, which is full force for any charge above 0. The head's
  `:288` is 60,000 × charge.
  - So in his car "the charge power" is how long the jack drives (charge / 10 s), not how hard it pushes. That answers his 03:46 in his
    car's terms.
- **The buttons to the corners:** his `script_controls.lua:42-45` is the same as the AI copy's `:107-110`.
  - FL: front, right, all. FR: front, left, all. RL: rear, right, all. RR: rear, left, all.
- **His bindings, from the files' headers:** left, right and all are bound to his gamepad; front and rear are unbound.

**3. The kick against B's model: one of three agrees.** B's `hissim.js` is a line-for-line model of his v0.12.0 jack (the push on the ground
spring). Run unchanged at each jump's hold, with the ground ending at the lip, it gives:
- 8.95, 8.95 and 9.46 m/s, against the 6.91, 7.12 and 8.96 measured (the app's J line, the kickdetect method).
- The model reads 1.30, 1.26 and 1.06 × the measured kick.
- **040223 agrees** within the model's own time-step sensitivity. B names that sensitivity, and I measured it at 0.43 m/s: a 2 s and a 3 s
  hold, both at full charge, give 17.47 and 17.04 (see 6).
- **035024 and 040110 read 2.0 and 1.8 m/s under it.**
- **None is inside B's registered band (3.6-5.8 m/s).** That band was registered for the AI copy's jack with a 0.51 m rod, a different law
  and rod from his car's. inferred: it is not his car's band.
- B's hand-back already names this model's weak point: "My model does not reproduce his kick." At 0.25 of charge it is nearer than B's
  7.8-10.6 against 4.1-6.3, but it still reads high on two of three.

**4. The turbine and the stabilizer print as time series.**
- **WITHDRAWN (§8; 8b9680741, ed6cfe555): this "turbine" line is the CLUTCH CHANNEL, not his override.** His override is the burner,
  `__EXT_LIGHT_B` on his LB, which 0.1.0 did not record. The clutch channel is his car's corner control (`1 - Data.clutch`,
  `script_wheelsteerctrlr.lua:187`), which also feeds the turbine through `CORNER_TURBINE_ON_CLUTCH` (`script.lua:46`, `:240`).
  The figures below are kept, as a print of the clutch channel.
- **The turbine:** 1 − `car.clutch`, his "Turbine on Clutch".
  - Per frame on the F lines (about 240 per s: 114 frames from 035024's down edge to its up edge, 0.475 s; corrected from 118, §3), and every 0.1 s on the S lines elsewhere.
  - It is in on 72-1,933 samples a file, and every file reaches 1.00.
  - **On the three jack jumps it came in only on the run-up, 1.45 s to 0.89 s before the lip, and it was out in the air (0.00).**
  - On the 16 m flights at about 440-460 km/h (the ones with no press), it was at 1.00 in the air.
- **The stabilizer (`WING_1`, the spinner "Stabilizer Angle", −10 to 30, step 1):**
  - it reads 6 or −5 at a file's start;
  - it was changed in two sessions: 6 → −4, −5, −5 (034948) and 6 → −5 (035730);
  - each file's `setup_ini` reads `na`, because he loaded no tune while the app ran.

**5. The replay fallback carries none of the three.** checked: `acreplay.js` (sha256 79883aab0fb4c0e7) `parseReplay` then `extractCar(rp,
0)` on copies of both of his L-S1 replays (version 16, 30 ms frames; 7,318 and 2,565 frames of his car; its ID named here before was
  taken out in §8's commit).
- extractCar returns position, the wheel quad, tilt, heading, speed, odometer and lap time. It has no input channel.
- Neither file has the blackbox telemetry tail. Its last 8 bytes are not `BBX1`, and `telemetry` is null.
- The tail's schema 6 would carry turbine rpm, thrust, afterburner and a switch bitmask, but it is absent from both replays.
- So a replay shows a jack only through the car's motion at 30 ms, and the turbine and the stabilizer not at all.

## 1. What the app does and does not record (from its source, and from running it off AC)

- **The buttons, not the jacks.** The jack's charge and firing are the car script's locals, so the charge here is computed from the button
  edges by his car's law.
  - The edges are frame-exact: about 4 ms at his frame rate, which is ±0.002 of charge.
  - The car's script steps at the physics rate, and the app sees the button at the graphics frame.
- **The F lines** (every frame) are written only from 3 s before a take-off to 1 s after its landing. The B lines (button edges) and the S
  lines (0.1 s) cover the whole session.
- **The app writes on a flush** every 10 s, at each landing, and at each new session.
  - So the last stretch of the last session before AC closes, up to 10 s, is not written.
  - A flight that never lands writes no J or F lines. That is the case for the two unclosed passes in §6.
  - This is for a later app change, only with AC closed and his word. The installed app is untouched.

## 2. The reader and its test

`C:\consonance-scratch\p-l296i\`:
- **`jp_read.js`** (sha256 f03a68b6041f3a57) prints, from one session file:
  - the jack presses;
  - each corner's charge series;
  - the turbine pedal and the stabilizer;
  - the jump lines;
  - the per-jump charge at release.
  - `--csv <dir>` writes the series.
- **`jp_charge.js`** (a438991d2b85273d) holds his car's law: the per-frame charge (edge-exact, and integrated frame by frame from the F
  lines' button bits), the per-jump charge at release, and the call to `hissim.js`.
- **`jp_read.test.js`** (e6329190309cc7e5), with `appsim.lua.txt` (7d9c4bd0fd8eb674):
  - It runs the **installed app's own source** (d259575a…) under LuaJIT off AC, through the driver repo's `harness/tools/luarun.ps1`,
    with the SDK stubbed.
  - It drives a scripted 15 s session: "all" held 1.0-2.2 s, a take-off at 2.3 s, the turbine at 0.8 for 2.6-3.1 s, "front" held 3.0-3.3
    s, a tune loaded at 4.5 s and the stabilizer 5 → 4 at 5.0 s.
  - The reader must recover each of those from the file the app writes, and it must give the charge per frame and per jump. It also
    checks the edge cases: an empty file, a bad line, and a press still held at the file's end.

**Run, AC closed:** `node --test jp_read.test.js`.
- Against a stub `jp_charge.js`: **5 failed, 9 passed** (`red.out`; the 5 are the new charge tests).
- With the law in place: **14 passed, 0 failed** (`green.out`).
- No existing test file was touched. The app's own `jumps693.test.js` covers its unchanged pure block and was not run.

## 3. Corrections, mine

- **A harness bug made every press vanish.** My first stub named its button table `BTN`. The app declares `local BTN` (its button names),
  which shadowed it, so the driver wrote the presses into the app's list. The first red run then failed 10 tests, not 5, with B 0 lines.
  Renamed `BTN_STATE`.
- **Two of my new tests expected the wrong figures:**
  - a lip at the take-off: it is the last frame before all four wheels clear 0.15 m, 2.328 s, not 2.296;
  - the air time as the whole ballistic 0.816 s: the finder's flight is 0.737 s.
  - Both were set before they had ever been green.
- **My first synthetic session ran 6 s.** That is shorter than the flush after its landing, so its file stopped at the landing. Extended to
  15 s. That is how §1's flush finding showed.
- **My kick test first asserted that B's model is flat to 0.01 m/s past full charge.** It is not: it moved 0.43 m/s. The bound is now B's
  stated sensitivity, 0.5, with the reason in the test.
- **My interim note leaned on B's band.** It read "its kick agrees with B's rods" as if the band applied to his car. It was registered for
  the AI's 0.51 m rod (§0.3).
- **Added at the chair's 10:13 order (§6), three corrections to §0 as I first committed it (5b5787d6e):**
  - "Six jack presses" was wrong: the files hold five B down edges, one each in 035024, 035620, 040110, 040223 and 040351.
  - "118 frames in 035024's 0.475 s press" was wrong: 114 F frames fall from its down edge to its up edge, 113 of them with btn 16.
  - "fired no measured jump … restarts" undersold it: both 035620 and 040351 went past the lip at 438-444 km/h on the big jump, and
    the app closed neither (no landing written). Their charge was already right; their lip times are now in §6.

## 4. Checked, and inferred

- **Checked:**
  - the law's three lines in his car's extract, and that the installed sha256 equals the one B extracted;
  - the button mapping;
  - the reader on all 29 copies (0 unreadable lines);
  - the three jack jumps' charge, release, drive, kick and model;
  - the turbine and the stabilizer;
  - the replays' channels;
  - the tests, red then green.
- **Inferred:**
  - that the two unclosed passes were restarts before landing (§6 now checks that each went past the lip);
  - that `car.clutch` is his pedal, so the turbine pedal is 1 − clutch; **WITHDRAWN** (§8): the clutch is unbound, the override is LB;
  - that B's band is not his car's.
- **Not measured:**
  - what the car's own charge was. The app cannot see it; it is computed from the buttons by the law above.
  - the 16 m flights' large kicks (16-26 m/s, with no press). They come from the track at the lip, not the jacks. inferred: left to B's
    landing read.

## 5. Commands

In `C:\consonance-scratch\p-l296i\`, with AC closed:

| what | command | written to |
|---|---|---|
| the tests | `node --test jp_read.test.js` | `red.out`, `green.out` |
| all 29 files | `node census.js his` | `census.out` |
| one file, with the CSVs | `node jp_read.js his/<040223 file> --csv out040223` | `out040223\` |
| the replays | `node reptest.js rep/ls1_a.acreplay rep/ls1_b.acreplay` | |
| B's model, unchanged | `hissim.js`, `require`d by `jp_charge.js` | |
| his passes (§6) | `node passes.js his` | `passes.out` |
| the two unclosed passes' lips (§6) | `node lipfind.js his 035620 040351` | `lipfind.out` |
| his flights, frame by frame (§7) | `node flights.js his` | `flights.out` |

- Scripts (sha256, first 16): `census.js` 10cd3ffe0c533a9d, `reptest.js` 7e8b294f9644c139, `dump.js` 57595ff8017decd5,
  `passes.js` 80e8874310448eee, `lipfind.js` aeae0e727e1d948a, `flights.js` 80056753c6f1c785.
- B's model is `C:\consonance-scratch\b-l293\hissim.js`.
- The 29 copies still equal his files: checked at 10:2x, `sha256sum` over his `jump_practice` folder diffed against `his.sha256` → no difference.

## 6. His passes (the chair's 10:13 order: every big-jump pass, then the mean and spread)

The window is the chair's: lip 439-460 km/h, flight 185-191 m. AC closed; read from the copies only.

checked: `node passes.js his` → `passes.out`. The librarian's counts re-derive over all 29 copies:
- 59,457 F frames, with btn = 16 on 339 of them (113, 107 and 119 in 035024, 040110 and 040223, none elsewhere);
- clutch below 1 on 8,937 F frames;
- 9,124 S rows, with wing1 −5 on 6,754.

**Three closed passes fall in the window, and all three are jack passes.** The other ten J lines at 400 km/h or more are shorter jumps,
with flights of 28-68 m.

| session | lip (s) | km/h | flight (m) | jack bit, corners | hold start before the lip | release before the lip | held | charge at release (held ÷ 2 s) | kick measured (m/s) |
|---|---|---|---|---|---|---|---|---|---|
| 035024 | 65.949 | 454.2 | 185.5 | 16 ("all"): FL FR RL RR | 0.547 s | 0.072 s | 0.475 s | 0.237 | 6.907 |
| 040110 | 70.151 | 443.6 | 190.6 | 16 ("all"): FL FR RL RR | 0.536 s | 0.068 s | 0.468 s | 0.234 | 7.122 |
| 040223 | 66.081 | 454.4 | 190.6 | 16 ("all"): FL FR RL RR | 0.569 s | 0.067 s | 0.502 s | 0.251 | 8.961 |

- **The bit is 16 alone.** No other jack button was down on these passes. Each J line's `lip_btn` is 0, so the button was already up at
  the lip.
- **Each pass's four corners share one hold and one charge.** No press began at a file's first line, so each charge starts from 0.
- **The app's own J fields agree with the edges.** `all_down..all_up` read −0.547..−0.071, −0.535..−0.067 and −0.569..−0.067 s from the
  lip. That is within 1 ms of the B edges; the J line uses frame times.

**Mean and spread over the three** (sd is the sample sd, n − 1):

| | mean | sd | range |
|---|---|---|---|
| hold start before the lip | 0.551 s | 0.017 | 0.536-0.569 |
| release before the lip | 0.069 s | 0.003 | 0.067-0.072 |
| held | 0.482 s | 0.018 | 0.468-0.502 |
| charge at release | 0.241 | 0.009 | 0.234-0.251 |
| kick measured | 7.663 m/s | 1.129 | 6.907-8.961 |
| flight | 188.9 m | 2.9 | 185.5-190.6 |

His timing is tight: the release varies by 5 ms and the charge by 0.017 across the three. The kick varies by 2.05 m/s.
inferred: so the kick's spread comes from something other than his jack input; the reader cannot say what.

**Two more big-jump passes the app never closed** (this corrects §0.1 as first committed; see §3). In 035620 and 040351 he pressed
"all", and the S rows then show the car past the lip with its height falling until the file ends. No landing was written, so neither has
a J line, F lines or a measured kick.
- **The lip time is estimated from the S rows** (`lipfind.js` → `lipfind.out`). It is the moment the 10 Hz S path passes the mean of the
  three closed passes' lip points.
  - Those three points lie 5.6, 2.7 and 3.0 m from their mean.
  - On the closed passes the estimate misses the true lip by −0.045, +0.022 and +0.023 s.
- **035620:** lip at about 66.529 s, 444.1 km/h. The hold starts 0.212 s before it and ends **0.043 s after** it, which is within the
  method's error, so at the lip. Held 0.255 s; charge **0.128**.
- **040351:** lip at about 65.972 s, 438.0 km/h (1 km/h under the window). The hold starts 0.277 s before it and ends 0.025 s before it.
  Held 0.252 s; charge **0.126**.
- **In 040351 the S speed drops from 441.7 to 366.5 km/h** between 67.526 and 67.627 s, while the height is still falling.
  inferred: a contact in flight; left to B's landing read.
- **035620's last S row (69.992 s) follows a 1.18 s gap** but moves only 12.83 m across the ground, against 12.79 m for the 0.1 s row before it (from the S rows' x and z).
  - So its last real sample is about 68.9 s, 2.4 s after the lip, and the car is still falling. The closed passes fly 1.47-1.57 s.
  - inferred: he restarted in the air in both.
- **With these two, the five big-jump presses form two groups.**
  - About 0.48 s held and released 67-72 ms before the lip, with kicks of 6.9-9.0 m/s.
  - About 0.25 s held and released at the lip, with no kick measured.
  - The charge over all five is mean 0.195, sd 0.063, range 0.126-0.251 (`node -e` over the five charges above).
  - inferred: in his car a release at the lip fires the jack (full force for 13 ms at 0.13 of charge) as the wheels leave, so little of
    it can reach the ground. Not measured.

## 7. His flights, frame by frame (the chair's 10:18 order: gas, override and turbine from lip to touchdown)

His word (04:17) settles the input: the clutch axis is his turbine override, so the override is 1 − clutch, as in §0.4. No app change.

**WITHDRAWN (§8): "the override is 1 − clutch". Below, "override" means the CLUTCH CHANNEL, not his override.** The 04:17 reading was
corrected by the librarian (8b9680741) and settled by the chair (ed6cfe555). His 04:37: "I use LB for the TURBINE OVERRIDE, the turbine
override is different than the corner control".
- checked, his car's repo `b-l286car` at origin/main 931d883: `script.lua:232-237`: while the burner (`__EXT_LIGHT_B`) is down
  with the fuel pump on, the turbine target is 1, and the afterburner's is 1 once the turbine passes 0.9.
  `script_wheelsteerctrlr.lua:187`: `cornerControl = (1 - Data.clutch)`. `script.lua:46` reads `CORNER_TURBINE_ON_CLUTCH`, and `:240`
  gives the clutch channel its own afterburner when it is set and the clutch factor passes 0.95.
- The app did not record LB, so his override timing is not in these files. Every "override" column and claim below is the clutch
  channel, and every turbine target is what the clutch channel and the gas would give, not what his LB did. The law below is from
  his installed v0.12.0 extract; origin/main's lines differ in number and add `wheelsteer`'s ground multiplier.
- The gas prints stand as prints of the gas. The text below is left as it was written.
- **Named, not resolved:** the clutch channel dips below 1 on the run-ups (8,937 F frames, §6), against his word that he "didnt press
  RB". The files cannot say what moved it.

**His car's turbine law.** checked: copies in `p-l296i\car\` of his extract's `script.lua` (sha256 9dd5504be0da2e6f), `car_config.lua`
(36c4604530855aba), `script_turbojet.lua` (35d93a5abbf097df) and `script_helpers.lua` (0dc1fddf8f1f061b). His setups were not opened.
- `script.lua:172-175`, with `mapRange` clamped (`script_helpers.lua:10-20`):
  - base = mapRange(gas × mapRange(|drift|, 20°, 60°, 0, 1), 0, 1, **minThrottle 0.1**, 1);
  - the override factor = (1 − clutch)^0.1, or 0 in the pits;
  - the gas factor = 0.4 × gas;
  - the target = min(max(base, override factor, gas factor), 1), times the fuel pump (taken as on).
- `car_config.lua:17-18,21`: helperStartAngle **20**, helperEndAngle **60**, minThrottle **0.1**.
- `:184`: the afterburner's target is 1 whenever the override factor is over 0.9, which is an override over 0.349 (0.9^10).
- **Gas alone runs the turbine**, as the chair says. With the drift under 20°, full gas gives 0.4. With the drift at 60° or more, full gas
  gives 1.
- **This is the target, not the spool.** `script_turbojet.lua:83` follows it through `math.applyLag` at throttleLag 0.55.
  - inferred: a time constant of about 28-37 ms, by the two common forms of `applyLag`. CSP documents only its signature.
  - A heat derate also scales it, and the files cannot see that.
- **The F lines carry no heading, so the drift angle is unknown.** Each frame therefore prints two targets:
  - turbLo, with the helper at 0 (drift under 20°);
  - turbHi, with the helper at 1 (drift 60° or more).
  - inferred: in a straight flight turbLo applies.

checked: `node flights.js his` → `flights.out` (1,150 lines). Each frame prints t from the lip, gas, brake, override, turbLo, turbHi,
the afterburner target and pitch. Touchdown is the app's own `land.t`, lip_t + flight_s (`jump_practice.lua:124`).

**Per flight:**

| session | rows lip → touchdown | gas over 0 on | gas mean | override in the air | turbLo | gas pulses (s from the lip, all to full gas) | pitch lip → touchdown |
|---|---|---|---|---|---|---|---|
| 035024 | 349 F, 1.479 s | 193 | 0.540 | **0 frames** | 0.100-0.400 | 0.357-0.483; 0.802 to touchdown | 7.2° → −16.4° |
| 040110 | 370 F, 1.569 s | 25 | 0.054 | **0 frames** | 0.100-0.400 | 0.164-0.265 | 7.2° → −6.9° |
| 040223 | 363 F, 1.548 s | 85 | 0.196 | **0 frames** | 0.100-0.400 | 0.303-0.400; 0.757-0.917; 1.456 to touchdown | 7.1° → −41.6° |
| 035620 (unclosed) | 25 S rows, no touchdown | 10 | 0.376 | 0 rows in flight | 0.100-0.400 | at the lip to 0.060; 0.565-1.271 | na (S rows carry no pitch) |
| 040351 (unclosed) | 21 S rows, no touchdown | 1 | 0.002 | 0 rows in flight | 0.100 | one row at 0.339, gas 0.039 | na |

- **The override never comes in during any flight.** In both unclosed files the only override rows are the last ones: 0.900 at +3.463 s
  in 035620 and 1.000 at +3.193 s in 040351. Each follows a gap of more than a second in the S rows.
  - inferred: those rows come from after his restart, not from the flight (§6 on 035620's last row).
- **In the air he pulses the gas; he does not hold it.** Every pulse goes to full gas, and between pulses the gas is 0. There are one to
  three pulses a flight.
  - With the drift under 20°, each pulse takes the turbine target from 0.1 to 0.4 and back.
  - This corrects the order's "his gas was held in the air". The gas maxima were 1.0, which is what the app's J line `air_gas_max`
    shows, but the frames show pulses.
- **The two longest gas-on spells end in the steepest touchdowns.** 035024 holds the gas from 0.802 s to touchdown and lands at −16.4°.
  040223 holds it from 1.456 s to touchdown and lands at −41.6°. 040110's only pulse ends at 0.265 s, and it lands at −6.9°.
  inferred: nothing here separates the turbine's push from the landing's slope or the stabilizer. B reads the landing.

**The contradiction, named, not resolved.** WITHDRAWN with the override reading above: the frames hold no override, so they cannot
speak against his 03:40 words. 0.2.0 records LB (§8).
- At 03:40 he said he uses the turbine in the air to bring the nose down.
- The override (his turbine control) was in only on the run-up, 1.45-0.89 s before the lip (§0.4), and is out on every frame of every
  flight.
- The gas was pulsed in the air, and gas alone drives the turbine target to 0.4 (or to 1, if the drift passes 60°).
- So the frames carry two readings, and they do not choose between them:
  - (a) what he calls "the turbine" in the air is the gas, whose turbine part is 0.4;
  - (b) "use the turbine in the air" is how he means the run-up override.

**His 95% landing is not marked yet.** B has not named its pass. checked: `p-l296-landing-B_2026-12-05.md` at HEAD ff9a2b51e names no
session. The row gets marked when B names it.


## 8. LB recorded (the chair's 10:35 order: the recorder gains his override button; TIER prove it, install)

His words (04:34): "you have to see the turbine override i did, and try find similar timings for it to pitch the nose down".
The librarian's correction (8b9680741): his override is `__EXT_LIGHT_B` on pad LB, the burner; the clutch is unbound. §0.4, §4 and §7
now mark the clutch reading WITHDRAWN, and keep its text.

**The change: jump practice 0.2.0.** In the AI-driver repo, my worktree `C:consonance-scratchp-l296iwt` (branch `p-l296-lb`),
commit **a8e4b98** on base c5d94cd, not pushed. Five files: `practice/jump_practice/jump_practice.lua`, `manifest.ini`,
`practice/README.md`, `practice/tools/jumpapp.test.js` (new) and `CHANGELOG.md`.
- checked: his car's `script_controls.lua:17-18` (B's extract, `b-l286acdinstalled_data`) reads `burner =
  ac.ControlButton("__EXT_LIGHT_B")` and `fuelPump = ac.ControlButton("__EXT_LIGHT_TURBINE_FUELPUMP")`; `script.lua:178-183` sets the
  turbine target to 1 while the burner is down (with the fuel pump on), and the afterburner once the turbine passes 0.9.
- **Burner = bit 32, fuel pump = bit 64**, read like the jacks: `B` edges named `burner` and `fuelpump`, the `btn` mask on every `S`
  and `F` line, and four new `J` columns at the END (`burner_down,burner_up,fuelpump_down,fuelpump_up`), so columns 1-41 keep
  their places (flight_s stays $22 in awk). The `buttons` header names both bindings.
- **The flush-on-close fix.** A flight still in the air when the session ends is written: its kept run-up frames and air frames as `F`
  lines, then `H unclosed_flight lip_t … last_t … frames … why …` (`restart`, `session N`, `off` or `close`). No `J`: it never
  landed. On unload (`ac.onRelease`) the file is saved at once with `io.save`; on the other paths with `io.saveAsync` as before.
  - checked: the SDK (`lua-sdk/ac_apps/lib.lua:4705`) says of onRelease: "if Assetto Corsa would crash or just close rapidly, it would
    not be called". inferred: a hard close of AC can still lose the last 10 s. The restart in the air, which cost 035620 and 040351
    their frames (§6), goes through onSessionStart, which the test drives.

**Proved on a synthetic session.** `jumpapp.test.js` runs the WHOLE app under LuaJIT (OBS's `lua51.dll` via `harness/tools/luarun.ps1`)
with the CSP SDK stubbed, on flat ground with no track. Its stub's `io.saveAsync` lands only at the next update, so a write on
unload by saveAsync never lands. The session: fuel pump 0.2-0.45 s; LB 0.5-1.4 s on the run-up and 1.9-2.1 s in the first flight;
all four 1.0-1.6 s; LB 3.7-3.9 s and 4.2-4.4 s around a second take-off, restarted in the air at 4.6 s; a third take-off, unloaded
in the air at 6.5 s. Two more runs: the off switch and the window's checkbox in the air.
- checked, red first: `node --test practice/tools/jumpapp.test.js` with 0.1.0 put back in the worktree (`git show c5d94cd:…`) →
  **12 tests, 2 pass, 10 fail** (`p-l296ilb-red.out`). The 2 that pass are guards (two files on a restart; no `unclosed_flight` on a
  landed flight).
- checked: on 0.2.0, `node --test practice/tools/jumpapp.test.js practice/tools/jumps693.test.js` → **22 tests, 19 pass, 0 fail,
  3 skipped** (`lb-green.out`). The 3 skipped are jumps693's recorded-data tests: their fixtures are on D, not L, as before.
- checked: `node lbmut.js <worktree>` (`p-l296ilbmut.js`, under the heavy-run lock, a baseline green run first) → 15 mutants of the
  change, **applied 15 / caught 15 / NOT APPLIED 0**, the app restored byte-equal (sha256 02bf812daf287569…) (`lbmut.out`).
- **Ran while AC was up.** The test runs and mutants are LuaJIT and node only, a few seconds each, run while acs.exe = 1 (E's queue).
  Nothing touched AC's folders then.

**Corrections, mine, this section:**
- My first mutant run read applied 15 / caught 13: two survivors, the run-up frames of an unclosed flight and the window's off path.
  Two tests were added for them (the run-up frames continuous to the restart, with LB on the run-up; the checkbox in the air).
- My second mutant run read caught 15 of 15, but the test file did not load (a quote I broke), so every mutant "failed" for that.
  Discarded; the harness now refuses to run mutants unless the unmutated app is green first.
- §0.5's replay line named his car by its ID, which carries his handle. It came in with my 5b5787d6e, which origin/main already holds;
  it is taken out of this file here. The history keeps it, and other committed room files carry the same ID. That is the chair's to
  rule, not mine.

**Installed** at 10:50:05Z (04:50 local) by `p-l296iinstall-lb.sh`, into `assettocorsa/apps/lua/jump_practice/` in the Steam folder on C:.
- The gate, the chair's 10:48 order: `tasklist | grep -i -c acs.exe` = 0 AND `C:consonance-scratche-ls2RUN-IN-PROGRESS.txt` absent,
  held over three looks 2 s apart, and looked at again right before each copy. checked: `install-lb.out` → "gap at 2026-12-05T10:50:03Z:
  acs.exe 0, RUN-IN-PROGRESS absent".
- My first watcher (started on the 10:35 order) gated on acs.exe alone. I stopped it at the 10:48 order before it installed anything:
  at that moment acs.exe read 0 while E's RUN-IN-PROGRESS.txt ("ls2-run10b … do not install into AC") was present, so it would have
  installed inside E's run. checked: the installed file was still d259575a… after the stop.
- Each file was copied to `<name>.tmp-lb` and renamed over the old one; the old files are kept beside them as `.pre-lb`.
- checked: `sha256sum` in the installed folder after the install:

| file | sha256 |
|---|---|
| `jump_practice.lua` (0.2.0) | **02bf812daf287569ab7bd63c3e0bf45df158ab8e31993a0a7b823610b9671600**, equal to the worktree file and to a8e4b98's blob |
| `manifest.ini` | 9efe4a67d69a01dcdb86a1b8a60804289c68afba86fccb74ba2c74815da3e426, equal to the worktree's |
| `jump_practice.lua.pre-lb` (0.1.0) | d259575a46d72d243f7efca79913047528255ceea109290b3bb533b5f470b1a5 |
| `manifest.ini.pre-lb` | bb990807badcefd3e3915533bf1bc83dd69a2a171884d6226816757428d2919c |

- **To undo:** rename the two `.pre-lb` files back over the new ones, with AC closed.
- **Not run in AC.** inferred: until he drives with it, it is unseen in AC whether `ac.ControlButton('__EXT_LIGHT_B')` reads his LB as
  his car's script does (the jack buttons read that way on 0.1.0, §1), and whether `ac.onRelease` runs when he quits. His next
  recording answers both: its `buttons` header, `burner` B lines, and an `unclosed_flight` line if he restarts in the air.
- E's restore: E snapshots AC at a run's start and restores it after. Installed after run 10b's restore (its file was gone at 10:50:03Z),
  so a later snapshot holds 0.2.0. If a restore ever moves it out, running the script again reinstalls it, behind the same gate; it keeps
  any unknown file it finds as `.pre-lb.<sha8>`.

## 9. Run 10 scored against B's registered rows (the chair's 10:48 order, item 2; TIER check it)

**The rows**, as B registered them for run 10 (`p-l296-landing-B_2026-12-05.md:419-425`, car10 at WING_1 4):
- |takeoff yaw rate| ≤ 3°/s over the last 0.1 s on every pass;
- |heading off path| ≤ 5° at contact;
- no pass reaches |slip| ≥ 90° within 3 s, on at least 4 of 5 passes;
- unwelcome: (a) the takeoff yaw nulled and the contact slip still over 8° ("the yaw is made in the air, and car10 is reverted"); (b) the
  takeoff yaw rate swung to the other side by more than 3°/s.

**The reader:** `C:\consonance-scratch\p-l296\score10.js` (sha256 4981143a0986cdd2), mine, on E's record `e-ls2\runs\ls2-run10\rec\`,
car 1's every-frame A lines, read only. It uses B's definitions (its §1-§2):
- contact is the first frame with any wheel's loadK > 0.001 after a flight of at least 1 s (the harness's `AIR_LOAD`);
- the takeoff is the last loaded frame before it;
- heading off path = hdg − vdir;
- the takeoff yaw rate is the heading change over the last 0.1 s up to the takeoff;
- only flights whose contact is at profile rows 5500-5650 count.

**Checked against B first, on run 9** (`score10_run9.out`):
- contact t, row and km/h equal B's table;
- heading off path at contact −14.97, −17.34, −15.70 (B: −15.0, −17.3, −15.7);
- slip at takeoff and heading turn in the air within 0.1°;
- takeoff yaw rate −8.92 and −12.05 (B: −9.0, −12.1), but **−10.66 on pass 3 against B's −11.1**. inferred: B's one-liner picks the
  0.1 s window's ends differently. The 0.44°/s gap is far inside the 3°/s row either way.

Run 10's four contacts are the four in the car's CSP log (`after\changed\logs\custom_shaders_patch.log`: "flight from row 5325/5326
ended at row 5546, 5546, 5543, 5546 … contact"); mine read 5547, 5546, 5543, 5546.

checked: `node score10.js e-ls2\runs\ls2-run10\rec` → `score10_run10.out`:

| pass | takeoff yaw rate, last 0.1 s | slip at takeoff | contact t | km/h | heading off path at contact | heading turn in the air | \|slip\| ≥ 90° within 3 s | max \|slip\| in 3 s | km/h at +3 s |
|---|---|---|---|---|---|---|---|---|---|
| 1 | −0.05°/s | +0.06° | 79.417 | 472.3 | **−12.43°** | −12.97° | **at +1.53 s** | 179.5° | 25 |
| 2 | −0.01 | +0.14 | 170.407 | 473.1 | **−9.20** | −9.67 | none | 55.3 | 257 |
| 3 | −0.05 | +0.06 | 279.408 | 472.8 | **−5.90** | −6.17 | **at +0.83 s** | 179.1 | 133 |
| 4 | −0.02 | +0.09 | 390.635 | 472.3 | **−10.77** | −11.24 | none | 59.2 | 226 |

**The score:**
- **Row 1: MET.** All 4 passes leave at −0.01 to −0.05°/s. On run 9 they left at −8.92 to −12.05°/s.
- **Row 2: NOT MET.** 0 of 4 are within 5°. The heading off path at contact is −5.90 to −12.43°. On run 9 it was −14.97 to −17.34°.
- **Row 3: NOT MET.** 2 of 4 passes spin: |slip| reaches 90° at +1.53 s and +0.83 s. Run 10 has 4 jump passes, not 5, so the row's
  "4 of 5" cannot be met as written. 2 of 4 fails it under any reading.
- **Unwelcome (a) FIRED, on 3 of 4** (passes 1, 2 and 4; pass 3's −5.90° is under 8°).
  - The takeoff yaw is nulled: the slip at takeoff is +0.06 to +0.14°.
  - The heading still turns −6.17 to −12.97° in the air. That is B's "the yaw is made in the air".
  - B registered "car10 is reverted" for this outcome. That is the chair's to rule.
- **Unwelcome (b): did not fire.** No pass leaves with a yaw rate over +3°/s.
- **Not a score, seen beside it:** pass 3 met the ground straightest (−5.90°) and spun soonest (+0.83 s). Passes 2 and 4 met it at −9.20°
  and −10.77° and did not spin. So in these four passes the heading at contact does not order the spins. inferred: something after
  contact decides it (B's recovery window, the body contacts); four passes cannot say what.

**His eye** (E's §1, 04:42, word for word there): "it lands the jump just barely wiping out". Beside the score:
- the two passes that did not spin still reached 55.3° and 59.2° of slip within 3 s;
- the two that spun were down to 25 and 133 km/h by +3 s.

## 10. Run 10b: does the in-air heading turn fall by half? (the chair's 11:05 order, item 1; TIER check it)

### 10.1 The test, registered before 10b's record was opened

Written and committed before any read of `e-ls2\runs\ls2-run10b\` or E's §2 (dd7dd2629). inferred, from the order's wording alone: 10b
takes out the head's steer-to-roll couple, and E's §2 says what it changed.

**The test:** "10b's in-air heading turn (lip to first contact) falls by half or more against run 10's."

**The measure and the window:**
- I use `score10.js` unchanged (sha256 4981143a0986cdd2) on car 1's A lines, with the same definitions as §9.
- **The lip** is the last frame with any wheel's loadK > 0.001 before a flight of at least 1 s.
- **First contact** is the first loaded frame after it.
- **The heading turn in the air** is hdg at first contact minus hdg at the lip, wrapped to ±180°.
- Only flights whose first contact is at profile rows 5500-5650 count, which is the jump. Every such pass in 10b's record counts.

**The base, run 10:** checked: `node score10.js ..\e-ls2\runs\ls2-run10\rec` → `score10_run10_again.out` gives:
- turns of −12.97, −9.67, −6.17 and −11.24° (n 4);
- a mean |turn| of 10.01°, so half is 5.01° and three-quarters is 7.51°;
- 6.17° as the smallest |turn|.

**The verdicts, fixed now:**
- **Half or more:** it holds only if both of these hold.
  - 10b's mean |turn| is ≤ 5.01° (n 3 expected).
  - No 10b pass turns more than 6.17°, run 10's straightest pass.
  - Then, by the order: the source is the head's steer-to-roll couple, car14 drops it, and the lip damp stays.
- **Same:** 10b's mean |turn| is ≥ 7.51°, a fall of a quarter or less.
- **Unclear:** anything else. That includes a mean under 5.01° with one pass over 6.17°, and fewer than 2 passes on the jump.
  - By the order, a verdict of same or unclear means car10's lip change is reverted, as registered.
- **A turn to the other side** counts by its size. If any 10b pass turns more than +3°, I name it apart from the verdict: the couple
  would then be over-cancelled, not just removed.
- **Unwelcome, in the words that would make it true:** "10b's heading still turns −6 to −13° in the air, as in run 10's. The head's
  steer-to-roll couple is not the source, and car10's lip change is reverted."

### 10.2 10b scored (read after ffd7b460e, which registered §10.1)

**What 10b is:** I read E's §2 after the registration. car10b at WING_1 4. checked: E §2 quotes its CSP log, where each of the 3 air-control
lines ends "couple off true"; run 10's ended "couple off false".

checked: `node score10.js ..\e-ls2\runs\ls2-run10b\rec` → `score10_run10b.out` (score10.js sha256 4981143a0986cdd2, unchanged):

| pass | takeoff yaw rate, last 0.1 s | slip at takeoff | contact t, row | km/h | heading off path at contact | **heading turn in the air** | \|slip\| ≥ 90° within 3 s | max \|slip\| in 3 s | km/h at +3 s |
|---|---|---|---|---|---|---|---|---|---|
| 1 | −0.06°/s | +0.06° | 80.721, 5541 | 473.4 | +4.48° | **+1.07°** | at +0.74 s | 179.0° | 226 |
| 2 | −0.02 | +0.09 | 168.604, 5538 | 472.9 | +3.54 | **+0.52** | at +0.76 s | 97.3 | 232 |
| 3 | −0.01 | +0.05 | 278.101, 5543 | 473.3 | +2.68 | **+0.79** | at +0.75 s | 179.6 | 113 |

Contact rows 5541, 5538 and 5543 equal E's §2 landing recoveries (5541, 5538, 5543).

**The test (§10.1): HOLDS, half or more.**
- checked, from the two tables: the mean |turn| in the air is **0.79° (n 3)** on 10b, against **10.01° (n 4)** on run 10. That is a
  fall of 92.1%, past the 5.01° line.
- Every 10b pass turns less than run 10's straightest: the most is 1.07° (n 3), against 6.17°.
- No pass turns the other way by more than +3°; the largest is +1.07°.
- So, by the order: the in-air yaw source is the head's steer-to-roll couple, car14 drops it, and the lip damp stays.

**B's rows on 10b, beside run 10:**

| row | 10b (n 3) | run 10 (n 4) |
|---|---|---|
| 1. \|takeoff yaw rate\| ≤ 3°/s | **met**, 3 of 3 (−0.01 to −0.06°/s) | met, 4 of 4 |
| 2. \|heading off path\| ≤ 5° at contact | **met**, 3 of 3 (+2.68 to +4.48°) | not met, 0 of 4 (−5.90 to −12.43°) |
| 3. no \|slip\| ≥ 90° within 3 s | **not met**, 0 of 3 (spin at +0.74, +0.76, +0.75 s) | not met, 2 of 4 |
| unwelcome (a) yaw nulled, contact slip > 8° | did not fire, 0 of 3 | fired, 3 of 4 |
| unwelcome (b) yaw rate to the other side > 3°/s | did not fire, 0 of 3 | did not fire, 0 of 4 |

**Not the test, but beside it:** the heading comes down straight now, and the spins come sooner.

checked: `node spin.js <rec>` (sha256 7b8f556fc13c4ee6, scratch, same passes as score10.js) → `spin_ls2-run10.out`, `spin_ls2-run10b.out`:

| | roll at the lip | roll at contact | signed slip at contact, +0.25, +0.5, +0.75 s | side of the first \|slip\| ≥ 90° | the course's own turn in the air |
|---|---|---|---|---|---|
| 10b pass 1 | −1.5° | **+12.0°** | +4.5, +10.2, +22.3, +90.6 | + | −3.35° |
| 10b pass 2 | −1.5 | **+11.5** | +3.5, +12.6, +23.3, +89.4 | + | −2.92 |
| 10b pass 3 | −1.4 | **+5.9** | +2.7, +6.8, +11.0, +91.3 | + | −1.84 |
| run 10 passes 1-4 | −1.4 to −1.5 | +1.0 to +2.4 | at +0.75 s: +85.1, +54.8, +63.6, +57.5 | −, none, +, none | −0.21 to −0.48 |

- **The roll:** with the couple off, all 3 passes (n 3) land rolled +5.9 to +12.0°, against +1.0 to +2.4° on run 10 (n 4).
  - E's §2 reads the same roll at contact from the same record: 12.04°, 11.51° and 5.91°.
- **The swing after contact:** on all 3 passes the slip grows the same way, to +89 to +91° by +0.75 s.
  - On run 10 the slip reached +55 to +85° at +0.75 s on every pass, the two that did not spin included.
  - So the swing after contact is present on both cars. On 10b it is larger.
  - inferred: row 3 was decided after contact on both cars. Straightening the heading in the air did not decide it.
- **The course turns in the air:** −1.84 to −3.35° on 10b, against −0.21 to −0.48° on run 10. That is why the heading off path at
  contact (+2.7 to +4.5°) is larger than the heading's own turn (+0.5 to +1.1°).
  - inferred: on 10b the roll tilts the car's side force, and that bends its course. This is unmeasured.
- inferred, unmeasured: removing the couple took the in-air turn out of the heading. On 10b the car arrives rolled instead.
  - The record cannot say whether the roll is the couple's turn showing up on another axis, or a roll the couple used to hold off.
  - The next read is roll and roll rate from lip to contact on both cars. It is not done here.
- **His eye on 10b** (E's §2, 04:49): "the last landing looked good, but some how clipped the ground or something … its not jump
  jacking". Beside it: the last pass, pass 3, landed with the least roll (+5.9°) and the straightest heading (+2.68°). It still spun at +0.75 s.
  - E's clip read places its strike 1.48 s after touchdown, at row 5680.

**n:** 10b has 3 jump passes (the record stops at 280.102, quit from his side, per E §2); run 10 has 4. Each figure above carries its own
n.

## 11. Run 11 scored: car11's registered rows, the lap, and the split by section (the chair's 11:05 order, item 2; TIER check it)

**What run 11 is:** car11, C's build with the line's rate part off (`LINE_RATE_T_S` 0), at WING_1 4. checked: E §4 quotes the CSP log,
where all 8 air-control lines end "couple off false". So run 11 keeps the couple, as run 10 did.

### 11.1 The rows I registered before car11 ran

They are in `p-l297-weave-P_2026-12-05.md:117-124`, word for word there. Each is scored with the same scripts. checked: their sha256s
are unchanged (rec.js 0d92928e255aac70, weave.js 7aed6e7daf074d42, track8.js 2aef655747322bf4, B's band.js df8f90710ef8e7a3). Run 8's
outputs reproduce: `band_run8_again.out` gives the same 5.26°, `run8.track_again.out` equals `run8.track.out`, and the w500 weave run
on run 8 is byte-equal (`diff`).

| registered row | run 11 | run 8 (the base) | verdict |
|---|---|---|---|
| median 1 s nose p2p in 2.5-7 Hz under 2.5° | **3.24°** (p90 5.45), 148 blocks | 5.26° (p90 10.03), 72 blocks | **NOT MET** |
| yaw-rate power at 3.5 Hz under ¼ of run 8's 2.2e7 | **1.8e6**, which is 0.082 of run 8's (ALL, 112 windows) | 2.2e7, peak 2.4e7 at 3.75 Hz | **MET** |
| line → course gain ≤ 1.2 from 1.5 to 4 Hz wherever coh ≥ 0.5 | no bin from 1.5 to 4 Hz reaches coh 0.5; the highest is 0.44 at 1.5 Hz, gain 1.02 (116 windows) | one bin qualifies: 1.5 Hz, 1.17 at coh 0.79 (63 windows) | **met as written, but by no bin** |

checked:
- `node band.js ../e-ls2/runs/ls2-run11/rec 1`, run in `b-l293` → `p-l297\band_run11.out`;
- `WIN=500 NL=2 LO=0.75 node weave.js ../e-ls2/runs/ls2-run11/rec` → `p-l297\run11.w500.all.out`, the ALL block's r PSD at 3.50 Hz;
- `node track8.js <run 11 rec> <its profile> <its line>` → `p-l297\run11.track.out`.
- The profile and line files are byte-equal to run 8's: sha256 38b6d6f87e981a5d and 7cee1dc3f0399600.

**The unwelcome outcome I registered** was "the median band swing stays **over 3°** with the rate part gone. Then the rate part is not
the carrier on L-S2". **It fired by its words:** the median is 3.24°.
- **What it does not cover:** the 3.5 Hz resonance is gone, at 0.082 of run 8's power.
  - The yaw-rate peak moves from 3.75 Hz to 0.75 Hz ("yaw-rate peak 0.75 Hz", ALL).
  - So the rate part carried the resonance, and something else carries the 3.24° that is left.
- **What the band split shows** (`band_run11.out` against run 8):
  - zone 0 (straight gains): 1.75° against 2.91°;
  - zone 1 (entry gains): 4.21° against 8.10°;
  - the nose band falls from 3.5 to 2.0 Hz by zero crossings;
  - the steer p2p in the band falls from 0.142 to 0.029.
  - inferred: what is left sits mostly on the entries (zone 1). My registered next suspect was the straight-zone drift loop. These
    figures point away from it, but they do not test it.
- **Where I differed from C:** I expected car11 "to lose the 1.5-4 Hz resonance and the large blocks" and to drop less in the median.
  The median fell 38% (5.26 → 3.24°) and the p90 46% (10.03 → 5.45).
- **The footing is not equal:** run 11 drove 274-498 km/h (p10-p90) over 148 blocks, and run 8 216-426 km/h over 72. The band rows are
  per second, not per metre.

**Correction to my own registration (row 3):** as written, the row could not separate run 11 from run 8.
- Run 8 also meets it: its one qualifying bin is 1.17 at 1.5 Hz.
- Run 11 meets it with no qualifying bin at all.
- The row should have named a floor of bins, or the gain at 3.5 Hz itself.
- Beside it, the low-coherence gains:
  - 3.5 Hz: 8.18 (coh 0.18) against run 8's 18.52 (coh 0.17);
  - 4 Hz: 5.18 (coh 0.06) against 23.33 (coh 0.33).
  - At these coherences the gains are weak evidence.

### 11.2 The laps, beside 10b's

The lap marks are E §4's, from the record:

| run | lap 1 | lap 2 | flying laps |
|---|---|---|---|
| run 10 (car10) | 206.812 s (stall) | **111.785 s** | lap 2 only; the record stops in lap 3 |
| 10b (car10b) | 204.332 s (stall) | **none:** the record stops at 280.102, in lap 2 (E §2) | none |
| run 11 (car11) | 106.375 s, from the start at 10.216 | **180.968 s, not a flying lap** (below) | **laps 3-6: 99.642, 99.787, 99.514, 99.590 s** |

**What lap 2 of run 11 holds:** checked: `score10_run11.out`, and an inline `node -e` over the A lines printed in this turn.
- Jump pass 2 lands at 172.316, row 5543, and spins at +0.89 s.
- The car rolls over: roll is 123° at 177.00 and 126° at 178.79, row 5751.
- At 178.79 the speed is under 1 km/h. The next frame reads row 9606: the car was put back in its box.
- It moves again from row 6 at about 191 s and drives on to the lap mark at 297.556.
- `split.js` finds two passes over The Back Straight → Landing Strip inside lap 2 (`ai11_lap2.out`, count 2 on each). So the 180.968 s
  is a wipe-out on the jump plus a restart, not a lap.
  - inferred: this is the stall E §4 names at 189.5. E inferred that "the long lap is the lap with that stop".

**His eye:** "11 seconds off my record so it did improve". checked:
- Lap 3 is 99.642 s. That is 11.142 s over his 88.5 s, which is his word; no file holds that lap (sections §3).
- Laps 3-6 run 99.514-99.787 s, against run 10's 111.785.

**The jump on run 11, beside (not asked; B's rows by `score10.js`, n 8):**
- row 1: 8 of 8;
- row 2: 4 of 8 within 5°;
- row 3: 6 of 8 without a spin (pass 2, which rolled over, and pass 4 at +0.93 s);
- the in-air heading turn is −3.68 to −7.62°, mean |turn| 5.54° (n 8), against run 10's 10.01° (n 4) and 10b's 0.79° (n 3).
- inferred: car11 keeps the couple, so on §10's finding it should still turn in the air, and it does. Why the turn is smaller than run
  10's is not read here.

### 11.3 The lap split by section

The split is in `p-l296-sections-P_2026-12-05.md` §6, run 11's laps 3-6 beside run 10's lap 2. The short form:
- 21 of 22 sections are faster.
- Dreadnought Jump is the same (+0.006 s).
- The most time came back in Bridge Turns (−2.647 s), Cup Corner (−1.084), Eagle (−0.914), The Spiral (−0.897), Underpass (−0.745)
  and Corkscrew (−0.728).
- Against his best over the 15 compared sections, the gap is 6.413 s, down from 12.768.

NEXT: librarian reads §11, the run-11 score, and sections §6, when this ring lands

## 12. car15 scored, the no-override case: B §16.4's rows as built (the chair's 11:35Z order; TIER check it; read only)

car15 is car14 plus LAND_REC_S 2.0 and LINE_RATE_T_S 0 (B §16, b7399a3ce). It flew with **no turbine override**: E §6 (643212ff8),
`ls data | grep -c fit_air` → 0. checked: car15's CSP log has no "fit file" line; car14's fit run logged one. **Every landing row below is
"no override".** The touchdown point is not car15's to fix: car16 carries the aim.

**The answer:**
- **The run-out is RED on B's rows 1 and 2, the trade window and |p206|, on both recorded passes.** Rows 3, 4 and 5 are green.
- B's prediction ("every pass green on rows 1, 2 and 4 and on the trade window") is not met.
- **The lap rows L1-L4 cannot be scored:** no lap was completed (E §6: 0 lap events; two put-backs to the pit box). B's own rule applies:
  "A jump pass rolls or stalls. Then the lap measures the crash. L1-L3 are void for that lap."
- **Reported, not scored:** over the 11 flying sections before the jump, on three box-to-jump runs, car15 is 3.903-4.392 s faster than
  car14's fit-run lap 2. Both cars are on v0.12.0. On the head's physics, run 11 is 5.203 s faster than run 10 over the same 11.

### 12.1 The run-out, per pass (no override), beside 10b

The touchdowns are 74.890 and 154.874 s, at rows 5567 and 5554 (E §6). The third, at row 5558 by the CSP log, is not in the record, which
ends at 235.131.
- B's readers were copied byte-equal into `C:\consonance-scratch\p-l296c15\` and run there. B's files were not written. The sha256 values
  are: runout.js 20a8f56b94b7484d, rollbank.js ddf60ffa086ca548 (its road table from runs 10, 10b and 11, as B §16.3), touches.js
  e395e4265067c575, trade.js eb5e4639963e1117, bins.sh as B's.
- The heading comes from my `p-l296\spin.js` (7b8f556fc13c4ee6). "Leaves the ground" comes from `leave.js` (27f4375f68549461, new: the first
  0.1 s run with all four loadK ≤ 0.001 after +0.2 s).

| row (B §16.4, registered) | car15 pass 1, no override | car15 pass 2, no override | run 10b (B's outputs, E §2) | verdict |
|---|---|---|---|---|
| 1. frames, all four unloaded, +0.2..+2.0 s: ≤ 90 | **266 of 366** | **294 of 415** | 174, 55, 175 | **RED** |
| max \|roll\| (shown) | 175.0° (+1.83 s) | 176.8° (+1.59 s) | 28.8, 24.7, 70.9 | |
| 2. max \|roll − road\|: ≤ 35° | **199.9°** (+1.93 s) | **197.0°** (+1.65 s) | 43.9, 11.6, 84.7 | **RED** |
| 3. km/h at +1.5 s: 270-360 | 293 | 329 | 238, 246, 249 | green |
| 4. collider touches over 0.05 s, or with all four unloaded: none | 0 touches | 0 touches | 1 each (pass 3: 0.128 s, all four unloaded) | green |
| 5. CSP "landing recovery … ended … after 2.00-2.35 s", every jump | 2.20 s | 2.24 s | 0.54 s | green, 3 of 3 (third: 2.02 s) |
| trade window +2.0..+3.5 s: no touch; max \|roll\| ≤ 70° | 0 touches; **164.3°**, 311 of 311 frames unloaded | 0; **179.9°**, 347 of 347 | 81.7, 51.8, 10.2 | **RED** |
| kept: \|p206\| ≤ 6 m through +2.0 s | **56.41 m** (8.04 m when it leaves the ground) | **45.50 m** (8.03 m) | 5.60, 3.43, 7.91 | **RED** |
| slip (hdg − vdir) at +0.75 s / +1.5 s | +4.3° / −106.3° | −7.6° / −99.4° | +90.6 / −71.5, +89.4 / +4.8, +91.3 / −38.4 | (shown) |
| leaves the ground (leave.js) | **+0.69 s**, row 5624, steer 0.09, rear loop 0.02, roll −7.8° | **+0.71 s**, row 5619, steer 0.15, rear loop −0.01 | +1.12 s; never; +0.57 s | (shown) |

- **E's run-out table (E §6) reads the same:** 266 of 366, 175.0°, 293; 294 of 415, 176.8°, 329; 0 touches.
  - E's slip at +0.75 s is +3.4° on pass 1, where I read +4.3°. E's 10b slips are +91.2, +89.4 and +91.3, where I read +90.6, +89.4 and
    +91.3. inferred: the two readers take a different frame nearest +0.75 s. The +1.5 s values agree.
  - E also gives the heading change from touchdown: +34.7° / −79.0° and +13.7° / −82.3°.
- **The 2 s cap held** (bins.sh → `bins15.out`): the front steer peaked at 0.25 at +0.25 s on both passes, and first went past 0.25 at
  +2.00 s, where the window ends.
  - The car was loaded until about +0.6 s. Then every frame from the +0.75 s bin to +2.0 s had all four wheels unloaded (55/55, 52/52, … on
    pass 1).
  - The rear loop reached 1.00 at +1.5 s, in the air.
- **What launched it** (E §6, checked there): the collider was deepest at +0.016 s and +0.022 s (0.358 and 0.339), and the heave
  rebounded to +13.04 and +10.87 m/s at +0.67-0.68 s. car14 with the fit file: 0.08-0.09, and −0.6 to −2.2.
  - inferred: car15 bounces off its own touchdown. It leaves at +0.69 s with the steer under the cap and the rear loop near 0. The tumble
    comes after, in the air.

**B's unwelcome outcomes (§16.4), each against its words:**
- **"A pass leaves the ground after +1.0 s with the front steer at 0.25 or under and the rear loop at 0.7-1.0":** NOT as worded. It left at
  +0.69 and +0.71 s, before +1.0, with the rear loop at 0.02 and −0.01. The rear loop reached 1.00 only at +1.5 s, in the air.
- **"The hops and the roll move to +2.0 to +3.5 s":** not a move. The tumble starts near +1.0 s and runs through both windows (roll
  136.8° at +1.5 s, bins15; 164-180° in the trade window).
- **"|offset| goes over 6 m … before +2.0 s, or the Landing Strip section is over 0.3 s slower than run 11's. Then 2.0 s is too long":**
  FIRES by its words.
  - |p206| was 8.0 m on both passes when the car left the ground.
  - The Landing Strip on pass 1 is 2.284 s, against run 11's 1.913-1.950 (+0.334). Pass 2 is 2.068 (+0.118).
  - inferred: this measures the bounce, which the landing's touchdown made, not the 2 s cap. The car was already in the air when
    the offset grew past 8 m, and B's reason ("2.0 s is too long") needs the cap to be what held it there. That is not shown, and this
    run cannot show it.
- **"km/h at +1.5 s is under 270 on a pass with the steer held at 0.25 or under":** no (293, 329).
- **inferred, as B §16.4 said before the run:** a green or red run-out here does not read LAND_REC_S alone. car15's flight lands 30-40 rows
  later than car14's fit run (E §6). The bounce is the flight's.

### 12.2 The lap and the rate part (no lap; reported, not scored)

- No lap was completed (E §6: 0 lap events; put-backs at 80.610 and 160.590 s). B's L1-L4 are void by B's own L4 and "a jump pass rolls"
  rules. There is no lap 2 to set beside run 11's or car14's fit run.
- What the record does hold is three runs from the box to the jump: the start, and the two restarts after the put-backs.
  `node split.js rec ../e-ls2/runs/ls2-run15/rec <t0> <t1>`, for 11-76, 93-156 and 173-235.131, gives `ai15_11.out`, `ai15_93.out` and
  `ai15_173.out`. `node split15.js` (9b80900a378db543) → `split15.out`.
- The Spiral (rows 200-1650) holds the launch from the box, 59 km/h at row 60. The two jump sections are the flight's. The comparison is
  over the 11 sections from Follow Through to Springboard.

| section | run 10 lap 2 | run 11 lap 3 (laps 3-6) | car14 fit lap 2 | car15 run 1 | run 2 | run 3 |
|---|---|---|---|---|---|---|
| The Spiral (reported: box launch) | 13.301 | 12.404 | 13.165 | 12.544 | 12.530 | 12.652 |
| Follow Through | 4.107 | 3.417 (3.417-3.465) | 3.925 | 3.436 | 3.428 | 3.464 |
| The Bus Stop | 3.125 | 2.735 (2.713-2.762) | 2.935 | 2.642 | 2.654 | 2.653 |
| Underpass | 6.385 | 5.640 (5.640-5.754) | 6.198 | 5.706 | 5.680 | 5.674 |
| Parabola | 4.718 | 4.331 (4.318-4.399) | 4.551 | 4.343 | 4.377 | 4.350 |
| Skyline Straight | 3.307 | 3.197 (3.190-3.215) | 3.300 | 3.225 | 3.240 | 3.235 |
| Chicane | 4.494 | 4.011 (3.952-4.015) | 4.447 | 4.174 | 3.980 | 4.019 |
| Switchback | 4.566 | 4.139 (4.120-4.185) | 4.473 | 4.280 | 4.196 | 4.274 |
| Corkscrew | 4.291 | 3.563 (3.539-3.594) | 4.263 | 3.704 | 3.694 | 3.700 |
| Eagle | 3.582 | 2.668 (2.555-2.695) | 3.726 | 2.801 | 2.613 | 2.607 |
| Ascent | 2.608 | 2.379 (2.377-2.381) | 2.614 | 2.381 | 2.372 | 2.371 |
| Springboard | 3.132 | 3.032 (3.031-3.058) | 3.177 | 3.014 | 2.983 | 2.994 |
| *Dreadnought Jump (no override)* | 2.535 | 2.541 | 2.578 | 2.574 | 2.576 | 2.575 |
| *Landing Strip (no override)* | 2.195 | 1.950 (1.913-1.950) | 3.071 | 2.284 | 2.068 | na |
| **11 sections** | 44.315 | 39.112 | 43.609 | **39.706** | **39.217** | **39.341** |

- **The rate part on v0.12.0** (car15 against car14's fit run: same physics, the line's rate part off): −3.903, −4.392 and −4.268 s over
  the 11 sections. car15 is faster in 11 of 11 on all three runs.
- **The rate part on the head's physics** (run 11 against run 10): −5.203 s over the same 11.
- **car15 against run 11's lap 3:** +0.594, +0.105 and +0.229 s. It is faster in 2, 5 and 4 of the 11.
- inferred: most of car11's corner gain carries over to v0.12.0 on this stretch. The rest of the lap, Bridge Turns to Taper Turns, has no
  car15 time.
- Eagle on run 1 (2.801) is 0.19 s over runs 2 and 3. E §6: on runs 2 and 3 the car left the ground at row 4528 for 0.56 s, and on run 1
  it crossed with wheels loaded. inferred: the box start changes the speed into Eagle. Not read further.
- **n:** 2 recorded jump passes for the run-out, and 3 partial runs for the sections. Each run starts from the pit box.

### 12.3 Checked, and inferred

- checked: every read ran with acs.exe at 0 and RUN-IN-PROGRESS.txt absent (each command behind the gate). E's section 643212ff8 had landed
  before this file was written.
- inferred: the bounce at +0.67 s is the touchdown's, which the flight sets. That is the aim car16 carries, and it is what his 05:34 words
  name: "either didnt do the turbine override or didnt do it enough to land perfect".
- inferred: the section times are flying from Follow Through on. The box launch ends inside The Spiral: about 311 km/h by row 240 on run 1,
  and The Spiral runs to row 1650.

**Commands,** in `C:\consonance-scratch\`, each behind `[ "$(tasklist | grep -i -c acs.exe)" = 0 ] && [ ! -e e-ls2/RUN-IN-PROGRESS.txt ]`:
- In `p-l296c15\`:
  - `node runout.js <rec> 74.890 154.874` → `runout15.out`;
  - `node rollbank.js <run10 rec> <run10b rec> <run11 rec> -- <rec> 74.890 154.874` → `rollbank15.out`;
  - `node touches.js` → `touches15.out`, `node trade.js` → `trade15.out` and `sh bins.sh` → `bins15.out`, with the same arguments;
  - `node ../p-l296/spin.js <rec>` → `spin15.out`;
  - `node leave.js <rec> 74.890 154.874` → `leave15.out`, and on 10b with 80.721 168.604 278.101 → `leave10b.out`.
- In `p-l296s\`:
  - `node split.js rec <rec> 11 76 | 93 156 | 173 235.131` → `ai15_*.out`;
  - `node split15.js` → `split15.out`.

NEXT: librarian reads §12 when this ring lands; car16 (the aim) is the next landing run, and car15's run-out is not read as LAND_REC_S
alone
