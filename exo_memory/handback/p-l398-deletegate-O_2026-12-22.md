VERDICT: HOLD

Seat O (builder, Fable 5.2), L398 deletegate, 2026-12-22. HOLD by the chair's ruling of 08:23Z, and I agree with it: the reworked gate
fails the packet's outcome and score row 2. Nothing is installed and nothing landed. The installed gate (blob a8fbc91b) is untouched.

stopped at: nothing in flight. No merge, commit, push or run was open, and no fix for the critic's eight had been started. The two hook
files were uncommitted in the worktree, one finished fix ahead of the copy the critic read.

## What is committed on `o-l398-deletegate`

- `consonance/hooks/delete-gate.js`, blob 680f4244 (365 lines; the installed gate is 238). NOT for landing.
- `consonance/hooks/delete-gate.test.js`, blob 33524103 (57 rows: the base's 21, the rework's 12, 24 of mine).
- The evidence folder beside this file: the critic's brief, report, probe and output; the same probe asked of the hook as committed
  (`p1-asis.out`); the three attack helpers' reports; `final-probe.tsv`; `ask.cjs`; `carry.md`.
- checked: `git diff --numstat bb6badbb8 -- consonance/hooks/` → 154 added, 27 removed in the hook; 316 added in the test file.
- checked: `git diff bb6badbb8 -- consonance/hooks/ | grep "^+" | grep -cE "D7[0-9]{2}|L39[0-9]|exo_memory|handback"` → 0.

The critic read hook 3328644. The committed hook is one condition later (a cd ended by its own frame's closing character goes with the
frame). checked: `node asis/p1-asis.cjs` (the critic's `p1.cjs` with a fourth gate) → the two copies give the same answer on 90 of 90 rows.

## The eight, against the installed gate

All eight are new against the installed gate. Answers are installed / the rework as left at 593638f67 / the hook as committed
(a = allow, D = deny). Source: `p1-asis.out` in the evidence folder, one example each.

| # | Finding | Example | Answers | Came in with |
|---|---------|---------|---------|--------------|
| 1 | A cd whose argument starts with an escaped character is read as a bare cd, so the delete after it is read in the home folder | `bash -c "cd \"\$DIR\" && rm -rf *"` | a / a / D | this pass (the word reader drops such a word) |
| 2 | A PowerShell line ending in `\` takes the next line's words as targets | `Remove-Item -Recurse -Force .\dist\` then `Get-ChildItem ~` | a / a / D | this pass (the continued-line join, right for Bash only) |
| 3 | LOOSENED: a `[...]` class in a wildcard is read as literal text | `rm -rf wt[12]*` | D / D / a | this pass (my escape of `[` in shared code) |
| 4 | LOOSENED: any `NAME=` in the text stops that variable being expanded | `echo "HOME=$HOME"; rm -rf "$HOME/hw"` | D / D / a | this pass (my `assigned()` in shared code) |
| 5 | A wholly quoted target with a space is cut at the space | `FOO="1" rm -rf "nm old"` | a / a / D | this pass; the PowerShell backtick-space form (a / D / D) was already there |
| 6 | An apostrophe in a comment leaves a subshell's cd in force | `# don't touch sib`, `(cd ../sib && npm run build)`, `rm -rf dist` | a / D / D | the rework as left; one form (`echo "cd"` after such a comment, a / a / D) is this pass's |
| 7 | pushd inside `{ }` or `( )` is followed and popd is not; a function or job body moves the outer folder | `if (Test-Path ..\sib) { pushd ..\sib; npm run build; popd }; Remove-Item -Recurse -Force dist` | a / D / D | the rework as left (5 of 5 rows) |
| 8 | A string run on another machine is read as a local delete unless ssh, docker, podman or kubectl is the first word | `MSYS_NO_PATHCONV=1 docker exec web sh -c "rm -rf wt"`, `wsl bash -c "rm -rf ~/*"` | a / D / D | the rework as left (7 of 9 rows) |

So 1 to 4 are wholly mine from this pass, 5 and 6 are mixed, and 7 and 8 sit in the tip of `origin/d752-gates2-O` too. That tip is not a
fallback: it has 7, 8 and E's blocking row.

One more class the critic marked not blocking, which I would count against the outcome: text at the start of a quoted string that spells
a delete is refused, and the installed gate allows it. checked: 6 of 6 rows a / D / D in `p1-asis.out`, section G
(`git commit -m "rm -rf wt is refused now"`, `grep -rn "rm -rf ~/" hooks`). inferred: this is the most frequent of all in this room's
real traffic, since commit messages and greps name deletes daily. Not measured.

## What the rework does close

- E's blocking row from the third review (`rm -rf ~/"a b"` read as a delete of the folder above). checked:
  `node --test prefix-row.test.cjs` per gate → installed ok 1, ok 2; 593638f67 not ok 1, ok 2; hook 3328644 ok 1, ok 2
  (`out/prefix-row-{base,mid}.tap`, `out/battery-fin.log` in scratch). The row is in the gate's test file at :211 and :217.
- Deletes the installed gate does not see, a / D / D in `p1-asis.out` section J: `bash -c "rm -rf wt"`, `(rm -rf wt/)`,
  `(rm -rf wt 2>&1)`, `eval "rm -rf wt"`, ``x=`rm -rf wt` ``, `pwsh -c "rm -Recurse wt"`, `& { cd ..; Remove-Item -Recurse sib }`,
  `pwsh -NoProfile -Command "& {Remove-Item -Recurse wt}"`.
- A hidden cd then a delete in the same place: `(cd "../wt" && rm -rf .)`, `bash -c "cd '../wt' && rm -rf ."` (E's third set).
- Against the rework as left: checked: `node final-probe.cjs` on 3328644 → "rows 87 · with a claim 73 · fin differs from want in 2 ·
  wrong on pre2 and right on fin: 56 refusals gone, 10 misses closed". The 2 were fixed in the committed hook by their own rows, red
  then green.
- E's three sets on 3328644, `bash run-battery.sh fin fin`: attack 16 of 16; e-vary 6 of 6; attack2 4 closed, 15 holes on both, 0
  false denies; attack3 0 flags; subset "commands 20000 · base targets missing on head in 0"; home-prop "under home beyond base: 0";
  cwd-prop 480 of 960, the installed gate's own 480 (593638f67: 768). Not re-run on the committed hook.
- Still open on all three gates: `bash -c "rm -rf \$HOME/hw"`, the `'\''wt'\''` forms, `(rm -rf wt>/dev/null)`, `find -exec`, `xargs`.

## The smaller design, starting from the installed gate

Not built. Every line here is inferred until it is.

**Keep the installed reader whole, and add one thing: hand it the nested commands.**

1. The installed gate's code is not edited at all: its split, its words, its cd rule, its variable, wildcard and list reading. Its
   answer is always part of the answer. Nothing it catches can then be lost, by construction and not by a sample. My four changes to
   shared code go; findings 3 and 4 are those changes.
2. The hook passes on the tool name it already reads (`delete-gate.js:225` at the base; `decide` at :229 never gets it). One reader for
   two shells, not told which, made findings 2 and 5 and the backtick rules: `\` at a line's end, a backtick, `\"` and `''` each mean
   something else in Bash and in PowerShell.
3. One new function, `nested(text, shell)`. It returns the texts that shell would itself run as commands: the inside of `( )`, `$( )`,
   `{ }` and Bash backticks, and the string after `-c`, `-lc` or `-Command` when the command word is a local shell (bash, sh, pwsh,
   powershell), which also names the inner shell. It follows quotes and `#` comments only to find where these begin and end. If it ends
   with a quote or bracket open, or meets a form it does not model, it returns nothing and the installed answer stands.
4. Each nested text goes back through the installed reader, in the folder the installed reading holds where that text opens, with a
   depth cap and a size cap. A cd inside ends with it, because the call returns. No frames, no second word reader, no rule for undoing a
   cd, no list of remote commands.
5. Proof by three properties in place of a row per case. (a) A command with nothing nested gets the installed decision exactly: the
   base's 21 rows, plus real Bash and PowerShell lines from the session logs, where a zero false-deny count can be measured. (b) A
   command wrapped in each nested form names what the installed gate names for it typed alone in that folder. (c) The installed targets
   are always among the new ones. E's three sets are the acceptance rows.

What it gives up on purpose, each a miss the installed gate has today and never a new refusal: a quoted string that is not a local
shell's `-c` argument is not read (`eval "…"`, strings after ssh, docker or wsl, commit messages, grep patterns), which removes finding
8 and the six "text, not a delete" rows together; a cd inside `{ }` does not reach past the brace, and pushd, functions and jobs are not
followed outward, which removes 6 and 7; the continued-line join and `cd -` are left as the installed gate has them.

Its own risk: `nested()` is still a quote scanner, and my map line of 12-20 says a gate should not parse quotes. The difference is what a
mistake costs: a nested text it misses gives the installed answer; one it invents can refuse only where delete words follow an opener
it paired wrongly. Property (a) on real lines is the measure. It is wrong if (a) or (b) needs a list of exceptions to pass; then the gate
stays as installed and nested deletes are a named gap.

## The chair's facts

None wrong. checked: `exo_memory/research/review_convergence_2026-12-06.md:47-48` (two read rounds), `:53` (remove or split a rule),
and `:54` (a blocking gate's false-deny budget is zero) say what the order says. Two precisions: the critic's copy is one condition
behind the committed hook, with the same answers on all 90 rows; and three of the eight were not made by this pass (table above).

## Figures, each beside its command

- `node --test --test-reporter=tap consonance/hooks/delete-gate.test.js` on the committed files, after the stop order → tests 57,
  pass 56, fail 0, skipped 1, 5,067 ms. The skip is the file's own rule for a temp folder outside the fixture. Before: the base's 21
  rows, 3,126 ms (`out/battery-fin.log`). The same 57 rows took 13,543 ms earlier in the pass, while other seats' runs held the machine.
- The 13 rows of the second rewrite against the hook before it (deafd65f) → tests 57, pass 44, fail 12, skipped 1; the one green is a
  guard row. The first 9 rows against 593638f67's hook → tests 42, pass 33, fail 8, skipped 1.
- `node asis/p1-asis.cjs` → 90 rows; rows where the installed gate allows and the committed hook denies, by section: A 4, B 6, C 6, D 3,
  E 3, F 5, G 6, H 7, J 12 (J is the catches), K 2; rows where the installed gate denies and the committed hook allows: I 9.
  Fixture intact: true.
- Speed (score 3): no figure on the committed hook; the run was not made. An early copy (e305d89f), `node speed.cjs new 6`, hook run
  median ms installed | new: `git status` 42.5 | 41.5; `rm -rf build` 55.7 | 53.7; quoted cd then delete 51.8 | 55.4. The critic's parse
  times show one real slowdown: a cd to a `/tmp/...` path calls cygpath in both readings, 22 to 25 ms installed against 49 to 70; three
  such cds 71 to 76 against 141 to 152 (`critic-REPORT.md`).
- Mutation run (score 4): not run. 43 mutants are written (`mk-mutants.cjs` in scratch), none was run.

## Helpers, and what each was for

Four `swarm-worker` helpers, 497,122 tokens together. Three attacked my first fix, each by a different way in and none seeing another's
answer: H1 ran it (137,674 tokens), H2 read the code (75,546), H3 read the history (144,163). One fresh critic read the result against
the goal and E's three sets, without my reasoning or the helpers' reports (139,739 tokens, 378 s). No second critic round.

Findings from one helper only: nine. H2's five (a backslash read as the drive root, an escaped `&` or backtick cutting a word, an
escaped pair in a PowerShell list, a throw on `[`, `cd -`), H1's three (an escaped space, `rm -rf ''`, `cd x & rm`), H3's one
(PowerShell doubled quotes). All nine held up as facts when I opened them. I fixed H2's five, and the critic then showed two of those
fixes were wrong themselves (findings 1 and 3).

Against the swarm map's test: single-helper findings did hold, so the ways in were different. Its other test also fired: my first-pass
green (57 rows, the battery, three helpers answered) fell to the critic.

## My corrections

- I took the `[` escape and `assigned()` for safe changes to shared code. Both loosened the installed gate. The subset check could not
  see it: its 20,000 commands hold no wildcard class and no assignment.
- My fix for "a backslash read as the drive root" made finding 1. My continued-line join made finding 2.
- A comment in the test file says quoted text that spells a delete is refused "as the installed gate always did". That holds only after
  a `;`, `|` or `&&` inside the quotes. At a quote's start the installed gate allows. The comment is wrong as worded and is committed so.
- I fixed each helper finding as its own case, through two rewrites and 24 rows, before any critic had read the design. The critic's read
  belonged before the fix round. That is where this node's time went.
- A row with several commands stops at its first failure, so the later commands in a row were not each seen red.
- Earlier in the pass: two rows of mine were wrong (one held commands the base also refuses; one expected a trailing backslash that
  path.resolve drops); my first fix was quadratic (17 s on a 100 KB line) until capped; my first lead-word filter lost
  `& "Remove-Item" -Recurse x`.
- H2 was wrong once: it counted `& { Set-Location ..; npm test }; Remove-Item -Recurse build` as a false deny; in PowerShell that cd
  stays in force.

## What I opened

The packet; the swarm and suite-speed maps of 12-21 and 12-22; `exo_memory/map/O.md:770-788`; E's three review hand-backs and their
evidence; `p-d752-gates2-O_2026-12-20.md`; `consonance/GATES.md:160-190`; the three helpers' reports and H3's generator output; the
critic's report in full, its `p1.cjs` and `p1.out`; `review_convergence_2026-12-06.md:40-57`; the installed hook at bb6badbb8.

## Not checked, and not done

- No second critic round, no mutation run, no fix for the eight, no final speed run. The critic's three weak rows are not strengthened.
- The battery and `final-probe.cjs` ran on 3328644, not on the committed hook. The large-input timings were not re-taken after the last
  rewrite.
- No shell was run to confirm what each shell would delete; every answer is the gate's decision on a fixture. The real home and temp
  folders were never sent through the hook. Held folders were not attacked.
- GATES.md and MAP.md are untouched; neither needs a change on a HOLD. No CHANGELOG entry, since nothing lands.

## Left on disk, nothing left running

- `C:/consonance-scratch/o-l398-deletegate`: the worktree, kept for the next pass, not landed.
- `C:/consonance-scratch/o-l398-deletegate-ev`: gate copies under `trees/` (base, mid, new, pre2, fin, asis), E's harnesses, `out/`,
  the helpers' folders, the critic's folder. `critic/p3.out` stays there and is not committed: three of its lines hold this machine's
  temp path.
- Not installed. `~/.claude/shell/hooks/delete-gate.js` was not written by this node.

## Outside my piece

- The installed gate's own false denies, seen and left: `rm -rf \` with the target on the next line is read as the drive's root; `cd -`
  and `Set-Location -Path:"x"` are read as home; `rm -rf ~/"a;b"` is read as `~/`.
- The gate's watchdog timer cannot fire during a synchronous parse, on the installed gate too.
- `exo_memory/research/INDEX.md` has no line for the delete gate's reviews.

## MAP.md lines for Harmonia

None. No source file was added, removed or reshaped on a branch that lands.

BASE: C:/consonance-scratch/o-l398-deletegate bb6badbb880053c2ba0ca093f06e677485c6103e
NEXT: Harmonia leaves the delete gate as installed and lands nothing from this branch when the HOLD is read; the chair cuts the next pass from "The smaller design" above
