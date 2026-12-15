# L374 (Ledger D720), P: the lap-close retire, the reopen gap, the dimmed pane. Built, not landed.

Branch `p-l374-seatclose` in `C:/consonance-scratch/p-l374`, tip **4eae2ca3c**, off 4eb1052af. Not pushed, not merged.
Under the chair's 00:23:54Z order: nothing from L374 lands, rebuilds or installs until after 23:00.

## The one thing to know first

**No L374 cargo test has run yet.** The test binary didn't compile at the red commit or at the green tip.
- checked: `C:/consonance-scratch/p-l374-out/red-cargo.out:2` and `green-cargo.out:2` → `error: cannot find macro __tauri_command_name_pty_reopen` (and `__cmd__pty_reopen`), "could not compile `consonance` (bin "consonance" test) due to 2 previous errors"; `times.txt` → red cargo exit 101, green cargo exit 101 (run 00:09:45Z–00:19:36Z).
- The cause was ours: the red commit 1e5e639d1 put `reopen_resumes` and `seat_awake` between `#[tauri::command]` and `fn pty_reopen`, so the attribute sat on `reopen_resumes`.
- The fix is 4eae2ca3c: the attribute and its comment go back above `pty_reopen`. checked: an awk pass over main.rs and retire.rs found every `#[tauri::command]` followed by a fn line; `git diff 4eb1052af -- src/main.rs | grep -c '^[-+]#\[tauri::command\]'` → 0.
- inferred: those two were the only errors, but rustc can stop before type-checking when name resolution fails. So the new tests' own code may still not compile. That is unknown until a build runs.

## The pieces (commits 1e5e639d1 red, 5a4a1d646 fixes, 49c15e807 plog pin, 4eae2ca3c this waking)

| piece | what the branch does | seen red → green? |
|---|---|---|
| (1) lap-close retire | `retire::filed_after(rows, since, now)`: a filed lap only closes once it has settled (60 s), and only when no later lap is open | **not run** (cargo) |
| (2) reopen gap | `reopen_resumes`: `--resume` only when the transcript exists; the four fixed-seat spawns check `seat_awake(in_map, exit_gate_for(..))` | **not run** (cargo). The JS side is below |
| (3) resume window | `RESUME_CONFIRM` 1000 → 3000 ms, pinned against `SLOWEST_RESUME_REFUSAL_MS` 1285 (from persist.log and the board's EXITED row, per 5a4a1d646's body) | **not run** (cargo) |
| (4) CORE INTAKE FALLBACK 23:24:35Z | 5a4a1d646 says those rows came from a cargo test, not the live seats; `plog_skips` stops test rows landing in the live persist.log | inferred (the earlier waking's reading; I didn't re-open persist.log this waking). The test is **not run** |
| (6) dimmed pane | `take_emu_if_current` on the exit waiter; `ui/term.js onPaneReopened` undims and drops the ↻ | **JS: yes.** checked: `p-l374-out/red-ui.out` at 1e5e639d1 → "6 passed, 1 failed", FAIL "a landed reopen undims the pane the replaced child's exit dimmed"; `node pane-reopen.test.js` at 4eae2ca3c → "7 passed, 0 failed". Rust side **not run** |

## JS for the files that read main.rs / term.js (base 4eb1052af against tip)

- checked: `p-l374-out/js-base.tsv` vs `js-tip.tsv` (26 files, the 49c15e807 tip). The only difference was `ui/wake-at-launch.test.js`, 0 → 1: "spawn_main: no refusal of a second seat found in main.rs".
- The cause: the test pinned the refusal's old source shape (`contains_key(SID) { return Err(..) }`), and piece (2) changed all four seats to `seat_awake(in_map, exit_gate_for(&app, SID))`.
- **One test amended, by name** (`refusalOf`, in 4eae2ca3c). The rule it checks still holds: a second seat is refused, on its own SID, worded "already awake/open". The new pattern also requires the same SID in the map check and in the gate. I changed this file although the packet doesn't list it, because it pins the shape piece (2) had to change.
  - checked: at 4eae2ca3c `node wake-at-launch.test.js` → "9 passed, 0 failed".
  - checked by varying: with `spawn_main`'s gate pointed at `LIBRARIAN_SID` → AssertionError; restored to the same sha256 → 9/0.
- The 5 other non-zero files are the same on base and tip (gen-consumer ×2, portable-paths, targetless-pull, chain-indicator). That match is by exit code only. I haven't compared them by test name.

## Corrections (mine)

- The earlier waking of P committed red and green at 17:42–17:45 local and started the run at 00:09:45Z without reading `green-cargo.out`. It also wrote no hand-back. A "red then green" claim from that state would have been false.
- `times.txt` "red cargo exit 101" looks like a red test, but it was a compile failure. A non-zero exit isn't a red test. Read the output.

## Left out, and why

- **Cargo red/green and the mutation runs** (the packet's prove-it). The chair's order gives the machine to R's full set, and nothing lands before 23:00. These are owed before any landing.
  - To run them later through `heavy-run.js --run --priority belownormal`: `C:/consonance-scratch/p-l374-out/run.sh`.
  - **But** the red step there builds 1e5e639d1, which still has the misplaced attribute. Cherry-pick the attribute hunk of 4eae2ca3c onto the red worktree first, or that red is a compile error again.
  - Mutant scripts are ready but have never run: `p-l374-out/mut/l374-main.mutants.js`, `l374-retire.mutants.js`.
- The slot 2 hold (order item 2) needed nothing from me. checked: `heavy-run.js --status` at about 00:24Z and again at 00:26:08Z → "slot 2: free". It was the 00:09Z run.sh, which had finished at 00:19:36Z.
- main.rs is untouched outside my branch. Nothing in R's landing area was touched.

## On disk

Worktrees `C:/consonance-scratch/p-l374` (the branch), `p-l374-red` (1e5e639d1), `p-l374-base` (4eb1052af); outputs `C:/consonance-scratch/p-l374-out/`; `C:/consonance-scratch/p-l374-edit*.js`. Shared target dir `C:/consonance-scratch/p-l369/target`. Nothing is running.

BASE: C:/consonance-scratch/p-l374 4eae2ca3c (off 4eb1052af)
