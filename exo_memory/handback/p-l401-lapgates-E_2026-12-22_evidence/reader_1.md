# Fresh read of e-l401-lapgates (faf4e1b69) against packet_l401_lapgates, round 1

6 BLOCKING, 7 NIT, 6 FYI. Scripts and raw output: `C:/consonance-scratch/e-l401-work/reader/`.
JS commands are `node <that folder>/<script>`. The Rust command, once, with two temporary tests (kept as `temp_tests.rs.txt`, output `rust.txt`, both source files restored):
`CARGO_TARGET_DIR=C:/consonance-scratch/e-l401-target node consonance/tools/heavy-run.js --run --priority belownormal --cmd "E reader: one cargo test" -- cargo test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- reader_tmp --nocapture`

## Row 1, the title ruling
No BLOCKING. The refusal gives `prove it (<name>)`, and that line passes.
- FYI: over the 360 packets on disk, rewritten as `check it`, "no; yes", the title rule stops one, `packet_l393_drivetest` (`hb.cjs`). GATES.md says so. The rule reads titles only, as ruled.

## Row 2, the BRIEF line
No BLOCKING. Missing or malformed gives a form red. 135 of the 137 hand-backs on disk whose verdict reads GREEN have no such line, expected for files older than the rule.
- NIT: `BRIEF: wrong: the count` passes with no path; the row's form is `wrong: <what, path>`. Output: `ROW2 "BRIEF: wrong: the count" ok=true`.
- FYI: `**BRIEF: held**` and `- BRIEF: held` are form reds that say "no BRIEF: line". Same strictness as VERDICT, and tested on purpose.

## Row 3, READ FIRST names research
- **BLOCKING 3a (b): a list that says none was found and names what was searched is refused when the two are separate items.** `node rf.cjs`:
  `deny "## READ FIRST\n- No research found.\n- Searched: exo_memory/research and arXiv, for lap gates."`
  `deny "## READ FIRST\n1. Research: nothing was found.\n2. What was searched: exo_memory/research/INDEX.md, grep \"lap gate\"."`
  The row says such a list passes. `saysNoneFound` (tier-gate.js:604) wants both in one logical line, and a test asserts the refusal ("the two are said together"). One-line wordings also refused: `Searched exo_memory/research for "ledger": nothing.` and `No research on this exists (searches: INDEX.md, arXiv).`
- **BLOCKING 3b (b): a read-first list that does name research is refused when its heading is not the exact upper-case form.** `node rf.cjs`:
  `deny "## Read first\n- exo_memory/research/x.md"`, `deny "## 1. READ FIRST\n- exo_memory/research/x.md"`, `deny "**READ FIRST**\n- exo_memory/research/x.md"`
  Real packet, judged as new, `node real_readfirst.cjs`: packet_t180_design_research_E_2026-11-26.md has the line "Read first, so this does not repeat it: `research/ai_slop_ui_survey_2026-10-29.md` ..." and gets "It has no READ FIRST list, so it names no research."
  `## Read first` heads real packets d734 to d740. READ_HEAD and READ_LINE (:571, :573) have no `i` flag.
- NIT: any web address counts as research: `allow "## READ FIRST\n- http://localhost:3000/"`.
- FYI: the gate also refuses a packet with no list at all, which goes past the row's words; 26 such packets on disk name a research file elsewhere in their text. It is documented.

## Row 4, the file handed on
No BLOCKING. With an absolute path every gate reads that file, and all 39 hand-backs recorded in lap.jsonl are absolute.
- NIT: a repo-relative path reads the room's copy, so an older GREEN there passes while the worktree's file says HOLD: `ROW4 relative: GateOut { ok: true, ... "VERDICT: GREEN at line 2 ..." }`. Documented as the rule, but this packet's own NEXT line gives a relative path, and `hand_on` hints at the absolute one only when the room has no file.

## Row 5, a file never added
- **BLOCKING 5 (a): with a BASE that names a subfolder of the worktree, a never-added file outside that subfolder passes.** Rust run:
  `ROW5 BASE root, new.txt untracked, scope: ok: false ... holds 1 file(s) never added to git ... new.txt`
  `ROW5 BASE subfolder, new.txt untracked, scope: ok: true, "1 changed path(s), all inside node n1's allow-list"`, and map is `ok: true` too.
  `git ls-files --others` lists only below its folder, while the diff and `git status` beside it cover the whole tree (graph_gates.rs:416). No hand-back on disk has used such a BASE.
- NIT: a new file staged but not committed passes `map` (scope catches it): `ROW5 BASE root, new.txt staged only, map: ok: true`.
- FYI: the room's own checkout holds 650 untracked files, so a node whose BASE is C:/Consonance/lighthouse is always red. I found no graph hand-on that used it, only landing hand-backs.

## Row 6, quoted `Verdict::`
- **BLOCKING 6 (b): quoted code holding `Verdict::` is still read as a second, malformed verdict line when a field named `verdict` comes first.** Rust run, each line in a fenced block under `VERDICT: GREEN` / `BRIEF: held`:
  `ROW6 "    verdict: Verdict::Pass," ok=false form=true ... line 4 ... reads as a verdict line but is not the machine form`
  `ROW6 "    verdict: Verdict::Hold," ok=false form=false ...`: this one takes the red route, not the return to the pane.
  The same for "- `verdict: Verdict::Pass` in x.rs" and a diff line. `code_path` looks only at what follows the first word. No hand-back on disk has this line yet.
- FYI: the real case (p-d758-read-B:41) now passes. Two near misses remain on disk, neither of them code.

## Row 7, the newer of two copies
- **BLOCKING 7 (a): with an older copy on origin/main and a newer one in a worktree, a relative pointer gets the older one hashed, and the line does not mention the other.** Rust run, real repositories:
  `ROW7 older on origin, newer COMMITTED on a worktree's branch, relative pointer: hashed OLDER :: [digest at ring: git-blob b074d105... 6 bytes, committed at origin/main, ...]`
  The same when the newer copy is uncommitted, in the worktree or in the checkout. An absolute pointer into the worktree hashes the newer.
  The fix compares origin/main with HEAD only. Leaving out the checkout's uncommitted file is an earlier, tested decision; the worktree case is not covered by it.

## Row 8, the ledger's write
- **BLOCKING 8 (b): correcting the id of an old open row is refused when the ledger already holds two open rows.** `node ledger2.cjs`, on the real ledger at 929ad9398:
  `open at 929ad9398: L384 L, D733 D, D735 D`
  `id corrected D735->D735b: [["D735b","second-open","D733"]]`
  The row says editing an old row is never refused. Rare: no id has changed in the ledger's 105 commits, and only one row is open today. An old unworded parallel row would go the same way (inferred).
- NIT: two writes that leave a second open row pass silently, `node hook.cjs`: `second open same id => (silent allow)`; `machine cell changed D->L => (silent allow)`. The second shuts the first lap, but it is also an edit of an old row.
- FYI: replay over 105 commits refuses 13 (`ledger.cjs`), the same as the builder's figure. Closing a row, and closing one while opening the next, pass.

## Documents
- NIT: GATES.md, "editing an old one ... never refused", is false in the case under row 8.
- NIT: GATES.md and COMMITTEE.md say a quoted line of code is not read as a verdict line; false for the lines under row 6.
- The figures I re-ran hold: 16 lists naming none, 13 of 105, one of the eight.

## Tests
- `node --test --test-reporter=tap` on tier-gate.test.js, tier-gate.lap.test.js, lap-open.test.js: 169 pass, 0 fail (`js_new.txt`).
- The same tests over the old tier-gate.js and lap-open.js (from ad629e6fb): 38 fail (`js_old.txt`), rows 1, 3 and 8 among them. Two of the 38 (the D688 and D689 packet rows) fail most likely because my extracted copy lacked those packets (inferred).
- Rows 2, 4, 5, 6 and 7 each have a Rust test that is red in the builder's rust_red.txt. I read that file and did not re-run old Rust code.

Not checked: the full Rust modules after the change, the builder's mutants, `hand_on` in the running app, D's machine, and the uncommitted hand-back in the worktree (not opened).
