# Plan: the showroom concepts (L362), 2026-12-13, librarian on D

His words: 07:41, "Look up Solarpunk mix with brutalism show room ... we can make different theem concepts and pick the best one for the show room. There should be an element of natural light coming from the sun, sun shafts and beams that illuminate parts of the show room, but as you move around, there is also the dedicated lights for each bay". At 17:15, after the research summary: "lets do it". Brief: `briefs/t180_home_launcher.md` (07:41 entry).

SOURCE: what produces this, and what limits it. The look is produced by the room's mass and its openings: sun beams read only through small, high openings into a dark room, with haze in the air (research §2, light). It is limited by the frame budget (GPU under ~2.6 ms on his 5080 for 144 fps on most PCs, his 03:06), and by the ring as it is: turntables evenly round one circle, the camera outside looking in, only the chosen bay lit, the glide (og.js header).

TIER: just do it (concept stills, judged by his eye). Seen at once: yes; cheap to undo: yes (branches not for landing). The build of the chosen concept is planned after his pick, at "check it".

Research: `research/showroom_solarpunk_brutalism_2026-12-13.md` (§3 the four concepts, §4 rendering notes).

## The common frame (every concept)

- Builder main 1ac673161 (train 40). One branch per concept, **not for landing**: `<pane>-l362-<concept>`.
- **A new world module, not an edit of og.js:** `app/home/world/themes/solar_<concept>.js`, selected by `world: 'solar_<concept>'` the way `reflection` is (world.js:24, 129). It reuses the ring from og.js and ringlayout.js (the turntables, slot records, glide, the chosen-slot lighting and its fixtures) by import where it can, and copies only what it must. The current Showroom stays as it is until he picks.
- **The room:** a closed brutalist shell round the ring, board-formed concrete with tie-holes or reveals (a procedural texture or a normal map made in code; no downloaded textures), dark enough that the sun's openings read.
- **The sun:** one fixed sun direction, low enough to cross the room. Shafts as additive mesh volumes (cones or slabs, fresnel falloff, fade at the far end) plus a faint haze, with the lit patch on the floor and walls to match. Measure any true volumetric before using it.
- **The bay light (each bay, lit only when chosen, as now):** an overhead linear light that the paint reflects like sky, plus side floods along the flanks (research §2, car display). The sun is the warm accent on the car, never its only light. Unchosen bays fall to the room's ambient, so the chosen bay wins by contrast.
- **The green:** procedural only (instanced leaf cards, vine strips, fern fans made in code). No downloaded plant models or textures, and no car file or texture of his in the repo.
- **Budget:** one GPU row, E's `gpucost.cjs` timestamps, under ~2.6 ms GPU with the ring's cars.
- **Rules that stand:** headless only, `--mute-audio`; a heavy-run hold for any hub launch; none while tasklist shows `t180-track-builder`, or in the minutes after an install.

## The parts (in parallel, one per pane)

| pane | concept | the opening and its light | the green | signature |
|---|---|---|---|---|
| O | **Oculus Conservatory** (Pantheon, Barbican) | one central oculus over the ring's centre; its disc of sun sweeps across the floor | vines and tree ferns from terraced balconies round the drum | a fern canopy hanging round the oculus |
| A | **Slit Temple** (Ando: Church of the Light, Water Temple) | one tall slit per bay, a blade of sun into each bay | lotus in a black ring pool round the turntables | pool ripples of light on the walls |
| E | **Heliostat Atrium** (One Central Park, Salk) | a mirror array under a cantilever that turns to send the sun onto the chosen bay as you glide | living walls; warm pinkish concrete and travertine | the mirrors re-aim with the glide: the sun chooses the car |
| C | **Louvred Canopy** (Marina One, SESC Pompéia, Jewel Changi) | ribbon louvres combing the sun into parallel blades, plus leaf-dappled light | terraced tropical planters stepping up behind the ring; terracotta | a rain column falling through a roof opening at the centre |

## What each pane hands back

- Stills on his canvas (1692x889 at 1.5): (1) the hub view on a chosen bay; (2) the glide's midpoint or a second bay; (3) a wide frame showing the room, the ring and an unlit bay; (4) one close of the car in its bay light, its paint showing the overhead line.
- One GPU row against the budget.
- The branch head, pushed. A hand-back with the stills by path (they carry livery, so they stay in scratch), and the falsifier: wrong if the sun reads as patches with no beam, if the chosen car is lit by the sun alone, or if it costs past the budget.

The librarian puts all four on one page for his pick. The build of the chosen one (and whatever he grafts from the others) is the next lap.
