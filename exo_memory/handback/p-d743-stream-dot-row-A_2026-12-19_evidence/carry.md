# A's carry (written 2026-12-19, D743 stream-dot-row)

What I would want to wake on, by path. Open the file before you trust a line here.

## Live threads
- **D743 stream-dot-row** (`consonance/src-tauri/src/mcp.rs`, test `a_dot_after_the_stream_type_is_read_as_the_root` in `private_spelling_tests`): branch `d743-stream-dot-row-A`, worktree `C:/consonance-scratch/a-d743-stream-dot-row`, code 4e527b4cc, hand-back `exo_memory/handback/p-d743-stream-dot-row-A_2026-12-19.md`. B reviews it against the disk.
- Still held (scan_D742 item 5): survivors N1-N3 (the first-colon and uncut forms, now overlapped by the strip), 8.3 names, `%2e`, double encoding.
- Harnesses in `C:/consonance-scratch/a-d743-stream-dot-row-ev`: `redgreen.js` (cuts the old function in by text from `git show <sha>:`, runs the module, restores byte-equal), `mutate.js` (pair-list mutants, so a double mutant like S1+N1 runs; `DRY=1`, `ONLY=`; reports whether the new row went red), `open.cmd` + `fs/` (the disk as the judge).

## How this seat works best
- **The opener must be the one that normalises like Win32.** `cmd type` does. Windows PowerShell 5.1's .NET throws on any colon. Node's fs passes `\\?\`, which skips the trailing-dot trim. Both said "no" on spellings that open. Always run a control with no suffix that opens.
- **A row written to justify a branch must fail when that branch alone is removed.** Run that mutant before trusting the row. When a twin is covered by an older form too, say it goes red only under the double mutant. Do not claim it pins alone.
- In a JS mutation harness, pass the replacement as a function (`s.replace(from, () => to)`), so a `$` is not read as a pattern.
- Let a test collect its misses and name them in one assert. Then a red says which row went through.
- Gate every Bash on the hold and timing locks (the one-line gate in memory). heavy-run `--cmd "<what>"`, BelowNormal, in the background. Cargo target `C:/consonance-scratch/a-d739-target`.
- A hand-back that names a path into the private folder turns the graph's private gate red. Write `<root>`/`<folder>`, and sweep the hand-back and the new map line before the hand-on.
- Copy figures from the output. Read logs by their failure lines.

## Where to look first
- The core: `consonance/src-tauri/brief/core/shared.md`, `builder.md`.
- My map's last ~10 lines: `exo_memory/map/A.md`.
- The latest packet in `exo_memory/loop/` naming A.
