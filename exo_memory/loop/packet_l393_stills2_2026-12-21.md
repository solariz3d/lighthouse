# Packet L393, node stills2 (B, after blockout2), the fix pass for C's tools red

LAP: L393 — the Blender world for the T-180 hub, STAGE 1 ONLY (LEDGER ID: L393, minted by lap-row). The map is `exo_memory/loop/map_blender_world_2026-12-21-L.md`. This pass's section is "02:4x L, C's tools RED: the seam gate" (:273-283), and its section "02:2x L, his: carry L392's fixes" (:256-265) rides with it.
TIER: prove it — seen at once: no; cheap to undo: yes (new files on new branches; nothing merged in stage 1).
SPLIT (the graph, `exo_memory/loop/graph_L393.json`, extended): C's tools node went red (`exo_memory/handback/p-l393-tools-C_2026-12-21.md`), so the first blockout and stills nodes are never delivered. This fix pass adds C seam (a root, delivered now), then C blockout2, then B stills2, then Harmonia (`exo_memory/loop/packet_l393_land_2026-12-21.md`). Stage 2 (materials, GLTFLoader, the hub build) is NOT in this lap.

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

## The node: Cycles stills of the blockout, the original node with L392-c
- Do all of `exo_memory/loop/packet_l393_stills_2026-12-21.md`'s section "## The node", with the changes below. Branch `b-l393-stills` in `C:/consonance-scratch/b-l393-stills/`, from b7b840924. Files you own: `blender/stills/**` only. Push the branch.
- Rebuild C's blockout from its pushed branch `c-l393-blockout` by its one command, as before.
- Changed, L392-c (map :265, :282): render every idleshots.js start pose (all 12, not "at least three") and the ground pose, each with the 5.60 × 2.36 × 1.27 m stand-in box in frame. Use 2400 × 1350 (16:9), the size of E's hub stills, and name each still so it pairs with E's: `C:/consonance-scratch/e-l393-hubstills-lh/exo_memory/handback/p-l393-hubstills-E_2026-12-21.md` and its _evidence folder (E GREEN, 12 poses within 76 µm of your world_frame.json). If the blockout hides the box from a pose, that is L392-c failing. Name the pose, and don't move the camera.
- The index.html shows each pose's pair side by side, E's hub still beside your blockout still.
- Ground pose (map :282): E found your world_frame.json's ground pose 15.4 m off in height. Read E's finding, say which height is right with the command that shows it, and render that one. Your frame node is green and stays as it is; the correction goes in this hand-back.
- PNGs go in `exo_memory/handback/p-l393-stills2-B_2026-12-21_evidence/`. Map line: `exo_memory/map/B.md`. MAP.md lines for `blender/stills/**` go in the hand-back's section for Harmonia.
- Hand-back: `exo_memory/handback/p-l393-stills2-B_2026-12-21.md`, with the bare `VERDICT:` line. It also names Harmonia's landing packet, `exo_memory/loop/packet_l393_land_2026-12-21.md`.

BASE: C:/Users/zackn/Downloads/t180-track-builder b7b840924b9f7909c135e9616292243ca826befe (the graph's base; your own BASE line names your worktree at this sha)
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_blender_world_2026-12-21-L.md (:215-230, :268-290) · C:/Consonance/lighthouse/exo_memory/loop/packet_l393_blockout_2026-12-21.md · C:/Consonance/lighthouse/exo_memory/loop/packet_l393_stills_2026-12-21.md · `git -C C:/consonance-scratch/a-l393-testpiece branch -r --contains 111c3a8` (origin/a-l393-testpiece) · C:/consonance-scratch/e-l393-hubstills-lh/exo_memory/handback/p-l393-hubstills-E_2026-12-21.md
NEXT: B hand_on exo_memory/handback/p-l393-stills2-B_2026-12-21.md when every pose's still and index.html are in the evidence folder and b-l393-stills is pushed
