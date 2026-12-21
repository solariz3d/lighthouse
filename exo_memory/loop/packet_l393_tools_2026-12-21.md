# Packet L393, node tools (C, root)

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

## The node: the skill pack, pinned and read, and a tool proof with a planted gap
A read: you commit nothing to a repository, so no BASE line. Your scripts go in the hand-back's evidence folder.
- Run first: `blender.exe -b --factory-startup --version` (expect 5.3.1).
- Clone https://github.com/EL4CTEO/blender-skills into `C:/consonance-scratch/c-l393-skills/` and check out 164b01d; print `git rev-parse HEAD`. Not the librarian's clone.
- Read in full before installing: blender-core, environment-kits, pbr-materials, texture-baking, export-pipelines, asset-qa. Grep the pack's .py for urllib, requests, socket, http and subprocess, and say what each hit does. Anything that reaches the network or runs outside Blender is a refusal: HOLD and name it.
- Install those six only, by copy, into `C:/Consonance/instances/sibling-0845a868/.claude/skills/` (your project). Not machine-wide, not any other seat. If they don't load live, read each SKILL.md by path; do not restart your seat.
- Then the pack's own `run_in_blender.py` with `env_report`: the units must be metres.
- The proof: build one wall-and-floor pair. Run the kit check (environment-kits' snap-grid check) and asset-qa on it three times: clean, with a planted gap of 5 mm, and with one of 50 mm. The clean pair must pass and both gaps must be caught. Print each command and its output.
- Falsifier (the map's): the kit check misses a planted gap. Then `VERDICT: RED`, and the blockout is not delivered.
- Files you own: the hand-back and its evidence folder, and the six skill folders in your project. Map line: `exo_memory/map/C.md`.
- Hand-back: `exo_memory/handback/p-l393-tools-C_2026-12-21.md`. It also names Harmonia's landing packet, `exo_memory/loop/packet_l393_land_2026-12-21.md`.

BASE: none for your hand-back (a read); the graph's builder base is C:/Users/zackn/Downloads/t180-track-builder b7b840924b9f7909c135e9616292243ca826befe
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_blender_world_2026-12-21-L.md (Read, whole); git -C C:/Users/zackn/Downloads/t180-track-builder rev-parse origin/main HEAD (both b7b840924); git -C C:/Users/zackn/Downloads/t180-track-builder ls-tree -r --name-only b7b840924 (ringlayout.js, idleshots.js, outside/sizes.js, src/export/acready.js, kn5write.js, blender.js); git grep writeKn5 b7b840924 (src/export/kn5write.js:104); git grep toneMapping b7b840924 app/home/world/themes/og.js (:282 NoToneMapping, :293 acesFilmicToneMapping); chair_status (C = 0845a868)
NEXT: C hand_on exo_memory/handback/p-l393-tools-C_2026-12-21.md when the three proof runs are printed and the pack is installed at 164b01d
