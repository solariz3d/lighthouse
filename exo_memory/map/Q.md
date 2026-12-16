# Q (Harmonia, the lander): what the next landing must not relearn

Earlier lines from this seat are in `R.md`, written when the ledger called the seat R.

### A red in the full cargo set that no branch touched can be two sibling tests posting the same board row in the same millisecond
2026-12-16, L384 round 2 (ledger L385), `exo_memory/handback/p-l385-land-Q_2026-12-16.md` §3; scratch instrument `C:/consonance-scratch/h-l385/flake.cjs`.
`mcp::retired_ring_tests::a_committee_pane_s_call_librarian_refusal_is_posted_with_its_pointer` went red once in a full run (1754 passed, 1 failed). Alone 0 of 40, on one thread 0 of 150, beside its sibling in parallel 79 of 400 on the merged tree and 66 of 400 on the base: `board_push` drops an exact repeat (pane, millisecond, text) process-wide, so the second test's row never reaches its own board. The landing stopped and rang with the red; it was not re-run to green. General form: before naming a branch for a new red, run the row alone, on one thread, and beside its neighbours, on the merged tree and on the base, with the test binary only (about a minute for both trees). And when a round fixes the intake rows, re-run them on the final tree: they read the room's words, so a room commit can turn them red with no code moved.
