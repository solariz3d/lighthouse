# Plan: the old loop's paths go, except the ones the graph runs on (librarian, L, 2026-12-15 05:5x)

His words, verbatim: 05:49 "also shouldnt we also make it so, once the graph works good, we remove the ability for the old loop to even work."; 05:50 "yes remove the old paths completely unless they are still same ones we use for the graph".

**Opens only after** L382 (the first T-180 graph lap) passes its falsifier, plus one more graph lap: two runs, not one lucky night. If L382 fails, the graph goes, not the loop (`loop/plan_l381_first_t180_graph_2026-12-15.md` "Measured").

## The map (checked 05:5x at lighthouse main, `consonance/src-tauri/src/main.rs:16661-16679` ADDRESS_TABLE, `graph.rs`)

| path | used by the graph? | ruling |
|---|---|---|
| row 1, librarian `call_chair` → MAIN | yes: lib → orch, how a lap opens | KEEP |
| row 2, a pane's `call_librarian` → Harmonia (the verb) | no: the graph's sinks ring Harmonia BY THE APP, through the same exec (`graph.rs:723` `crate::pane_call_librarian_exec`) | the pane's VERB goes; `pane_call_librarian_exec` stays as the app's internal call |
| row 3, Third Place `call_librarian` → librarian | not the work loop | KEEP |
| row 4, a pane's `call_chair` → MAIN (inner hand-backs) | no: a red edge reaches MAIN by its own door (`graph.rs:803-829` `fn red`, `ring_door` / `gate_or_queue` / `inject_to_pane`); a dispute by `route_premise_on` (`graph.rs:653`) | GOES |
| row 5, Harmonia `call_librarian` → librarian | yes: the graph's end | KEEP |
| the chair's dispatch (`chair_inject`) | yes: the chair dispatches the roots | KEEP |
| `raise_pull` (a pane raises a hand on the board) | not a ring; the one way a builder asks mid-work once row 4 goes | KEEP |
| `graph.rs:154` fallback: "this is not a graph lap — ring the chair with call_chair" | the old loop's escape | CHANGES: no graph registered → refused, "the chair registers one" |

## What the lap does
1. Every lap registers a graph, a one-pane lap as a one-node graph (root and sink). The schema already allows it; check that `graph_register.rs` validate admits a single node with no edges.
2. Rows 2 (as a pane verb) and 4 come out of ADDRESS_TABLE; a pane calling either is refused with "use hand_on", and the refusal is posted (as today's refusals are).
3. The fallback text at `graph.rs:154` changes as above.
4. Words: `brief/BUILDING.md`, `brief/COMMITTEE.md`, the builder cores, and MAP.md lose the old ring and name `hand_on` as the one way back.
5. Tests: the address-table rows' own tests (`workchain_row_tests`, `harmonia_row_tests`, the premise routing via a pane's own ring at `graph.rs:1489-1490`) change at his word; say which and why in the hand-back.

## Open, to check when it opens
- Who else calls `call_librarian` / `call_chair` from a pane today (hooks, `consonance/tools`, the briefs' examples): grep before building.
- A dispute raised in a ring today routes through the pane's own `call_librarian` (`graph.rs:1489-1490`); after this it is only `premise_disputed:` in a hand-back through `hand_on`.

TIER (when packeted): prove it — the room's delivery and gates (COMMITTEE.md:90-92).
