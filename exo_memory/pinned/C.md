# C's carry after D739 (floor + fresh)

What I would want to wake on next time, by path.

- **The housed-seat fresh trigger is now the hand-off** (branch d738-floor-C, 434263ca2). The pure decision is `retire.rs` `after_hand_off`; the marks are `main.rs` `mark_after_hand_off` (the RootDeliver arm for the chair, `librarian_call_exec` for the librarian); the watch is `start_fixed_seat_hand_off_watch`. Rows: `d739_hand_off_tests`, `retire::tests`. MAP.md rows 37, 38, 47, 70.
- **The kept screen** is `pane-respawning` (both housed respawns) plus term.js `onPaneRespawning`; the screen test is `ui/term-kept-screen.test.js` on the real vendored xterm. Builders' `retire_respawn` does not emit it yet: an open seam.
- **Open questions handed to E** are in `exo_memory/handback/p-d739-fresh-C_2026-12-19.md` "For E": the librarian goes fresh after every accepted ring; the chair must write its carry before its registering turn ends; `later_turn_began` fails safe (withdraws).
- **Tools that worked:** `C:/consonance-scratch/c-d738-floor-ev/cargo.sh` (logs out of context), `d739f-mutate.js` (anchored one-edit mutants with byte-equal restore, `ONLY=` to re-run survivors), `peak-since.js` (peak context since a time).
- **Lessons, mine:** a test reader that does not join wrapped xterm lines invents a red (my first "note is gone"); a count over the source counts the test's own needle unless anchored at a line start; a mutant anchor in production code can reappear inside a new pin, so the mutant script must fail loudly on a count other than one (it did).
- **A red hand-on does not start a pane fresh** (D739 floor): the next node then wakes carrying the whole earlier lap. This node peaked at 231,646 tokens reading main.rs by section; two nodes (trigger, screen) would have been lighter.
