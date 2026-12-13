# p-l361-smoke-C — Black Box's billows, beside the lit streaks (2026-12-12)

Seat: pane C (sibling-0845a868), machine D. Order: [chair:MAIN] 2026-12-13T00:59:10Z, L361 smoke. Tier: check it (a look), with one frame-time row.
Branch `c-l361-smoke` on the builder, from main 38ba12291. Commit: e57c7b65d282909501734f8d276a998ab6a21852 (pushed, read back).

## 1. What was built

- **`app/home/world/themes/smoke.js` (new).** This is Black Box's smoke (`ui/smokesim.js`, `ui/glcore.js` progSmoke, the gate in `ui/carrender.js:279-281`) ported to TSL as its own piece. `billowsPiece({ THREE, TSL, uP, KEY, HAZE, TOP })` returns `{ step, info, dispose }`.
  - **Puffs.** A pool of 420 (Black Box's cap), held structure-of-arrays. A full pool recycles its oldest puff. There are two kinds, as in Black Box: the main puff (buoyant, curling, relaxing) and the low haze puff.
  - **Step.** Fixed at 60 Hz with up to 4 catch-up steps. Wheel positions are interpolated across the steps. Each puff inherits 0.62 of its wheel's velocity. Curl noise is baked once (Black Box's grid, frequency and strength). Build-up is SLIDE_GAIN/TAU/MAX as in Black Box.
  - **Draw.** Instanced camera-facing billboards, over the water and in the mirrored twin.
    - Two scrolling noise layers per puff, with an edge carved by the noise.
    - Half-Lambert lighting against our key light, plus a hemisphere ambient from HAZE→TOP, with Black Box's vertical self-shadow.
    - Premultiplied alpha.
    - Soft-particle depth fade (0.6 m) against the floor and the car, plus a fade near the water line.
- **The gate, billows only:** `SMOKE_ON = 9`, `SMOKE_RANGE = 14` (full by 23°), on each wheel's angle off its travel (`STEER.slip`, the same value the streaks read). The lit streaks (train 16) are untouched and ungated.
- **`themes/mirror.js`: three lines, each commented with its purpose.**
  1. `import { billowsPiece } from './smoke.js';` (after the STEER import)
  2. In the tick, after `if (m && m.smoke) smokeStep(rec, m);`: `if (m) (ctx.billows ||= billowsPiece({ THREE, TSL, uP, KEY, HAZE, TOP })).step(dt, rec, m, past, tv, capturing);`
  3. In `dispose()`: `if (ctx.billows) { ctx.billows.dispose(); ctx.billows = null; }`

  Not touched: `feedback()` (A), `cullAll`. The piece sets its own visibility each tick from `capturing`, so the environment capture never sees it.
- **Left out, as ordered:** the track collider, the air grid, the far cascades. Also not carried: Black Box's density-merge composite pass (the puffs blend directly).

## 2. Departures from Black Box (each is a knob in smoke.js, named)

- `speedFac` (Black Box's speed curve) is ported, but read at `SHOWN_KMH = 240` rather than at the hub's speed.
  - Read at the hub's travel (20 m/s, about 72 km/h), the curve gives 7 %, and no smoke showed (b5).
  - Without the curve at all, a held slide filled the frame (b3, b4).
  - The hub's 20–35 m/s is a display pace, not the speed the car stands for.
- `SIZE = 0.45`. inferred: the hub camera stands nearer the car than Black Box's chase camera (from the stills: the car fills about half the frame's width). At Black Box's size the camera sat inside the cloud (b3_s3, b6_s3).
- `GAIN = 1.8` on alpha and `LEVEL = 0.62` on colour. White smoke on a white world read as nothing at Black Box's alpha (b2).

## 3. Proof

The bench is headless Chrome, title `zz-headless-test`, with no window on his screen. The harness is `C:/consonance-scratch/c-l361s/run/smoke.cjs`, run as `BENCH_APP=<worktree>/app MODE=turn|time TAG=<t> node smoke.cjs`. Stills stay in scratch because they show a real car: `C:/consonance-scratch/c-l361s/run/shots/`.

**Stills and the turn strip, final code (tag b7), LOOKED at:**

    checked: C:/consonance-scratch/c-l361s/run/smoke_b7_turn.json (sha256 23cf175760ee…) → slips per wheel (deg), puffs, build
      shallow [16.9,16.6,15.4,15.1]  puffs 420  build [0.77,0.76,0.72,0.71]   b7_shallow.png sha256 9f11c67ef0a8…
      deep    [52.1,53.6,53.9,55.6]  puffs 420  build 0.9 x4                  b7_deep.png    sha256 374750c15bd8…
      strip s0..s5, 400 ms apart, slip 53.6 → 64.0 on the first wheel        s0 92f8711279aa… s1 2eb57004c8a6… s2 02f29cc3e909…
                                                                             s3 64fd4230b0d9… s4 c43914706eda… s5 80ee995c5d10…

**What I saw:**
- **Deep, and the strip.** The billows read as a soft, warm, lumpy cloud behind and beside the rear wheels, and again in the water's twin (s3, s5).
  - Each frame of the strip shows the cloud in a different shape, so the cloud moves frame to frame.
  - The lit streaks stay as they were, in front of and under the cloud (deep: the gold sheets on the water to the right of the car).
- **Shallow (15–17°).** There is only a light haze at the rear. That is the gate's early range.
- **Edges.** A's gold feedback trail lies over the floor behind the car. It softens the puffs' edges and tints them warm, so on the floor the noise-carved edges read less than they do in the air.
- **s1, from behind.** It shows little: the cloud is behind the camera's side of the car.
- **Overall.** They read as smoke rolling off the car in a slide. They are not the crisp, separate billows of Black Box's darker tracks: on this white world the contrast is low. His eye is the check. The knobs are named in §2.

**Errors.** 8 in the turn run and 10 in the time run, all of kinds already present.
- They are one 404, one render-pipeline creation failure ("Color target has no corresponding fragment stage output", targets[1]), and its repeated validation errors.
- The same pipeline failure appears in the depth runs without the billows (`C:/consonance-scratch/c-l361d/run/depth_w4_stills.json`, `depth_w4_pair.json`: 1 each), so it is not from this change.

**Frame time, one row:**

    checked: C:/consonance-scratch/c-l361s/run/smoke_t1_time.json (sha256 08fc1f7831d7…) → n 2027, p50 3.8 ms, p95 5.5 ms, max 21 ms; billows {puffs 420 of 420, build 0.9, bakeMs 67}
    checked: heavy-run --run --exclusive --timing, waited behind P's train 19 named-test hold (it cleared at 01:24:19Z); acs.exe count 0 just before; no other hold during

- The row was taken with the pool full (420 puffs) and all four wheels building.
- It is under A's 6.9 ms p95 bar.
- inferred: the billows' cost is small. My earlier rows on another base read p95 5.5–5.7 (`depth_d3_time.json`, `depth_m1_time.json`), but those are not a same-session baseline.
- The 21 ms max is one frame; I did not trace it.
- **Install.** Trains 18 and 19 are built and wait for his next "hub closed". I read that as not blocking a one-minute row, as A's row at 01:21Z did. If his close had landed during it, the install would have waited about a minute behind me.

**Tests** on e57c7b65d's tree (`world-wheelsteer.test.js` reads mirror.js):

    checked: node --test app/test/world-wheelsteer.test.js app/test/home-world-connect.test.js app/test/home-world-pick.test.js → tests 18, pass 18, fail 0 (C:/consonance-scratch/c-l361s/run/tests3.log)

**Scans:**

    checked: keyscan680 38ba12291..e57c7b65d → {"terms":9,"lines":169,"hits":{},"control":3}; the two banned names 0; AC install-path terms 0
    checked: git ls-remote origin refs/heads/c-l361-smoke → e57c7b65d282909501734f8d276a998ab6a21852

## 4. Corrections, including mine

- **b1: billows dark grey/black, none at the tyre.** Two causes:
  - I premultiplied in the shader and the material premultiplied again. Fixed: the shader returns straight colour and alpha.
  - A full pool dropped new puffs. Fixed: the oldest puff is recycled.
- **b2: billows almost invisible.** A red debug colour (scratch only) showed a large cloud behind the car, and in one strip frame the camera sat inside it. That is what led to GAIN, then the speed curve, then SIZE.
- **b5: I first fed `speedFac` the wheel-to-wheel distance per frame.** That read near full (build 0.84 at b4), where the travel gives 7 % (b5). inferred: those wheel positions are not in one fixed frame between ticks; I did not chase why, since the travel is the right input. I then fed it the car's travel speed, which gave 7 % and no smoke (b5). Both were wrong readings of what the hub's speed means; §2 records the fix.
- **The bench first never started the world (180 s timeout).** Its folder lacked `ring.html` and `ring.js`. Copied them.

## 5. Open for him

- His eye on the look is the check. The knobs are SIZE, GAIN, LEVEL and SHOWN_KMH, at the top of smoke.js.
- At the hub's 20 m/s the slip is 50–85° in most of a turn, so the billows run through every turn and stop on the straights. The order's gate is on the angle, so that is as ordered.

## 6. Falsifier

Wrong if, on his screen at 144 Hz, a car sliding through a turn shows no puffs he can point to beside the lit streaks; or if the puffs show with the wheel under 9° off its travel; or if a frame-time row on his machine goes over A's 6.9 ms p95 bar with the billows live.
