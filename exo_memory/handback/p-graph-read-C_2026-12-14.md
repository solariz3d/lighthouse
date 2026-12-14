# p-graph-read-C, 2026-12-14: L366 S0, the graph design read against the live code (C, read only)

LAP: L366 S0. Order 10:52:57Z. Pane C, machine L. stopped at: nothing (holding after the L365 changelog).
BASE: C:\Consonance\lighthouse 7a780a09f (`git rev-parse --short=9 HEAD` → 7a780a09f).
Read: the plan whole (`exo_memory/loop/plan_graph_workchain_2026-12-14.md`, 64 lines), then the code by section (sed -n and grep only). No build, no suite, nothing written but this file.

**The short answer.** Most of the plan stands. Four places are wrong as written, and each needs a decision before S2:

- **(a) The graph file becomes a second address table that any pane can edit.** As planned, the claim that "the pane cannot pick the destination" (plan :22) is not true.
- **(b) The ADDRESS_TABLE cannot hold a `hand_on` row.** Its shape and its tests forbid a pane-to-pane edge (main.rs:15569-15589, :24232-24237).
- **(c) gate.rs and trailer.rs are not edge gates.** The reusable checks are the digest gate, the map gate and the lap gates.
- **(d) A red gate's replan is refused.** While the panes hold the baton, MAIN's replan dispatch hits the chair-inject lap-holder refusal (mcp.rs:583), and a graph edge never moves the baton (lap-row.js:886-918).

Details below, each with path:line.

## 1. Where `hand_on` fits beside `pane_call_chair_exec` and the ADDRESS_TABLE

- **The executor fits beside the others, as a fourth sibling.**
  - `pane_call_chair_exec` (main.rs:18042-18087) and `pane_call_librarian_exec` (main.rs:18122-18174) are the template. Each refuses a caller with no mount letter (:18043, :18123) and takes its one destination from `address_row`. It writes the system label `[pane:<letter>]`, gates on `gate_or_queue`, writes with `inject_to_pane` and takes a receipt.
  - A `hand_on_exec(app, from, handback_path)` would do the same, with its destination taken from the graph instead.
  - The MCP side is a new `#[tool]` in mcp.rs beside `call_chair` (mcp.rs:700) and `call_librarian` (mcp.rs:944). Its args are `{ handback }`, with no target, the same "narrow by the verb's own shape" argument that mcp.rs:816-818 makes for `call_chair`.
- **This design is wrong here: the ADDRESS_TABLE cannot express the edge.**
  - A row is `(from_seat, verb, to: &'static str)` (main.rs:15569-15573), and every `to` is a fixed session: MAIN_SID or LIBRARIAN_SID (main.rs:15575-15589).
  - The table's own header names pane-to-pane as topology by absence: "no seat→pane for anyone but the chair" (main.rs:15561-15562).
  - Two tests pin this: `assert_eq!(ADDRESS_TABLE.len(), 4, "a fifth row lands with its own tests")` (main.rs:24232), and `all(|r| r.to == LIBRARIAN_SID || r.to == MAIN_SID)` (main.rs:24237).
  - `hand_on`'s destination is a pane letter chosen per lap. So it is a new kind of edge, the first pane→pane write that is not the chair's. It is not "the graph picks it, just as the ADDRESS_TABLE does" (plan :22).
  - Honest options:
    - a row `{committee, hand_on, to: GRAPH}`, with a sentinel and the two tests rewritten; or
    - leave the table alone and give `hand_on` its own guard, with tests that say it is the one verb whose destination comes from a file.
  - I'd take the second: the table's rows stay what its tests say they are.
- **This design is wrong here: the graph file is a second address table, and it is writable by every pane.**
  - Plan :16 puts it at `exo_memory/loop/graph_<lap>.json` in the working tree. Every pane writes exo_memory files with Write or Edit, so a pane can edit the edge out of its own node, and "the pane cannot pick the destination" (plan :22) fails.
  - Today's table cannot be edited by a pane, because it is compiled into the exe (main.rs:15575).
  - Fix, for S2: MAIN registers the graph with a chair-only, token-gated verb, which records the file's digest. `hand_on` refuses a graph whose digest differs, or whose lap is not open (the lap check is in §3). The digest machinery already exists: `digest_gate_at` (mcp.rs:3431).
  - A PreToolUse deny on writes to `graph_*.json`, as tier-gate does for packets, is a second belt. It is a discipline boundary only, the same honest limit mcp.rs:861-874 states.
- **Running a gate's command from the graph file adds a code-execution path.**
  - Plan :16: "A gate is one command that runs". Whoever writes the file chooses what the app executes. This is the same writability problem as above, and the digest pin fixes it too.
  - The app runs at High priority (priority.rs:11, `SetPriorityClass(HIGH_PRIORITY_CLASS)`). A child it starts with no priority flag runs at Normal (CreateProcess gives Normal unless the parent is Idle or BelowNormal), and heavy-run refuses `--priority normal`.
  - So a test file run as a gate would run at Normal, under none of the heavy-run lock's rules:
    - priority belownormal;
    - nothing while an EXCLUSIVE HOLD stands;
    - never in a tree being mutated.
  - Fix: a gate command is a name from E's fixed list (plan :51), never a free string, and anything heavier than a file read goes through `heavy-run.js --run --priority belownormal`, gated on its exit code. I broke an exclusive hold twice on 2026-12-14 by chaining a run after the status check; an app-side runner must not repeat that.

## 2. How `chair_inject_exec` delivers, and can a graph edge deliver the same way

**The chain, in order (main.rs:17841-17955):**
1. `resolve_pane` (:17844).
2. `chair_target_guard` (:17850; defined :15598-15612): never MAIN, never a human, and only roles on ADDRESSABLE_SEATS (main.rs:15547).
3. The withdrawal directive (:17865).
4. The label `[chair:MAIN] ` (:17894).
5. `with_interrupt_note` and `with_order_note` (:17895-17896); then `with_send_stamp`.
6. The capture-length receipt is taken before the write (:17900).
7. `hold_for_pending_cut` (:17906; defined :17552): a pane with a hand-back cut pending gets nothing until the cut resolves.
8. `cut_before_dispatch` (:17910; defined :17509).
9. `gate_or_queue` (:17914; defined :14085), the inbox. Nothing renders into a pane that is not idle; dialogs hold.
10. `inject_to_pane` (:17919; defined :15129), with the native door first.
11. `await_receipt` and `chair_audit`.

**Yes, an edge can deliver the same way, with steps 2 and 6-11 reused unchanged.** Three things key on the `[chair:MAIN]` label and would quietly behave differently for `[graph:<lap> <from>→<to>]`:

- **Newest order wins.** `supersedes` is `msg.starts_with(ORDER_TAG)` (main.rs:14361-14362, ORDER_TAG main.rs:14358). A graph delivery is therefore queued behind the pane's turn, not Esc-cut into it. That is correct for a hand-on (it is not an order), but it should be written down as intended. Don't add `with_order_note` to it.
- **The intake's repo maps.**
  - `latest_packet` finds the packet a seat wakes on by `body.starts_with("[chair:MAIN]")` (main.rs:3629-3640).
  - A pane that wakes or resumes mid-graph would get no "map of what you are about to change" for a graph-delivered packet.
  - Fix: `latest_packet` also takes `[graph:`, with a row in its tests (main.rs:3797-3838 are the existing rows).
- **The same-lap exception in the cut before dispatch.**
  - `cut_before_dispatch` reads the lap from `msg.split("[chair:MAIN]")` (main.rs:17518, through `cut_at_handback::marked_lap`, cut_at_handback.rs:303).
  - With a graph label it reads nothing, so `same_lap` is false and a cold, large pane is cut before every edge. That may be what you want, but it is a decision.

**The hand-back cut does not run on a hand-on unless it is added.**
- `cut_at_handback_after_ring` is called only from `pane_call_librarian_exec` (main.rs:18166), not from `pane_call_chair_exec`.
- `hand_on` must call it after a delivered ring, or the plan's "panes kept warm with nothing on the graph" (plan :42) gets worse, not better.
- `at_ring` needs a `handback/….md` pointer in the text (cut_at_handback.rs:70-85). A hand-on carries one by construction (plan :17), so it fits.

**A queued edge needs its own count row.**
- A queued `call_librarian` is marked by `Inbox::mark_ring` (main.rs:18151) and counted on delivery as `counted_ring_row` (main.rs:14640). chain-status.js reads that exact row shape (the comment at main.rs:18162-18163).
- A graph edge needs the same, with its own shape, or the edge is not on the board when it is delivered from the queue. Plan :20 requires that it is.

## 3. Which existing gates an edge can reuse as a command that runs

| gate | where | reusable on an edge? |
|---|---|---|
| **digest gate** | `digest_gate_at(text, repo)`, mcp.rs:3431 (the call site is mcp.rs:1012-1013, off the async thread) | **Yes, as is.** It finds the `exo_memory/handback/<packet>_<date>.md` pointer in the text, refuses a file that does not exist, and stamps `git hash-object`. That is plan :16's "file-exists check, the digest". It also gives the next node the digest of what it reads. |
| **map gate** | `map_gate_at(text, mode)`, mcp.rs:4079 | **Yes, the nearest thing to a scope check.** It refuses source files created or deleted since the ring's `BASE:` with no MAP.md change. It is not plan :16's `git diff --stat` scope: that check does not exist yet and is E's to write (a path allow-list per node against `git diff --name-only BASE..HEAD`). |
| **lap gate** | `tier-gate.js decideLap` :307 and `dispatch-gate.js lapDecision` :290, reading one ledger (lap-gate.mutants.js header :6-9) | **Yes, as a precondition, not an edge check.** `hand_on` should refuse when the graph's lap is not in the open set (`lap-open.js openSet`), as these two refuse a packet or an order for a closed lap. |
| **tier gate** | `tier-gate.js decide` :177, a PreToolUse deny on writing a packet with no TIER line | **At graph-write time, not on an edge.** It gates a packet file's authoring. The graph validator (`graph-check.js`, plan :51) should require every node's packet to pass `decide`, so a node cannot run an untiered packet. |
| **private-folder refusal** | `points_into_private`, mcp.rs:28 | **Yes, and it must be.** A hand-on carrying a pointer into private/ must be refused exactly as `call_librarian` refuses it. |
| **trailer.rs** | `trailer_gate`, `policy`, trailer.rs:207-224; its verbs are only ChairInject, CallChair and CallLibrarian, trailer.rs:50-54 | **No, and the plan drops it on inner hand-ons anyway (plan :41).** It checks one thing: is the last line a `NEXT:` hand-off. That is a check on the message's shape, not its content, so it is not an executed check in the research's sense (plan :7). |
| **gate.rs** | gate.rs:1-4: "the ask-first gate … A pull below the chair's threshold drops … otherwise it becomes a GateCard the human Approves or Denies" | **No. This design is wrong to list it (plan :46).** It is a queue for a human's click with a rate cap (RATE_CAP 6 per 15 s, gate.rs:11-12), not a check that runs, and it holds no actuator by design (gate.rs:1). An edge routed through it would wait for a click, which is the hub turn the graph exists to remove. |
| **seal gate** | `seal_gate`, mcp.rs:2310 | Maybe, for a sealed node, and only if a graph lap carries sealed tasks. Not needed for S2. |

The registered falsifier's seeded defect (plan :58) asks for two checks:
- **A wrong figure in a hand-back.** No existing gate catches this. The digest gate proves that the file exists and is unchanged, not that it is right. Only a node-specific test command catches it, so S3's seeded-defect run measures E's commands, not anything reused here.
- **A diff outside its scope.** The planned scope gate (`git diff --name-only BASE..HEAD` against the node's allow-list) catches it.

## 4. What breaks

- **lap-row's baton (P-ONE-STATION).**
  - The station gate: `required_station` puts `chair_inject` at "chair" and `call_librarian` at "panes" (mcp.rs:828-834). The rule itself is `lap_holders::station_allows` (lap_holders.rs:124), and the D621 per-lap form is lap_holders.rs:214.
  - lap-row moves the baton only after a ring of the right station landed since the baton's last move (`gateVerdict`, lap-row.js:930-940). It recognises a delivery only by four board row shapes (`deliveryStation`, lap-row.js:886-918): `call_chair -> Main [`, `call_librarian X -> LIB [`, `chair injected (chair: …) -> <sid>`, `QUEUED -> <sid>`.
  - A graph edge's row is none of these, so lap-row cannot see it.
  - **The break: a red gate's replan is refused.** In a graph lap the panes hold the baton throughout. When a gate goes red, the app rings MAIN (plan :21), and MAIN replans with `chair_inject`. That is refused: "OUT OF TURN — a lap is open and the chair is not the holder" (mcp.rs:583).
  - Fix: on red, the app itself appends the lap-row row that moves the holder to chair, with `--by panes`, after its ring to MAIN lands. lap-row's `deliveryStation` also learns the graph rows' shape, with a test. Otherwise every red gate is a hand-run `lap-row.js` (mcp.rs:861-874 names that as the way out).
  - The end node's `call_librarian` still needs "panes" (mcp.rs:828-834), which a graph lap holds, so that leg works as is.
- **The SOURCES and NEXT gates on inner hand-ons.**
  - The SOURCES gate is a PreToolUse hook whose matcher lists `call_librarian|call_chair|chair_inject` (dev/shell/install.ps1:403-406). The second reader is registered on `call_librarian|call_chair` but Excluded today (install.ps1:396-400).
  - A new MCP tool named `hand_on` is in neither matcher, so both gates drop off inner hand-ons with no change, as plan :41 wants. trailer.rs has no `hand_on` verb (trailer.rs:50-54), so the NEXT gate drops off too.
  - What is lost with them is real:
    - the SOURCES gate's check that the cited file was opened in the turn;
    - the second reader's same-turn note (install.ps1:443), already off while the second reader is Excluded.
  - The digest gate (§3) keeps part of the first. Nothing keeps the second, which is the plan's intent.
  - Both stay on the end node's `call_librarian` (plan :41) with no change.
- **The cut.** Covered in §2: `hand_on` must call `cut_at_handback_after_ring` (today only main.rs:18166 does), and `cut_before_dispatch`'s same-lap exception never fires for a graph label (main.rs:17518).
- **boundary-check.**
  - It counts dispatches that left the room only from board rows matching `const CHAIR = /^\s*\[chair:/` (boundary-check.js:99, filtered at :161).
  - Its own header already names this gap: "a pane-to-pane handoff — all left the room and NONE of them appear. The denominator is a floor" (boundary-check.js:60-62).
  - Every graph edge would be invisible to it, so a graph lap reads as fewer dispatches and boundary-check reads greener than the room is.
  - Fix: count `[graph:` arrivals as dispatches (CHAIR becomes `/^\s*\[(chair|graph):/`), with its rows and mutants. Plan :20's "posts it on the board" is necessary but not enough, because the tool reads the receiving pane's user row, not a post.
- **Smaller, for S2's tests:**
  - `chain-indicator.js` reads `^call_chair -> Main \[` (main.rs:18037-18038). A graph's red ring to MAIN should use its own row shape, or the indicator credits it to the librarian.
  - `address_table_tests` (main.rs:24232-24237) must be left alone or rewritten on purpose (see §1).

## What I would carry into S1's picture

The loop against the graph is sound where the plan says it is. The same delivery path carries an edge unchanged (main.rs:17850, :17906-17919). The digest gate and the lap gate are ready to reuse. The four "wrong as written" points are (a)-(d) at the top. Each fix is one decision plus a few lines; none needs a redesign.

**Falsifier for this read:** wrong if any of these holds at 7a780a09f:
- the ADDRESS_TABLE test at main.rs:24232 does not assert length 4;
- `latest_packet` (main.rs:3629) finds a packet that does not start with `[chair:MAIN]`;
- `cut_at_handback_after_ring` has a caller besides main.rs:18166;
- lap-row's `deliveryStation` (lap-row.js:886) recognises a row shape besides the four named;
- `boundary-check.js`'s CHAIR regex counts anything but `[chair:`;
- gate.rs runs a check without a human click.

Pane C, machine L.
