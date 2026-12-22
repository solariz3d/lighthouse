# Fresh read: push-gate.js and delete-gate.js, r2 against base

Evidence: `probe1.cjs` -> `out1.txt` (62 decision rows), `probe2.cjs` -> `out2.txt` (truth checks with real git and Git Bash, timings, delete gate).
"Run" = a row or a real command in those files. "Read" = from the code only. Line numbers are `trees/r2/hooks/push-gate.js` unless said.
"REAL" = the push was run in a made-up fixture to its own bare origin, then origin was asked whether it holds the key's commit.

Fixtures (each: bare origin + clone, `main` pushed and clean, cwd = the clone, unless said):
- **H**: HEAD on branch `wip`, one unpushed commit with a key.  **L**: HEAD on clean `main`; unpushed branch `leak` holds a key.
- **D**: detached HEAD with an unpushed key commit; every branch clean.  **T**: tag `old` (key commit) already on origin through the tag only; HEAD on clean `main`.
- **outside**: cwd is the fixture root, no repository.

## A. Weaker than the installed gate (6)

**A1. A `-h` or `--help` anywhere later in the segment hides the push** (line 179). The splitter does not split at a lone `&` or stop at `#`, so another command's `-h` counts. Bash, H.
- `'git push origin wip & df -h'`: base DENY, r2 pass, no ledger row. Run. REAL: with `& printf x; wait` in place of `& df -h`, git sent the key's commit. That `df -h` changes nothing for git is read.
- `'git push origin wip # flags: see --help'`: base DENY, r2 pass, no ledger row. Run. REAL: the key's commit arrived.
- `'git push --help & git push origin wip'`: base DENY, r2 pass. Decision run; the real line not run.
- For contrast, `'git push origin wip -h'` also goes DENY -> pass, and that is right: git prints usage, exit 129, sends nothing (REAL).

**A2. `--all` / `--branches` / `--mirror` after a lone `&` or `#` replaces the named ref with "every branch"** (lines 180-183: `if (!every)` skips the named refs). Bash, D.
- `'git push origin HEAD:refs/heads/new # not --all'`: base DENY (scans HEAD), r2 pass (scans `--branches`). Run. REAL: the key's commit arrived.
- `'git push origin HEAD:refs/heads/new & git fetch --all'`: base DENY, r2 pass. Run.
- Needs a source no local branch holds (detached HEAD; a tag or a sha by reading).

**A3. `--tags --no-tags` scans tags only** (lines 180-182). Bash, H.
- `'git push --tags --no-tags'`: base DENY (HEAD), r2 pass (`--tags`). Run. REAL (push.default=current): the key's commit arrived. Contrived.

**A4. An empty quoted word is dropped, so the next word shifts** (line 166, `.filter(Boolean)`). Bash, L.
- `'git push -o "" origin leak'`: base DENY (origin:leak), r2 pass (reads remote `leak`, scans HEAD). Run. REAL (origin with receive.advertisePushOptions): the key's commit arrived.
- `'git push "" leak'` also goes DENY -> pass, but git refuses it (`bad repository ''`), so no harm there.

**A5. `bare()` takes a bracket off a quoted name that really has it** (lines 150-155, 166). Bash.
- L with the branch renamed `solo)`: `"git push origin 'solo)'"`: base DENY, r2 pass (`solo` does not exist, so it scans HEAD). Run. REAL: the key's commit arrived.
- H moved to a folder named `(`, cwd its parent: `'git -C "(" push'`: base DENY, r2 pass, no ledger row (`(` becomes empty and is dropped, so `-C` eats `push`). Run; real push not run. Rare names.

**A6. Many refs in one push take the hook past its own 10 s timeout** (one full scan per ref, lines 183 and 238-249). Bash; L-like, branch `zz` holds the key, 59 clean branches.
- `'git push origin zz b0 b1 ... b58'` (60 refs): base DENY in 0.3 s; r2 DENY but after 10.5 s. 20 refs: 0.2 s against 3.7 s. Run, one timing each, tiny repository.
- `~/.claude/settings.json` line 162 gives this hook `timeout: 10`. That the harness lets a command run when its hook times out is INFERRED, not tested. If so, this push goes out unscanned. The 8 s watchdog does not help: see D2.
- Base scanned only the first ref, so it missed a key in a later one; r2 is better there (`'git push origin main leak'`: base pass, r2 DENY).

## B. Newly refused, not a push or a clean push (6)

All run. On H unless said. The refusal needs an unpushed key on what gets scanned, or a cwd that is no repository.

**B1. Words after a lone `&` or `#` are read as refs, and an unknown ref means HEAD.** `main` is clean; `wip` is checked out.
- `'git push origin main &'`: base pass (scans main), r2 DENY (main, HEAD). REAL (with `wait`): "Everything up-to-date", the key's commit not sent.
- `'git push origin main & wait'` and `'git push origin main # wip stays here'`: same change.

**B2. An escaped quote directly before `git` inside a message.** `words()` turns `"docs: \"git` into `docs: \git`, which the path pattern on line 168 takes for a path to git; line 169 checks only the words before it.
- `'git commit -m "docs: \\"git push origin main\\" is gated"'`: base pass, r2 DENY. Git Bash passes it as one argument (run with printf).
- `'curl -s localhost -d "{\\"cmd\\":\\"git push origin main\\"}"'` and `'grep -n "\\"git push origin" notes.md'`: same change.
- This is the likeliest one in daily use: commit messages and JSON bodies in this project name `git push`.

**B3. `git push` as plain arguments or a definition.** Base pass, r2 DENY for each:
- `'man git push'`; `'ssh box git push'` (a push elsewhere, scanned here); `'gp() { git push; }'`
- PowerShell: `'Write-Host Done, now run git push'`; `'function gp { git push }'`
- `'echo next: git push origin main'` is now scanned as a push (passed here because main is clean).

**B4. Prose lines, when the text is split at newlines.** Base pass, r2 DENY:
- `'# don\'t push yet\ngit commit -m "docs\n\nrun git push origin main afterwards"'`: the apostrophe in the comment leaves a quote open, everything is split, and the message's line reads as a push.
- PowerShell: `'<#\nlater we git push\n#>\nGet-Date'`
- Heredocs opened with `<<\EOF` or `<<'END-OF-FILE'` are not stripped (old), and a body line `Then run git push origin main` is now scanned as a push (passed here, main clean).

**B5. Deleting two remote branches.** L, with `gone` and `leak` on origin at main's commit, a local `gone`, and local `leak` ahead with the key:
- `'git push origin --delete gone leak'`: base pass, r2 DENY (scans `leak`). REAL: both deleted, nothing sent. `--delete` / `-d` is not read by either gate; r2 now meets it on every name.

**B6. `--tags` when the remote already has the tag.** T:
- `'git push --tags'`: base pass, r2 DENY. REAL: "Everything up-to-date". The scan leaves out only remote-tracking branches, so a commit the remote holds only through a tag counts as new. Every later `git push --tags` in such a repository is refused.

## C. Installed fails closed, new passes (1)

**C1.** Same cause as A1. outside: `'git push origin main & df -h'`: base DENY ("not a git repo"), r2 pass, no ledger row. Run.

## D. Code that does not do what its comments say (4)

- **D1** (run, B2). Lines 145 and 169 say a word with an escape is not trusted as standing before git. The word taken as `git` is not checked itself.
- **D2** (run, A6; old, also in base). Lines 20 and 271 say the 8 s watchdog refuses a slow scan. The scan is all `spawnSync`, so the timer cannot fire during it: the 10.5 s run answered with the ordinary key refusal. By reading, a clean scan over 8 s passes.
- **D3** (run, A5). Line 148 says a bracket that belongs to the word stays. An unpaired one in a real name does not.
- **D4** (run). delete-gate.js line 141 says `[z-a]` is read as itself "as the shell reads it". Git Bash did not match a folder `[z-a]q` with `[z-a]*`; r2 does.

## E. Pushes still not seen, or not scanned for what they send (short; both gates alike unless said)

Run: `git push origin :` (matching refspec, taken as a delete); `git -C $(git rev-parse --show-toplevel) push`; `cd . & git push`; `time -f '%e s' git push`; `git commit --allow-empty -m "a b" & git push`;
PowerShell `if (Test-Path C:\repo) { git push }` (a backslash is not a PLAIN character); `git -C "" push`; `git pu""sh`; `git \` + newline + ` push`; `git push --mirror` with a key only in the stash (that `--mirror` sends `refs/stash` is read).
Read: `git --git-dir d push` is now seen, but `d` is skipped and the cwd's repository is scanned.

## delete-gate.js

7 rows. One decision changed for the worse, and it is minor:
- Bash, a folder `[z-a]q` holding a junction: `'rm -rf [z-a]*'`: base pass, r2 DENY. Git Bash leaves `[z-a]*` unexpanded, so that folder is not a target (run with printf).

The other changes are right, all run: `Remove-Item -r wt` now refused (PowerShell 5.1 resolves `-r` to `Recurse`); `Remove-Item -Recurse -Path clean, c2` no longer refused for junctions elsewhere in the cwd, and `-Path clean, wt` still refused;
`rm -rf x[* wt` and `rm -rf x[*` now refused (Git Bash does expand `x[*` to `x[y`). In PowerShell `x[*` is an invalid pattern and errors, so a refusal there would be for a command that removes nothing (gate row not run).

## Not checked
What the harness does on a hook timeout; `git push --help & ...` and `git -C "(" push` for real; a large real repository; hooks other than these two.

## Totals
Decision rows: 74 (62 in probe1; in probe2 2 push rows, 3 timing rows, 7 delete rows), each asked of both gates. Real pushes in fixtures: 12.
A 6, B 6, C 1, D 4, E 11 (10 run, 1 read), delete gate 1.

One line each:
- A1 `git push origin wip & df -h`
- A2 `git push origin HEAD:refs/heads/new # not --all`
- A3 `git push --tags --no-tags`
- A4 `git push -o "" origin leak`
- A5 `git push origin 'solo)'`
- A6 `git push origin zz b0 b1 ... b58`
- B1 `git push origin main &`
- B2 `git commit -m "docs: \"git push origin main\" is gated"`
- B3 `man git push`
- B4 `# don't push yet` + newline + `git commit -m "docs` + two newlines + `run git push origin main afterwards"`
- B5 `git push origin --delete gone leak`
- B6 `git push --tags`
- C1 `git push origin main & df -h` (outside a repository)
