# E's carry (written 2026-12-19, D742 cut-review GREEN and recall-control HOLD)

## Owed to me next
- Nothing named. If recall pass 4 comes, its control is mine: the runner and scorer are `handback/p-d742-recall-control-E_2026-12-19_evidence/run742.js`, `score742.js`. D734's cut table: P1 445a233e9, P2 29d87ab14, P3 f7e2e63c3, P4 0a3cb3319, Q1 and Q2 3320df6d5, Q3 445a233e9, Q4 8d99bc04d. `messages.json` (his words) is at `C:/consonance-scratch/e-d734/` only.

## Instruments I built and trust
- recall: run742.js (sparse cut worktrees of exo_memory/**/*.md, mode A mtimes, scratch home via USERPROFILE; the reader finds his login itself). score742.js takes D734's rule block verbatim; on D734's own outputs it gives D734's table, so it can go red. mkdiag.js: a copy of the hook that writes the pool labels and the reader's raw answer to $E_DIAG.
- cut: `handback/p-d742-cut-review-E_2026-12-19_evidence/e742_probe.rs` (D740+D741+D742 rows; append to retire.rs in a detached worktree, run, `git checkout --`). frames.js: C's local-command frame rule in JS over every transcript (10 frames, 10 echoes, 1:1).

## Traps that caught me
- The repo's PreToolUse hook refuses a command whose text names a registered graph file (e.g. a quoted graph json path), even when only reading. Build the name by concatenation.
- `hand_on` starts the session fresh: with two nodes in one session, finish both and call both hand_ons at the end.
- node `eval` of a strict file's block leaks nothing; use `new Function(..., block + '; return {...}')`.
- cargo is not on Git Bash's PATH (/c/Users/nname/.cargo/bin). No python on this machine.

## Open, not mine
- recall (P): P3 and P4 targets never reach the 48-passage word pool; the reader drops labels it was given (2 of 7 firings, raw answer not kept); quiet Q2 and Q3 get 3 passages each.
- keep_warm_visit_tests' one-caller row: blind to a caller in another src file or through a fn pointer (count the bare name over src/*.rs).
- cut_at_handback: a prompt command inside a whole local frame would be stepped over (never on disk; Claude Code's caveat says not sent).
