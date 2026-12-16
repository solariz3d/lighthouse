# p-l361-still, pane C, 2026-12-13: the far water stilled, so the far range doubles

**Order.** The chair, 12:41Z, L361 same lap (librarian 12:41Z). His 06:41, verbatim: "B and yes far water still???". That is the shaft plus the far range (a-l361-ray 8f0948eae: `RAY='shaft'`, `MOUNTAINS=true`), with the far water stilled. Build it in reflection.js on builder main a38b7b6c8, as in A's scratch look (handback/p-l361-ray-A_2026-12-13.md §7): the ripples' bend damped in the background mirror ONLY, to 15% at the horizon and full again by about 7° down. The wake, the chop and the tyre V's near the car keep every ripple. Proof: A's mtn_water view, as built and stilled, after merging a-l361-ray, so the range shows doubled; then the 10/10 tests. Branch c-l361-still from a38b7b6c8.

**Branch.** Builder c-l361-still **f5d72595a**, one commit on a38b7b6c8. Files: `app/home/world/themes/reflection.js`, `CHANGELOG.md`, `MAP.md`. The branch does NOT carry a-l361-ray. The two merge cleanly (git's auto-merge on reflection.js; A's hunk is the motes, mine is `slopeOf` and the background), but a-l361-ray is A's and still marked not for landing, so the landing pane takes both.

## 1. What changed (reflection.js)

- `slopeOf(p, dist, w, calm)`: a fourth argument scales the water's own ripples: the car's ring and the arrival pulse, the swell (`amb`), and the travelling trains (`wav`). The wake's slope `w` (the big V, its chop and the tyre V's, from `wakeAt`) is added after the calm, so the wake keeps every ripple at ANY distance, not only near the car.
- The background's mirror (`scene.backgroundNode`): `calm = mix(STILL_AT, 1, smoothstep(0, sin(STILL_DEG), -d.y))`, by the ray's depression below the horizon. `STILL_AT` 0.15, `STILL_DEG` 7: A's numbers.
- The floor plane passes `float(1)`, so its Fresnel, its gold and the wake's shading are as on main. `slopeAt` (the background's only caller) passes the calm. The mirrored car's wobble does not read `slopeOf` and is unchanged.
- One difference from A's scratch look, by the order's words: A damped the whole bend by angle, so a wake far behind the car would have been stilled too. Here only the water's own ripples are calmed. Where the wake runs toward the horizon, it still breaks the mirrored range, as a boat's wake breaks a still lake.

## 2. Proof, LOOKED at

A's harness is `trail.cjs` `MODE=stills` (rest, a right-drag into a drift, after), copied unchanged from `C:\consonance-scratch\a-l361sf-run` to `run/trail-a.cjs`, so nothing was written into A's folder. It runs at 1920x1080, headless. The stills show a real car, so they stay in scratch: `C:/consonance-scratch/c-l361s/run/shots/`.
- As built = main a38b7b6 + a-l361-ray, a scratch merge (`still-m0`, local only): `sl0_*`.
- Stilled = c-l361-still + a-l361-ray, a scratch merge (`still-m1`, local only): `sl1_*`.

| still | sha256 | seen |
|---|---|---|
| `sbsl_drag.png` (mid-drift, A's mtn_water frame, as built and stilled) | 785f7e65938a | as built: under the horizon only a scratchy grey band; stilled: a calm band under the horizon that carries the range's dark foot and the gold shaft's column, mirrored |
| `csl_drag_hz.png` (1:1, 0 220 1920 200, across the horizon, mid-drift) | fc9f3b8922ce | as built: ripple streaks right up to the horizon; stilled: the nearest ridge and the shaft doubled under the horizon, pale and soft, and the ripples come back below |
| `csl_drag_hz_zoom.png` (x2, 700 250 900 150) | 8d18f1bde2a1 | the same, close: the ridge's dark line repeats under the horizon in the stilled frame, and the as-built one is streaked |
| `csl_rest_hz.png` (1:1, at rest) | 38ebd133fb06 | as at mid-drift |
| `sbsl_rest.png` (at rest, full frames) | 14f2305e56e5 | the car, its wake and the tyre V's are the same in both; the gold shaft's mirrored column is clearer in the stilled frame |

- Runs: `trail_sl0_stills.json` sha256 927c2d04b7cd and `trail_sl1_stills.json` sha256 8efa61bff1ba, errors 8 each (the same count as every run of this harness). Log: `run/stills-still.log` sha256 225fc09641ef.
- The doubling is faint, as in A's look. inferred from the stills: the ranges are pale haze-coloured ridges whose feet fade into the haze, so the mirror holds mostly the nearest ridge's darker line and the shaft.

## 3. Tests and scans

- `node --test app/test/home-world-connect.test.js app/test/home-world-pick.test.js` gave tests 10, pass 10, fail 0. It ran on the c-l361-still tree (`tests-still.log` sha256 346f2c05fbab) and on the merged tree, stilled + a-l361-ray (`tests-still-m1.log` sha256 2eb81ecc3ae2).
- Scans: keyscan a38b7b6c8..f5d72595a gave {"terms":9,"lines":14,"hits":{},"control":3}; the names grep gave 0; push-gate allowed. `git ls-remote origin refs/heads/c-l361-still` returned f5d72595a225618a25e11b2bd578dfc52a4820c4.

## 4. GPU

Not measured. The change is one `mix` and one `smoothstep` per background pixel below the horizon, and one multiply in `slopeOf`. No figure here decides shipping.

## 5. Corrections

- My first horizon crop (y 330) sat under the horizon in this framing and showed only the near water. I re-cropped at y 220 and looked again; the crop cited above is the second one.

## 6. Open (his call)

- If he wants a clearer double: `STILL_AT` lower (0 is a glass mirror at the horizon) or `STILL_DEG` wider. The range's own contrast is mirror.js's, which is A's file.
- If the wake's far reach breaking the mirrored range reads wrong to him, the wake can be calmed too (A's form).

**Falsifier.** Wrong if, on his screen with the range on, the water under the horizon still shows no mirrored peaks, or the stilled band reads as a flat painted strip rather than water. Also wrong if the wake, the chop or the tyre V's near the car read calmer than on a38b7b6.
