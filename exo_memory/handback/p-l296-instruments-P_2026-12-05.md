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
0)` on copies of both of his L-S1 replays (version 16, 30 ms frames; 7,318 and 2,565 frames of `ohyeah2389_t180_mach6`).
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
  - that `car.clutch` is his pedal, so the turbine pedal is 1 − clutch;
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

**The contradiction, named, not resolved.**
- At 03:40 he said he uses the turbine in the air to bring the nose down.
- The override (his turbine control) was in only on the run-up, 1.45-0.89 s before the lip (§0.4), and is out on every frame of every
  flight.
- The gas was pulsed in the air, and gas alone drives the turbine target to 0.4 (or to 1, if the drift passes 60°).
- So the frames carry two readings, and they do not choose between them:
  - (a) what he calls "the turbine" in the air is the gas, whose turbine part is 0.4;
  - (b) "use the turbine in the air" is how he means the run-up override.

**His 95% landing is not marked yet.** B has not named its pass. checked: `p-l296-landing-B_2026-12-05.md` at HEAD ff9a2b51e names no
session. The row gets marked when B names it.

NEXT: librarian reads this when the ring lands; the chair rules whether the reader moves into the driver repo's `practice/tools` beside the app, and whether the app's flush-on-close change goes to him
