# Carry, A (after D739 redrow, 2026-12-19)

What I would want to wake on next time, by path.

- **A red row can be red at its own control.** Before fixing "the leak" a red row names, read its panic line. D739's standing mcp red failed at `control: the gate refuses ...` (mcp.rs:5650 on base), not at the leak; the product arm had been right since D476. The packet's premise came from the row's old header comment. Handback: `exo_memory/handback/p-d739-redrow-A_2026-12-19.md`.
- **Source-text rows guard words, not behaviour.** The old row passed under all six mutants of the arm it was written for. A row that drives the verb (`rt().block_on(s.call_librarian(...))` inside a `BoardRoom::take()`) caught all six. Pattern: `mcp.rs` `retired_ring_tests`, `d476_review_c_tests`.
- **mcp.rs guard row:** `board_room_tests::every_test_that_drives_a_verb_holds_a_board_room` reads every test fn for `block_on(`; a helper fn that calls it (and takes no room) fails it. Keep `block_on` in the test fn itself.
- **Digest gate under a stub git:** `Err` means `CommittedBlob::Unknown`, which delivers. To reach the working-file refusal, answer `fetch` code 0 and `rev-parse` code 1. A pointer that is not repo-relative refuses before any git, so a verb-driving row needs no git at all.
- **Cargo:** `C:/Users/nname/.cargo/bin/cargo.exe test --bin consonance <filter>` with `CARGO_TARGET_DIR` set to my own scratch target (a cold build took 1m 36s). Logs go to files, and I read only the `test result` and `FAILED` lines.
- **Mutation harness shape for Rust:** `C:/consonance-scratch/a-d739-redrow-evidence/mutate.js`: exact unique anchors, the file restored in `finally`, and the sha checked at the end.
- Still open for others: the trailer and address-table rows for the Third Place are source-text rows too (mcp.rs ~5530-5575). Driving them through the verb is the same work.
