L380, P: the chair and the librarian go fresh at the 150k line (Rust, one piece).
LAP: L380 — the long seats go fresh (piece P: the size line on the fixed-seat watch)
TIER: prove it — seen at once: no (a wrong gate retires a seat mid-task, or never); cheap to undo: yes

HIS WORDS, verbatim (librarian, exo_memory/librarian/2026-12-15.laptop.md:108 and :126):
03:59 "we have 4 hours to fix this, I dont care about doing the test of it tonight, unless we get it done fast and right"
04:07 "its not my number to name, its literally your context window"

DECIDED (laptop.md:126-128; the chair's rulings on E's map, exo_memory/pinned/main.md, "E rang 10:15Z"): the chair and the librarian go fresh when the last request's context is at or over 150,000, only at a safe turn end. Safe turn end = Ready, inbox 0, the app not leaving, and no open background task. The "own ring went out" condition is DROPPED (no such signal exists, E's d). Compact stays 250k.

THE CHANGE (E's map, exo_memory/handback/p-l380-retire-map-E_2026-12-15.md, sections c, d, f; read them first):
  1. consonance/src-tauri/src/retire.rs: `pub const FRESH_LINE: u64 = 150_000;` and a pure `pub fn fresh_line_due(context: Option<u64>, line: u64) -> bool` (None → false, never a guess; at or over the line → true). Tests in `retire::tests`: over, at, under, None.
  2. consonance/src-tauri/src/main.rs, `lap_close_tick` (~11909) and `start_fixed_seat_lap_close_watch` (~12018) ONLY: a second trigger beside the lap close: the seat's tail (`close_small_tail`) → `last_request` → context, through `fresh_line_due(…, FRESH_LINE)`, under the same gate as the lap close (Ready, inbox 0, not leaving) plus `cut_at_handback::open_background_tasks(tail).is_empty()`. Over and idle: mark and respawn fresh, as the lap close does. Over and busy: wait, write no marker. The board row says the seat went fresh "at the fresh line (<n>k)", not "lap close".
  3. Tests in `mod l370_fixed_seat_retire_tests` (~32407): over and idle → respawn; over and busy (not Ready, or an open background task) → no mark; under → nothing; context None → nothing. Keep every existing retire test green (E's list, section f).
Run: `cargo test --bin consonance --no-fail-fast -- retire` from consonance/src-tauri, in the background at BelowNormal under heavy-run.js. Touched tests only; the full Rust set runs once, at the landing.

THE THING TO MEASURE AGAINST: main.rs at BASE. E's line numbers are within a few lines; where they are off, say so.

FILE OWNERSHIP: retire.rs (the two additions and their tests only); in main.rs ONLY the bodies of lap_close_tick and start_fixed_seat_lap_close_watch and the l370_fixed_seat_retire_tests module. O owns harmonia_call_librarian_exec, start_harmonia_lap_close_watch and harmonia_tests; E owns pane_call_chair_exec and pane_call_librarian_exec. No CHANGELOG (the repo tracks none), no MAP.md (your code-map line goes in the hand-back). No lap ids or room paths in code, comments or tests.
Branch: p-l380-freshline from BASE, pushed to origin. No build of the release exe, no install, no restart.

Permission to refuse: if the size check cannot run inside the tick without a cost the watch cannot carry, say so with the figure.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the cargo run with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

HAND-BACK: exo_memory/handback/p-l380-freshline-P_2026-12-15.md: branch, sha, the cargo test lines (passed/failed counts), your map line, and the code-map lines for retire.rs and main.rs.
BASE: C:/Consonance/lighthouse 57cb82309
SOURCES: C:\Consonance\lighthouse\exo_memory\handback\p-l380-retire-map-E_2026-12-15.md · C:\Consonance\lighthouse\consonance\src-tauri\src\retire.rs:1-110 · C:\Consonance\lighthouse\consonance\src-tauri\src\main.rs:18490-18505
NEXT: P call_librarian with exo_memory/handback/p-l380-freshline-P_2026-12-15.md when p-l380-freshline is pushed and its retire tests are green
