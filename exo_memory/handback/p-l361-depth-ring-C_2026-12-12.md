# p-l361-depth: C's hand-back, 2026-12-12

Seat: pane C (sibling-0845a868). Orders: the chair's 00:01Z (depth cues), 00:12Z (re-take), 00:15Z (his 18:15 pick), 00:19Z
(his 18:19, the static floor), 00:20Z (his 18:20, no horizon), 00:23Z (rebase onto lib-switch), 00:34Z (no timing hold until
P's install), 00:41Z (his 18:41: the wake and 35 m/s). Tier: one shot first (his eye is the check), stills looked at.

Builder branch `c-l361-depth`, repo `C:\Users\nname\Downloads\t180-fresh`, base 8a04ed764 (lib-switch), three commits:
6dc3907 (three cues), 94b0388 (only the points on), 5c97ccb (the wake, 35 m/s, moving floor, no horizon).

    checked: git ls-remote origin refs/heads/c-l361-depth → 5c97ccb11f5532b9f9680961ddcbb5968391b933
    checked: git diff --stat 8a04ed764 HEAD → CHANGELOG.md, MAP.md, themes/mirror.js (1 line), themes/reflection.js; nothing else

The branch was pushed earlier as bbbb198, on the old base 519f02dc0. It was rebased onto 8a04ed764 as the 00:23Z order asked, so this
push was a force push leased to bbbb198 (`--force-with-lease=c-l361-depth:bbbb198…`). Nothing but my own branch was overwritten.

Stills: `C:/consonance-scratch/c-l361d/run/shots/` (scratch; they show a real car, so they stay there). Bench:
`C:/consonance-scratch/c-l361d/run/depth.cjs` (headless, muted, `zz-headless-test`).

## 1. The wake, and 35 m/s (his 18:41)

`themes/reflection.js`: `wakeAt(p)` adds the wake to the ripple's slope, and a shade to the floor. `wakeTick` feeds it each frame
from the car's own record, `rec.trail`. It samples the path at 12 ages, 0 to 6.2 s back, turned into the floor's frame as `uFlow`
is. In the shader each floor point finds its nearest segment of that polyline, which gives its metres behind the car (s) and
its signed distance off the path (d). From those:
- **The V:** a band at |d| ≈ s·tan 19.47°, carrying divergent crests at the Kelvin cusp angle (35.26° to the path), so each arm is a
  row of short feathers.
- **Transverse crests** fill the V, at 0.45 of the arms' strength.
- **A churned line under each wheel**, at ±0.78 of the car's half-width. It is noise fixed in the water (P + uFlow), so it streams.
- **Fading:** everything fades over 90 m behind the car (the lines over 30 m). The shade fades out by 220 m from the camera, where
  the crests would alias.

The wake is fixed in the water where the car passed, so it streams away behind. The switch is `WAKE`.

    checked: depth_w4_stills.json info.wake → {"on":1,"reach":217,"track":1,"rec":...}   (217 m of path drawn at 35 m/s)
    checked: depth_w4_pair.json pair[1]→pair[2] flow (275.77,-284.97)@14191.3 → (291.76,-276.78)@14704.7 ms → 17.97 m in 0.513 s = 35.0 m/s

**Looked at:**
- **Debug frames** (`wdbg3_rest.png` sha256 debc5ababbc3, `wdbg4_drag.png` sha256 1db3d2921c44: the shade alone, crest red and
  trough blue). The V trails behind the car as divergent feathers, and the wheel lines are under it.
- **Real frames** (`w4_rest.png` b7ae244e7e87, `w4_drag.png` d443b8161029, `w4_after.png` f75a49df45a7). The wake reads as dark
  troughs and lighter crests in the water behind the car, trailing off to the right of the frame. It is visible, but soft.

What I see and what I do not:
- **It is soft because of the feedback trail.** It lies under `mirror.js`'s feedback trail (`feedback()`, :326-346, A's file).
  That trail keeps each pixel's luminance and replaces its hue with the trail's gold, so the wake shows through only as light and
  dark inside an amber field. My first strength (shade 0.32/0.22) vanished under it entirely (`w2_*`). The shipped strength
  (0.6/0.6, slope 0.12) is the first that reads through.
- **The V does not read as a V.** From the hub's low camera the V is seen nearly edge-on, so it reads as streaming troughs behind the
  car rather than a drawn V. A higher or rear camera would show the V; I did not change the camera.
- **For A:** if the wake should read crisp, the feedback trail is what softens it. One option is for it to skip the floor's own
  pixels. I did not touch it.

**35 m/s:** `mirror.js:25`, `const SPEED = 20` → `35`. That one line is my only change to `mirror.js`.
- **The trail reaches further.** The trail, the echoes and the wake are all kept in seconds, so in metres they reach 35/20 = 1.75×,
  about 75 % further.
- **Wagon-wheeling (inferred, from arithmetic).** I could not see it: a still cannot show strobing, and the bench has no clip.

      checked: depth_w4_stills.json info.wheelR → [0.38,0.38,0.38,0.38]
      inferred: at 35 m/s, r 0.38 m: 88.0°/frame at 60 Hz, seen against the X hub's 90° symmetry as −2.0°/frame (it would look
      nearly still, creeping back); 36.6°/frame at 144 Hz (forward, fast); 44.0° at 120 Hz (on the edge). At 20 m/s it was −39.7°
      at 60 Hz and 20.9° at 144 Hz.
      (node -e over v/r/Hz, printed in this session)

  On his 144 Hz screen it should read forward, but only just under the 45° limit. On a 60 Hz display the hubs would look stopped.
  A clip on his screen is what settles it.

## 2. The points of light (his 18:15 pick)

They are unchanged since 94b0388:
- 180 dim warm points at many depths, drifting with the travel and doubled in the water. They stay subtle: none is brighter than the car.
- `CUE_MOTES` is on. `CUE_FLOOR` (a patina) and `CUE_FORMS` (five far slabs) are built and off.
- Looked at in every w-still: the points are visible as faint specks and do not compete with the wake.

## 3. The moving floor (his 18:19)

**Found first:**
- `uFlow` was updating: on the rebased tree before the fix, the q0 pair moved it 10.1 m in 0.5 s at 20 m/s.
- So the cause was not a frozen uniform. The texture he saw was the ring centred on the car (RA 0.055, reach 16 m), which moves
  with the car and so looks static against it. The swell that streams with the travel (AMB 0.022) was too faint to see.

**Fix:** the swell leads (AMB 0.05, scale 0.2) and the ring is smaller and nearer (RA 0.03, 9 m).

**Proof:** the crop pairs.
- `w4_c0b.png` 72fb89832d28 → `w4_c1b.png` 075104b46baa: behind the car.
- `w4_c0l.png` 2984cd63e458 → `w4_c1l.png` 2d3019193a8d: the far-left floor.

They were taken about 1 s apart (two shots each); the 0.5 s pair is p0/p1. Looked at:
- **Behind the car**, the troughs and crest lines moved between the frames.
- **On the far left** (ahead, toward the light) the floor is nearly featureless white. Only the light ray's reflection bends
  differently from one frame to the next.
- **The camera** turned enough that the car moved into the left crop, so that crop pair is weak evidence.

The swell is still faint where the floor mirrors the near-white sky. If he says the water still looks static ahead of the car,
the next step is a stronger swell there.

    checked: depth_w4_pair.json crop[1]→crop[2] flow (299.84,-271.2)@14996.7 → (323.33,-246.26)@15970 → 34.3 m in 0.973 s

## 4. No horizon (his 18:20)

**Found:** the gold under the water has a broad tail (`0.14/(m2*0.3+1)` plus its exp term). It reached the rays just below the
horizon toward the light, while the sky above holds no gold, so the two met in a line.

**Fix:** the floor fades into the sky at grazing angles (HZ_IN 0.004 to HZ_OUT 0.06 on the view ray's height).

**Looked at** (`w4_p0.png` 2de2bfe016de, `w4_p1.png` 925eeab6178d): toward the light ray (left) there is no line.

**Still there, on the right: the hard-topped amber field.** That is `mirror.js`'s feedback trail smearing the car's saturated colours
along the travel. Its top edge is the car's roof line, and it was there before my change (q0). It is A's file; reported, not edited.

## Tests and timing

    checked: node --test app/test/home-world-connect.test.js app/test/home-world-pick.test.js (on 5c97ccb's tree) → tests 10, pass 10, fail 0

**Timing rows, all acs.exe absent.** The bar is 6.9 ms p95.

| row | base | when | cues | p50 | p95 | max |
|---|---|---|---|---|---|---|
| d1 | 519f02d | | two sky reads, two floor octaves | 4.0 | 7.0 (over the bar) | 168.9 |
| d3 | 519f02d | re-take, ended 00:13:34Z | all on | 4.0 | 5.7 | 14.2 |
| off3 | 519f02d | re-take, ended 00:13:34Z | all off | 3.7 | 5.5 | 18.7 |
| m1 | 519f02d | 00:16:52Z | motes only | 3.9 | 5.6 | 10.1 |

- **The d1 fix:** the d1 row was over the bar, so the forms were cut to one sky read and the floor to one octave.
- **The spoiled row:** d2/off2 overlapped P's train 14 build (00:09:12–00:09:53Z) and were re-taken as d3/off3.

**Not yet taken: the wake row at 35 m/s on 5c97ccb.** At the hand-back, P was installing train 16 (board, "P: installing train 16,
the smoke"), and the 00:41Z order allows the row only when no install is waiting. `heavy-run --status`: no hold. I take it after
P's install ring and append it here.

    checked: node consonance/tools/heavy-run.js --status → EXCLUSIVE HOLD: none; tasklist acs.exe → 0

## Notes for A (`mirror.js` is A's)

- **The WebGPU errors** are the same kinds in every run, with the cues on or off: a 404, "Render pipeline creation failed … Color
  target has no corresponding fragment…", and GPUValidationError pairs. Totals were 8 to 14 per run (d0, all cues off: 10;
  w-runs: 8 and 10). They are not mine.
- **The feedback trail** softens the wake, and makes the amber field on the right (sections 1 and 4).
- **Rebase:** train 16 (the smoke) touches `mirror.js`. My only line there is `SPEED`, so a rebase should conflict only if the
  smoke changed line 25.

## Corrections

- **The timing CHANGELOG figures** were first written as "p95 6.3 … 3.6 and 5.4" from the spoiled session, then corrected to
  5.7, 3.7 and 5.5. The motes-only rewrite then dropped them, and they are not re-added; the rows are here instead.
- **A code comment** said two sky reads put the p95 "0.1 ms over the bar". It now says 7.0 ms, as measured.
- **A shipped first draft would have been invisible.** The first wake (slope only, w1) and the second (shade 0.32/0.22, w2) did not
  show in the real frame at all; the debug frames are what found the cause (the trail's tint, and crests parallel to the arms).
- **`sed -i` stripped `reflection.js`'s CRLF** once. I restored it with node before the commit.

    checked: node CRLF count → lines 476, crlf 476

## Scans

    checked: keyscan680 … 8a04ed764 HEAD → {"terms":9,"lines":175,"hits":{},"control":3}
    checked: git diff 8a04ed764 HEAD, grep -ci for the two banned names → 0; for car-folder and install-path terms → 0

## Falsifier

Wrong if, on his screen at 144 Hz, the floor behind the moving car shows no wake he can point to. That would mean the feedback
trail's tint still hides it, or the low camera flattens it to nothing.
