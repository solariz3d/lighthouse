# Packet D727b: the kept screen holds the last reply across a fresh-line restart (chair, 2026-12-16 11:4x D)

LAP: D727b (the LAP.md row). LEDGER ID: D728 (lap-row minted it; map_all's "Lap 3 — D728" keeps its LAP.md name and takes a later ledger id). Graph: exo_memory/loop/graph_D728.json (register_graph takes only a ledger id).
Shape: emit (O) and red (C) build side by side, no edge between them; both are sinks; Harmonia (R) lands when both are green. Built to a scratch target, swapped in D731.

TIER: check it — seen at once: yes; cheap to undo: yes. He reported it, so: a red test first, then the fix, then the same test green.

HIS WORDS (via the librarian's ring and map :3-4):
- 10:57 D: "the last output always gets consumed when the new context happens"
- 10:58 D: "its not in the history i meant like i cant read it in the greyed out past above in the chat"

THE OBJECT: exo_memory/loop/map_kept_screen_fresh_line_2026-12-16-D.md (commit 87ba0c217). Read all of it yourself. It is the missing half of D727 item 1: O's D727 node made the line wait and wrote the notice, but sends no `reopening`, so term.js holds nothing.

STANDING FOR BOTH NODES
- BASE: your own worktree under C:\consonance-scratch\<you>-d727b\, made from origin/main 1d2a208ce345cc6a0441ab89ae9637510345aa31. The hand-back's line is `BASE: <your worktree> 1d2a208ce345cc6a0441ab89ae9637510345aa31`.
- Branch d727b-<node>-<you>. Commit by named paths, only inside your node's allow (graph_D728.json), plus your hand-back, its _evidence and exo_memory/map/<you>.md.
- No restart, no swap of the running exe. Never write under consonance/src-tauri/target/. Any cargo run uses CARGO_TARGET_DIR under C:\consonance-scratch\<you>-d727b\ and goes through `node consonance/tools/heavy-run.js --run --priority belownormal`, in the background, waiting on its notification.
- src/MAP.md: add only your own rows; Harmonia merges.
- You may refuse any part; write which part and why. Hand back with hand_on.

## Node emit (O)
- Sites (origin 1d2a208ce): main.rs:12516 `fixed_seat_respawn_fresh`, :12635 `harmonia_respawn_fresh`; the one existing UI `reopening` at :13923 (pane_exit ReopenOnce). Your own D727 fresh-line code sits in the first; its tests near :33444-33670.
- The fix (map "Fix shape"): both respawns emit `pane-exit {pane: sid, action: "reopening"}`, the same payload the ReopenOnce path sends, BEFORE the kill.
- Test: a Rust wiring test pinning the emit before `kill()` in both functions. Name the cargo filter you ran and its `test result:` line.
- FALSIFIER: if the ReopenOnce payload differs in shape from what `onPaneExit` (term.js:1209-1216) reads, say so; don't invent a second shape.
- Allow: consonance/src-tauri/src/main.rs (the two respawns and your tests only), consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d727b-emit-O_2026-12-16.md. Map line: O, D727b emit, both respawns send reopening before the kill.

## Node red (C)
- Add the map's falsifier as cases in your own consonance/ui/pane-hidden.test.js (D727), which already opens the real vendored xterm: fill past one screen with old lines, then a startup `\x1b[H\x1b[2J` with no `reopening`, then `pane-reopened {resume:false}`; record whether the last lines are lost from the kept block (the red). Then the same with `pane-exit reopening` first, as O's fix sends: the last lines are in the kept block (green). Run that file and pane-reopen.test.js; write both counts.
- If the no-`reopening` run keeps the last lines, the map's cause is wrong: stop and hand back with what you saw (the map's next suspect: the killed child's last frame never leaving ConPTY).
- term.js is NOT in your allow: the fix shape is Rust only. If you find term.js must change, stop and say so.
- Allow: consonance/ui/pane-hidden.test.js, consonance/ui/pane-reopen.test.js, consonance/src-tauri/src/MAP.md.
- HAND-BACK: exo_memory/handback/p-d727b-red-C_2026-12-16.md. Map line: C, D727b red, the kept block keeps the last screen when reopening comes first.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
