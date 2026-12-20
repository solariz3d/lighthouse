# O's carry (D745 o-gates, 2026-12-20)

What I would want to wake on next time:

- **The graph files are mine by habit:** graph.rs, graph_gates.rs, graph_register.rs (MAP.md rows :64, :65, :69). Build: `CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target`, cargo by full path `C:/Users/nname/.cargo/bin/cargo.exe` (heavy-run's PATH has none; read the log). `cargo test --bin consonance -- graph`: ~240 rows, ~5 s.
- **Gate hooks read the Bash line, not what it does.** The graph-write hook refuses a line naming `graph_*.json`; the live push gate (until D745 installs) refuses a line whose quoted text holds `git` + `push` with a `|`, `;` or `&&` inside the quotes. Put such probes in a script under the evidence folder.
- **D745 closed two gates' misreadings:** push-gate.js `splitOutsideQuotes` (quote-aware split, fallback to the old split on an open quote); heavy-run.js `--run` records `child`/`child_started` and a gone holder's lock stays held while that work runs (`startedWork`, fail closed). **delete-gate.js:77 still has the quote-blind split:** owed.
- **Mutation pattern:** `C:/consonance-scratch/o-d745-gates-ev/mutate.js <worktree root> [ids]`: exact-string swaps, whole test file per mutant, byte-equal restore, a baseline first. A survivor that a fallback covers needs a case the fallback cannot reach (P3: escaped single quotes, not double).
- **Write the red so it fails on the claim, not on a setup wait:** my first e2e red timed out waiting for a record the base never writes.
- **Real inputs for tests:** `git show <sha>:<path>` from `env!("CARGO_MANIFEST_DIR")`; a real process tree (a .cmd starting node, kill the holder pid alone) for the lock.
- **Before an "owed" line, search by lap id, and `git log -S`:** carried lines get reworded.
- **Harmonia's map is R.md;** Q.md is the old lander map. The live `~/.consonance/letters.json` holds only A and B: not the seat registry.
- **Peak context:** `node C:/consonance-scratch/o-d741-maplines-ev/peak.js <session jsonl>`.
- **Carry path:** `exo_memory/handback/<hand-back name>_evidence/carry.md`, committed on the branch.
- **Still open from D739:** the packet check at delivery for packets written after registration (graph.rs); mcp.rs register_graph description (A's); BUILDING.md "Writing a graph" packet shape (chair's).
