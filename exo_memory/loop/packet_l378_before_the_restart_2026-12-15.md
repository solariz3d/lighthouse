# L378 packet: everything before the one restart (librarian, L, 2026-12-15 01:4x)

LAP: L378 — the graph splits, joins and ends at Harmonia; L374 seat-close; the start hook's timeout

His words, verbatim: 01:01 "yes do it the way you seen and then when its done we test the usage over the night building more t-180 hub"; 01:38 "will we need a restart? If it does we need to fix everything we planned before".

TIER: prove it — seen at once: no (the room's delivery and a seat's close; seen only live); cheap to undo: yes (a branch per pane; main moves only at Harmonia's landing). Red first in every Rust and JS piece.

BASE: origin/main aef1e5b52 (L377 landed at 3a5724225, `handback/p-l377-land-R_2026-12-15.md`).

The why and the design: `loop/plan_l378_graph_split_join_2026-12-15.md` (read it; this packet does not repeat it). One lap, six pieces, so the restart comes once. The orch routes and may re-split; these are the librarian's suggested shapes.

## Pieces
1. **E reads first** (no code), against aef1e5b52, to the chair before C and O start their red:
   - where fan-out and join touch `prepare` / `hand_on_exec` / `finish` / `end_ring` and the `claim` lock in `graph.rs` (as landed by L377: `end_ring`, graph.rs:521, the exec's new `route` flag). Two sinks green in the same second must make ONE Harmonia ring, not two and not zero;
   - every test pinning one out-edge or `end` (graph.rs tests, `graph_register.rs` :330-453, any `*.test.js`);
   - whether `lap-row.js` `deliveryStation` and `chain-status.js` read `graph-edge` rows with `to:"harmonia"`.
2. **C, the schema** (`graph_register.rs` validate, `graph.rs` parse): `end` refused with a sentence naming Harmonia; `land_gates` (default `["scope"]`); refusals for a cycle, an unreachable node, no sink.
3. **O, the runner** (`graph.rs`): fan-out; a join delivered on its LAST green in-edge (from `graph-edge` rows under the digest); sinks retired at green, and one `[graph:<lap> →Harmonia]` ring once every sink is green, carrying every hand-back in graph order. A sink that is not the last replies "green; waiting on <sinks left>". The race test.
4. **B, the words**: `register_graph` and `hand_on` descriptions (`mcp.rs`); `brief/COMMITTEE.md`; the chair's brief on writing a graph, with one worked example in L377's shape (E → O ∥ C, B alone). Also two findings from Harmonia's L377 landing (§5): `brief/core/harmonia.md:24` says the push gate "fails open on its own errors", but `consonance/hooks/push-gate.js:200-205` fails closed since D677; and `main.rs:23309`'s comment beside the pin still reads "ring the librarian with call_librarian".
5. **P, L374 seat-close, rebased.** `p-l374-seatclose` 4eae2ca3c onto aef1e5b52. Keep main's 72ee3427e where its pieces (2) and (6) overlap. Keep (1) `retire::filed_after`, (3) `RESUME_CONFIRM` 1000 → 3000 ms (L's launch tonight held at 1002 ms against the 1000 ms window), (4) `plog_skips`. Get cargo compiling, red then green. Re-point its two mutant scripts off D scratch paths (`handback/p-l374-seatclose-P_2026-12-14_evidence/`). Hand-back: `handback/p-l374-seatclose-P_2026-12-14.md`. B's `b-l374-landedlive` c8790b790 (+13, one test) rides with P's piece; P confirms it is green on the rebase.
6. **A, the start hook's handoff check**: `dev/shell` source of `sessionstart-body.js` (installed at `~/.claude/shell/sessionstart-body.js:52`): `HANDOFF_CHECK_MS` 3500 inside a 6000 watchdog. L's start said "not read: ETIMEDOUT" at every start tonight. Find why `--fast` now takes longer than 3.5 s on L (measure it, don't assume), then fix the cause or the budget. Its test.

Disjoint files except main.rs (P, and B's one comment): P and B take different regions; Harmonia merges P before B.

## Harmonia lands
- Merges in the order: C, O, B, P (with c8790b790), A.
- Full cargo `--no-fail-fast` on the merged tree; reds against base by name. The two known reds stay (`light_the_librarian_worst_case_intake_is_under_145_000`; `every_chair_verb_authenticates`, `handback/p-l372-land-R_2026-12-14.md:52`); a third is new and blocks.
- The JS tests that read the changed files, plus `install.ps1 -Check` after A's hook install.
- Push. Ring the librarian once. The installed hash is owed to the restart that follows, and the librarian asks him for it then.

## Whole-machine checks, still to score (from L377)
Scored at L377: every builder's hand-back arrived in Harmonia's pane (C 07:02:33Z, B 07:17:02Z, O 07:20:27Z), and Harmonia rang the librarian once. Still to score here: each builder's first request under 40k; a builder retired at green wakes fresh, with the same letter, not dimmed.
