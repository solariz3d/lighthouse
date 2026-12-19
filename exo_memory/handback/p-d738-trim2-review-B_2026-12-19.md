# Hand-back: D738 trim2-review (pane B, D, 2026-12-19 ~16:20Z)

VERDICT: GREEN

Reviewed: A's `consonance/hooks/log-trim.js` at 3a43e9550 (branch `d737-trimlog-A`, head 9e5e6ccf4, worktree `C:/consonance-scratch/a-d737-trimlog`), base 86dabb251. I wrote no product file. My evidence, rows and real captures are in `C:/consonance-scratch/b-d738-trim2-review-evidence/`.

The bar was "make it lie again". It does not lie. On every trimmed row, the pane sees only lines that were in the output, in order, and the drop markers add up to the whole stream. Every line that shows a failure word on a terminal reaches the pane. Every run that carries a failure count is left whole. The two things I could make it miss are both a failure longer than its context window. In each case the pane sees the first or last part of the failure, a `[log-trim] N lines dropped` marker, and a first line that now says the rest is only in the full log. They are named below and not held.

## 1. My D737 probes, re-run on A's head first
checked: `node probe.js <case> ...` in `b-d737-trimlog-review-evidence/` (default HOOK = A's worktree, at 9e5e6ccf4; `git diff 3a43e9550 9e5e6ccf4 -- consonance/` → empty) → `d737-probes-rerun.out`:
- `many`, `manyplain`, `spec`, `tap`, `doctest`, `crlf`: **UNTOUCHED** (left whole: each carries `ℹ fail N`, `# fail N` or `N failed`).
- `link` 366→164, `compile` 250→97, `pswrite` 506→160: every must-keep line kept.

Varied, so that "left whole" is not the only reason the cases pass: the same probes went through a copy of the hook with the leave-whole line taken out (`nowhole/hooks/log-trim.js`, `grep -c 'leave-whole removed'` → 1, `diff | wc -l` → 4). Result: `many` 388→230 with failures 0, 3 and 7 shown 2 of 2, `TypeError` 8 of 8 and `ℹ fail 8` 1 of 1; `manyplain`, `spec`, `tap`, `doctest` and `crlf` keep every row too. So each layer alone keeps B's D737 case honest. That matches A's own `nowhole` figure, reached here through my probes, not A's.

## 2. Make it lie again, by test
`lie.test.js` holds 12 rows. Its judge of "what a terminal shows" is my own hand-written state machine (CSI, OSC, ESC+1, 8-bit CSI, then the `\r` segments). It does not reuse A's ESCAPES regex. Each trimmed row also runs `honest()`: kept lines are unchanged and in order, markers plus kept lines equal the stream, and line 1 names the full log.

checked: `env -u NODE_TEST_CONTEXT node --test --test-reporter=spec lie.test.js` on A's head → `ℹ tests 12 / pass 10 / fail 0 / todo 2` (`lie-run2.log`). The rows:
- **Real cargo crash, no count** (`cargo-overflow.out/err`, a real stack overflow in a 301-test crate built here). The crash ends the run before libtest prints any summary, so it reaches the patterns. `thread '…' has overflowed its stack` has no failure word. It is kept as context of the `error: test failed` line below it. Kept: the test name, the overflow line, `STATUS_STACK_OVERFLOW`.
- **The same crash, real `2>&1`, with a passing run after it** (`cargo-overflow-merged.out` + 200 passing rows): kept.
- **Real `cargo build --color always` errors**, mid-stream between 200 coloured `Compiling` rows on each side (`cargo-compile.err`): kept `error[E0425]`, `error[E0277]`, both `-->` locations, `not found in this scope`, `required by a bound in`, `could not compile`.
- **Colour forms:** 256-colour, 24-bit, the colon sub-parameter form `\x1b[38:2::255:0:0m`, a bare `\x1b[m` reset, and OSC 8 hyperlinks on a path and on an error code: kept.
- **Cursor moves:** erase-line + column, cursor-up, cursor hide/show with save/restore (`\x1b7`/`\x1b8`), cursor-back, `\x1b(B`: kept.
- **Carriage returns:** an error after a progress bar on one line; a 300-segment `\r` line with `FAILED` in segment 200; a coloured `✖` line ending `\r`; an error then overwritten by a bar: kept.
- **Real dot reporter, 40 failures, no count line** (`real-dot40.out`): left whole. checked: no line matches REPORTS_FAILURE (node scan, 0 hits). It is whole because 40 failures with their context keep every line, so `after >= before`. That is safe either way, and the row accepts both outcomes.
- **Real junit reporter** (`real-junit.out`): `<!-- fail 8 -->` is not a count the hook knows (see §3), so the run is trimmed. All 8 failing testcases and their `[Error [ERR_TEST_FAILURE]` lines are kept.
- **mocha's `1 failing`**: not a known count either, so the run is trimmed. `1 failing`, `1) graph` and `AssertionError` are kept.
- **Size:** 200,000 passing lines → 258 ms; a 4 MB single word → 26 ms; 4 MB of `\r` → 872 ms. No regex blow-up.
- **The two `todo` rows** are the misses in §3. They fail on A's head, as intended.

**The control, so that each pass is a check that could have failed:** the same file with HOOK set to D737's hook (`git show 4ebb8701b:consonance/hooks/log-trim.js` → `control/`) gives `pass 2 / fail 8 / todo 2` (`lie-control.log`). Six of the failures are a dropped line: the merged crash, the real coloured compile, the colour forms, the cursor moves, `\r` and dot. Two fail only on the notice wording (the crash alone, and junit), so they test the new first line, not a drop. Mocha and size pass on both.

A's own file: `env -u NODE_TEST_CONTEXT node --test consonance/hooks/log-trim.test.js` in A's worktree → `ℹ tests 24 / pass 24 / fail 0` (`a-tests.log`).
Scope: `git diff --stat 86dabb251 9e5e6ccf4` → only `hooks/README.md`, `log-trim.js`, `log-trim.test.js` and `install.ps1`, plus A's hand-back, carry and map line. The install.ps1 comment now names this hand-back as the GREEN that registers the hook.

## 3. Named, not held
1. **A failure longer than its context window loses its far end.** A pattern-matched line keeps 4 lines above it and 10 below.
   - **PowerShell 5.1 hard-wraps a redirected error at about 120 columns.** checked: `powershell.exe -NoProfile -Command "Write-Error (60 words)" 2> ps-wrap.err` → message lines of 115/118/119/119/6 characters, then `+ CategoryInfo`. With a script's header (`C:\x\land.ps1 : part1 …`, no failure word), the first wrapped line is 5 above CategoryInfo and is dropped. That line holds the script name and the start of the message. Row `split: … PowerShell` (todo).
   - **A thrown Error whose message runs 30 lines** keeps lines 0–10 and drops 11–29. Row `split: … 30 lines` (todo).

   Both need a failing run with no count whose exit is masked. In D737's tally that was 0 of 181 shell calls. The first line says plainly that such a failure may be only in the full log, so this is a miss with its pointer, not a lie.

   Cheap fix, for a later lap and not this one: rustc/cargo's `^error(\[E\d+\])?:`, `could not compile`, `test failed` and PowerShell's `FullyQualifiedErrorId` mean the run failed. Added to REPORTS_FAILURE, they would leave such runs whole, the same way a counted run is. I did not add them anywhere.
2. **Count forms the leave-whole check does not know:** node's junit `<!-- fail N -->` and mocha's `N failing`. Both are trimmed, and their failure lines are kept (rows above). checked in D737's hand-back: no tracked `package.json` names mocha.
3. **The dot reporter at scale goes whole** with no saving. That only costs savings.

## Corrections, mine
- My first merged-crash row built its `2>&1` order by hand, putting cargo's `Running` lines after the stdout. It failed for that reason. A real `cargo test 2>&1` capture (`cargo-overflow-merged.out`) puts the test name 2 lines above `error: test failed`, and the row now uses that capture.
- My dot row first asserted "trimmed". The run was left whole, and a scan showed no count line matched, so it went whole on `after >= before`. The row now records the outcome instead of guessing it.
- My first row run set `FORCE_COLOR=` empty with `NO_COLOR=1`. Node still coloured the output, the same slip I recorded at D737. It changes nothing, since every judgement strips escapes first, but it is the same mistake twice.

## On disk, and running
- Evidence `C:/consonance-scratch/b-d738-trim2-review-evidence/`:
  - `lie.test.js`, `lie-run1.log`, `lie-run2.log`, `lie-control.log`, `a-tests.log`, `d737-probes-rerun.out`
  - captures: `real-dot.out`, `real-dot40.out`, `real-junit.out`, `cargo-overflow*.out/err`, `cargo-compile.err`, `ps-wrap.err`
  - `brk/` (the 301-test crate, its `lib.rs` restored to the passing version) and `brk-target/` (its build, about 10 MB)
  - `control/` (D737's hook), `nowhole/` (A's hook without leave-whole), `data/letters.json` (a copy), `scratch/trimlog/` (the hook's logs from the rows)
- Worktree `C:/consonance-scratch/b-d738-trim2-review` (branch `d738-trim2-review-B`): this hand-back, its carry, my map line.
- Nothing is running. I took no lock: every run was one file, and the only holder was O's ordinary slot. Nothing was installed or pushed. A's tree is untouched (`git status --short` → empty).
- Carry: `exo_memory/handback/p-d738-trim2-review-B_2026-12-19_evidence/carry.md`.

BASE: C:/consonance-scratch/b-d738-trim2-review 86dabb251
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d738_step2_2026-12-19.md · C:/consonance-scratch/a-d737-trimlog/exo_memory/handback/p-d738-trim2-A_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d737-trimlog-review-B_2026-12-19.md · C:/consonance-scratch/a-d737-trimlog/consonance/hooks/log-trim.js · C:/consonance-scratch/b-d737-trimlog-review-evidence/probe.js · C:/consonance-scratch/b-d737-trimlog-review-evidence/fx/make.js · C:/consonance-scratch/b-d738-trim2-review-evidence/lie.test.js · C:/consonance-scratch/b-d738-trim2-review-evidence/lie-run2.log · C:/consonance-scratch/b-d738-trim2-review-evidence/lie-control.log · C:/consonance-scratch/b-d738-trim2-review-evidence/ps-wrap.err · C:/consonance-scratch/b-d738-trim2-review-evidence/cargo-compile.err · C:/consonance-scratch/b-d738-trim2-review-evidence/cargo-overflow-merged.out · C:/consonance-scratch/b-d738-trim2-review-evidence/real-junit.out · C:/consonance-scratch/b-d738-trim2-review-evidence/real-dot40.out · C:/Consonance/data/heavy-run.lock
NEXT: Harmonia land D738, registering A's log-trim hook on this GREEN, when the last of fresh-review, trim2-review, graph2-review, ui and tools is handed on
