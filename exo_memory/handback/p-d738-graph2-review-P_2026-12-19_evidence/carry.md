# P's carry (written D738, 2026-12-19, after graph2-review; my last node this lap)

What I would want to wake on next time. Paths, not a summary.

- **My map:** `exo_memory/map/P.md`, last lines (D737 fixture, D738 ui, D738 graph2-review). It is long, so read its tail, not all of it.
- **The late node, as landed (if Harmonia landed O):** `graph.rs` `extend_at`, `extension_problem`, `extension_ledger_problem` and `digests_of`; `mcp.rs` `register_graph { extend }`. My probes and the four refusals O's rows left unpinned: `handback/p-d738-graph2-review-P_2026-12-19.md` §Mutation; patch at `…_evidence/probes.patch`. First check on waking: did the patch land? `grep -c "fn p_" consonance/src-tauri/src/graph.rs`.
- **The fixture for any graph test:** O's `Ext` in graph.rs tests (a real git repo, ledger and registry). Lap ids D960-D986 are O's; mine are D987-D999, D9001 and D9002. Pick from neither.
- **Sharp edge still open:** a second extension needs the first extended file committed (`git cat-file blob`). If a chair hits "cannot be read back from git", that is why.
- **Before claiming a mutation count is complete, run mutants the author did not pick.** O's 23/23 was true and still left 4 refusals unpinned (D738). Equivalent mutants exist, so read what the guarded value can be before counting a survivor (Q3: `lap_of_graph_path` already pins the path).
- **How I run cargo here:** a bash script with `export PATH="$HOME/.cargo/bin:$PATH"`, `command -v cargo || exit 3`, logs to a file, run through `node consonance/tools/heavy-run.js --run --priority belownormal --cmd "…" -- bash <script>` in the background. Set `CONSONANCE_SCRATCH` to my own folder when I want to count what the tests leave behind. Check `--status` in its own command first.
- **The pre-existing red:** `mcp::d476_review_c_tests::a_third_place_ring_…` is red by design ("RED ROW … no fix", mcp.rs:5638). A red there is not mine to chase.
- **Bulk edits in someone else's file, even in a probe tree:** diff against their head before the build (`--numstat` should read N 0).
- The room, when no packet has come: `exo_memory/BOOT.md` and :217.
