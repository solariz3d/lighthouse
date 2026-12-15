L380, O: Harmonia goes fresh after each landing ring (Rust, one piece).
LAP: L380 — the long seats go fresh (piece O: Harmonia's landing ring marks it)
TIER: prove it — seen at once: no (a retire between merge and push shows only on the next landing); cheap to undo: yes

HIS WORDS, verbatim (librarian, exo_memory/librarian/2026-12-15.laptop.md:108 and :126):
03:59 "we have 4 hours to fix this, I dont care about doing the test of it tonight, unless we get it done fast and right"
04:07 "its not my number to name, its literally your context window"

DECIDED (laptop.md:113, :128; the chair's ruling 3 on E's map, exo_memory/pinned/main.md "E rang 10:15Z"): Harmonia goes fresh after each landing ring. No size line for Harmonia in this lap: mid-landing it could wake fresh between the merge and the push.

THE CHANGE (E's map, exo_memory/handback/p-l380-retire-map-E_2026-12-15.md, section b, "The smallest change"; read it first):
  1. consonance/src-tauri/src/main.rs, `harmonia_call_librarian_exec` (~19498): after the RingDoor::Refuse return and BEFORE the queue return (~19519), mark Harmonia when the retire is enabled and the text is a hand-back ring (`retire::enabled(cfg) && retire::is_handback_ring(text)` → `retire::mark(&data_dir(), HARMONIA_SID, …)`). A refused ring marks nothing; a queued ring still marks.
  2. `start_harmonia_lap_close_watch` (~12106): the trigger is the lap close (`filed_after`) OR Harmonia's marker exists. The Ready wait and `harmonia_respawn_fresh` (which consumes the marker) stay as they are.
  3. Tests in `mod harmonia_tests` (~32295): the exec marks on a hand-back ring; not on a refusal; before the queue return (a queued ring marks); the watch respawns on the marker when Ready, and not before Ready. Amend `harmonia_retires_at_lap_close_by_the_ledger_and_not_by_a_ring` (~32394) BY NAME: its name stops being true. Keep what it still pins (the builder executors and retire_after_ring never name Harmonia) and state the rule change in the test's comment without a lap id.
Run: `cargo test --bin consonance --no-fail-fast -- harmonia` and `-- retire` from consonance/src-tauri, in the background at BelowNormal under heavy-run.js. Touched tests only; the full Rust set runs once, at the landing.

THE THING TO MEASURE AGAINST: main.rs at BASE, and E's checked: lines in section b.

FILE OWNERSHIP: in main.rs ONLY the bodies of harmonia_call_librarian_exec and start_harmonia_lap_close_watch and the harmonia_tests module. P owns lap_close_tick, start_fixed_seat_lap_close_watch, retire.rs and l370_fixed_seat_retire_tests; E owns pane_call_chair_exec and pane_call_librarian_exec. Do not merge origin/o-harmonia (an older draft of these paths, A's sweep row 16). No CHANGELOG (the repo tracks none), no MAP.md (your code-map line goes in the hand-back). No lap ids or room paths in code, comments or tests.
Branch: o-l380-landing-fresh from BASE, pushed to origin. No release build, no install, no restart.

Permission to refuse: if marking before the queue return can retire Harmonia while its landing is unfinished, say so with the path.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the cargo run with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

HAND-BACK: exo_memory/handback/p-l380-landing-fresh-O_2026-12-15.md: branch, sha, the cargo test lines (passed/failed counts), your map line, and the code-map line for main.rs.
BASE: C:/Consonance/lighthouse 57cb82309
SOURCES: C:\Consonance\lighthouse\exo_memory\handback\p-l380-retire-map-E_2026-12-15.md · C:\Consonance\lighthouse\exo_memory\handback\p-l380-restart-sweep-A_2026-12-15.md
NEXT: O call_librarian with exo_memory/handback/p-l380-landing-fresh-O_2026-12-15.md when o-l380-landing-fresh is pushed and its harmonia and retire tests are green
