# D752 review (E), node `gates` (O, d752-gates-O b2f90babf): findings

Checkout: detached at b2f90babf in C:/consonance-scratch/e-d752-chk-gates (removed at the end). BASE copies of delete-gate.js, push-gate.js and scratch.js in C:/consonance-scratch/e-d752-gates-probe/base/.

## Reproduced O's claims
- delete-gate.test.js from the branch, run against BASE's delete-gate.js + push-gate.js: 24 tests, 23 pass, 1 fail ("a delete spelled inside a quoted argument …"). On the branch: 24/24. `dg-red-at-base.txt`, `dg-green-branch.txt`.
- D751 diff demo (b070cd9ee..74499bf37 --list): the cargo, `whole crate` and `not narrowed` lines are byte-identical to O's d751-after.txt (paths normalised); `committee_brief_tests::` is selected. `d751-demo.out`.
- Mutants: `mutants-run.log` (O's 23 plus E1-E3, mine).

## BLOCKING 1: the quote-aware split lets real deletes through that BASE refused
`attack.cjs` sends 16 commands through BASE's hook and the branch's, against a tree whose worktree/ holds a junction (`attack.out`). Six real deletes were refused at BASE and are now allowed:
- PowerShell: `Get-ChildItem "C:\Temp\"; Remove-Item -Recurse worktree; Test-Path "C:\Users\"`. In PowerShell `\` is not an escape, so `"C:\Temp\"` is a closed string. push-gate's splitOutsideQuotes (push-gate.js:112) reads `\"` as escaped inside a string, so it treats everything up to the next `"` as one string and never splits on the `;`.
- Bash and PowerShell: two apostrophes in `#` comments around a delete line (`echo start # don't` / `rm -rf worktree` / `echo end # it's done`). The splitter does not know about comments, so it reads `'…'` as one string across the newline.
- `bash -c "cd .; rm -rf worktree"`, `sh -c 'true && rm -rf worktree'`, `powershell -Command "Get-Date; Remove-Item -Recurse worktree"`. The header calls "a delete inside a script string" NOT CAUGHT, but BASE did catch these through its quote-blind split. The change loses that, and neither the hand-back nor the header says so.
- `shell-semantics.out`: run with a harmless echo in place of the delete, each shell does run the hidden statement (PowerShell `"C:\Windows\"; Write-Output …`; both shells' comment forms).
- **Live:** the installed ~/.claude/shell/hooks/delete-gate.js (git hash-object 4e2d84a5) is origin/main's blob and the branch's. push-gate.js is 228ddd2b, also the same. Their mtime is 2026-12-20 15:48:04. settings.json:132 and :137 run those installed copies. The same attack against the installed folder gives the same six LOOSENED rows (`installed.out`).
- Fix direction (O's or the lander's call): split by shell. Use tool_name: PowerShell gets backtick-only escapes and `''` doubling, with no `\` escape. Strip `#` comments, a `#` at a word start outside quotes, to the end of the line. Read the string argument of `bash -c` / `sh -c` / `powershell|pwsh -Command|-c` as a command and gate it, or keep the old quote-blind split for those wrappers. Tests: the six rows in attack.cjs, each red on b2f90babf.
- The same splitter in push-gate.js has the same blind spots for a hidden `git push`. That is on BASE and outside this node; noted, not blocking here.

## BLOCKING 2: touched-tests narrows main.rs past the tests that read main.rs as text
- About 20 test sites `include_str!("main.rs")` and anchor on the first occurrence of a signature in the whole file. Examples: main.rs:14213-14217 in provenance_tests (`src.find("fn run_distill(")`), :29110 and :29786 (`split("fn drain_inboxes(").nth(1)`), :6054 and :16450 (`s.find(name)`). So a hunk inside ANY test module can change what they read.
- touched-tests.js skips the literal check for main.rs itself (`if (mainLines && c.path !== MAIN_RS)`) and narrows a main.rs hunk to the modules it overlaps.
- Demo (`tt-underselect.out`), a throwaway detached commit that adds one comment line inside intake_light_tests (main.rs:12025: `// a comment naming fn run_distill( by its signature`):
  - branch tool: the cargo filter gains `intake_light_tests::` only, there is no `whole crate` line, and it ends "0 changed files read by no test";
  - BASE tool: `whole crate consonance/src-tauri/src/main.rs`.
  - A node replica of provenance_tests' anchor: before, it reads line 13934 and the body has `keep_distilled(&out, &entries, &dir, ts)?` → true; after, it reads line 12025 → false.
  - So the test would go red, and the narrowed check does not select it. Inferred for cargo: replicated in node, not compiled.
- harmonia.md:23 makes the named tests the whole check for a train "already read clean" ("check it"), so this under-selection is a real gap.
- Fix: whenever main.rs changes, add every test module holding `include_str!("main.rs")`, or a `"main.rs"` literal generally. Test: the probe above, red on b2f90babf.
- Checked: no test module uses another's items in code. The only cross-module `x_tests::` references are in comments (main.rs:297, 11271, 17691, 25426). So the line-range rule is otherwise sound today.

## Notes (not blocking)
- O's own "not mutated": hunk lines read on the head side. See E2 in `mutants-run.log`.
- Mutants (`mutants-run.log`, heavy-run BelowNormal): O's 23/23 CAUGHT, reproduced. Of mine:
  - E2 (hunk lines taken from the BASE side) is CAUGHT. O named it as not mutated, but the T4 row does catch it.
  - E1 (an indented `mod` read as top-level) SURVIVED. Low impact, because the reading skips past each closed block.
  - E3 (backtick no longer escapes outside quotes) SURVIVED: no row pins the splitter's backtick-outside-quotes rule. It bears on BLOCKING 1, since the rule is right for PowerShell and wrong for Bash, where a backtick is a substitution.
- Cleanup: checkout C:/consonance-scratch/e-d752-chk-gates and probe dir C:/consonance-scratch/e-d752-gates-probe removed. The probe commit was detached and never on a branch.
