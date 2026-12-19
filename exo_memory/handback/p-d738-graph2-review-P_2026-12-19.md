# Hand-back D738 graph2-review (pane P, D, 2026-12-19)

VERDICT: GREEN

I read O's branch `d738-graph2-O` at c3f0d1948, off 86dabb251. I could not make the late node or the root-packet check lie, by any of the packet's routes or by four more of my own. The BoardRoom race is gone under a parallel run, and the new test catches the old name. What I did find are **test gaps, not code faults**: three refusals in `extend_at` that no row of O's pins (a lap with no baton row, green carried across two extensions, a changed `base`), and one whose O row did not run under the mutant (a changed `land_gates`). My probes pin all four. They are offered as a patch below. They are not on O's branch, so landing O's branch alone lands correct code with those four unpinned. TIER: an adversarial read. No file outside my evidence folder changed.

## The packet's attacks, each by test

My probes are 16 test rows appended to O's `graph::tests` in a throwaway worktree (`C:/consonance-scratch/p-d738-g2probe`, detached at c3f0d1948). They are additions only. checked: `git -C …/p-d738-g2probe diff c3f0d1948 --numstat` → `201 0 graph.rs`. The patch is `…_evidence/probes.patch`, and the rows alone are in `probes.rs`. Final run: `cargo test --bin consonance -- graph::tests` (run4.sh) → **124 passed, 0 failed** (108 of O's and older rows, plus my 16).

| attack (packet) | probe row | result |
|---|---|---|
| change a node that is already **green** | `p_changing_a_node_already_green_is_refused_and_writes_nothing` (n1 green, its `allow` changed) | refused "node n1 changed", no ledger or registry row |
| change a node that is **running** | `p_changing_a_node_that_is_running_is_refused` (n2 root-delivered, not in; its packet changed) | refused "node n2 changed" |
| add a **cycle** | `p_a_cycle_among_added_nodes_is_refused` (n2→n4→n5→n4, n3 still the sink) | refused by the schema: "cycle" |
| cycle back through a registered node | `p_a_cycle_back_into_a_registered_node_is_refused` (n2→n4→n1; the file itself parses, control asserted) | refused "goes into registered node n1", nothing written |
| add an **unreachable** node | `p_added_nodes_no_root_reaches_are_refused` (n4⇄n5, no edge from a root) | refused "reached from no root" |
| a lap **not open** (no baton row at all; O tests filed) | `p_a_lap_with_no_baton_row_is_not_open` | refused "it is not open" |
| after **Harmonia has the ring** | O's `an_extension_after_the_pass_is_rung_is_refused`, plus mine below | refused |
| after the ring went to **MAIN** (Harmonia asleep), through the real `pass_once` | `p_after_the_pass_rang_main_because_harmonia_was_asleep_an_extension_is_refused` | `Passed::Main`, MAIN rung once, then the extension is refused "the pass's one ring went out already" |
| the ring under the *first* file, the extension of the *second* | `p_after_the_pass_rang_under_the_first_file_a_second_extension_is_refused` | refused (the marker is read through `digests_of`) |
| a new edge out of a **sink** already green | `p_a_new_edge_out_of_a_sink_already_green_is_refused` | refused "already handed on green" |
| green across **two** extensions | `p_green_is_carried_across_two_extensions` | n1's green under file 1 reads green under file 3 |
| a node delivered under the old file hands on after the extension | `p_a_hand_on_prepared_after_an_extension_runs_the_new_edge_out_of_its_node` | `prepare` takes the new registration and runs n2→n3 and n2→n4 |
| changed `base` / `land_gates` | `p_an_extension_that_changes_base_is_refused`, `p_an_extension_that_adds_land_gates_other_than_the_default_is_refused` | refused, each naming its key |
| 12: a packet **outside the repo** | `p_parse_refuses_a_root_packet_outside_by_absolute_or_dotdot_path` (`C:/…`, `/etc/passwd`, `../x`, `a/../../x`) and `p_a_root_packet_whose_directory_is_a_junction_out_of_the_checkout_is_named` (a junction mid-path, the file behind it real) | absolute and `..` are refused at parse (`graph_register.rs:66-80`); the junction is named "resolves outside the checkout" |
| 12: a packet that is a **directory** | `p_a_new_root_whose_packet_is_a_directory_is_refused_and_writes_nothing` (via an extension's new root) | refused "is a directory, not a file", nothing written |

**The race I came looking for is closed, and closed by the existing order.** I read `hand_on_exec` (graph.rs:1179-1290). A hand_on's claim is held from before its gates until after `finish`, and that includes the pass's ring (`unclaim(&key)` follows `finish`; O's older row at graph.rs:2474 pins "released after the ring"). So an extension cannot slip in between a last sink's green row and the pass's ring: `extend_at` sees the claim in `flying` and refuses. inferred, from reading, not by an interleaving test: the lock order IN_FLIGHT → JOIN in `extend_at` cannot deadlock. Nothing under JOIN takes IN_FLIGHT (grep: IN_FLIGHT is used only in `claim`, `unclaim` and `extend_at`).

**Other ledger readers.** checked: `grep '"digest"' graph.rs` → every reader of a graph-edge row's digest (lines 507, 564, 579, 633) goes through `digests_of`. checked: `grep graph-edge` over consonance/ → lap-row.js:919 reads board text, not ledger digests, and lap_holders and chain-status list graph-edge as an event. The extension row moves no baton.

**A chair that has gone fresh can still edit the graph.** C's fresh node is what makes the late node necessary. checked: graph-write-gate.js:130 admits only session_id == MAIN_SID, and `fixed_seat_respawn_fresh` (main.rs:12775) respawns under the same `sid`. So a fresh chair is still MAIN_SID.

## Mutation: O's suite, against mutants O did not run

My harness is `…_evidence/mutate_p.js`, one mutant at a time, restored in `finally`. It ran under heavy-run at BelowNormal (run3.sh, run4.sh). Results are in `mutants_p.txt` and `mutants_p_Q1Q2.txt`.

| mutant | O's and older rows | my probes |
|---|---|---|
| Q1 `base` change not checked | **survive** (122 passed) | killed by `p_an_extension_that_changes_base_is_refused` |
| Q2 `land_gates` change not checked | **survive** | killed by `p_an_extension_that_adds_land_gates…` |
| Q3 registered path not checked | survive | survive. **Equivalent:** `lap_of_graph_path` (graph_register.rs:107) pins the path to `exo_memory/loop/graph_<lap>.json`, so it cannot name another file |
| Q4 a lap with no baton row passes | **survive** | killed by `p_a_lap_with_no_baton_row_is_not_open` |
| Q5 `digests_of` follows one hop only | **survive** | killed by `p_green_is_carried_across_two_extensions` |
| R1 BoardRoom back to one folder per process | the new row FAILED 3 of 3 parallel `mcp::` runs | — |

So O's "23 of 23 killed" is true of O's set, but the set left four refusals unpinned. The code under each is right, by these probes. **For Harmonia:** applying `…_evidence/probes.patch` onto O's branch at the land pins them (graph.rs only, 201 added lines, `git apply` clean against c3f0d1948). That is Harmonia's call. It is outside my allow-list, and it would add 16 rows to the named cargo `graph` run.

## 4, the BoardRoom race

checked (run2.sh, `CONSONANCE_SCRATCH` set to my own folder): `cargo test --bin consonance -- mcp::` ×3 in default parallel, and ×1 with `--test-threads=32` → each **199 passed, 1 failed**. The 1 is `d476_review_c_tests::a_third_place_ring_…`, failing at mcp.rs:5650 "control: the gate refuses a pointer with no file at the checkout root". It is the same row O names. Its own comment (mcp.rs:5638) marks it "RED ROW … no fix", so it was red before this lap. Leftover `mcp-board-room-*` folders after the four runs: `ls … | grep -c` → **0**. Varied rather than repeated: R1 put the old name back, and the new row went red 3 of 3. So the green is the fix, not luck.

## Sharp edges (not lies, so not HOLD)

1. **A second extension needs the first extended file committed.** `extend_at` reads the registered version back with `git cat-file blob`, and registration hashes without `-w`. My first double-extension probes failed, "cannot be read back from git … commit a graph before registering it", until the fixture committed between the extensions. The refusal is loud and the tool description says it. A chair that registers uncommitted is refused at the next extension, not before. `hash-object -w` at registration would remove the edge. O's call.
2. **An extension re-checks every root's packet, the old ones too.** An old root's packet moved after delivery blocks a late node. It is loud, and rare.
3. **`BUILDING.md` "Writing a graph" does not mention `extend: true`.** O said so too. Nobody in this lap owns it.

## Corrections, mine

1. My first 4 probe failures were my fixtures, not O's code. Two cycles gave the old sink an out-edge (refused for "no sink" before the cycle check), and two double extensions did not commit between them. Fixed and re-run → 14 of 14, then 16 of 16. probes.log keeps the first run.
2. A bulk `sed` renaming my probe lap ids also rewrote one of O's rows in the probe tree (D985 → D983 at graph.rs:3140). I caught it by `grep … | uniq -d` before the next build, put it back, and confirmed the diff against c3f0d1948 is `201 0` (additions only). O's own lap ids D960-D986 overlapped my first picks. My base and land_gates probes now use D9001 and D9002.
3. For run3 I chained `heavy-run --status` and `--run` in one command, against my own rule (check the locks, then act separately). The status showed no hold and both slots free. Later runs kept them apart.

## Left out, and why

- No interleaving test of IN_FLIGHT/JOIN (the same call O made). The claim-across-ring order is pinned by O's older source-shape rows. The deadlock reading is inferred.
- I did not re-run O's 23 mutants. O's `runs.md` records them, and I varied with mine instead.
- The D476 row: not mine and not this lap's, and untouched.

## On disk, left running

Nothing running, and no heavy-run hold (each run went through heavy-run and ended). On disk:
- my review worktree `C:/consonance-scratch/p-d738-graph2-review` (branch `d738-graph2-review-P`; this hand-back, its evidence and my map line);
- the probe worktree `C:/consonance-scratch/p-d738-g2probe` (detached, uncommitted probes; remove after the land, or keep if Harmonia applies the patch from it);
- logs `C:/consonance-scratch/p-d738-g2review-ev/` (probes*.log, mcp_par1-3.log, mcp_t32.log, mut_*.log, graph_all.log, ts*/ empty scratch roots).

I built into O's `C:/consonance-scratch/o-d738-target`, as O offered. It is still there for the land.

My carry: `…_evidence/carry.md`, for Harmonia to copy to `pinned/P.md`. This is my last node in D738; ui handed back earlier.

BASE: C:/consonance-scratch/p-d738-graph2-review 86dabb251
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d738_step2_2026-12-19.md · C:/consonance-scratch/o-d738-graph2/exo_memory/handback/p-d738-graph2-O_2026-12-19.md · C:/consonance-scratch/o-d738-graph2/exo_memory/handback/p-d738-graph2-O_2026-12-19_evidence/mutate.js · C:/consonance-scratch/p-d738-g2probe/consonance/src-tauri/src/graph.rs · C:/consonance-scratch/p-d738-g2probe/consonance/src-tauri/src/mcp.rs · C:/consonance-scratch/p-d738-g2probe/consonance/src-tauri/src/graph_register.rs · C:/consonance-scratch/p-d738-g2probe/consonance/src-tauri/src/test_scratch.rs · C:/consonance-scratch/p-d738-g2probe/consonance/hooks/graph-write-gate.js · C:/consonance-scratch/p-d738-g2probe/consonance/src-tauri/src/main.rs (fixed_seat_respawn_fresh, MAIN_SID) · C:/Users/nname/Desktop/lighthouse/exo_memory/map/README.md
NEXT: Harmonia land D738 when the last of fresh-review, trim2-review, graph2-review, ui and tools is handed on
