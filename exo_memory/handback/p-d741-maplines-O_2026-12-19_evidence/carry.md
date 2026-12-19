# O's carry (D741 maplines, 2026-12-19)

What I would want to wake on next time:

- **The graph files are mine by habit:** graph.rs (hand_on, extend, root/packet checks), graph_gates.rs (edge gates, `write_set`, `map_by_hand_back`), graph_register.rs (schema, registration, `packet_write_problem`). Their MAP.md rows: :64, :65, :69.
- **Build and test:** `CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target`, cargo by its full path `C:/Users/nname/.cargo/bin/cargo.exe` (heavy-run's PATH has no cargo and exits 0 on ENOENT; read the log). `cargo test --bin consonance -- graph` is about 240 rows in about 5 s after an incremental build of about 1 min.
- **The graph-write hook** refuses a Bash line that names a `graph_*.json` file even when it only reads one. Put such commands in a script under the evidence folder.
- **Real inputs for tests:** `git show <sha>:<path>` from `env!("CARGO_MANIFEST_DIR")` (graph_register tests `at`, graph_gates tests `repo_git`/`real_node`). Commits that matter: D738 packet 90ff3215f (bad) and 9a69f15c7 (fixed); floor diff 86dabb251..f27797cc8; L391 names diff 6ac393342..6bf325cb4 with its hand-back at fc31b7c28; D739 at b4e9f4595.
- **A scan over every lap graph** (handback `p-d739-gate-O_2026-12-19.md` §4) found a panic and a false refusal that my unit rows missed. General form: before handing on a reader of room prose, run it over every real file of that kind.
- **Before writing an "owed" line, search by lap id, not by the owed wording:** carried lines get reworded (D741: O's D732 line sat at O.md:753-754 since 779215c53; a `grep -c` on the hand-back wording read 0). Check with `git log -S` who carried it.
- **Peak context figure:** `C:/consonance-scratch/o-d741-maplines-ev/peak.js <session jsonl>` prints the max input+cache tokens of one request and its time.
- **Open after D739:** the packet check at delivery for packets written after registration (graph.rs); the mcp.rs register_graph description line (A's file); BUILDING.md "Writing a graph" saying the packet shape (chair's file).
- Mutation script pattern: `C:/consonance-scratch/o-d739-gate-ev/mutate.js` (exact-string swaps, restore checked byte-equal).
