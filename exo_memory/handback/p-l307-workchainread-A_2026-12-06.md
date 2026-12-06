# p-l307-workchainread-A — one read of O's workchain change, BLOCKING only (L307, pane A, on L, 2026-12-06)

LAP: L307 — native door fix and the board-failure line
Order: chair 13:40:47Z. Branch `o-l307-workchain` 21a59a1d3 (checked: `git rev-parse --short=9 o-l307-workchain` → 21a59a1d3). Spec
`packet_room_native_fix_2026-12-06.md` :93-106. O's hand-back `p-l307-workchain-O_2026-12-06.md`. One round; no second.

## Verdict

**BLOCKING: none.** No run case fails against the three rows. P can merge on this read.

## The rows, against the code and a run

- **A pane's call_chair reaches MAIN and cannot be pointed elsewhere.**
  - checked: `mcp.rs` `CallChairArgs` carries `text` only.
  - checked: `pane_call_chair_exec` takes its destination from `address_row("committee", "call_chair")`, which is MAIN_SID. There is no
    literal destination and no target resolution in it.
  - checked: a pane mount goes through `auth_address("call_chair")`. `seat()` comes from `seat_role_for_letter`: MAIN_SID's letter →
    `main`, which has no row and is refused and posted; the Third Place's mount → `third_place`, refused.
  - checked: a mount with no letter passes the address gate as `committee`, but `pane_call_chair_exec` refuses it ("your mount carries no
    letter") and audits the refusal.
- **The librarian's call_chair still works.** checked: the `else` branch keeps `auth_librarian("call_chair")`, its own refusing trailer
  gate, and `ChairCmd::CallChair`, so `librarian_call_exec` and its `call_chair -> Main [...]` audit row are unchanged.
- **A pane's call_librarian is unchanged.** checked: `git diff main...o-l307-workchain -- mcp.rs main.rs` touches no call_librarian
  code.
- **The run:** checked: in a worktree at 21a59a1d3, `cargo test --bin consonance -- workchain_row_tests address_table_tests call_chair mcp::tests` under heavy-run → `C:/consonance-scratch/a-l307wc.out`: **`test result: ok. 49 passed; 0 failed`**, rc 0. O's four `workchain_row_tests` rows, the address-table rows, the mount gate and the trailer-gate rows are all green.
  - These rows read the source and the table. No live ring was sent from a pane to MAIN in this read, so the delivery itself is O's §3 and the landing's to see.

## FYI (not blocking; no second round)

1. **A human-driven pane is not refused by the code.** `seat_role_from` returns `committee` for every letter that is not the librarian's
   or MAIN's. `seat()` never returns `human`, so the new pin `address_row("human", "call_chair") == None` holds a case the code never
   reaches.
   - O's comment in `call_chair` ("so the Third Place, the chair and a human-driven pane are refused there") is right for two of the
     three.
   - Not one of the order's rows. call_librarian has the same reach today.
2. **If the letters registry cannot be read**, the librarian's letter maps to `committee`. Its call_chair then takes the pane path and is
   delivered as `[pane:<letter>]` with the warn-only trailer rule. Before this branch it was refused by `auth_librarian`.
   - inferred: only when `read_letters()` comes back without the librarian's row. Not run.
3. **The chain chip does not misread a pane's ring as LIB.** checked: `ui/chain-indicator.js:116` `RE_RING = /^call_chair -> Main \[/` is
   anchored, and the pane's audit is `call_chair <letter> -> Main [`. It also does not count it, which is O's §4.
4. **The ring hooks fire on a pane's call_chair by tool name**, as O's §4 lists (sources-gate, second-reader, claim-check, dispatch-gate in
   `print`). The librarian ruled these, so they are not a finding.
   - Noted only because `second-reader.js:89` runs its model read on every call_chair ring, and that read was sized on the librarian's
     relays (D631). Pane rings now enter it too.
