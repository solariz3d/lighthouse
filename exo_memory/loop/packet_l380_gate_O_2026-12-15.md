L380 same lap, O: Harmonia's respawn takes the fixed seats' gate (Rust, a small fix on your branch).
LAP: L380 — the long seats go fresh (piece O, amended: Harmonia's respawn gate)
TIER: prove it — seen at once: no (a landing cut mid-cargo shows only on the next landing); cheap to undo: yes

HIS WORDS, verbatim (librarian, exo_memory/librarian/2026-12-15.laptop.md:108):
03:59 "we have 4 hours to fix this, I dont care about doing the test of it tonight, unless we get it done fast and right"

THE FINDING (the librarian's read, exo_memory/loop/lib_read_l380_landing_2026-12-15.md, "Harmonia's landing ring (O): one gap"); the chair checked it at your tip a29ec499c: `start_harmonia_lap_close_watch` (main.rs:12107-12140 on your branch) respawns on the marker when `pane_state == Ready`, and checks nothing else. A next landing's hand-back that drains into Harmonia before the tick starts cargo in the background, its turn ends Ready, and the standing marker cuts the run.

THE CHANGE: before `harmonia_respawn_fresh`, the same gate as P's fresh-line tick and the fixed seats: Ready AND `app.state::<Inbox>().depth(HARMONIA_SID) == 0` AND `cut_at_handback::open_background_tasks(<Harmonia's tail>).is_empty()` (the tail by `close_small_tail`, as the fixed-seat watch reads it). Not met: the marker stands, no respawn, try again next tick. Applies to both triggers (lap close and landing ring). If an existing pure helper already decides this gate for the fixed seats (P's branch, p-l380-freshline, already merged on Harmonia's h-l380-land), reuse it instead of a second copy, and say which.
TEST: one pure test in `mod harmonia_tests`: a marked Harmonia with an open background task stays; with a waiting inbox stays; Ready, empty and idle respawns. Run `cargo test --bin consonance --no-fail-fast -- harmonia` and `-- retire` in the background at BelowNormal under heavy-run.js.

FILE OWNERSHIP: the body of start_harmonia_lap_close_watch and mod harmonia_tests in main.rs, on o-l380-landing-fresh (a new commit on top of a29ec499c, pushed). Nothing else. No lap ids or room paths in code, comments or tests.

Permission to refuse: if the inbox or tail cannot be read from the watch thread for Harmonia, say so with the line.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the cargo run with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

HAND-BACK: append a section "Respawn gate" to exo_memory/handback/p-l380-landing-fresh-O_2026-12-15.md: the new sha, the test lines with counts, and the code-map line if it changed.
BASE: C:/Consonance/lighthouse a29ec499c (origin/o-l380-landing-fresh)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\lib_read_l380_landing_2026-12-15.md · `git show origin/o-l380-landing-fresh:consonance/src-tauri/src/main.rs` (start_harmonia_lap_close_watch, 12107-12140)
NEXT: O call_librarian with exo_memory/handback/p-l380-landing-fresh-O_2026-12-15.md when the gate commit is pushed and its harmonia and retire tests are green
