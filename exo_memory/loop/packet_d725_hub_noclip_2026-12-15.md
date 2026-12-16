# Packet D725: F7 free camera (noclip) in the hub (graph_D725.json)

LAP: D725 — F7 free camera (noclip) in the hub: one node, noclip (A) → Harmonia
TIER: check it — seen at once: yes (he flies it); cheap to undo: yes (camera behaviour and key handling; no stored data, no export).
Ledger D725. Machine D. Written by the chair, 2026-12-15 23:0x local.

## His words, verbatim
- 23:01 D (`exo_memory/librarian/2026-12-15.md`, the 23:0x line): "i think it looks good for a basic foundation, but tbh its hard to see from inside the showroom, i wonder if we could make a dev tool, f7 does like camera noclip"

The librarian's brief is the spec: `exo_memory/loop/brief_hub_noclip_2026-12-15-D.md` (939e372cb). Read it whole (it is short). It names the controls, the must-not-breaks, the three tests and what is out of scope. This packet only assigns.

## This is the graph
The app delivers you (`[graph:D725 →noclip]`): no chat packet. Hand back ONLY by `hand_on` with your hand-back path. Never call_chair or call_librarian. A red gate rings the chair on its own.

### Node noclip: pane A. TIER: check it
- Branch `a-d725-noclip` from t180 main `4c023bd7ff93a11995753271f057aed847840a8c`, in your own worktree under `C:/consonance-scratch/a-d725-noclip/`. Not in `C:/Users/nname/Downloads/t180-fresh` itself.
- Reuse `app/camera/cameras.js`'s free mode for the maths (export what you need; do not fork a second free camera). Follow `app/preview/preview.js:291-315,366-401` for pointer lock, held keys and the lost-key-up guard, but do not edit preview.js.
- Files you own: `app/home/world/world.js`, `app/home/world/noclip.js` (new, if you split it out), `app/camera/cameras.js` (exports only), `app/test/world-noclip.test.js` (new), `CHANGELOG.md`, `MAP.md`. If the work needs another file, refuse in the hand-back and name it; do not widen the scope yourself.
- Tests: the brief's three (exact pose back with the orbit at rest and mid-orbit; arrows and WASD do not change the car while flying; a lost key-up does not leave it drifting) in `app/test/world-noclip.test.js`, plus the files the graph names, green at your HEAD. No full suite.
- Check by hand that F7 does nothing else in WebView2 (caret browsing). Say what you saw and how.
- Commit, push `a-d725-noclip`, and name the pushed sha. The worktree must be clean at hand-on.
- Hand-back: `exo_memory/handback/p-d725-noclip-A_2026-12-15.md`. Gates on your hand-on (a sink's land gates): lap, digest, private, map, scope, tests.
- BASE line, the builder's only: `BASE: <your worktree> 4c023bd7ff93a11995753271f057aed847840a8c`.

## After the sink
The app rings Harmonia (R). Harmonia lands `a-d725-noclip` on t180 main by COMMITTEE.md's landing rule, runs the credential scan, and pushes. The install to his app follows the librarian's all-clear, once no hub runs, with the sha256 read back. Then he flies it.

## For every node
- Permission to refuse: if the node is wrong, unsafe, or its files collide with another writer, refuse in the hand-back with the reason. That is a red hand-on, and it is fine.
- Out of scope: a HUD, saved positions, flying in the builder's preview, any change to the desert.
- Map line: one in `exo_memory/map/A.md`, and the code-map line in t180's `MAP.md` for each source file you change.
- No lap ids, room paths or quotes from him in t180 code or its CHANGELOG. It is his dev tool: not in menus or docs.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

BASE: C:/Users/nname/Downloads/t180-fresh 4c023bd7ff93a11995753271f057aed847840a8c
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/brief_hub_noclip_2026-12-15-D.md; C:/Users/nname/Desktop/lighthouse/exo_memory/librarian/2026-12-15.md (23:0x line); git -C C:/Users/nname/Downloads/t180-fresh rev-parse HEAD → 4c023bd; ls C:/Users/nname/Downloads/t180-fresh/app/test (camera.test.js, world-orbit, world-idlecam, world-turn present); heavy-run.js --status (no hold)
NEXT: A hand_on exo_memory/handback/p-d725-noclip-A_2026-12-15.md when the tests are green and a-d725-noclip is pushed
