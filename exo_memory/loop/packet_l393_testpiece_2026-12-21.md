# Packet L393, node testpiece (A, root)

LAP: L393 — the Blender world for the T-180 hub, STAGE 1 ONLY (LEDGER ID: L393, minted by lap-row). The map is `exo_memory/loop/map_blender_world_2026-12-21-L.md`: read all of it, and its section "01:4x … The packet for the chair" is this lap's packet.
TIER: prove it — seen at once: no; cheap to undo: yes (new files on new branches; nothing merged in stage 1).
SPLIT (the graph, `exo_memory/loop/graph_L393.json`): roots B frame, C tools, A testpiece, P readfirst. C blockout is delivered when C tools and B frame are green. B stills is delivered when C blockout and B frame are green. Harmonia lands (`exo_memory/loop/packet_l393_land_2026-12-21.md`). Stage 2 (materials, GLTFLoader, the hub build) is NOT in this lap.

## His words, verbatim (librarian/2026-12-21.laptop.md; the map quotes each)
- 01:1x L: "its time to start blender creating assets for the t-180 hub. we need photo realistic materials to go with the world, you ready to plan this out?"
- 01:36 L (first lines, map:22): "…once the world is made, I want to make a track with the purpose of being around the world of the hub… there will be the bottom level with a parkade, then a second level parkade, then the third level is the showroom, then the top floor is a roof parkade… It is a grand idea but can work if executed right"
- 01:39 L: "i make the track myself in the track builder, you just make the world and the hub, then we combine them"
- 01:40 L: "Properly scaled so the track I draw in the builder gets placed in the exact same spot and sizing as it shows in the builder"
- 01:41 L, the go: "you can begin now, unless you feel like you are missing something crucial before startingn"

- **READ FIRST, every seat: each builder pane, the chair, and Harmonia.** His, 01:4x L: "shouldnt the builders who actually do the design work see the research too? not just you who plans it, same with the orch and harmonia?" The chair copies this list word for word into every pane packet and into the landing packet. Each hand-back names which of these it opened.
  1. `exo_memory/research/t180_hub_design_philosophy_2026-12-21.md`: his eight principles, what he turned down, and the guards. This is the taste the stills are judged by.
  2. This map's "01:36" section: one world in three viewers, Must 9-12, and how the T-180 drives on the ramps.
  3. `exo_memory/research/t180_car_how_it_works_2026-11-27.md` (Answer first, and "What it asks of a track").
  4. `exo_memory/research/world_scale_for_speed_2026-12-14.md`: the scale sheet, :212-243.
  5. `exo_memory/research/showroom_solarpunk_brutalism_2026-12-13.md`: the concepts and §4's light.
  6. `exo_memory/research/t180_garage_research_2026-12-10.md` §2-3: the Blender → glTF breakages, CC0 sources and the VRAM arithmetic.
  7. `exo_memory/briefs/t180_home_launcher.md`:588-639: his showroom words from 12-13 and 12-14, verbatim.
  - Harmonia reads 1 and 2 before judging Must 7's stills against the Cycles stills.

## Standing, every node
- Stage 1 touches no existing builder file: new files only, on your own branch in your own worktree under `C:/consonance-scratch/`, branched from b7b840924. Nothing merges into builder main in stage 1; Harmonia lands the records and keeps the branches for stage 2.
- Blender is `C:/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe` (5.3.1, map:143). Every Blender batch or Cycles render is a heavy run: background, BelowNormal, under `consonance/tools/heavy-run.js`, with an end condition. His game never pauses a run; take no frame-time figure.
- His AC folder is read-only, and no pane starts acs.exe in this lap. G: is read-only. Never close his t180-track-builder.exe.
- No quotes from him and no lap ids or room paths in builder code or its CHANGELOG. No car meshes by other authors in any file: the car is a stand-in box at sizes.js's 5.60 × 2.36 × 1.27 m.
- Every figure in your hand-back carries the command that printed it. A figure read from your own script's parameters is not a measurement: read it back from the exported file.
- You may refuse. If a row here is wrong for the geometry or the car, say so with `VERDICT: HOLD` and why; "do not build this" is an allowed answer.
- The hand-back carries, near the top: one `VERDICT: GREEN|HOLD|RED` line; a `READ FIRST opened:` line listing the item numbers above you opened (and any you did not, said plainly); and `BASE: <your own worktree> <sha>` when you committed anything.

## The node: the drivable test piece for AC
- Branch `a-l393-testpiece` from b7b840924 in `C:/consonance-scratch/a-l393-testpiece/`. Files you own (all new): `blender/testpiece/**`, `test/blender_testpiece_geometry.test.js`, `test/fixtures/blender_testpiece/**`. Push the branch.
- In Blender Python: one 12% ramp with its transitions (at most 6%), and a quarter of the helix at a 6.9 m lane with an inside radius of at least 5.5 m, on a flat pad, named for AC physics (Must 9), in Must 12's frame (metres, Y up, origin at ground level).
- The first read for the AC stage (map:35, not checked by anyone): is there a path from a Blender glb into `src/export/acready.js` and `writeKn5` (`src/export/kn5write.js`:104)? Read `src/export/gltf.js` and `blender.js` too. If there is, export the kn5 through it and build the AC track folder in your scratch. If there is not, say so with the lines that show it, stop at the glb, and name the smallest missing piece. Either answer is a result.
- Do not write into his AC folder and do not start acs.exe. The hand-back gives the folder's path and the one copy step for him. The librarian announces the drive to him before he runs it; he drives it with the installed car.
- The test needs no Blender (Must 8): it reads the committed fixture (the exported mesh, kept small) and fails on a centre-line grade over 12%, a transition over 6%, an inside radius under 5.5 m, a lane under 6.9 m, or a gap in a road surface. Show it red once on a mutated copy (a 13% ramp), then green.
- Report the crest and dip clearance at each seam for the 3.43 m wheelbase and the 2.0 × 0.5 × 3.0 m underbody box centred 0.2 m up, with the command.
- Falsifier (the map's): the piece scrapes or traps the installed T-180 on a transition when he drives it. Your clearance figure is the prediction that drive tests.
- MAP.md is not yours here: the code-map lines go in the hand-back's section for Harmonia. Map line: `exo_memory/map/A.md`. The tests gate is not on your sink; Harmonia runs your test at the landing.
- Hand-back: `exo_memory/handback/p-l393-testpiece-A_2026-12-21.md`. It also names Harmonia's landing packet, `exo_memory/loop/packet_l393_land_2026-12-21.md`.

BASE: C:/Users/zackn/Downloads/t180-track-builder b7b840924b9f7909c135e9616292243ca826befe (the graph's base; your own BASE line names your worktree at this sha)
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_blender_world_2026-12-21-L.md (Read, whole); git -C C:/Users/zackn/Downloads/t180-track-builder rev-parse origin/main HEAD (both b7b840924); git -C C:/Users/zackn/Downloads/t180-track-builder ls-tree -r --name-only b7b840924 (ringlayout.js, idleshots.js, outside/sizes.js, src/export/acready.js, kn5write.js, blender.js); git grep writeKn5 b7b840924 (src/export/kn5write.js:104); git grep toneMapping b7b840924 app/home/world/themes/og.js (:282 NoToneMapping, :293 acesFilmicToneMapping); chair_status (C = 0845a868)
NEXT: A hand_on exo_memory/handback/p-l393-testpiece-A_2026-12-21.md when a-l393-testpiece is pushed and the test has been shown red then green
