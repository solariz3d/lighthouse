# Hand-back: L386 node ringtexts (LAP.md row L384), pane A, machine L, 2026-12-16

Packet: `exo_memory/loop/packet_l386_ring_flake_2026-12-16.md`, "ringtexts — A". Orders: the graph's delivery 11:11:04Z and the chair's 11:11:18Z (the same job; built once). Tier: prove it.

**Result: 0 red on (a), (b) and (c) on the fixed tree; the base is red on all three with the same harness.**

Branch `a-l386-ringtexts`, one commit **ab9d4b5dd2d80878602435ff94d1d3a136091a64** on 0e88f1e1d. A local branch in the shared repository, NOT pushed (the packet names Q the lander).
- checked: `git diff --name-only 0e88f1e1d..HEAD` in the worktree → 2 files, `consonance/src-tauri/src/mcp.rs` and `consonance/src-tauri/src/MAP.md`; `--shortstat` → 12 insertions, 8 deletions.
- checked: `git status --porcelain | wc -l` in the worktree after the commit and after every run → 0.
- checked: added lines, `grep -c -E 'L3[0-9]{2}|D[0-9]{3}'` → 0.

## The change (test module only)
`mod retired_ring_tests` (mcp.rs, the module's `const RING` at base line 5420): the shared constant is gone. A helper `ring(test)` builds `exo_memory/handback/p-<test>-O_2026-12-15.md\nNEXT: Harmonia lands it`, and each of the four ring tests passes its own name: `chair-told`, `chair-posted`, `librarian-told`, `librarian-posted`. The two pointer asserts look for their own test's pointer (`p-chair-posted-O_2026-12-15.md`, `p-librarian-posted-O_2026-12-15.md`). A two-line comment above the helper says why. Nothing outside the module changed in mcp.rs; no production code changed.

`MAP.md`, the row "the board": the dedup belt's seen set is one per process, keyed on pane, millisecond and text, so a test that posts through `board_push` and asserts on the row posts its own text.

## The proof
Harness: `C:/consonance-scratch/a-l386/flake.cjs`, a copy of Q's `h-l385/flake.cjs` (Q's file not edited). What the copy changes is listed at its top: a call_chair batch; a tally of every FAILED row; a check that each run ran the expected number of tests (2 for a pair, 6 for the module), so a filter that matches nothing cannot read green; it runs a COPY of the built binary from scratch, so another seat's build into the shared target folder cannot swap it mid-batch; its own scratch home.

Command, each tree: `node consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- node C:\consonance-scratch\a-l386\flake.cjs <summary> <label> C:\consonance-scratch\a-l386\wt` (the fixed-tree run went through `head.cmd`, which runs that and then the cargo row below). `--wait-game` and `--status` were read before each: no game, no hold, both slots free.

| batch (the binary's arguments) | base 0e88f1e1d | fixed ab9d4b5dd |
|---|---|---|
| (a) `retired_ring_tests::a_committee_pane_s_call_librarian`, 400 runs | **70 red** (all the `…librarian_refusal_is_posted…` row) | **0 red** |
| (b) `retired_ring_tests::a_committee_pane_s_call_chair`, 400 runs | **72 red** (all the `…chair_refusal_is_posted…` row) | **0 red** |
| (c) `retired_ring_tests`, 200 runs | **17 red** (librarian row 11, chair row 7; one run had both) | **0 red** |
| did not launch / ran another test count | 0 / 0 | 0 / 0 |

- checked: `C:/consonance-scratch/a-l386/base.summary` (11:13:17Z to 11:14:11Z) → the base column; first panics at `src\mcp.rs:5451:9` (librarian) and `src\mcp.rs:5436:9` (chair), each board holding only `auth_address`'s row. The call_chair red is now shown on base, not inferred.
- checked: `C:/consonance-scratch/a-l386/head.summary` (11:14:50Z to 11:15:14Z) → the fixed column; "total: runs red 0, runs that did not launch or ran another count 0".
- checked: the two binaries differ: sha256 begins `607146cef2ed67c1` (base, 49,870,336 bytes) and `91454240fabf134c` (fixed, 49,870,848 bytes). Both built to the same file name, one after the other, in this pane's default target folder.
- checked: `cargo test --bin consonance retired_ring_tests`, once, normally, on ab9d4b5dd → exit 0, `6 passed; 0 failed; 0 ignored; 1757 filtered out` (`head.cargo.out`).

**A second check, of a different kind: the rows counted, not the runs.** The harness points the home folder at scratch, so every row the 2,000 runs appended is in `C:/consonance-scratch/a-l386/home/.consonance/board.jsonl`. Counted by pointer text with `grep -o <pointer> | wc -l`:
- checked: base, 2,400 pointer rows posted (4 tests × 600 runs) → **2,041 in the file, 359 dropped** (call_chair 1,015 of 1,200; call_librarian 1,026 of 1,200).
- checked: fixed → `p-chair-told-O_` 600, `p-chair-posted-O_` 600, `p-librarian-told-O_` 600, `p-librarian-posted-O_` 600: **2,400 of 2,400, 0 dropped.**
- checked: `auth_address`'s rows → 2,400, which is one per verb per run on both trees (the throttle absorbs the second). 2,041 + 2,400 + 2,400 = 6,841 = the count of `{"pane"` in the file.
- This is the instrument Q's §3 did not have. It shows the drop itself, on base, and its absence on the fix. inferred: the dropper is the `dedup_key` belt in `board_push` (main.rs:2267, :2605 on this tree); I read the code and counted the rows, and did not print `BOARD_DEDUPED`. The 359 drops against 160 failed rows fits: a drop reds a run only when the asserting test is the one that lost.

## Seen outside the job (not fixed, not this lap's)
**`board.jsonl` gets two rows on one line when two pushes land together.** checked, in the same scratch board file: 6,841 rows and 6,841 newlines, but 859 blank lines and 758 lines that hold two or more rows (95 of them three or more); 0 lines with a row cut inside another. Each row is whole, and its newline lands after someone else's row. inferred: `board_push` appends with `writeln!(f, "{}", line)` on an unbuffered file (main.rs:2611, the append after the dedup check), which is two writes, the row and then the newline, each from its own handle. inferred, not tested: a reader that parses the file a line at a time would lose both rows of such a line. In production one process holds one board, and I did not look for a welded line in a live board file. This is for the librarian's map with E's sweep; it does not hold this landing.

## Corrections (mine)
- My harness's line "scratch home board rows so far" counts non-blank lines (2,835 after base, 5,982 after both). I first read the fixed tree's share (3,147 of 3,600 posted) as rows still being dropped. Counting by text showed 0 dropped; the gap is the welded lines above. Read the per-pointer counts, not that line.
- `node consonance/tools/heavy-run.js --help` prints nothing; the usage is at heavy-run.js:797.

## Left out, and why
- No mutant run (two tests given one text again on the fixed tree). The base column is that case, and the row count shows the mechanism directly.
- (a) and (c) on base were not asked; they are in the table because the same run gives them, and they are the control for this harness copy.
- The production dedup and the board file's append: out of scope by the packet.

## Left running or on disk
- Nothing left running. checked: `tasklist | grep -i -c "cargo\|rustc\|base.exe\|head.exe"` → 0; `--status` free before each run.
- Worktree `C:/consonance-scratch/a-l386/wt` on `a-l386-ringtexts` at ab9d4b5dd, clean. Remove it once landed.
- `C:/consonance-scratch/a-l386/`: `flake.cjs`, `edit.cjs` (the scripted edit), `head.cmd`, `base.summary`, `head.summary`, `base.heavy.out`, `head.heavy.out`, `head.cargo.out`, `head.exits.txt`, `home/` (the scratch board file, 6,841 rows), `bin/` (empty: I removed the two 50 MB binary copies; the harness copies afresh each run).
- The builds went into this pane's default cargo target folder (debug profile); no new target folder was made.
- The one normal cargo run appended 6 rows to the default-data board file in the home folder (249 → 255 lines), as every cargo run of these tests does. I did not remove them.

## For Harmonia
Merge `a-l386-ringtexts` ab9d4b5dd. To re-run (a) and (c): `node C:/consonance-scratch/a-l386/flake.cjs <your summary file> land <your tree>` under heavy-run; it runs (a), (b) and (c) in about 25 s after the build and writes its binary copy and scratch home under `C:/consonance-scratch/a-l386/`. Read the "total:" line and the three batch lines.

BASE: C:/consonance-scratch/a-l386/wt 0e88f1e1d4f43ea69390b17fdedd277e30bee402
SOURCES: exo_memory/loop/packet_l386_ring_flake_2026-12-16.md · exo_memory/loop/graph_L386.json · exo_memory/handback/p-l385-land-Q_2026-12-16.md (§3, lines 56-77) · C:/consonance-scratch/h-l385/flake.cjs · C:/consonance-scratch/h-l385/run1/flake.summary · consonance/src-tauri/src/mcp.rs at 0e88f1e1d (86-100, 783-800, 850-900, 1046-1075, 5395-5500) · consonance/src-tauri/src/main.rs at 0e88f1e1d (847-885, 2255-2300, 2516-2625) · consonance/src-tauri/src/MAP.md (lines 1-21, 56) · consonance/src-tauri/src/graph_gates.rs (102-136, the five gate bodies) · consonance/tools/heavy-run.js (1-45, 797-815) · exo_memory/handback/p-l384-guards-A_2026-12-16.md (head and tail) · exo_memory/map/A.md (tail) · exo_memory/map/README.md (1-30) · C:/consonance-scratch/a-l386/base.summary · C:/consonance-scratch/a-l386/head.summary · C:/consonance-scratch/a-l386/home/.consonance/board.jsonl (counts)
NEXT: Harmonia merge a-l386-ringtexts ab9d4b5dd when the last sink of L386 is green
