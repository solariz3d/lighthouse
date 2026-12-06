# L307 (O): his workchain row: a pane rings the chair with call_chair

Pane O, seat 8bcb0f46, machine L, 2026-12-06 13:1xZ. TIER: prove it (a cross-seat verb gate).
BASE: C:\Consonance\lighthouse 3df690c7e. Branch `o-l307-workchain`, worktree `C:\Consonance\lh-wt-o-l307wc`:
- `8f6c15f54`: the rows, red first;
- `5795c1c6c`: the build;
- `21a59a1d3`: the fix for the trailer pin (§3).

Spec: packet_room_native_fix_2026-12-06.md "## Added 06:5x: his workchain". His 06:49: "starts at lib, then goes to orch, then to
panes, THEN BACK TO ORCH IF more work within that lap ... only the real finished landings come back the lib".

## 0. State
- Done at 21a59a1d3.
- The 4 rows went red at 8f6c15f54 (3 of the 8 run failed) and are green at the head.
- The full Rust set at 21a59a1d3 is 1449 passed and 1 failed. The one failure is
  `light_the_librarian_worst_case_intake_is_under_145_000`, red at the base too (148,922 B there; 148,804 B here).
- Nothing is pushed. A reads it after; P merges B first, then this branch.

## 1. What changed
- **main.rs `ADDRESS_TABLE`**:
  - Row 4 is `AddressRow { from_seat: "committee", verb: "call_chair", to: MAIN_SID }`, commented with his words.
  - Unlike row 1, it ROUTES: both the gate and the executor read it.
- **mcp.rs `call_chair`**: two holders.
  - The librarian is admitted by its mount gate (`auth_librarian`), unchanged.
  - Every other seat is admitted only by its address row (`auth_address("call_chair")`). The Third Place, the chair's seat and a
    human-driven pane have no row, so they are refused, and the refusal is posted on auth_address's throttle.
  - A pane's ring goes as the new `ChairCmd::PaneCallChair { from: <mount letter>, text, reply }`. The librarian's goes as
    `ChairCmd::CallChair` as before.
  - A pane's ring takes call_librarian's trailer rule: warned, never refused, so the pointer is never lost. The librarian keeps
    `Verb::CallChair`'s rule.
  - The tool's description and the server instructions now say both holders hold it.
- **main.rs `pane_call_chair_exec`**: the mirror of `pane_call_librarian_exec`.
  - A mount with no letter is refused.
  - The destination comes from `address_row("committee", "call_chair")` and nothing else, so removing the row refuses.
  - It writes `[pane:<letter>]` provenance, stamps the send time, and holds the ring with `gate_or_queue` while Main's prompt is busy.
  - It takes the render receipt.
  - Its audit row is `call_chair <letter> -> Main [..]`, lettered, so ui/chain-indicator.js's `^call_chair -> Main \[` (which reads
    the unlettered row as the librarian's) never takes a pane's ring for LIB.
  - The actuator dispatches the new command with the same expiry rule.
- **brief/COMMITTEE.md**, the HAND-BACK section only (B has the order section): "Then ring, carrying the pointer: loops ring the chair
  with `call_chair`; landings ring the librarian with `call_librarian`." Then: an inner hand-back goes to the chair, and the landing
  to the librarian. The why carries his 06:49 words and the 2026-09-01 hop guard: the chair reads the FILE before it re-orders.
  - The pin `the_handback_route_reaches_the_pane_intake` wants "carrying the pointer" and `call_librarian` on one line. My first
    wording split them across two lines; I re-worded it before any run.
- **MAP.md**: `pane_call_chair_exec` added to the rings row and to the address-table line.

## 2. The rows (main.rs `workchain_row_tests`) and the amended pins
- **New rows**, in the house style. Each asserts the table value, plus the source shape where the behaviour is a code path:
  1. `a_panes_call_chair_reaches_main`: `address_row("committee","call_chair") == Some(MAIN_SID)`. The gate admits by
     `auth_address("call_chair")` and sends `PaneCallChair` with the mount letter. The executor's destination is the table's, and
     it writes `[pane:{letter}]`. The actuator dispatches it.
  2. `a_panes_call_chair_cannot_be_pointed_anywhere_else`:
     - `CallChairArgs` has one String field and no target.
     - The executor has no `MAIN_SID` literal and no `resolve_pane`/`match_prefix`.
     - There is exactly one committee→call_chair row, and it is to MAIN_SID.
     - The audit row is lettered.
  3. `the_librarians_call_chair_still_works`: row 1 is unchanged. The gate still calls `auth_librarian("call_chair")` and sends
     `CallChair { text, reply: tx }`. `librarian_call_exec` still writes `[librarian:LIB]` and the unlettered `call_chair -> Main`
     row.
  4. `call_librarian_from_a_pane_is_unchanged`: row 2, its gate (`auth_address("call_librarian")`), its send, and its executor's
     table destination.
- **Amended by name, because the rule changed (his 06:49), each with a comment in place:**
  - `address_table_tests::a_seat_with_no_row_is_refused`: the assert `address_row("committee","call_chair") == None` ("that edge
    is the one the keeper cut") is replaced by the edges still refused: human and third_place call_chair.
  - `address_table_tests::the_two_rows_lead_to_the_two_fixed_seats`:
    - The table is 4 rows, not 3, and the committee row is asserted.
    - The "one call_chair holder" pin, which protects the chain chip, becomes "one librarian call_chair row". Row 2 above pins the
      chip's other half, the lettered pane row.
  - mcp.rs `the_address_gate_asks_the_table_and_audits_refusals`: its "call_chair stays on its own gate until the new rows have
    carried a cycle (08-25 leg-2 order)" becomes "the librarian by its mount gate, every other seat by the table".
- Kept as is: `call_chair_is_gated_on_the_mount` (still holds `auth_librarian(` and no token), `d633_each_verb_returns_the_note_to_its_sender`
  (the call_chair body keeps both pinned lines), and `row_one_agrees_with_the_live_verb`.

## 3. Runs
- The script, `C:\consonance-scratch\o-l307wc\run.cmd`, runs under `heavy-run.js --run`, with CARGO_TARGET_DIR
  `C:/build/o-l300d-target`, not the app's own target dir. It runs:
  1. red: the rows at 8f6c15f54, in a detached tree;
  2. green: the rows and the amended pins at 5795c1c6c;
  3. the full `cargo test --bin consonance` at 5795c1c6c.
- My first launch was refused by heavy-run itself (Git Bash rewrote `/c`). Nothing ran. I re-launched it with the script given
  to `--run`.
- Results as of 13:28Z. The job got slot 2 at about 13:22Z.
  - RED: checked: `red.out` → `test result: FAILED. 5 passed; 3 failed`. The 3 failures are
    `a_panes_call_chair_reaches_main`, `a_panes_call_chair_cannot_be_pointed_anywhere_else`, and the amended
    `the_two_rows_lead_to_the_two_fixed_seats`. The other two new rows pin unchanged behaviour, so they pass at red by design.
  - GREEN: checked: `green.out` → `test result: ok. 12 passed; 0 failed`. That is the 4 rows, the 4 address_table_tests, the
    amended mcp gate pin, `call_chair_is_gated_on_the_mount`, `d633_each_verb_returns_the_note_to_its_sender`, and
    `the_handback_route_reaches_the_pane_intake`.
  - FULL SET 1, at 5795c1c6c: checked: `full.out` → `test result: FAILED. 1448 passed; 2 failed; 8 ignored … finished in 461.09s`.
    - **`mcp::trailer_gate_tests::call_chair_runs_the_trailer_gate_before_delivery_and_returns_on_refusal`: MINE.**
      - The test pins `trailer_gate(crate::trailer::Verb::CallChair` in call_chair, with its Refuse arm returning before the send.
        My single `trailer_gate(verb, ..)` call, with a verb picked per seat, hid that literal. The behaviour was the same; the pin
        could no longer see it.
      - The test is right, so the code is fixed and the test unchanged: the librarian's path calls its own
        `trailer_gate(crate::trailer::Verb::CallChair, "call_chair", &text)` and returns on refusal; the pane's path calls
        `Verb::CallLibrarian`'s and never refuses. Fixed in **21a59a1d3**.
      - I edited mcp.rs while set 1 was still running, so tests that read the source at run time may have read the fix. That
        makes set 1 indicative only, and set 2 is the clean run.
    - **`intake_light_tests::light_the_librarian_worst_case_intake_is_under_145_000`: PRE-EXISTING.**
      - checked: `full.out` → "the worst-case light librarian intake is 148802 B, not under 145,000".
      - checked: `C:\consonance-scratch\b-l307s\intake-base.out` → the same row FAILED at B's base 42eb58bee, "148922 B".
      - checked: `git diff --stat 42eb58bee 3df690c7e -- consonance/src-tauri` → empty, so that is my base's number too.
      - My change is 120 B under the base. Not mine to fix in this lap; for the librarian to route.
  - FULL SET 2, at 21a59a1d3, the clean run:
    - checked: `full2.out` → first line `21a59a1d3`, then `test result: FAILED. 1449 passed; 1 failed; 8 ignored; 0 measured; 0 filtered
      out; finished in 451.04s`.
    - The one failure is the pre-existing intake row: "148804 B, not under 145,000", against the base's 148,922 B.
    - All four `workchain_row_tests` rows and `call_chair_runs_the_trailer_gate_before_delivery_and_returns_on_refusal` are `ok`.
    - So every row of mine is green, and the only red row was red at the base.

## 4. Not carried, for the librarian to rule
- **The pane's call_chair skips four of call_librarian's gates.** It runs the address gate and the trailer gate only, not
  call_librarian's station gate (`auth_station`), digest gate, map gate (BASE line) or OWED marking. inferred: a pane that rings
  the chair with an inner hand-back therefore gets no map check and no digest at the ring. The landing ring, still call_librarian,
  keeps all of them. Adding them would be the narrow follow-up; the freeze prefers not to add gates without a failure.
- **The ring hooks, matched by tool name:**
  - checked: `consonance/hooks/sources-gate.js:39` → `RING_TOOLS` holds `mcp__consonance__call_chair`, so a pane's chair ring
    has its SOURCES line gated already.
  - checked: `consonance/hooks/ring-status.js:29` → `const TOOL = 'mcp__consonance__call_librarian'`, so a pane's chair ring is
    NOT checked for its STATUS line. It is a one-line widening if the librarian wants it.
- **ui/chain-indicator.js and chain-status.js do not yet count a pane's chair ring as a hand-back.** Only `call_librarian <letter>
  -> LIB` counts. The lettered row is new and nothing reads it yet. inferred: "handbacks N of M" will under-count rings that go to
  the chair.
- **The chair's order template:** the packet asks for "COMMITTEE.md 'The hand-back' and the chair's order template". I did only
  COMMITTEE.md's hand-back section, as ordered. The order template is not mine (B's section, or BUILDING.md).

## 5. Corrections
- The COMMITTEE.md wording split the pinned sentence. It was caught by reading the pin before the run, and fixed before the commit.
- The heavy-run launch was refused for `cmd.exe /c` under Git Bash. Nothing ran, and it was re-launched as `-- <file.cmd>`.
- I read the d633 and mcp gate pins before the run, but not `call_chair_runs_the_trailer_gate_before_delivery_and_returns_on_refusal`,
  which pins the literal. It went red in set 1 and was fixed in the code (21a59a1d3), not in the test.
- I edited mcp.rs while set 1 was running (above), so set 1 is not a clean run of one commit.
- My 07:30 ring said the hand-back was "uncommitted yet". It was, at 13:29Z.
