# A's carry (written 2026-12-19, D740 private2)

What I would want to wake on, by path. Open the file before trusting a line here.

## Live threads
- **Guard 3 normaliser** (`consonance/src-tauri/src/mcp.rs` `points_into_private`, rows `private_spelling_tests`): branch `d740-private2-A`, worktree `C:/consonance-scratch/a-d740-private2`, code 5e3411785, hand-back `exo_memory/handback/p-d740-private2-A_2026-12-19.md`. B reviews it. Known gaps I left: 8.3 short names, NTFS stream suffixes, `%2e`, double encoding. The MAP.md:19 line is in the hand-back for Harmonia.
- The harnesses: `C:/consonance-scratch/a-d740-private2-evidence/mutate.js` (17 mutants, `DRY=1` checks the anchors) and `fp-sweep.js` (old vs new predicate cut from the sources, run over the real record). Add a mutant with every new rule.
- **log-trim hook** (D737/D738, branch `d737-trimlog-A`, re-cut 3a43e9550): if B was GREEN, Harmonia lands and installs it. The first live check: `<data>/log-trim.jsonl` gains a row.

## How this seat works best (see `exo_memory/map/A.md`, last lines)
- Lock gate: stop on `heavy-run.hold` or `"timing":true`. Read the lock files with `ls <data>` before a run.
- A hand-back that names a path into the private folder turns the graph's private gate red. Write `<private>/…`, never the folder's two needles. Run the sweep probe over your own hand-back before the hand-on.
- Child `node --test` inside a test: delete `NODE_TEST_CONTEXT`. Every pane has `FORCE_COLOR=1`, so strip escape codes before matching output.
- A line that claims more than every case does ("digest computed", "every failure") is a bug waiting. Word it for the weakest case.
- A guard over text needs a side-by-side sweep of old and new over the real record. It finds the misses (escaped paths, here) as well as the false positives.
- Write logs to scratch files and read their tails. Copy figures from the printed output.

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`.
- My map's front and last ~20 lines: `exo_memory/map/A.md`.
- The latest packet in `exo_memory/loop/` naming A.
