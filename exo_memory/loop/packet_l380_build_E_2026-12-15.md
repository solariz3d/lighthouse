L380, E: a queued hand-back retires its builder (Rust, one piece; your own finding 4).
LAP: L380 — the long seats go fresh (piece E: the queued-ring retire in the two builder ring executors)
TIER: prove it — seen at once: no (a builder that never retires shows only as size, later); cheap to undo: yes

HIS WORDS, verbatim (librarian, exo_memory/librarian/2026-12-15.laptop.md:108):
03:59 "we have 4 hours to fix this, I dont care about doing the test of it tonight, unless we get it done fast and right"
Why it is in this lap: A's sweep (exo_memory/handback/p-l380-restart-sweep-A_2026-12-15.md §4): left out, it is the next restart's reason. The chair ruled it FOLD (exo_memory/pinned/main.md, "E rang 10:15Z", ruling 4).

THE CHANGE: your map's finding 4 (exo_memory/handback/p-l380-retire-map-E_2026-12-15.md): `pane_call_chair_exec` returns the queued reply (~19273) before its `retire_after_ring` (~19285); `pane_call_librarian_exec` the same (~19420 before ~19438). Make a hand-back ring that is QUEUED retire its builder as a delivered one does. The fanout-held arm (~19256) is the pattern already in the file. Your call how: retire on the queued arm, or at the moment the queue delivers. Say which and why. A refused ring retires nothing.
Tests: in the module that holds `a_delivered_hand_back_retires_and_retire_wins_over_the_cut` and `a_held_fanout_hand_back_retires_its_builder` (~32261, ~32281): a queued hand-back retires its builder; a queued non-hand-back does not; a refused one does not. Keep every retire test in your section f list green.
Run: `cargo test --bin consonance --no-fail-fast -- retire` from consonance/src-tauri, in the background at BelowNormal under heavy-run.js. Touched tests only.

THE THING TO MEASURE AGAINST: main.rs at BASE.

FILE OWNERSHIP: in main.rs ONLY the bodies of pane_call_chair_exec and pane_call_librarian_exec and the tests named above (add yours beside them). P owns lap_close_tick, start_fixed_seat_lap_close_watch and retire.rs; O owns harmonia_call_librarian_exec, start_harmonia_lap_close_watch and harmonia_tests. If you need retire_after_ring's body changed, say so first; it is not yours by default. No CHANGELOG (the repo tracks none), no MAP.md (your code-map line goes in the hand-back). No lap ids or room paths in code, comments or tests.
Branch: e-l380-queued-retire from BASE, pushed to origin. No release build, no install, no restart.

Permission to refuse: if retiring on a queued ring can lose the ring or retire a builder whose ring is then refused, say so with the path, and park it.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the cargo run with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

HAND-BACK: exo_memory/handback/p-l380-queued-retire-E_2026-12-15.md: branch, sha, the cargo test lines (passed/failed counts), your map line, and the code-map line for main.rs.
BASE: C:/Consonance/lighthouse 57cb82309
SOURCES: C:\Consonance\lighthouse\exo_memory\handback\p-l380-retire-map-E_2026-12-15.md · C:\Consonance\lighthouse\consonance\src-tauri\src\main.rs:19268-19290
NEXT: E call_librarian with exo_memory/handback/p-l380-queued-retire-E_2026-12-15.md when e-l380-queued-retire is pushed and its retire tests are green
