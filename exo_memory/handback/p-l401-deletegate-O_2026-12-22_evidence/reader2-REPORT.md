# Second read: push-gate.js r3 against base (and one line of delete-gate.js)

Evidence: `probe1.cjs` -> `out1.txt` (69 decision rows), `probe2.cjs` -> `out2.txt` (real git in Git Bash, 7 delete-gate rows).
"Run" = a row or command in those files. "Read" = from the code only. Line numbers are `trees/r3/hooks/push-gate.js` unless said.
"REAL" = pushed inside a fixture to its own bare origin, then origin was asked whether it holds the key's commit.

Fixtures (bare origin + clone, `main` pushed and clean, cwd = the clone, unless said):
**H** HEAD on `wip`, one unpushed key commit. **L** HEAD on clean `main`, unpushed branch `leak` holds the key (**S**: the branch is named `solo)`; **M**: named `zz`, plus 59 clean branches).
**D** detached HEAD with an unpushed key. **T** key commit on origin only through tag `old`. **G** L plus `gone` and `leak` on origin at main's commit. **out** cwd is the folder above H's clone, no repository.
**F** `wip` with its key already on `origin` (its upstream), plus a second remote `fork` (empty) and `remote.pushDefault=fork`.

## The 13 earlier commands (all run)

All 13 now get the installed gate's decision.

| # | Command | Fixture | base | r3 |
|---|---|---|---|---|
| A1 | `git push origin wip & df -h` | H | DENY | DENY |
| A1 | `git push origin wip # flags: see --help` | H | DENY | DENY |
| A1 | `git push --help & git push origin wip` | H | DENY | DENY |
| A2 | `git push origin HEAD:refs/heads/new # not --all` | D | DENY | DENY |
| A2 | `git push origin HEAD:refs/heads/new & git fetch --all` | D | DENY | DENY |
| A3 | `git push --tags --no-tags` | H | DENY | DENY |
| A4 | `git push -o "" origin leak` | L | DENY | DENY |
| A5 | `git push origin 'solo)'` | S | DENY | DENY |
| A6 | `git push origin zz b0 ... b58` (both gates together about 0.5 s) | M | DENY | DENY |
| B1 | `git push origin main &` ; `... main & wait` ; `... main # wip stays here` | H | pass | pass |
| B2 | `git commit -m "docs: \"git push origin main\" is gated"` | H | pass | pass |
| B3 | `man git push` ; `ssh box git push` ; `gp() { git push; }` ; PowerShell `function gp { git push }` | H | pass | pass |
| B4 | `# don't push yet`, newline, a commit message holding the line `run git push origin main afterwards` | H | pass | pass |
| B5 | `git push origin --delete gone leak` | G | pass | pass |
| B6 | `git push --tags` | T | pass | pass |
| C1 | `git push origin main & df -h` | out | DENY | DENY |

A5's `git -C "(" push` and the other variants of B2, B3 and B4 were not re-asked. B4 returns with another first word: see B3 below.

## A. Weaker than the installed gate (4)

Bash. Each base DENY came from scanning HEAD, or all of HEAD's history, because it misread the line. r3 reads more of the line and scans less.

**A1. Redirections r3 half-reads** (line 182). `>&`, `2>&`, `<>` and `<<<` standing alone match REDIRECT, but the test for "the next word is its file" knows only `>`, `>>`, `<`.
The file word becomes the remote and `origin` becomes the ref. `origin` resolves to `origin/HEAD`, so clean main is scanned. H; run; REAL: the key's commit arrived for each of the four.
- `'git push >& log origin wip'`: base DENY, r3 pass (scans log:origin)
- `'git push 2>& 1 origin wip'`: base DENY, r3 pass (1:origin)
- `'git push <> log origin wip'`: base DENY, r3 pass (log:origin)
- `'git push <<< y origin wip'`: base DENY, r3 pass (y:origin)
- Written after the refs these do no harm (read). `> log` and `&>> log` in the same place are right (run, DENY).

**A2. A redirection between the remote and several refs.** H; run; REAL: the key's commit arrived for both.
- `'git push origin 2>&1 main wip'`: base DENY (took `2>&1` for the ref, so HEAD), r3 pass (main only)
- `'git push origin 2>&1 :gone wip'`: base DENY, r3 pass with NOTHING scanned (first ref is a delete, line 235)
- Cause: the known first-ref-only rule. Without the redirection both gates should pass these (read).

**A3. A quoted branch name that is a shell sign** (lines 180, 183). `words()` has dropped the quotes, so the sign cannot be told from a real one.
L with the branch renamed; run; REAL: the key's commit arrived for each. Rare names.
- `"git push origin '#'"`, `"git push origin '&'"`, `"git push origin '}'"`: base DENY (scans that branch), r3 pass (scans HEAD)

**A4. The push goes to a remote that is not the upstream** (line 195, `remoteOf`; old code, newly reached). F. git names `fork` as the push remote (`for-each-ref %(push:remotename)`, run).
- `'git push 2>&1 | tail -3'`, `'git push &'`, `'git push # to the fork'`, `'git push > log'`: base DENY (whole history, by accident), r3 pass (compares with `origin`, which already has the key). Run.
- Not pushed for real: the brief allows only the fixture's origin. That the key would reach the fork is inferred from git's answer.
- Plain `'git push'` passes on BOTH gates here (run). So the hole is old, but the everyday `2>&1 | tail` form was covered and no longer is.
  Needs `remote.pushDefault` or `branch.<name>.pushRemote`, and a key already on the upstream remote.

## B. Newly refused, not a push or a clean push (4)

All: base pass (unseen), r3 DENY. Run.

**B1. The push is now seen, but the folder it runs in is not.** Clean `main`, cwd **out**; refused as "not a git repo". REAL "Everything up-to-date" for all but the PowerShell one (read).
- `'if cd work; then git push origin main; fi'` (a `cd` after `if` is not followed)
- `'D=work; cd "$D" && timeout 60 git push origin main'` and `'( cd work && timeout 60 git push origin main )'`
- `'env --chdir=work git push origin main'`
- PowerShell: `'Push-Location work; if ($?) { git push origin main }'` (`push-location` is not in line 131's list; `pushd` is)
- By reading, base also refuses the bare form (`cd "$D" && git push`). New here is that the wrapped form is refused too. From inside another repository, that repository would be scanned instead (read).

**B2. `--git-dir` is skipped, not used** (lines 142, 176). The cwd's repository is scanned, not the one being pushed.
- out: `'git --git-dir work/.git push origin main'`: refused as "not a git repo". REAL: up to date.
- H, naming a second, clean fixture: `'git --git-dir <other>/.git push'`: refused for H's key. Real push not run.
- The reverse (cwd clean, the other repository holds a key) passes on both gates (read; base does not see it).

**B3. Prose lines that begin with a keyword.** Same cause as the first report's B4, but only for a line starting `if git push`, `then git push`, `while git push` and so on. H.
- `'# don\'t push yet\ngit commit -m "docs\n\nthen git push afterwards"'`
- `'cat > n.md <<\\EOF\nif git push is refused, stop\nEOF'` and `"cat > n.md <<'END-OF-FILE'\nthen git push again\nEND-OF-FILE"` (delimiters `stripHeredocs` does not know)
- PowerShell: `'<#\nif git push fails, stop\n#>\nGet-Date'`
- An ordinary multi-line commit message with the same line passes (run). A prose line starting with `git push` was already refused by base (read).

**B4. Wrapped pushes that send nothing.** H.
- `'if git push --dry-run origin wip; then echo ok; fi'` and `'timeout 5 git push --help'`
- Consistent with the installed rule, which gates `git push --help` and does not read `--dry-run` (read). Listed because the decision changed.

## C. Installed fails closed, new passes (1)

**C1.** out: `'D=work; cd "$D" && git push origin 2>&1 :gone wip'`: base DENY "not a git repo", r3 pass, nothing scanned. Run; REAL: the key's commit arrived.
Cause: A2's second line. `deleting` is skipped (line 235) before the repository check (line 236). Contrived.

## D. Code that does not do what its comments say (4)

- **D1** (run, A1). Lines 166 and 182 say a redirection is no part of the push and that an operator standing alone takes the next word. Not so for `>&`, `2>&`, `<>`, `<<<`.
- **D2** (run). Line 151 says `timeout`, `env` and `nohup` are read "with its own options and numbers", and the header (line 25) names only OTHER programs as not caught.
  An option whose value is a word stops it: `timeout -s KILL 60 git push` and `env -u FOO git push` are unseen by both gates. REAL (with `origin wip`): the key's commit arrived for both.
- **D3** (run). Line 148 lists `else` and `time`; PowerShell's one-line `if ($a) { git status } else { git push }` and `time -p git push` are unseen by both gates.
- **D4** (run). `delete-gate.js` lines 141-142: "any other bad class matches nothing, as in Bash". Git Bash expands `[[z-a]*` to folders starting with `[`; r3 matches nothing.
  "A bracket that is never closed is read as itself": `x[]*` is not (JS takes `[]` as a valid empty class); Git Bash expands it to `x[]f`. Both commands pass on both gates, so no decision changed.

## delete-gate.js: the one line

7 rows, run. One decision changed for the worse, very minor: with a junction inside a folder named `[z-a]x[y`, `'rm -rf [z-a]x[*'` goes pass -> DENY, though Git Bash leaves that pattern unexpanded.
`[z-a]*` alone passes again, so the first report's D4 is fixed. Better than base: `rm -rf x[*` and `rm -rf [z-a]* aq` are now refused for junctions they would really reach.

## Seen and right

- `git --git-dir push push origin wip` (a git folder named `push`): base pass, r3 DENY. `git --git-dir .git push origin wip`, `git --namespace ns push origin wip`, `timeout -k 5 60 git push`, `nohup git push &`, `! git push`: now seen and scanned.
- `if grep -q "git push" n.md; then ...`, `echo then git push`, PowerShell `if ($c -match 'git push') { Write-Host { git push } }`: still pass.
- `commandStart` never moves past a leading `git`, so no push base sees is lost there (read).
- git 2.53 rejects `--super-prefix` (`unknown option`, run); listing it does no harm.

## Not checked

A real push for A4, for B2's second row and for the PowerShell row; redirect forms in a real PowerShell; what the harness does on a hook timeout; a large repository.
Branch names holding `>` could not be made on this disk, so a ref that looks like a redirection was not tested.

## Totals

Decision rows: 76 (69 push, 7 delete), each asked of both gates. Real pushes in fixtures: 17, not counting set-up.
A 4, B 4, C 1, D 4, delete gate 1.

One line each:
- A1 `git push >& log origin wip`
- A2 `git push origin 2>&1 main wip`
- A3 `git push origin '#'`
- A4 `git push 2>&1 | tail -3` (with `remote.pushDefault` set to another remote)
- B1 `if cd work; then git push origin main; fi` (from outside the repository)
- B2 `git --git-dir work/.git push origin main` (from outside the repository)
- B3 `cat > n.md <<\EOF` + newline + `if git push is refused, stop` + newline + `EOF`
- B4 `timeout 5 git push --help`
- C1 `D=work; cd "$D" && git push origin 2>&1 :gone wip` (from outside the repository)
