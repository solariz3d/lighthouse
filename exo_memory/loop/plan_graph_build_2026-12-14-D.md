# Plan: build the rest of the graph today (librarian, D, 2026-12-14 10:4x)

**His words:** 10:34 "what about the rest of the graph infrastructure"; 10:35 "we need to build the whole plan today like rn".
**What this overrides:** `plan_graph_workchain_2026-12-14.md` "After the swarm" put G2 (the runner) last, "only if hub turns still bind". His 10:35 builds it now. The research's numbers stand as the measure, not as a gate.
**Already built (L368, Harmonia, on main or landing):** G1 small cores, G3 fresh sessions, fanout, the one lander.
**Masters to read before building:** `plan_graph_workchain_2026-12-14.md` :17-45 (the design) and :74-100 (C's amendments, which are binding); `research/consonance_as_graph_2026-12-14.md` :142-211 (the adversarial read); `handback/p-graph-read-C_2026-12-14.md`. Line numbers in those files are from before L368; read the functions by name in today's main.

**SOURCE: what produces the cost, and what limits it.** Hub turns between inner steps (the chair reads, routes, rings) and re-read context. Limits: the ADDRESS_TABLE's meaning must not change (C §1, amendment b); a pane must never pick its own destination; every gate is a fixed name, never a free command; anything heavier than a file read runs through `heavy-run.js --run --priority belownormal`.

## The seams, fixed here so the pieces can run in parallel

- **The graph file** `exo_memory/loop/graph_<lap>.json`:
  `{ "lap": "D7xx", "base": {"<repo path>": "<sha>"}, "nodes": [{"id": "n1", "pane": "C", "packet": "<path>", "handback": "<path>", "allow": ["<path glob>", ...], "tests": ["<test file>", ...]}], "edges": [{"from": "n1", "to": "n2", "gates": ["digest", "scope", "tests"]}], "end": "n3" }`.
  `end`'s node rings the librarian (or Harmonia lands, then rings). No edge for a case means replan.
- **The gate runner interface:** `run_gate(name, ctx) -> { ok: bool, name, out: String }`, where ctx = the graph, the edge, the from-node and its hand-back path. Unknown name → `ok: false`, "no such gate".
- **The delivery label:** `[graph:<lap> <from>→<to>]`. It is not an order: queued behind the pane's turn, never Esc-cut, no `with_order_note`.
- **The lap.jsonl row shapes:** `{"lap","stage":"chain","chain":"graph-edge","from","to","gates":[...],"ok":bool,"at","by":"app"}`; on red, the existing chain row handing the holder to `chair` with `"by":"panes"`; and `{"stage":"chain","chain":"premise-disputed","from":"<pane>","note","at"}`.

## Pieces (the chair routes; my suggestion in brackets)

| # | Piece | TIER | Depends on |
|---|---|---|---|
| 1 | **Registration.** A chair-only, token-gated verb `register_graph(path)`: validates the schema above, records its digest (the existing digest gate), refuses if the lap is not open. A PreToolUse deny on any write to `exo_memory/loop/graph_*.json` after registration (the second belt). | prove it (a gate) | the seam only [B] |
| 2 | **`hand_on(handback)`**, a pane verb: reads the registered graph (refuse if its digest changed or the lap closed); finds the edge from this pane's node; runs its gates through piece 3; green → deliver the next node's packet with the label, post the board, write the graph-edge row, and retire the sender as a delivered hand-back does (`cut_at_handback_after_ring` and the L368 retire); red or no edge → ring MAIN with the gate output, write the red row that moves the baton to the chair. Its own guard and tests; ADDRESS_TABLE untouched (amendment b). | prove it | 1's schema, 3's interface (stub until merged) [O] |
| 3 | **The gates,** a fixed compiled list: `digest`, `map`, `lap` (precondition), `private` (the private-folder refusal), `scope` (new: `git diff --name-only BASE..HEAD` against the node's `allow`), `tests` (the node's `tests` through heavy-run). Each with a red-first test and mutants. | prove it (gates) | the interface only [E] |
| 4 | **The six fixes elsewhere** (amendment's list): `latest_packet` accepts `[graph:`; `boundary-check.js` counts `[graph:`; the chain indicator draws a graph red ring; `cut_before_dispatch`'s same-lap exception learns the graph label (same-lap holds); lap-row's `deliveryStation` learns the graph row shapes; the graph-edge row is counted. | prove it (routing) | the seam only [C] |
| 5 | **`premise_disputed:`** A pane's hand-back or ring may carry `premise_disputed: <text>`; the app routes it to MAIN as its own counted back-edge (row shape above), in a graph lap and in today's loop alike. The research's critique 4 (:180-183): two-way correction needs its own door. | prove it | the row shape [A, after 6] |
| 6 | **The shared core** (L's 06:4x ruling): `brief/core/shared.md` holds the block builder.md, librarian/core.md and harmonia.md each copy (A's diff: builder.md :1-47 = librarian core :1-47, 5,036 B); `seat_core` puts it in front of each seat's own block; the copies are removed. A test: every seat's assembled core still matches its pre-change bytes except the dedupe (byte-stable prefix: the prefix starts at byte 0, B's review). gen-consumer ships it by C's dir row. | prove it (intake) | none [A] |
| 7 | **Small ones:** GATES.md's chained pre-run line becomes two commands (L's 06:4x ruling (2)); the hub process added to the heavy profile's `games` so `--wait-game` sees it (ruling (3); a settings change on each machine, with a backup, written down for L). | just do it | none [A, with 6] |
| 8 | **Fixed-seat live retire:** the chair and the librarian respawn fresh at lap close the way Harmonia's `start_harmonia_lap_close_watch` does, instead of only at the next launch. | prove it | Harmonia on main [O, after 2, or another seat] |
| 9 | **The pill count and the fresh mark:** on the L handoff's queue (:85-86) with no definition on disk. Asked of him; not routed until he says what they are. | — | his word |

**Landing (P, one train or two):** 6+7 first (independent), then 1 → 3 → 2 → 4 → 5 → 8. Full JS set and cargo at the end, compared against base row by row, as this morning.

## The test that it works (S3, after the rebuild)

One small real lap runs as a graph after Consonance is rebuilt and the seats respawn: two nodes and an end, one gate red on purpose (the seeded wrong figure, caught only by a node's own `tests`), so both the green path and the replan path run live.

## Falsifier (from the workchain plan :57-66, kept)

The graph is not earning its place if, over D's window after the rebuild, price-weighted tokens per landed change are not at least 30% under the S0 baseline (L365's 10 merges, about 9.3 M input-equivalents each), or hub turns per landed change exceed 12.95. Since L368 already takes most of the saving, the graph's own share is read by comparing graph laps with fanout laps in the same window.
