# L382 reflectread (E): WIP note, stopped by the chair's STOP (11:53Z), not handed on

Status: **work in progress, read only.** No render, no bisect run, no worktree, nothing committed to the builder. Not handed on (`hand_on` would deliver O). Kept for the graph-routed re-run.

Packet: `exo_memory/loop/packet_l382_first_t180_graph_2026-12-15.md` (f0d9f2a4f), "Rules for every node" and "reflectread (E)". Builder read at origin/main 908bf51, from his checkout, read only (`git show` / `git grep` / `git log`).

## What the read found so far

1. **The Showroom is not og.js's ring. It is the car park, which takes og's turntables and SSR post by import.**
   - checked: `app/home/controller.js:66`: the world ids are `og` ("Showroom"), `reflection` ("Reflection Point") and `garage`.
   - checked: `app/home/world/world.js:58`: `const WORLDS = { og: solar_carpark, reflection, og_ring: og, solar_carpark }`. The comment there says the Showroom ('og', the id the hub saves) is the open car park, and og's own ring stays as `og_ring`, unselected.
   - checked: `app/home/world/themes/solar_carpark.js:6`: "og.build makes the turntables, … the glide and the SSR post".
   - So the SSR mix at `og.js:276` is still the one that runs in the Showroom. But the claim's file is reached through the car park, and the car park restyles the turntable.
2. **The SSR mix**, as A's read gives it, checked at 908bf51 (og.js:265-276):
   - :270-273: SSR is traced only where `refl.r` (the clearcoat's Fresnel) is above 0.5/255, and with `reflectNonMetals: false` and `metalnessNode = max(mr.r, 1/1024) * step(...)`.
   - :276: `lit = mix(col.rgb * reflT.g, ssrPass.rgb, clamp(ssrPass.a * reflT.r * 1.2, 0, 1))`. Where SSR misses (alpha 0), nothing replaces it but the lit colour. There is no planar or fallback mirror of the car.
3. **SSR has been there since the world first came into the hub.** No planar mirror was ever in the tree.
   - checked: `git log -S"ssr(" 908bf51 -- og.js world.js` → only 882f3bf (12-09, L319, the world in the hub) and b1067d8 (12-12, the og.js split).
   - checked: `git log -S"Reflector" 908bf51 -- app/home` → nothing.
   - So "how it used to be" is not a planar reflector that was removed.
4. **The turntable's material changed when the Showroom became the car park** (d713d85, 12-14 01:01, "the car park is the Showroom"). That makes it a second candidate beside SSR's on-screen limit.
   - checked: `solar_carpark.js:453-466`, `deckStyle`: turned steel, metalness 0.8, roughness 0.38, clearcoat 0.25. The outer band goes matte from `TT_R - 0.8` to `TT_R - 0.5` (roughness 0.9, clearcoat 0). The comment at :461-463 says the reflection there, env and SSR, "which follows the clearcoat", is gone.
   - Because SSR is traced only where the clearcoat Fresnel is (og.js:273), the deck's SSR now covers only the inner part of the turntable at a low clearcoat.
5. **Commits on the reflection path** (`git log -G"ssr|refl|SSR" 908bf51 -- og.js world.js`):
   - eb5a86b (12-12 02:43, L338: "SSR only where it shows");
   - b1067d8 (12-12 06:49, the split);
   - 788c934 (12-12 15:53, the Reflection Point);
   - e8b54ac (12-13 03:07, vendored three patched);
   - f7bc812, 4c2ce9c, f204673;
   - d713d85 (12-14 01:01, the car park is the Showroom);
   - a60a1a6, fb1afb1.
   - `SSRNode.js` itself: only 882f3bf.
6. **The kept exes**, all in `%LOCALAPPDATA%\T-180 Track Builder\`, by name, from 12-09 on: `.before-l315*`, `.before-land1-f771313`, `.before-0.5.0-release`, `.before-land2-63535fb`, `.before-land3-047b97c`, `.before-land4-4da9526`, `.before-l364-carpark-f204673`, `.before-l365-25389c2`, `.before-l365s3-8487ceb`, `.before-l365s4-3ed7193`, `.before-l365s6-908bf51`, and the live `t180-track-builder.exe` (12-14 06:17).
   - The likely bisect edge is between `.before-l364-carpark-f204673` / `.before-l365-25389c2` (Showroom = og's ring) and the builds after d713d85 (Showroom = car park). inferred, not run.

## Where I stopped, and the plan for the re-run

Stopped after reading `deckStyle` (solar_carpark.js:453-466). Nothing launched.

The planned method:
- the L365 stills harness, `C:\consonance-scratch\e-l365-glidecap\stills.cjs` (headless, `--mute-audio`, title `zz-headless-test`, box cars, served from a tree);
- a served copy of world.js that exposes `slots` and `camera` (the tree unedited), to set the chosen car's angle: `sl.angle`, world.js:378-379;
- two checks, each of which could come out the other way:
  - (a) **The bisect:** stills facing the camera, side-on, and facing away, on each kept exe's sha, to see whether the change lands at d713d85 or elsewhere.
  - (b) **The cause:** at 908bf51, SSR mix on versus off, and the og ring's deck versus the car park's `deckStyle`, both end-on and side-on. If the reflection breaks end-on only with SSR, and the car park's deck shows less of it than og's ring, the cause is SSR's on-screen limit, widened by the car park's deck.
- inferred, not checked: a fix may need `solar_carpark.js` (`deckStyle`) as well as og.js. That would be wider than O's og.js-only allow-list, which the packet's refusal clause sends back to the chair.

## Corrections

None yet.

## Left on disk or running

Nothing running, nothing written outside this note.
