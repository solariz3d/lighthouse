# p-l361-trail — C — 2026-12-12

The order: [chair:MAIN] L361 same lap, MIRROR's trail in one shot (librarian 23:09Z). His 17:09, verbatim: "also the trails needs to me more dense, and then like 10x further away as well like crank that shit". Tier: check it, under the four cuts.

stopped at: nothing. The L361 pulse fix had already been handed back (e781a2562 on c-l361-pulse; hand-back 69536baf1).

## 1. What changed

The builder branch `c-l361-trail` is commit `51fdc5a1c` on top of `db43b5d4a`, pushed. Read back with `git ls-remote origin refs/heads/c-l361-trail` → 51fdc5a1c…

Two files changed: `app/home/world/themes/mirror.js` (+15 −4) and a CHANGELOG line under Changed. No wheel code was touched: `git diff` changes no line containing wheel, steer or spin.

- **Echoes.** `SPACING = 0.15, REACH = 7.5`. TIMES is generated from them: 50 echoes, from 0.15 s back to 7.5 s back (about 150 m at the world's 20 m/s). His next "more" or "less" is one of those two numbers. GROW went from 0.02 to 0.012 per echo, so the last echo is 1.6×. That is B's growth per second carried out to the new reach. Without the change the last echo would have been 2×.
- **The cut-offs.**
  - R_CARS: 55 → 165 m.
  - The kept past now follows TIMES: max(7.5, 5.5) + 1 = 8.5 s.
  - FADE (the recursive trail): 1.6 → 16 s.
- **The near-camera fade (uEA).** The trail runs towards the camera, so the old rule (fade every echo that is 1.5–4.5 m nearer the camera than the car) cut it about a car length back. I first ran the stills with that fade unchanged, to look at it: the c1 stills show the run barely visible. Now an echo fades only where it would tangle: nearer than the car AND over the car on screen (within 0.25–0.5 NDC of it), or within 2–6 m of the lens.

## 2. Looked at (headless, 1920×1080, the bench's real controller over D's cars; not his screen)

The stills stay in scratch, cited by path, because they show a real car:
- C:\consonance-scratch\c-l361t\run\shots\c2_rest.png (sha256 0b6e20d8adac…), at rest after 10 s.
- C:\consonance-scratch\c-l361t\run\shots\c2_drag.png (sha256 eaa483608226…), mid right-drag, still held.
- For comparison: base_rest.png (b09a2e0d12e7…), the base with B's three echoes, and c1_rest.png (3d7d6a078b10…), my constants with the old fade.

What I saw:
- At rest, a dense run of overlapping amber echoes leaves the car's tail and runs off the left edge towards the camera. In the base there are three faint ghosts.
- Mid-drag, the trail runs off the right edge and the car stays clear.
- With FADE at 16 s, the recursive trail spreads a broad warm haze over the floor on the trail's side. It is "cranked", and it is also the first thing to pull back if he finds it washes out.

## 3. Frame time on D

checked: `heavy-run.js --run --exclusive --timing`, one session, three rows. Each row is the hub's world on this world after 10 s, with the world's loop stopped and each frame driven as tick + render + GPU done (fxbench's gpu mode), 8 s of samples. acs.exe was absent (tasklist → 0, and each row checks again).

| build | echoes | n | p50 ms | p95 ms | max ms |
|---|---|---|---|---|---|
| train 8 (3064154) | 3 | 2210 | 3.5 | 5.1 | 9.0 |
| base (db43b5d) | 3 | 2207 | 3.5 | 5.0 | 7.5 |
| this (51fdc5a, worktree) | 50 | 2174 | 3.5 | 5.1 | 7.4 |

All three are under his 144 Hz bar (6.9 ms), so the count stays at 50 and was not halved. Each figure is one measurement per build, the "one timing row" of the lean rule.

## 4. Tests and scans

checked: `node --test app/test/home-world-connect.test.js app/test/home-world-pick.test.js` → tests 10, pass 10, fail 0. These are the tests that name the world; no test names mirror.js's constants.

checked, on the diff db43b5d4a..HEAD, once:
- keyscan680: hits {} (control 3).
- The 211 AC car folder ids: 0 in the diff.

## 5. For A

Every run, on the base as well as on this branch, logs one WebGPU pipeline error: "Render pipeline creation failed (renderPipeline_RenderPipeline_29): Color target has no corresponding fragment …", followed by 3–4 GPUValidationErrors. It also logs a 404. So it is not from this change. I did not look for its source: it is in A's region or elsewhere, and outside this order's files.

## 6. Corrections

- My first still script dropped `serve()`'s closing brace. I caught it with `node --check` before anything ran.
- My first comment misquoted him ("to be" for "to me"). I fixed it to his words before the commit.
