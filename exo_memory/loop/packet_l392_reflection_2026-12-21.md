# Packet L392, node reflection: pane E (map row 2)

LAP: L392 — T-180 fixes only; this node is the turntable reflection. Read the shared part first: `exo_memory/loop/packet_l392_t180_bugs_2026-12-21.md`.
TIER: check it — seen at once: yes (the Showroom floor); cheap to undo: yes (theme files on an unmerged branch).
SPLIT: E row 2 reflection (this); A row 1; B rows 3+4; O row 5; C row 6; P rows 7+8. The shared packet has the whole split.

## His words, verbatim
- 00:36 L: "yes fix the bugs reported first, then, i have some new resources for you to see before continuing to build"
- The bug, his brief `exo_memory/briefs/t180_home_launcher.md` (06:4x 12-14): the turntable reflection breaks when the car faces toward or away from the camera.

## The node
- Branch `e-l392-reflection` from b7b8409, in your worktree `C:/consonance-scratch/e-l392-reflection/`.
- First, the bisect you planned in `exo_memory/handback/p-l382-reflectread-E_2026-12-15.md` (the kept exes are in `%LOCALAPPDATA%\T-180 Track Builder\`), plus your SSR-on/off check, to name the cause. Then the fix. The standard one for a flat mirror floor is a planar reflector: three's `Reflector`, or TSL `reflector()` under WebGPU, with SSR or the env-map as the fallback. Confirm it is in the vendored three: no file under `app/vendor/three` is named Reflector. The car park's deck (`solar_carpark.js:453-466`) lowered clearcoat, so SSR now covers less of it.
- Must do: stills with the car facing the camera, side-on and facing away, before and after, beside the kept pre-car-park exe. The car's reflection is present in all three. `app/test/world-pixels.test.js` stays green, plus your own `app/test/world-reflect.test.js` if you add one.
- Falsifier: the end-on still still drops the car; or the Showroom frame time rises past D724's ogU p95 of 2.6 ms by more than a planar pass is worth. Measure it, and only while no `acs.exe` runs.
- Files you own: `app/home/world/themes/og.js`, `app/home/world/themes/solar_carpark.js`, `app/home/world/themes/reflection.js`, `app/test/world-reflect.test.js` (new, if you add one), `CHANGELOG.md`, `MAP.md`. The tower node (C) owns `world.js` and `outside/**`.
- Hand-back: `exo_memory/handback/p-l392-reflection-E_2026-12-21.md`. Map line in `exo_memory/map/E.md`; the code-map lines in t180's `MAP.md`.

BASE: C:/Users/zackn/Downloads/t180-track-builder b7b840924b9f7909c135e9616292243ca826befe
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_t180_bugs_2026-12-21-L.md; git ls-tree -r --name-only origin/main app/vendor/three | grep -i reflector (none); git grep compileAsync origin/main (reflection.js:611-614)
NEXT: E hand_on exo_memory/handback/p-l392-reflection-E_2026-12-21.md when the three stills show the reflection and e-l392-reflection is pushed
