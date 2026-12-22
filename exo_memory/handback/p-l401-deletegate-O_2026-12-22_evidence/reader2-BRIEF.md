# Brief: the second read. Only what the first read's findings changed.

You are a fresh reader. You were not given the builder's reasoning on purpose. Read the code, run rows, and report what fails.
You never edit a hook, never commit, push or install, and never open `exo_memory/loop/leads_*`, `exo_memory/map/`, or anything under `C:\Consonance\instances\librarian`.

## What is under test
Frozen copies in `C:/consonance-scratch/o-l401-deletegate-ev/trees/r3/hooks/`: `push-gate.js` (nearly all of your time) and `delete-gate.js` (one line).
The installed ones are in `trees/base/hooks/`. `git diff --no-index trees/base/hooks/push-gate.js trees/r3/hooks/push-gate.js` shows every change: it is small.
`push-gate.js` is a PreToolUse hook on the Bash and PowerShell tools. Before a `git push` it scans every commit the remote lacks for credential
shapes and files over 10 MB and refuses the push on a hit. It FAILS CLOSED: a push it cannot scan is refused. It stands between a credential and GitHub.

A first version of this change (`trees/r2`) was read by another reader and withdrawn. Its findings are in
`C:/consonance-scratch/o-l401-deletegate-ev/reader/REPORT.md`, sections A, B and C: 13 commands, each a row for you (list at the end of that file).
The change now under test is narrower. It claims only this:
1. A push is seen when the command word `git` comes right after what can stand before a command: `NAME=value` words (as before), a shell keyword or
   opening bracket standing alone (`then`, `do`, `else`, `!`, `time`, `{`, `(`, PowerShell's `&`), `if` / `elif` / `while` / `until` (up to a `{` when
   one follows, else that word alone), and `timeout`, `env`, `nohup` with their own options and numbers. Function `commandStart`.
2. After `push`, a redirection (`2>&1`, `> file`), a lone `&`, a lone `#` and a closing bracket standing alone are not the remote and not the ref.
3. git's own two-word options (`--git-dir d`, `--work-tree d`, `--namespace n`, ...) do not hide the push.
Everything else is as installed: only the first ref is scanned, `--all` / `--tags` scan HEAD, `git push --help` is gated.

## The rows it must meet (from the order; these are the score)
"Find pushes it does not see, and harmless commands it refuses, and fix the ones you can show with a row. What it refuses today when it cannot
tell, it still refuses."

## What I want from you, in this order
A. **A push that the INSTALLED gate scans or refuses, and the new one does not see, scans less of, or lets through.** Start with the 13 commands of the
   first report; then anything of your own around the three changes. This matters most.
B. **A command that is not a push (or sends nothing), or a real clean push, that the installed gate passes and the new one REFUSES.**
C. **A case where the installed gate fails closed and the new one passes.**
D. Where the code does not do what its comments say.
Do not list pushes that neither gate sees: that list exists. For `delete-gate.js` only this: `expandTarget` now returns nothing for a wildcard class
that is no valid class unless its bracket is never closed (`x[*` is read as itself; `[z-a]*` matches nothing). Say if a decision changed for the worse.

## How to ask (decision only)
`C:/consonance-scratch/o-l401-deletegate-ev/ask-push.cjs`; its header shows every call. `ask('base' | 'r3', command, { w, cwd, tool })` returns
`{ deny, reason, row }`; `targets(tree, command, { cwd })` is parse only. The first reader's scripts `reader/probe1.cjs` and `reader/probe2.cjs` show
it in use (they ask `'r2'`; you ask `'r3'`). The gate's own test file: `C:/consonance-scratch/o-l401-deletegate/consonance/hooks/push-gate.test.js`.

## Hard limits
- Fixtures only under `C:/consonance-scratch/o-l401-deletegate-ev/reader2/`. Never a real repository, the real home, a drive root.
- **Never run `git push` yourself except inside your fixture, to its own bare origin.** Never run a delete command in a real shell.
  To learn how a shell parses a line, swap the command for `printf '%s\n'` / `Write-Output` and run THAT in your fixture folder. Do not run `mktemp`.
- Fake keys are built at run time by joining pieces (`w.key()`); never write a key-shaped string into a file you keep.
- Write only under `reader2/`. Each of your scripts should finish in well under a minute.
- Stop after about 60 varied rows or 30 minutes, whichever comes first. Do not fix anything.

## What to hand back
`C:/consonance-scratch/o-l401-deletegate-ev/reader2/REPORT.md`: first a table of the 13 earlier commands with the installed answer and the new one;
then each finding of your own with the exact command (as a JS string), the tool, the folder and fixture, the installed answer, the new answer,
what git or the shell really does with the line and how you know, and its letter. Keep your probe scripts and outputs beside it. Mark every claim
as run or as read. End with: rows run, the count for each letter, and the one-line command for each A, B and C.
