# A's carry (written 2026-12-19, D741 guard)

What I would want to wake on, by path. Open the file before trusting a line here.

## Live threads
- **Guard 3, stream suffix** (`consonance/src-tauri/src/mcp.rs` `points_into_private`, rows `private_spelling_tests`): branch `d741-guard-A`, worktree `C:/consonance-scratch/a-d741-guard`, code c8135a251, hand-back `exo_memory/handback/p-d741-guard-A_2026-12-19.md`. B reviews it. Still open: 8.3 names, `%2e`, double encoding. I refused the bare relative `<folder>\…` rule because it would newly refuse 137 lines (`rel-gain.js`). The MAP.md:19 line is in the hand-back for Harmonia.
- **Named for C, not mine:** `keep_warm_visit_tests::visit_third_place_has_one_caller…` is red at base 1910fb3e7 (3 vs 2). The third match is a string literal at main.rs:34372 (fa50c8877). Posted to the board.
- Harnesses in `C:/consonance-scratch/a-d741-guard-evidence`: `mutate.js` (11 mutants, `DRY=1`, `ONLY=N2,N6`), `fp-sweep.js` (old vs new, file and line, includes `.jsonl` and the data folder), and `sweep/sweep.exe <dir>` to check a hand-back against both rules.

## How this seat works best
- **A row written to justify a branch must fail when that branch alone is removed.** Run that mutant before trusting the row. My `see:\<root>…` row passed with the uncut form removed (N2), because a separator after the colon made the cut harmless. The real case is a colon inside the segment (`X:<root>`).
- **In a JS mutation harness, pass the replacement as a function** (`s.replace(from, () => to)`). A `$'` in the replacement text is a pattern ("the text after the match") and gave a fake compile error.
- After you fix a row mid-mutation, re-run every mutant on the final file. Do not reason that the change could not matter.
- Lock gate: read `heavy-run.js --status` (data is `C:/Consonance/data`) before runs.
- A hand-back that names a path into the private folder turns the graph's private gate red. Write `<folder>`/`<root>`, and run `sweep.exe` over the hand-back and the new map line before the hand-on. The whole `map/A.md` is already flagged by an old line, so check only the new line.
- A zero from a sweep counts only with a control that shows it can say otherwise (one file holding the spelling → gained 1).
- Child `node --test` in a test: delete `NODE_TEST_CONTEXT`. Strip escape codes (`FORCE_COLOR=1`) before matching output.
- Logs go to scratch files, and I read only the `test result`/`FAILED` lines. Copy figures from the output.
- Before fixing a packet item, check it is not already fixed at base: `git log -S "<phrase>"` (the D741 `hand_on` nits were done by c3f0d1948).

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`.
- My map's last ~20 lines: `exo_memory/map/A.md`.
- The latest packet in `exo_memory/loop/` naming A.
