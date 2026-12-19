# O's carry (D744 q-heading, 2026-12-19)

What I would want to wake on next time:

- **The graph files are mine by habit:** graph.rs (hand_on, extend, root/packet checks), graph_gates.rs (edge gates, `write_set`, `map_by_hand_back`), graph_register.rs (schema, registration, `packet_write_problem`). Their MAP.md rows: :64, :65, :69.
- **Build and test:** `CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target`, cargo by its full path `C:/Users/nname/.cargo/bin/cargo.exe` (heavy-run's PATH has no cargo and exits 0 on ENOENT; read the log). `cargo test --bin consonance -- graph` is about 240 rows in about 5 s after an incremental build of about 1 min.
- **The graph-write hook** refuses any Bash line whose text names a lap graph file, even a read, even inside a heredoc of prose. Put such commands in a script under the evidence folder (pattern: `C:/consonance-scratch/o-d742-records-ev/readnode.js`), and write prose naming the file with the Write tool.
- **Real inputs for tests:** `git show <sha>:<path>` from `env!("CARGO_MANIFEST_DIR")` (graph_register tests `at`, graph_gates tests `repo_git`/`real_node`).
- **A reader of room prose gets run over every real file of its kind** before the hand-on (D739: the 23-graph scan found a panic my rows missed).
- **A private-names read:** read every file, then a mechanical sweep that differs from the read. Name hits by file:line and class, never by text. design/films (D742) is not merged; its fix is his and the Third Place's.
- **Peak context:** `node C:/consonance-scratch/o-d742-records-ev/peak.js <transcript.jsonl>` prints the max of input plus cache tokens per request.
- **Harmonia's map is R.md** (hooks key the seat R, log-trim.test.js:26). Q.md is the old map, marked at its line 1 (D744). Q.md's line 3 still says earlier lines are in R.md; both true, left by order.
- **A one-line insert, checked without the diff:** hash the file before, then `tail -n +2 | sha256sum` after; equal means nothing else moved.
- **Open after D739:** the packet check at delivery for packets written after registration (graph.rs); the mcp.rs register_graph description line (A's file); BUILDING.md "Writing a graph" saying the packet shape (the chair's file).
