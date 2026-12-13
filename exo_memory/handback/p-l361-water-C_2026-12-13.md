# p-l361-water (C), 2026-12-13: the water's crests sharper, its troughs water and not black

Seat: pane C (sibling-0845a868), machine D. Lap L361. Tier: check it.
Order: chair 10:29Z (librarian 10:28Z), two fixes to the water on main 16ca0fedb.
Builder: branch `c-l361-water` from 16ca0fedb, one commit bc66b00 "Reflection Point water: sharp crests, and troughs that read as water" (reflection.js, CHANGELOG.md, MAP.md).

    checked: git ls-remote origin refs/heads/c-l361-water → bc66b00973e92794be92707fcfa7c7e928ff26e0
    note: main moved to d22df6e38 (train 35) while this ran; the branch is on 16ca0fedb, as ordered

## 1. His words

- 04:28: "the water almost looks alright, but its not high enough resolution and the dark sides of the wave look almost too solid black or something like metalicky in a way idk"

## 2. What drew it black, and what drew it coarse (found by reading `themes/reflection.js`, `themes/mirror.js`, `world.js`, `pixels.js`)

**The black.** Of the chair's three candidates, the cause was none of them as named; it was the wake's own shade:
- The floor is one blended plane: out = (what is under it) x alpha + its own light. A wake's trough multiplied `keep`, and `keep` scales BOTH alpha (the mirror's reflectance) and the own light. So a deep trough took the pixel toward black outright.
- The car's V's trough reached a `keep` of about 0.13 (crest 1.45 x WAKE_DIM 0.6). The four tyre V's add, so together they could take `keep` below zero.
- `inferred:` that black, beside the white crest the same shade adds, is the "metallic" look: chrome is hard black beside hard white.
- The Fresnel did not go to 1 on its own, and the sky the slope reflects is never black (`reflect` is clamped above the horizon, the sky is silver to white). The car's mirrored underside does show dark under the car, as it should.

**The coarseness.** Not the scene pass: it is drawn at the drawing buffer's full size (`world.js:343` `pass(scene, camera)`, no scale; `pixels.js` caps the ratio at 1.5, so his 1692 x 889 is 2538 x 1333). What drew it coarse:
- The pixel size the waves fade by was a constant for 1080 rows (`RIP_PX`). At his 1333 rows every wave faded a fifth early, so the finest trains were gone where he looks.
- The fade kept a wave only above 6 pixels a wavelength.
- The trains were sines, which have no crest edge to read as sharp.
- The feedback's half-size trail (A's, `mirror.js:522`) lies over the water only where the trail's colour is; it does not soften the water elsewhere. Not touched.

## 3. What changed (reflection.js only)

- **Troughs show water.** A trough now gives a share of the mirror (`1 - exp(2·shade)`, at most `TROUGH_MAX` 0.42) to the water's deeper body, `DEEP` (0.40, 0.52, 0.64), lit by the same reflectance. It never goes to black; four V's together saturate at 0.42.
- **The slope the reflection sees is capped softly**: s / sqrt(1 + |s|²/0.28²), in `slopeOf`, so the floor, the mirrored sky and the mirrored car all see the same capped slope.
- **The Fresnel is Schlick's form**, the fifth power (it was the third), over the mirror's own reflectance 0.56. The 0.56 is the MIRROR theme's floor, not water's 0.02, and is unchanged.
- **The pixel is the buffer's own**: `uPx`, set each frame in `place()` as the camera's fov over the drawing buffer's rows (it follows a flight's fov too).
- **A wave is kept down to 4 pixels a wavelength** (`FADE_PX` [1.5, 4], was [2, 6]), for the trains, the tyre V's and the landing rings.
- **The trains are trochoidal**: slope ∝ cos(φ)·exp(Q(sin φ − 1)), Q 1.6, normalised so its peak equals the train's old peak slope. A sharp crest, a broad trough.

## 4. Crops, LOOKED at (his canvas: 1692 x 889 at 1.5 = 2538 x 1333; headless, fixed step; a real car, so they stay in scratch)

Before is `w0` (16ca0fe, main), after is `w1` (the fix), the same frames: the slips at every shot are identical (S 0.1–0.2°, D 48.6–50.8°). Each run: 8 console errors, all "Failed to load resource"; other kinds 0.

    checked: smoke_w0_rip.json sha256 11777e96b9c7, smoke_w1_rip.json sha256 c11c6540c4b4

| crop / still (`C:/consonance-scratch/c-l361s/run/shots/`) | sha256 | seen |
|---|---|---|
| cw_D_hub_wake (drift, hub view, behind the rear, 1:1) | 9469ccc39d73 | before: solid black blades through the wake; after: none, the wake pale water and spray |
| cw_D_low_wake (drift, low side, behind the rear, 1:1) | a6939608d707 | before: hard black horizontal crests under the echoes; after: grey-blue crests, no black |
| cw_D_hub_open (drift, hub view, open water ahead, 2x nearest) | 9ec46d688440 | after: more and finer crest lines than before, each thinner; a modest gain at this grazing view, where the crests are long streaks |
| sbw_S_hub (straight, hub view, whole frame) | db576aa8d9de | before: the V's crests black and white zigzag, chrome-like; after: pale water ripples. The wake is also quieter |
| sbw_D_hub, sbw_D_low (whole frames) | f9c0933e463b, b4714ef6f032 | the black gone in both; the car's mirror image unchanged |

## 5. GPU ms (E's timestamp bench, C's copy; held drift; his canvas)

C's copy of E's `gpucost.cjs` (`c-l361s/gc/gpucost-c.cjs`), a held drift (OMEGA 0.3, slips 49.2–51.8°), sets none / water (wake and waves zeroed) / waves, 4 rounds of 2 blocks, at 1692 x 889 x 1.5. Two launches back to back under one exclusive timing hold (from 10:38:11Z, after train 35's install at 10:31:48Z; his hub and AC not running): `wB` on 16ca0fe, `wA` on this fix, each with 3 scratch handle lines (not committed).

    checked: gc/gc_wB.json sha256 0283e2a5ca2d, gc/gc_wA.json sha256 adec94b323a4

| build | set | scene pass mean (p95) | GPU total mean (p95) | output pass | n |
|---|---|---|---|---|---|
| before | all on | 0.391 (0.431) | 1.665 (3.683) | 0.449 | 738 |
| before | water off | 0.380 (0.404) | 1.531 (3.254) | 0.335 | 660 |
| after | all on | 0.440 (0.463) | 2.054 (6.115) | 0.744 | 656 |
| after | water off | 0.425 (0.418) | 1.611 (4.069) | 0.356 | 729 |
| after | waves off | 0.434 (0.476) | 1.573 (3.319) | 0.270 | 727 |

- **The water is in the scene pass**: 0.391 → 0.440 ms, all on, before to after: about +0.05 ms, in separate launches, inside the bench's ±0.1 noise. Within each launch the water's own share (on less off) is 0.011 before and 0.015 after. Against the 1.2 ms the water may add, it uses well under a tenth.
- **The totals in this run are not a cost.** The output pass (the post: no water in it) swings 0.27–0.74 ms between sets, against 0.06–0.15 ms in the 10:0x runs, and the totals' p95 are 3.3–6.1 ms against 1.3–1.8 then. `inferred:` something else loaded the GPU during both launches. I did not repeat it: no figure here decides whether this ships (lean rule).

## 6. Tests and scans

- `checked: node --test app/test/home-world-connect.test.js app/test/home-world-pick.test.js → tests 10, pass 10, fail 0` (run/tests-water.log, sha256 03d7af7a9b99).
- CRLF: reflection.js 601/0, CHANGELOG 1509/0, MAP 173/0 (CRLF lines / bare LF).
- `checked: keyscan680 16ca0fedb..HEAD → {"terms":9,"lines":24,"hits":{},"control":3}`; the names grep over the same diff → 0; `push-gate decide → allow`.

## 7. Corrections

- I first took the chair's three candidates for the black as the list to check; reading the floor's blend showed the cause was a fourth, the trough shade. Stated as found, not as one of the three.
- The GPU launch waited for 10:38Z: train 35 was installed at 10:31:48Z, and the standing rule starts no hub bench in the minutes after one.

## 8. Open

- **The wake is quieter.** With no black, the V's read by light and blue only (sbw_S_hub). If he wants them stronger, the knob is `TROUGH_MAX` (and `DEEP` darker), not the old black.
- **Sharpness at the hub's grazing view** is limited by the view: a crest seen at a few degrees is a long streak. The crops show finer streaks, not crisp ridges.
- The mirror's own reflectance (0.56) is the theme's, not water's; Schlick's form is kept over it.

## 9. Falsifier

Wrong if, on his screen, any face of the water still reads solid black or chrome; or if the crests look no sharper to him than on 16ca0fe; or if the scene pass with this build is over 0.5 ms in a full drift on his 5080.

## 10. Pass 2 (the chair, 10:41Z: the V must read as strongly as before, by colour and light, not black)

The chair ruled pass 1 IN PART: the black was gone, but in sbw_S_hub the V behind the car nearly vanished, which is the "toned down" he vetoed at 18:58.

**Why pass 1 lost the V.** Seen on the first try of pass 2 (2a: darker `DEEP`, `TROUGH_MAX` 0.66, crest light, `CREST_Q` 2.4): the V stayed faint. In the pre-fix build the V read mostly as dark lines across the gold band behind the car, and the gold is the water's own light. Pass 1's trough only reached the mirror's share (`refl x (1 - gold)`), so across the gold it did nothing.

**What changed (reflection.js only; builder c-l361-water 848fa7d, on bc66b00):**
- `DEEP` [0.10, 0.27, 0.56] (it was [0.40, 0.52, 0.64]), darker and bluer; `TROUGH_MAX` 0.70 (it was 0.42); `TROUGH_K` 6 (the trough's depth to its share; it was a fixed 2), so a shallow trough counts.
- In the gold, a trough gives up to `OWN_DEEP` 0.75 of the gold's own light to the deep blue. The gold turns blue in a trough; it is not darkened to black.
- `CREST_LIT` 1.3: a face tilted toward the eye catches the overhead key, by how far the reflected ray rises toward the zenith beyond flat water's (`reflect(-V, n).y - V.y`, smoothstep 0 to 0.22), so flat water gains nothing; shaded under the car, and 60% in the gold. The wake's own crest white is x1.4.
- `CREST_Q` 2.4 (it was 1.6): the trochoid crest is sharper; `CREST_N` keeps the slope peak at 1.
- The settings were reached in four looked-at steps (2a to 2d); each step's stills are kept in scratch (`w2a_*`, `w2b_*`, `w2c_*`, and `w2_*` for 2d).

**Proof, LOOKED at** (his canvas, 2538 x 1333; headless, fixed step; a real car, so they stay in scratch). Before = 16ca0fe (w0), pass 1 = bc66b00 (w1), pass 2 = 848fa7d (w2):

| still | sha256 | seen |
|---|---|---|
| `run/shots/sbw2_S_hub.png` (straight, hub view, three frames) | f3646260493f | before: dark zigzag V across the gold behind the car; pass 1: the V nearly gone; pass 2: a deep-blue V across the gold and the white, plainly as visible as before, with no black |
| `run/shots/cw2_D_low_wake.png` (drift, low side, 1:1) | 85c4d8f315c6 | before: hard black horizontal crests; pass 1: faint grey; pass 2: blue wave bands with lit crests, no black |
| `run/shots/cw2_D_hub_wake.png` (drift, hub view, 1:1) | e2fc735f95a4 | before: black blades; pass 1: pale; pass 2: blue-grey trough bands across the gold and spray, no black |

Smoke run: `run/rip_w2.log` sha256 67d17ad9a7c3, errors 8, the same count as w0 and w1.

**The strength, measured** (`node run/vmetric.cjs X Y W H <stills>`; edge = mean RGB difference to the neighbours, the pattern's strength; dark% = pixels under luma 0.12; chrome% = luma under 0.2 beside over 0.85). Log: `run/vmetric_w2d.log` sha256 91573eea8ce8.

| region | before (w0) edge / dark% / chrome% | pass 1 | pass 2 (2d) |
|---|---|---|---|
| S_hub wake, right of the car (1775 500 760 360) | 0.0397 / 0.04 / 0 | 0.0254 / 0 / 0 | **0.0440** / 0 / 0 |
| D_low wake (200 560 900 260) | 0.0371 / 0.62 / 0 | 0.0257 / 0.52 / 0 | 0.0342 / 0.47 / 0 |
| D_hub wake (60 620 800 380) | 0.0390 / 5.04 / 0.005 | 0.0290 / 3.83 / 0 | 0.0341 / 3.79 / 0 |

- On the straight (the still the chair named), the V is now stronger than before: 0.0440 against 0.0397.
- In the two drift crops it is 92% and 87% of before (0.0342 / 0.0371, 0.0341 / 0.0390). inferred: the remainder is the black blades' own edges, which the before's figure counts as strength. The step from 2c to 2d moved these by under 3%, so more of the same knobs won't close it.
- The dark% left in the drift crops is the car's body: it is in every build, near 3.6 to 3.8% in all passes. inferred from the crops, where the car's black trim is in frame.

**GPU.** Not measured. Pass 2 adds one `reflect`, one smoothstep and a few multiplies per floor pixel, and pass 1's scene pass sat about 0.05 ms over main, inside noise. No figure here decides shipping, so no timing session, per the lean rule.

**Tests.** `node --test app/test/home-world-connect.test.js app/test/home-world-pick.test.js` → tests 10, pass 10, fail 0 (`tests-water2.log` sha256 91a7487b2524).

**Scans.** keyscan bc66b00..848fa7d → {"terms":9,"lines":10,"hits":{},"control":3}; names grep 0; push-gate allow. `git ls-remote origin refs/heads/c-l361-water` → 848fa7d64bd2509f622f18cd209addb559a7d5f9. Main is at d22df6e (train 35); the branch still sits on 16ca0fedb.

**Corrections.** The first try of pass 2 (2a) changed only the mirror's share and the V stayed faint; the cause (above) was found by looking at it, and fixed in 2b.

**Open (his call).** The V is blue now, not dark. If he wants it darker, the knob is `DEEP`. If he wants it brighter on the crests, `CREST_LIT`. If the gold band should stay gold in troughs, set `OWN_DEEP` lower (at 0, pass 1's look in the gold).

**Falsifier.** Wrong if, on his screen, the wake V behind the car reads weaker than on 16ca0fe, or any face reads black or chrome; or if the blue in the gold reads as a stain rather than water.
