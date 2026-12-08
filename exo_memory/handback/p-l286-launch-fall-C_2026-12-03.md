# L286 his launch, the fall, and where car 1 comes down on track 6 (pane C, L): his extra climb at the lip is most likely the jack; the car's parts give his fall within about 0.3 g at every sample; car 1 as it is today comes down PAST the landing road (registered). My track-6 value −9 is WITHDRAWN: it assumed his launch, and without the jack car 1 comes down short there. The value is −1

Seat: pane C (seat 0845a868, L). It answers the chair's order of 2026-12-03T13:10:40Z, "Ruled 07:1x" (packet
`loop/packet_t180_ai_driver_rebuild_on_L_2026-12-03.md`, librarian e26bdc2).
- TIER: check it (reads, arithmetic and a registered line).
- **His L-S2 flight and the landing road** are read in place from P's local note (`C:\consonance-scratch\p-ls2-jump\jump.json`). Only
  times from the lip, angles, g and categories are copied here. Lengths and heights stay in scratch, in my outputs under
  `C:\consonance-scratch\c-l286\ls2\`.
- **No car code is in this file.**

## 0. The answer first

### 1. Is the 3.6 m/s the jack? inferred: most likely, yes; no file shows his input

- **The size, re-measured:**
  - A parabola over his six climbing samples (386 to 391) gives a vertical speed at the lip of **21.3 m/s**, a path of 9.8°.
  - The ramp's 7.5° at 452 km/h gives 16.4 m/s.
  - **So 4.9 m/s the ramp did not give**, more than the 3.6 m/s from the sample-centred 9.1° (`ls2/check.out`).
- **It began before the lip.** Between his last two samples over the ramp (−0.19 and −0.06 s from the lip), his centre's height over
  the road went from about 0.47 to 0.82 m. inferred: the car was rising off the ramp at about 2.7 m/s.
  - The ramp is straight at 7.5° to the lip (P's note), so no kicker did it.
- **His suspension cannot give it:**
  - each corner is a coil of 80,000 N/m (`suspensions.ini:56-70`) with a tyre of 270,000 N/m in series (`tyres.ini:24`, `:73`);
  - the suction's pull at 452 km/h is at most <masked> N per m/s × 125.6 m/s ≈ 25 kN (`script.lua:377-386`);
  - inferred: releasing that preload as the suction lets go gives a few tenths of a m/s.
- **The jack can give it** (my jack read, `p-l286-jack-track6-C_2026-12-03.md` §0.1):
  - his car's rods push at up to about 41 kN each on contact (`script_jumpjack.lua:116`);
  - 4.9 m/s on 850 kg is about 4,200 N·s, so four rods for about 0.03 s;
  - a tap fires full force on his car (`:110`).
- **Not settled:** P found no file on L that carries his pedals or the jack for this lap (P §3). He said he needed the jack on the
  ledge. He has not said whether he used it on L-S2.

### 2. The fall, from the car's own parts, against his

- **The parts:** 1 g, plus the body wing (2 m², `wing_body_AOA_CL.lut`) and the stabilizer (1 m², `wing_fin_AOA_CL.lut`) as
  downforce, over his weight.
  - At his own speed and body − path, sample by sample. Each wing's angle of attack = its ANGLE − (body − path), the convention run
    9b settles.
  - His suction is off in the air: its ray reaches 1.0 m and fades out by 0.9 m (`script.lua:377-378`).
- **The parts give his measured fall within about 0.3 g at every sample** (`ls2/fall.out`, his heights' second differences):

| t from the lip, s | 0.20 | 0.33 | 0.46 | 0.59 | 0.72 | 0.85 | 0.97 | 1.10 | 1.23 | 1.36 |
|---|---|---|---|---|---|---|---|---|---|---|
| measured, g | 2.65 | 2.65 | 3.20 | 3.44 | 3.74 | 3.98 | 3.98 | 3.56 | 3.68 | 3.50 |
| parts at −9 to +6, g | 2.58–2.80 | 2.66–2.89 | 3.10–3.33 | 3.48–3.70 | 3.67–3.89 | 3.66–3.88 | 3.59–3.81 | 3.58–3.80 | 3.54–3.77 | 3.50–3.73 |

- **Over the whole flight:** the parts' mean is 3.33 to 3.55 g across the stabilizer's range. Measured, it is **3.51 g** (my own fit
  of samples 386 to 396 reproduces P's).
- **On the way up it is not 2.25 g.**
  - The climbing samples' own parabola gives **2.97 g**. The parts give 2.6 to 3.1 g there.
  - inferred: the librarian's 2.25 g is the climb arithmetic with the lip's vertical speed at the sample-centred 9.1° (19.8 m/s).
    The fit puts it at 21.3 m/s.
  - So the extra climb is at the lip (item 1), not a lighter fall in the air.
- **What sets the fall: the body's attitude, not the stabilizer directly.**
  - The stabilizer's own force moves the fall by about ±0.1 g across its whole range.
  - inferred: each degree of body under the path adds about 0.24 g at 452 km/h (the body wing's slope, about 0.104 per degree, on
    2 m² at 9,662 Pa).
  - The stabilizer acts through the attitude it trims to.

### 3. REGISTERED: where car 1 comes down on track 6 at his lip speed, as it is today

**Car 1 as it is today:**
- no jack, so it leaves on the ramp's 7.5°;
- its own stabilizer, 6;
- the jet idle in the air (run 9b);
- B's suction, with its 2 m reach, over road only.

**The model:** my pitch model (scratch `trim/trim_model.js`, analysis only; `ls2/scan6.out`).
- Calibrated on run 9b's nose rise.
- The landing road from P's note: the descending face, then the dip and the climb.
- 16 cases at each lip speed: stabilizer gain 0.6 or 1; lip body − path −2° or 0°; jet 0 or 500 N; inertia × 0.8 or 1.25.
- "Short" means its centre is under 0.5 m over the landing road's first station as it reaches the gap's end.

| | at 429.4 km/h | at 452 km/h | at 474.6 km/h |
|---|---|---|---|
| **today, 6** | **PAST 16 of 16**, air about 3.1 s | **PAST 16 of 16**, air about 3.1 s | **PAST 16 of 16**, air about 3.1 s |

- **Registered: at his lip speed (within 5% of 452 km/h), car 1 as it is today comes down PAST the landing road's descending face,**
  on the dip's floor or the climb beyond it.
  - It is about 3.1 s in the air, against his 1.5 s.
  - It lands with its path about 15 to 20° steeper than the road under it (scratch `C:\consonance-scratch\c-l286\ls2\land6.out`, not in the room: it holds lengths).
  - inferred: the stabilizer at 6 trims the nose up over the path, the body wing unloads, and the fall comes down toward 1 g.
- **If it comes down on the descending face or short at 6, my reading of the fall is wrong for track 6:** the body wing's load
  through attitude, with the stabilizer trimming the nose up. Nothing in my track-6 values stands then.
- **A safety note for E** (inferred): a landing on the climb at about 3 s, path 15 to 20° into the road, may be the run's last. R0
  at 6 on track 6 risks that.

### 4. Correction: my track-6 value −9 is WITHDRAWN; for car 1 without the jack it is **−1**

- **What I had** (`p-l286-jack-track6-C_2026-12-03.md` §0.5, room 607468605): −9, from his launch, a path of +9.1° at the lip.
  - That launch has the jack's climb in it (item 1). Car 1 has no jack, and leaves on the ramp's 7.5°.
  - **At −9 car 1 comes down SHORT in every case:** its centre is 5 to 10 m under the landing road's start as it reaches the gap's
    end (scratch `ls2\clear.out`, not in the room: it holds heights against the road). His "can mess up some jumps", exactly.
- **How my first run hid it:** my model only looked for the road past the gap's end. A car already below the road's start was
  counted as "on" at the edge. The clearance check above was added to catch that, and every −9 case is short.
- **The values for car 1 without the jack** (`ls2/scan6.out`; 16 cases each, and three lip speeds):

| value | at 452 km/h | at 429.4 | at 474.6 |
|---|---|---|---|
| −5 and lower | short 16 | short 16 | short 15 or 16 |
| −3 | short 11, on 5 | short 13, on 3 | short 7, on 9 |
| −2 | short 4, on 12 | short 9, on 7 | short 1, on 15 |
| **−1** | **on 14**, past 2 | short 3, **on 13** | **on 12**, past 4 |
| 0 | on 9, past 7 | on 12, past 4 | on 4, past 12 |
| +1 and higher | past (8 to 16) | past | past |

- **The value: −1.** It is the one value that comes down on the landing road in most cases at all three lip speeds (39 of 48).
  - The window is narrow: −2 to 0. inferred: two clicks either way go short or past.
- **Its registered predictions, in place of −9's:**
  - at −1, car 1 comes down on the descending face on at least 3 of 4 crossings, about 1.9 s in the air;
  - it is inside his whole band (attitude, rate and path) on at most one crossing in four. inferred: the model puts at most 2 of 16
    cases in band at any value.
  - **If it comes down short at −1,** the fall is stronger than my parts give for car 1. The search moves up by one click.
  - **If it comes down past at −1,** the fall is weaker. The search moves down by one click.
- **What this means for the design** (inferred):
  - Without a jack, the AI's trim window for this jump is two or three clicks wide. His launch, with the extra climb, has room for
    much more downforce.
  - So **the jack is not only a ledge tool. It changes which trim a jump allows.** That is the chair's question of whether to give
    the AI the jack (my jack read §0.1).
- **R0 and R0b on track 6 are better run at −1 than at 6,** for the reason in item 3. My −9 recommendation is withdrawn with the
  value.
- **The comparison with his samples I filed in the design note's ADDED 13:1xZ** (`trim/vs_his.out`, 10 of 10 within ±4° at −9) used
  his launch. It does not apply to car 1 without a jack. It is re-labelled there.

BASE: none in a repository (reads and arithmetic; the room changed only by this hand-back, its evidence and the two corrections)
