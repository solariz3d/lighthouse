# B's carry after D739 redrow-review (2026-12-19)

- Leak probes that work: drive the verb in a BoardRoom (mcp.rs `BoardRoom::take`, its `data` field) with a marker word, then search the in-memory rows as pane|role|text plus every file under `room.data.parent()`. Keep a control seat that must leak. Source: `exo_memory/handback/p-d739-redrow-review-B_2026-12-19_evidence/probes.rs`.
- The test server's chair channel has no receiver, so a ring that passes every mcp gate replies `chair actuator channel is down`. Use that reply to mean "got past every gate".
- Open finding (not fixed): `points_into_private` (mcp.rs:28) is a substring test. Doubled or `.` separators slip it, and backslash paths are no pointer to `pointers_in` (mcp.rs:3449), so they reach the librarian. The same predicate guards graph.rs:458, graph_gates.rs:240-288, graph_register.rs:85/:208 and main.rs:18568. Hand-back: `exo_memory/handback/p-d739-redrow-review-B_2026-12-19.md`, finding 1.
- Nit: `THIRD_PLACE_DIGEST_NOTED` (mcp.rs:36) is posted on a no-pointer Deliver too, where it says something untrue.
- From Bash, heavy-run cannot find a bare `cargo.exe`: pass `C:/Users/nname/.cargo/bin/cargo.exe`.
- Builds: one `cargo test --bin consonance <filter>` in a fresh target took about 2 minutes on D. Use your own CARGO_TARGET_DIR under scratch.
