# Hand-back: L384 round 2 (ledger L385) node resume-field, pane P, machine L, 2026-12-16

Packet: `exo_memory/loop/packet_pane_band_resume_2026-12-16.md` (71e85fd2f; re-read after a4facbf48 added intake-caps, which is B's and away from my lines). Order: chair 09:07:28Z (item 1 check it, item 2 prove it), notice 09:14:05Z (re-delivery ignored). **GREEN.**
Branch `p-l384-resumefield`, one commit **36e79ec13430902c440dbbc7f70771e455b26b8a** on c3ddc4a21, pushed.
- checked: `git rev-parse HEAD origin/p-l384-resumefield` → both 36e79ec13…; push → "[new branch]".
- checked: `git diff --stat` before the commit → 3 files, exactly the edge's allow list: main.rs +142 −20 (mostly tests), mcp.rs +37 −1, MAP.md +2.
- checked: added lines, `grep -c -i` for key/password/token/BEGIN/email patterns → 0. Lap ids appear only in the two MAP.md rows; there are none in code, comments or test names.

## Item 1: `pane-reopened` carries `{ pane, resume }`; `pty_reopen` returns the bool (check it)
- New `main.rs` `reopened_payload(pane, resume) -> serde_json::Value` (`{ "pane": …, "resume": … }`), beside `reopen_resumes`.
- All four emits now send it, each with the `resume` that its own function handed `spawn_claude_pane`:
  - `fixed_seat_respawn_fresh` (:12176)
  - `harmonia_respawn_fresh` (:12281)
  - `on_pane_exit`, the automatic reopen (:13574)
  - `retire_respawn` (:18747)
- `pty_reopen` is now `-> Result<bool, String>` and returns `Ok(resume)`. term.js's `inv('pty_reopen', …)` (term.js:1138) awaits it and ignores the value today; C's node reads it.
- **For C (keptscreen-2):** until C's term.js lands, `onPaneReopened(e.payload)` (term.js:93) gets an object, not an id. The two land together at Harmonia's merge, so no build ships one without the other. C's item 1 ("a bare id still works") is the guard.
- The automatic reopen's note: the 'reopened' payload now says `resume` once the backend has decided, so term.js can say "resuming the same session" at 'reopened' rather than at 'reopening'. No Rust change was needed for the 'reopening' event: `pane-exit` still sends `action: "reopening"` before the decision, as it should.
- Proving rows (in `suggestion_off_tests`, next to the spawn tests):
  - `the_reopened_payload_says_whether_the_spawn_resumed`: fresh → `resume: false`, resume → `true`, `pane` kept.
  - `every_reopen_tells_the_ui_the_spawn_s_own_resume_decision`. It checks exactly 4 `pane-reopened` emits in the file, all 4 through `reopened_payload(`. In each of the four functions, the spawn takes `resume` and the emit sends `reopened_payload(<id>, resume)` after the spawn, with no `let resume` between them. And `pty_reopen` returns `Result<bool, String>` and `Ok(resume)`. The function names are anchored with `concat!`. checked: each name's first occurrence in main.rs is its definition (12153, 12264, 13512, 18727, 13416).
  - Not seen red under cargo: item 1 was built before the red run, so item 2's rows would fail as tests rather than as a compile error. checked, varying instead: the same logic in node (scratchpad `sim2.js`) → as built GREEN; one emit back to a bare id → RED; a literal `true` in place of `resume` in `retire_respawn` → RED; `pty_reopen` back to `Ok(())` → RED.

## Item 2: a committee pane's raise_pull to MAIN delivers without the click (prove it)
**Before** (base c3ddc4a21, main.rs:16613):
```rust
fn pull_delivers_without_a_click(seat: &str, resolved_target: &str) -> bool {
    match address_row("librarian", "call_chair") {
        Some(dest) => seat == "librarian" && resolved_target == dest,
        None => false, // no row, no channel — an absent table entry is not permission
    }
}
```
**After** (36e79ec13, main.rs:16656):
```rust
fn pull_delivers_without_a_click(seat: &str, resolved_target: &str) -> bool {
    let row = match seat {
        "librarian" => address_row("librarian", "call_chair"),
        "committee" => address_row("committee", "raise_pull"),
        _ => None,
    };
    match row {
        Some(dest) => resolved_target == dest,
        None => false, // no row, no channel — an absent table entry is not permission
    }
}
```
- **The row:** `AddressRow { from_seat: "committee", verb: "raise_pull", to: MAIN_SID }` (main.rs:16746). It is the table's 4th row; the destination comes from the table, never a literal, and no row still means false.
- **Why `raise_pull` and not `call_chair`:** `mcp.rs` `auth_address(verb)` looks up `address_row(seat, verb)`. A committee `call_chair` row would reopen the ring L383 closed (a pane's hand-back goes through the graph). No verb gate reads `raise_pull`, so the new row opens no ring. checked: `a_committee_pane_has_no_call_chair_row` and `the_committee_destination_is_its_own_raise_pull_row` both assert `address_row("committee", "call_chair") == None`, and both are green.
- **A fail-closed gap I found and closed (mcp.rs):** `seat()` returns `"committee"` for a connection with NO mount (`None => "committee"`, mcp.rs:570), and `/mcp` with no mount is live (mcp.rs:2284). Without a guard, any mount-less local caller would have reached MAIN unclicked. `raise_pull` now clears `pr.seat` when `self.identity.is_none()` (mcp.rs:1383), which is what `PullRequest.seat`'s doc already said ("Empty when the pull has no mount at all … never privileged"). It follows `hand_on`'s own guard, `self.seat() != "committee" || self.identity.is_none()` (mcp.rs:1214). The line `seat: self.seat()`, which `the_channel_keys_on_the_mount…` pins, is unchanged.
- **The board row** for the unclicked delivery: the librarian's text is unchanged. A committee pull reads `pane channel (<from>) — <outcome> (no gate card: a committee pane's raised hand to the chair delivers unclicked; the inbox still decides WHEN)`. `<from>` is the typed name, used only as a label. checked: no tool, hook or UI reader of "librarian channel —" (the only hit is a comment in `hooks/dispatch-gate.js:14`).
- **Proving rows** (`librarian_channel_tests` unless named):
  - new `a_committee_pane_s_raise_to_main_delivers_without_a_click`
  - new `a_committee_pane_s_raise_to_any_other_seat_still_waits`: a pane, LIBRARIAN, HARMONIA, THIRD_PLACE, unresolved ""
  - new `an_unknown_seat_s_raise_to_main_still_waits`: "", unknown, unattributed, "a pane", COMMITTEE, " committee"
  - new `the_committee_destination_is_its_own_raise_pull_row`
  - new `mcp::pull_seat_tests::a_pull_with_no_mount_carries_no_seat` (driven through `raise_pull` itself, reading the queued `PullRequest`)
  - new `mcp::pull_seat_tests::a_pull_from_a_lettered_mount_carries_the_mount_s_seat_never_the_typed_name`
  - **AMENDED, rule changed (said in each test's comment):**
    - `no_other_seat_has_this_channel` (the packet's ":26377" row): "committee" leaves the list; harmonia, "Committee" and "committee " join it.
    - `address_table_tests::the_two_rows_lead_to_the_two_fixed_seats`: len 3 → 4, plus `address_row("committee","raise_pull") == Some(MAIN_SID)`.
    - `old_loop_out_tests::no_row_leaves_a_committee_seat`: from "no committee row" to "the committee's rows are exactly [(raise_pull, MAIN)]".
    - `old_loop_out_tests::the_rows_the_graph_runs_on_stay`: the row list gains `("committee","raise_pull",MAIN_SID)`.
- **Red, then green:**
  - RED. Command: `cargo test --bin consonance -- librarian_channel_tests address_table_tests old_loop_out_tests pull_seat_tests suggestion_off_tests`, under `heavy-run.js --run --priority belownormal`, CARGO_TARGET_DIR `C:\consonance-scratch\p-l368\target`, with item 1 built and item 2's code not yet changed. Result: **24 passed; 6 failed**. The 6, predicted before the run: `a_committee_pane_s_raise_to_main…`, `the_committee_destination_is_its_own_raise_pull_row`, `the_two_rows_lead…`, `no_row_leaves_a_committee_seat`, `the_rows_the_graph_runs_on_stay`, `a_pull_with_no_mount_carries_no_seat`. The "still waits" rows and item 1's two rows were green, as predicted. Log: `C:\consonance-scratch\p-l384\red.log`.
  - GREEN. The same filters plus `mcp:: graph:: third_place harmonia_row`, because the table and `raise_pull` changed and `graph.rs` reads the table's text. Result: **297 passed; 0 failed; 1463 filtered out**. Log: `…\green.log`.
  - The graph.rs catch: `graph::tests::the_address_table_has_no_hand_on_row_and_hand_on_reads_no_row` fails if the table's source text contains `hand_on`, and my first comment on the new row said "hand_on". I reworded it ("still goes through the graph") before the green run, and the test is green.
- **Build:** `cargo build` under heavy-run at BelowNormal → exit 0, "Finished `dev` profile" (`…\build.log`). checked: none of the warnings' `-->` lines is a line I changed.
- Before each run: `--wait-game` → "no game of his running"; `--status` → no hold, both slots free.

## For a ruling (not built)
- **A hand-back could now travel by `raise_pull` to MAIN, unclicked**, past the graph. Before, the click stood in the way. `raise_pull` has no hand-back detector, while `call_chair` refuses panes outright. If the room wants it, the narrow guard would make a pull whose `why` reads as a hand-back (`retire::is_handback_ring`) wait for the card. I did not build it: no one asked for it, and it changes what his "goes straight through" means.
- Unregistered letters still read as `"committee"` through `seat_role_from` (main.rs:4983) and so get the channel. This is the same discipline-not-security boundary as every mount (mcp.rs's own words). Only the mount-less case is closed here.

## Corrections, mine
- **My `stopped at:` line at 09:07 was wrong.** I said the refused command changed nothing. It had partly run: round 1's worktree `C:/Consonance/lh-wt-p-l384-spawn` was removed (clean, and branch `p-l384-spawn` 189d59e40 was already in main at d5bbe45e6), and the new worktree was left half checked out (`locked: initializing`, empty index, a stale `index.lock`).
  - checked: no git process was running (`Get-CimInstance Win32_Process -Filter "Name='git.exe'"` → none). I removed the stale lock in this worktree's own admin dir, rebuilt the index from HEAD (`git reset -q && git checkout -q -- .`), and unlocked it. Status → 0 lines.
- In my first draft of the wiring test, the function names were plain literals. The test sits above those functions, so `split(f).nth(1)` would have read the test's own text. I switched them to `concat!` and checked each first occurrence. I also dropped two dead split-and-join lines.

## Left on disk
- Worktree `C:/Consonance/lh-wt-p-l384-resumefield` on `p-l384-resumefield` at 36e79ec13, clean. Remove it once landed.
- `C:\consonance-scratch\p-l384\` holds red.log, green.log and build.log, plus cargo.log from round 1. The scratchpad scripts (tests2.js, item2.js, sim2.js) are in this session's temp folder.
- Nothing left running. Round 1's worktree is gone (above).

BASE: C:/Consonance/lh-wt-p-l384-resumefield c3ddc4a21abbade4eb1c37feec6970ac5be6e4b1
SOURCES: exo_memory/loop/packet_pane_band_resume_2026-12-16.md; exo_memory/loop/graph_L385.json; consonance/src-tauri/src/main.rs (reopen emits, pty_reopen, reopen_resumes, pull_delivers_without_a_click, ADDRESS_TABLE, pull consumer, seat_role_from, librarian_channel_tests, address_table_tests, old_loop_out_tests); consonance/src-tauri/src/mcp.rs:297-310,491-503,565-572,1214,1364-1390,1550-1575,2284-2289,5380-5403; consonance/src-tauri/src/graph.rs:1590-1600; consonance/ui/term.js:93,1138 (grep); C:\consonance-scratch\p-l384\red.log, green.log, build.log
NEXT: C keptscreen-2 reads `{ pane, resume }` and pty_reopen's bool when resume-field and band-scout are green
