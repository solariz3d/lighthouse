# Brief: a fresh read of two gate hooks as they stand on a branch

You are a fresh reader. You were not given the builder's reasoning on purpose. Read the code, run rows, and report what fails.
You never edit a hook, never commit, push or install, and never open `exo_memory/loop/leads_*`, `exo_memory/map/`, or anything under `C:\Consonance\instances\librarian`.

## What is under test
Frozen copies in `C:/consonance-scratch/o-l401-deletegate-ev/trees/r2/hooks/`: `push-gate.js` and `delete-gate.js`.
The installed ones are in `trees/base/hooks/`. `git diff --no-index trees/base/hooks/<file> trees/r2/hooks/<file>` shows every change.
Both are PreToolUse hooks on the Bash and PowerShell tools.
- **push-gate.js** (most of your time): before a `git push` it scans every commit the remote lacks for credential shapes and files over 10 MB,
  and refuses the push on a hit. It FAILS CLOSED: a push it cannot scan is refused. It is what stands between a credential and GitHub.
- **delete-gate.js** (a short look): it refuses a recursive delete of a tree that holds a junction. Three small changes only; it fails OPEN on its own errors.

## The rows the push gate must meet (from the order; these are the score)
"Find pushes it does not see, and harmless commands it refuses, and fix the ones you can show with a row. What it refuses today when it cannot
tell, it still refuses." The changes claim to:
1. find `git` at any word of a command, not only the first (`timeout 60 git push`, `do git push`, `if ($?) { git push }`, `(git push)`, a path to git);
2. drop redirections before reading the remote and the refs (`git push 2>&1 | tail`);
3. read git's own two-word options (`--git-dir d`, `--work-tree d`, `--namespace n`);
4. scan every ref a push names, and what `--all`, `--branches`, `--mirror`, `--tags` send;
5. not gate `git push --help`.

## What I want from you, in this order
A. **A push that the INSTALLED gate scans or refuses, and the new one does not see, scans less of, or lets through.** Anything where the new gate
   is weaker than the installed one. This matters most.
B. **A command that is not a push (or sends nothing), that the installed gate passes and the new one REFUSES**, or one it now scans in a way that
   can wrongly refuse it. Also: a real, clean push the installed gate passes and the new one refuses.
C. **"What it refuses today when it cannot tell, it still refuses"**: a case where the installed gate fails closed and the new one passes.
D. Where the code does not do what its comments say.
E. Last and least: pushes still not seen. A short list is enough; the header names some on purpose.
For delete-gate.js: any command whose decision changed for the worse (a harmless delete newly refused; a refusal lost), with the row.

## How to ask (decision only)
Push gate: `C:/consonance-scratch/o-l401-deletegate-ev/ask-push.cjs`; its header shows every call. It makes a bare origin and a clone in a
made-up folder; `ask('base' | 'r2', command, { w, cwd, tool })` returns `{ deny, reason, row }`; `targets(tree, command, { cwd })` is parse only.
Delete gate: `C:/consonance-scratch/o-l401-deletegate-ev/ask.cjs` (gates `'base'` and `'r2'`); `critic/rows.cjs` shows it in use.
The gates' own test files, for the shapes already covered: `C:/consonance-scratch/o-l401-deletegate/consonance/hooks/push-gate.test.js` and `delete-gate.test.js`.

## Hard limits
- Fixtures only under `C:/consonance-scratch/o-l401-deletegate-ev/reader/`. Never a real repository, the real home, a drive root.
- **Never run `git push` yourself except inside your fixture, to its own bare origin** (`w.sync()` does that). Never run a delete command in a real shell.
  To learn how a shell parses a line, swap the command for `printf '%s\n'` / `Write-Output` and run THAT in your fixture folder. Do not run `mktemp`.
- Fake keys are built at run time by joining pieces (`w.key()`); never write a key-shaped string into a file you keep.
- Write only under `reader/`. Each of your scripts should finish in well under a minute.
- Stop after about 70 varied rows or 35 minutes, whichever comes first. Do not fix anything.

## What to hand back
`C:/consonance-scratch/o-l401-deletegate-ev/reader/REPORT.md`: for each finding the exact command (as a JS string), the tool, the folder and
fixture, the installed answer, the new answer, what git or the shell really does with the line and how you know, and its letter.
Keep your probe scripts and outputs beside it. Mark every claim as run or as read. End with: rows run, the count for each letter, and the
one-line command for each A, B and C.
