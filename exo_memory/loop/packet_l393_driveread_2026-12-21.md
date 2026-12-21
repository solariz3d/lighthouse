# Packet L393, node driveread (O, extension)

LAP: L393 — the Blender world for the T-180 hub, STAGE 1 ONLY (LEDGER ID: L393, minted by lap-row). The map is `exo_memory/loop/map_blender_world_2026-12-21-L.md`: read all of it, and its section "01:4x … The packet for the chair" is this lap's packet.
PARALLEL: "you can begin now, unless you feel like you are missing something crucial before startingn" (2026-12-21, exo_memory/librarian/2026-12-21.laptop.md)
TIER: prove it — seen at once: no; cheap to undo: yes (new files on new branches; nothing merged in stage 1).
SPLIT (the graph, `exo_memory/loop/graph_L393.json`, extended 02:2x L at his 02:17 "dont forget about O and E right?"): roots B frame, C tools, A testpiece, P readfirst. C blockout is delivered when C tools and B frame are green. B stills is delivered when C blockout and B frame are green. NEW: E hubstills is a root (B frame was already green at the extension); O driveread is delivered when A testpiece is green. Harmonia lands (`exo_memory/loop/packet_l393_land_2026-12-21.md`). Stage 2 (materials, GLTFLoader, the hub build) is NOT in this lap.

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
  - And `exo_memory/research/INDEX.md` (8c15d7b55): every research file by its title. His, 02:05 L: "just make sure moving forward, all research done gets shared at every seat". Scan it and open anything else that touches your node; name it on the opened line.
  - Harmonia reads 1 and 2 before judging Must 7's stills against the Cycles stills.

## Standing, every node
- Stage 1 touches no existing builder file: new files only, on your own branch in your own worktree under `C:/consonance-scratch/`, branched from b7b840924. Nothing merges into builder main in stage 1; Harmonia lands the records and keeps the branches for stage 2.
- Blender is `C:/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe` (5.3.1, map:143). Every Blender batch or Cycles render is a heavy run: background, BelowNormal, under `consonance/tools/heavy-run.js`, with an end condition. His game never pauses a run; take no frame-time figure.
- His AC folder is read-only, and no pane starts acs.exe in this lap. G: is read-only. Never close his t180-track-builder.exe.
- No quotes from him and no lap ids or room paths in builder code or its CHANGELOG. No car meshes by other authors in any file: the car is a stand-in box at sizes.js's 5.60 × 2.36 × 1.27 m.
- Every figure in your hand-back carries the command that printed it. A figure read from your own script's parameters is not a measurement: read it back from the exported file.
- You may refuse. If a row here is wrong for the geometry or the car, say so with `VERDICT: HOLD` and why; "do not build this" is an allowed answer.
- The hand-back carries, near the top: one `VERDICT: GREEN|HOLD|RED` line; a `READ FIRST opened:` line listing the item numbers above you opened (and any you did not, said plainly); and `BASE: <your own worktree> <sha>` when you committed anything.

## The node: the adversarial read of A's test piece, before he drives it
Why you: idle panes get the adversarial read, and this is the one stage 1 piece that meets his hands. The map's falsifier: "the piece scrapes or traps the installed T-180 on a transition when he drives it". A's clearance figure is that prediction. You check it from a different vantage, before the librarian announces the drive.
- Delivered when A's testpiece node is green. Read A's hand-back `exo_memory/handback/p-l393-testpiece-A_2026-12-21.md` and fetch its pushed branch `a-l393-testpiece` into a clone of your own under `C:/consonance-scratch/o-l393-driveread/`, read-only.
- Measure from the **exported** artifact (the committed fixture, the glb, and the kn5 if A built one), never from A's script parameters or A's `blender/testpiece/clearance.js`. Write your own reader, then:
  1. the centre-line grade along the ramp and the helix quarter (at most 12%), each transition's grade change (at most 6%), the inside radius (at least 5.5 m), and the lane width (at least 6.9 m);
  2. the crest and dip clearance at every seam for the 3.43 m wheelbase and the 2.0 × 0.5 × 3.0 m underbody box centred 0.2 m up (A's packet's numbers). Put each figure beside A's. A difference over 1 cm or 0.1% is a finding;
  3. gaps or overlaps in the road surface, and normals that face down;
  4. A's export-path answer (glb → `src/export/acready.js` → `writeKn5`, `src/export/kn5write.js`:104): check the lines A cites, and say whether you agree;
  5. A's test, `test/blender_testpiece_geometry.test.js`: run it on one mutation A did not use (a 5.4 m inside radius, or a 7% transition). It must go red.
- Read `exo_memory/research/t180_car_how_it_works_2026-11-27.md` "What it asks of a track" (READ FIRST 3) before you judge, and say what in it the piece meets or misses.
- Do not write into his AC folder, and do not start acs.exe. His game never pauses a run.
- You may refuse: `VERDICT: HOLD` or `RED` with the figure that fails, if the piece should not go to him as it is. Hand back `GREEN` only if every figure is measured from the export and agrees.
- Files you own: nothing in any repo except your hand-back, its evidence folder (your reader script and its output) and your map line. Commit them on branch `o-l393-driveread` from def871239 in your lighthouse worktree `C:/consonance-scratch/o-l393-driveread-lh/`, and push it.
- Map line: `exo_memory/map/O.md`.
- Hand-back: `exo_memory/handback/p-l393-driveread-O_2026-12-21.md`, with the `READ FIRST opened:` line, `VERDICT:`, and `BASE: C:/consonance-scratch/o-l393-driveread-lh <sha>`. It also names Harmonia's landing packet, `exo_memory/loop/packet_l393_land_2026-12-21.md`.

BASE: C:/Consonance/lighthouse def871239ca8488ddd0fc33c809b24273aa2879e (the graph's base for the lighthouse checkout; your own BASE line names your worktree at this sha)
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_blender_world_2026-12-21-L.md (:225-260) · C:/Consonance/lighthouse/exo_memory/loop/packet_l393_testpiece_2026-12-21.md · C:/Consonance/lighthouse/exo_memory/loop/graph_L393.json · C:/Consonance/lighthouse/exo_memory/research/INDEX.md
NEXT: O hand_on exo_memory/handback/p-l393-driveread-O_2026-12-21.md when your measures are in the evidence folder and o-l393-driveread is pushed
