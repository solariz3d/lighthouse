# L337 (ledger L342): the Reflection Point as a void of light, in rough renders

Pane A on L, model Fable 5.2 (`claude-fable-5-2`). TIER: just do it. Scratch only; no builder commit; pictures uncommitted.

**The page:** `C:\consonance-scratch\a-l337\page\index.html` (three pieces side by side, the flight, the shared ground, the car against light, the numbers).

## Unwelcome first

- **Two pieces touch the bar in single samples.** MONUMENT's highest 250 ms sample is 51 % and MIRROR's is 52 %. Their means are 45.1 % and 47.8 %.
- **MIRROR with the glow pass has 2.2 % left under the bar.** Any further idea in that piece has to be paid for (dropping the glow gives back 5.4 %).
- **The gold reads as a sun before it reads as a tunnel.** The rings are there; the pull is weak.
- **The far silk in the sky is faint.** The place reads from the floor, the gold and the smoke. P's falsifier ("a white screen with a car on it") is not clearly escaped by the sky alone.
- **Only three of five verbs are built** (monument, fractal, mirror). Fracture and growth are not.
- **The flight was not timed.** Only rest was measured.

## The numbers

Method: E's (`e-l339\rp.cjs`), run from `C:\consonance-scratch\a-l337\bench\run.cjs measure`. Headless Chrome, 1707×1040 at deviceScaleFactor 1.5 (canvas 2560×1560), heavy-run exclusive timing hold, idle gate, GPU ms from timestamp queries over 300 frames, then 9 s paced at 240 Hz with `nvidia-smi` at 250 ms.

checked: `node -e "…require('./m_<name>.json')…"` in `bench\out` → the rows below; every row has 0 page errors and the game not running.

| row | GPU ms p50 / p95 | fps | GPU % mean (max) | W | draws | triangles | gate % |
|---|---|---|---|---|---|---|---|
| ground, no glow, 1 car (first build) | 0.84 / 0.87 | 239.7 | **40.3** (44) | 62.4 | 29 | 271,990 | 8 |
| ground + glow, 1 car (first build) | 1.14 / 1.36 | 239.7 | **43.6** (47) | 71.0 | 29 | 271,990 | 8 |
| ground + glow, 1 car (final build) | 1.13 / 1.29 | 239.6 | **43.4** (49) | 71.7 | 29 | 271,990 | 13 |
| MONUMENT + glow | 1.04 / 1.34 | 239.0 | **45.1** (51) | 74.4 | 41 | 278,230 | 7 |
| FRACTAL + glow | 1.14 / 1.20 | 239.3 | **45.3** (48) | 69.6 | 47 | 323,070 | 7 |
| MIRROR + glow | 1.26 / 1.31 | 239.1 | **47.8** (52) | 73.0 | 69 | 1,770,894 | 8 |
| MIRROR, no glow | 1.14 / 1.39 | 239.6 | **42.4** (47) | 68.0 | 69 | 1,770,894 | 7 |

- The bar is ~50 % (his 01:28). E's ring-world baseline by the same method is 46.7 %.
- Glow (BloomNode) costs +3.3 % on the ground and +5.4 % on MIRROR, against E's +6.4 % on the ring world.
- Smoke costs +1.7 % (MONUMENT) and +1.9 % (FRACTAL) over the ground with glow. inferred: part of that difference is three cars loaded against one; only the chosen car draws.
- Each row is ONE run. No repeat runs were taken, so run-to-run spread is not known.
- Build hashes: first build `sha256 76bd5e2d…` (reflection.js); final measured build `sha256 83f1ffd9…`. Two picture switches (`tm=aces`, `noshade`) were added after the measurement, giving `sha256 54fe6b78…`; neither changes the default path.

## What was built

One function, `build({ THREE, TSL, renderer, scene, camera, cars, N, look, query })`, in `C:\consonance-scratch\a-l337\bench\reflection.js` (401 lines), driven by a scratch stand-in for the core, `bench\core.js` (163 lines).

**The invariants in a field of light** (identical code in every piece):
- **The floor:** one blended plane at y = 0 with one ripple (2.4 rad/m, 1.3 rad/s). There is no reflector pass. What is under the floor is drawn mirrored: the sky's own function folded at the horizon, a mirrored copy of the car, a mirrored copy of the smoke.
- **The gold:** a gold sun under the mirror, 420 m ahead and 95 m left, 34 m down, so it sits left of the car in every frame. It carries the tunnel: log-spaced rings that drift inward.
- **The key:** the light at the zenith of the sky, and one area light on the car that matches it.

**The smoke** (his 02:59). Cost classes, as asked:
- ribbon trails along the car's line: chosen; costs only the pixels covered; measured +1.7–1.9 %.
- flow-field wisps in the sky shader: ~0 %, kept for the far sky only, because they have no place in the world.
- soft particles: not built. inferred: E's live-shards class (+8.7 %) or worse, from overlapping quads and a depth read.
- screen-space smear: not built. inferred: a full-screen pass in the glow's class, and it would smear the car.

**The pieces**, one verb each:
- MONUMENT: one colossal slab with a slit of light; the smoke snakes to its foot and climbs it. *A T-180's downforce pushes along its own floor, so a wall is a road.*
- FRACTAL: loops riding on rings (5, 8, 13, 21 loops on rings of 8, 13, 21, 34 m), stood upright 200 m behind the car, each ring turning its own way. *Four wheels that each steer a full turn let it spin while it travels; the line it leaves is the same shape at every size.*
- MIRROR: eight versions of the car along one sliding arc, each repeating the car's turn a beat late, each mirrored. *It corners sideways, and the slide is one long arc.*

**The flight:** a quintic ease with zero speed and zero acceleration at take-off.
checked: `node -e "e=s=>10*s**3-15*s**4+6*s**5"` → 0.12 % of the distance at 5 % of the time, 0.86 % at 10 %.
The camera drops to 0.7 m over the water, crosses, and rises. The light rises and falls on a sine over the middle of the flight (1.5–3.4 s long), never on a cut. Retargeting starts the new flight at the speed already held along the new line. Reduced motion is a cut.

**The car against a bright ground:** Neutral tone mapping at exposure 0.95, the field held at 0.90 so lights have room above it, a pocket of shade on the water under the car, glow only above 1.25. ACES drained the gold and paled the paint (`page\car_aces.jpg`).

## Where P's shape fights the design

1. **`wear(slot, model)` is missing.** `dress(slot)` runs before a car exists. The theme has to act when the car arrives: build the mirrored copy, give both copies their lights and clip planes, build the versions.
2. **The theme needs a per-frame `tick(dt)` at rest**, not only `flight.tick`. The ripple, the smoke's drift, the turning rings and the versions all move while the camera is still. `setTime(t)` is the same need for stills.
3. **`flight` needs `cut(i)`, `at()` and `moving()`**, or the core has to own first placement and reduced motion itself.
4. **`lights.depart` / `lights.arrive` are empty here.** The light is one curve with the flight's own progress. Separate hooks would let the two drift apart.
5. **`post(scenePass)` needs the pipeline as a second argument**, to set `outputColorTransform = false` when the chain ends in SMAA.
6. **The theme sets globals:** `scene.backgroundNode`, `scene.environmentNode`, `renderer.toneMapping`, exposure and `localClippingEnabled`. My `dispose()` does not restore them. With three themes, the core must save and restore these on a switch.
7. **The slot must expose `sg`, `turn` and `angle`.** The shade pocket and the versions follow the car's turn.

## Owed, named

- **The deck material's compile failure outside the main pass** (research :190; E's L334 hand-back :100) did not block this lap and is NOT fixed. The scratch scene has no deck material and uses a plain `pass(scene, camera)` with no MRT.
- **The key's source is above the frame.** The zenith light is in the sky, but the hub's camera does not look that high. It shows in the paint and in the flight. Against "every light comes from something visible", this is a partial pass.
- **"Live reflection only in the MIRROR piece":** there is no live reflection pass in any piece. Every piece uses the cheap form (a mirrored copy).

## Corrections

- I named a vertex attribute `loop`, a reserved word in WGSL. Every smoke strip failed to compile for one round, and the car's environment went with it. Renamed to `ring`.
- I had three's Frenet frame backwards (on a level line the normal is the vertical one). Strips meant to stand lay flat for two rounds.
- The first FRACTAL laid its loops on the floor. From a camera 1.7 m up they stacked into milky bands and buried the car. They now stand upright.
- The first two palettes were wrong in opposite directions: white enough to wash the car out, then putty-grey.
- A stale wait loop from L325 was still running in this session. Stopped.

## Not done

- No repeat timing runs; no timing of the flight.
- Fracture and growth pieces.
- The green car's orange spot under its nose is not traced.
- The brief `t180_home_launcher.md` was not edited by me.

## Falsifiers, standing

- **E's §6** (research :342): "if two pieces built to this grammar are shown to him side by side and he cannot tell they are the same place, the invariants are wrong (too few, or not the ones the eye locks onto). Then the floor-and-gold rule is refuted, and the shared element must be something bigger (a shared skybox structure visible from every piece)." The page puts three side by side and asks him exactly this.
- **P's** (vibe :178-180): his first look reads it as "dark", or as "a white screen with a car on it".
- **Mine:** any piece row, re-measured on an idle L by this method, comes in at or over 50 % mean.

SOURCES: C:\consonance-scratch\a-l337\bench\out\m_*.json; C:\consonance-scratch\a-l337\bench\reflection.js; C:\consonance-scratch\a-l337\page\index.html; exo_memory/research/reflection_point_vibe_2026-12-12.md; exo_memory/research/reflection_point_hub_2026-12-12.md
NEXT: librarian show him the page when he is next at the laptop
