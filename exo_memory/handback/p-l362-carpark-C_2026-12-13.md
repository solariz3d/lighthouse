# p-l362-carpark, pane C, 2026-12-13 (the open car park, a fifth showroom concept)

Order: chair 01:27Z, L362 same lap; his 19:26, "an eco, solarpunk-brutalist open car park sky scraper, windows on all sides, but still has heavy brutalism structure". Built under the plan frame (`exo_memory/loop/plan_showroom_concepts_2026-12-13.md` lines 11-36) plus the 23:38Z addendum's five terms. Tier: just do it (no tests run; the stills are the check).

## What was built

- **The branch:** builder `c-l362-carpark` at `4c2ce9c`, from `754419e`. It is NOT for landing.
  - checked: `git ls-remote origin c-l362-carpark` → `4c2ce9cb5543…`
- **The world:** `app/home/world/themes/solar_carpark.js` (new), world `solar_carpark`.
  - It is listed in `world.js` WORLDS and `entry.js` WORLDS_BUILT, and MAP.md has its line.
  - It imports og and builds og's ring unchanged, then sets one open floor of a parking tower around it. og.js is not touched.
- **The structure:**
  - a deep coffered soffit on a 10.8 m grid with edge beams;
  - 20 flared columns, each with an ochre guard band;
  - a curved Preston-style parapet with 52 deep fins on all four sides;
  - a helical ramp (2 turns) at the centre, rising through a hole in the soffit to the floor above;
  - og's floor re-laid square as the deck, with joints, tyre marks and painted stall lines.
- **The sun:** low (about 11°), raking in sideways between the slabs.
  - Each point's test traces its ray back across the open edge.
  - A point is lit only between the parapet top and the edge-beam soffit, past two baked maps: a footprint shadow map (columns, fins, helix, trunks) and a planting map baked from the leaves.
  - The beams are a 24-step jittered march of that same test from the eye to each surface.
- **The planting:** procedural only, with no third-party asset.
  - 96,541 instanced leaves of three kinds (ovate, heart, strap). Each leaf has its own size, tone, turn and AO.
  - The leaf shader carves serration, bites and veins, with dark low-saturation greens.
  - Leaves are translucent against the sun: a back-lit term in yellow-green.
  - It forms shrub masses and grass in the parapet troughs, trees in the troughs every 2–3 fins, 4 corner trees in planter boxes, and vines hanging over the parapet, over the trough wall and from the floor above.
- **Beyond the edges:** a dim city in three bands of blocks, the land below the horizon, and a sky with a sun glow.

## The four stills (1692x889 @1.5, pass K4; they stay in scratch, cited by path)

All are under `C:/consonance-scratch/c-l362c/run/shots/`.

| # | the plan's still | file | sha256 |
|---|---|---|---|
| 1 | the hub view on a chosen bay | `K4_1_hub.png` | `adc212a5adfc` |
| 2 | the glide's midpoint | `K4_2_glide.png` | `446d99200324` |
| 2b | a second bay | `K4_2b_bay.png` | `17a7bad2a754` |
| 3 | wide: the room, the ring and an unlit bay | `K4_3_wide.png` | `0018d25a02d6` |
| 4 | close of the car in its bay light | `K4_4_close.png` | `963f08c5030b` |

- checked: `sha256sum run/shots/K4_*.png`, printed above.
- checked: the run log reads `K4 louvre {"info":{"rr":16.13,"half":34.13,"cols":20,"fins":52,"helix":7.5,"leaves":96541,"bayVis":[0,0,0,0.65,0.76,0,0]},…,"errors":1}`.
  - The one error is the usual 404, the same as every L362 run.
  - `bayVis` is the sun's reach on each bay (baked, CPU): bays 3 and 4 sit in it, the rest are in shade.

## The GPU row (one, as the plan asks)

- checked: `gpu/run-carpark.log` → `"gpu":{"mean":1.232,"p50":1.231,"p95":1.262}`, with scene mean 0.907 and n 1177, at canvas 2538x1333.
  - Pieces: `instanced96541`, i.e. the leaves, one draw.
  - The hub was 0 before and after.
  - This is under the ~2.6 ms budget.
- `gc_carpark.json` sha256 `839125cd4b77`.
- It was taken under `--exclusive --timing`, with nothing else run during it.

## The falsifier (verbatim) and my read

"wrong if the sun reads as patches with no beam, if the chosen car is lit by the sun alone, or if it costs past the budget."

- **Beams:** in K4_3_wide (right half), the sun comes through the far side's openings as separate shafts in the air, between the columns and fins, landing on the deck and the blue car's turntable.
  - In K4_1_hub, the left side shows slanted shafts over the far turntable.
  - My read: beams, not bare patches. That is his eye's to rule.
- **The chosen car:** bays 0 to 2 are out of the sun (`bayVis` 0). The hub view's car (K4_1) and the wide's green car are lit by the bay's own bars.
  - K4_4_close shows the overhead bars as long white streaks along the bodywork.
  - The DirectionalLight accent is scaled by the chosen bay's sun reach (`SUN_CAR` × (0.25 + 0.75·bayV)), so it is weak in a shaded bay. Not sun alone.
- **Cost:** 1.232 ms mean against ~2.6. Not past the budget.

## The five terms

1. **HAZE:** fake additive shafts plus faint height fog.
   - The shafts come from a 24-step march of the sun test, not a froxel volume.
   - Its cost is inside the one row above.
2. **CONTACT SHADOW / AO:** og's own turntable contact is kept.
   - The deck also carries a baked AO under every column, fin, trunk and the helix (`visTex` G).
   - No new per-car decal: og's sits under each car already.
3. **THE PAINT REFLECTS THE ROOM:** one PMREM capture is taken inside the room, between the helix and the ring, with og's MRT-output meshes hidden.
   - K4_4_close shows the room's bars and soffit in the paint.
4. **BOUNCE:** a warm ambient term near the sun's floor patches.
   - It is a 64² blur of the sunlit deck (`visTex` B) added to the soffit, the columns and the deck.
   - No baked lightmaps.
5. **SHIMMER:**
   - The leaf edges are hard alpha cuts (Discard). At still resolution they read clean; in motion they will crawl.
   - The hanging vines' thin strands alias in the wide still.
   - The march's IGN jitter shows as fine grain in the shafts where they are brightest.
   - The painted stall lines on the far deck alias at grazing angles.
   - All four are a TAA question at build stage.

## The ring

The ring was left as og's. The order freed it ("THE RING IS FREE"), but I did not redesign it. It is the next lever if he wants the car park's own bay fixtures (for example, light bars hung from the soffit's beams).

## Corrections

- **The louvre's basic materials (and K1 here) carried three's environment multiply.**
  - `BasicLightingModel` with the default combine multiplies a basic material's output by `scene.environmentNode` (×specularStrength ×reflectivity).
  - So every room surface was tinted by the capture.
  - Fixed here with `setupEnvironment = () => null` on the room's basic materials.
  - inferred: the louvre's stills (`p-l362-louvre-C_2026-12-13.md`) carry the same tint. Its branch `c-l362-louvre` is not changed.
  - Visually, K2 here changed little after the fix.
- **The sun's direction was wrong for three passes.**
  - With the sun across the line of sight (K1, K2), the shafts overlapped into a flat beige glow on the soffit.
  - K3 turned it toward the hub camera, from the far side. K4 made it a little more oblique and the fins deeper (0.6 × 1.6 m) so the shafts part.
  - The passes were K1 to K4; K4 is the one cited.
- **The harness:** the louvre run's puppeteer-core lived under `a-d707`, which has since been deleted.
  - I copied `e-l362-pp/node_modules` to `c-l362c/pp` and repointed `run/louvre.cjs` and `gpu/gpucost.cjs` to it (both scratch).
- **Known red, not run (tier just do it):** `app/test/home-world-pick.test.js` pins the world menu to og and reflection.
  - Adding `solar_carpark` to WORLDS_BUILT will turn it red.
  - It is fine on a concept branch, but owed if this concept is ever ported.

## Gates

- keyscan `754419e..HEAD` → hits `{}`.
- Names grep on the diff → 0.
- push-gate `decide` → allow.

## Pass 2 (chair 02:24Z): the car park's own bays, the green brought inward, texture on the soffit and the deck

Order: the chair 02:24Z, on c-l362-carpark. It names three gaps:
- the ring was still og's;
- the soffit and deck were flat dark grey;
- the green stayed at the parapets.

Tier: just do it. No tests were run; the stills are the check.

### What changed

- **The branch:** builder `c-l362-carpark` at `d24df34`, from `4c2ce9c`. It is still not for landing.
  - checked: `git ls-remote origin c-l362-carpark` → `d24df3464a71…`
- **THE BAYS:** og's fixtures are hidden in each slot: the posts, bars, blades, the floor ring, and the merged housing mesh with its 12 m hangers. Each bay is now the car park's own:
  - a steel ladder frame of two light bars, hung on four rods from the soffit;
  - two steel masts, floor to soffit, carrying the blades;
  - a precast concrete plinth round the turntable, with a lit groove and a steel edge;
  - the turntable itself in turned steel (eight plates round a hub, an outer band). It is restyled on both its lit and unlit materials through the core's `meshReach`.
- **How the bays stay og's underneath:** the emitters wear og's own per-slot materials, so og's light set still switches them on the chosen bay only, and the bay light is still the car's key.
  - Their colour and the light set's are the car park's own: `BAY_BAR` a cool tube white over the car, `BAY_ACC` a leaf green on the blades, groove and rim.
- **The floor:** og's floor picture and its grid are gone. The bay light set now falls as real light on the car park's own concrete (the material's colour and its lights set to og's light set only), so the pool under the bars is on the concrete.
- **THE GREEN, INWARD:**
  - Planters run between neighbouring outer columns, each with shrubs, grass, strands over the lip, and a small tree in every other one. A planter is placed only where it stands more than 1.2 m from every bay's camera.
  - Their shadow is a low one: in the shadow map's alpha, it reaches the floor but not the air above it.
  - Green trails off the ramp's rail: low clumps on its cap and strands down its outer face, up to the soffit.
  - Moss grows in the deck joints, thicker where the floor is sheltered (by the walls, columns and planters).
  - Leaves in the core's shade now carry a fill. In K5 the ramp's strands read as black beads; K6 has the fill.
- **TEXTURE:**
  - The soffit is cast on plywood forms: 2.4 × 1.2 m sheets, each its own tone, with seams and a small lip, cone tie-holes on a 1.2 × 0.6 m grid, lime bloom from the seams, damp patches and the ply's grain.
  - The deck: each 5.4 m pour has its own tone, with a power-float swirl, aggregate, oil and damp stains, and joints with moss.
  - The room's sky light was raised a little (AMB 0.075 → 0.095, OPEN_L 7 → 9).
- **Leaves:** 117,531, up from 96,541 (from the run log's `info.leaves`).

### The stills (pass K6; in scratch, cited by path)

All are under `C:/consonance-scratch/c-l362c/run/shots/`.

| # | the plan's still | file | sha256 |
|---|---|---|---|
| 1 | the hub view on a chosen bay | `K6_1_hub.png` | `32238963ad32` |
| 2 | the glide's midpoint | `K6_2_glide.png` | `ea644f6b6e6b` |
| 2b | a second bay | `K6_2b_bay.png` | `da3550a29dd6` |
| 3 | wide: the room, the ring, unlit bays | `K6_3_wide.png` | `475d9fb5ec8b` |
| 4 | close of the car in its bay light | `K6_4_close.png` | `dabe0dd663e3` |

- checked: `sha256sum run/shots/K6_*.png`, printed above.
- checked: `run/stills-K6.log` → `{"leaves":117531,"bayVis":[0,0,0,0.65,0.74,0,0]}`, with errors 1 (the usual 404).
- I did not open `K6_2b_bay.png`.

### The GPU row (one)

- checked: `gpu/gc_carpark2.out` → gpu mean 1.251, p50 1.249, p95 1.279 ms, with scene mean 1.017 and n 1195, at canvas 2538x1333. Pieces: `instanced117531`.
  - That is +0.019 ms on pass 1's 1.232, under the ~2.6 budget.
- `gc_carpark2.json` sha256 `f682637fc025`.
- It was taken under `--exclusive --timing`, with the hub at 0 before and after.

### The falsifier, re-read

- **Beams:** the shafts still part between the far fins (K6_3_wide, right half, onto the blue car's plinth).
- **The chosen car:** it sits in a shaded bay, lit by its own bars. K6_4_close shows the long white streaks of the bars along its bodywork and the green of the blades in its paint.
- **Cost:** 1.251 ms. None of the three fires on my read; the beams are his eye's to rule.

### Shimmer, pass 2

- The turntable's turned rings (60 per m) and the soffit's ply seams (about 1.5 cm) are near a pixel at the far side and will crawl in motion.
- The moss in the joints breaks up at grazing angles.
- The 1.4 cm rods of the hung frames alias to dotted lines in the wide still.
- All of these are a TAA question at build stage, as before.

### What I would do next, not done

- The bays' masts read as dark slots in the hub view (K6_1). A lighter galvanised finish, or the masts stopping at the bar frame, would open the view.
- The floor reads a little flat in the near foreground of the glide still (K6_2). A second, larger stain scale would break it.

BASE: C:\Users\nname\Downloads\t180-fresh 4c2ce9c
BASE: C:\consonance-scratch\c-d693\lh f7919224d
SOURCES: C:/consonance-scratch/c-l362c/run/stills-K6.log; C:/consonance-scratch/c-l362c/gpu/gc_carpark2.out; C:/consonance-scratch/c-l362c/run/shots/K6_1_hub.png, K6_2_glide.png, K6_3_wide.png, K6_4_close.png; builder git ls-remote origin c-l362-carpark
NEXT: librarian collate pass 2 for his page when this ring arrives
