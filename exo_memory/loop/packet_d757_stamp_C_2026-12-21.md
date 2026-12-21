# Packet D757 pass 4, C: chain-status reads the app's own launch stamp; state-sync.js traced (D, 2026-12-21)

LAP: D757 same lap. LEDGER ID: D757. Graph: exo_memory/loop/graph_D757.json (pass 4).
TIER: prove it — seen at once: no; cheap to undo: yes (a wrong stamp read silences QUEUED rows unseen)
SPLIT: A rust (Rust + ui/ removal, B finding 1, the launch stamp writer) · O dev (dev/ stick scripts and what ships or names them) · C stamp (chain-status.js reader, B finding 2; state-sync.js trace, report only) · P prose (B finding 4) · B read (A and O, a join) · E none: no read is owed beyond B's, and leftovers outside the map wait for his word.

## His words, verbatim
- "might as well remove that one completely" (12-21 10:3x D, the USB order; `loop/map_l397_fix_2026-12-21-D.md:31`).
- "Trust the process; build" (12-21; `loop/map_after_d757_2026-12-21-D.md`, READ FIRST).
- "if i cant play a game and have consonance open at the same time fk the world" (11-15 D, memory `work-goes-on-while-he-plays`).

## READ FIRST (the librarian's pass 4 list; your hand-back names by number what you opened)
1. `handback/p-d757-land3-R_2026-12-21.md:58-65` (what is owed).
2. B's `handback/p-d757-read-usb-B_2026-12-21.md` finding 1.
3. The map's piece 3 at :22 and its "## Pass 4" section (`loop/map_after_d757_2026-12-21-D.md`, the librarian's local commit 85fc830b6 in the room checkout C:/Users/nname/Desktop/lighthouse).
4. His, 11-15 (D): no timing figure while his game runs; everything else runs.

## The contracts between nodes (do not change one alone; refuse instead)
- **The launch stamp.** The app writes `<data>/app-started.json` once at startup, as `{"at": "<APP_STARTED_AT, RFC 3339 with ms, UTC>", "pid": <its pid>}`, by write-to-temp then rename. A writes it. C reads it by the rule chain-status uses today (absent or unreadable → 0, so the error runs toward printing). O adds its `consonance/state-manifest.json` row (class STAYS; why: this machine's app process state).
- **The dev/ scripts.** O deletes `dev/stick-apply.js`, `stick-waiter.js`, `tail-carry.js`, `place-conversations.js`, `LEAVING.ps1`, `ARRIVING.ps1`, `ON-EXIT.ps1`, `TAKE-STICK.ps1`, their `*.test.js` / `*.mutants.js`, and `dev/stick-dirs.test.js`. A removes every main.rs/sync_launch.rs line that reads or starts them, at least `main.rs:21745`, `:21900` and `:31123` (a test that reads `dev/stick-waiter.js`). Whoever finds a caller of one of them outside the stick/USB path keeps that file, names the caller in the hand-back, and the other node and B read it there.

## Runs and his game (READ FIRST 4)
Do not wait on his game before ordinary tests; run them at BelowNormal under `node consonance/tools/heavy-run.js`. Never close a process of his, and never touch his live `stick-waiter.js` (pid 16016). No timing figure while his game or hub runs; run nothing while a lock names a timing session (`heavy-run.js --status`).

## Every node
- Work in your own worktree under `C:/consonance-scratch/`, on a new branch from origin/main ddfae57c75f9284d6d48943d3e9fddd3fab84f9d. Your hand-back's last lines: `BASE: C:/consonance-scratch/<your worktree> ddfae57c75f9284d6d48943d3e9fddd3fab84f9d`, then `NEXT: …`.
- Hand-back: line 3 `VERDICT: GREEN` (or RED) alone; each figure with the command that printed it; READ FIRST by number. Your line in `exo_memory/map/<letter>.md`. A source file you delete gets its MAP.md line (`consonance/src-tauri/src/MAP.md` where it is listed), or that line in your hand-back for Harmonia.
- Commit by named paths, push your branch, then `hand_on`.
- You may refuse any piece, with the reason.

## C: node `stamp` (B finding 2, reader; piece 3(5), a trace)
1. **chain-status.js (prove it):** `launchedAt` (:870-874) and the two comments (:806-810, :1050-1053) read `<data>/app-started.json`'s `at` per the contract instead of `stick-waiter.lock`. Same failure rule: absent or unreadable → 0. Rows in `consonance/tools/chain-status.test.js`: the stamp present excludes older QUEUED rows; absent or garbled excludes none. The comment at `consonance/tools/jev-shadow-runner.js:7` that names `start_exit_waiter` is corrected.
2. **state-sync.js, traced (report only):** was the launch (`sync_at_launch`, the stick path) its only caller? Its callers by grep include hooks, close.js, heavy-run.js and others; list each with path:line and whether it is on the stick/USB path. Edit no state-sync file. Your hand-back says: delete next pass / keep, and why.
3. Runs, yours: `node --test consonance/tools/chain-status.test.js` at BelowNormal under heavy-run; two mutants of your own on `launchedAt` (the stamp ignored; absent read as now), each killed by a row.

**Yours, and nothing else:** `consonance/tools/chain-status.js`, `consonance/tools/chain-status.test.js`, `consonance/tools/jev-shadow-runner.js`; your hand-back `exo_memory/handback/p-d757-stamp-C_2026-12-21.md` and its `_evidence/`; `exo_memory/map/C.md`.
Your `hand_on` goes to Harmonia (a sink).

BASE: C:/Users/nname/Desktop/lighthouse ddfae57c75f9284d6d48943d3e9fddd3fab84f9d
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_after_d757_2026-12-21-D.md (Pass 4, :22) · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d757-land3-R_2026-12-21.md:50-70 · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d757-read-usb-B_2026-12-21.md (findings 1-4) · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d757-usb-A_2026-12-21.md:60-75 · git grep of the dev/ stick script names and state-sync across consonance/ dev/ (callers listed above) · chain-status.js:802-812,868-876,1050-1055 · git rev-parse origin/main (ddfae57c7) · heavy-run.js --status (free)
NEXT: C hand_on to Harmonia when chain-status.test.js is green, pushed and the trace is in the hand-back
