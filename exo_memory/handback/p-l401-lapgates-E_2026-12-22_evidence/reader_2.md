# Round 2: ad91e91e4 against the six BLOCKING findings

Raw output in `C:/consonance-scratch/e-l401-work/reader/`: `rust2.txt` (tests kept in `temp_tests2.rs.txt`, same cargo command as round 1), and `node r2.cjs`, `node rf.cjs`, `node ledger2.cjs`, `node elsewhere.cjs`. "Old" below is faf4e1b69.

## The six
- 3a: **passes.** Both two-item lists are allowed.
- 3b: **passes.** `## Read first`, `## 1. READ FIRST` and `**READ FIRST**` are allowed, and so is the real packet_t180_design_research_E.
- 5: **passes.** `ROW5 BASE subfolder, new.txt untracked`: scope and map are both `ok: false` and name new.txt.
- 6: **passes** on the cases I ran in round 1 (`verdict: Verdict::Pass,`, `Verdict::Hold,`, the list item, the diff line).
- 7: **passes** for the committed copy: `newer COMMITTED on a worktree's branch, relative pointer: hashed NEWER`. An uncommitted newer copy still loses, now stated as the rule in GATES.md.
- 8: **passes.** `id corrected D735->D735b: []`. An unworded parallel row's corrected id passes too. The replay still refuses 13 of 105, the same commits.

## New findings: 6 BLOCKING, 1 NIT, 1 FYI
None of the READ FIRST or ledger cases occurs in the 360 packets or 105 ledger commits on disk. The only packet whose answer changed is the one 3b was about.

- **BLOCKING N1, row 3 (a): a list that names no research and never says none was found now passes.** `node r2.cjs`:
  `old deny new allow "## READ FIRST\n1. His words: \"nothing works since the update\".\n2. exo_memory/loop/map_x.md: the chair looked at the launcher and the buttons."`
  A bare `nothing` in one item and `looked at` in another are enough, and quoted words count.
- **BLOCKING N2, row 3 (b): a true READ FIRST list is refused when an earlier line or heading starts with "Read first".** `node r2.cjs`:
  `old allow new deny "- Read first, then build: the order matters.\n\nREAD FIRST: exo_memory/research/x.md"`
  `old allow new deny "## Read first, his words\n- \"go\"\n\n## READ FIRST\n- exo_memory/research/x.md"`
  Only the first match is read, and any case now matches.
- **BLOCKING N3, row 6 (a): a held verdict line is hidden beside a GREEN line when a bracket or `::` follows the word directly.** Rust run, all `ok=true ... VERDICT: GREEN at line 1`:
  `"Verdict: HOLD(graph_gates::scope is red)"`, `"verdict: hold(Verdict::Hold)"`, `"**Verdict: RED(scope::allow)**"`, `"Verdict: HOLD::see below"`.
  By reading the old code, each was red before (not run there). `code_path` accepts any name before the `(` or `::`, the verdict words included. With a space, `HOLD (…)`, it stays red.
- **BLOCKING N4, row 6 (b), left over rather than new: other quoted code holding `Verdict::` is still a form red.** Rust run, `ok=false form=true`:
  `"    verdict: r.unwrap_or(Verdict::Pass),"`, `"    verdict: if ok { Verdict::Pass } else { Verdict::Fail },"`, `"    verdict: vec![Verdict::Pass],"`.
- **BLOCKING N5, row 7: `newer_elsewhere` can pick a copy that is not the newest committed one, and changes a ring where no other branch holds the path.** `git log --all` also reads stashes and backup branches.
  Rust run, a stashed draft and no other branch: `ROW7 stash of a draft, no other branch: hashed THE STASH :: ... committed at dfb5f1f1d, a commit in neither origin/main nor HEAD, the newer of two copies`. GATES.md says an uncommitted copy never outranks a committed one.
  Real repository, the function's git questions replayed over 3,041 hand-backs (`node elsewhere.cjs`): one answer changes, and it is wrong: a branch kept aside in the checkout wins over main's copy, both commits carrying the same second. [One line shortened by E before committing: it named the branch and its commit.]
- **BLOCKING N6, row 8 (b): correcting the machine cell of an old row is now refused.** `node r2.cjs`:
  `machine filled in on an old open row that named none, beside an open L row | old [] new ["X1 second-open"]`
  `old unworded parallel row, machine corrected | old [] new ["L2 parallel-unworded"]`
  The first row already bound every machine, so the edit opens nothing. This came from answering my round 1 NIT about a row moved from D to L; that move is still worth refusing, these two are not. Also still refused: an old open row whose id and words are corrected in one write, with two rows open.
- NIT: with two rows open, closing one and adding a new id with the closed row's exact chunk and opened cells passes: `old ["L3 second-open"] new []`. It needs identical cells.
- FYI: `Search of exo_memory/research for "ledger" turned up nothing.` is still refused.

The slowest `git log --all` for one path took 873 ms here.
Not checked: the builder's new tests and mutants, and anything round 1 did not touch. Both Rust files are restored. `git status --short` also shows a changed `js_green_and_mutants.txt` in the evidence folder, which is not mine.
