# L369 Harmonia landing (pane P, machine D), 2026-12-14

Pane P (sibling-372c8abc), machine D. Orders: chair 16:30:09Z (Harmonia 1 of 3, O's seat) and chair 16:33:36Z (2 and 3, C's and A's,
with the address table's mutants as the one condition). TIER: prove it. No Consonance rebuild or restart: none was made.

**The measurement window opens at 2026-12-14T16:46:41Z**: the last Harmonia push (a-harmonia, `b1bcec24e..84ad8327a`).
- checked: `git reflog show origin/main` (UTC) → `84ad8327a refs/remotes/origin/main@{2026-12-14T16:46:41Z}: update by push`
- checked: `C:/Consonance/data/push-gate.jsonl` last row → `"t":"2026-12-14T16:46:38.138Z"`, my seat, `"decision":"allow"` (the gate reads
  before the push; the ref moved 3 s later)

## 1. What is on main

| # | branch | landed as | push | push-gate allow |
|---|---|---|---|---|
| 1 | o-l369-harmonia 052c801d8 (O) | `7e5b0c976` | `5ca944b86..7e5b0c976` | 16:34:53.232Z |
| 2 | b-harmonia 5765fdbf2 (B, C) | `b1bcec24e` | `912d7bf23..b1bcec24e` | 16:44:45.040Z |
| 3 | a-harmonia cd37db6b3 (A) | `84ad8327a` | `b1bcec24e..84ad8327a` | 16:46:38.138Z |

- Each merge: `--no-ff --no-commit`, no conflicts, every staged blob equal to the branch's (`git rev-parse :$f` against `<branch>:$f`),
  CR count of the staged diff 0.
- checked: `git ls-remote origin main` → `84ad8327a3395a50d56c6bb69d77c63b0cb25904`.

## 2. Tests

All under heavy-run `--run --priority belownormal` (affinity capped to 8 of 16 CPUs), CARGO_TARGET_DIR my scratch target.

| branch | run | result | the author's |
|---|---|---|---|
| O | `cargo test --bin consonance -- harmonia retire keep_warm l368_core_intake_tests` | **95 passed, 0 failed** | O 95/0 |
| B/C | `cargo test --bin consonance -- harmonia address_table addressable_seat workchain_row third_place lap_holders mcp::tests:: fanout_collect retire` | **142 passed, 0 failed** | C 142/0 |
| B/C | `node ui/harmonia-tab.test.js` | 3 / 3 | 3 / 3 |
| B/C | `node ui/third-place-wiring.test.js` | 10 / 10 | 10 / 10 |
| B/C | `node ui/wake-at-launch.test.js` | 9 / 9 | 9 / 9 |
| B/C | `node ui/chain-indicator.test.js` | **96 passed, 1 failed**: "ADDRESS_TABLE still has exactly 2 rows" | C: the same, red at base |
| A | gen-consumer `G.build('', { dry: true })` | leaks 0, missing 0, anchorDrift 0, staged **566** | A: leaks 0, missing 0 |

- The O and B runs above were on my first merge trees (`34a664761`, `11616dbba`). Main moved under each, by exo_memory files only
  (`0f34e9146`, `5ca944b86`; then `912d7bf23`), so I re-made each merge on the new main before pushing.
  checked: `git diff <tested merge> <pushed merge> -- consonance | wc -l` → 0 for both.
- The A dry run, at `b1bcec24e` (main before A): staged 565, the same one refusal. At `84ad8327a`: 566. The one file A adds is
  harmonia.md, so it is the one more file the generator stages. Leaks under brief/core: 0. No `gen-consumer-*` staging folder left.
- The dry run's one refusal, "exo_memory/ entr(ies) are in neither column", is the base refusal A, C and E recorded. It reads the same
  before A's merge as after.

## 3. The address table's mutants (the order's one condition)

Run on the landed tree `11616dbba` before b-harmonia's push, by `consonance/tools/mutant-harness.js` (a detached worktree of HEAD, its own
target, the live main.rs hashed before and after). The rows are mine: `C:/consonance-scratch/p-l369/mut/address-table.mutants.js`, scored by
`cargo test --bin consonance -- harmonia address_table addressable_seat workchain_row third_place`.

    pre-flight (unmutated copy): green 60/0
    p-l369-address-table mutants: 8 listed · 8 killed · 0 survived · 0 no result · 0 not applied
    live consonance/src-tauri/src/main.rs unchanged: true

**applied 8 / caught 8 / NOT APPLIED 0.**

| # | mutant | caught by |
|---|---|---|
| 1 | row 5 removed | the_two_rows_lead_to_the_two_fixed_seats, harmonia_rings_the_librarian_and_has_no_other_row |
| 2 | a sixth row, `human -> call_librarian` (the len-5 pin) | the_two_rows_lead_to_the_two_fixed_seats (the `len() == 5` pin), a_seat_with_no_row_is_refused |
| 3 | row 5 leads to Main | the_two_rows…, harmonia_rings… |
| 4 | row 5's verb is call_chair | harmonia_rings…, the_two_rows… |
| 5 | row 5's from_seat is committee | the_two_rows…, harmonia_rings… |
| 6 | a second harmonia row, `call_chair -> Main` | the_two_rows…, harmonia_rings… |
| 7 | `address_row` ignores the verb | 5 tests across address_table, harmonia_row, third_place_return, workchain_row |
| 8 | row 5's executor reads the committee row | harmonia_s_mount_resolves_to_her_seat_and_her_ring_to_her_executor |

- Mutant 2 was meant to isolate the len pin. A second test caught it too (`a_seat_with_no_row_is_refused`), so it shows the pin is not
  the only guard on a sixth row; it does not show the pin alone fires. inferred: the pin fires alone, since its assert reads
  `ADDRESS_TABLE.len(), 5` (`main.rs`, address_table_tests).

## 4. Scans

Over each merge's added lines plus its message (`git diff HEAD^1 HEAD | grep '^+' | grep -v '^+++'`): account paths 0, track names 0,
the other names 0, his values 0, emails 0 apart from the Co-Authored-By trailer; terms 0 of 87; keyscan `{}` (its control reads the key);
car names 0 of 80. Files: `C:/consonance-scratch/p-l369/scan-{harm2,b,a}.txt`.

## 5. Falsifiers

- If `git merge-base --is-ancestor 052c801d8 84ad8327a`, `… 5765fdbf2 84ad8327a` or `… cd37db6b3 84ad8327a` fails, §1 is wrong.
- If `git diff 11616dbba b1bcec24e -- consonance` is not empty, the mutants and the 142 ran on a tree that is not the one on main.
- If a re-run of the mutant rows file on main shows a survivor, §3 is wrong.
- If any push to main by another seat landed between 16:44:49Z and 16:46:41Z and touched Harmonia's files, the window's start time
  is not the moment the last Harmonia piece arrived.

## Corrections

- My first fetch of a-harmonia kept the stale remote ref 1a8195ed4: the branch had been force-moved to cd37db6b3, and a non-forced
  fetch with `-q` refused silently. I re-fetched with `+` and landed cd37db6b3, as ordered.
- My first O test run never started (`spawnSync cargo ENOENT`: heavy-run's child had no cargo on PATH). The second ran with cargo's full path.
- My first O push did not happen: main had moved (`5ca944b86`) and the ancestor check stopped the chain before `git push`. A push-gate
  allow row was written at 16:34:37.873Z for that attempt; it is not a push.

SOURCES: git log/ls-remote/reflog in C:/consonance-scratch/p-d681; C:/consonance-scratch/p-l369/{harm-test.out,b-cargo.out,b-ui-*.out,mut/run.out,scan-*.txt}; C:/Consonance/data/push-gate.jsonl
