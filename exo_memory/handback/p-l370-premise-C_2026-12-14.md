# L370 piece 5: a builder's dispute of the hub's premise reaches MAIN (pane C, D, 2026-12-14)

**The orders:**
- chair 16:53Z (Ledger D716): piece 5 of `exo_memory/loop/plan_graph_build_2026-12-14-D.md` (:27, the seams :15-17), taken from A;
- chair 16:54Z: two corrections. The row carries `"lap"`, and a held fanout ring must still reach MAIN at once.

TIER prove it, with mutants on the detection.

**Branch `c-l370-premise` at f17a0d354, pushed, not landed.** It is two commits on `c-l370-fixes` 16c110274:
- c3982c193: the back-edge;
- f17a0d354: the lap `hand_on` can name (§3).

The ADDRESS_TABLE is untouched. MAP.md has a new file row (`premise.rs`) and a "what it does" row.

checked: `git diff 16c110274 f17a0d354 --stat` → 5 files changed, 417 insertions(+), 1 deletion(-) (MAP.md, main.rs, premise.rs new, chain-status.js and its test)

## 1. What it does

A pane's ring may carry one line that begins with the field `premise_disputed:` followed by text. So may the hand-back file the ring points at. Either way, the app routes the dispute to MAIN at once, as its own message and its own count, apart from the ring. This holds in today's loop and in a graph lap alike.

| step | where |
|---|---|
| **Detection.** The first line outside a ``` fence that begins with the field (leading whitespace allowed) and has text after it. The note is capped at 400 characters. A mention mid-line, a `>` quote, a fenced example, an empty field or another case is not a dispute. | `premise::disputed` |
| **The hand-back file.** The ring's own text is read first. If it has no dispute, each hand-back it points at is read in turn, from the hand-back folder of the app's checkout, by NAME only. A name with anything outside `[A-Za-z0-9._-]` is dropped, so `handback/../x.md` names nothing. Files over 1 MB are skipped. | `premise::handback_names`, `from_handbacks` |
| **The lap** (correction 1). In order: the lap the ring names, if the ledger shows it open; else the newest open lap the panes hold (`holder_satisfies(.., "panes")`, so fanout counts); else the newest open lap; else `none`. The lap's age is its newest BATON row, so an event row never makes its lap the newest. `hand_on` passes its registered graph's lap (§3). | `premise::dispute_lap`; main.rs `route_premise_on` |
| **The ledger row.** `{"lap","stage":"chain","chain":"premise-disputed","from","note","at"}`, the seam's shape with the lap. It is an event row: `is_event_row` (piece 4) makes every baton reader skip it, and a row pins that the panes still hold the lap after it. | `premise::row`; main.rs `route_premise_on` |
| **Into MAIN.** `[pane:<letter>] premise_disputed (<lap>): <note>` goes through `gate_or_queue`. It wears the system's `[pane:` label, so MAIN's reply slot (`RING`, reply-slot.js:116) reads it as a ring and never as the keeper's words. | `premise::message`; main.rs `route_premise_on` |
| **Counted.** On the board, in one shape: `premise-disputed <lap> <letter>→MAIN -> Main [<receipt>]: "<preview>"`. The route writes it on a direct delivery; `drain_inboxes` writes it, after the write, for one that waited (`premise::of_message`, which a pane's own ring starting with the field does not match). On the ledger, `chainLaps(..).disputes` counts the rows per lap, apart from `events` and from replans (critique 4's "counted apart"). | `premise::board_row`; main.rs `drain_inboxes`; chain-status.js |
| **Both doors, before their own delivery** (correction 2). `pane_call_chair_exec` routes after its delivers-nothing checks and BEFORE `fanout_collect_at`, so a round that holds the ring (`FanoutStep::Held`) never holds the dispute. `pane_call_librarian_exec` routes before its own door. Both orders are pinned by rows. | main.rs |

A ledger row that cannot be written is said on the board, and the message still goes. If MAIN is not awake, that is said on the board with `NotAttempted`, and the ledger row stands.

## 2. Tests: red first

| run | tree | result |
|---|---|---|
| JS red | chain-status.test.js + its new row, stub | pass 183, fail 1 (the new row) |
| JS green | + `disputes` | pass 184, fail 0 |
| cargo red | stubs in premise.rs + the rows | 129 passed, 14 failed: exactly the new rows |
| cargo green | c3982c193's code (before refinement) | 143 passed, 0 failed |
| cargo red2 | HEAD main.rs + the lap-hint row only | 143 passed, 1 failed (`the_route_writes_the_ledger_row_then_goes_to_main_through_the_door`) |
| cargo green2 | f17a0d354 | 144 passed, 0 failed |

checked: `C:/consonance-scratch/c-l370/cargo-{pred,pgreen,pred2,pgreen2}.txt`, `js-pred.txt` → the counts above

The filter in each cargo run was `l370 cut_at_handback lap_holders chain_state the_packet_is row5_ fanout_collect retire harmonia`, at BelowNormal under a heavy-run hold. The 7 cargo warnings are the pre-existing ones (main.rs 9105, 21759, 22017, 549, 6097; cochlea.rs ×2), none in my hunks.

Three new guard rows were green at red, because the stubs answer None:
- `a_mention_is_not_a_dispute`;
- `an_event_row_opens_no_lap`;
- `a_pane_s_own_ring_is_not_the_back_edge`.

The mutants below show they bite.

**Mutants on the detection** (`premise.rs`; harness `consonance/tools/mutant-harness.js`, rows in `C:/consonance-scratch/c-l370/premise.mutants.js`, scored by `premise::tests`; pre-flight green 14/0):
**applied 15 / caught 15 / NOT APPLIED 0**, 0 survived, 0 no result. The live premise.rs is unchanged.

| rows | what each mutant does |
|---|---|
| #1-5, `disputed` | a fenced line counts; a fence never closes; an indented field is missed; an empty field disputes; a note at the cap is cut |
| #6-9, `handback_names` | an empty stem is a name; any character is a name (traversal); another extension is a name; a pointer twice is read twice |
| #10-12, `dispute_lap` | a named lap wins though it isn't open; the panes' lap isn't preferred; an event row makes its lap the newest |
| #13-15, `of_message` | the back-edge needs no colon; no letter; no lap |

checked: `C:/consonance-scratch/c-l370/mut-premise.txt` → "c-l370-premise mutants: 15 listed · 15 killed · 0 survived · 0 no result · 0 not applied", "live consonance/src-tauri/src/premise.rs unchanged: true"

Not run:
- No mutants on main.rs's wiring. Its rows are source-order pins, and the order asked for mutants on the detection.
- No live run. The app needs a rebuild, and the first live dispute is the check.

## 3. Decisions, and what would change them

- **Its own message, even when the ring goes to MAIN too.** On `call_chair` the ring already reaches MAIN, so a direct delivery shows the dispute twice: once as the back-edge, once inside the ring. I kept it uniform because the order asks for "its own counted back-edge", and a held ring must not hold it. What would change my mind: the chair finding the double render costs it a turn. The fix would then be to skip the message (keeping the row and the count) when `fanout_collect_at` returns Deliver.
- **The lap for a graph lap** (f17a0d354). A ring names no lap, so the ledger's is used. In a graph lap, two open laps held by the panes (a fanout lap and a graph lap) cannot be told apart from the ledger. So `route_premise_on(app, letter, text, Some(lap))` takes the registered graph's lap, and `route_premise` is `route_premise_on(.., None)`.
- **The hand-back file is read from the app's checkout** (`repo_root()`, the Desktop lighthouse). A hand-back that so far lives only in a worktree is found there only through the `-ring-` copy panes already write. The ring's own text is always read, so the sure door is to put the line in the ring.
- **`none` when no lap is open.** The row still carries the key, so ledger-union's [lap, stage, at] never sees a lapless row. chain-status lists no lap named `none` (only laps with a baton row are listed).
- **Removed while writing:** a `..` check in `handback_names`. It could not change any answer, because the character filter already drops `/` and `\`. A guard no test can tell from its absence reads as present (mutant #7 is the traversal row).

## 4. Owed outside my files (O's and the hooks')

1. **`hand_on` (graph.rs, O's).** A graph lap's hand-back reaches the app through `hand_on`, not a ring, so it needs one call. After the hand-back file check in `hand_on_exec` and before the gates: `crate::route_premise_on(app, &letter, handback, Some(<the registered graph's lap>))`. `handback` is a repo path, and `handback_names` reads it when it contains `handback/` (an absolute path with backslashes does not; a residual). It is the same kind of debt as piece 4's §4: owed at the merge, by O or by whoever lands second.
2. **Found, not fixed: reply-slot.js `RING` (:116) has no `graph:`.** O's red ring `[graph:<lap> <from>→MAIN] RED — …` into MAIN is therefore classified as a keeper turn by the chair's reply slot. It is not my file and not my piece. The fix is to add `graph:` to that alternation, with a row.

## Corrections

- My first design sent the back-edge only when the ring did not itself reach MAIN. The 16:54Z correction 2 (a held ring must not hold it) made the uniform rule simpler and right, and it is what shipped.
- I first wrote this file's diff stat as "425 insertions(+), 3 deletions(-)", without running the command. I corrected it from `git diff 16c110274 f17a0d354 --stat` before the commit.
- I changed a wiring row of my own, before landing (`the_route_writes_the_ledger_row_then_goes_to_main_through_the_door`, now read on `route_premise_on`), for the lap hint. Red first: red2 above.

BASE: C:\Users\nname\Desktop\lighthouse 16c110274
SOURCES: plan_graph_build_2026-12-14-D.md:15-17,:27; research/consonance_as_graph_2026-12-14.md:180-183; mcp.rs call_chair/call_librarian; main.rs pane_call_chair_exec, pane_call_librarian_exec, fanout_collect_at, drain_inboxes; lap_holders.rs; reply-slot.js:116; o-graph.rs hand_on_exec (O's copy); cargo-{pred,pgreen,pred2,pgreen2}.txt; js-pred.txt; mut-premise.txt
NEXT: librarian route c-l370-premise f17a0d354 to the landing after c-l370-fixes and O's hand_on, with §4's call added at that merge, when this ring arrives
