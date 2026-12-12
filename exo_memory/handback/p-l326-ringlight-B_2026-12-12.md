# L326 (B, machine L): the old car's ring light after a car change

Order: `[chair:MAIN]` L326, 06:43:24Z. Tier: check it. Brief: `exo_memory/briefs/t180_home_launcher.md`, his 00:38.

## 1. Outcome

- Branch `b-l326-ringlight` at **157898b**, from bb49977f8, pushed. checked: `git ls-remote origin b-l326-ringlight` → `157898bc0beac64643d3c8fc1d438f4ac06cf2da`.
- The commit touches 4 files:
  - `app/home/world/world.js`: one line moved, with a 3-line comment;
  - the new test `app/test/home-world-ringlight.test.js`;
  - `MAP.md`, the world line;
  - `CHANGELOG.md`, Unreleased ▸ Fixed.
- My lines are world.js :276-279. A's (:79, :202, `size()`) and E's lines are untouched. The 3 added lines move `size()` down by 3; git merges that without a conflict.

## 2. The light that was left on

**The old slot's turntable RIM**: the torus at the deck's edge, `mats.rim`, `RADIANCE.rim` 3, the look's accent. It sits at floor level, so it reads as "the floor ring".

The other candidates the order named are all clean. They were checked from the JS side after every change (`B.diag`, the scratch harness below):
- the floor-ring emitter (`RingGeometry`);
- the bars and blades;
- the 8 RectAreaLights (all moved to the new slot);
- the pool (`rigInv` moves with the rig);
- the baked textures.
  - checked: `bench/ringlum.cjs` over every `*_slotsky.png` → the ring's radius is darker than the floor beside it in all seven looks. Examples: hub 5.6 against 16.8; skyline 31.6 against 61.5.

**Why the rim stayed lit while its material said 0:**
- In bb49977 the rim was a child of `turn`, the turning deck (world.js :276, `turn.add(rim)`).
- three r187's `NodeMaterialObserver.equals` (`vendor/three/build/three.tsl.js` :26458) checks the world matrix first. When the matrix changed, it returns `false` before the material check. So while a mesh moves, its material snapshot is never retaken; the GPU is still refreshed in full each frame from the current values.
  - checked: `three.tsl.js` :26464-26470 and :26474-26561.
- Step by step:
  1. Slot a starts turning when it becomes the chosen car, while still dark, so its rim's snapshot is frozen at 0.
  2. It lights and turns, refreshed in full every frame.
  3. On the next change it stops turning. On every change after the first, its lights also go to 0 in that same frame (§5). The snapshot (0) equals the value (0), so there is no refresh, and the GPU keeps 3.
- The first change after the hub opens fades over several frames, so the change is seen and nothing sticks. That is why it shows only from the second change on.
- Why the bars, blades and floor ring never stuck: they are on the still slot group, so their snapshot is taken every frame.

**Seen in the picture, not the numbers:**
- In the whole hub page (`?demo=ok`, the real world), picking slot 2 then slot 5 from the Change car list left slot 2's rim bright.
- Hiding every torus removed the glow. checked: `bench/out/hub_before_probe_none.png` against `hub_before_probe_torus.png`.
- Every torus's `emissiveIntensity` read 0 except the chosen one's (the probe's `tori` row).

## 3. The fix

- The rim moves from `turn` to `sg`, the slot's own still group, at the same height H (world.js :279, `sg.add(rim)`).
- It is a torus round the y axis, so turning it never showed. The car and the deck still turn inside it.
- inferred: no other emitter or in-place material change rides a moving mesh in world.js. checked: `grep -n "turn.add" app/home/world/world.js` → the deck and the car groups only.
  - A car's materials are replaced, never changed in place: `wear` sets `mesh.material`.

## 4. Tests

- **New:** `app/test/home-world-ringlight.test.js`, one row. It runs the whole hub page in headless Chrome with demo answers and the real world, so the demo's cars can't be read and the slots stand empty. It changes car twice, s → a → b with b = a + 3 in the demo's ring of 7, so slot a stands in the background. It reads the brightest pixel round slot a and round the slot mirrored across b, which was never lit. The old slot may be at most 20 luma brighter (`DARK_MARGIN`).
- **Red on bb49977:** `slot 2, left for slot 5, draws at 217 where slot 1, never lit, draws at 64`.
  - checked: `evidence/red.txt`.
  - Again with the unfixed world.js put back after the fix (stash): the same 217 against 64. checked: `evidence/red_again.txt`.
- **Green after:** 52 against 64 (the debug copy's log). The row passed 3 runs of 3.
- **The touched files' tests:**
  - `home-world-ringlight` + `home-world-pause` + `world-loop`: 15 passed, 0 failed, 0 skipped. checked: `evidence/green.txt`.
  - `world-cache` + `world-dds` + `world-kn5`: 35 passed, 0 failed.
- **Mutation:** not run (tier check it). `world_mutation.test.js` mutates ddstex.js, carcache.js and kn5car.js only; no anchor names the moved line. checked: `grep -n "rim|turn.add" app/test/world_mutation.test.js scripts/mutation-sets.cjs` → none.
- **Skip:** the row skips, with its reason, where there is no Chrome or the world logs "the world did not start". CI's Windows runners may have no WebGPU; inferred: there it skips or runs on WebGL 2. Not tried on CI.

## 5. A second finding, not fixed (the chair's call)

- On every car change after the first, the old slot's lights go out in one frame instead of fading over `GLIDE.LIGHT_OFF` (0.1 s).
- `lightT` is not reset when `go()` enters `'down'`. After an `'up'` it holds about 0.18 s, so the first `'down'` tick computes p = 0. checked: the frame trace, scratch `bench.cjs trace`:
  - the first glide fades over frames 0-5 (rim 0.833 → 0);
  - the glide back is dark from frame 0.
- It is the trigger of §2's same-frame drop. It is not the cause: a slow frame (dt capped at 0.1 s) would make even the first fade a one-frame drop.
- The fix in §3 holds either way. Resetting `lightT` needs care for a retarget mid-fade (power would jump back to full). One small change if he wants the fade back.

## 6. The frames for him

Headless Chrome over this tree's app files, 1920 × 1080, the `hub` look, 7 slots, his T-180 cars read only (as `world.rs` reads them). The change goes 0 → 2 → 5 through `home.selectCar` in the world's own loop, so the car left (slot 2) stands in the background, right of centre. The frames are in `exo_memory/handback/p-l326-ringlight-B_2026-12-12_evidence/`, untracked like every evidence folder, never in git:

- `before_whole.png` / `after_whole.png`: the whole frame, bb49977 against 157898b.
- `before_old_car.png` / `after_old_car.png`: the old car, 3× crop. Before, its turntable rim is lit bluish white; after, it is dark.
  - checked: `bench/lum.cjs` → the box at the old slot is max 217 before and 52 after.

## 7. What this was run on, and what was not

- **Not the app (WebView2), not installed.** "From the built app, headless" was read as the built tree's own app files in headless Chrome, as A's L319-L325 benches ran it. No exe was built or started, no window opened, and his hub stayed his. checked: tasklist before → no t180-track-builder.exe, no acs.exe.
- The harness is scratch: `C:\consonance-scratch\b-l326\bench\`, from A's L325 `bench.cjs`.
  - `node bench.cjs shot|hub|trace|fuzz <before|after> <at> <to> [look]`, with `RING`, `LIVE`, `VIA`, `KEYS`, `REDUCE`, `PROBE`.
  - `crop.cjs`, `lum.cjs`, `ringlum.cjs`, `vis.mjs`.
- GPU: before my first run, 8 % and no heavy-run lock. Other panes' browsers were running headless benches at the same time: at 01:22 a P capture (`cap_intro.cjs`) and A's `stall.cjs`. inferred: some of my renders, roughly 00:55-01:20 local, overlapped A's timing windows. A's gate waits for GPU ≤ 15 % before a run, not during it.
- No Chrome of mine is left. checked: the browser processes with a harness profile are P's and A's, by parent.

## 8. Corrections (mine)

- **I first ruled the light switch clean, and the switch itself is clean.** It went through 6 paths (one change, the live loop, reduced motion, quick arrows, a 24-slot ring, the frame trace) and a fuzz: 6 seeds × 5 rounds × 12 actions, 0 bad. But every one of those checks read the materials' numbers (JS), which were right while the GPU's were not. My single-change shots never reached the second change.
  - The fault showed in the whole page because its run changed twice. The test now reads the picture.
- **The test's first green on bb49977 was false.** Its box was in the sky: I projected without the world element's offset under the tabs.
  - Seen in the debug crop (`bench/out/dbg_slot2.png`, sky only), fixed (`getBoundingClientRect`), then red as it should be.
- **A comment and a test header carried a lap id and "his report" with his words.** Both were reworded before the commit. MAP.md keeps its own `L326:` style.

## 9. Bias and falsifier

- **Bias:**
  - I read his "floor ring" as the turntable's rim, because the rim is what glows.
  - The probe hides every torus at once, not slot 2's alone. Slot 5's own rim is in the foreground, outside the crop.
- **Falsifier:** after this lands, on his machine, change cars twice and look back at the first car left. If a ring at its turntable or on the floor is still lit, §2's cause is wrong or not the only one, and this hand-back says the wrong light.

## §fade: addendum 1, the 0.1 s fade on every change (ruled from §5)

Order: `[chair:MAIN]` L326 addendum 1, 07:26:10Z, run after the L333 read was filed.

**Head:** `b-l326-ringlight` at **0e3e5d6**, pushed. checked: `git ls-remote origin b-l326-ringlight` → `0e3e5d64073208694b929738af836b52e378a104`.

### The change

- **world.js `go()`:** when it leaves `'on'` or `'up'`, it now sets `lightPhase = 'down'`, `lightT = 0` and `fadeFrom = power.value`. A change while already `'down'` lets the fade go on.
- **The `'down'` step:** sets `fadeFrom × smoothstep`.
- So the old slot fades over `GLIDE.LIGHT_OFF` from the power it has, never from above it.
- `LIGHT_OFF` stays 0.1. GLIDE's T1, T_PER_SLOT and T_MAX are untouched (C's L328).
- The lines touched are :408 (`fadeFrom` declared), :425-427 (`go`) and :446 (the step).

### One thing §5 did not say

The jump the order warned about was already there before this change. A change while the next slot's lights were still coming up made them jump up: `'down'` reused the rise's `lightT`. Row 3 caught it on the old code: retargeted mid-rise at 0.222, the ring went up.

### Tests

Headless Chrome, the hub page on demo answers with the real world. Rows 2 and 3 pause the world's loop and step it at 120 frames a second.

| row | what it checks | before | after |
|---|---|---|---|
| 1 | after two car changes the old slot draws as dark as a slot never lit (amended, below) | red | green |
| 2 | every change, the first, second and third, fades over LIGHT_OFF (12 frames ± 1, never rising) | red: "the second change: one frame after it the old floor ring still shines at 0 of 0.9" | green |
| 3 | a retarget mid-fade, and one mid-rise, never sends the lights back up | red: "retargeted mid-rise at 0.22230081161408322: the floor ring jumped up instead of going out" | green |

checked: `evidence/fade_red.txt` (rows 2 and 3 red, row 1 green).

**Row 1, amended by me, the reason in a comment:**
- Restoring the fade took away row 1's trigger. With the rim moved back onto the turning deck, row 1 passed. checked: one run with the rim back, `pass 1`.
- But the rim can still stick in the app. The loop caps a frame at 0.1 s (`loop.js` MAX_DT), which is `LIGHT_OFF`. So after a stall (a full skin's upload as a change starts), the old lights go out in the very frame the old turntable stops.
- So row 1 now steps its second change's first frame at 0.1 s, the world's loop paused, and every frame after at 60 a second.
- Red twice with the rim back on the deck: "draws at 217 where slot 1, never lit, draws at 64".

**Green on the fixed tree,** twice: ringlight + world-loop + home-world-pause, 17 of 17, 0 failed, 0 skipped. checked: `evidence/fade_check.txt` (the script is scratch `C:\consonance-scratch\b-l326\check.sh`, each run under `heavy-run --run --exclusive`).

**Not run:** world-cache, world-dds and world-kn5 (their files are untouched since 35/35 in §4), and the mutation harness (tier check it).

### Corrections (mine)

- **One rim-on-the-deck run passed, then two failed.** I did not check that the edit putting the rim back had applied in that run.
  - inferred: it had not, and the tree was the fixed one.
  - The script now counts `turn.add(rim)` before each run (×1 both times).
- **A background rerun produced no test lines.** `heavy-run` waited behind other seats' holds until my `timeout 300` cut it off. The tree was restored after it. checked: `cmp` with the saved fixed `world.js` → equal.
