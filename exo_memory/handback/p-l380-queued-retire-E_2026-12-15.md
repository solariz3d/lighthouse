# L380, E: a queued hand-back retires its builder (finding 4, built)

Packet: `exo_memory/loop/packet_l380_build_E_2026-12-15.md` (b25e9d3f7). TIER: prove it. Seat: pane E (builder), on L.

## What landed on the branch

- Branch `e-l380-queued-retire` off BASE 57cb82309, one commit **6365e4345**, pushed.
  - checked: `git ls-remote origin e-l380-queued-retire` → `6365e434574bb569e4a9b4e9baa6232c2e5e63ed`.
  - checked: `<data>/push-gate.jsonl`, the row at 2026-12-15T10:35:20.279Z for session a2122153 → `"decision":"allow"`, scanning the worktree below.
- Worktree: `C:\Users\zackn\AppData\Local\Temp\e-l380-queued-retire` (OS temp; `scratch_dir` is unset in `~/.consonance.json`, so `scratch.js` resolves to it). Cargo target: `C:\consonance-scratch\e-l380\target`, copied from the idle `a-l325/target` (same Cargo.lock, untouched since 10-25).
- Files: `consonance/src-tauri/src/main.rs` only (+84 −2). Only the bodies of `pane_call_chair_exec` and `pane_call_librarian_exec` changed, plus `mod retire_wiring_tests`. No CHANGELOG change (the repo tracks none) and no MAP.md change (the code-map line is below).

## The change, and which way and why

**Retire on the queued arm**, timed from the ring, and only when the ring is found in the destination's inbox.
- `pane_call_chair_exec`: inside `if let Some(queued) = hold_for_respawn(..).or_else(|| gate_or_queue(..))`, a read of `Inbox.0` for a queued item whose text is `msg`. If found → `retire_after_ring(app, letter, ring)`, the pane's own ring, as on the delivered and held arms.
  - It does not call `mark_ring` here: the drain counts a marked ring as a `call_librarian` hand-back row (main.rs drain, "COUNTED here, on delivery"), and that row would be wrong for a ring to the chair.
- `pane_call_librarian_exec`: the existing `mark_ring(dest, &msg, letter)` already returns whether the ring was found. It now gates `retire_after_ring(app, letter, text)`.

**Why not at the moment the queue delivers:**
1. `retire_after_ring` stamps `ring_ms` at its call and withdraws the marker when a later turn begins (`cut_at_handback::later_turn_began(t, ring_ms)`, inside `retire_after_ring`).
   - Called at the ring, that guard means "the builder moved on, so leave it".
   - Called at drain time, a builder already working a newer order would be waited out and then retired, and its new work's context cut. inferred: from that body. Not run.
2. A drain-time retire needs `drain_inboxes` and `retire_after_ring` changed (a ring_ms argument), and neither is mine. The chair exec does not mark its rings, so the drain cannot tell them from a chair ring without a new field.

**Why "found in the inbox" and not just `Some`:** `gate_or_queue` returns `Some(refused_row)` for an exited seat with no reopen (its `ExitGate::Refuse` arm), through the same arm as a queued ring. That refusal pushes nothing. Without the inbox read, that refusal would have retired the builder. This was caught while reading `gate_or_queue`, before writing code.

## The permission to refuse: read, and not used

A queued ring **can** be refused later, after the retire is already marked. There are two paths:
- `refuse_held_after_failed_respawn` (main.rs, "L371 (A's read §4)"): the destination's fresh start failed.
- The drain's exit gate (`drain_inboxes`, `take_refused` then `refused_row` / `tell_refused_sender`): the destination's child exited and nothing reopens it.

The retire does not change what such a refusal loses:
- The ring sits in the **destination's** inbox, not the sender's, so retiring the sender drops nothing.
- A lettered sender is never told of a refusal, retired or not. checked: `pane_exit.rs` `refusal_recipient`: `Some(letter) => Recipient::NotTold(letter)`, and only `M`/`LIB` are told. In both cases the record is the board's `REFUSED NOT DELIVERED` row plus the hand-back file on disk.
- So the retired builder is no worse placed than a kept one. A fresh one re-rings from its hand-back path. I named it rather than parked it. **The chair can rule otherwise**, and the change is one `if` per exec to revert.

## Tests (prove it): red first, then green

Command: `C:\consonance-scratch\e-l380\tools\test.sh` (red) and `green.sh`. Each runs `cargo test --bin consonance --no-fail-fast -- retire` from `consonance/src-tauri`, under `heavy-run.js --run --priority belownormal`. Before each run: `--wait-game` → "no game of his running", and `--status` read.

- **Red** (tests only, code at BASE): `C:\consonance-scratch\e-l380\red.out` → `test result: FAILED. 47 passed; 4 failed; … 1649 filtered out`. Each failed for the intended reason:
  - `a_delivered_hand_back_retires_and_retire_wins_over_the_cut`: left 2, right 3;
  - `a_queued_hand_back_retires_its_builder`: "a queued hand-back returns without retiring its builder";
  - `a_queued_ring_that_is_not_a_hand_back_retires_nothing`: "the queued arm retires past the hand-back rule";
  - `a_refused_ring_retires_nothing`: "the queued arm retires without finding the ring in the inbox".
  - `the_inbox_finds_a_queued_ring_and_not_a_refused_one` passed at red, as a premise test should (it exercises the existing `Inbox::mark_ring`).
- **Green**: `green.out` → `test result: ok. 51 passed; 0 failed; … 1649 filtered out`.
- **The other tests that scan these two bodies**, by name (`pins.out`): `a_builders_hand_back_reaches_harmonia_and_never_the_librarian a_panes_call_chair_cannot_be_pointed_anywhere_else a_panes_call_chair_reaches_main call_librarian_from_a_pane_is_unchanged every_ring_to_a_fixed_seat_holds_while_it_is_started_again the_pane_executor_has_no_destination_but_the_table the_three_ring_senders_stamp a_pane_speaks_under_its_mount_letter address_table` → `test result: ok. 13 passed; 0 failed`.
- **My section f list:** checked, each of the 20 retire tests named in `p-l380-retire-map-E_2026-12-15.md` §f grepped by name in green.out/pins.out → 20 `ok`, 0 absent. That includes `harmonia_retires_at_lap_close_by_the_ledger_and_not_by_a_ring`, so these bodies still never name Harmonia.

**The new rows**, all in `mod retire_wiring_tests`, beside the delivered and held-fanout rows:
- `a_queued_hand_back_retires_its_builder`;
- `a_queued_ring_that_is_not_a_hand_back_retires_nothing`: the queued arm goes only through `retire_after_ring`, whose first gate is the hand-back rule, plus `retire::is_handback_ring` on a question and on a control;
- `a_refused_ring_retires_nothing`: three parts. The not-awake door retires nothing. The queued retire sits after the inbox read. `gate_or_queue`'s Refuse arm pushes nothing, which is the premise the inbox read rests on;
- `the_inbox_finds_a_queued_ring_and_not_a_refused_one`: behaviour, on a real `Inbox`.

**A test amended, and why:** in `a_delivered_hand_back_retires_and_retire_wins_over_the_cut`, the chair's retire count went from 2 to 3, by name, with the comment saying so. The rule changed: the queued arm retires now. The delivered call is still the last, and still on the Ok arm.

## Code-map line (for `consonance/src-tauri/src/MAP.md:36`, not edited, per the packet)

Replace `retire_after_ring` (both ring executors; at the librarian it guards the L218 cut) with:
`retire_after_ring` (both ring executors: after a delivery, on the held fanout arm, and on a QUEUED ring once it is found in the destination's inbox, so a gate refusal retires nothing; at the librarian, on a delivery, it guards the L218 cut)

## Left out, and why

- **Harmonia's exec has the same gap** (`harmonia_call_librarian_exec`, its queue return). It is O's, and its retire is the ledger's by design. Not touched.
- **The L218 cut on a queued librarian ring.** The delivered arm cuts when it does not retire. The queued arm still cuts nothing, as before. Not asked for, and the cut's own "after the ringing turn" wait is keyed to delivery.
- **No full suite, no release build, no install, no restart** (the packet). Only `-- retire` and the 13 exec pins were run.
- **The source-scan rows prove the wiring, not a live queued retire.** A live check would need a running app with a busy chair. The inbox read is proved on a real `Inbox` only for the librarian's `mark_ring`. The chair's inline read is the same `it.text == msg` comparison, pinned by source.

## Corrections (my own)

- My first reading of finding 4 was "move the retire above the return". Reading `gate_or_queue` showed its `Some` also means "refused at the exit gate", so the plain move would have retired on a refusal. The inbox read is the fix for that. It is pinned by `a_refused_ring_retires_nothing`'s third part.

## Left running or on disk

- Nothing running. heavy-run slots released (each run ended with exit 0).
- On disk: the worktree above (branch pushed, kept for the lander), `C:\consonance-scratch\e-l380\` (target 1.6 GB+, tools, red/green/pins outputs). The lander or I can remove both after landing.
