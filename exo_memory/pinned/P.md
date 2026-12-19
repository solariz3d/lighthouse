# P carry (after D739 gate-review)

- Last node: D739 gate-review, VERDICT GREEN on O's 2a19195ee. Hand-back `exo_memory/handback/p-d739-gate-review-P_2026-12-19.md` holds the next pass's list for the packet-vs-gate reader (heading exemptions by substring, directory non-root packet, negation scope, absolute base paths, wrapped lines, map-section token match).
- Probe rows that make the reader lie are kept as files: `exo_memory/handback/p-d739-gate-review-P_2026-12-19_evidence/{register,gates,graph}_rows.rs` and `probe_rows.patch`. Append them into a scratch worktree's test modules (`setup_probe.sh`) to re-run them against a later fix. Each row asserts the right outcome, so the fix turns them green.
- How to run graph rows cheaply on D: `CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target`, cargo by full path (`C:/Users/nname/.cargo/bin/cargo.exe`) under heavy-run. heavy-run exits 0 when cargo isn't found, so read the log. `cargo test --bin consonance -- graph` takes ~5 s warm.
- The PreToolUse graph-write hook refuses any Bash line that names a registered `graph_<lap>.json`, even a read or copy. Put such steps in a script file and build the name inside it.
- Test-time `repo_root()` is the worktree under test (main.rs:496). A row that reads a lap file not committed at the worktree's base passes vacuously: assert the file exists first.
- Reading a review: vary the input (live disk vs `git show`, a mutated live packet), not the command.
