MAP LINE: C, keptscreen-2 (L385 graph, round 2): a resume keeps no block (pane output held from the ask to the backend's answer, reset at the answer); the band is closed by moving the view, never the buffer, over a blank floor of scrollback. Branch c-l384-keptscreen2 b234b5065, local, not pushed. pane-reopen 28/0; term.js readers 62/59/3, the 3 standing.

# L384 round 2 (ledger L385) keptscreen-2, pane C: no double on a resume; the input stays at the pane's bottom

Packet: exo_memory/loop/packet_pane_band_resume_2026-12-16.md, node keptscreen-2. Graph: exo_memory/loop/graph_L385.json (allow: term.js, pane-reopen.test.js, MAP.md). Tier: check it. **GREEN.**

## What is on the branch
- **Branch** `c-l384-keptscreen2` at **`b234b5065`**: one commit on base c3ddc4a21 (the graph's base), in worktree `C:/consonance-scratch/c-l384b/wt`.
  - checked: `git status --short | wc -l` in the worktree → 0.
  - checked: `git diff --stat` before the commit → `consonance/ui/term.js` and `consonance/ui/pane-reopen.test.js` only, 342 insertions and 49 deletions. Both are on the allow list.
  - **Not pushed.** My core says no push unless the packet names me the lander. The branch is in the shared repo, so Harmonia can merge it locally. (Round 1 C and round 2 P did push their branches; if Harmonia needs origin, that is one `git push origin c-l384-keptscreen2`.)
- **MAP.md:** no row changed. term.js has no row of its own (round 1 checked this: it is named only inside rows :25 and :64).
- **Merges with P's 36e79ec13:** P changed only Rust and MAP.md, so the two branches touch no file in common. term.js reads `{ pane, resume }` and pty_reopen's bool. A bare id still works and is read as a fresh start, so neither branch breaks without the other.

## Item 1: resume or fresh
- `onPaneReopened(payload)` takes `{ pane, resume }` or a bare id. `resetForReopen(p, resume)`: a resume keeps no block and draws no divider; a fresh start keeps round 1's one segment above one divider.
- **The kept-block write moved from 'reopening' to 'reopened', and the reset went with it.** The new pty's reader starts inside `spawn_claude_pane`, before `pane-reopened` is emitted (checked on P's branch: main.rs:13562 spawn, :13574 emit). So the new session can write before the UI knows resume vs fresh. The pane's output is therefore **held** from the ask ('reopening', or the ↻ click) until the answer, the reset happens at the answer, and only then are the held bytes written. D143's rule (the new process never draws over the old screen) holds exactly.
- ↻: `reopenPane` holds output, awaits `pty_reopen`'s bool, then resets and releases. A failed ↻ or a failed automatic reopen now **resets nothing**, so the old screen stays as it was. That is a change from round 1, where the reset happened before the try.
- `p.awaitingSession` is removed. A reset now happens only when a new session has landed, so the guard it provided (one divider per reopen, none stacked on a failed retry) holds without it. Round 1's four rows for that guard are unchanged and green.
- The automatic reopen's note is written at 'reopened', with the backend's word: "…reopened once, resuming the same session" or "…reopened once, as a new session: there was none to resume". Nothing is said at 'reopening'.

## Item 2: the band (A's method (a), plus one case A's method could not hold)
Built per A's "What C builds" (handback/p-l384-bandscout-A_2026-12-16.md:15-26), in term.js:
- Every pty byte goes through `paneOutput` → `term.write(data, () => settleBand(p))`. `settleBand` moves the **view**, never the buffer, so that the last content row (the cursor's row counts as content) sits on the pane's last row.
  - A band that grows (the content shrank) is applied after `BAND_SETTLE_MS` = 150 ms with no output.
  - A band that shrinks (the content grew) is applied at once, so nothing is hidden under the pane's edge.
- **His hand.** `p.byHand` is set by a wheel-up. It is re-read after a wheel-down, a scrollbar drag or Shift+PageUp/PageDown: left up means it is his; back at the bottom clears it. While it is set, nothing moves the view.
  - A key (`term.onKey`) or a paste clears it and returns the view to the input. I used `onKey` rather than `onData` because ConPTY turns on focus reporting (`ESC[?1004h` is the stream's first chunk), so a focus would come through onData too.
  - `scrollOnUserInput: false`, so a key no longer snaps the view to the buffer bottom, which would show the band again.
  - The wheel and keydown listeners are in the capture phase. checked (vendored xterm.js): a page scroll returns `cancel(e, true)`, which calls stopPropagation.
- **A view he did not move** (the 02:59 Main case) comes back on focus, on a click into the pane (not on the scrollbar), or at the next output. Each of those is skipped while `byHand` is set.
- **The case A's method could not hold, now held:** a session shorter than the pane. In A's turn end 1 there were 25 blank rows with `baseY` 0, and xterm cannot scroll above row 0. Every new session (pane open, and every reset) is now written over `BAND_FLOOR`, 240 blank rows of scrollback, so the view has room to move. keptScreen already drops blank lines, so the floor never enters a kept block. The cost: at the very top of a pane's history there are up to 240 blank rows.
- `p.band = 0` on a resize that changes the size, and at a reset.

## Figures
- **pane-reopen**, after the last edit: `node consonance/ui/pane-reopen.test.js` → `28 passed, 0 failed`.
  - 13 new rows: resume and fresh, on both the automatic path and ↻; "resuming" said only once decided; a failed reopen leaves the screen and lets held output through; `bandRows` (A's three cases, plus a blank cursor row and a full screen); shrink settles; grow hides nothing; no yank while scrolled up, and a key returns the view; a displaced view comes back; scrolling down by hand returns to the input; the 150 ms wait; the floor.
  - **3 rows amended because their rule changed** (each says so in a comment): "↻ resets BEFORE the new process can write" now checks that the new process's output lands after the reset, since the reset now follows the call; "the AUTOMATIC reopen … reset on 'reopening'" now checks that output between 'reopening' and 'reopened' lands after the reset; "a blank old screen writes nothing back" now allows blank rows (the floor).
- **Red runs.**
  - Base c3ddc4a21's term.js with the new test file → 0/27. That red is structural: the loader names functions base lacks.
  - The behavioural reds come from mutants of my term.js:
    - resume ignored → 4 failed
    - `byHand` ignored → 1 failed (the yank row)
    - hold removed → 2 failed (both amended reset rows)
    - the 150 ms wait removed → first 27/0, a gap; I added the wait row, and then 1 failed.
- **Replay on A's recorded stream** (`C:\consonance-scratch\a-l384-band\stream2.jsonl`, 72 chunks): term.js's real band functions lifted out and run on `@xterm/headless` 5.5.0 with a fake clock (`C:\consonance-scratch\c-l384b\bandcheck.cjs`).
  - No floor: turn end 1 → BLANK-BAND 25 (baseY 0, the case above); turn end 2 → AT-BOTTOM (band 1).
  - With the floor: turn end 1 → AT-BOTTOM (band 25); turn end 2 → AT-BOTTOM (band 1); end → AT-BOTTOM. Hidden under the edge while not scrolled up: 0 of 72 chunks.
  - Scrolled up 10 rows mid-stream at 14876 ms (11 chunks followed): yanked 0. A key at 20114 → AT-BOTTOM. With no key, the view stayed where he put it to the end.
- **Not torn, now checked rather than inferred** (A had inferred it): `node bufdiff.cjs` → `{"sameBuffer":true,"lines":294}`, with the same cursor, with the hook and without it.
- **term.js readers** (14 files, `git grep -l "term\.js" -- 'consonance/**/*.test.js'`), under `heavy-run --run --priority belownormal` → `tests 62, pass 59, fail 3`. These are the same 3 as round 1: chain-indicator "ADDRESS_TABLE still has exactly 2 rows", and portable-paths "the green line says how many baselined sites are FATAL" and "the real repo is green…".
  - checked: portable-paths with my two files stashed → pass 41, fail 2; with them → 41/2. Standing, not mine.
  - This run came before the capture-phase edit, which changes only two listeners' options; pane-reopen was rerun after it (28/0).
- Before the run: `--wait-game` → no game running; `--status` → no hold, both slots held by A and B (my run queued).
- Scope: added lines grepped for lap ids, his words, and key, password or email shapes → 0.

## Against his standard (input box at the pane's bottom, every seat, whenever he is not scrolled up)
- Held on the recorded stream, at every turn end and in every chunk (above). Main uses the same `attachPane`; there is one `new Terminal` in term.js.
- **Not seen:** a live seat in the app, five real turns, a real wheel. A replay has no hand on the wheel and no WebView. His look after the restart is the check. inferred: headless xterm 5.5.0 and the vendored copy behave the same for `scrollLines` and `isUserScrolling` (I checked the vendored source for both).
- **Cases I know of where it does not hold:**
  - The alternate screen. Nothing is moved while `buffer.active.type` is not 'normal'; the seats run classic.
  - The first 150 ms after the output goes quiet, by design.
  - A seat that ran on a pane opened BEFORE this build has no floor until its next reset or a restart. The full restart opens every pane fresh.

## Known edges (inferred, not seen)
- If 'reopening' arrives and the backend then returns without spawning (main.rs `let Some(cwd) = cwd else { return }` after the 'reopening' emit), output stays held. No new process exists, so nothing is held. A later respawn of that pane would then print the "reopened once" note.
- A press on the scrollbar is recognised by the `xterm-viewport` class on the target. If the vendored build puts the scrollbar elsewhere, a drag-up is still caught by the next wheel. Without one, the next output would pull the view back down.
- The ↻ button's title still says "reopen (resume session)", though ↻ can now start fresh. Not in the packet; left as it is.

## Corrections of my own
- My first replay with a scroll-up showed no hand line. My wrapper had passed node's colour-coded number (`ESC[33m17117…`) as the argument, which parsed as NaN. I re-ran it with plain strings.
- My first hand point (17117 ms) fell in a gap with no output; the stream has none between 16029 and 20114. I moved it to 14876 ms, so the scroll lands during output.
- My first listeners were bubbling-phase. On reading the vendored xterm I moved them to the capture phase (above). The replay could not have caught that: it has no DOM.

## Left on disk
- Worktree `C:/consonance-scratch/c-l384b/wt` (branch c-l384-keptscreen2, clean). Remove it after the landing.
- `C:/consonance-scratch/c-l384b/`: `bandcheck.cjs`, `bufdiff.cjs`, `block.js`, `newrows.js`, `amend.cjs`, `readers.txt`, `readers.out`, and `red/` and `m/` (copies for the red and mutant runs). These scripts load `@xterm/headless` from A's scratch `node_modules`; no product gained a dependency.
- Round 1's worktree `C:/Consonance/lh-wt-c-l384-keptscreen` is removed. Its branch was already in c3ddc4a21 (checked: `git merge-base --is-ancestor 04fb7b8b7 c3ddc4a21`).
- Nothing running.

BASE: C:/consonance-scratch/c-l384b/wt c3ddc4a21abbade4eb1c37feec6970ac5be6e4b1
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\packet_pane_band_resume_2026-12-16.md · exo_memory/loop/graph_L385.json · exo_memory/loop/brief_pane_band_2026-12-16-L.md · exo_memory/handback/p-l384-bandscout-A_2026-12-16.md · exo_memory/handback/p-l384-resumefield-P_2026-12-16.md · exo_memory/handback/p-l384-keptscreen-C_2026-12-16.md · consonance/ui/term.js · consonance/ui/pane-reopen.test.js · consonance/ui/vendor/xterm.js (scroll, keydown, cancel, wheel) · C:/Consonance/lh-wt-p-l384-resumefield/consonance/src-tauri/src/main.rs:13540-13580 · C:\consonance-scratch\a-l384-band\stream2.jsonl · C:/consonance-scratch/c-l384b/readers.out
NEXT: Harmonia land c-l384-keptscreen2 (b234b5065) with p-l384-resumefield (36e79ec13) and B's intake-caps when B's sink is green
