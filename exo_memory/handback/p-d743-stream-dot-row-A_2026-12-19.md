# D743 stream-dot-row, pane A: a row for the dot after the stream type (2026-12-19)

VERDICT: GREEN (tier: prove it)

Packet `exo_memory/loop/packet_d743_pass9_2026-12-19.md` :50-52. Code commit **4e527b4cc** on branch `d743-stream-dot-row-A`, worktree `C:/consonance-scratch/a-d743-stream-dot-row`, off base abaafb73d. `mcp.rs` only, +12/-0. In this file `<root>` is the Consonance root's name and `<folder>` the private folder's. Every literal spelling is in the evidence folder `C:/consonance-scratch/a-d743-stream-dot-row-ev` only.

## What changed
One new test in `private_spelling_tests`: `a_dot_after_the_stream_type_is_read_as_the_root` (mcp.rs, after `a_drive_relative_or_prose_led_root_with_a_stream_suffix_is_read_as_the_root`). It has two rows:
- drive-relative: `X:<root>::$INDEX_ALLOCATION.\<folder>\x.md` (B's spelling, D742 guard-review :17)
- its absolute twin: `X:\<root>::$INDEX_ALLOCATION.\<folder>\x.md`

The test collects every row the rule misses and names them in one assert, so a red says which spelling went through. The other tests in the module assert inside the loop. This is a small departure from them, and it is why the red below can name the row.

## The disk (checked before the row was written)
Fixture `<ev>/fs/<root>/<folder>/x.md`, cwd `<ev>/fs`, so `C:<root>` is drive-relative.
- checked: `cmd //c <ev>\open.cmd` → `open.out`: **[1] the drive-relative dot after the type opens** (`PRIVATE-FIXTURE`), **[2] the absolute twin opens**, [3] a doubled dot and [4] a dot then a space give "syntax is incorrect", [5] the control with no suffix opens, [6] the dot before the stream (the old row's spelling) gives "cannot find the path", and [7] a misspelled root gives "cannot find the path". This agrees with B on [1] and [6].
- Two openers that could not judge this, recorded so nobody reuses them. Windows PowerShell 5.1's `[IO.File]::ReadAllText` (`open-ps.out`) throws NotSupported on any colon before the OS sees the path: only the no-suffix control opened. Node's `fs.readFileSync` (`open-node.out`) gives ENOENT on all six suffixed forms. inferred: node passes the `\\?\` form, which skips Win32's trailing-dot trim. Its control [5] opened, so the opener works; it is the wrong opener for this spelling.

## Red, then green
checked: `CARGO_TARGET_DIR=C:/consonance-scratch/a-d739-target heavy-run.js --run --priority belownormal --cmd "…" -- node redgreen.js` → `redgreen.out`:
- `green: exit 0 test result: ok. 8 passed; 0 failed` (the worktree's mcp.rs: base plus the row)
- `red: exit 101 test result: FAILED. 5 passed; 3 failed`, with `points_into_private` as at 3ef143a33 cut in by text (function sha256 `5eeedfbc5f1b…` vs the worktree's `80315fabfd7f…`; everything else in the file unchanged). The new test is among the 3. The other two are D742's drive-relative rows, which also failed on the old function.
- checked: `red.log:23` → `read as outside the private folder: ["X:<root>::$INDEX_ALLOCATION.\\<folder>\\x.md"]`. **Only the drive-relative row is red at 3ef143a33.** The absolute twin was already refused there by D741's first-colon cut (segment `<root>::$…` cut at its first `:`). So the twin is green at both ends, and pins the spelling only under the double mutant below.
- restored byte-equal, sha256 `a461325e…03f8` = the committed file (`sha256sum` before the commit).

## Mutation: break the stream strip
checked: `heavy-run.js --run --priority belownormal --cmd "…" -- node mutate.js` (13 mutants, `DRY=1` → each anchor found once, `1+1` for the pair) → `mutate.out`: **13/13 CAUGHT**, restored byte-equal `a461325e…`.
- **The new row goes red on 9:** S1 (the strip form dropped), S2 (never strips), S5 (`::$type` keeps its colon), S7 (the suffix found at the first colon), S8 (the inner colon at the first colon), S10, S11, S12, and S1+N1.
- **Caught by the new row alone (7 passed, 1 failed):** S10 (only an exact known type is stripped), S11 (a suffix ending in a dot is not stripped) and S12 (only letters after the `$`). These are the tightenings a later pass could plausibly make, and before this row no row would have stopped them.
- **S1+N1** (the strip form and the first-colon form both dropped): checked `mutant-out/S1_N1.out:17` → both rows listed as missed. This is the only way the absolute twin goes red.
- The new row stays green on S3, S4, S6 and S9. Other rows catch those (`mutate.out` :3,4,6,9). S9 (strip after the trim) is equivalent on this spelling, because the strip ignores what follows the `$`.

## For B (stream-dot-review)
- inferred, not run: a doubled dot or a dot then a space after the type is refused at head, because `strip_stream` drops everything from the suffix's colon onward and looks only at the first character after it (`$`). cmd says neither opens ([3], [4]). I did not add rows for them: the packet named two rows, and a row for a spelling that does not open constrains a later tightening for no safety reason. Yours to check against the disk with your opener.
- The fixture and both opener scripts are in the evidence folder: `open.cmd`, `open.js`, `open.ps1`, `fs/`.

## For Harmonia: the MAP.md line
None. MAP.md :19 names the rows as `private_spelling_tests`, and this test is inside it.

## Corrections
- My first `open.cmd` call (`cmd //c open.cmd` from Git Bash) did not run the script ("not recognized"). Re-run with the script's full Windows path. Nothing was read from the failed call.
- I first opened with .NET and node and read their "no" as a disagreement with B. It was not: both openers fail before the Win32 dot trim (above). cmd decided it.

## Left out
- A driven `call_librarian` ring with this spelling: the packet asked for a row, and M17-style mutants (guard 3 not taken) are caught by the existing driven rows.
- 8.3 names, `%2e`, double encoding, and the survivors N1-N3: still held (scan_D742 item 5).

## Peak context
checked: `node C:/consonance-scratch/a-d740-private2-evidence/peak.js ~/.claude/projects/C--Consonance-instances-sibling-3d57124e/6fe15f0a-634b-4a04-b5de-8bd96b6b5a4f.jsonl 2026-12-19T21:07:00Z` → `requests 65 peak 86604` (at 21:12Z, before this file was written).

## On disk
- Worktree `C:/consonance-scratch/a-d743-stream-dot-row` (branch `d743-stream-dot-row-A`): code 4e527b4cc, then this hand-back, my carry and my map line. Leave it for the land.
- Evidence `C:/consonance-scratch/a-d743-stream-dot-row-ev`: `fs/` (fixture), `open.cmd`, `open.out`, `open.js`, `open-node.out`, `open.ps1`, `open-ps.out`, `redgreen.js`, `redgreen.out`, `green.log`, `red.log`, `mutate.js`, `mutate.out`, `mutate.err`, `mutant-out/`. Kept for B.
- Cargo target `C:/consonance-scratch/a-d739-target` (reused). Nothing left running, no slot held.

BASE: C:/consonance-scratch/a-d743-stream-dot-row abaafb73d
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d743_pass9_2026-12-19.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d742-guard-review-B_2026-12-19.md :1-40; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d742-guard-A_2026-12-19.md :28-57; C:/consonance-scratch/a-d742-guard-evidence/mutate.js; C:/consonance-scratch/a-d743-stream-dot-row/consonance/src-tauri/src/mcp.rs :25-62, :5745-5854; C:/consonance-scratch/a-d743-stream-dot-row/exo_memory/map/README.md :1-40
NEXT: stream-dot-review B checks the row against the disk and at 3ef143a33 when stream-dot-row is handed on
