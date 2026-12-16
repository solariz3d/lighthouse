# Map: the kept screen loses the last reply at a fresh-line restart (D, 2026-12-16 10:5x)

HIS, 10:57: "the last output always gets consumed when the new context happens"; 10:58: "its not in the history i meant like i cant read it in the greyed out past above in the chat".
So: the dimmed block above the divider (`keptScreen`) is missing the newest reply after a seat goes fresh.

TIER: check it — seen at once: yes; cheap to undo: yes. Red test first: it is a bug he reported.

## Paths
1. `consonance/src-tauri/src/main.rs:12452-12475` `fixed_seat_respawn_fresh`: marks `reopening()` in the backend only, kills, sleeps 500 ms, spawns, and only THEN emits `pane-reopened`. The UI is never told `reopening`.
2. `consonance/src-tauri/src/main.rs:12561-12580` `harmonia_respawn_fresh`: the same sequence (kill :12568, spawn :12574, emit :12580). Same gap.
3. `consonance/src-tauri/src/main.rs:13851`: the only place the UI gets `pane-exit {action:'reopening'}` (the pane_exit ReopenOnce path).
4. `consonance/ui/term.js:1209-1216` `onPaneExit`: `reopening` is what calls `holdOutput(p)`. Without it, the new process's first bytes are written straight onto the old screen.
5. `consonance/ui/term.js:1131-1172` `resetForReopen` / `keptScreen`: the kept block is read from the buffer at `pane-reopened`, which by then already holds the new process's startup output.
6. `consonance/ui/pane-reopen.test.js:92-102, 218-262`: the existing tests cover ↻ and the automatic reopen, both of which hold. Neither covers a reopen with no `reopening` before it.

## Live evidence
- Board, 10:5x: "the librarian went fresh at the fresh line (155k): started fresh; its thread is in the attic". So this seat's last restart came through path 1.

## Cause, inferred (not yet run)
The new session's startup clears the viewport (ConPTY's or Claude Code's first paint). The last screenful is where the newest reply sits, so it is erased before `keptScreen` reads the buffer. The scrollback above it survives, which is why only "the last output" goes.
Falsifier: with a real xterm (headless Edge, as in pane-hidden.test.js), write old lines that fill past one screen, then a startup `\x1b[H\x1b[2J` with no `reopening`, then `pane-reopened {resume:false}`. If the last lines are still in the kept block, this is not the cause. The next suspect would then be the killed child's final frame never leaving ConPTY.

## Fix shape (the chair's split)
Both respawns emit `pane-exit {pane: sid, action: "reopening"}` before the kill (the same payload :13851 sends). The UI then holds output and reads the old screen intact at `pane-reopened`. Rust: the Rust lap 5b or the next Rust build. Pin it with a Rust wiring test (emit before `kill()` in both functions) plus the JS red above.

## Prior attempts
D143 (term.js:1119) and L384/L390 built the hold for ↻ and the pane-exit reopen; the fresh-line respawn (L370 piece 8) came later and never joined it.

## Absent
- On D I have no recorded pty bytes of a seat's first paint. L's stream (`C:\consonance-scratch\a-l384-band\stream2.jsonl`) is on L only.
- The fix reaches his screen only at a new exe, so at D731's restart under his "no restart till all is done".
