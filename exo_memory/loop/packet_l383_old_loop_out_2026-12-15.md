L383: the old loop's paths go, except the ones the graph runs on. P builds the Rust, B writes the words, Harmonia lands it with L381 (the attic), and his one restart installs both. It goes BEFORE L382's sinks hand on.
LAP: L383 — the old loop out (PARALLEL beside L381 and L382)
PARALLEL: "this has to start before t-180 hub" (2026-12-15, exo_memory/librarian/2026-12-15.laptop.md "05:5x")
TIER: prove it — seen at once: no; cheap to undo: yes
(The room's delivery and gates, COMMITTEE.md:90-92: test first.)

HIS WORDS, verbatim (librarian note, 05:4x-05:5x):
05:49 "also shouldnt we also make it so, once the graph works good, we remove the ability for the old loop to even work."
05:50 "yes remove the old paths completely unless they are still same ones we use for the graph"
05:51 "this has to start before t-180 hub"

THE MAP: exo_memory/loop/plan_retire_old_loop_2026-12-15.md (the table: what goes, what stays, with lines). Read it first; it is the spec. Its "Opens only after" line is overruled by his 05:51.

ORDER WITH L382 (the chair holds this):
- L382's builders keep building. E's read may hand on to O now: it is the graph carrying one real edge on the current exe BEFORE its fallback goes (the canary).
- The SINKS (A axle, O reflect, C desert) do not hand on until the new exe is in. Then they hand on through `hand_on` with no old path left, so the T-180 lap is the clean test.

P, the Rust (branch `p-l383-old-loop-out` from origin/main e7897d2fa; FILE OWNERSHIP: main.rs ADDRESS_TABLE and the two pane verbs' gates and their test mods, mcp.rs's descriptions of call_chair/call_librarian, graph.rs:150-160 and its tests, graph_register.rs validate only if (1) needs it):
1. Check, and pin by a test, that a one-node graph (root and sink, no edges) registers and its hand_on rings Harmonia. If validate refuses it, make it admit it.
2. ADDRESS_TABLE: row 4 (committee `call_chair` → MAIN) goes. Row 2 (committee `call_librarian` → Harmonia) goes as a PANE'S verb; `pane_call_librarian_exec` stays as the app's internal call (graph.rs:723). A pane calling either verb is refused, the refusal says "use hand_on: your lap's graph carries your hand-back", and it is posted to the board as today's refusals are.
3. graph.rs:154: no registered graph → refused, "no graph is registered for this lap: the chair registers one" (no call_chair fallback).
4. Rows 1, 3, 5, chair_inject and raise_pull are untouched.
5. Tests that pin the old rows (workchain_row_tests, harmonia_row_tests, graph.rs:1489-1490's pane-ring dispute route, and any grep finds) change at his word: list each by name and why in the hand-back. Grep first for other callers of a pane's call_chair/call_librarian (hooks, consonance/tools, dev/): stop and say if one is load-bearing.
RUN: `cargo test --bin consonance --no-fail-fast` in the background at BelowNormal under heavy-run.js (the changed language's full set: delivery touches many rows); report counts and the reds against the four standing ones.

B, the words (branch `b-l383-old-loop-words` from origin/main e7897d2fa; FILE OWNERSHIP: consonance/src-tauri/brief/BUILDING.md, brief/COMMITTEE.md, brief/core/*.md for builders and Harmonia, consonance/src-tauri/src/MAP.md rows for ADDRESS_TABLE and graph.rs):
- Every place that tells a builder to ring with call_librarian/call_chair now says `hand_on`, and that every lap has a graph (one node for a one-pane lap). Harmonia's core: the hand-backs arrive by the app's ring, labelled `[graph:<lap> →Harmonia]`.

Not in this lap: the chair's dispatch, the librarian's ring, the Third Place's ring, Harmonia's ring to the librarian.

USAGE: read files by section (grep, sed -n), never whole long files. Wait on cargo with a background run and its notification.

HAND-BACK: P → exo_memory/handback/p-l383-rust-P_2026-12-15.md; B → exo_memory/handback/p-l383-words-B_2026-12-15.md. Ring Harmonia with call_librarian (the old path still works on the current exe; it is the last time).
BASE: C:/Consonance/lighthouse e7897d2fa (origin/main)
SOURCES: C:\Consonance\lighthouse\exo_memory\loop\plan_retire_old_loop_2026-12-15.md · C:\Consonance\lighthouse\consonance\src-tauri\src\main.rs (16661-16679)
NEXT: Harmonia lands L381 + L383 together, then the librarian asks him for the one restart, when both hand-backs are in

AMENDED 06:0x by the librarian, so the landing reads against what was actually sent (the chair's 05:5x / 06:01 orders; pinned/main.md:50):
- The Rust went to O, not P (P was on L381): branch `o-l383-old-loop-out`. Items 1-5 above are O's.
6. ROOT DELIVERY (ruled in by the chair, 06:01; read_l382_start_2026-12-15.md §1): `register_graph` delivers each ROOT node's packet to its pane, labelled `[graph:<lap> →<node>]`, idempotent per (lap, node, digest), so a second registration of an unchanged file delivers nothing twice. Tests first; the full bin set (RUN above).
FALSIFIER (after the landing and his restart, the chair re-registers the L382 graph, blob 7df4dd70): the board shows exactly three deliveries, `[graph:L382 →axle]` to A, `[graph:L382 →reflectread]` to E, `[graph:L382 →desert]` to C, and NO chair_inject to A, C or E for L382. One chat packet to them, or a missing delivery, is red.
