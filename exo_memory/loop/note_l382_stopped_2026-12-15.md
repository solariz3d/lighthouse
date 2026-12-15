# L382 stopped at his 05:53 word: where each node stands (chair, L, 2026-12-15 05:5x)

His words: 05:53 "STOP HUB WORK IF ITS IN MOTION, WE NEED TO USE THE GRAPH ROUTING TO TEST, NOT THE CLASSIC PACKETS".
The graph `exo_memory/loop/graph_L382.json` is registered (blob 7df4dd70). Its roots were dispatched by chair_inject (classic), and that is what he stopped. Nothing handed on, nothing pushed to main, O never started. The ledger row L382 is held by the chair.

| node | pane | state, checked by the chair |
|---|---|---|
| axle | A | `a-l372-axle` 5f141e8 = origin, tree clean, no edit made; red re-seen on L (5 tests, 4 not ok); worktree `C:\Consonance\t180-wt-axle` |
| desert | C | `c-l376-desert` 0e39420, local only, 1 commit on origin 0174a3c ("set times hold exactly at their anchor heights", sky.js); tree clean; desert test 12/12; stills, CHANGELOG line and hand-back not written; worktree `C:\Consonance\t180-wt-desert` |
| reflectread | E | WIP note at its graph hand-back path `exo_memory/handback/p-l382-reflectread-E_2026-12-15.md` (6027daba0, blob fe9f2422 matches disk); stopped after `solar_carpark.js:453-466`; no worktree |
| reflect | O | not started; O is now on L383 (the Rust) |

Findings for the re-run:
- `register_graph` refuses a lowercase lap id in the file name (`graph_register.rs:114`); the librarian's `graph_l382.json` was renamed to `graph_L382.json` (f0d9f2a4f).
- A: a read-only Bash command naming `graph_L382.json` (`node -e require`) was refused by a PreToolUse hook as a rewrite; the Read tool opened it.
- E's WIP note sits at the node's hand-back path; when the node is re-delivered, E amends it there.
- Whether the registered graph (blob 7df4dd70) can be re-used for the re-run, or must be re-registered, is the librarian's read of how a graph lap starts in graph.rs.
