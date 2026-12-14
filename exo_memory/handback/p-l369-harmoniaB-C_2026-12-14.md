# p-l369-harmoniaB-C: b-harmonia rebased, finished, green against O's names

Pane C (sibling-0845a868), machine D. The order: chair 16:19Z, "L369 same lap: HARMONIA, GO, b-harmonia". Tier: prove it (the address table).

Branch `b-harmonia` at **5765fdbf2**, pushed (checked: `git ls-remote origin b-harmonia` → 5765fdbf2387). It sits on O's
`o-l369-harmonia` **052c801d8** (ruled in at 10:29), which sits on main 4d2bf6f49. It lands SECOND. If O lands as 052c801d8, B
fast-forwards onto it. If O lands with another sha, run `git rebase --onto origin/main 052c801d8 b-harmonia`.

| commit | what |
|---|---|
| 5bd2f2082 | B's 4688b00d4, rebased; message reworded, tree unchanged |
| b6ddb5ada | Harmonia's mount (route and config), the chair's reach, no gender off the name |
| 5765fdbf2 | the spawn hands Harmonia its mount; a wake-all launch wakes it |

## 1. What the order listed was already in B's commit

The order lists three items as undone: the ADDRESS_TABLE row, the holder readers and the tab. All three are in B's 4688b00d4 (B's
hand-back §Done). I kept them as built.

- **The len-4 pin moves to 5 on purpose.** This is B's amendment, by name.
  - checked: `main.rs:24848-24851` reads "AMENDED L368 (B), by name and on purpose: the fifth row is Harmonia's call_librarian
    … A sixth row still turns this red", then `assert_eq!(ADDRESS_TABLE.len(), 5, …)`.
  - The row itself is `main.rs:15960`.
- What B's hand-back did list as undone (§"Not done", items 1-5) is what I finished: §2 and §3.

## 2. The gap neither hand-back named: Harmonia had no mount

- **The gap.** B's row 5 and its executor route a ring from the `harmonia` seat, but no connection could be that seat. `mcp.rs`
  nested `/mcp/<letter>` and `/mcp/third-place` only, and no config file named a Harmonia route. So `spawn_claude_pane` gave the
  Harmonia pane the unidentified `/mcp`: seat `committee`, `from` None. Its `call_librarian` would have gone to
  `pane_call_librarian_exec` and been refused, because the mount has no letter.
- **mcp.rs (b6ddb5ada):**
  - `config_path_harmonia()` (`mcp.rs:1444`, `mcp.consonance.harmonia.json`);
  - `start()` writes it beside the Third Place's, naming `/mcp/harmonia` (`:2134`);
  - the route is nested with the Harmonia identity (`:2166`).
  - The mount keeps a pane's verbs. Only the Third Place's server is trimmed.
- **main.rs (5765fdbf2).** `spawn_claude_pane` gives HARMONIA_SID that config: `main.rs:1465`, `else if pane_id == HARMONIA_SID {
  mcp::config_path_harmonia() }`.
- **The chair's reach (B's item 4).** `ADDRESSABLE_SEATS` gains "harmonia" (`main.rs:15917`), so `chair_inject` passes
  `chair_target_guard` for the role `spawn_harmonia` registers.
  - Row 5 is Harmonia's way OUT; this is the chair's way IN.
  - A real decision, stated: the chair dispatches to the lander as it does to the librarian.
- **Wake-all at launch (B's item 3).** On a `CONSONANCE_WAKE_ALL=1` launch, Harmonia wakes between the librarian and the Third
  Place, as the tabs are (`ui/term.js:1269`). `ui/wake-at-launch.test.js` reads O's `HARMONIA_SID` and `spawn_harmonia`'s refusal
  from main.rs.

## 3. The seam, and "Harmonia" or "they"

- **The seam (B's item 1).** O's names, read at 052c801d8, are used exactly.
  - checked: `git show origin/o-l369-harmonia:consonance/src-tauri/src/main.rs` → `:8934 const HARMONIA_SID: &str =
    "4a000000-0000-4000-8000-0000004a4a01"`, `:11719 const HARMONIA_SEAT: &str = "harmonia"`, `:11747 "Harmonia is already awake"`.
  - `HARMONIA_MOUNT` stays B's `"harmonia"`, the same string as O's seat. Pinned by
    `mcp::harmonia_mount_tests::the_harmonia_mount_is_the_harmonia_seat`.
- **His 07:29.** 19 lines of B's comments, test names and two UI strings said "her" or "she". They now say "Harmonia" or "they".
  B's commit message was reworded the same way.
  - checked: `git diff origin/o-l369-harmonia b-harmonia -U0 | grep -c '^+.*\b\(her\|she\|She\|Her\)\b'` → 0.

## 4. Tests

All cargo runs used `cargo test --bin consonance -- harmonia address_table addressable_seat workchain_row third_place lap_holders
mcp::tests:: fanout_collect retire`, under heavy-run, BelowNormal, with CARGO_TARGET_DIR `<scratch>\.build\C`.

| run | tree | result |
|---|---|---|
| cargo, red | c15a54d7a + B + the mount tests | **131 passed, 2 failed**: `harmonia_mount_tests::the_server_writes_the_config_and_mounts_the_route`, `addressable_seat_tests::harmonia_is_addressable` |
| cargo, green | + the mount commit | **133 passed, 0 failed** |
| cargo, red | trial: c15a54d7a + O 4ff5b9f1d + B + mount + the spawn row | **138 passed, 1 failed**: `third_place_return_tests::harmonia_is_launched_with_its_own_mount` |
| cargo, green | trial + the spawn arm | **139 passed, 0 failed** |
| cargo, the branch as pushed | 052c801d8 + B + mount + spawn (5765fdbf2) | **142 passed, 0 failed** |
| wake-at-launch, red then green | trial | **4 passed, 5 failed**, then **9 / 9** |
| `node ui/harmonia-tab.test.js` | 5765fdbf2 | **3 / 3** |
| `node ui/third-place-wiring.test.js` | 5765fdbf2 | **10 / 10** |
| `node ui/wake-at-launch.test.js` | 5765fdbf2 | **9 / 9** |
| `node ui/chain-indicator.test.js` | 5765fdbf2 | **96 passed, 1 failed**: "ADDRESS_TABLE still has exactly 2 rows", which fails the same at c15a54d7a (95 / 1, checked from `git archive origin/main`) |

- The trial's stage-2 lines are the commit's lines: sha256 of the `+/-` lines is cd8229a15020 in both trees.
- **Gates on 052c801d8..5765fdbf2:** keyscan hits {}; names grep 0; push-gate allow. The push used `--force-with-lease` on
  each prior tip (4688b00d4, then 4d7e651b9).
- No mutation run. The address table's mutants are its gate's (`address_table_tests`) and run at its landing by the pane that wrote
  those tests.

## 5. Not done, and open

- **No live run.** A pane does not launch his app. The first real open of Harmonia's mount is at the rebuild, as for O's seat.
  inferred: the config file appears in the data dir when the rebuilt app starts (`start()` writes it); not observed.
- **Open, for the chair or him: should Harmonia's mount carry every verb?** I left it a pane's full set. The chair verbs stay
  token-gated, and `call_chair` has no row from "harmonia", so it is refused by the table.
- **No short name for Harmonia.** `spawn_librarian` registers "LIB" in `PaneNames`; `spawn_harmonia` registers none (checked:
  `awk '/^fn spawn_harmonia\(/,/^}/' main.rs | grep -c -i names` → 0). So the chair reaches Harmonia by session id (prefix `4a000000`).
  A name such as "HAR" would be O's spawn's line; not added here.

## Corrections

- My first reword broke `ui/chain-indicator.test.js`: "Harmonia's" went inside a single-quoted string, a SyntaxError. I rewrote both
  strings without the apostrophe and the file ran 96 / 1.
- My first cargo script could not start cargo (not on the shell's PATH), so that "red run" compiled nothing. Rerun with the full path.
- The spawn row's first draft was an extra assert inside the Third Place's test. I moved it to its own test: one behaviour per test.
- The 5765fdbf2 message still names O's pre-rebase sha (4ff5b9f1d). O's names are unchanged at 052c801d8 (§3).

BASE: C:\Users\nname\Desktop\lighthouse c15a54d7a
SOURCES: handback/p-harmonia-address-B_2026-12-14.md; git show origin/o-l369-harmonia (main.rs :8934, :11719, :11747); C:/consonance-scratch/c-l369/cargo-{red,green,trialred2,trialgreen,stacked}.txt; node ui/{harmonia-tab,chain-indicator,third-place-wiring,wake-at-launch}.test.js; git ls-remote origin b-harmonia
NEXT: librarian route b-harmonia 5765fdbf2 to the landing after O's 052c801d8 when this ring arrives
