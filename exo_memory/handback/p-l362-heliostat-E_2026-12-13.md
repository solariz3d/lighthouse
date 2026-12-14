# p-l362-heliostat — E — 2026-12-13: the Heliostat Atrium (pane E, machine D)

Order: the chair's 03:19:44Z, "Now the HELIOSTAT concept, under the plan's frame (plan_showroom_concepts_2026-12-13.md:11-36), with:
the free ring; real planting; the five rendering terms (my 23:38Z addendum)". It carries the 23:16Z order (the 4 stills, one GPU row,
the falsifier) and the 01:27Z additions. TIER: just do it.

## Where it is

- t180 `e-l362-heliostat` **9fa636e6d9e79f2862fa5f9f0f7c25046b3f5115**, on 66f90e86237044456d4431fffe21021be92a7ebb (train 44).
  checked: `git ls-remote origin refs/heads/e-l362-heliostat` → 9fa636e6….
- Files:
  - `app/home/world/themes/solar_heliostat.js` (new, 301 lines);
  - `world.js` (`WORLDS` gains it);
  - `entry.js` (`WORLDS_BUILT` gains it);
  - `MAP.md` (one line).
- Scans: credential 0/0, names 0, key 0.
- It is selected as world `solar_heliostat`. It is a concept and NOT for landing as is; the MAP line says so.
- The work began on 1ac673161 and was moved onto 66f90e862 by stash and re-apply. MAP.md conflicted: I kept the base's L362 load
  line and my line, and dropped a stale copy of the turbine line.

## The 4 stills (+1), in scratch (they show livery)

The stills are `C:/consonance-scratch/e-l362-heliostat/ev/shots/hs5_*.png`, 2538×1333 (1692×889 @1.5). One launch with 1 error,
the known 404 (checked: `_evidence/runhs5.out`).

| still | what it shows |
|---|---|
| `hs5_1_hub` | the chosen bay at the hub view: og's strips and blades light the car; the pergola pier stands at the bay's far end; living walls behind |
| `hs5_2_glide` | mid-glide: the sun's patch lands on the bay being flown to; the pergola beams pass overhead |
| `hs5_3_wide` | the room: skylight slot → shaft → mirror array → beam onto the lit bay; unlit bays under their pergolas; 14 planted panels |
| `hs5_4_close` | a close of the car in its bay light, the room in its paint |
| `hs5_5_wall` | (scratch extra) a planted panel close |

## The GPU row (one each, exclusive timing hold)

checked: `_evidence/rungc.out` → `gc_og` and `gc_helio`, `MODE=time SETS=none ROUNDS=4 BLOCK=2`, canvas 2538×1333.

| world | GPU mean | p50 | p95 | scene pass mean |
|---|---|---|---|---|
| og (the Showroom) | 0.756 ms | 0.755 | 0.789 | 0.526 |
| solar_heliostat | **1.022 ms** | 1.019 | 1.064 | 0.806 |

The Heliostat costs **+0.27 ms** over og, against the 2.6 ms budget.

`gpucost.cjs` read `W.reflection.S` unguarded and failed on both worlds the first time ("Cannot read properties of undefined
(reading 'S')", `_evidence/runhs5.out`). I guarded it in the scratch copy (`_evidence/gpucost.patch`, two lines) and re-ran the two rows.

## The falsifier, judged by me (his eye is the check)

"wrong if the sun reads as patches with no beam, if the chosen car is lit by the sun alone, or if it costs past the budget."

1. **Beam: reads as a beam** in `hs5_3_wide`: a visible shaft from the slot to the array, then a beam down onto the lit bay.
   - **It did not on the first try.** The hs2 stills drew both cones as opaque BLACK slabs.
   - The cause: og's post multiplies the colour by the `refl` output's second channel (its AO), and my glow wrote 0 there. It writes 1 now.
   - The same fault drew a black square under each car from the contact blobs.
2. **The chosen car is lit by its bay** in `hs5_1_hub` and `hs5_4_close`: og's strips and blades are the key, and the sun is a warm accent.
   - Mid-glide (`hs5_2_glide`) no bay is lit, as in og, and the bay ahead shows only the sun's patch.
   - inferred: that reads as "lit by the sun" only between bays, never at rest.
3. **Cost:** 1.022 ms, inside the budget.

## The five terms (the 23:38Z addendum)

- **HAZE:** additive shafts (fresnel edge, dust, faded ends) plus a height fog (`HAZE`).
- **CONTACT:** **off**. og's deck already darkens under the car (its footprint AO). My blob drew after the deck and overwrote the deck's
  reflection inputs over its whole quad, showing as a square in hs2.
- **THE PAINT REFLECTS THE ROOM:** one cube capture inside the room at build. The beams are left out of the capture: their glow writes
  only the scene pass's outputs, and a cube face has none ("structures must have at least one member", 24 errors in hs2, 0 in hs5).
- **BOUNCE:** a warm floor term round the patch, plus a warm PointLight low over it.
- **SHIMMER, inferred:** the fern pinnae and the narrow leaves are under a pixel wide at the hub's distance (about 25 m), and og's post
  has no temporal AA. They will likely shimmer in a glide. Stills cannot show it; a clip would.

## The free ring (01:27Z)

- og's cables and strip housings are cut from its merged housing mesh (every triangle above 3.45 m).
- A **cast-concrete pergola** per bay replaces them: one pier at the bay's far end, clear of the turning deck, and a beam cantilevered
  over each strip. The strips, their light and their switching are og's and unchanged.
- **Not done:** the deck (og's dark disc) and its blue rim are unchanged. The deck's colour lives inside og's closure, and changing it
  means taking over og's deck materials. Say if he wants it.

## Planting (01:27Z: "must read as REAL")

- **The build:** procedural only, no texture, model or download. There are four leaf kinds: broad, narrow, fern fronds of paired
  pinnae, and small trailing leaves.
  - Each leaf is toned from five tones (olive, deep, blue-green, yellowed, old) and is darker the deeper it sits in its clump.
  - Each leaf is lit by the sun's patch (diffuse, translucency, a glint), the sky and the walls.
  - 14 panels, 63,879 leaves (checked: `_evidence/gc_helio.out` pieces, the four instanced leaf meshes 4566 + 8858 + 11880 + 38575).
- **Corrections on the way:**
  - (hs2) The leaves were 15–30× darker than the concrete and read black.
  - (hs3) Every panel stood on a fin's angle, so a fin ran down its middle and leaves poked out past the fin.
  - Fixed: the panels now sit between the fins, the clumps are denser, and the outlines smoother.
- **My read of hs5:** from the hub and the wide frame the panels read as dense, varied foliage with real fern and leaf silhouettes, not
  fans. Up close (`hs5_5_wall`) a leaf still shows its polygon edges.

## Evidence

`exo_memory/handback/p-l362-heliostat-E_2026-12-13_evidence/`:
- `hs.cjs` and `gpucost.cjs` (his own car's token masked to env `OWN_CAR`);
- `gpucost.patch`;
- `runhs.sh` and `rungc.sh` (the AC folder masked to env);
- `abort.cjs`;
- `runhs5.out`, `rungc.out`, `gc_og.out`, `gc_helio.out`.

BASE: C:\Users\nname\Downloads\t180-fresh 66f90e86237044456d4431fffe21021be92a7ebb
SOURCES: git ls-remote origin refs/heads/e-l362-heliostat, _evidence/rungc.out, _evidence/runhs5.out, C:/consonance-scratch/e-l362-heliostat/ev/shots/hs5_1..5
NEXT: librarian show him the 4 stills when this file is read; E builds his word on the ring, the deck or the planting when it comes
