# Packet L393, node blockout (C, after tools and B frame)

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

## The node: the grey blockout of the four-level hub, true size, as Blender Python
- Branch `c-l393-blockout` from b7b840924 in your worktree `C:/consonance-scratch/c-l393-blockout/` (a new branch, not a tools branch). Files you own: `blender/hub/**` only (new). Push the branch.
- Read B's `exo_memory/handback/p-l393-frame-B_2026-12-21_evidence/world_frame.json` for the frame and the ring.
- Build, plain grey, to true size:
  - four levels: P1 parkade (bottom), P2 parkade, L3 the Showroom, the roof parkade;
  - the centre helix joining them all, up and down, to Must 10: 6.9 m lane, inside radius at least 5.5 m, at most 12% at the centre line, transitions at half grade (at most 6%);
  - the Showroom keeps the ring of turntables from ringlayout (SPACING 14 m, radius grows with N; build it at the N on L and say how the kit grows); each platform has a route that drives off it, down to the pit road; no spawn points on the turntables;
  - the pit-road merge at ground level;
  - Must 9 from the start: drivable decks and ramps as road surfaces named the way `src/export/blender.js` and `acready.js` name them, walls as walls, visual-only meshes apart, and every deck, ramp and seam one unbroken road surface;
  - Must 12: the frame from world_frame.json, and one lopsided marker at a stated spot (the marker test itself is stage 2).
- Floor-to-floor height is not set (map:49, :82, his call after the jack measurement). Use one named placeholder and label it so.
- Measure from the exported glb, by a script, not from the parameters: the helix grade along its centre line (max), each transition's grade and length, the inside radius, the lane width, and the crest and dip clearance at each ramp-to-floor seam for a 3.43 m wheelbase with the 2.0 × 0.5 × 3.0 m underbody box centred 0.2 m up (map:72-75). Then run the kit check and asset-qa on the blockout. Every figure with its command.
- Must 8: one command rebuilds the .blend and the glb from the committed script. The .blend and .glb are not committed: they stay in scratch, with their paths and sha256 in the hand-back.
- Falsifier: a seam the car's box cannot cross without touching, or a gap in a road surface. Report it, don't hide it in the layout.
- MAP.md is not yours here: put the code-map lines for `blender/hub/**` in the hand-back's section for Harmonia. Map line: `exo_memory/map/C.md`.
- Hand-back: `exo_memory/handback/p-l393-blockout-C_2026-12-21.md`. It also names Harmonia's landing packet, `exo_memory/loop/packet_l393_land_2026-12-21.md`.

BASE: C:/Users/zackn/Downloads/t180-track-builder b7b840924b9f7909c135e9616292243ca826befe (the graph's base; your own BASE line names your worktree at this sha)
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_blender_world_2026-12-21-L.md (Read, whole); git -C C:/Users/zackn/Downloads/t180-track-builder rev-parse origin/main HEAD (both b7b840924); git -C C:/Users/zackn/Downloads/t180-track-builder ls-tree -r --name-only b7b840924 (ringlayout.js, idleshots.js, outside/sizes.js, src/export/acready.js, kn5write.js, blender.js); git grep writeKn5 b7b840924 (src/export/kn5write.js:104); git grep toneMapping b7b840924 app/home/world/themes/og.js (:282 NoToneMapping, :293 acesFilmicToneMapping); chair_status (C = 0845a868)
NEXT: C hand_on exo_memory/handback/p-l393-blockout-C_2026-12-21.md when c-l393-blockout is pushed and the measured figures are in the hand-back
