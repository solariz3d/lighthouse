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

## Prior attempts (this is being worked out again: read these first)
- D143 (term.js:1119) and L384/L390 built the hold for ↻ and the pane-exit reopen. The fresh-line respawn (L370 piece 8) came later and never joined it.
- Filed already: `loop/handoff_lighthouse_2026-12-16-L.md:26` ("the fresh line cuts off a reply he has not read", three times on L) → `loop/map_all_lighthouse_2026-12-16-D.md:23` item 1 → D727 node fresh (O), `loop/packet_d727_rust_lap_2026-12-16.md:24-30`.
- O's branch d727-fresh-O (9be208cb5, in d727-land-R): the line now waits 10 min after an unread reply and an empty composer, and writes one dim "went fresh" line onto the OLD screen before the spawn. It does NOT send `reopening`, so nothing is held. O's hand-back (`handback/p-d727-fresh-O_2026-12-16.md:25`, `:29`) says its kept-screen check ran on a stub terminal with no new-child bytes before `pane-reopened`, and the real xterm/conpty path is "untested here". His 10:58 report is that path failing live (on the running exe, before D727).
- So after D727 the line fires less often, but when it does fire, the last screen (the reply plus O's notice) is still at risk. This map is the missing half of D727 item 1, not a new item.

## Absent
- On D I have no recorded pty bytes of a seat's first paint. L's stream (`C:\consonance-scratch\a-l384-band\stream2.jsonl`) is on L only.
- The fix reaches his screen only at a new exe, so at D731's restart under his "no restart till all is done".

## Superseded, 11:5x (librarian)
CORRECTION, mine: this map was work already done. `61a9fd414` (C, D727 scroll node, 09:36, "a seat that went fresh keeps its last reply on screen") had already found the cause from raw pty captures: every new process's first chunk is `ESC[?9001h` and then `ESC[2J`. It fixed it in term.js alone: a pane-height of blank lines under the divider, plus a hold on a new process's first chunk until pane-reopened (3 s fallback). It was not in my wake HEAD e86af9ada. I checked O's D727 branch and not C's. It landed with D727 (1d2a208ce). His 10:57 report came from the running exe f808edd61, which does not contain it. D727b landed C's two real-xterm cases (told / not told) only; O refused the emit (handback/p-d727b-land-R §5).
