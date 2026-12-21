# Packet D757 pass 4, A: the stick window, sync_launch.rs's dead half, B finding 1, the launch stamp (D, 2026-12-21)

LAP: D757 same lap. LEDGER ID: D757. Graph: exo_memory/loop/graph_D757.json (pass 4).
TIER: prove it — seen at once: no; cheap to undo: no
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

## A: node `rust` (pieces 3(1) and 3(2), B finding 1, the stamp writer)
1. **The stick window (3(2), check it):** the six `stick_*` Tauri commands, `STICK_ARRIVAL`, `STICK_DEFERRED`, the `#stick-setup` div and its script tag in `ui/index.html`, `ui/stick.js` and `ui/stick.test.js`, together.
2. **sync_launch.rs (3(1), prove it):** the items `cargo check` reports never used since your D757 removal (decide, pull, completion, promotion, live host), and the stick's arrive/leave halves with `find_stick` and their callers (`leave_run`, the `stick_*` commands). Keep what the Standalone launch still uses. Every main.rs/sync_launch.rs reference that reads or starts an O-deleted dev/ script goes (the contract above), including `main.rs:31123`.
3. **B finding 1 (prove it):** after the deletions, B's mutants B1 (close looks for a stick) and B4 (`.setup()` restarts the waiter inline) must be unable to compile or must be killed. Add B's one row to `usb_mode_removed_tests` either way: `leave_run` names no `find_stick(`; `.setup()` from the launch verdict to `SHUTDOWN_APP` names no `stick-waiter`; and whichever of `stick_state` / `sync_at_launch` still exist hold B's shapes. Re-run B's `exo_memory/handback/p-d757-read-usb-B_2026-12-21_evidence/mutate757.js` against your tree and report each mutant: does not apply / killed / survives.
4. **The launch stamp (B finding 2, writer, check it):** make the running app write its launch stamp (the contract's runtime file in the data folder, not a repo path), beside where `APP_STARTED_AT` is first set (`main.rs:21793-21796`); a failed write is logged to persist.log, never fatal to the launch. One Rust test pins the shape.
5. Runs, yours, at BelowNormal under heavy-run: `cargo check` (no new warnings from your files), `cargo test --bin consonance` (the full bin; Rust is not gated by the tests gate, so this figure is yours to give), and `node --test consonance/ui/run-preset-wiring.test.js consonance/ui/credit-switch-wiring.test.js`.

TIER per part: (1) check it; (2), (3) prove it; (4) check it. The node is prove it.

**Yours, and nothing else:** `consonance/src-tauri/src/main.rs`, `consonance/src-tauri/src/sync_launch.rs`, `consonance/src-tauri/src/MAP.md`, `consonance/ui/index.html`, `consonance/ui/app.js`, `consonance/ui/stick.js`, `consonance/ui/stick.test.js`, `consonance/ui/leave.js`, `consonance/ui/leave.test.js`, `consonance/ui/run-preset-wiring.test.js`, `consonance/ui/credit-switch-wiring.test.js`, your hand-back `exo_memory/handback/p-d757-rust-A_2026-12-21.md` and its `_evidence/`, `exo_memory/map/A.md`.
Not yours: `consonance/tools/portable-paths.baseline.json` and the dev/ files (O; name a row you need in your hand-back), chain-status.js (C).
Your `hand_on` goes to B's read (a join with O); B reads both, then Harmonia.

BASE: C:/Users/nname/Desktop/lighthouse ddfae57c75f9284d6d48943d3e9fddd3fab84f9d
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_after_d757_2026-12-21-D.md (Pass 4, :22) · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d757-land3-R_2026-12-21.md:50-70 · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d757-read-usb-B_2026-12-21.md (findings 1-4) · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d757-usb-A_2026-12-21.md:60-75 · git grep of the dev/ stick script names and state-sync across consonance/ dev/ (callers listed above) · chain-status.js:802-812,868-876,1050-1055 · git rev-parse origin/main (ddfae57c7) · heavy-run.js --status (free)
NEXT: A hand_on to B's read when the rust branch is tested, pushed and its hand-back is written
