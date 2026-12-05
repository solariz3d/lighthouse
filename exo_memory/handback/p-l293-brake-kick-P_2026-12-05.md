# L293: run 7's braking against his 13 corners, DROP_MS2 against his deceleration, and run 7's kick by my measure (pane P, machine L, 2026-12-05)

Packet: `exo_memory/loop/packet_t180_ai_driver_ls2_on_L_2026-12-04.md`. This answers the chair's L293 message of 00:28 (06:28:40Z). Tier: just
do it. It was read only, offline, with labels only.
- **Run 7's record:** `C:\consonance-scratch\e-ls2\runs\ls2-run7\rec\`.
- **His 27 Aug lap:** the sha-equal replay copy (282fab7a…).
- **His 13 brake-on corners:** `handback/p-l292-shifts-P_2026-12-04.md`.
  - The cited blob db86c99f is that file at bed95e9de. Its corner table is the same as HEAD's; ca27fd289 changed only the NEXT line.
- **Scripts:** `C:\consonance-scratch\p-l293\`.

His word (05:40): *"almost too heavy and scared on the brake"*.

## 0. The answer

**1. The AI barely uses the brake. Its pedal is never above 0.17, and on most corners never above 0.1. The speed goes in the corners, with the gas on.**
- On all 34 corner passes the AI bottoms out **40-159 km/h under his apex speed**.
- **Its own target at each apex equals his apex speed** (408 against 407.5, 282 against 281.8, and so on). So the target is right and the
  car does not hold it.
- **65% of the speed it loses** between his brake row and its apex goes on frames with no brake (2,559 km/h on brake frames, 4,801 off
  them).
- On those frames it slides:
  - its slip, the angle between velocity and heading, has a median of **5-12°** per corner, against **0.7°** on straights;
  - its gas has a median of 0.25-1.0, and on the 1920 corner it is at **1.0** throughout.
- **inferred:** what he reads as "heavy and scared on the brake" is the car scrubbing speed sideways into every corner, not braking. This is
  B's to read in the drive and tyre model (the fixed push through forceless tyres, "Collated 05:1x").

**2. DROP_MS2 = 30 m/s² is gentler than his braking: 0.51-0.83 of his mean, and under his peak on every corner.**
- His brake spells average **36-59 m/s²**, with peaks of **42-68 m/s²** over 0.1 s and the pedal at ≥ 0.9 for 91-99% of each spell.
- Off the pedal, coasting on the ground, he loses 14-15 m/s² at 250-450 km/h.
- The target's steepest 20-row fall is **30-33 m/s²** on 9 of the 11 corners the AI drove, where the braking pass binds.
- Where the AI does brake over 0.1 (7 passes over 3 corners), it averages **28-29 m/s²** and peaks at **36-40 m/s²**. That is the target's
  30, which it tracks.

**3. Run 7's kick by my measure is 8.5-9.6 m/s at the wheels-clear lip, against his 4.1-6.3.**
- That is 1.4-2.3× his. By the same measure, run 6 gave 10.9-11.0.
- At the flight-mode lip, 9-13 ms later, it is 11.2-11.9 (run 6 by the same measure: 12.4-12.5).
- **The measure is sensitive to the lip frame for this car:**
  - the AI's kick rises within about 0.03 s of the lip; his starts rising 0.045-0.12 s before it;
  - so the ±0.03 s velocity, kept from my replay reads, catches his whole kick but only part of the AI's at the first wheels-clear frame.
- The figure in his units is the wheels-clear one, because my replay reads took the lip as the first frame with all four wheels clear.

## 1. Where the AI brakes in run 7, against his 13 brake-on corners

**Which passes:** a corner is read on a pass only when the pass drives it whole (p209 = 1 from the previous corner's apex to 30 rows past
this one's).
- Five passes reach the lip, and two more stop early.
- Only pass 5 drove past the landing, so each corner after the lip has one reading.
- **Corner 65 has no comparison:** the AI comes off the pit line there (mode 6 to row 91).

**Terms used below:**
- "his row" is where his brake spell begins: the brake > 0.1 run that holds the table's row, walked back to its start.
- d is the AI's row minus his row; − means earlier.
- km/h figures are ranges over the passes.

| his corner (brake row → apex) | passes | his km/h at his brake row | AI km/h at his brake row | AI brake > 0.1 | AI brake > 0.02 (d, km/h) | AI brake max | AI lift (gas < 0.1) | **AI apex km/h** | his apex = the target's | lost off the brake / on it | slip off the brake |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1519 → 1801 | 6 | 549.8 | 497-505 | never | −41 to +143, 445-535 | 0.04-0.06 | +17 to +52 on 4 of 6 | **249-263** | 407.5 | 108-199 / 81-165 | 9.8-11.5° |
| 1908 → 2047 | 6 | 451.4 | 276-290 | never | never | 0 | never | **179-199** | 281.8 | 136-166 / 0 (gas 1.0) | 6.5-7.7° |
| 2803 → 2959 | 6 | 489.0 | 390-398 | never | +49, +53 on 2 of 6 | 0-0.04 | never | **212-219** | 322.4 | 160-212 / 0-47 | 5.1-5.8° |
| 3310 → 3508 | 5 | 489.1 | 433-434 | **+54 to +57, at 381-384** | +9 to +12, 420-423 | 0.16-0.17 | +103, +104 | **176-181** | 236.1 | 56-61 / 209-214 | 8.2-9.2° |
| 4772 → 5032 | 5 | 467.9 | 380-384 | at +232 on 1 of 5 | −597 to +207 | 0.08-0.10 | never | **192-198** | 237.6 | 155-186 / 84-110 | 5.8-7.6° |
| 6040 → 6156 | 1 | 401.3 | 316 | **+48, at 309** | +33, 327 | 0.15 | +78 | **201** | 267.4 | 36 / 109 | 12.4° |
| 6304 → 6387 | 1 | 361.5 | 323 | never | never | 0.02 | never | **180** | 283.6 | 157 / 0 | 8.4° |
| 7213 → 7297 | 1 | 493.0 | 417 | never | −634 (an earlier dab) | 0.05 | never | **251** | 384.8 | 186 / 0 | 7.9° |
| 7507 → 7601 | 1 | 387.7 | 227 | never | never | 0 | never | **195** | 259.6 | 77 / 0 (gas 1.0) | 5.2° |
| 8068 → 8247 | 1 | 486.7 | 428 | **+14, at 415** | −15, 440 | 0.13 | +17 | **206** | 303.6 | 115 / 117 | 11.1° |
| 8527 → 8619 | 1 | 388.2 | 329 | never | never | 0 | never | **193** | 281.7 | 164 / 0 | 6.3° |

**What the table shows:**
- **The brake point:**
  - where the AI brakes over 0.1 (3310, 6040, 8068), it is 14-57 rows after his brake point. At 4772 it does so once in 5 passes, a 0.04 s dab
    at 0.10, 232 rows after him;
  - on 7 of 11 corners it never brakes over 0.1, and on 3 of them (1908, 7507, 8527) it never touches the brake at all.
- **Its speed on arrival:** it reaches his brake rows 39-175 km/h slower than he does. That is mostly the previous corner's loss carried
  down the straight; run 6's slow drive is the other part.
- **One series, rows 1700-1812 on pass 3 (t 227.4-228.6 s), shows where the speed goes:**
  - the AI goes 424 → 264 km/h entering the 1789-1970 bank;
  - brake 0.00-0.03, gas 0.21-0.81, target 409-412;
  - no contact (`coll` 0); all four wheels read loaded, with two frames where the rear two read unloaded, until roll passes about 44°;
  - its slip goes from about 5° to 10-13°.
- **The slip's baseline:** a median of 0.71° over 2,183 straight frames (|steer| < 0.02, |roll| < 5°, no brake, over 300 km/h).

## 2. DROP_MS2 = 30 m/s² against his real deceleration, corner by corner

**His braking** (`his27.js`):
- the spell is the brake > 0.1 run;
- mean = km/h in minus km/h out, over the spell's time;
- peak = the most over 7 frames (0.105 s).

**The target** (`tgt7.js`, run 7's p204 by row):
- its fall starts where, walking back from its low near his apex, the row before is no longer higher;
- "steepest" is the most over any 20 rows of that fall.

| his corner | his km/h in → out | his spell | **his mean** | **his peak** | pedal ≥ 0.9 | **30 / his mean** | target falls (rows, km/h) | target's steepest 20 rows | AI's own braking (brake > 0.1) |
|---|---|---|---|---|---|---|---|---|---|
| 65 → 237 | 562.7 → 325.7 (from the lap's start) | 1.76 s | 37.5 | 39.6 | 0.98 | 0.80 | (pit line) | – | – |
| 1519 → 1801 | 549.8 → 500.0 | 0.24 s | 57.6 | 65.7 | 0.94 | 0.52 | 1604 → 1785, 468 → 408 | 30.0 | none |
| 1908 → 2047 | 451.4 → 343.0 | 0.51 s | 59.0 | 63.4 | 0.91 | 0.51 | 1986 → 2033, 307 → 282 | 16.2 | none |
| 2803 → 2959 | 489.0 → 360.4 | 0.78 s | 45.8 | 66.7 | 0.96 | 0.66 | 2636 → 2945, 446 → 322 | 33.0 | none |
| 3310 → 3508 | 489.1 → 249.6 | 1.77 s | 37.6 | 53.6 | 0.96 | 0.80 | 3257 → 3496, 472 → 236 | 30.0 | 28.2-28.8 mean, 36-40 peak (5 passes) |
| 4772 → 5032 | 467.9 → 371.9 | 0.63 s | 42.3 | 46.7 | 0.95 | 0.71 | 4919 → 5019, 354 → 238 | 33.0 | none |
| 5612 → 5784 | 498.0 → 339.9 | 1.10 s | 40.1 | 45.6 | 0.99 | 0.75 | (after the landing; pass 5 began at 5633) | – | – |
| 6040 → 6156 | 401.3 → 277.2 | 0.93 s | 37.1 | 44.0 | 0.98 | 0.81 | 6128 → 6142, 270 → 267 | 0 | 28.4 mean, 37.0 peak |
| 6304 → 6387 | 361.5 → 314.5 | 0.36 s | 36.2 | 42.5 | 0.92 | 0.83 | 6289 → 6375, 349 → 284 | 30.0 | none |
| 7213 → 7297 | 493.0 → 399.8 | 0.50 s | 52.3 | 67.7 | 0.94 | 0.57 | 7160 → 7279, 477 → 385 | 30.0 | none |
| 7507 → 7601 | 387.7 → 299.0 | 0.45 s | 54.8 | 63.3 | 0.97 | 0.55 | 7297 → 7590, 385 → 260 | 31.5 | none |
| 8068 → 8247 | 486.7 → 327.1 | 1.05 s | 42.2 | 50.1 | 0.99 | 0.71 | 7925 → 8235, 427 → 304 | 30.0 | 29.2 mean, 39.2 peak |
| 8527 → 8619 | 388.2 → 306.0 | 0.54 s | 42.3 | 55.9 | 0.94 | 0.71 | 8406 → 8604, 390 → 282 | 30.0 | none |

- **He brakes for 0.24-1.77 s at full pedal, at 36-59 m/s² mean.** Coasting takes 14-15 m/s² (`his27.js`, gas and brake under 0.05,
  on the ground: 14.3 at 250-350 km/h, 15.4 at 350-450).
  - inferred: his brakes add about 22-45 m/s² over what drag takes off.
- **The target's fall is 30 m/s² at its steepest**, so it starts dropping earlier than he brakes and reaches his apex speed by the apex. The
  fall's start rows above include his own lift before the brake, since the cap follows his speed.
- On 1920 and 6040 the target hardly falls (16.2 and 0). The rows before them are already low: the cap holds his slower speed there.
- **inferred:**
  - raising DROP_MS2 toward his 36-59 would let the target brake later and shorter;
  - it would not raise the AI's apex, which is 40-159 km/h under a target that is already his;
  - the time is in the corners (§1), not in the braking zone.

## 3. Run 7's kick in my units

**The measure** (`p-l292-n23-jack1-P`, jsum.js), ported to the record (`kick7.js`):
- the excess vertical speed over the ramp's grade at the lip, minus its least over −0.105 to −0.06 s;
- velocity over ±0.03 s;
- the grade from the road mesh 2 m behind and 2 m ahead of the car along its heading (`road_ca0c4c676eee.bin`, L-S2's).
- **The surface choice:** the mesh has **two road surfaces 0.39 m apart** under the ramp. Choosing the one nearest the car's height flips
  between them over 4 m and gave false grades of about 2° (kicks of −2.9 to +1.9). The port takes the top surface within 3 m below and 1 m
  above the car. My replay reads used the wheel contacts, which sit on the top surface.
- **Checked against B's run-6 reading:**
  - on run 6's two lips the port gives 10.89 and 11.02 at the wheels-clear lip, and 12.50 and 12.43 at the flight-mode lip;
  - B's `kick6.js` gave 12.04 and 12.57 at the wheels-clear lip, with a constant 7.68° grade and a ±1-sample velocity.
  - The difference is the smoothing: the AI's excess is −0.9 at −0.048 s, 2.7 at −0.022 s and 13.2 at +0.005 s, so it rises within about
    0.03 s.

| run 7 pass | lip t (s) | lip km/h | grade at the lip | least over −0.105..−0.06 | **kick, wheels-clear lip** | kick, flight-mode lip (+9-13 ms) |
|---|---|---|---|---|---|---|
| 1 | 194.089 | 439.8 | 7.47° | −0.37 | **8.58** | 11.42 |
| 2 | 273.252 | 440.4 | 7.47° | −0.40 | **9.18** | 11.87 |
| 3 | 360.378 | 440.0 | 7.48° | −0.46 | **8.50** | 11.86 |
| 4 | 500.566 | 440.0 | 7.47° | −0.37 | **8.52** | 11.39 |
| 5 | 577.549 | 440.6 | 7.47° | −0.48 | **9.57** | 11.19 |
| run 6, for scale | 91.598, 179.345 | 416.6, 404.8 | 7.48° | −0.73, −0.94 | 10.89, 11.02 | 12.50, 12.43 |

- **His band is 4.1-6.3 m/s** (L-S2's six passes 3.95-6.25; the profile lap 4.09). It was read on the replay's ~66 Hz frames, with the same
  ±0.03 s smoothing.
- **By the same measure, run 7 is 1.3-2.5 m/s under run 6 at the wheels-clear lip** (12-23%), and 0.6-1.3 m/s (5-10%) at the flight-mode
  lip. It is 2.2-5.5 m/s over his band.
- By A's and C's measure run 7 is 12.5-13.5 against run 6's 13.6-14.2, about 7% less. How much the 1.09 s hold moved the kick depends on the
  lip frame for this car; the comparison that holds is run 7 against run 6 by one measure at one lip.

## 4. Checked, and inferred

- **Checked** (by the commands in §5):
  - every row, km/h, brake, gas, slip and deceleration above;
  - the targets at the apexes;
  - the kick on runs 6 and 7, and the two road layers.
- **Inferred:**
  - that the corner speed loss is sideways scrub from the drive and tyre model;
  - that raising DROP_MS2 would not raise the apex;
  - his brakes' share over drag;
  - which kick figure is "his units". I chose the wheels-clear lip because my replay lip was the first frame with all wheels clear.

## 5. Commands

All run in `C:\consonance-scratch\p-l293\`, with `R7 = C:/consonance-scratch/e-ls2/runs/ls2-run7/rec`:
1. `node his27.js ../p-l292/rep/his_270826-042552.acreplay ../p-l292/lap_270826-042552.json ../p-l292/cap/ls2_landing1_capped_his_L.csv`.
   Its corner lines are kept as `his27_corners.json`.
2. `node ai7brake.js R7`, `node ai7slow.js R7`, `node slip7.js R7` and `node tgt7.js R7`.
3. `node kick7.js R7 ../p-l292/road_ca0c4c676eee.bin`, and the same with run 6's rec for the check against B.

Scripts (sha256, first 16): `rec.js` 0d92928e255aac70, `his27.js` fb4768fd7e6c5a62, `ai7brake.js` 434450286b8da903, `ai7slow.js`
a8d9b82b544f691d, `slip7.js` 1e02c302aba0c98c, `tgt7.js` 7fbd324585903264, `kick7.js` 260b8ca17bd47913.

NEXT: librarian reads this when the ring lands; the chair hands B §1 (the corner speed goes off the brake, at 5-12° of slip) beside the pace read
