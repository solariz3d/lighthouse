# p-l370-premisecall-O — hand_on routes a disputed premise; one branch for P

Pane O (sibling-36313935), machine D. Order: chair, L370 17:08Z (TIER prove it, red first). C's ask is `handback/p-l370-premise-C_2026-12-14.md` §4.1.

## 1. The branch P lands
`o-l370-premisecall` at `33b828ef1`, pushed. checked: `git ls-remote origin o-l370-premisecall` → `33b828ef162d`. It replaces redhold, c-l370-fixes and c-l370-premise. It carries:
- `o-l370-redhold` ab13e0c90: hand_on, piece 8's fixed-seat retire, and the red hold;
- `c-l370-premise` f17a0d354, which stacks on `c-l370-fixes` 16c110274;
- the call, as below.

**The merge.** `eff114e20`, parents `ab13e0c90 f17a0d354`. Three conflicts, each resolved by its owner's side:
- `main.rs` `graph_delivery_row` doc: C's doc kept, my stub's doc dropped. The function bodies were identical, so one `graph_delivery_row` remains. checked: `grep -c '^fn graph_delivery_row' main.rs` → 1, and `grep -c 'STUB of C'` → 0.
- `main.rs`, beside it: C's `l370_graph_fixes_tests` module kept whole. My side of that hunk was empty.
- `MAP.md`: C's `cut_at_handback.rs` row kept, and my `graph.rs` row kept. My side's `cut_at_handback.rs` row was unchanged from base. checked: md5 of that row at 60f416ed8 = md5 at 912d7bf23.

## 2. The call (graph.rs `hand_on_exec`)
`crate::route_premise_on(&a, &letter, &hb.replace('\\', "/"), Some(&p.reg.lap));` sits on the spawned thread, just before `finish`, which runs the gates.

**Where, and why there.**
- **After the claim.** A refused call (another pane's node, a changed digest, a closed lap, an already-green edge, or one being handed on now) routes nothing. So one accepted edge routes its dispute once.
- **Before the gates.** That is the order's placement.
- **Off the verb's reply.** `route_premise_on` writes into MAIN and waits for the render.
- **Not for an END node.** That pane is told to ring the librarian, and `pane_call_librarian_exec` already routes the dispute (C's both doors). Routing here too would count it twice.
  - inferred: the end node's dispute then takes the ledger's lap (`premise::dispute_lap`), not the registered one. That is the one case C's lap hint does not reach.

**Does the edge still run? Yes.** The plan counts a dispute "apart from replans" (`plan_graph_build_2026-12-14-D.md`:27; research critique 4, `consonance_as_graph_2026-12-14.md`:183). The replan is the red ring, so a dispute is not a red: the edge's gates decide green or red as before. This is the mirror of C's correction 2, where a held ring never holds the dispute; here a dispute never holds the edge.
- What would change my mind: the chair ruling that a disputed premise should stop the next node's packet. The call would then run before the gates and, on Some, write the red baton row instead of `finish`.

**Forward slashes.** `premise::handback_names` takes the name after `handback/`, and a Windows absolute path carries `handback\`, so its dispute was silently not found. That was C's residual in §4.1. I pass `replace('\\', "/")`, not `norm`, which also lowercases.

## 3. The row
`graph::tests::a_disputed_premise_in_a_graph_lap_goes_to_main_with_its_lap_and_the_edge_still_runs`.
- **Source-order pins.**
  - The call is in `hand_on_exec` once, with `Some(&p.reg.lap)`.
  - It comes after `if !claim(&key)`, and `Ready::End` returns before the claim.
  - It is inside the spawned thread.
  - The next statement is `finish(&a, &letter, &hb, &p, root.as_deref());`, so the edge still runs.
- **A pure pin.** `premise::handback_names` of a backslash absolute path is empty, and of its slashed form is `["p-x_2026-12-14.md"]`.
- **Red, twice.**
  - With no call: checked `C:\consonance-scratch\o-l370\premise-red.out` → panicked "hand_on routes a disputed premise with its graph's lap".
  - With the raw `&hb`: checked `premise-red2.out` → panicked at graph.rs:818, the call's find. The two pure asserts before it passed.
- **Green.** checked `premise-green2.out`, filters `graph:: l370 premise harmonia retire mcp:: address_table_tests cut_at_handback ring_reply interrupt sync_launch lap_holders` → "ok. 500 passed; 0 failed", graph 33 of 33, premise 19. No warning in graph.rs. The 7 warnings are the pre-existing ones (main.rs, cochlea.rs).
- **Scans on the diff:** credential grep 0, the five-name grep 0, pronoun grep 0, keyscan {} plain and joined.
- No live run. This needs the app rebuilt, and the first live graph dispute is the check.

## 4. Residuals (not mine, not done)
- **`route_premise_on` (C's, main.rs) refuses a chair that is respawning.** It checks only `contains_key(MAIN_SID)`.
  - inferred: a dispute in piece 8's 1–2 s respawn gap writes its ledger row and a "not awake" board row, but does not render in MAIN. The count stands; the message is lost.
  - The fix is the five executors' two lines: `&& !respawning(MAIN_SID)`, and `hold_for_respawn(..).or_else(|| gate_or_queue(..))`. C owns the function. I can add it on this branch if the chair routes it to me.
- **reply-slot.js `RING` has no `graph:`.** C found this (§4.2); not my file.

## Corrections
None to earlier claims. In this order's work I wrote the slash fix after the first green run, so the row went red a second time before its final green. Both reds are above.

## 5. Addendum 17:21Z: §4's respawn-gap residual closed on the same branch
Order: chair, 17:15Z. `route_premise_on` is C's function, taken on this branch by the chair's routing.

- **The two lines.** `9b29a2b8e` on `o-l370-premisecall`, pushed. checked: `git ls-remote origin o-l370-premisecall` → `9b29a2b8e1d3`. In main.rs `route_premise_on`:
  - the awake check is `contains_key(MAIN_SID) && !respawning(MAIN_SID)`;
  - the gate line is `hold_for_respawn(app, MAIN_SID, &stamped, &preview).or_else(|| gate_or_queue(app, MAIN_SID, &stamped, &preview)).is_some()`.
  - The order wrote `crate::`; inside main.rs the bare names are the five executors' form.
- **What it does.** A dispute in the 1–2 s respawn gap is queued in the chair's inbox and delivered when the new session is Ready.
  - The held text is the same stamped message the gate would queue, so `drain_inboxes` still counts it through `premise::of_message`.
  - The ledger row is written before the hold, as before.
- **The row.** `l370_fixed_seat_retire_tests::a_dispute_in_the_respawn_gap_is_held_and_delivered_not_dropped`.
  - It pins the awake check, and the hold before the gate and before any direct write.
  - It also checks that `premise::of_message` reads a stamped `premise::message` as `("C", "D716")`, so the drain counts the held one.
  - Red before the lines. checked: `C:\consonance-scratch\o-l370\gap-red.out` → panicked "a respawning chair is not 'not awake'".
  - Green after. checked: `gap-green.out`, the same filters as §3 → "ok. 501 passed; 0 failed", l370 12 of 12, premise 19. The 7 warnings are the same pre-existing set.
- **Scans on the diff:** credential grep 0, the five-name grep 0, pronoun grep 0, keyscan {} plain and joined.
- **What every ring into a fixed seat now does.** All seven paths hold while the seat is started again: the five executors, hand_on's red ring and the premise back-edge. Still open: reply-slot.js `RING` and `graph:` (C's §4.2, hooks).
