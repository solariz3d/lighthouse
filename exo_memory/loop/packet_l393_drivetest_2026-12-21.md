# Packet L393, node drivetest (A, root), his 02:4x word: drive surfaces from the builder's own geometry

LAP: L393 — the Blender world for the T-180 hub, STAGE 1 ONLY (LEDGER ID: L393, minted by lap-row). The map is `exo_memory/loop/map_blender_world_2026-12-21-L.md`. This node is its "Run first" in section "02:5x L" (:285-304).
TIER: prove it — seen at once: no; cheap to undo: yes (new files on a new branch; nothing merged in stage 1).
SPLIT (the graph, `exo_memory/loop/graph_L393.json`, extended): A drivetest (a root, delivered now), beside C seam. C blockout2 reads your hand-back before it lays any drive surface, and builds nothing on a non-GREEN. Harmonia lands (`exo_memory/loop/packet_l393_land_2026-12-21.md`).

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

## The node: your test piece, rebuilt by the builder's geometry (map :297)
- His, 02:4x L, verbatim (map :285): "take method from the track builder for building smooth surfaces to drive on".
- Why: the map read the builder's geometry. `src/geom/path.js:8-12` lays a clothoid in yaw and pitch, `profile.js:1-11` sweeps one cross-section along it, and `mesh.js:22-25` joins neighbouring pieces on a shared station row (or a seam mesh), so a crack can't be built. Your Blender piece was modelled by hand in bpy. This node checks the method on the same 36 rows your Blender piece passed.
- Branch `a-l393-drivetest`, from your `a-l393-testpiece` at 111c3a8 (a new branch, not the testpiece one), in a new worktree `C:/consonance-scratch/a-l393-drivetest/`. Files you own: `blender/drivetest/**`, `test/blender_drivetest_geometry.test.js` and `test/fixtures/blender_drivetest/**` (new). Your testpiece files stay as they are. Push the branch.
- Build the same piece as a builder document: the 12% ramp, then the quarter helix with a 6.9 m lane and a 5.5 m inside radius, with half-grade transitions. Run it through buildPath/buildMesh in node, with no Blender. Export it by the same path (`flattenForAc` → `writeKn5` → `writeTrackFiles`), plus whatever form your 36 rows read (they read a glb fixture today, test :20); say how you made that form.
- Run your own 36 rows on it, thresholds unchanged, as a new test file beside the old one. Put it beside your Blender piece row by row in the hand-back. Your Blender piece stays as the second instrument (map :297).
- Also report: buildMesh's fold margin (mesh.js:34) at the 5.5 m inside radius, the max grade along the centre line, and each transition's grade and length, read back from the export.
- Falsifiers (map :299-303): folds (margin ≤ 0) at 5.5 m with a 6.9 m lane, or a 12% grade that can't be laid within Must 10. Either one is `VERDICT: RED`, with the figures.
- Decks aren't yours to build. But if you see whether a parkade deck can be made as a profile, or must be one flat mesh welded at the ramp mouths (the map's lean, unweighed, :302), say so: C's blockout reads it.
- The verdict line is the bare form, alone on its line: `VERDICT: GREEN`, `VERDICT: HOLD` or `VERDICT: RED`. Reasons go on the next line.
- MAP.md is not yours here: put the code-map lines for the new files in the hand-back's section for Harmonia. Map line: `exo_memory/map/A.md`.
- Hand-back: `exo_memory/handback/p-l393-drivetest-A_2026-12-21.md`, with `BASE: C:/consonance-scratch/a-l393-drivetest <the graph's base sha>`. It also names Harmonia's landing packet.

BASE: C:/Users/zackn/Downloads/t180-track-builder b7b840924b9f7909c135e9616292243ca826befe (the graph's base; your own BASE line names your worktree at this sha)
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_blender_world_2026-12-21-L.md (:285-304) · C:/Consonance/lighthouse/exo_memory/loop/graph_L393.json · `git -C C:/consonance-scratch/a-l393-testpiece diff --stat b7b840924 111c3a8` · C:/consonance-scratch/a-l393-testpiece/test/blender_testpiece_geometry.test.js (:12-21, reads the glb fixture)
NEXT: A hand_on exo_memory/handback/p-l393-drivetest-A_2026-12-21.md when the 36 rows have run on the builder-made piece and a-l393-drivetest is pushed
