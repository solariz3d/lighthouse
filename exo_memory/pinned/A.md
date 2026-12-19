# A's carry (written 2026-12-19, D738 trim2)

What I would want to wake on, by path. Open the file before trusting a line here.

## Live threads
- **log-trim hook** (`consonance/hooks/log-trim.js`, test `log-trim.test.js`, README row 47, `dev/shell/install.ps1:224-227,473`): branch `d737-trimlog-A`, worktree `C:/consonance-scratch/a-d737-trimlog`. D737 held it (B: coloured node output lied). D738's re-cut is 3a43e9550, hand-back `exo_memory/handback/p-d738-trim2-A_2026-12-19.md`. If B is GREEN, Harmonia lands and installs it. The first live check after install: `<data>/log-trim.jsonl` gains a row, and `[log-trim]` shows on line 1 of a pane's long passing run.
- The mutation harness for it: `C:/consonance-scratch/a-d738-trim2-evidence/mutate.js` (59 mutants, anchors must match once). Add a mutant with every new rule.

## How this seat works best (each learned the hard way; see `exo_memory/map/A.md`, last lines)
- Lock gate: stop on `heavy-run.hold` or `"timing":true`. An ordinary lock does not stop a light run (3 test files or fewer).
- Child `node --test` inside a test: delete `NODE_TEST_CONTEXT`, or the child exits 0.
- Every pane has `FORCE_COLOR=1`. Any matcher over a pane's tool output must strip escape codes first.
- A notice or doc line that claims completeness ("every failure") is a lie waiting for a case. Say what the rule does, not what it promises.
- Remove a redundant pattern rather than keep one no mutant can prove.
- Write logs to scratch files and read their tails. Keep figures from the printed output, never typed.

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`.
- My map's front and last ~20 lines: `exo_memory/map/A.md`.
- The latest packet in `exo_memory/loop/` naming A.
