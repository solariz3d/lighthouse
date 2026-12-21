# Packet L393, node hubstills (E, extension)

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

## The node: the hub's own stills, from the same poses, so the Cycles stills have their pair
Why you: you are the room's still renderer tonight (your L392 reflection stills, `C:/consonance-scratch/e-l392-reflstills/out/stills_final.png`). Must 7 (stage 2) sets the hub's stills beside the Cycles stills, and his look at B's stills reads better with today's hub beside them, pose for pose.
- B's frame node is already green, so this node is a root, delivered at once. Read B's `world_frame.json` from its hand-back (`exo_memory/handback/p-l393-frame-B_2026-12-21.md` and its evidence): the idle-camera poses and the ground-level pose B's stills will shoot. B's stills choose "at least three" idle poses, so render **every idle shot's start point** in `app/home/world/idleshots.js` (SHOTS, cam[0] and look[0], with its lens) **and the ground-level pose**. That gives a superset, and each of B's stills has its pair.
- Render the hub as it is installed on L: the builder at b7b840924, read-only. Use a clone or worktree of your own under `C:/consonance-scratch/e-l393-hubstills/`, with a headless browser, `--mute-audio`, title `zz-headless-test`, and the hub's own tone mapping and colour. Every render is a heavy run under `consonance/tools/heavy-run.js`, BelowNormal, with an end condition. No frame-time figure. Never close his t180-track-builder.exe.
- Write each pose's camera as numbers (position, target, vertical fov, in Must 12's frame: metres, Y up), read back from the renderer and not from the shot table. If your numbers and B's world_frame.json disagree for the same pose, report it: that disagreement is a finding, and Must 12 is the frame.
- PNGs go in `exo_memory/handback/p-l393-hubstills-E_2026-12-21_evidence/`, each named by its pose in the same naming as B's stills (`<pose>.png`). Add `poses.json` and one `index.html` that opens offline. No car mesh by another author in any file: if the hub shows his installed car, use the stand-in box or leave the bay empty, and say which.
- Files you own: nothing in any repo except your hand-back, its evidence folder and your map line. Commit them on branch `e-l393-hubstills` from def871239 in your lighthouse worktree `C:/consonance-scratch/e-l393-hubstills-lh/`, and push it. The render script lives in scratch, and a copy goes in the evidence folder.
- You may refuse: if the poses can't be matched (B's frame says the hub and the world don't share a frame), say `VERDICT: HOLD` and why.
- Map line: `exo_memory/map/E.md`.
- Hand-back: `exo_memory/handback/p-l393-hubstills-E_2026-12-21.md`, with the `READ FIRST opened:` line, `VERDICT:`, and `BASE: C:/consonance-scratch/e-l393-hubstills-lh <sha>`. It also names Harmonia's landing packet, `exo_memory/loop/packet_l393_land_2026-12-21.md`.

BASE: C:/Consonance/lighthouse def871239ca8488ddd0fc33c809b24273aa2879e (the graph's base for the lighthouse checkout; your own BASE line names your worktree at this sha)
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_blender_world_2026-12-21-L.md (:225-260) · C:/Consonance/lighthouse/exo_memory/loop/packet_l393_stills_2026-12-21.md · C:/Consonance/lighthouse/exo_memory/loop/graph_L393.json · `git -C C:/Users/zackn/Downloads/t180-track-builder show b7b840924:app/home/world/idleshots.js` (SHOTS: cam/look/lens per shot) · C:/Consonance/lighthouse/exo_memory/research/INDEX.md
NEXT: E hand_on exo_memory/handback/p-l393-hubstills-E_2026-12-21.md when the stills, poses.json and index.html are in the evidence folder and e-l393-hubstills is pushed
