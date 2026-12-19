# O's carry (written 2026-12-19, D, at D738 graph2's hand-back)

What I would want to wake on next time. Paths, not a summary.

## Where my code lives
- `consonance/src-tauri/src/graph.rs`: hand_on, joins, the pass (D735/D736), and since D738 the late node: `digests_of`, `extend_at`, `extension_problem`, `extension_ledger_problem`, `extend_row`, `root_packet_problem`, `still_registered`. The section header "THE LATE NODE" says the rules.
- `consonance/src-tauri/src/graph_register.rs` is E's (the strict schema and `register_at`). I call `parse`, `blob_of`, `real_git`, `lap_of_graph_path` and never edit it unless a packet allows it.
- `consonance/src-tauri/src/mcp.rs` `register_graph` (search `RegisterGraphArgs`): `extend: true` → `graph::extend_graph_here`; otherwise `graph::root_packets_here`, then `register_graph_here`.

## How I build and test here (each of these cost me a retry)
- cargo is not on the bash PATH: `export PATH="$HOME/.cargo/bin:$PATH"`. heavy-run.js exits 0 when it cannot start its program (E's D738 tools item), so read the log, not the exit code.
- Own target dir: `CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target` (a warm one; reuse it, under 2 min a build).
- Logs go to `C:/consonance-scratch/o-<lap>-logs/`; read `grep -E "FAILED|test result"`.
- The graph-write hook refuses any Bash command naming a registered graph file, even `git show`. Read it with the Read tool.
- A junction in a test: `cmd /C mklink /J` with BACKSLASH paths; remove the link alone before the scratch folder (the G2 delete hook refuses a tree holding one).
- The mutation harness I reuse: `C:/consonance-scratch/o-d738-logs/mutate.js` (one mutant at a time, restored in finally, a filter per mutant).

## Standing reds that are not mine
- `mcp::d476_review_c_tests::a_third_place_ring_the_digest_gate_refuses_does_not_post_its_words_to_the_board`: red on base 86dabb251 and on mine ("control: the gate refuses a pointer with no file at the checkout root", mcp.rs:5639). It has been red since 1b0da2db1. Its owner is whoever takes the digest gate next.

## Open threads
- The late node refuses a new edge OUT of a node already handed on. If the chair needs one (n1 green → n4), it is a gate run at extension time, not a ledger trick: see the hand-back's "Left out".
- BUILDING.md "Writing a graph" does not yet say `extend: true`; the tool description does.

## The general forms I keep re-learning
- In a race test, assert the invariant (one ring), not one interleaving's outcome (D736).
- Before building a batch item, grep whether it is already in base (D738: item 13's test had landed at 4907bd3d9, and item 14's map line at O.md:753).
