# Packet L393, node blockout2 (C, after seam), the fix pass for C's tools red

LAP: L393 — the Blender world for the T-180 hub, STAGE 1 ONLY (LEDGER ID: L393, minted by lap-row). The map is `exo_memory/loop/map_blender_world_2026-12-21-L.md`. This pass's section is "02:4x L, C's tools RED: the seam gate" (:273-283), and its section "02:2x L, his: carry L392's fixes" (:256-265) rides with it.
TIER: prove it — seen at once: no; cheap to undo: yes (new files on new branches; nothing merged in stage 1).
SPLIT (the graph, `exo_memory/loop/graph_L393.json`, extended): C's tools node went red (`exo_memory/handback/p-l393-tools-C_2026-12-21.md`), so the first blockout and stills nodes are never delivered. This fix pass adds C seam (a root), then C blockout2, then B stills2; his 02:4x word added A drivetest (a root), which this node joins by hand (below), then Harmonia (`exo_memory/loop/packet_l393_land_2026-12-21.md`). Stage 2 (materials, GLTFLoader, the hub build) is NOT in this lap.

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

## The node: the blockout, reshaped by his 02:4x word (map :285-304)
- His, 02:4x L, verbatim (map :285): "take method from the track builder for building smooth surfaces to drive on".
- **First, two hand-backs.** Your seam hand-back, `exo_memory/handback/p-l393-seam-C_2026-12-21.md`: its green is why this node is delivered. And A's drivetest, `exo_memory/handback/p-l393-drivetest-A_2026-12-21.md`, the method check the map runs first (:297). This node was registered before his word, so the graph can't join on drivetest, and you join it by hand: if it isn't in yet, wait for it with a watcher that ends when the file appears or after 90 min. If it isn't `VERDICT: GREEN`, hand on `VERDICT: HOLD`, quote its verdict, and build nothing.
- Then do the original blockout node (`exo_memory/loop/packet_l393_blockout_2026-12-21.md`, section "## The node"), with these changes:
  - **Every surface a wheel touches** is a builder document (the helix, the ramps, the deck drive lanes, the pit-road merge), built through src/geom path.js/profile.js/mesh.js (buildPath/buildMesh) in node, with no Blender, the way A's drivetest built it (:294). Must 10's figures hold as before, read back from the export.
  - **Decks:** the map's lean, unweighed (:302): one flat mesh per deck, welded to the builder rows at the ramp mouths. If you find a better way, say why.
  - **Blender builds what no wheel touches** (structure, columns, walls, slab undersides) around the drive mesh, which it imports read-only as its reference (:295). Plain grey, with no materials.
  - **Seam-a:** A's rule, the same unedited copy your seam node ran, on the combined exported glb: 0 gaps.
  - **Seam-b moves** to the join between the drive mesh and Blender's walls and edges, and the deck welds (:296): every declared pair ≤ 1 mm, by measure.py.
  - kit_check and asset-qa stay, for the Blender parts.
  - **Must 8:** one command rebuilds the drive mesh, the .blend and the combined glb from the committed scripts.
  - L392-b does not apply in stage 1. L392-c is B's test in stills2: keep every idleshots.js pose's line of sight to the stand-in box clear.
- Branch `c-l393-blockout` in `C:/consonance-scratch/c-l393-blockout/`, from b7b840924. Files you own: `blender/hub/**` only. The builder documents and node scripts for the drive mesh go there too, because the graph's allow can't be widened now. Push the branch.
- **Falsifiers** (:299-303): folds at the 5.5 m inside radius; a deck that can't be made or welded; any crack seam-a or seam-b finds. Report each; don't hide it in the layout.
- MAP.md is not yours here: put the code-map lines for `blender/hub/**` in the hand-back's section for Harmonia. Map line: `exo_memory/map/C.md`.
- Hand-back: `exo_memory/handback/p-l393-blockout2-C_2026-12-21.md`, with the bare `VERDICT:` line. It also names Harmonia's landing packet, `exo_memory/loop/packet_l393_land_2026-12-21.md`.

BASE: C:/Users/zackn/Downloads/t180-track-builder b7b840924b9f7909c135e9616292243ca826befe (the graph's base; your own BASE line names your worktree at this sha)
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_blender_world_2026-12-21-L.md (:285-304) · C:/Consonance/lighthouse/exo_memory/loop/graph_L393.json · `git -C C:/consonance-scratch/a-l393-testpiece diff --stat b7b840924 111c3a8` · C:/consonance-scratch/a-l393-testpiece/test/blender_testpiece_geometry.test.js (:12-21, reads the glb fixture) · C:/Consonance/lighthouse/exo_memory/loop/packet_l393_blockout2_2026-12-21.md (the 02:4x version, git history)
NEXT: C hand_on exo_memory/handback/p-l393-blockout2-C_2026-12-21.md when c-l393-blockout is pushed and drivetest's verdict, seam-a, seam-b and the measured figures are in the hand-back
