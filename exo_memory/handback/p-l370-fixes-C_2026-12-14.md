# L370 piece 4: the six fixes elsewhere (pane C, D, 2026-12-14)

Order: chair 16:38Z (Ledger D716), piece 4 of `exo_memory/loop/plan_graph_build_2026-12-14-D.md`; rebased at the chair's 16:48Z order. TIER prove it (routing).

**Branch `c-l370-fixes` at 16c110274, pushed, not landed. It is two commits on origin/main ccdf5a55b (Harmonia's landing):**
- 281bac290: the six fixes;
- 16c110274: fix 3's queued red ring (§3).

The ADDRESS_TABLE is untouched. 13 files changed (437 lines added, 20 removed) under `consonance/`; MAP.md is updated for main.rs, cut_at_handback.rs and lap_holders.rs.

## 1. The six fixes

| # | fix | where | red rows (new) |
|---|---|---|---|
| 1 | `latest_packet` accepts a record that begins with a whole graph label, so a pane woken mid-graph gets its packet's maps. | main.rs `latest_packet` | `l370_graph_fixes_tests::fix1_*` (2) |
| 2 | `boundary-check.js` counts `[graph:` arrivals at the head of a pane's user row as dispatches. | boundary-check.js `CHAIR` | 1 |
| 3 | The chain indicator reads `graph-red <lap> <from>→<to> -> Main [..]` as its own hop. Its actor is `graph`, never LIB. It points at orch "to replan", draws a red ring (`--graph-red`, app.css) on the chair's logo dot until a newer hop answers it, and closes the leg's outstanding dispatches as a ring does. | chain-indicator.js `readHop`, `readActor`, `chainView`, `dotLook` | 4, plus 1 after the amendment in §3 |
| 4 | `cut_before_dispatch` asks `cut_at_handback::dispatch_same_lap` (rule in §3). | cut_at_handback.rs `graph_label`, `last_graph_lap`, `dispatch_same_lap`; main.rs `cut_before_dispatch` | 7 + 1 wiring row |
| 5 | `deliveryStation` reads `graph-edge .. -> <letter> [` as the panes' station and `graph-red .. -> Main [` as the chair's. NotAttempted is refused inside the bracket. A further row pins both shapes against main.rs. | lap-row.js `deliveryStation` | 2 |
| 6 | The graph edge is counted, on the board and in the ledger (below). | main.rs `graph_delivery_row`, `drain_inboxes`, `chain_state_from`; lap_holders.rs `is_event_row`; chain-status.js `EVENT_CHAINS` | 4 + 5 + 2 |

**Fix 6 on the board.** `graph_delivery_row` is the one shape, beside `counted_ring_row`:
- `graph-edge <lap> <from>→<to> -> <letter> [<receipt>]: "<preview>"` for a pane;
- `graph-red … -> Main [..]` for a delivery into MAIN.

`drain_inboxes` writes it after the write, for a queued delivery whose text begins with a graph label.

**Fix 6 in the ledger.** The seam's `graph-edge` and `premise-disputed` rows are `stage:"chain"` rows with no holder. `lap_holders::EVENT_CHAINS`/`is_event_row` makes every baton reader skip them: `open_holders`, `lap_state`, `fanout_round` and `chain_state_from`. chain-status.js skips them in `openLaps` and the replay, and counts them per lap (`chainLaps(..).events`), so a lap with event rows is not marked damaged.

checked: `git diff --stat ccdf5a55b 16c110274` → 13 files changed, 437 insertions(+), 20 deletions(-)

## 2. Beyond the literal list, and why

- **The event-row skip (fix 6, ledger half) was not in the list.** Without it, the seam's `graph-edge` row breaks a graph lap at its last step.
  - That row has no holder. As the lap's newest chain row, it makes `lap_state` read `Open(None)` and `open_holders` read nothing.
  - So the end node's `call_librarian`, which needs "panes", is refused: "a lap that cannot say whose turn it is does not vote yes" (lap_holders.rs).
  - chain-status would also print the lap as MALFORMED and damaged.
  - Row: `lap_holders::tests::l370_a_newer_graph_edge_row_leaves_the_panes_holding_the_lap`.
  - O's hand_on writes exactly that row (`edge_row`, graph.rs on o-l370-handon 2561d3332), so this is live the moment both land.
- **The board shapes are mine.** The seam named only the label and the ledger rows, so fixes 3, 5 and 6 needed a board shape. It is fixed in one function. The direct path should call the same function: see §4, the open seam with O.

## 3. Decisions and residuals

**Same lap for a graph edge (fix 4).** "Same-lap holds" is implemented as follows:
- A chair dispatch keeps today's rule byte for byte: the "same lap" marker against the pane's last chair dispatch.
- A graph delivery holds when the pane's last graph delivery carried the same lap, or its last chair dispatch names that lap as a whole token in its head.
  - The chair writes "L370 (Ledger D716)", and a graph's lap is the ledger's.
- So the first edge into a pane that last worked another lap is cut as today when the pane is cold and large. Every later edge of the graph is not.
- A chair "L370 same lap" dispatch after a graph edge still reads against the chair's own last dispatch, so an edge never breaks it.
  - Row: `l370_a_chair_dispatch_keeps_today_s_rule_after_a_graph_edge`.

**The red ring and the receipt (fix 3), amended before landing.**
- The first form drew red only on a confirmed (`Received`) ring.
- MAIN is usually mid-turn, so the ring is queued, and the drain's row reads `DeliveredFromQueue`. The chip reads that as unconfirmed, as it does for a queued call_librarian, so it drew no red in the common case.
- The ring reports the gate, which is a fact whatever the receipt. So any written red ring now draws red, and only its arrow waits on a confirmed receipt. `NotAttempted` draws none.
- My own unlanded test was amended by name, red first.

checked: `node consonance/ui/chain-indicator.test.js` → 100 passed, 2 failed before the change; 101 passed, 1 failed after.

**What the chip does not draw.** It does not draw a green graph edge as a hop: the order named the red ring. A green edge still counts for lap-row's gate (fix 5).

## 4. Open: the seam with O's hand_on (o-l370-handon 2561d3332, ruled in at e3449e222)

**What meets.**
- O's messages begin `[graph:<lap> <from>→<to>]`, and the red ring `[graph:<lap> <from>→MAIN] RED — …`. `graph_label` parses both.
- O's `deliver` and `red` go through `cut_before_dispatch` and `gate_or_queue`. A queued edge or red ring is therefore counted by the drain in the one shape (`pane == MAIN_SID` picks `graph-red`).
- O's `edge_row` and `red_baton_row` are what §1's ledger skip expects.

**What does not meet yet.** On O's DIRECT path, when the receiving pane is idle, `deliver` and `red` write their own audit rows: `hand_on C: [graph:..] green [..] -> pane O delivered [Received]` and `hand_on C: [graph:..→MAIN] RED (..) -> Main delivered [..]`. lap-row's `deliveryStation` and the chip read neither.

**The fix.** After its delivered branch, each of O's two paths calls `crate::graph_delivery_row(to_main, lap, from, to, letter, &format!("{receipt:?}"), &pv)` through `chair_audit`. That is two lines in graph.rs, O's file. Whoever lands second can add them: me after O lands, or P at the merge.

inferred: until then, a graph edge delivered directly (not queued) does not count as a panes' ring for lap-row's gate. The red ring is unaffected: O writes the baton row itself and needs no gate.

## 5. Tests

**Runs.** Every run took a heavy-run hold at BelowNormal. Cargo was `cargo test --bin consonance -- l370 cut_at_handback lap_holders chain_state the_packet_is row5_ fanout_collect retire harmonia`, through `C:/consonance-scratch/c-l370/cargo-run.ps1`.

**JS** (lap-row.test.js, chain-indicator.test.js, chain-status.test.js and boundary-check.test.js):

| run | tree | result |
|---|---|---|
| red | 912d7bf23 + tests + stubs | lap-row 2 ✖, chain-indicator 95 passed 5 failed, chain-status 2 ✖, boundary-check 1 ✖ |
| green | 912d7bf23 + fixes | lap-row, chain-status and boundary-check exit 0; chain-indicator 99 passed, 1 failed |
| rebased | ccdf5a55b + 281bac290 | the same 3 exit 0; chain-indicator 100 passed, 1 failed |
| after the fix 3 amendment | 16c110274 | chain-indicator 101 passed, 1 failed |

**Cargo:**

| run | tree | result |
|---|---|---|
| red | first form | 100 passed, 18 failed |
| red2 | literal fixed (see Corrections) | 102 passed, 16 failed |
| green | 912d7bf23 + fixes | 118 passed, 0 failed |
| rebased | ccdf5a55b + 281bac290 | 126 passed, 0 failed |

The red set in red2 was exactly the new rows.

**Rows that are green at red.** Three new rows are guards that held before the change, and they were never seen red:
- `l370_a_graph_edge_from_another_lap_is_cut_as_today`;
- `l370_the_red_edge_s_baton_row_still_moves_the_holder_to_the_chair`;
- `fix1_a_record_that_only_quotes_the_label_is_not_a_packet`.

**The one chain-indicator failure** is "ADDRESS_TABLE still has exactly 2 rows". It also fails on origin/main.

checked: `git archive origin/main consonance/ui consonance/src-tauri/src/main.rs` into `C:/consonance-scratch/c-l370/base-main`, then `node consonance/ui/chain-indicator.test.js` → 96 passed, 1 failed, the same row.

**Not run.**
- No mutation run. Piece 4 is routing, not a gate. `is_event_row` sits inside the station gate, so its mutants belong to that gate's landing. They would be: drop the skip in each of `open_holders`, `lap_state`, `fanout_round` and `chain_state_from`. Each has its own row above.
- No live run: S3, after the rebuild.

**Gates.** Run on ccdf5a55b..16c110274:
- keyscan: hits {};
- names grep: 0;
- her/she on added lines: 0;
- push-gate: allow.

## Corrections
- My fix-4 wiring row first held the literal `"fn cut_before_dispatch("` above the real function in main.rs.
  - So `body()` found the test itself: the row passed for the wrong reason, and three `cut_at_handback_wiring_tests` failed.
  - Split with `concat!`, as the neighbouring rows are, and red was re-run (red2) before any implementation.
- Fix 3's first form drew red only on a confirmed ring. It is amended in §3.

BASE: C:\Users\nname\Desktop\lighthouse ccdf5a55b
SOURCES: exo_memory/loop/plan_graph_build_2026-12-14-D.md; exo_memory/loop/plan_graph_workchain_2026-12-14.md:74-100; handback/p-graph-read-C_2026-12-14.md; handback/p-l370-handon-O_2026-12-14.md; o-l370-handon 2561d3332 graph.rs; C:/consonance-scratch/c-l370/{js-red,js-green,js-rebased}.txt, cargo-{red,red2,green,rebased}.txt
NEXT: librarian route c-l370-fixes 16c110274 to the landing after O's hand_on, with §4's two calls added at that merge, when this ring arrives
