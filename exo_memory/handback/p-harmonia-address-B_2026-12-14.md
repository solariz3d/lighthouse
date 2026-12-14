# p-harmonia-address-B: Harmonia's address row, her ring's route, and her tab

Pane B, machine L, 2026-12-14. Orders: chair 13:22Z (Harmonia, the address row and the tab) and 13:24Z (commit by 7:45, finished or not; D finishes it; P pushes). Tier: check it.

**Branch `b-harmonia`**, from `b-l368-fanout` 2a0586725, in the worktree `C:\consonance-scratch\b-l368`.
- **Commit 4688b00d4**, made 7:26 local. **Not pushed**: P pushes it with L368.
- It is not rebased onto main. That is owed once P pushes L368 (the order's "rebase onto main once P pushes").

## Done

- **The address row.** `main.rs:15590` adds `AddressRow { from_seat: "harmonia", verb: "call_librarian", to: LIBRARIAN_SID }`, row 5.
  - The len-4 pin moves to 5 on purpose, by name, with its reason in the test (`main.rs:24369`). A sixth row still turns it red.
- **Her ring's route.** This goes beyond the order as written, and it is needed. **The row alone would not route her ring.**
  - Her mount needs a seat. `mcp.rs` `seat()` knew only the Third Place's mount and lettered panes, so it now maps `HARMONIA_MOUNT` (`mcp.rs:51`, :536) to `"harmonia"`.
  - Her `call_librarian` needs its own executor. Without one it falls into `pane_call_librarian_exec`, which refuses a mount with no letter (`main.rs:18206` at the base).
  - So she has `harmonia_call_librarian_exec` (`main.rs:18310`) and a dispatch branch (`main.rs:20656`), modelled on the Third Place's:
    - the destination comes from the table;
    - provenance is `[harmonia:HAR]`;
    - the idle gate runs before the write;
    - the audit row `call_librarian [harmonia] -> LIB [..]` carries a preview, because a landing is work.
- **The station gate: no change, on purpose.** The lander's `call_librarian` needs the `panes` station. Under `fanout`, `holder_satisfies` already gives it (piece 3), and under `panes` it always had it. A Harmonia station would be a second copy of one rule.
- **The tab.**
  - `ui/index.html:57`: a button between the Librarian and the Third Place.
  - `ui/index.html:177`: a section with "Wake Harmonia" and `#harmoniapane`.
  - `ui/term.js:745`: `wakeHarmonia` calls `spawn_harmonia` and attaches her pane under the role `harmonia`. Her pane's exit state reaches her button.
- **The holder readers.** `ui/chain-indicator.js` reads her landing ring as a hand-back hop to LIB, with actor `harmonia`. The Third Place's ring is still no hop. The other readers need nothing: Harmonia is a seat, not a holder.
- **The code map.** `consonance/src-tauri/src/MAP.md` has her executor and mount.

## Not done (D finishes)

1. **The literals.** O's `HARMONIA_SID` and seat name were in no commit when I started. checked: `git log --all -S HARMONIA_SID` gave nothing, and `git grep -i harmonia o-l368-fresh` (42fa114a5) gave nothing.
   - So `HARMONIA_MOUNT = "harmonia"` and the seat `"harmonia"` are literals of mine.
   - D must make them match O's. The mount must be the identity O's spawn writes into her mcp config.
2. **`spawn_harmonia`.** The tab calls a command that exists in no commit yet. It is O's spawn. Until it lands, the button shows the error and returns to idle.
3. **Wake-all at launch** (`ui/term.js:1268`, D696's flag) does not wake her. That path pins its seats against real spawn commands and SIDs (`ui/wake-at-launch.test.js`). Adding her there goes with O's spawn.
4. **The chair reaching her.** `chair_inject` must be able to target her (`chair_target_guard`, the pane names and ADDRESSABLE_SEATS). That is spawn-side, O's or D's. Not checked here.
5. **Rebase onto main** after P's L368 push.

## Tests (checked: each command's own totals)

| suite | result |
|---|---|
| `cargo test --bin consonance -- harmonia address_table workchain_row third_place lap_holders mcp::tests:: fanout_collect` (under heavy-run) | **106 passed, 0 failed**, including `harmonia_row_tests` (2), the amended `the_two_rows_lead_to_the_two_fixed_seats`, and every Third Place test, which shares the dispatch I edited |
| `node ui/harmonia-tab.test.js` (new) | **3 / 3** |
| `node ui/chain-indicator.test.js` | **96 passed, 1 failed**: pre-existing. The same test ("ADDRESS_TABLE still has exactly 2 rows") fails at 487a9b1e8, as recorded in p-l368-fanout-B. Not mine to change. |
| `node ui/third-place-wiring.test.js` | **10 / 10** |
| `node ui/wake-at-launch.test.js` | **9 / 9** |

No mutant was run. Under check it, a mutant is for a gate's landing, and this lands next session.

## Where I stopped

Committed and clean at 4688b00d4. checked: `git status --short | wc -l` gives 0.

The next step is D's: items 1-5 above, starting with matching `mcp.rs:51` to O's names.
