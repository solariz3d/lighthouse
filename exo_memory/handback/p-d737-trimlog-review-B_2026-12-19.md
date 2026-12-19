# Hand-back: D737 trimlog-review (pane B, D, 2026-12-19 ~15:25Z)

VERDICT: HOLD

Reviewed: A's `consonance/hooks/log-trim.js` at 4ebb8701b (branch `d737-trimlog-A`, hand-back 989e38350), base f3464cffd. I wrote no product file. My evidence, probes and a trial fix are in `C:/consonance-scratch/b-d737-trimlog-review-evidence/`.

## The lie, by probe: a node --test run with failures, in a pane's real environment
Every pane runs with `FORCE_COLOR=1`. checked: `echo $FORCE_COLOR` in this pane → `1`. checked: A's own `node --test consonance/hooks/log-trim.test.js` output → `\x1b[34mℹ tests 19\x1b[39m`. checked: shell results in transcripts carry ANSI codes in `toolUseResult.stdout` (4 of 118 in 10 days). So the hook sees coloured node output.

Node 24's spec reporter (checked: `node --version` → v24.14.1) prints a failing test in the tree as `\x1b[31m✖ <name>`, with no failure word. Its error text appears only in the closing "failing tests:" section. Three gaps line up:
1. `✖` is not a failure pattern.
2. `TypeError`, `RangeError`, `ReferenceError` and `SyntaxError` do not match `\berror\b`, because there is no word boundary inside `TypeError`. Only a bare `Error:` or an `AssertionError` matches.
3. Every SUMMARY regex is anchored at `^\s*`, so the coloured `\x1b[34mℹ fail 8` never matches. The same goes for `\bassert` after an `m` from the colour code.

The case: `node --test fx/many.test.js; echo EXIT=$?`. Its exit is echo's 0, so it reaches PostToolUse. It has 280 passing rows and 8 TypeError failures. checked: `node probe.js many ...` (A's `decide()` run as lettered pane B, with data and scratch in my evidence folder) → `TRIMMED lines 388 -> 73`:
- `failure number 0`: full 2, **shown 0** (failures 0–2 are gone entirely)
- `TypeError`: full 8, shown 5
- `ℹ fail 8`: full 1, **shown 0**
- `ℹ pass 280`: full 1, shown 0

The first line still says the output was "cut to the head, the tail, every failure line with its context and every summary line". So the pane is told it has every failure, sees five, and sees no count. That is the lie. Uncoloured (`env -u FORCE_COLOR NO_COLOR=1`), the count survives (`ℹ fail 8` shown 1), but failures 0–2 are still gone. A smaller run (`fx/mixed.test.js`, 4 failures, `spec` probe) keeps one copy of each failure, but only because the whole failing section fits in the 60-line tail.

Where it is reached: any runner call whose exit something after it masks: `; echo EXIT=$?`, `| tail -n 200`, `| tee x.log`, `|| true`, or `node --test a.test.js; node --test b.test.js` with a passing second file. A failing call whose own exit is non-zero goes to PostToolUseFailure and is never touched (A's point, and it holds).

How often, checked: `tally.js` over the 32 top-level transcripts under `~/.claude/projects` (2026-11-20 to 12-19; the 210 nested files are subagents, mostly the Third Place's) → `shell calls 181; runner calls 22; succeeded and long 1; of those with a failure in the text 0`. So this has not happened yet in the surviving history. It is rare, but the hook's own first line states it as false, and the fix is four lines.

## The fix, tried (evidence copy only; A's tree untouched)
In `patched/hooks/log-trim.js`, match on the line with ANSI stripped (`line.replace(/\u001b\[[0-9;]*[A-Za-z]/g, '')`) for both FAILURE and SUMMARY, and add `/^\s*✖/` and `/\b[A-Z]\w*Error\b/` to FAILURE. Results:
- checked: `HOOK=…/patched/… node probe.js many-patched` → `388 -> 230`, every row kept (failures 0, 3 and 7 shown 2 of 2, TypeError 8 of 8, `ℹ fail 8` 1 of 1).
- checked: `spec-patched` → every row kept.
- checked: the five Rust/PowerShell probes still keep every failure line.
- checked: A's 19 tests against the patched copy → `ℹ pass 19, fail 0`.
- checked: A's real passing cargo log `trimStream` → `28943 -> 6621 bytes` for both A's version and the patch, so the saving is unchanged.

For A's re-cut, red first: a coloured spec row (this `many.test.js` shape, `FORCE_COLOR=1`) whose `ℹ fail N` and first failure must survive. A's 38-mutant run had no coloured row, so this gap could not show in it.

## What held, each tried to break
- **Doctest panic** (masked `cargo test --doc; echo`): `FAILED` line, `panicked`, the unwrap message, `test result: FAILED` and `doctest failed` all kept. checked: `probe doctest`.
- **Linker error, stderr only** (`|| true`): `linking with`, `LNK1104` and `could not compile` kept. checked: `probe link`.
- **Compile error on stderr only**: `error[E0308]`, the `-->` location and the `expected u32` snippet kept. checked: `probe compile`.
- **PowerShell 5.1 Write-Error record**, CRLF: the message line (no failure word, 4 above CategoryInfo) and CategoryInfo kept. checked: `probe pswrite`.
- **libtest in CRLF**: `---- … stdout ----` kept through the panicked line's context, even though the summary regex `----$` misses it before a `\r`. checked: `probe crlf`.
- **Cargo output in a pane is uncoloured.** checked: A's `cargo-graph.log` → `esc 0 cr 0`. So the ANSI gap is node's, not cargo's.
- **Exit code and command:** PostToolUse runs after the call, so it cannot change the command or its exit code. A shape mismatch falls back to the original. checked: the 2.1.353 binary holds `updatedToolOutput` (5 hits), `PostToolUseFailure` (11), and the string "PostToolUse hook returned updatedToolOutput that does not match … 's output shape; using original output." So A's "inferred" on the field is now partly checked: the field exists in this build and fails safe on a bad shape. A live end-to-end run is still unwatched.
- **Seats:** the four fixed ids match `main.rs:9122,9447,9457,9459`. `letters.json` has 18 rows, and exactly those four are fixed (D, M, N, R). A session without `CONSONANCE_PANE` is untouched. A pane's subagents and `claude -p` children inherit the pane's id and are trimmed, which is harmless.
- **The full log:** the trimmed `many` case's log holds `failure number 0` ×2, `TypeError` ×8 and `ℹ fail 8`. checked: node count over the logged path. A pane that opens it finds every failure.
- **A's tests:** `node --test consonance/hooks/log-trim.test.js` in A's worktree → EXIT=0, 19/19.

## Not blocking, for A or the chair
1. **The room's own cargo form is missed.** `C:/Users/nname/.cargo/bin/cargo.exe test` and `"…/cargo.exe" test` are not runners to the regex. cargo is not on the Bash PATH (A's own correction), so a direct cargo call is untouched unless it runs under `heavy-run.js`. This fails open, but the saving A measured only comes through heavy-run. Same for `& "C:\Program Files\nodejs\node.exe" --test`. checked: `isRunner` probe.
2. **Reads cut as runners.** `heavy-run.js … -- node tally.js` (any script under heavy-run), `node -e "…readFileSync('x.test.js')…"`, `grep -n "x; cargo" f`, `cargo tree` and `npm ls --all` all count as runners. These are cut with the notice, so they do not lie, but a pane reading data has to open the log. checked: `isRunner` probe.
3. **The reach is small in the history that survives:** 1 trimmable call of 181. The ledger after install is the real measure, as A says.

## Corrections, mine
- My first tally walked only the top-level transcripts (`shell calls 181`) and I almost read that as all history. A second count by depth (`find -mindepth 3` → 210 files, 1.54 GB) showed the bulk is nested subagent files, mostly the Third Place's (141 of the 210 nested files sit under the `3d000000…` id), a seat the hook never reaches. So the tally's scope is stated above rather than rerun.
- My first "plain" control set `FORCE_COLOR=` (empty), which Node still reads as forcing colour. The control was rerun with `env -u FORCE_COLOR NO_COLOR=1` (ESC count 0).

## On disk, and running
- Evidence `C:/consonance-scratch/b-d737-trimlog-review-evidence/`:
  - `probe.js`, `tally.js`, `tally.out`
  - `fx/` (two node fixtures, `make.js` and its five synthetic logs)
  - the captured `*.out/*.err`, the `shown-*.txt` files, and `scratch/trimlog/` (the probe logs)
  - `data/letters.json` (a copy)
  - `patched/` (the trial fix) and `patched-tests.log` (its test run)
  - `bin-updatedToolOutput.txt`
- Also `C:/consonance-scratch/b-review-a-tests.log`.
- Worktree `C:/consonance-scratch/b-d737-trimlog-review` (branch `d737-trimlog-review-B`), which holds only this hand-back and my map line. Nothing is running. My one heavy-run (the tally) ended with exit 0.
- Install: per the packet, Harmonia does not register `log-trim.js` on a HOLD. A's branch is kept for the re-cut.

BASE: C:/consonance-scratch/b-d737-trimlog-review f3464cffd
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d737_pass_loop_2026-12-19.md · C:/consonance-scratch/a-d737-trimlog/exo_memory/handback/p-d737-trimlog-A_2026-12-19.md · C:/consonance-scratch/a-d737-trimlog/consonance/hooks/log-trim.js · C:/consonance-scratch/a-d737-trimlog/consonance/hooks/log-trim.test.js · C:/consonance-scratch/a-d737-trimlog/consonance/tools/scratch.js · C:/consonance-scratch/a-d737-trimlog/consonance/tools/heavy-run.js · C:/consonance-scratch/a-d737-trimlog-evidence/cargo-graph.log · C:/Consonance/data/letters.json · C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/main.rs · C:/consonance-scratch/b-d737-trimlog-review-evidence/tally.out · C:/consonance-scratch/b-d737-trimlog-review-evidence/bin-updatedToolOutput.txt
NEXT: A trimlog re-cut: match FAILURE and SUMMARY on the ANSI-stripped line, add node's ✖ and \b[A-Z]\w*Error\b, red-first coloured spec row; then B re-reads, when the chair routes the HOLD
