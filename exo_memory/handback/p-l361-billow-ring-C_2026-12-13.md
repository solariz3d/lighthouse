# L361 billow (C): the billows, bigger, and why none showed

Order: chair 2026-12-13T06:49:15Z, librarian 06:49Z. His 00:47, verbatim: "also needs to be a lot more smoke on increased angle, like BILLOWING".
Branch: `c-l361-billow` at **fc114358d43499c1d902139f7247d40dfcdc8a7d** (t180-track-builder), one commit on the librarian's start 5d2fabbe1, which already sat on main 0c34de74c (the rebase moved nothing).
Pushed; read back with `git ls-remote origin refs/heads/c-l361-billow`, which gives fc114358d….
Tier: check it. One shot first, the look checked by eye, one timing row.

## 1. Why bl1 showed no smoke (FIND WHY first)

Method: the headless bench (`C:/consonance-scratch/c-l361s/run/smoke.cjs`, title zz-headless-test, mute). I added a `views` mode, a burst of stills through a deep slide while the slow turn carries the car round, and a `DBG` hook. The hook drew the puffs pure red, switching one factor of the alpha back on at a time. The debug hooks lived only in the worktree and are out of the commit (checked: `grep -c "__SMOKE_DBG\|DBG ===" smoke.js mirror.js` → 0, 0).

| run | what was drawn | still (sha256) | seen |
|---|---|---|---|
| dred | red, alpha = dens×3 (no fades) | `shots/dred_v02.png` 0a56f0faef16 | a thick red band behind and beside the rear wheels: **the puffs stand where they should** |
| dredsoft | red, × the depth fade only | `shots/dredsoft_v02.png` 8db6f577e203 | still thick: **not the depth fade** |
| dredfloor | red, × the floor fade only | `shots/dredfloor_v02.png` a5365b86ccd4 | still thick: **not the floor fade** |
| dredav | red, × each puff's alpha (life fade × base alpha × GAIN 2.6) | `shots/dredav_v02.png` 89b900c8b61d | faint and thin: **the per-puff alpha** |
| dreda | red, the real alpha | `shots/dreda_v02.png` 675d02c3005b | a faint pink band near the floor |
| dnofb | the real colour, gold trail off | `shots/dnofb_v02.png` 7a6464d1cbd3 | only a faint grey smear: **pale on white** |
| g2 / g2nofb | grey, GAIN 6, trail on / off | `shots/g2_v02.png` 053d8e82c164, `shots/g2nofb_v02.png` 587c665a7bdb | on: gold where the smoke is; off: a grey haze: **the trail takes the smoke's place** |

So it was three of the four candidates, in this order:
- **The per-puff alpha.** Black Box's base alpha was made for its density-merging pass, which was not ported, so the cloud was nearly clear.
- **Pale on white.** The warm pale colour sat at about the white world's own brightness.
- **The gold trail.** MIRROR's `feedback()` lays the trail over every pixel that is not itself saturated, so grey or white smoke gets its hue and brightness replaced by gold.

The fourth, **size**, was not a cause: the red runs fill a large area at the size as it was.

inferred: dredav_v02 was taken at GAIN 2.6, the step before GAIN 6; the conclusion "the per-puff alpha" rests on it being faint where dredsoft and dredfloor are thick at the same moment of the slide.

## 2. What changed (fc114358d)

**`app/home/world/themes/smoke.js`**
- **Colour.** Grey, lit where it faces the sky above, shadowed beneath, and darker where thick: `mix(HAZE×SHADOW, TOP×LEVEL, lit)`, with LEVEL 0.78 and SHADOW 0.3. KEY is no longer used in the shade.
- **Alpha and size.** GAIN 14, then clamped to 1. SIZE 0.75, up from the librarian's 0.6.
- **Cover mark.** Fragments under 6 % alpha are dropped (`Discard`). The billows set the scene pass's `refl.b` to 1 through their own `mrtNode`. They also write `normal`/`metalrough` as 0; they already overwrote those over whole quads before this lap.

**Why the mark is a 1 and not the alpha.** Three r187 blends only the `output` target; every other MRT output is NoBlending (`vendor/three/build/three.tsl.js`, `MRTNode.getBlendMode`, default `_noBlending`). The last fragment written wins. A soft alpha mark came out as screen-aligned squares and holes: `shots/gmask_v01.png` a41dcb8deb5a. A flat 1 on every kept fragment does not depend on draw order: `shots/gmask2_v01.png` 0e1a1db16b27 shows the cover as the smoke's own outline.

**`app/home/world/themes/mirror.js`** (A's `feedback()`; A told on the board before the push)
- One new line reads the cover: a 5-tap cross (±0.003 x, ±0.005 y in screen UV) to soften its edge.
- The trail's mix weight in the composite return gains `.mul(float(1).sub(billow))`.
- checked: `reflection.js` post reads `getTextureNode('output')` only, and `mirror.js` reads `output` and `depth` → `refl` is free in this world. og.js reads `refl` (its SSR), but the billows live only in MIRROR.
- checked: `shots/gmask_v01.png` shows `refl.b` = 0 off the smoke (no red outside it) → no surface writes b.

**Unchanged.** The lit streaks (train 16) are not touched. The gate stands: `SMOKE_ON` 9, `SMOKE_RANGE` 14. The librarian's emission (×(1+2.5·it)) and the size and life growth with angle are as 5d2fabbe1 left them.

**Docs.** A CHANGELOG Changed bullet and the MAP.md smoke line, both in the same commit. CRLF kept: smoke.js 170 CRLF and 0 bare LF, mirror.js 494 and 0, CHANGELOG 1499 and 0, MAP 171 and 0.

## 3. Proof

**Stills, LOOKED at.** All are headless, 1920×1080, a real car, so they stay in scratch: `C:/consonance-scratch/c-l361s/run/shots/`. The run is `smoke_g5_views.json` (sha256 20bbe6b2356a…), 22 stills 0.8 s apart through the deep slide.

| view | still (sha256) | slips (deg) | puffs | build | seen |
|---|---|---|---|---|---|
| side (from the right front) | `g5_v12.png` 18851bbb0168 | 81.3–83.1 | 1263/1600 | 0.9 | a dark grey plume billows up and back from the rear wheels, taller than the car, rolling away over the water |
| side | `g5_v19.png` b74e6168e23a | 72.7–74.3 | 1291/1600 | 0.9 | the wheels stand in a grey cloud that fills the lower frame and rolls toward the eye; the cloud's top is lit, its underside darker |
| behind (rear three-quarter) | `g5_v21.png` 8eb9dec98dae | 67.2–69.0 | 1293/1600 | 0.9 | thick smoke pours off the rear wheel toward the camera, grey with lighter tops, its twin in the water |
| front (for comparison with wk2_after) | `g5_v16.png` aa7efe745606 | 84.1–85.8 | 1262/1600 | 0.9 | grey billows behind the car, a cloud bank risen above it; the gold trail runs beside the smoke, not over it |

**Faults seen in the stills:**
- Where the smoke is thin over the gold trail, the trail stops at the smoke's outline. The 5-tap cross softens it, but a light rim still shows along some cloud tops, in place of gold seen through thin smoke.
- Old puffs rise into a band well above the car (v16).
- **No shallow-angle still was taken this lap.** The gate code is untouched, so the shallow look is as 5d2fabbe1 had it, with the new colour and alpha. inferred: at 15–17° it is now a denser grey haze than b7's.

**Frame time.** One row, under `heavy-run --run --exclusive --timing`, `acs.exe` count 0, headless, no hold left over.
- Source: `smoke_t2_time.json`, sha256 7e985c161999….
- Result: n 1849, p50 4.1 ms, **p95 6.0 ms**, max 29.5 ms. That is under A's 6.9 ms p95 bar.
- **Live puffs: 1305 of the 1600 cap.** In this bench's held slide the pool settles near 1250–1310, because puffs die before it fills. The row is at 1305, not at 1600.
- inferred: a full pool draws about 23 % more quads, which would cost a fraction of a millisecond. It is not measured, so it is not stated as a figure.
- Errors 8, all of kinds already seen without the billows (`Failed to load resource` 404/500). checked: `j.errors.filter(e=>!/Failed to load resource/.test(e))` → [].
- The last row, L361 smoke t1 at 420 puffs, gave p95 5.5 ms.

**Install state.** The board at the row showed P on train 25 and no install waiting on this machine. The row was taken between E's timing holds.

**Tests.** The touched files' tests on fc114358d's tree pass:
- Command: `node --test app/test/world-wheelsteer.test.js app/test/home-world-connect.test.js app/test/home-world-pick.test.js`.
- Result: tests 18, pass 18, fail 0. Log `run/tests4.log`, sha256 6464e389a64a.

**Scans.**
- keyscan 0c34de74c..HEAD: `{"terms":9,"lines":20,"hits":{},"control":3}`.
- Banned-names grep on the diff: 0.
- push-gate: allow.

## 4. Corrections, including to myself

- **A wrong assumption.** I first assumed the mark could carry the alpha (`refl` = (0,0,a,a)) and blend. The mask view showed it does not blend (gmask_v01). The flat-1 mark replaced it.
- **A first guess that was half wrong.** "Pale on white" was my first guess (g1: the grey look alone, GAIN 2.6). It changed nothing visible. The per-puff alpha and the trail were the larger causes.
- **A process slip.** I ran an `echo` as a process while a timing hold stood. It was trivial, but it was a process.

## 5. Falsifier

Wrong if, on his 144 Hz screen, a car in a deep slide (well past 23°) shows no grey billowing cloud he can point to, from the side or from behind. Or if the gold trail still covers the smoke. Or if a frame-time row on his machine with the billows live goes over A's 6.9 ms p95 bar.

BASE: C:\Users\nname\Downloads\t180-fresh 5d2fabbe1
SOURCES: smoke_g5_views.json, smoke_t2_time.json, the stills above, run/tests4.log, three.tsl.js MRTNode.getBlendMode, reflection.js post, git ls-remote c-l361-billow
NEXT: librarian, read this, rule the billows' look, and route c-l361-billow fc114358d to a landing train, when this is read.
