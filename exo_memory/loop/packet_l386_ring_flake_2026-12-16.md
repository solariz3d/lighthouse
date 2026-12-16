# L386: the retired_ring_tests flake (test-only)

LAP: L384 (the LAP.md row; the ledger id is L386, a follow-on from L384's landing)
LEDGER ID: L386
TIER: prove it (concurrency) — seen at once: no (a flake shows about one parallel run in five, and rarely in a full run); cheap to undo: yes (test-only)
Graph: exo_memory/loop/graph_L386.json

## The ask, verbatim
- His, on the standing reds before the restart: "well what are the 2 failures fix those too before the restart" (exo_memory/librarian/2026-12-16.laptop.md, the 03:1x section).
- The librarian's ring, 11:08Z: "Still yours: the retired_ring_tests flake fix (test-only, distinct ring texts, x200 parallel as proof)". Its map is in the same file at the 04:1x section: "Round 2 landing read".

## What is known (the map)
- Row: `mcp::retired_ring_tests::a_committee_pane_s_call_librarian_refusal_is_posted_with_its_pointer` (consonance/src-tauri/src/mcp.rs:5447, assert at :5451, on 0e88f1e1d).
- Cause (Q's landing hand-back exo_memory/handback/p-l385-land-Q_2026-12-16.md §3, inferred, not instrumented): all four tests in the module ring with the one shared `const RING` (mcp.rs:5420). `refuse_retired_ring` (mcp.rs:864) posts through `board_push` (main.rs:2565), which drops an exact repeat by `dedup_key(pane, ts, text)` against a process-wide seen set (main.rs:2267, :2290). When two of these tests post in the same millisecond, the second test's pointer row is dropped.
- Figures (Q §3 table, harness C:/consonance-scratch/h-l385/flake.cjs, summary run1/flake.summary): the row alone, 40 runs: 0 red. The siblings on one thread, 150 runs: 0 red. The siblings in parallel, 400 runs: 79 red on the merged tree, 66 red on base. The whole module in parallel, 200 runs: 7 red. The call_chair pair (assert at :5436) collides the same way.
- Not in scope: the production dedup. In production one process holds one board. Changing board_push is a design question, not this lap's.

## The split (chair, by BUILDING.md "Whose plan", 8460a813f)
- **ringtexts — A.** A's last node (guards, L385) asserted on the call_chair holder rows, so A has the closest match. The job: give each of the four tests in `retired_ring_tests` its own ring text, keeping a hand-back-shaped pointer in each, and make each pointer assert look for its own test's pointer. Edit nothing outside that module except the MAP.md line. The proof: Q's harness (copy it into your scratch; don't edit Q's), run against your tree: (a) the two call_librarian siblings in parallel, 400 runs; (b) the two call_chair siblings in parallel, 400 runs; (c) the whole module in parallel, 200 runs. All must be 0 red. Also give the same harness's numbers on base 0e88f1e1d for (b), so the call_chair red is shown and not just inferred. Run them under heavy-run at BelowNormal. Also run `cargo test --bin consonance retired_ring_tests` once, normally.
- **same-text sweep — E (read only).** E's last node (portable, L385) was a whole-tree sweep. The job: find every other test in consonance/src-tauri whose sibling tests post the same text through `board_push` (or anything else that dedups on `dedup_key`) and assert on the row. For each: file:line, the shared text, and whether its assert can lose the row. Edit nothing. Your list goes to the librarian, and a hit becomes the next lap's map; it does not hold this landing.
- **None for B, C, O, P.** The fix is four string changes in one test module. A third cutter would share that module, and the sweep is the only other independent piece. **Q** is Harmonia and lands it.
- Order: A and E run in parallel, with no edge between them. Harmonia lands A's branch only. E's node is read-only and ends at Harmonia only to close the graph.

## The landing (Harmonia)
Merge A's branch onto main and run `cargo test --bin consonance retired_ring_tests` once. Re-run A's (a) and (c) once each with A's harness copy, then do the credential scan and push-gate. No full cargo set: this is a test-only change to one module (full-suite-once-per-train). Ring the librarian.

You may refuse with a reason.
OWNERSHIP: A: consonance/src-tauri/src/mcp.rs (the retired_ring_tests module only), consonance/src-tauri/src/MAP.md (one line), its scratch, its hand-back, exo_memory/map/A.md. E: its hand-back and exo_memory/map/E.md only.
HAND-BACKS: A exo_memory/handback/p-l386-ringtexts-A_2026-12-16.md. E exo_memory/handback/p-l386-sweep-E_2026-12-16.md. Each adds its map line in exo_memory/map/<letter>.md. A adds a code-map line in consonance/src-tauri/src/MAP.md.
USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
BASE: <your own worktree> 0e88f1e1d4f43ea69390b17fdedd277e30bee402 (origin/main. Name the worktree in your hand-back; branches a-l386-ringtexts and e-l386-sweep)
NEXT: each node hand_on when its hand-back is committed; Harmonia lands A when both sinks are green
