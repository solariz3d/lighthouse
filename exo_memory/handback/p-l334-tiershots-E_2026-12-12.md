# L334 (E): pictures of the four quality tiers, and "High-new" beside today's High

LAP: L334. TIER: just do it, with his eyes choosing the default. Machine L. Pictures and measurements in scratch only: no product edit, nothing
committed in the track builder.
- Order: chair 07:26Z; addendum 1 at 07:29Z (High-new, his 01:28 "the highest one should still look the best, but not max out 100 of the gpu";
  brief `t180_home_launcher.md` :354-356).
- Tiers as defined in `exo_memory/handback/p-l327-gpucost-E_2026-12-12.md` :23-28.

## Answer first

1. **Four frames**: the same car, the same view and his window (1707 × 1040 CSS, page at 1.5), each settled. Paths and ms are below.
   - Medium looks the same as High.
   - Low loses the car's reflection in the turntable top (SSR).
   - Minimum is dark: no area lights, the sky's environment only.
2. **What Medium loses on the sills: nothing you can see.**
   - A 100 % crop of the lower body, 990 × 270 device px: mean luma High 43.48, Medium 43.12; mean |difference| 0.36 of 255; 915 pixels (0.3 %) differ by more than 8 levels.
   - checked: a System.Drawing pass over `hn_crop_High.png` and `hn_crop_Medium.png`.
3. **High-new, as asked** (Medium's lights, A's raster probe, Neutral tone mapping, SMAA, SSR kept): **1.74 ms GPU, 69 % GPU at 240 Hz, 78.9 W.**
   - It halves today's High (3.27 ms, 96.5 %, 81 W), but it is **not** under the ~50 % bar.
   - **It does not look better.** The far cars go to black silhouettes and the car is darker; see "High-new" below.
4. **High-new without SSR: 1.22 ms, 47.2 % at 240 Hz, 67.3 W.** It meets the bar.
   - The price: the car's reflection in the turntable top goes (that is SSR's), and the far cars stay black.
   - So the bar can be met. But High-new as these scratch parts make it is not yet "the best-looking tier"; the fixes needed are below.

## How the frames were taken

**Setup:**
- Headless Chrome 158 (`--mute-audio`), `document.title` zz-headless-test (checked: each `shots.json` row's `title`), WebGPU on the RTX 5070 Ti Laptop GPU.
- Each page was gated on no acs.exe and the GPU at 15 % or under.
- All of it ran under the heavy-run EXCLUSIVE hold. It waited for O's L335 holds and ran between them.

**Settling:**
- A fresh page per tier: the cars streamed, the looks warm, then the switch applied.
- 60 frames to pay the switch's recompiles, then one glide away and back to pay the first glide's compile (L327's stall), then 30 more frames.
- Then 60 frames with the car held at one angle and the lights on (`moving: false`, checked), then the shot.
- "ms" is the GPU's own time per frame at the shot (WebGPU timestamps), p50 (p95) over those 60 frames.

**Car and view:**
- The first car in L's list, at the camera's rest view. The turntable angle is 1.3 rad: a three-quarter view, so the sills show.
- The first set, at 0.6 rad, was nose-on, which hides the sills. It is kept in `out/front_0.6/` with its own `shots.json`: 3.53 / 1.46 / 0.83 / 0.17 ms.

**Scripts:**

| script | path | sha256 prefix |
|---|---|---|
| shoot.cjs | `C:\consonance-scratch\e-l334\shoot.cjs` | cbcba6d01dc59c35 |
| highnew.cjs | `C:\consonance-scratch\e-l334\highnew.cjs` | dcab69db8800a993 |
| page.js | `C:\consonance-scratch\e-l327\bench\page.js` | 3be4e92002756e60 |
| bench.cjs | `C:\consonance-scratch\e-l327\bench\bench.cjs` | 542006bd0c2a8357 |

The two L327 bench files were changed for L334:
- `open()` takes a world ratio apart from the page's, and extra query switches;
- `E_TREE` picks the tree it serves;
- the SSR switch keeps an SMAA wrapper (see the correction below).

## The four tier frames (`C:\consonance-scratch\e-l334\out\`, 2561 × 1560 PNG, angle 1.3)

| tier | file | GPU ms at the shot, p50 (p95) | L327 measured, turning |
|---|---|---|---|
| High | `High.png` | 3.22 (3.50) | 3.17 |
| Medium | `Medium.png` | 1.75 (2.18) | 1.54 |
| Low | `Low.png` | 1.14 (1.30) | 0.85 |
| Minimum | `Minimum.png` (world at ratio 1, page at 1.5, so upscaled as he would see it) | 0.18 (0.18) | 0.18 |

The shot's ms runs above L327's turning p50 for Medium and Low. That is one held angle, side-on, with the car covering more pixels than in L327's turning mix; checked, the same rows.

## The 100 % crops of the lower body

| tier | file | GPU ms (p50) |
|---|---|---|
| High | `hn_crop_High.png` | 3.27 |
| Medium | `hn_crop_Medium.png` | 1.54 |

- CSS rect (540, 540, 660, 180) at 1.5 = 990 × 270 device pixels, unscaled.
- These come from the High-new run below (the same angle and view).
- The ring quads' light on the sills does not show: the pixel figures are in "Answer first", item 2.

## High-new

**Built in my scratch tree** `C:\consonance-scratch\e-l334\wt`:
- builder `bb49977f8`, detached;
- A's L331 `world.js` copied in from `C:\consonance-scratch\a-l331\tree` (A's tree untouched), with its `SMAANode.js`, `BloomNode.js` and `FlakesTexture.js` vendor addons, which builder main lacks;
- plus my two measuring lines (the ratio and `W.E`). `git diff | sha256sum` → 55da570a976c2139…

**High-new** = `?tm=neutral&smaa` + `W.probe()` + `litnear` + `ringlights` off:
- `W.probe()`: A's raster room probe, a 512 cube from the chosen car's centre with every car hidden, PMREM'd and swapped into the environment;
- `litnear` + `ringlights` off: Medium's lights.

| config | file | GPU ms p50 (p95) | 240 Hz sustained: fps, GPU %, W, MHz | longest glide frame |
|---|---|---|---|---|
| High (today) | `hn_High.png` | 3.27 (3.74) | 238.3, **96.5 %**, 81.0 W, 2,167 | 693.5 ms |
| Medium | `hn_Medium.png` | 1.54 (1.86) | 238.1, 60.1 %, 77.7 W, 2,357 | 295.7 ms |
| **High-new** | `hn_High-new.png`, crop `hn_crop_High-new.png` | **1.74** (1.79) | 238.2, **69.0 %**, 78.9 W, 2,424 | 283.4 ms |
| **High-new without SSR** | `hn_High-new-noSSR.png`, crop `hn_crop_High-new-noSSR.png` | **1.22** (1.39) | 238.5, **47.2 %**, 67.3 W, 2,090 | 266.7 ms |

Results are in `out/highnew.json` and `out/highnew_High-new-noSSR.json`. "Longest glide frame" is the first glide's one-time compile (L327; O's L335 times its fix).

**What the pictures show** (my eyes; his decide):
- **The far cars are black silhouettes in both High-new frames.** They lose the area lights (`litnear`), and the probe that replaced the sky was made with every car hidden and is dark where they stand. In Medium they keep the sky's light.
- **The probe renders with WGSL errors**, 15 console errors: "structures must have at least one member" for `MeshPhysicalNodeMaterial_51`, the turntable deck. The deck's MRT output has nowhere to go in the cube camera, so the decks are missing from the probe.
  - inferred: this is a defect of the scratch probe, not of the idea. A path-traced probe (A's plan) would carry them.
  - The live frame draws without errors: High and Medium have 0 errors beyond a favicon 404.
- **Neutral tone mapping** makes the car darker and more saturated than ACES.
- **SMAA** smooths the edges; it is clearest on the bars and wires overhead.

**What that leaves for "High is the best-looking and ≤ 50 %":**
- From the measured rows, SMAA, the probe and Neutral together cost 0.20 ms with SSR (1.54 → 1.74), or 0.37 ms without (0.85 → 1.22).
- SSR costs 0.52 ms here (1.74 → 1.22) and is what pushes High-new over the bar.
- inferred: to keep SSR's reflections and meet the bar, SSR must get cheaper. Quarter resolution, or limited to the turntable top, would need about 0.2 ms; not measured.
- The far cars need light: a probe per slot (A's plan), or the sky kept for every car but the chosen one.
- Both are build-lap work. Neither is done here.

## Corrections, including mine

- **One invalid High-new-without-SSR frame was taken and is kept, renamed:** `out/INVALID_hn_High-new-noSSR_no-transform.png`.
  - Cause: my SSR switch replaced the whole output node, which dropped A's SMAA wrapper and, with it, the tone mapping and colour transform (A's path sets `outputColorTransform = false`). The picture was raw linear light, dark and red, and its 0.84 ms / 41.6 % lacked SMAA and the transform.
  - Fixed: when the world wraps its output in SMAA, the switch now keeps that wrapper (`page.js`). The table's row is the re-run, 1.22 ms / 47.2 %.
  - The L327 Low and Minimum frames are not affected: that tree has no SMAA, so the transform stays on (checked by eye: `Low.png` reads like High).
- **One crop run was refused mid-start** (07:29Z) when the addendum came in. It left a dead exclusive hold, which heavy-run takes over (`--status`: "stale (dead) … the next runner takes it over"). No picture came of it; the crops above were taken in the High-new run instead.

## Not done

- Not taken in the app (WebView2). Headless Chrome with the hub's CSP, as in L327.
- No product edit. The tier switches and High-new are scratch toggles.
